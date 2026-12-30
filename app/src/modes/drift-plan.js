// What the other car of a tandem run means to drive: a line without corners, the angle of the car along it, and the speed its tires allow there. docs/tandem.md.
import { reach } from './drift-car.js';
import { racingLine } from '../physics/racing-line.js';
import { ONE_G } from '../physics/terrain.js';
import { clamp, lerp } from '../physics/util.js';

const STEP = 10;       // units between two points of the line, 1 m
const SOFT = 28;       // units: corners of the line are rounded over this length
const DEEP = [0.42, 0.68]; // radians: angle in the widest and the tightest corners
const LINK = 380;      // units: between two corners closer than this the car goes on sliding
const TURN = 1.9;      // radians a second: how fast the car swings from one side to the other, 110 degrees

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

/** The line as points of even distance: x, y, direction (tx, ty), bend k (1 / radius, plus to the left), angle of the car, and how far the line runs beside the middle of the road (mid). Worked out once per track. */
export function driveLine(T, given = null) {
  if (T._drive) return T._drive;
  const off = given ? given.off : racingLine(T), n = T.pts.length, open = !!T.open, last = open ? n - 1 : n, way = new Float64Array(last + 1), px = i => T.pts[i % n][0] + T.nrm[i % n][0] * off[i % n], py = i => T.pts[i % n][1] + T.nrm[i % n][1] * off[i % n];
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
  const line = { n: m, x, y, tx, ty, k, s, len: s[m], at, open, half: T.width / 2, mid: Float64Array.from(at, v => mix(off, v, n)), angle: null, wish: null };
  line.angle = given ? Float64Array.from({ length: m }, (_, i) => mix(given.angle, at[i], n)) : angles(line);
  if (given && given.speed) line.wish = Float64Array.from({ length: m }, (_, i) => mix(given.speed, at[i], n));
  return (T._drive = line);
}
/** Keeps a place beside the line on the road, `room` away from its edge. */
export const onRoad = (line, s, side, room) => { const { i } = lineAt(line, s), m = line.mid[i], h = Math.max(4, line.half - room); return clamp(side, -h - m, h - m); };
const mix = (list, at, n) => { const i = Math.floor(at), f = at - i; return list[i % n] * (1 - f) + list[(i + 1) % n] * f; };

/** The angle along the line, where nobody gives one: nose into each corner, deeper in tighter ones, and from one side straight to the other when the next corner is close. */
function angles(line) {
  const { n, k, open, s } = line, ds = line.len / n, back = Math.round(50 / ds), ahead = Math.round(230 / ds), side = new Int8Array(n), deep = new Float64Array(n);
  let sum = 0;
  const at = i => (open ? (i < 0 || i >= n ? 0 : k[i]) : k[((i % n) + n) % n]);
  for (let j = -back; j <= ahead; j++) sum += at(j);
  for (let i = 0; i < n; i++) {
    const bend = sum / (back + ahead + 1);
    side[i] = Math.abs(bend) < 1 / 1300 ? 0 : Math.sign(bend);
    deep[i] = lerp(DEEP[0], DEEP[1], clamp((Math.abs(bend) - 1 / 1300) / (1 / 330 - 1 / 1300), 0, 1));
    sum += at(i + ahead + 1) - at(i - back);
  }
  // Short pieces between two corners.
  const first = side.findIndex(v => v);
  if (first >= 0) for (let c = 0, i = first; c < n;) {
    if (side[i % n]) { c++; i++; continue; }
    let e = i;
    while (!side[e % n] && e - i < n) e++;
    if ((e - i) * ds < LINK && !(open && e >= n)) {
      const from = side[(i - 1 + n) % n], to = side[e % n], turn = from === to ? e : i + (e - i) * 0.55;
      for (let j = i; j < e; j++) { side[j % n] = j < turn ? from : to; deep[j % n] = DEEP[0]; }
    }
    c += e - i; i = e;
  }
  const raw = Float64Array.from(side, (v, i) => v * deep[i]);
  // Swinging over takes time, so it takes road: from the speed the corner is taken at.
  const wide = Float64Array.from(k, v => clamp(Math.sqrt(1.5 * ONE_G / Math.max(1e-4, Math.abs(v))), 110, 260) * 2 * DEEP[1] / TURN / 2.5 / ds);
  return soften(raw, soften(wide, 12, open), open);
}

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
 * how: { mu, share: how much of the grip in the corners, brake: g, pull(v): what the engine gives, top }.
 */
export function speeds(line, b, { mu, share, brake, pull, top }) {
  const { n, k, angle, s, wish, open } = line, v = new Float64Array(n), side = i => reach(b, mu, angle[i], k[i] >= 0 ? 1e-3 : -1e-3).most * share;
  for (let i = 0; i < n; i++) v[i] = Math.min(top, wish ? wish[i] : Infinity, Math.sqrt(side(i) / Math.max(1e-5, Math.abs(k[i]))));
  for (let pass = 0; pass < (open ? 1 : 2); pass++) for (let i = n - 1; i >= 0; i--) {
    const j = (i + 1) % n; if (open && !j) continue;
    const used = Math.min(1, v[j] * v[j] * Math.abs(k[i]) / side(i)), slow = brake * ONE_G * Math.sqrt(Math.max(0.06, 1 - used * used));
    v[i] = Math.min(v[i], Math.sqrt(v[j] * v[j] + 2 * slow * (s[i + 1] - s[i])));
  }
  for (let pass = 0; pass < (open ? 1 : 2); pass++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; if (open && !j) continue;
    const can = reach(b, mu, angle[i], v[i] * v[i] * k[i]), fast = Math.min(Math.abs(angle[i]) > 0.1 ? can.up : Math.min(can.up, pull(v[i])), 0.9 * ONE_G);
    v[j] = Math.min(v[j], Math.sqrt(Math.max(100, v[i] * v[i] + 2 * Math.max(fast * 0.9, -0.15 * ONE_G) * (s[i + 1] - s[i]))));
  }
  const smooth = soften(v, soften(Float64Array.from(v, w => clamp(w, 60, 500) * 0.16 / (line.len / n)), 8, open), open);
  return smooth;
}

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
