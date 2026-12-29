// How dirty the player's car is: a small map of its outside with mud and dust on it. Mud is thrown there by the wheels, along the same ways as the gobs that are seen flying; dust settles; water washes both off, the sun dries it. Only for the eye: nothing here touches the driving.
// render/grime.js draws it. Where the numbers come from and what is our own choice: docs/mud.md. Metres and seconds unless a name says something else.
import { CRAWLERS } from './crawler.js';
import { clamp, mulberry } from './util.js';

const UNIT = 10.17, G = 9.81;
export const ACROSS = 128, ROWS = 32; // the map: 128 x 128 points of [mud, dust, how wet, -]. Each part of the car is 32 rows of it, from below up (the roof: from left to right)
export const PARTS = { left: 0, right: 1, top: 2, back: 3, front: 4 }; // back and front share the last 32 rows, half each
const SETTLES = 0.25; // seconds between two rounds over the whole map
const DRIES = 100, DUSTS = 35, RAINS = 90; // seconds: mud dries, a car on a dusty road at 30 mph is mostly dusty in twice that, rain takes most of it off
export const ROLLS = 0.06; // a rolling wheel throws loose earth as if it slipped this share of its speed: our own choice
const SPLASHES = 120, SHARE = 6; // one of so many gobs is followed to the body, and leaves its dirt there

const make = c => {
  const truck = CRAWLERS[c.car?.id] || c.car?.towed, { len = 48, wid = 22 } = c.car || {}; // towed: a trailer, see trailer.js
  return { data: new Uint8Array(ACROSS * ACROSS * 4), size: [len, truck ? (truck.roof || truck.tall) * UNIT : 13, wid], mud: [0.32, 0.23, 0.145], dust: [0.62, 0.52, 0.36], since: 0, fresh: true, any: false, random: mulberry(11), wheels: [0, 1, 2, 3].map(() => ({ mud: 0, dust: 0, wet: 0, tread: 0 })), owes: [0, 0, 0, 0], crumbs: [0, 0, 0, 0], splashes: [0, 0, 0, 0] };
};
/** Place in the map of a point on a part. u: 0 at the back (or left) to 1, v: 0 below (or left, on the roof) to 1. */
const column = (part, u) => (part < 3 ? u * (ACROSS - 1) : (part - 3) * ACROSS / 2 + u * (ACROSS / 2 - 1)), row = (part, v) => Math.min(part, 3) * ROWS + v * (ROWS - 1);

/** A gob lands: r: points of the map, much: 0 to 255 in its middle. what: 0 mud, 1 dry earth. */
export function splat(g, part, u, v, r, much, what = 0) {
  if (!what && much > 60) splat(g, part, u, v, 5 * r + 3, 0.07 * much); // and droplets around it
  if (u < 0 || u > 1 || v < 0 || v > 1) return;
  const x = column(part, u), y = row(part, v), low = Math.min(part, 3) * ROWS, left = part < 3 ? 0 : (part - 3) * ACROSS / 2, right = part < 3 ? ACROSS : left + ACROSS / 2;
  for (let j = Math.max(low, Math.ceil(y - r)); j <= Math.min(low + ROWS - 1, y + r); j++) for (let i = Math.max(left, Math.ceil(x - r)); i <= Math.min(right - 1, x + r); i++) {
    const d = Math.hypot(i - x, j - y) / r;
    if (d >= 1) continue;
    const k = (j * ACROSS + i) * 4;
    g.data[k + what] = Math.min(255, g.data[k + what] + much * (1 - d * d));
    if (!what) g.data[k + 2] = 255;
  }
  g.fresh = g.any = true;
}
const towards = (a, b, k) => { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; };

