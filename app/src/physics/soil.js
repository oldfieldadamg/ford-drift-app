// Soft ground: tyres press ruts into it, spinning wheels dig themselves in and throw earth, and pushing a rut costs speed. Only on dirt tracks, only under the player's car, and not in v4.8's recordings.
// The soils and formulas are measured ones from off-road engineering; sources and what is our own choice: docs/soft-ground.md. Lengths in this file are metres, forces kN, unless a name says units.
import { V4PU } from './drivetrain.js';
import { emitClod, emitRut } from './events.js';
import { provingSoil } from './proving.js';
import { trailSoil } from './rock-trail.js';
import { trackQuery } from './track.js';
import { ONE_G } from './terrain.js';
import { clamp, lerp, mulberry } from './util.js';

const UNIT = 10.17; // game units in a metre
/** Bekker's numbers: kc, kf (stiffness), n (how fast it gets stiffer with depth), phi (degrees, friction inside the soil: the steepest its loose walls stand). dusty: 0 to 1, lump: size of its lumps against loam's, print: how well it keeps the shape of the tread and of the walls, 0 to 1. Colours: tint of its dust, clod of its lumps, rut of what comes to light below. */
export const SOILS = {
  loam: { kc: 5.27, kf: 1515.04, n: 0.7, phi: 29, dusty: 1, lump: 1, print: 1, tint: [0.62, 0.52, 0.36], clod: [0.36, 0.26, 0.17], rut: [0.46, 0.355, 0.24] }, // sandy loam, 15% water
  sand: { kc: 0.99, kf: 1528.43, n: 1.1, phi: 28, dusty: 0.6, lump: 0.6, print: 0.1, tint: [0.78, 0.68, 0.5], clod: [0.72, 0.6, 0.42], rut: [0.72, 0.6, 0.42] }, // dry sand
  mud: { kc: 1.52, kf: 119.61, n: 0.15, phi: 11, dusty: 0, lump: 1.35, print: 1, tint: [0.3, 0.22, 0.14], clod: [0.17, 0.11, 0.065], rut: [0.21, 0.145, 0.09] }, // lean clay, 32% water
};
SOILS.red = { ...SOILS.loam, tint: [0.7, 0.48, 0.34], clod: [0.42, 0.25, 0.16], rut: [0.45, 0.28, 0.19] }; // the same between red rocks
const ROAD = 0.015, PACKED = 0.003, FIELD = 0.25, MUD = 0.2; // how deep the ground is loose: a crust on the road, less on ramps, more beside the road. Under it, it is as hard as before
const SCRAPE = 0.035; // a spinning wheel tears up this much more of the packed ground under the crust
const SHOULDER = 12; // units over which the road's crust goes over into the field
const LOOSE_TREAD = 0.5; // share of the hollow in the tread that is full of earth when it leaves the ground, and is thrown out
const LUMPS = 0.6, LUMP = 1.2e-5; // share of what is thrown that flies as lumps one can see, and the size of a middling one, m3
const FLAT = 0.02; // how far a tyre flattens where it stands
const REACH = 6, STEP = 0.07; // the ground is felt at 2 x REACH + 1 places along the tyre, this far apart
const EASE = 20; // per second: the ground gives way to the load this quickly
const CELL = 64, FINE = 20000, MOST_TILES = 1600; // the map of ruts: squares of 64 x 64 units, a number per unit, in 1/20 mm; about 13 MB at most

/** The tyres of a car: radius, width, depth of the tread, share of the tread that is hollow, and how far a wheel can dig before the car sits on its belly. */
export function tyreOf(P) {
  const truck = clamp((P.bodyK || 1) - 1, 0, 1);
  return { r: lerp(0.33, 0.46, truck), b: lerp(0.27, 0.31, truck), lug: lerp(0.0065, 0.012, truck), hollow: lerp(0.3, 0.38, truck), clear: lerp(0.12, 0.29, truck) };
}
/** How deep a wheel with this load sinks into fresh ground, if it is loose that deep (Bekker, for a hard wheel). */
export function sinks({ kc, kf, n }, load, { b, r }) {
  return load > 0 ? (3 * load / (b * (3 - n) * (kc / b + kf) * Math.sqrt(2 * r))) ** (2 / (2 * n + 1)) : 0;
}
/** What it takes to press a rut from this depth to that one, per metre of way: a force against the wheel. */
export const pressing = ({ kc, kf, n }, { b }, from, to) => (to > from ? (kc + b * kf) * (to ** (n + 1) - from ** (n + 1)) / (n + 1) : 0);

