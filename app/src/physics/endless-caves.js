// Caves of the Endless Rockies: old mine tunnels through a mountain and caverns at the end of a trail. A cave is a tube of rock along a trail that lies under the mountain, so its floor has a height of its own, apart from the hill above it: endless-rockies.js asks here only while the truck is inside. Where they are dug: endless-network.js. The picture: world/endless/caves.js.
// Metres; s along the trail, y to the right of its middle, up from the floor.
import { ease } from './endless-kit.js';
import { clamp } from './util.js';

export const COVER = 6.5; // so much mountain stands above the road where a cave begins
export const STRAIGHT = 15; // from a mouth on it goes straight in for so long: the hole in the hillside is cut as wide as the tube (MOUTH_CUT in world/surface.js)
export const FACE = 2.4; // how steep the rock around a mouth stands
const MOUTH = 3.5, HIGH = 4.7, BODY = 4.3, ROOF = 5.5; // half as wide and as high at a mouth, and further in
const POWER = [10 / 3, 8 / 3]; // the shape across, a rounded arch: (|y| / half) ** first + (up / high) ** second = 1
const YARD = 21;
const POST = 1.1, EVERY = 1.2; // the walls stop a truck as rows of circles: how thick, and how far apart

/** The arch: at a share t from 0 (the floor on the right) over 0.5 (the top) to 1: [y, up] for half = high = 1. */
export function arch(t) { const a = t * Math.PI, c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** (2 / POWER[0]), Math.max(0, Math.sin(a)) ** (2 / POWER[1])]; }