/** The car's outside, in metres: panels stand this far from its middle (tyres and flares stick out past the doors), sills this high, bonnet and glass above it. */
const bodyOf = (c, g) => { const [len, high, wid] = g.size.map(v => v / UNIT), truck = !!CRAWLERS[c.car?.id] || !!c.car?.towed; return { len, high, end: len / 2, side: wid / 2 * (truck ? 0.9 : 0.94), sill: at => (truck ? 0.42 + 0.35 * clamp((Math.abs(at) / len - 0.36) / 0.12, 0, 1) : 0.17), // a truck's bumpers hang higher, so that it can drive up a bank
     bonnet: high * 0.6, glass: len * 0.17 }; };
const NEAR = 0.12, CATCHES = 0.35, WAKE = 0.35; // metres beside a panel where it catches droplets, how many of them, and how many of those behind the car the air carries back onto it: our own choice

/**
 * Follows one gob from a tyre until it hits the car or the ground, in the car's own frame: x forwards from its middle, y up, z to the right, metres, and speeds as seen from the car. So where the mud lands follows from how the wheel stands and how fast it turns.
 * hub: [x, radius] of its wheel, whose arch it can fly around in. leaves(part, u, v): called where it hits. drag: of the air, 1/m, for droplets: a gob of 7 cm hardly feels it. wind: the air as seen from the car.
 */
export function fly(b, hub, x, y, z, vx, vy, vz, rnd, leaves, drag = 0, windX = 0, windZ = 0) {
  const fast = Math.hypot(vx, vy, vz), long = Math.min(1.2, (vy + Math.sqrt(vy * vy + 2 * G * Math.max(y, 0))) / G), n = Math.min(30, Math.ceil(long * fast / 0.2)), dt = long / n, top = at => (at > b.glass ? b.bonnet : b.high);
  const arch = (x1, y1) => Math.hypot(x1 - hub[0], y1 - hub[1]) < 1.3 * hub[1];
  let near = 0, beside; // one of the places where it passed close to a panel
  for (let k = 0; k < n; k++) {
    const x0 = x, y0 = y, z0 = z;
    if (drag) { const ax = vx - windX, az = vz - windZ, slows = drag * Math.hypot(ax, vy, az) * dt; vx -= ax * slows; vy -= vy * slows; vz -= az * slows; }
    x += vx * dt; y += vy * dt - G * dt * dt / 2; z += vz * dt; vy -= G * dt;
    if (Math.abs(x) < b.end && y > b.sill(x) && y < b.high) {
      const gap = Math.abs(z) - b.side;
      if (gap > 0 && gap < NEAR && !arch(x, y) && y < top(x)) { near++; if (rnd() * near < 1) beside = [z < 0 ? PARTS.left : PARTS.right, x / b.len + 0.5, y / b.high]; }
      if (gap <= 0 && y < top(x) && !arch(x, y)) {
        if (Math.abs(z0) >= b.side) { const t = (Math.abs(z0) - b.side) / Math.abs(z - z0); leaves(z < 0 ? PARTS.left : PARTS.right, (x0 + (x - x0) * t) / b.len + 0.5, (y0 + (y - y0) * t) / b.high); } else if (arch(x0, y0) && Math.abs(x0) < b.end) return; // the back of the wheel arch keeps it
        else if (Math.abs(x0) >= b.end) leaves(x > 0 ? PARTS.front : PARTS.back, z / b.side / 2 + 0.5, y / b.high);
        else if (y0 > y) leaves(PARTS.top, x / b.len + 0.5, z / b.side / 2 + 0.5);
        return;
      }
    }
    if (x < -b.end && x0 >= -b.end - 0.6 && Math.abs(z) < b.side + 0.3 && y < b.high * 1.2 && rnd() < WAKE * 0.5) return leaves(PARTS.back, clamp(z / b.side / 2 + 0.5, 0, 1), clamp(y * (0.6 + 0.6 * rnd()) / b.high, 0, 1));
  }
  if (near && rnd() < CATCHES) leaves(...beside);
}

