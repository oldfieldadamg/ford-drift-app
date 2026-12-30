// Soft ground: tyres press ruts into it, spinning wheels dig themselves in and throw earth, and pushing a rut costs speed. Only on tracks with a dirt surface, also the player's own, only under the player's car, and not in v4.8's recordings.
// The soils and formulas are measured ones from off-road engineering; sources and what is our own choice: docs/soft-ground.md. Lengths in this file are metres, forces kN, unless a name says units.
import { V4PU } from './drivetrain.js';
import { CRAWLERS } from './crawler.js';
import { createEarthMap } from './earth-map.js';
import { emitClod, emitRut } from './events.js';
import { provingSoil } from './proving.js';
import { trailSoil } from './rock-trail.js';
import { ROLLS, dirty } from './grime.js';
import { density, enters, pack, pulls, pushes, rides, STANDS, closes } from './mud.js';
import { lay, lift, sideways, wallOf } from './plough.js';
import { FRESH, HARD, holds, pullsOn, sinksIn } from './snow.js';
import { trackQuery } from './track.js';
import { AS_SOLD, KINDS } from './tyre-kinds.js';
import { firmer } from './tyre-pressure.js';
import { underBody } from './under-body.js';
import { ONE_G } from './terrain.js';
import { clamp, lerp, mulberry } from './util.js';