/** trail: with x, z, h, step, n, long. dug: { s0, s1: its mouths, end: closed at s1, style: 'mine' or 'natural', hall: { s, half, high, reach } or nothing }. */
export function createCave(trail, { s0, s1, end, style, hall }, { bumps, luck }) {
  const { x: X, z: Z, h: H, step, n, long } = trail, k0 = Math.round(s0 / step), k1 = end ? n - 1 : Math.round(s1 / step), first = Math.max(0, k0 - 9), last = Math.min(n - 1, k1 + 9), seed = trail.key % 977;
  const back = end ? hall.s + hall.reach : s1; // where the rock closes behind the last hall
  /** How far a hall is open at s, 0 to 1: an egg along the trail. */
  const open = s => (hall ? Math.sqrt(Math.max(0, 1 - ((s - hall.s) / hall.reach) ** 2)) : 0);
  const inner = s => ease(Math.min(s - s0, end ? 1e9 : s1 - s) / 14);
  const half = s => { if (end && s >= back) return 0; const a = open(s), tube = end && s > hall.s ? 0 : MOUTH + (BODY - MOUTH + 0.45 * bumps(s / 9, seed, 430)) * inner(s); return hall ? Math.max(tube, hall.half * a) : tube; };
  const high = s => { const a = open(s), tube = HIGH + (ROOF - HIGH + 0.5 * bumps(s / 12, seed, 431)) * inner(s); return hall ? tube + Math.max(0, hall.high - tube) * ease(a * 1.25) : tube; };
  const memo = { x: NaN, z: NaN, at: null };
  /** Where a place of the map is, seen from the road underground: { s, y, h: of the road there, x, z: the nearest place on it, way }. s runs on past both ends. */
  function at(x, z) {
    if (x === memo.x && z === memo.z) return memo.at;
    let best = Infinity, k = first, t = 0;
    for (let q = first; q < last; q++) {
      const vx = X[q + 1] - X[q], vz = Z[q + 1] - Z[q]; let u = ((x - X[q]) * vx + (z - Z[q]) * vz) / (vx * vx + vz * vz); if (u < 0 && q > first) u = 0; if (u > 1 && q < last - 1) u = 1;
      const ex = x - X[q] - vx * u, ez = z - Z[q] - vz * u, d = ex * ex + ez * ez; if (d < best) { best = d; k = q; t = u; }
    }
    const vx = X[k + 1] - X[k], vz = Z[k + 1] - Z[k], l = Math.hypot(vx, vz), px = X[k] + vx * t, pz = Z[k] + vz * t, u = clamp(t, 0, 1);
    memo.x = x; memo.z = z;
    return memo.at = { s: (k + t) * step, y: ((z - pz) * vx - (x - px) * vz) / l, h: H[k] + (H[k + 1] - H[k]) * u, x: px, z: pz, k: vz / l, way: Math.atan2(vz, vx) };
  }
  /** [x, z, heading, height of the road] at s, y; also past the end. */
  function place(s, y = 0) {
    const q = clamp(s / step, 0, n - 1.001), k = Math.floor(q), p = Math.max(0, k - 1), m = Math.min(n - 1, k + 2), t = s / step - k, u = clamp(t, 0, 1), a = Math.atan2(Z[m] - Z[p], X[m] - X[p]);
    return [X[k] + (X[k + 1] - X[k]) * t - Math.sin(a) * y, Z[k] + (Z[k + 1] - Z[k]) * t + Math.cos(a) * y, a, H[k] + (H[k + 1] - H[k]) * u];
  }
  /** The floor at s, y above the road: uneven, and banked up where it meets the walls. */
  const floor = (s, y, x, z) => 0.05 * bumps(x / 2.2, z / 2.2, 432) * inner(s) + 0.13 * bumps(x / 6, z / 6, 433) * open(s) + 0.5 * ease((Math.abs(y) - half(s) + 0.9) / 1.4) * inner(s);
  const inside = (s, y, far = 0) => s > s0 && s < back + far && Math.abs(y) < half(s) + far;

  // ---- what stands in it: dripstone beside the walls of a hall, crystals, and what miners left. On the floor it stops a truck
  const things = [], put = (kind, s, y, size, k) => things.push({ kind, s, y, size, turn: 6.283 * luck(seed, k, 441), id: luck(seed, k, 442) });
  if (hall) {
    const N = Math.round(hall.reach * hall.half / 7);
    for (let k = 0; k < N; k++) { // around the hall, close to its wall
      const a = 6.283 * (k + 0.7 * luck(seed, k, 443)) / N, s = hall.s + Math.cos(a) * hall.reach * 0.86, y = Math.sin(a) * half(s) * 0.86;
      if (s < s0 + 16 || !end && s > s1 - 16 || Math.abs(y) < 4.6 && (!end || s < hall.s)) continue;
      const which = luck(seed, k, 444); put(which < 0.42 ? 'crystals' : 'stalagmite', s, y, which < 0.42 ? 0.8 + 1.5 * luck(seed, k, 445) : 0.7 + 1.6 * luck(seed, k, 445) ** 2, k);
      if (which > 0.86) things.at(-1).kind = 'column';
    }
  }
  for (let s = s0 + 20, k = 100; s < (end ? hall.s : s1 - 20); s += 7 + 9 * luck(seed, k, 446), k++) { // a few along the way
    if (open(s) > 0.3) continue;
    const y = (luck(seed, k, 447) < 0.5 ? -1 : 1) * (half(s) - 0.15); if (style === 'natural' || luck(seed, k, 448) < 0.3) put(luck(seed, k, 449) < 0.55 ? 'crystals' : 'stalagmite', s, y, 0.35 + 0.5 * luck(seed, k, 450), k);
  }
  const solid = [];
  for (const o of things) { const r = (o.kind === 'column' ? 0.75 : 0.42) * o.size; if (half(o.s) - Math.abs(o.y) > r + 0.4) { const [x, z] = place(o.s, o.y); solid.push({ t: 0, x, z, r }); } }
  { // the walls: around the plan of the cave, evenly
    const edge = [], fine = 0.25; for (const side of [-1, 1]) { const line = []; for (let s = s0 - 1; s <= back; s += s > back - 3 ? 0.04 : fine) line.push([s, side * Math.max(half(s), s < s0 ? MOUTH : 0)]); edge.push(line); }
    for (const line of edge) {
      let gone = EVERY; for (let k = 1; k < line.length; k++) {
        const [s, y] = line[k], [p, q] = line[k - 1], l = Math.hypot(s - p, y - q); gone += l; if (gone < EVERY) continue; gone = 0;
        const ns = -(y - q) / l * Math.sign(y || q || 1), ny = (s - p) / l * Math.sign(y || q || 1), [x, z] = place(s + ns * POST, y + ny * POST); solid.push({ t: 0, x, z, r: POST });
      }
    }
    if (end) { const [x, z] = place(back + POST, 0); solid.push({ t: 0, x, z, r: POST }); }
  }
  const box = [Infinity, -Infinity, Infinity, -Infinity]; for (const { x, z, r } of solid) { box[0] = Math.min(box[0], x - r); box[1] = Math.max(box[1], x + r); box[2] = Math.min(box[2], z - r); box[3] = Math.max(box[3], z + r); }
  const mouth = (s, on) => { const [x, z, , h] = place(s), [u, v] = place(s + on * STRAIGHT); return { s, x, z, h, on, way: Math.atan2(v - z, u - x), half: MOUTH, high: HIGH }; };
  return {
    trail, s0, s1, back, end, style, hall, k0, k1, half, high, open, inner, at, place, floor, inside, things, solid, box, seed,
    /** Where it opens: way points into the mountain. */
    mouths: end ? [mouth(s0, 1)] : [mouth(s0, 1), mouth(s1, -1)],
    /** How far in a place is, metres from the nearest mouth, below 0 outside. */
    depth: s => (end ? s - s0 : Math.min(s - s0, s1 - s)),
    /** For the camera, in game units. x, z: the truck. low: 0 to 1, how much it has to stay under a roof there. keep(eye): moves [x, height, z] to a place inside, or in front of the hole. */
    room(x, z, unit) {
      const deep = this.depth(at(x / unit, z / unit).s);
      return { low: ease((deep + 15) / 13), keep(eye) {
        const p = at(eye[0] / unit, eye[2] / unit), s = clamp(p.s, s0, end ? back : s1), out = Math.max(0, -Math.min(p.s - s0, end ? 1e9 : s1 - p.s)); if (out > 14) return;
        const wide = Math.max(0.5, half(s) - 0.9) + out * 1.6, y = clamp(p.y, -wide, wide), top = p.h + Math.max(1.2, high(s) * Math.max(0.05, 1 - Math.min(0.98, Math.abs(y) / (half(s) + 0.01 + out * 1.6)) ** (10 / 3)) ** (3 / 8) - 0.7) + out * 1.3;
        if (y !== p.y || end && p.s > back - 1) { const q = place(end ? Math.min(p.s, back - 1) : p.s, y); eye[0] = q[0] * unit; eye[2] = q[1] * unit; }
        eye[1] = Math.min(Math.max(eye[1], (p.h + 0.5) * unit), top * unit);
      } };
    },
    /** Is a truck at this place and height on the road just before a mouth or inside? was: it was in this cave a moment ago. */
    holds(x, z, h, was) {
      const p = at(x, z), deep = this.depth(p.s);
      if (was) return deep > 0 ? Math.abs(p.y) < half(clamp(p.s, s0, back)) + 3 : deep > -26 && Math.abs(p.y) < 6 && h < p.h + 2.5;
      return deep > -22 && deep < 1 && Math.abs(p.y) < 5 && Math.abs(h - p.h) < 2.5;
    },
  };
}