/** wheels: as in soilStep(), S.wheels: what soil.js keeps for each: ground, flung (m3 of mud in this step), tossed (m3 of loose earth), slid ([along, across]), caked, sheet, deep. */
export function dirty(sim, c, S, wheels, tyre, dt) {
  const g = c.grime ||= make(c), b = bodyOf(c, g), rnd = g.random, v = Math.hypot(c.vx, c.vy) / UNIT, ca = Math.cos(c.a), sa = Math.sin(c.a), ahead = (c.vx * ca + c.vy * sa) / UNIT, aside = (c.vy * ca - c.vx * sa) / UNIT;
  const mud = (big, much) => (part, u, at) => splat(g, part, u, at, big, much), earth = (part, u, at) => { splat(g, part, u, at, 0.9 + 1.6 * rnd() ** 3, 30 + 60 * rnd(), 1); };
  let dust = 0;
  wheels.forEach((w, i) => {
    const own = S.wheels[i], { soil, deep } = own.ground, dx = w.x - c.x, dy = w.y - c.y, x = (dx * ca + dy * sa) / UNIT, z = (dy * ca - dx * sa) / UNIT, runs = Math.abs(w.turn), way = Math.sign(w.turn), fore = w.cx * ca + w.cy * sa, right = w.cy * ca - w.cx * sa, hub = [x, tyre.r]; // fore, right: the way the wheel points, steered
    /** A gob that leaves at a place on the tyre with a speed, both in the wheel's directions: forwards, right, up. */
    const go = (at, over, high, f, s, up, leaves, drag) => fly(b, hub, x + at * fore - over * right, high, z + at * right + over * fore, f * fore - s * right, up, f * right + s * fore, rnd, leaves, drag, -ahead, -aside);
    if (w.touches && deep > 0) dust += soil.dusty * (runs > 1 ? 0.2 + runs / 16 : 0) / 4;
    if (dust) towards(g.dust, soil.tint, dt * 0.3);
    const on = g.wheels[i], inMud = w.touches && soil.sticky && deep > 0.03, under = c.water?.wade?.wheels?.[i] > 0.08;
    if (inMud || own.caked) g.any = true;
    on.tread = clamp((own.caked || 0) / tyre.lug, 0, 1);
    on.wet = inMud || under ? 1 : on.wet * Math.exp(-dt / DRIES);
    if (inMud) on.mud += (1 - on.mud) * (1 - Math.exp(-dt * (0.15 + runs * 0.12))); else on.mud *= Math.exp(-dt * (under ? 1.5 : runs / 400)); // on dry ground a lump flies off now and then: in 400 m most of them
    on.dust = under ? 0 : on.dust + (0.85 - on.dust) * Math.min(1, 4 * soil.dusty * (w.touches && deep > 0 && runs > 1 ? 1 : 0) * dt / 40);
    if (own.flung > 0) { // mud lets go of the tread, as fast as the tread runs and along its edge
      towards(g.mud, own.mud.tint, dt);
      g.owes[i] = Math.min(6, g.owes[i] + own.flung / 1.6e-4 / SHARE);
      for (; g.owes[i] >= 1; g.owes[i]--) {
        const a = 0.12 + 1.35 * rnd(), out = runs * (0.85 + 0.15 * rnd());
        go(-way * tyre.r * Math.sin(a), (rnd() - 0.5) * tyre.b, tyre.r * (1 - Math.cos(a)), -way * out * Math.cos(a), (rnd() - 0.5) * 0.35 * runs, out * Math.sin(a), mud(0.75 + 1.5 * rnd() ** 4, 90 + 130 * rnd()));
        for (let n = 0; n < 3; n++) go(-way * tyre.r * Math.sin(a), (rnd() - 0.5) * tyre.b, tyre.r * (1 - Math.cos(a)), -way * out * Math.cos(a), (rnd() - 0.5) * 0.8 * runs, out * Math.sin(a), mud(0.7 + 0.5 * rnd(), 40 + 70 * rnd()), 2.6e-4 / (0.001 + 0.005 * rnd())); // with droplets, see below
      }
    }
    if (own.tossed > 0) { // loose earth, as throwUp() in soil.js throws it
      const [along, across] = own.slid, spins = along > 0;
      g.crumbs[i] = Math.min(4, g.crumbs[i] + own.tossed / 1.2e-5);
      for (; g.crumbs[i] >= 1; g.crumbs[i]--) {
        const a = 0.15 + 0.9 * rnd(), k = 0.45 + 0.45 * rnd(), slip = Math.hypot(along, across), goes = w.vx * w.cx + w.vy * w.cy;
        go(spins ? -0.25 : 0.2, (rnd() - 0.5) * tyre.b, 0.1, spins ? -w.turn * k * Math.cos(a) : -along * 0.5 * k + w.turn * k * 0.3 - goes, (rnd() - 0.5) * (0.3 * slip + (spins ? 0.35 * runs : 0)) - across * 0.6 * k, spins ? w.turn * k * Math.sin(a) : 0.3 * k * slip + 0.5, earth);
      }
    }
    if (!soil.sticky || !w.touches || !(deep > 0)) return;
    const goes = w.vx * w.cx + w.vy * w.cy, fast = Math.abs(goes) * Math.sin(Math.acos(clamp(1 - own.deep / tyre.r, -1, 1)));
    if (!(fast > 1.5)) return;
    g.splashes[i] = Math.min(8, g.splashes[i] + tyre.b * own.deep * Math.abs(goes) * SPLASHES * dt); // what the round front of a tyre pushes up flies ahead and to the sides of where the wheel points, and the car drives into it
    for (; g.splashes[i] >= 1; g.splashes[i]--) {
      const f = goes * (0.3 + 1.2 * rnd()), s = (2 * rnd() - 1) * 0.7 * fast, seen = ahead * fore + aside * right, drift = aside * fore - ahead * right;
      go(Math.sign(goes) * tyre.r, (rnd() - 0.5) * 1.5 * tyre.b, own.deep + 0.02, f - seen, s - drift, fast * (0.3 + 0.7 * rnd()), mud(0.75 + 1.9 * rnd() ** 4, 90 + 140 * rnd()));
      for (let n = 0; n < 8; n++) { const f = goes * (0.3 + 1.7 * rnd()), s = (2 * rnd() - 1) * 0.9 * fast; go(Math.sign(goes) * tyre.r, (rnd() - 0.5) * 1.5 * tyre.b, own.deep + 0.02, f - seen, s - drift, fast * rnd(), mud(0.7 + 0.5 * rnd(), 40 + 90 * rnd()), 2.6e-4 / (0.001 + 0.005 * rnd())); } // and droplets of 1 to 6 mm, up to twice as fast as the wheel, as spray leaves a wedge; the air stops them, and the car catches up with them
    }
  });
  lies(c, S, g, rnd);
  g.since += dt;
  if (g.since < SETTLES) return;
  settle(sim, c, S, g, dust, v, b.high, g.since);
  g.since = 0;
}