/** What is under a point: { soil, deep: how far down it is loose, 0 on rock or in water }. at: what terrainAt says there. */
export function groundAt(sim, T, x, y, at) {
  if (at.ty === 'mud') return { soil: SOILS.mud, deep: Math.min(MUD, -at.f / UNIT) };
  if (at.ty === 'water') return { soil: SOILS.loam, deep: 0 };
  if (at.ty === 'table' || at.ty === 'crest') return { soil: SOILS.loam, deep: PACKED };
  const beside = clamp((trackQuery(sim, T, x, y, T.width / 2 + SHOULDER + 1).d - T.width / 2) / SHOULDER, 0, 1), deep = lerp(ROAD, FIELD, beside * beside);
  if (T.rocks) { const own = trailSoil(x, y); return { soil: SOILS[own.soil], deep: own.deep }; }
  if (T.loose) return { soil: SOILS.loam, deep: T.loose(x, y) };
  if (T.course) { const own = provingSoil(x, y); return { soil: SOILS[own.soil] || SOILS.loam, deep: Math.max(own.deep, beside ? deep : 0) }; }
  return { soil: SOILS.loam, deep };
}

const newMap = () => ({ tiles: new Map(), key: NaN, tile: undefined });
function tileAt(map, i, j, make) {
  const key = (i >> 6) * 1048576 + (j >> 6);
  if (key !== map.key || make && !map.tile) {
    map.key = key;
    map.tile = map.tiles.get(key);
    if (!map.tile && make) {
      if (map.tiles.size >= MOST_TILES) map.tiles.delete(map.tiles.keys().next().value); // the oldest ruts close again
      map.tiles.set(key, map.tile = new Uint16Array(CELL * CELL));
    }
  }
  return map.tile;
}
const read = (map, x, y) => { const i = Math.floor(x), j = Math.floor(y), t = tileAt(map, i, j); return t ? t[(j & 63) * CELL + (i & 63)] / FINE : 0; };
function press(map, x, y, deep) {
  const i = Math.floor(x), j = Math.floor(y), t = tileAt(map, i, j, true), k = (j & 63) * CELL + (i & 63), v = Math.round(deep * FINE);
  if (v > t[k]) t[k] = v;
}
/** How deep the ruts are at a point on the map, in game units. c: the run (sim.G). For whoever works out the ground by itself. */
export const rutAt = (c, x, y) => (c.soil ? read(c.soil.map, x, y) * UNIT : 0);

const depth = new Float64Array(2 * REACH + 1);
/**
 * A tyre in the ground: rests on the highest places under its round shape, presses its shape in and digs. x, y in units; cx, cy: the way it points.
 * fresh: how deep it sinks into ground no wheel has been on. dig: m3 to take away. floor: nothing goes deeper than this. Returns { deep, lean: slope it has to climb to go forwards, before, after: ruts ahead and behind }.
 */
function stand(map, tyre, x, y, cx, cy, fresh, dig, floor, write) {
  const side = tyre.b / 3 * UNIT, bulge = s => s * s / 2 / tyre.r;
  let deep = Infinity;
  for (let k = -REACH; k <= REACH; k++) {
    const s = k * STEP * UNIT, px = x + cx * s, py = y + cy * s, d = (read(map, px, py) + read(map, px - cy * side, py + cx * side) + read(map, px + cy * side, py - cx * side)) / 3;
    depth[k + REACH] = d;
    deep = Math.min(deep, Math.max(d, fresh) + bulge(k * STEP));
  }
  let weight = 0, lean = 0, touch = 0;
  for (let k = -REACH; k <= REACH; k++) { const w = deep + FLAT - Math.max(depth[k + REACH], fresh) - bulge(k * STEP); if (w > 0) { weight += w; lean += w * k * STEP; touch++; } }
  const before = depth[2 * REACH], after = depth[0], more = dig / (tyre.b * touch * STEP);
  if (write) for (let k = -REACH; k <= REACH; k++) {
    const d = Math.max(depth[k + REACH], fresh), own = deep - bulge(k * STEP), to = Math.min(Math.max(floor, depth[k + REACH]), Math.max(depth[k + REACH], own) + (d + bulge(k * STEP) < deep + FLAT ? more : 0));
    if (to < 0.0005 || to <= depth[k + REACH]) continue;
    const s = k * STEP * UNIT;
    for (let q = -2; q <= 2; q++) press(map, x + cx * s - cy * side * q * 0.7, y + cy * s + cx * side * q * 0.7, to);
  }
  return { deep, lean: weight ? lean / weight / tyre.r : 0, before, after };
}