const UNIT = 10.17; // game units in a metre
/** Bekker's numbers: kc, kf (stiffness), n (how fast it gets stiffer with depth), flat (how much a tyre with less air helps, see firmer() in tyre-pressure.js; only sand and clay were tested, loam counts as clay), phi (degrees, friction inside the soil: the steepest slope a wheel gets a hold on). wall: the steepest the walls of a rut stand, rise over run; damp loam sticks together (by the usual formula even upright at this height), dry sand does not. dusty: 0 to 1, stony: share of its lumps that are stones, lump: size of its lumps against loam's, print: how well it keeps the shape of the tread and of the walls, 0 to 1. Colours: tint of its dust, clod of its lumps, rut of what comes to light below. */
export const SOILS = {
  loam: { kc: 5.27, kf: 1515.04, n: 0.7, flat: 0.5, phi: 29, holds: 1.72, dense: 1500, wall: 2, dusty: 1, stony: 0.12, lump: 1, print: 1, tint: [0.62, 0.52, 0.36], clod: [0.36, 0.26, 0.17], rut: [0.46, 0.355, 0.24] }, // sandy loam, 15% water
  sand: { kc: 0.99, kf: 1528.43, n: 1.1, flat: 1, phi: 28, holds: 1.04, dense: 1550, wall: 0.6, dusty: 0.6, stony: 0.02, lump: 0.6, print: 0.1, tint: [0.78, 0.68, 0.5], clod: [0.72, 0.6, 0.42], rut: [0.72, 0.6, 0.42] }, // dry sand
  mud: { kc: 1.52, kf: 119.61, n: 0.15, flat: 0.5, phi: 11, holds: 13.79, dense: 1800, wall: 2, sticky: true, dusty: 0, stony: 0, lump: 1.35, print: 1, tint: [0.3, 0.22, 0.14], clod: [0.23, 0.155, 0.095], rut: [0.21, 0.145, 0.09] }, // lean clay, 32% water
};
SOILS.firm = { kc: 102, kf: 5301, n: 0.79, flat: 1, phi: 31, holds: 1.3, dense: 1600, wall: 0.8, dusty: 0.5, stony: 0.02, lump: 0.7, print: 0.8, tint: [0.8, 0.7, 0.52], clod: [0.7, 0.58, 0.4], rut: [0.69, 0.57, 0.4] }; // firm sand ("LETE sand")
SOILS.gravel = { ...SOILS.loam, holds: 0, dense: 1700, wall: 0.7, dusty: 0.6, stony: 0.9, stone: [0.55, 0.52, 0.47], lump: 0.8, print: 0, tint: [0.7, 0.67, 0.6], clod: [0.5, 0.47, 0.42], rut: [0.5, 0.46, 0.4] }; // no measured numbers found: loam's, but it is only loose a few centimetres down
SOILS.red = { ...SOILS.loam, stony: 0.25, stone: [0.62, 0.44, 0.34], tint: [0.7, 0.48, 0.34], clod: [0.42, 0.25, 0.16], rut: [0.45, 0.28, 0.19] }; // the same between red rocks
/** Flying snow, darker than snow in the sun: a cloud of it shades itself, and white puffs on top of each other glowed like lamps. */
export const POWDER = [0.76, 0.8, 0.86];
const WHITE = { flat: 0, wall: 3, stony: 0, tint: POWDER, clod: [0.95, 0.97, 1], rut: [0.74, 0.78, 0.84] };
SOILS.snow = { ...WHITE, snow: 'loose', fresh: FRESH, kc: 4.37, kf: 196.72, n: 1.6, phi: 20, holds: 1.03, dense: FRESH, dusty: 1, lump: 1.2, print: 1 }; // see snow.js; kc to holds are Wong's snow, for what pushes from the side
SOILS.packed = { ...WHITE, snow: 'packed', fresh: 350, kc: 10, kf: 3000, n: 1, phi: 25, holds: 3, dense: HARD, dusty: 0.35, lump: 0.6, print: 0.9 }; // a few centimetres of loose snow on a road that is packed hard; its numbers from kc on are our own guess
SOILS.ice = { ...WHITE, snow: 'ice', fresh: 900, kc: 10, kf: 9000, n: 1, phi: 30, holds: 0, dense: 900, dusty: 0.05, lump: 0.4, print: 0 };
SOILS.bog = { kc: 0, kf: 140, n: 1.45, flat: 0.5, phi: 0, holds: 1.2, dense: 1700, wall: 1, wet: [1.5, 0.7, 0.45], sticky: true, closes: true, dusty: 0, stony: 0, lump: 1.35, print: 0.25, tint: [0.3, 0.22, 0.14], clod: [0.21, 0.14, 0.085], rut: [0.17, 0.115, 0.07] }; // goopy mud, runny on top and stronger further down, see mud.js; kc, kf and n are only its curve in Bekker's form, for the marks of a body
SOILS.mire = { ...SOILS.bog, wet: [1.7, 0.6, 1.3] }; // a deep bog: soup on top, and over a metre down until it is as stiff as the bottom of the other one
for (const s of [SOILS.bog, SOILS.mire]) s.heavy = [density(s.wet[0]), density(s.wet[1])];
const ROAD = 0.015, PACKED = 0.003, FIELD = 0.25, MUD = 0.2; // how deep the ground is loose: a crust on the road, less on ramps, more beside the road. Under it, it is as hard as before
const SCRAPE = 0.035; // a spinning wheel tears up this much more of the packed ground under the crust
const SHOULDER = 12; // units over which the road's crust goes over into the field
const LOOSE_TREAD = 0.5; // share of the hollow in the tread that is full of earth when it leaves the ground, and is thrown out
const STONE = 0.3, GREY = [0.46, 0.43, 0.39]; // how much of its speed into the ground a stone comes back with on soil, and its colour
const LUMPS = 0.6, LUMP = 1.2e-5; // share of what is thrown that flies as lumps one can see, and the size of a middling one, m3
const FLAT = 0.02; // how far a tyre flattens where it stands
const REACH = 6, STEP = 0.07; // the ground is felt at 2 x REACH + 1 places along the tyre, this far apart
const EASE = 20; // per second: the ground gives way to the load this quickly
const AHEAD = 0.4; // metres before and behind a wheel where it is looked up how the ground under the mud falls
const ASIDE = 0.3; // and to its left and right, for the walls of old ruts
const SLIDES = 2.5; // units around a tyre in which walls slide

const NUMBERS = Object.values(SOILS);
export const numberOf = soil => NUMBERS.indexOf(soil);
/** For the picture: which soil a block of the map has (from soilOf in earth-map.js), -1 for none, and what each looks like when turned over: [r, g, b, how well it keeps a print]. */
export const soilShown = n => n - 1, SOIL_LOOKS = NUMBERS.map(s => [...s.rut, s.print + (s.sticky ? 2 : 0)]);