const FIELD = { soil: { dusty: 1, tint: [0.62, 0.52, 0.36] }, deep: 0.03 }; // dry earth and grass beside a road
/** A car beside the asphalt of a road course, where the ground stays as it is: the same dirt off its wheels. at: [[x, y]] of the wheels in the car's directions, units, front ones first. */
export function offRoad(sim, c, { at, lock, tyre, spin }, dt) {
  const S = c.field ||= { wheels: at.map(() => ({ ground: FIELD, deep: 0, slid: [0, 0], tossed: 0, flung: 0 })) }, ca = Math.cos(c.a), sa = Math.sin(c.a);
  dirty(sim, c, S, at.map(([x, y], i) => {
    const a = i < 2 ? lock : 0, cx = ca * Math.cos(a) - sa * Math.sin(a), cy = sa * Math.cos(a) + ca * Math.sin(a), vx = (c.vx - c.av * (sa * x + ca * y)) / UNIT, vy = (c.vy + c.av * (ca * x - sa * y)) / UNIT, goes = vx * cx + vy * cy, along = i < 2 ? 0 : spin / UNIT, across = vx * cy - vy * cx;
    S.wheels[i].slid = [along + ROLLS * Math.abs(goes), across];
    S.wheels[i].tossed = tyre.b * 0.004 * Math.hypot(along + ROLLS * Math.abs(goes), across) * dt;
    return { x: c.x + ca * x - sa * y, y: c.y + sa * x + ca * y, vx, vy, cx, cy, turn: goes + along, touches: true };
  }), tyre, dt);
}