/** A place to dig through a mountain: looks along a way ([[x, z], ...], from findWay) for two of its points that see each other through the rock. Returns { i, j, points: what comes in place of the way between them, in: [x, z] and out: its mouths } or nothing. */
export function boreThrough(way, natural, pick) {
  const n = way.length, H = way.map(p => natural(...p)), gone = [0]; for (let k = 1; k < n; k++) gone.push(gone[k - 1] + Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]));
  let best, most = -Infinity;
  const turn = (p, q, dx, dz) => ((q[0] - p[0]) * dx + (q[1] - p[1]) * dz) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1);
  for (let i = 0; i < n; i++) if (gone[i] > 90) for (let j = i + 2; j < n && gone[n - 1] - gone[j] > 90; j++) {
    const [ax, az] = way[i], [bx, bz] = way[j], L = Math.hypot(bx - ax, bz - az); if (L < 95 || L > 250 || Math.abs(H[j] - H[i]) > 0.1 * L) continue;
    const dx = (bx - ax) / L, dz = (bz - az) / L, cover = t => natural(ax + dx * t, az + dz * t) - H[i] - (H[j] - H[i]) * t / L;
    if (cover(L * 0.3) < 12 || cover(L * 0.5) < 14 || cover(L * 0.7) < 12) continue;
    if (turn(way[Math.max(0, i - 1)], way[i], dx, dz) < -0.25 || turn(way[j], way[Math.min(n - 1, j + 1)], dx, dz) < -0.25) continue;
    const t0 = into(cover, 0, 1), t1 = L - into(t => cover(L - t), 0, 1); if (!(t0 < 34 && L - t1 < 34 && t1 - t0 > 60)) continue;
    let least = Infinity; for (let t = t0 + 10; t < t1 - 9; t += 5) least = Math.min(least, cover(t)); if (least < 9) continue;
    const v = 22 * (gone[j] - gone[i]) / L + Math.min(30, cover(L / 2)) - Math.abs(t0 - 14) - Math.abs(L - t1 - 14) - 0.15 * Math.abs(L - 160); if (v > most) { most = v; best = { i, j, L, t0, t1, dx, dz, ax, az, cover }; }
  }
  if (!best) return undefined;
  const { i, j, t0, t1, dx, dz, ax, az } = best, long = t1 - t0, at = (t, y = 0) => [ax + dx * t - dz * y, az + dz * t + dx * y], points = [at(t0), at(t0 + STRAIGHT + 1)], room = long - 2 * STRAIGHT - 2, sway = (pick(1) < 0.5 ? -1 : 1) * Math.min(9, room * 0.12);
  if (room > 36) points.push(at(t0 + long * 0.38, sway), at(t0 + long * 0.62, sway * (pick(2) < 0.4 ? -0.8 : 1))); // not straight: the light at the end is not seen at once
  points.push(at(t1 - STRAIGHT - 1), at(t1));
  return { i, j, points, in: at(t0), out: at(t1), cover: best.cover(t0 + long / 2), levels: [H[i], H[j]] };
}
/** How far to go until the mountain stands COVER above the road and stays there. */
function into(cover, from, by) { for (let t = from + 8; t < 36; t += by) if (cover(t) > COVER && cover(t + 7) > COVER + 1.5 && cover(t + 14) > COVER + 2.5) return t; return Infinity; }

