// What the other car of a tandem run means to drive: a line without corners, the angle of the car along it, and the speed its tires allow there. docs/tandem.md.
import { reach } from './drift-car.js';
import { v27Contact } from '../physics/collide.js';
import { driftLine } from '../physics/drift-line.js';
import { ONE_G, terrainAt } from '../physics/terrain.js';
import { clamp, lerp } from '../physics/util.js';

const M = 10.17;       // units in a meter
const STEP = 10;       // units between two points of the line, 1 m
const SOFT = 28;       // units: corners of the line are rounded over this length
const SWING = 2.4;     // radians a second: the car swings from one side to the other no faster than this, 137 degrees

/** A curve with a bell over `wide` points to each side; the ends meet on a closed track. wide may be a number or one for each point. */
function soften(from, wide, open) {
  const n = from.length, to = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const w = typeof wide === 'number' ? wide : wide[i], reachTo = Math.ceil(w * 2.5);
    let sum = 0, all = 0;
    for (let k = -reachTo; k <= reachTo; k++) {
      const j = i + k;
      if (open && (j < 0 || j >= n)) continue;
      const g = Math.exp(-0.5 * (k / Math.max(0.1, w)) ** 2);
      sum += g * from[((j % n) + n) % n]; all += g;
    }
    to[i] = sum / all;
  }
  return to;
}