/** A truck on its side or roof gets what it lies in. */
function lies(c, S, g, rnd) {
  const s = c.crawl;
  if (!s || s.Z[2] > 0.5 || !(s.touch > 300)) return;
  const { soil, deep } = S.wheels[0].ground, parts = [];
  if (!(deep > 0)) return;
  if (Math.abs(s.Y[2]) > 0.4) parts.push(s.Y[2] < 0 ? PARTS.left : PARTS.right);
  if (s.Z[2] < -0.3) parts.push(PARTS.top);
  for (const p of parts) {
    const u = rnd(), v = rnd();
    splat(g, p, u, v, 2 + 3 * rnd(), soil.sticky ? 90 : 14);
    if (soil.sticky) continue;
    const k = (Math.round(row(p, v)) * ACROSS + Math.round(column(p, u))) * 4;
    for (const q of [k - 4, k, k + 4]) if (q >= 0 && q < g.data.length) g.data[q + 1] = Math.min(255, g.data[q + 1] + 90);
    towards(g.mud, soil.tint, 0.02);
  }
}

/** Four times a second, over the whole car: dust settles, mud dries, water washes. */
function settle(sim, c, S, g, dust, v, high, dt) {
  const { data } = g, rain = sim.save.wx?.sky === 'rain', wet = c.water?.wade?.wheels, deep = wet && Math.max(...wet) > 0.03, some = rain ? 0 : dust * dt / DUSTS;
  if (!g.any && !(some > 0)) return;
  g.any = g.fresh = true;
  const dries = Math.exp(-dt / DRIES), rains = rain ? Math.exp(-dt / RAINS) : 1, inside = Math.exp(-dt * (0.5 + 0.35 * v)), splashed = Math.exp(-dt * 0.12 * v), random = g.random;
  const lose = (k, by) => { data[k] = data[k] * by + random() * 0.99; };
  for (let j = 0; j < ACROSS; j++) {
    const part = j >> 5, t = (j & 31) / 31;
    for (let i = 0; i < ACROSS; i++) {
      const k = (j * ACROSS + i) * 4, back = part === 3 && i < ACROSS / 2, x = part < 3 ? i / (ACROSS - 1) : back ? 0 : 1;
      if (some) { // most of it at the back and low down
        const much = part < 2 ? (1 - 0.55 * t) * (1.05 - 0.45 * x) : part === 2 ? 0.45 : back ? 1.1 : 0.5 - 0.2 * t;
        data[k + 1] = Math.min(255, data[k + 1] + (255 * much - data[k + 1]) * some * (1 + data[k + 2] / 255) + random() * 0.99 * (data[k + 1] < 255 * much ? 1 : 0));
      }
      if (rain) { lose(k, rains); lose(k + 1, rains * rains); data[k + 2] = Math.max(data[k + 2], 200); } else if (data[k + 2]) data[k + 2] = data[k + 2] * dries;
      if (!deep || part === 2) continue;
      const left = part === 0 ? 1 : part === 1 ? 0 : (i & 63) < 32 ? 1 : 0, line = wet[left] * x + wet[2 + left] * (1 - x), y = t * high; // up to where the water stands here
      if (y > line + 0.5) continue;
      const by = y < line ? inside : splashed;
      data[k] *= by; data[k + 1] *= by; data[k + 2] = 255;
    }
  }
  S.wheels.forEach((own, i) => { if (own.caked && (rain || wet?.[i] > 0.05)) own.caked *= rain ? rains : inside; });
}