/** The tyres of a car: radius, width, depth of the tread, share of the tread that is hollow, and how far a wheel can dig before the car sits on its belly. */
export function tyreOf(P) {
  const truck = clamp((P.bodyK || 1) - 1, 0, 1);
  const own = KINDS[P.kit?.tread], { tall, wide } = P.size || AS_SOLD, r = lerp(0.33, 0.46, truck), bigger = (tall[0] + tall[1]) / 2;
  return { r: r * bigger, b: lerp(0.27, 0.31, truck) * (wide[0] + wide[1]) / 2, lug: own?.lug ?? lerp(KINDS.road.lug, KINDS.dirt.lug, truck), hollow: own?.hollow ?? lerp(KINDS.road.hollow, KINDS.dirt.hollow, truck), holds: own?.holds ?? 1, bites: own?.bites ?? 1, clear: lerp(0.12, 0.29, truck) + r * (bigger - 1) };
}
/** How deep a wheel with this load sinks into fresh ground, if it is loose that deep (Bekker, for a hard wheel). firm: from firmer(), with less air in it. */
export function sinks({ kc, kf, n }, load, { b, r }, firm = 1) {
  return load > 0 ? (3 * load / (b * (3 - n) * (kc / b + kf) * firm * Math.sqrt(2 * r))) ** (2 / (2 * n + 1)) : 0;
}
/** The load, kN, at which a tyre and the ground under it give as much together as they do now: the ground cannot bear more, however hard the tyre lands on it. had: the load that the ground gave way to so far. */
function shared(soil, tyre, air, w, had, loose) {
  const stiff = w.load / w.give, all = w.give + Math.min(loose, sinks(soil, had, tyre, air));
  let lo = 0, hi = all * stiff;
  for (let k = 0; k < 14; k++) { const l = (lo + hi) / 2; if (l / stiff + Math.min(loose, sinks(soil, l, tyre, air)) > all) hi = l; else lo = l; }
  return lo;
}
/** What it takes to press a rut from this depth to that one, per metre of way: a force against the wheel. */
export const pressing = ({ kc, kf, n }, { b }, from, to) => (to > from ? (kc + b * kf) * (to ** (n + 1) - from ** (n + 1)) / (n + 1) : 0);

/** What is under a point: { soil, deep: how far down it is loose, 0 on rock or in water }. at: what terrainAt says there. */
export function groundAt(sim, T, x, y, at) {
  if (at.ty === 'mud') return { soil: SOILS.mud, deep: Math.min(MUD, -at.f / UNIT) };
  if (at.ty === 'water') return { soil: SOILS.loam, deep: 0 };
  if (at.ty === 'table' || at.ty === 'crest') return { soil: SOILS.loam, deep: PACKED };
  const beside = clamp((trackQuery(sim, T, x, y, T.width / 2 + SHOULDER + 1).d - T.width / 2) / SHOULDER, 0, 1), deep = lerp(ROAD, FIELD, beside * beside);
  if (T.ground) { const own = T.ground(x, y); return { soil: SOILS[own.soil], deep: own.deep, grip: own.grip, base: own.base, wood: own.wood }; } // the off-road park
  if (T.rocks) { const own = trailSoil(x, y); return { soil: SOILS[own.soil], deep: own.deep }; }
  if (T.loose) return { soil: SOILS.loam, deep: T.loose(x, y) };
  if (T.course) { const own = provingSoil(x, y); return { soil: SOILS[own.soil] || SOILS.loam, deep: Math.max(own.deep, beside ? deep : 0) }; }
  return { soil: SOILS.loam, deep };
}

/** How deep the ruts are at a point on the map, in game units; less than 0 on heaped earth. c: the run (sim.G). For whoever works out the ground by itself. */
export const rutAt = (c, x, y) => (c.soil ? -c.soil.map.read(x, y) : 0);
/** The same without steps between the 5 cm squares, near the car only. */
export const softAt = (c, x, y) => (c.soil ? -c.soil.map.smooth(x, y) : 0);

const depth = new Float64Array(2 * REACH + 1), rest = new Float64Array(2 * REACH + 1), firm = new Float64Array(2 * REACH + 1), to = new Float64Array(2 * REACH + 1);
/** A tyre in the ground: rests on the highest places under its round shape, presses its shape in and digs. Lengths in metres, x, y in units.
 * fresh: how deep it sinks into ground no wheel has been on; where one has, only as far as that is more than before. dig: m3 to take away. floor: nothing goes deeper than this. press: { back, soil, long, random }, for stamp() in earth-map.js, or nothing if it only stands there.
 * Returns { deep, lean: slope it has to climb to go forwards, before, after: how far the ground ahead and behind is pressed already, moved }. */