/** The line of a judged run (physics/drift-line.js) as points of even distance: x, y, direction (tx, ty), bend k (1 / radius, plus to the left), angle of the car, how far the road reaches to both sides of it (lo is minus, hi), and its slope, up along the line (climb; crest: how that changes, minus on a hilltop) and up to its left (bank). Worked out once per track. */
export function driveLine(T) {
  if (T._drive) return T._drive;
  const run = driftLine(T), { off } = run, n = T.pts.length, open = !!T.open, last = open ? n - 1 : n, way = new Float64Array(last + 1), px = i => T.pts[i % n][0] + T.nrm[i % n][0] * off[i % n], py = i => T.pts[i % n][1] + T.nrm[i % n][1] * off[i % n];
  for (let i = 0; i < last; i++) way[i + 1] = way[i] + Math.hypot(px(i + 1) - px(i), py(i + 1) - py(i));
  const m = Math.round(way[last] / STEP), ds = way[last] / m, x0 = new Float64Array(m), y0 = new Float64Array(m), at = new Float64Array(m);
  for (let k = 0, i = 0; k < m; k++) {
    while (i < last - 1 && way[i + 1] <= k * ds) i++;
    const f = (k * ds - way[i]) / Math.max(1e-6, way[i + 1] - way[i]);
    x0[k] = lerp(px(i), px(i + 1), f); y0[k] = lerp(py(i), py(i + 1), f); at[k] = i + f;
  }
  const x = soften(x0, SOFT / ds, open), y = soften(y0, SOFT / ds, open), of = i => (open ? clamp(i, 0, m - 1) : (i + m) % m), tx = new Float64Array(m), ty = new Float64Array(m), rough = new Float64Array(m), step = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    const dx = x[of(i + 1)] - x[of(i - 1)], dy = y[of(i + 1)] - y[of(i - 1)], l = Math.hypot(dx, dy) || 1;
    tx[i] = dx / l; ty[i] = dy / l;
    step[i] = Math.hypot(x[of(i + 1)] - x[i], y[of(i + 1)] - y[i]);
  }
  for (let i = 0; i < m; i++) { const a = of(i - 1), b = of(i + 1); rough[i] = Math.atan2(tx[a] * ty[b] - ty[a] * tx[b], tx[a] * tx[b] + ty[a] * ty[b]) / (step[a] + step[i] || 1); }
  const k = soften(rough, 1.5, open), s = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) s[i + 1] = s[i] + step[i];
  const { lo, hi } = run.edges, beside = list => Float64Array.from(at, v => mix(list, v, n) - mix(off, v, n));
  const wide = 0.8 * M, h = side => Float64Array.from(at, (v, i) => terrainAt(T, x[i] - ty[i] * side, y[i] + tx[i] * side, Math.round(v) % n).h), left = h(wide), right = h(-wide), mid = left.map((v, i) => (v + right[i]) / 2);
  const climb = soften(mid.map((_, i) => (mid[of(i + 1)] - mid[of(i - 1)]) / (s[1] * (open && (i === 0 || i === m - 1) ? 1 : 2))), 4, open), crest = climb.map((_, i) => (climb[of(i + 1)] - climb[of(i - 1)]) / s[1] / 2), bank = soften(left.map((v, i) => (v - right[i]) / 2 / wide), 4, open);
  return (T._drive = { n: m, x, y, tx, ty, k, s, len: s[m], at, open, climb, crest, bank, half: T.width / 2, lo: beside(lo), hi: beside(hi), angle: Float64Array.from(at, v => mix(run.angle, v, n)) });
}
/** How far it is from the line to the nearest thing that stops a car, to the right (a minus) and to the left, units: line.wallLo, line.wallHi; line.tight. Beyond WALLS nobody has to think of it. */
export function wallsOf(T, line) {
  if (line.wallLo || !T.colG) return;
  const { n, x, y, tx, ty } = line, C = T.colC, far = (i, d) => {
    for (let o = 0; o < WALLS; o += 2) {
      const px = x[i] - ty[i] * o * d, py = y[i] + tx[i] * o * d, there = T.colG.get(Math.floor(px / C) + ',' + Math.floor(py / C));
      if (there && there.some(k => v27Contact(k, px, py, 1))) return o * d;
    }
    return Infinity * d;
  };
  line.wallHi = Float64Array.from({ length: n }, (_, i) => far(i, 1)); line.wallLo = Float64Array.from({ length: n }, (_, i) => far(i, -1));
  line.tight = Array.from({ length: n }, (_, i) => { // the outside of this bend or its next 40 m has a wall that a car which runs wide would meet
    for (let j = 0; j < 40; j++) { const q = line.open ? Math.min(n - 1, i + j) : (i + j) % n; if (line.k[q] * line.k[i] > 0 && Math.abs(line.k[q]) > 1 / (200 * M) && (line.k[q] > 0 ? -line.wallLo[q] : line.wallHi[q]) < 4 * M) return true; }
    return false;
  });
}
const WALLS = 9 * M;
const BENT = 1 / (25 * M); // two cars cannot line up behind each other in a bend tighter than this
/**
 * Where both cars stand before a run, as a length along the line: up to 100 m before the slide starts, as drift-line.js says. Where a course has no room for that run-up, the straightest place 45 to 100 m before it.
 */
export function startOf(T, line) {
  const { runs, start } = driftLine(T), n = T.pts.length, at = i => line.s[Math.max(0, line.at.findIndex(p => p >= ((i % n) + n) % n))];
  if (!runs.length) return 0;
  const first = at(runs[0].start), wait = at(start), run = (first - wait + line.len) % line.len;
  const bend = s => { let most = 0; for (let d = -10 * M; d < 30 * M; d += 2 * M) most = Math.max(most, Math.abs(lineAt(line, s + d).k)); return most; };
  if (run > 35 * M) { // where the place it says lies in a tight bend, a little further on
    if (bend(wait) < BENT) return wait;
    for (let back = Math.min(run, 100 * M); back >= 45 * M; back -= 2 * M) if (bend(first - back) < BENT) return first - back;
  }
  let best = first - 45 * M, least = Infinity;
  for (let back = 45 * M; back <= Math.min(100 * M, line.len * 0.8); back += 2 * M) {
    const most = bend(first - back);
    if (most < least * 0.95) { least = most; best = first - back; }
  }
  return best;
}
/** The room a car takes to each side of its middle when it stands at an angle to the road, units: in a slide its tail reaches far out. */
export const reaches = ({ len = 52, wid = 22 }, angle) => Math.abs(Math.sin(angle)) * len / 2 + Math.cos(angle) * wid / 2;
/** The same for something solid, which the three circles of collide.js must not meet. */
export const fills = ({ len = 52, wid = 22 }, angle) => Math.abs(Math.sin(angle)) * len * 0.33 + wid / 2;
/** Keeps a place beside the line on the road, `room` away from its edge. */
export function onRoad(line, s, side, room) {
  const { i } = lineAt(line, s), lo = line.lo[i] + room, hi = line.hi[i] - room;
  return lo < hi ? clamp(side, lo, hi) : (lo + hi) / 2;
}
const mix = (list, at, n) => { const i = Math.floor(at), f = at - i; return list[i % n] * (1 - f) + list[(i + 1) % n] * f; };