/**
 * One step for all wheels. wheels: [{ x, y: units, on: what terrainAt says there, load: kN, turn: how fast the tread runs, m/s, vx, vy: how fast the wheel's middle moves over the map, m/s, cx, cy: the way it points, touches }], always the same ones in the same order.
 * slopes: [to x, to y] of the ground around the car, for where lumps land.
 * Returns { deep: [units under the untouched ground], hold: force against the way of travel, climb: force against [x, y] }, forces in kN. Emits "rut" and "clod", and puts dust into c.parts.
 */
export function soilStep(sim, c, T, dt, wheels, slopes = [0, 0]) {
  const S = c.soil ||= { map: newMap(), wheels: [], t: 0, random: mulberry(7) }, tyre = tyreOf(sim.P), climb = [0, 0];
  let hold = 0;
  S.t += dt;
  const deep = wheels.map((w, i) => {
    const own = S.wheels[i] ||= { x: w.x, y: w.y, load: w.load, deep: 0, long: 0, owed: 0, dust: 0, far: Infinity };
    let dx = w.x - own.x, dy = w.y - own.y, far = Math.hypot(dx, dy);
    if (far > 60) { dx = dy = far = 0; own.last = undefined; own.far = Infinity; } // it was put somewhere else
    own.far += far;
    if (!(own.far < 2)) { own.ground = groundAt(sim, T, w.x, w.y, w.on); own.far = 0; }
    const { soil, deep: loose } = own.ground;
    own.load += ((w.touches ? w.load : 0) - own.load) * Math.min(1, EASE * dt);
    const fresh = Math.min(loose, sinks(soil, own.load, tyre)), along = w.turn - (w.vx * w.cx + w.vy * w.cy), across = w.vx * w.cy - w.vy * w.cx, slip = Math.hypot(along, across), v = Math.hypot(w.vx, w.vy);
    const floor = loose && Math.min(Math.max(loose, ROAD + SCRAPE), tyre.clear), left = clamp((floor - own.deep) / 0.02, 0, 1); // nothing loose left, or the car sits on its belly
    const thrown = w.touches ? tyre.b * Math.min(tyre.lug, floor) * tyre.hollow * LOOSE_TREAD * slip * left : 0; // m3 a second
    const n = Math.max(1, Math.ceil(far / (0.3 * UNIT)));
    let on;
    for (let k = 1; k <= n; k++) on = stand(S.map, tyre, w.x - dx * (1 - k / n), w.y - dy * (1 - k / n), w.cx, w.cy, fresh, thrown * dt / n, floor, w.touches && loose > 0);
    own.x = w.x; own.y = w.y;
    own.deep = on.deep;
    if (w.touches && loose > 0) {
      const ahead = w.vx * w.cx + w.vy * w.cy >= 0 ? on.before : on.after, steep = Math.tan(soil.phi / 57.3), up = clamp(on.lean, -steep, steep) * own.load;
      if (soil !== SOILS.mud) hold += pressing(soil, tyre, Math.min(ahead, fresh), fresh); // v48LiqStep in terrain.js has mud's
      climb[0] += up * w.cx;
      climb[1] += up * w.cy;
      rut(sim, own, w, i, far, v, slopes);
      throwUp(sim, c, S, own, w, soil, thrown, along, across, slopes, dt, tyre);
    } else if (own.last) { emitRut(sim, { i, end: true }); own.last = undefined; }
    return on.deep * UNIT;
  });
  return { deep, hold, climb };
}