function stand(map, tyre, x, y, cx, cy, fresh, dig, floor, press) {
  const side = tyre.b / 3 * UNIT, bulge = s => s * s / 2 / tyre.r, { h, pressed, place } = map;
  let deep = Infinity;
  for (let k = -REACH; k <= REACH; k++) {
    const s = k * STEP * UNIT, px = x + cx * s, py = y + cy * s, p = place(px, py), q = place(px - cy * side, py + cx * side), r = place(px + cy * side, py - cx * side), n = k + REACH;
    depth[n] = -(h[p] + h[q] + h[r]) / 3 / UNIT;
    firm[n] = (pressed[p] + pressed[q] + pressed[r]) / 3 / UNIT;
    rest[n] = depth[n] + Math.max(0, fresh - firm[n]);
    deep = Math.min(deep, rest[n] + bulge(k * STEP));
  }
  let weight = 0, lean = 0, first = REACH, last = -REACH;
  for (let k = -REACH; k <= REACH; k++) { const w = deep + FLAT - rest[k + REACH] - bulge(k * STEP); if (w > 0) { weight += w; lean += w * k * STEP; first = Math.min(first, k); last = k; } }
  let moved = false;
  if (press) {
    const more = dig / (tyre.b * (last - first + 3) * STEP); // the tread also tears at the walls just outside, or it would hang on the edges of its own hole
    for (let k = -REACH; k <= REACH; k++) {
      const d = depth[k + REACH], own = deep - bulge(k * STEP);
      to[k + REACH] = UNIT * Math.min(Math.max(floor, d), Math.max(d, own) + (k >= first - 1 && k <= last + 1 ? more : 0));
    }
    moved = map.stamp(x, y, cx, cy, tyre.b / 2 * UNIT, to, STEP * UNIT, dig * UNIT ** 3, press.back, press.soil, press.long, press.random, press.got);
  }
  return { deep, lean: weight ? lean / weight / tyre.r : 0, before: firm[2 * REACH], after: firm[0], moved };
}

/**
 * One step for all wheels. wheels: [{ x, y: units, on: what terrainAt says there, load: kN, turn: how fast the tread runs, m/s, vx, vy: how fast the wheel's middle moves over the map, m/s, cx, cy: the way it points, touches }], always the same ones in the same order.
 * slopes: [to x, to y] of the ground around the car, for where lumps land.
 * mud: true for crawler.js: then mud holds each wheel back by itself (S.wheels[i].held, N, and pull: the most it pulls, a share of its load), and is not in "hold".
 * Returns { deep: [units under the untouched ground], hold: force against the way of travel, climb: force against [x, y] }, forces in kN. Emits "rut" and "clod", and puts dust into c.parts.
 */