/** The place at length s along the line: { x, y, tx, ty, k, angle, i }. */
export function lineAt(line, s) {
  const { n, len } = line, u = line.open ? clamp(s, 0, len - 1e-3) : ((s % len) + len) % len, i = find(line, u), j = line.open ? Math.min(n - 1, i + 1) : (i + 1) % n, f = clamp((u - line.s[i]) / (line.s[i + 1] - line.s[i]), 0, 1), v = a => a[i] + (a[j] - a[i]) * f;
  const tx = v(line.tx), ty = v(line.ty), l = Math.hypot(tx, ty) || 1;
  return { x: v(line.x), y: v(line.y), tx: tx / l, ty: ty / l, k: v(line.k), angle: v(line.angle), i, j, f };
}
function find(line, u) {
  let i = Math.min(line.n - 1, Math.floor(u / line.len * line.n));
  while (i > 0 && line.s[i] > u) i--;
  while (i < line.n - 1 && line.s[i + 1] <= u) i++;
  return i;
}
/** How far along the line a place is, looked for near s; without s along the whole line. */
export function nearest(line, x, y, s = null) {
  if (s === null) { let best = Infinity; for (let i = 0; i < line.n; i++) { const d = (line.x[i] - x) ** 2 + (line.y[i] - y) ** 2; if (d < best) { best = d; s = line.s[i]; } } }
  for (let r = 0; r < 4; r++) { const p = lineAt(line, s), d = (x - p.x) * p.tx + (y - p.y) * p.ty, off = (y - p.y) * p.tx - (x - p.x) * p.ty; s += clamp(d / clamp(1 - p.k * off, 0.4, 2), -60, 60); }
  return s;
}

/**
 * The speed at each point of the line for this car: as fast as the corner lets it at this angle, with room to brake before it, and no faster than it can speed up.
 * how: { mu, share: how much of the grip in the corners, also as a function of the point, brake: g, pull(v): what engine and tires give straight ahead, top, slides: share of the line's angle that it drives with }.
 */