const BESIDE = 1.45, RIDGE = 0.45; // the drawn strip is wider than the rut by a ridge on each side, this high for its depth: a third of the earth goes there, the rest is pressed together
/** Tells the picture about a wheel's rut: a point every 0.3 to 1.2 m that stays, and between them one that goes with the wheel. */
function rut(sim, own, w, i, far, v, slopes) {
  if (own.deep < 0.002 || own.ground.soil === SOILS.mud) { // mud flows back and closes over a rut
    if (own.last) { emitRut(sim, { i, end: true }); own.last = undefined; } return;
  }
  const slow = v < 0.3, tx = slow ? w.cx : w.vx / v, ty = slow ? w.cy : w.vy / v, straight = Math.abs(tx * w.cx + ty * w.cy), tyre = tyreOf(sim.P), half = (tyre.b * straight + 0.3 * Math.sqrt(1 - Math.min(1, straight * straight))) / 2 * UNIT;
  const ax = -ty * half * BESIDE, ay = tx * half * BESIDE, last = own.last;
  own.long += far;
  const moved = last ? own.long - last.long : 0, turned = last ? Math.abs(last.ax * ay - last.ay * ax) / half / half : 0;
  const keep = !last || moved > clamp(v * 0.4, 3, 12) || moved > 0.6 && Math.abs(own.deep - last.deep) > 0.015 || moved > 1.5 && turned > 0.3;
  const over = slopes[0] * ax + slopes[1] * ay; // the slope across the rut
  emitRut(sim, { i, keep, x: w.x, y: w.y, ax, ay, tx, ty, z0: w.on.h - over, z1: w.on.h + over, deep: own.deep * UNIT, ridge: own.deep * RIDGE * UNIT, long: own.long, tint: own.ground.soil.rut, print: own.ground.soil.print });
  if (keep) own.last = { long: own.long, deep: own.deep, ax, ay };
}

/** Lumps fly off the tread backwards and up, or where a sliding tyre pushes them; what is fine becomes dust. */
function throwUp(sim, c, S, own, w, soil, thrown, along, across, slopes, dt, tyre) {
  const rnd = S.random, spins = along > 0, low = -own.deep * UNIT + w.on.h;
  own.owed = Math.min(own.owed + thrown * LUMPS / LUMP * dt, 12);
  for (; own.owed >= 1; own.owed--) {
    const angle = 0.15 + 0.6 * rnd(), k = 0.45 + 0.45 * rnd(), v = w.turn * k, wide = (rnd() - 0.5) * 0.3 * Math.hypot(along, across);
    // Spinning: with the tread. Braking or sliding: pushed along by the tyre.
    const f = spins ? w.vx * w.cx + w.vy * w.cy - v * Math.cos(angle) : -along * 0.5 * k + v * 0.3, s = wide + across * 0.6 * k, up = spins ? v * Math.sin(angle) : 0.3 * k * Math.hypot(along, across) + 0.5;
    const vx = (w.cx * f + w.cy * s) / V4PU, vy = (w.cy * f - w.cx * s) / V4PU, vh = Math.max(3, up / V4PU), from = spins ? -0.25 : 0.2, off = (rnd() - 0.5) * tyre.b * UNIT;
    const rise = vh - slopes[0] * vx - slopes[1] * vy, size = (0.09 + 0.3 * rnd() ** 3) * soil.lump;
    emitClod(sim, { t: S.t, x: w.x + (w.cx * from) * UNIT - w.cy * off, y: w.y + (w.cy * from) * UNIT + w.cx * off, h: low + 1.2, vx, vy, vh, g: ONE_G, land: clamp((rise + Math.sqrt(rise * rise + 2 * ONE_G * 1.2)) / ONE_G, 0.05, 4), size, turn: rnd(), tint: soil.clod });
  }
  own.dust = Math.min(own.dust + thrown * soil.dusty * 4000 * dt, 3);
  for (; own.dust >= 1; own.dust--) if (c.parts.length < 400) {
    const v = spins ? -Math.min(w.turn, 14) * 0.35 : 0, big = 0.8 + 0.5 * rnd();
    c.parts.push({ x: w.x + (rnd() - 0.5) * 5, y: w.y + (rnd() - 0.5) * 5, h: low + 3, vx: (w.vx * 0.3 + w.cx * v) / V4PU + (rnd() - 0.5) * 30, vy: (w.vy * 0.3 + w.cy * v) / V4PU + (rnd() - 0.5) * 30, vh: 6 + rnd() * 12, l: 0, m: (0.7 + rnd() * 0.8) * big, r: (4 + rnd() * 5) * big, c: soil.tint, a: 0.8 });
  }
}