export function soilStep(sim, c, T, dt, wheels, slopes = [0, 0], mud = false) {
  const S = c.soil ||= { map: createEarthMap(NUMBERS.indexOf(SOILS.bog)), wheels: [], t: 0, n: 0, random: mulberry(7), scatter: mulberry(9) }, tyre = tyreOf(sim.P), climb = [0, 0];
  let hold = 0;
  S.t += dt;
  S.n++;
  S.map.follow(c.x, c.y);
  S.map.ooze(dt, STANDS * UNIT, (deep, t) => closes(SOILS.bog, deep / UNIT, t));
  const deep = wheels.map((w, i) => {
    const was = hold;
    const own = S.wheels[i] ||= { x: w.x, y: w.y, load: w.load, deep: 0, long: 0, owed: 0, dust: 0, far: Infinity };
    let dx = w.x - own.x, dy = w.y - own.y, far = Math.hypot(dx, dy);
    if (far > 60) { dx = dy = far = 0; if (own.last) emitRut(sim, { i, end: true }); own.last = undefined; own.far = Infinity; } // it was put somewhere else: its rut ends, or a strip would reach from there to here
    own.far += far;
    const under = (on, by) => { const x = (w.cx * on + w.cy * by) * UNIT, y = (w.cy * on - w.cx * by) * UNIT; return (groundAt(sim, T, w.x + x, w.y + y, w.on).deep - groundAt(sim, T, w.x - x, w.y - y, w.on).deep) / 2 / (on + by); };
    if (!(own.far < 2)) { own.ground = groundAt(sim, T, w.x, w.y, w.on); own.far = 0; if (mud && own.ground.soil.sticky) { own.falls = under(AHEAD, 0); own.leans = own.ground.base ? under(0, ASIDE) : 0; } }
    const { soil, deep: loose } = own.ground;
    const soft = mud && soil.sticky && loose > 0, air = c.low ? firmer((c.crawl?.truck || CRAWLERS[c.car.id]).tyre, c.low.psi, soil.flat) : 1, rolls = Math.abs(w.vx * w.cx + w.vy * w.cy);
    const bears = w.touches ? (w.give > 0.002 && loose > 0 && !soft && !soil.snow ? shared(soil, tyre, air, w, own.load, loose) : w.load) : 0;
    own.load += (bears - own.load) * Math.min(1, EASE * dt);
    if (soft) own.rides = (own.rides ?? 0) + (rides(soil, tyre, own.load, rolls, air, loose) - (own.rides ?? 0)) * Math.min(1, EASE * dt);
    const kpa = (c.low?.psi || 35) * 6.895, fresh = soil.snow ? sinksIn(loose, kpa, soil.fresh) : Math.min(loose, soft ? own.rides : sinks(soil, own.load, tyre, air)), along = w.turn - (w.vx * w.cx + w.vy * w.cy), across = w.vx * w.cy - w.vy * w.cx, slip = Math.hypot(along, across), v = Math.hypot(w.vx, w.vy);
    const floor = loose && (soil.wet || soil.snow ? loose : Math.min(Math.max(loose, ROAD + SCRAPE), tyre.clear)), left = clamp((floor - own.deep) / 0.02, 0, 1); // nothing loose left, or the car sits on its belly
    const thrown = w.touches ? tyre.b * Math.min(tyre.lug, floor) * tyre.hollow * LOOSE_TREAD * slip * left : 0; // m3 a second
    const n = Math.max(1, Math.ceil(far / (0.3 * UNIT)));
    const press = w.touches && loose > 0 && { back: along >= 0 ? -1 : 1, soil: NUMBERS.indexOf(soil), long: own.long, random: S.scatter };
    const got = w.beside && (lift(S.map, own), loose > 0 ? sideways(own, w, -across, v, dt) : undefined); // earth that it shoves along sideways: plough.js
    if (press) press.got = got;
    let on;
    for (let k = 1; k <= n; k++) { on = stand(S.map, tyre, w.x - dx * (1 - k / n), w.y - dy * (1 - k / n), w.cx, w.cy, fresh, thrown * dt / n, floor, press); own.loose ||= on.moved; }
    if (own.loose && (S.n + i) % 2) { S.map.slide(w.x, w.y, REACH * STEP * UNIT + SLIDES, soil.wall, NUMBERS.indexOf(soil)); own.loose = false; } // every other step is enough
    own.x = w.x; own.y = w.y;
    own.deep = on.deep;
    if (w.beside) {
      own.wall = got ? wallOf(soil, tyre.r, Math.min(w.beside(got.way), loose), own.wave.way === got.way ? own.wave.high : 0, Math.abs(across), w.falls(got.way)) : null;
      lay(S.map, own, w, got, soil, NUMBERS.indexOf(soil), tyre, v, dt, S.scatter);
    }
    own.held = 0; own.pull = undefined; own.grips = soil.snow && pullsOn(soil.snow, kpa, Math.max(0, fresh - on.before), sim.P.kit?.tread || 'dirt', tyre);
    own.slid = [along + ROLLS * rolls, across]; own.tossed = soil.sticky || soil.snow || loose <= 0 || !w.touches ? 0 : tyre.b * Math.min(tyre.lug, loose) * tyre.hollow * LOOSE_TREAD * Math.hypot(...own.slid) * dt; // for grime.js
    sling(sim, c, S, own, w, i, soil, w.touches && loose > 0 && soil.sticky, slopes, dt, tyre);
    if (w.touches && loose > 0) {
      const ahead = w.vx * w.cx + w.vy * w.cy >= 0 ? on.before : on.after, steep = Math.tan(soil.phi / 57.3), up = clamp(on.lean, -steep, steep) * own.load;
      if (soft) {
        const from = clamp(ahead, 0, on.deep), { up, back } = pushes(soil, tyre, from, Math.min(on.deep, loose), rolls, air);
        own.held = back * 1000; own.stands = 1 - Math.min(up, own.load) / Math.max(own.load, 0.1);
        own.pull = tyre.bites * pulls(soil, tyre, Math.min(on.deep, loose), own.load, up, w.give || 0, clamp(Math.min(own.caked || 0, enters(tyre.r, tyre.lug, w.turn, tyre.holds)) / tyre.lug, 0, 1), w.turn, along, own.ground.base);
      } else if (soil.snow) hold += holds(tyre, clamp(ahead, 0, fresh), fresh, soil.fresh) / 1000;
      else if (!soil.sticky || T.ground) hold += pressing(soil, tyre, clamp(ahead, 0, fresh), fresh); // v48LiqStep in terrain.js has mud's
      climb[0] += up * w.cx;
      climb[1] += up * w.cy;
      rut(sim, own, w, i, far, v, slopes);
      throwUp(sim, c, S, own, w, soil, thrown, along, across, slopes, dt, tyre);
    } else if (own.last) { emitRut(sim, { i, end: true }); own.last = undefined; }
    own.costs = hold - was;
    return on.deep * UNIT;
  });
  dirty(sim, c, S, wheels.length > 4 ? wheels.slice(0, 4) : wheels, tyre, dt); // the two of a trailer do not reach the truck, see trailer.js
  return { deep, hold, climb };
}