export function speeds(line, b, { mu, share, brake, pull, top, slides = 1 }) {
  const { n, k, s, open, climb, crest, bank } = line, angle = slides === 1 ? line.angle : line.angle.map(a => a * slides), v = new Float64Array(n), side = i => reach(b, mu, angle[i], k[i] >= 0 ? 1e-3 : -1e-3).most * (typeof share === 'function' ? share(i) : share) - Math.sign(k[i]) * bank[i] * ONE_G; // a road that leans into the corner helps
  for (let i = 0; i < n; i++) {
    const a = open ? Math.max(0, i - 1) : (i + n - 1) % n, b = open ? Math.min(n - 1, i + 1) : (i + 1) % n, swings = Math.abs(angle[b] - angle[a]) / (2 * line.len / n);
    v[i] = Math.min(top, SWING / Math.max(1e-5, swings), Math.sqrt(side(i) / Math.max(1e-5, Math.abs(k[i]) - side(i) * crest[i] / ONE_G))); // over a hilltop it is lighter
  }
  for (let pass = 0; pass < (open ? 1 : 2); pass++) for (let i = n - 1; i >= 0; i--) {
    const j = (i + 1) % n; if (open && !j) continue;
    const used = Math.min(1, v[j] * v[j] * Math.abs(k[i]) / side(i)), slow = Math.max(0.1, brake * Math.sqrt(Math.max(0.06, 1 - used * used)) * clamp(1 + v[j] * v[j] * crest[i] / ONE_G, 0.3, 1.3) + climb[i]) * ONE_G;
    v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * slow * (s[i + 1] - s[i])));
  }
  for (let pass = 0; pass < (open ? 1 : 2); pass++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; if (open && !j) continue;
    const across = v[i] * v[i] * k[i], can = reach(b, mu, angle[i], across), fast = Math.abs(angle[i]) > 0.1 ? can.up : pull(v[i]) * Math.sqrt(Math.max(0, 1 - (across / can.most) ** 2));
    v[j] = Math.min(v[j], Math.sqrt(Math.max(100, v[i] * v[i] + 2 * Math.max(fast * 0.9 - climb[i] * ONE_G, -0.15 * ONE_G) * (s[i + 1] - s[i]))));
  }
  const smooth = soften(v, soften(Float64Array.from(v, w => clamp(w, 60, 500) * 0.16 / (line.len / n)), 8, open), open);
  return smooth;
}

/**
 * The angle at each point of the line for a car that comes at these speeds. A slide takes all the grip there is, so a car turns as tight as its tires can as long as it slides: where the road asks for much less than that at this speed, no driver can hold a big angle without falling to the inside.
 * mu: grip, a share of the weight.
 */
export function angles(line, plan, mu) {
  const { n, k, angle, open } = line;
  return soften(Float64Array.from(angle, (a, i) => a * holds(plan[i], k[i], mu)), 5 * n * STEP / line.len, open);
}
const SLACK = [0.35, 0.8], LEAST = 0;
/** The share of a big angle that a car can hold at speed v in a bend k. */
export const holds = (v, k, mu) => clamp((v * v * Math.abs(k) / (mu * ONE_G) - SLACK[0]) / (SLACK[1] - SLACK[0]), LEAST, 1);

const HOLD = 2.6; // 1/s: how firmly a driver goes back to the line
/** The acceleration across the road, units/s2, that takes car b along the line, `side` beside it (plus to the left; sideV, sideA: how that changes). Also moves b.s along. */
export function steer(line, b, { side = 0, sideV = 0, sideA = 0 }) {
  b.s = nearest(line, b.x, b.y, b.s);
  const p = b.p = lineAt(line, b.s), k = lineAt(line, b.s + b.v * 0.09).k; // its tires need 0.09 s to answer, so it looks that far ahead
  b.off = (b.y - p.y) * p.tx - (b.x - p.x) * p.ty;
  b.offV = b.vy * p.tx - b.vx * p.ty;
  return b.v * b.v * k / clamp(1 - k * side, 0.5, 1.6) + sideA - HOLD * HOLD * (b.off - side) - 2 * HOLD * (b.offV - sideV);
}
/** Moves a place beside the line towards `goal` without a jerk. o: { side, sideV, sideA }. quick: 1/s. A car that stands cannot go sideways. */
export function drift(o, goal, quick, v, dt) {
  const w = quick * clamp(v / 150, 0, 1);
  o.sideA = clamp(w * w * (goal - o.side) - 2 * w * o.sideV, -60, 60);
  o.sideV += o.sideA * dt;
  if (Math.abs(o.sideV) > 0.3 * v) { o.sideV = Math.sign(o.sideV) * 0.3 * v; o.sideA = 0; }
  o.side += o.sideV * dt;
}
/** Speed, and how it changes, at length s of the line. */
export function speedAt(line, list, s) {
  const { i, j, f } = lineAt(line, s), v = list[i] + (list[j] - list[i]) * f;
  return { v, a: (list[j] - list[i]) / (line.s[i + 1] - line.s[i]) * v };
}