/** A mountainside to dig a dead end into: { x, z: the place before it, h, in: mouth, points: from there to the last hall, long, hall } or nothing. (x, z): a place on the slope. */
export function boreInto(x, z, natural, pick) {
  const d = 10, gx = natural(x + d, z) - natural(x - d, z), gz = natural(x, z + d) - natural(x, z - d), l = Math.hypot(gx, gz), steep = l / 2 / d; if (steep < 0.42) return undefined;
  const dx = gx / l, dz = gz / l, h = natural(x, z), cover = t => natural(x + dx * t, z + dz * t) - h, t0 = into(cover, 0, 1); if (!(t0 < 30)) return undefined;
  const long = 74 + 50 * pick(1), half = 11.5 + 3 * pick(2), reach = half * (1.05 + 0.25 * pick(3)), high = 8.5 + 3 * pick(4), at = (t, y = 0) => [x + dx * t - dz * y, z + dz * t + dx * y], sway = (pick(5) < 0.5 ? -1 : 1) * (10 + 10 * pick(6)), end = t0 + long;
  const points = [at(t0), at(t0 + STRAIGHT + 1), at(t0 + long * 0.45, sway * 0.55), at(end - reach * 1.25, sway), at(end, sway * 1.1), at(end + reach * 0.45, sway * 1.12)];
  for (const [t, y, need] of [[t0 + 25, sway * 0.3, 9], [t0 + long * 0.45, sway * 0.55, 10], [end - reach, sway, high + 4], [end, sway, high + 5], [end, sway + half, high + 3], [end, sway - half, high + 3], [end + reach, sway, high + 3]]) { const [u, v] = at(t, y); if (natural(u, v) - h < need) return undefined; }
  const [ex, ez] = at(t0 - YARD); // a level place before it, half dug out and half filled up, to turn in
  return { x: ex, z: ez, h, in: points[0], points, hall: { half, high, reach, from: reach * 0.45 }, steep, t0 };
}