const MUDDY = 0.12, GOB = 1.6e-4, SPLASH = 0.012; // share of what a spinning tyre tears out of mud that flies at once; m3 of a gob of mud; share of the mud pushed aside that splashes
/** Mud packs the tread (own.caked, metres) and is thrown off it once the tread runs too fast for it to cling, off the back of the tyre along its edge. A wheel that goes fast through deep mud also throws a sheet of it to the side. */
function sling(sim, c, S, own, w, i, soil, inMud, slopes, dt, tyre) {
  if (!inMud && !own.caked) { own.flung = 0; return; }
  const { h, flung } = pack(own.caked || 0, tyre.lug, tyre.r, w.turn, inMud, dt, tyre.holds), rnd = S.random, truck = clamp((sim.P.bodyK || 1) - 1, 0, 1);
  own.caked = h < 1e-4 ? 0 : h;
  if (inMud) own.mud = soil;
  own.flung = flung * tyre.b * 2 * Math.PI * tyre.r; // m3 in this step
  own.gobs = Math.min((own.gobs || 0) + own.flung / GOB, 3);
  const goes = w.vx * w.cx + w.vy * w.cy, way = Math.sign(w.turn) || 1, v = Math.abs(w.turn), tint = (own.mud || SOILS.mud).clod, ground = w.on.h - own.deep * UNIT;
  const gob = (f, s, up, back, high, side, big) => {
    const vx = (w.cx * f - w.cy * s) / V4PU, vy = (w.cy * f + w.cx * s) / V4PU, vh = up / V4PU, over = Math.max(0.5, high * UNIT), rise = vh - slopes[0] * vx - slopes[1] * vy;
    emitClod(sim, underBody(c, { t: S.t, x: w.x + (w.cx * back - w.cy * side) * UNIT, y: w.y + (w.cy * back + w.cx * side) * UNIT, h: ground + over, vx, vy, vh, g: ONE_G, land: clamp((rise + Math.sqrt(Math.max(0, rise * rise + 2 * ONE_G * over))) / ONE_G, 0.05, 4), size: big, turn: rnd(), slope: slopes, tint, bounce: -1 }, over, truck));
  };
  for (; own.gobs >= 1; own.gobs--) {
    const a = 0.12 + 1.1 * rnd() ** 1.6, k = 0.85 + 0.15 * rnd(); // how far the tread has turned past its lowest point; most lets go early
    gob(goes - way * v * k * Math.cos(a), (rnd() - 0.5) * 0.35 * v, v * k * Math.sin(a), -way * tyre.r * Math.sin(a), tyre.r * (1 - Math.cos(a)), (rnd() - 0.5) * tyre.b, 0.14 + 0.5 * rnd() ** 3);
  }
  const deep = inMud ? Math.min(own.deep, 2 * tyre.r) : 0, fast = Math.abs(goes) * Math.sin(Math.acos(clamp(1 - deep / tyre.r, -1, 1))); // the round front of the tyre pushes the mud away this fast at its surface
  if (fast < 1.5) return;
  own.sheet = Math.min((own.sheet || 0) + tyre.b * deep * Math.abs(goes) * SPLASH / GOB * dt, 3);
  for (; own.sheet >= 1; own.sheet--) {
    const out = i % 2 ? -1 : 1, k = 0.35 + 0.65 * rnd(), a = 0.35 + 0.6 * rnd(); // odd wheels are on the left, and y goes to the right
    gob(goes * (0.3 + 1.2 * rnd()), out * fast * k * Math.cos(a), fast * k * Math.sin(a), 0.2 * rnd(), deep, out * tyre.b / 2, 0.12 + 0.55 * rnd() ** 2.5);
  }
}

const BESIDE = 1.45, RIDGE = 0.45; // the drawn strip is wider than the rut by a ridge on each side, this high for its depth: a third of the earth goes there, the rest is pressed together
/** Tells the picture about a wheel's rut: a point every 0.3 to 1.2 m that stays, and between them one that goes with the wheel. */
function rut(sim, own, w, i, far, v, slopes) {
  if (own.deep < 0.002 || own.ground.soil.wet) { // runny mud closes over a rut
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
  if (soil.sticky) thrown *= MUDDY; // mud mostly leaves with the tread, see sling()
  own.owed = Math.min(own.owed + thrown * LUMPS / LUMP * dt, 12);
  for (; own.owed >= 1; own.owed--) {
    const angle = 0.15 + 0.6 * rnd(), k = 0.45 + 0.45 * rnd(), v = w.turn * k, wide = (rnd() - 0.5) * 0.3 * Math.hypot(along, across);
    // Spinning: with the tread. Braking or sliding: pushed along by the tyre.
    const f = spins ? w.vx * w.cx + w.vy * w.cy - v * Math.cos(angle) : -along * 0.5 * k + v * 0.3, s = wide + across * 0.6 * k, up = spins ? v * Math.sin(angle) : 0.3 * k * Math.hypot(along, across) + 0.5;
    const vx = (w.cx * f + w.cy * s) / V4PU, vy = (w.cy * f - w.cx * s) / V4PU, vh = Math.max(3, up / V4PU), from = spins ? -0.25 : 0.2, off = (rnd() - 0.5) * tyre.b * UNIT;
    const rise = vh - slopes[0] * vx - slopes[1] * vy, size = (0.09 + 0.3 * rnd() ** 3) * soil.lump, turn = rnd(), stone = turn * 9.7 % 1 < soil.stony;
    emitClod(sim, underBody(c, { t: S.t, x: w.x + (w.cx * from) * UNIT - w.cy * off, y: w.y + (w.cy * from) * UNIT + w.cx * off, h: low + 1.2, vx, vy, vh, g: ONE_G, land: clamp((rise + Math.sqrt(rise * rise + 2 * ONE_G * 1.2)) / ONE_G, 0.05, 4), size, turn, slope: slopes, ...(stone ? { bounce: STONE, tint: soil.stone || GREY } : { tint: soil.clod }) }, 1.2, clamp((sim.P.bodyK || 1) - 1, 0, 1)));
  }
  own.dust = Math.min(own.dust + thrown * soil.dusty * 4000 * dt, 3);
  for (; own.dust >= 1; own.dust--) if (c.parts.length < 400) {
    const v = spins ? -Math.min(w.turn, 14) * 0.35 : 0, big = 0.8 + 0.5 * rnd();
    c.parts.push({ x: w.x + (rnd() - 0.5) * 5, y: w.y + (rnd() - 0.5) * 5, h: low + 3, vx: (w.vx * 0.3 + w.cx * v) / V4PU + (rnd() - 0.5) * 30, vy: (w.vy * 0.3 + w.cy * v) / V4PU + (rnd() - 0.5) * 30, vh: 6 + rnd() * 12, l: 0, m: (0.7 + rnd() * 0.8) * big, r: (4 + rnd() * 5) * big, c: soil.tint, a: soil.snow ? 0.4 : 0.8 });
  }
}
