// How things bend, fall and break once a car has knocked them loose (smash.js says when). Two kinds of bodies, both of which touch the real outline of the car (car-hulls.js), the ground and nothing else:
// - rigid ones (state.bits): pieces of what falls apart, whole bins and tables, trunks of trees, tires, splinters. Six directions to move, blows at their corners.
// - bending ones (thing.nodes): poles, signs, fences, tents. Points with weight, joined by rods and cloth, with joints that give way for good at the bending strength of the real tube.
// Loaded when the car first moves. Formulas, figures, sources: docs/destructible.md.
import { HULLS } from './car-hulls.js';
import { curCar } from './cars.js';
import { engBurst } from './events.js';
import { KINDS, METRE, groundOf, madeOf } from './smash.js';
import { ONE_G } from './terrain.js';

const MOST = 420, AIR = 0.6 / METRE; // pieces in a run; half the density of air, for units
const RUB = 0.5, RUB_CAR = 0.25, BOUNCE = 0.22; // friction on the ground and on paint; share of the speed that comes back

// ---------- the car
const BANDS = 3, out = { deep: 0, x: 0, y: 0, h: 0 };
/** What the car o is like to whatever touches it. */
function carOf(sim, o) {
  const id = (o.car || curCar(sim))?.id, own = HULLS[id] || (id ? undefined : HULLS.mustang), like = own || HULLS.mustang, long = own ? 1 : (o.car?.len || 52) / 51.8, wide = own ? 1 : (o.car?.wid || 22) / 22;
  const last = like.wide.length - 1, x0 = like.x[0] * long, x1 = like.x[1] * long;
  return { o, c: Math.cos(o.a), s: Math.sin(o.a), x0, x1, step: (x1 - x0) / (last + 1), last, wide, H: like, floor: like.floor, high: Math.max(...like.top[0]), half: Math.max(...like.wide) * wide, up: o.z == null || o.gh == null ? 0 : Math.max(0, o.z - o.gh), m: (o.P || sim.P)?.mass || 1900, vx: o.vx, vy: o.vy, av: o.av || 0, jx: 0, jy: 0 };
}
/** Is the point (map x, y; h over the ground) with this radius inside the car? Fills `out` with the shortest way out: how far, and the direction. low: it comes from below, so it goes out through the floor and not through the roof. */
function inCar(C, x, y, h, r, low) {
  const dx = x - C.o.x, dy = y - C.o.y, along = dx * C.c + dy * C.s, across = -dx * C.s + dy * C.c, side = Math.abs(across), high = h - C.up;
  if (along < C.x0 - r || along > C.x1 + r || side > C.half + r || high > C.high + r || high < C.floor - r) return false;
  const at = Math.max(0, Math.min(C.last, (along - C.x0) / C.step - 0.5)), i = Math.min(C.last - 1, Math.floor(at)), f = at - i, { top, wide } = C.H;
  const w = (wide[i] + (wide[i + 1] - wide[i]) * f) * C.wide, dSide = w - side + r; if (dSide <= 0) return false;
  const b = Math.max(0, Math.min(BANDS - 1, side / w * BANDS - 0.5)), k = Math.min(BANDS - 2, Math.floor(b)), g = b - k, a0 = top[k], a1 = top[k + 1];
  const t0 = a0[i] + (a0[i + 1] - a0[i]) * f, t1 = a1[i] + (a1[i + 1] - a1[i]) * f, roof = t0 + (t1 - t0) * g;
  const sx = Math.max(-3, Math.min(3, ((a0[i + 1] - a0[i]) * (1 - g) + (a1[i + 1] - a1[i]) * g) / C.step)), sy = Math.max(-3, Math.min(3, (t1 - t0) / (w / BANDS))) * Math.sign(across || 1), l = 1 / Math.sqrt(1 + sx * sx + sy * sy);
  let dTop = (roof - high) * l + r; if (dTop <= 0) return false; if (low) dTop = Infinity;
  const front = along > (C.x0 + C.x1) / 2, dEnd = (front ? C.x1 - along : along - C.x0) + r, dLow = low ? high - C.floor + r : Infinity, least = Math.min(dTop, dEnd, dSide, dLow);
  let nx = 0, ny = 0, nh = 0;
  if (least === dTop) { nx = -sx * l; ny = -sy * l; nh = l; } else if (least === dEnd) nx = front ? 1 : -1; else if (least === dSide) ny = Math.sign(across || 1); else nh = -1;
  out.deep = least; out.x = nx * C.c - ny * C.s; out.y = nx * C.s + ny * C.c; out.h = nh;
  return true;
}
export const CARS_WITH_HULL = Object.keys(HULLS);
/** For the checks: how deep a point is inside a car, 0 outside. */
export const depthIn = (car, o, x, y, h) => { const C = carOf({}, { ...o, car }); return inCar(C, x, y, h, 0) ? Math.max(0, Math.min(out.deep, h - C.up - C.floor)) : 0; };
/** The car takes the other half of a blow of j (kg units/s). */
const push = (C, j, nx, ny) => { C.jx -= j * nx; C.jy -= j * ny; };

// ---------- rigid bodies
const A = new Float64Array(9); // directions of a body's own axes on the map: x, h, y of each in turn
function axes([x, y, z, w]) {
  A[0] = 1 - 2 * (y * y + z * z); A[1] = 2 * (x * y + z * w); A[2] = 2 * (x * z - y * w);
  A[3] = 2 * (x * y - z * w); A[4] = 1 - 2 * (x * x + z * z); A[5] = 2 * (y * z + x * w);
  A[6] = 2 * (x * z + y * w); A[7] = 2 * (y * z - x * w); A[8] = 1 - 2 * (x * x + y * y);
}
function turn(b, dt) {
  const [x, y, z, w] = b.q, [p, q, r] = b.w, h = dt / 2, n = [x + h * (p * w + q * z - r * y), y + h * (q * w + r * x - p * z), z + h * (r * w + p * y - q * x), w - h * (p * x + q * y + r * z)], l = Math.hypot(...n);
  for (let i = 0; i < 4; i++) b.q[i] = n[i] / l;
}
/** Where a body feels: its corners, and points between them so that nothing of the car fits in between. [x, up, z, radius] from its middle. */
function feelers(hx, hy, hz) {
  const list = [], n = [hx, hy, hz].map(v => Math.min(5, Math.max(1, Math.ceil(v / 4.5))));
  for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let k = 0; k <= n[2]; k++) if (i % n[0] === 0 || j % n[1] === 0 || k % n[2] === 0) list.push([(2 * i / n[0] - 1) * hx, (2 * j / n[1] - 1) * hy, (2 * k / n[2] - 1) * hz, 0]);
  return list;
}
const corners = (hx, hy, hz) => { const l = []; for (const x of [-hx, hx]) for (const y of [-hy, hy]) for (const z of [-hz, hz]) l.push([x, y, z, 0]); return l; };
/** A new one. of, k: which piece of which thing it is. more: { stands: [points for the ground], feels: [points for cars], pin, area }. */
function rigid(c, of, k, m, [hx, hy, hz], x, y, h, q, more = {}) {
  const I = [hy * hy + hz * hz, hx * hx + hz * hz, hx * hx + hy * hy].map(v => m * Math.max(v, 0.4) / 3);
  const b = { of, k, m, hx, hy, hz, x, y, h, q, vx: 0, vy: 0, vh: 0, w: [0, 0, 0], I, reach: Math.hypot(hx, hy, hz), calm: 0, still: false, g: undefined, area: hy * Math.max(hx, hz) * 4, ...more };
  Object.defineProperties(b, { stands: { value: more.stands || corners(hx, hy, hz) }, feels: { value: more.feels || feelers(hx, hy, hz) }, pin: { value: more.pin, writable: true } }); // not for the recording
  c.bits.push(b);
  return b;
}
const P = [0, 0, 0], V = [0, 0, 0];
const place = (b, [x, y, z]) => { P[0] = A[0] * x + A[3] * y + A[6] * z; P[1] = A[1] * x + A[4] * y + A[7] * z; P[2] = A[2] * x + A[5] * y + A[8] * z; }; // map x, h, map y from the middle
const speed = b => { const [p, q, r] = b.w; V[0] = b.vx + q * P[2] - r * P[1]; V[1] = b.vh + r * P[0] - p * P[2]; V[2] = b.vy + p * P[1] - q * P[0]; };
/** How easily the point P gives in direction n: 1 / kg. */
function ease(b, nx, nh, ny) {
  const tx = P[1] * ny - P[2] * nh, th = P[2] * nx - P[0] * ny, ty = P[0] * nh - P[1] * nx; let v = 1 / b.m;
  for (let k = 0; k < 3; k++) { const t = A[k * 3] * tx + A[k * 3 + 1] * th + A[k * 3 + 2] * ty; v += t * t / b.I[k]; }
  return v;
}
function blow(b, j, nx, nh, ny) {
  b.vx += j * nx / b.m; b.vh += j * nh / b.m; b.vy += j * ny / b.m;
  const tx = P[1] * ny - P[2] * nh, th = P[2] * nx - P[0] * ny, ty = P[0] * nh - P[1] * nx;
  for (let k = 0; k < 3; k++) { const t = (A[k * 3] * tx + A[k * 3 + 1] * th + A[k * 3 + 2] * ty) * j / b.I[k]; b.w[0] += t * A[k * 3]; b.w[1] += t * A[k * 3 + 1]; b.w[2] += t * A[k * 3 + 2]; }
}
/** A blow in direction n and the friction beside it, against something that moves with u. out: at least so fast it leaves. Returns the blow. */
function touch(b, nx, nh, ny, ux, uy, bounce, rub, out = 0) {
  speed(b);
  const vx = V[0] - ux, vh = V[1], vy = V[2] - uy, vn = vx * nx + vh * nh + vy * ny - out; if (vn >= 0) return 0;
  const j = -(1 + (vn < -14 ? bounce : 0)) * vn / ease(b, nx, nh, ny); blow(b, j, nx, nh, ny);
  const tx = vx - vn * nx, th = vh - vn * nh, ty = vy - vn * ny, t = Math.hypot(tx, th, ty);
  if (t > 0.01) { const l = -1 / t; blow(b, Math.min(rub * j, t / ease(b, tx * l, th * l, ty * l)), tx * l, th * l, ty * l); }
  return j;
}
const UNDER = new Float64Array(16);
function bitStep(b, dt, cars, ground, hilly) {
  let near = false;
  for (const C of cars) { const dx = b.x - C.o.x, dy = b.y - C.o.y, far = b.reach + 34; if (dx * dx + dy * dy < far * far && (b.h - C.up < b.reach + 26)) { near = true; break; } }
  if (b.still && !near) return;
  if (!b.still) {
    b.g ??= ground(b.x, b.y);
    const v = Math.hypot(b.vx, b.vy, b.vh), drag = Math.min(0.5, AIR * b.area / b.m * v * dt / METRE);
    b.vh -= ONE_G * dt; b.vx -= b.vx * drag; b.vy -= b.vy * drag; b.vh -= b.vh * drag;
    if (v > 900) { const l = 900 / v; b.vx *= l; b.vy *= l; b.vh *= l; }
    b.x += b.vx * dt; b.y += b.vy * dt; const g = hilly ? ground(b.x, b.y) : 0; b.h += b.vh * dt + b.g - g; b.g = g;
    const spin = Math.hypot(...b.w); if (spin > 30) for (let i = 0; i < 3; i++) b.w[i] *= 30 / spin;
    turn(b, dt);
  }
  axes(b.q);
  if (near) for (const C of cars) for (let pass = 0; pass < 5; pass++) { // the deepest place first, then what is left
    let deep = 0, nx, ny, nh, on; const dx = b.x - C.o.x, dy = b.y - C.o.y; if (Math.hypot(dx, dy) > b.reach + 34) break;
    const room = C.floor + C.up, under = b.h < room && (b.low || 2.02 * (Math.abs(A[1]) * b.hx + Math.abs(A[4]) * b.hy + Math.abs(A[7]) * b.hz) < room); // it fits below the car as it lies, or slipped in there
    for (const p of b.feels) { place(b, p); if (inCar(C, b.x + P[0], b.y + P[2], b.h + P[1], p[3], under) && out.deep > deep) { deep = out.deep; nx = out.x; ny = out.y; nh = out.h; on = p; } }
    if (!on) { if (!pass && b.h > room) b.low = false; break; }
    b.low = under;
    if (b.still) { b.still = false; b.calm = 0; b.g = ground(b.x, b.y); }
    place(b, on); const ry = C.o.y - b.y - P[2], rx = C.o.x - b.x - P[0], ux = C.vx + C.av * ry, uy = C.vy - C.av * rx;
    b.on = (b.on || 0) + dt; const long = b.on > 0.8; // what lies on the car slips off to the side, sooner or later
    push(C, touch(b, nx, nh, ny, ux, uy, 0.1, long || nh === -1 ? 0 : RUB_CAR, nh === -1 ? Math.min(50, deep * 15) : 0), nx, ny); if (long) { const side = Math.sign(-(b.x - C.o.x) * C.s + (b.y - C.o.y) * C.c) || 1; b.vx -= C.s * side * 70 * dt; b.vy += C.c * side * 70 * dt; }
    b.x += nx * deep; b.y += ny * deep; b.h += nh * deep; b.calm = 0;
    if (b.pin) { b.pin.pull += deep; }
  }
  if (b.still) return;
  let nx = 0, nh = 1, ny = 0;
  if (hilly && b.h < b.reach * 1.6) { const e = Math.max(4, b.reach * 0.6), sx = (ground(b.x + e, b.y) - ground(b.x - e, b.y)) / 2 / e, sy = (ground(b.x, b.y + e) - ground(b.x, b.y - e)) / 2 / e, l = 1 / Math.hypot(sx, sy, 1); nx = -sx * l; ny = -sy * l; nh = l; }
  if (b.pin) hold(b, dt);
  let low = Infinity, on = 0; const hills = hilly && b.h < b.reach * 1.6;
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < b.stands.length; i++) {
    const p = b.stands[i]; place(b, p); if (hills && !pass) UNDER[i] = ground(b.x + P[0], b.y + P[2]) - b.g; // the ground is not level under a long piece
    const d = (P[1] + b.h - (hills ? UNDER[i] : 0)) * nh - p[3];
    if (!pass) { if (d < low) low = d; if (d < 0.3) on++; }
    if (d < 0.15 && !(b.pin && p[1] < 0)) touch(b, nx, nh, ny, 0, 0, pass ? 0 : BOUNCE, RUB);
  }
  if (low < 0 && !b.pin) b.h -= low / nh;
  if (on) { const f = Math.exp(-(on > 1 ? 3 : 1) * dt); for (let i = 0; i < 3; i++) b.w[i] *= f; }
  if (Math.hypot(b.vx, b.vy, b.vh) < 4 && Math.hypot(...b.w) < 0.35 && on) { if ((b.calm += dt) > 0.3) { b.still = true; b.vx = b.vy = b.vh = 0; b.w = [0, 0, 0]; b.pin = undefined; } } else b.calm = 0;
}
/** The fibres that still join a trunk to its stump: they hold its foot until the car has torn it away, or it has fallen. */
function hold(b, dt) {
  const n = b.pin; place(b, n.foot);
  const ex = b.x + P[0] - n.x, eh = b.h + P[1] - n.h, ey = b.y + P[2] - n.y, off = Math.hypot(ex, eh, ey);
  if (off > n.gives || A[4] < 0.12) { b.pin = undefined; return; }
  for (let k = 0; k < 3; k++) { speed(b); const d = [ex, eh, ey], e = [0, 0, 0]; e[k] = 1; const j = Math.max(-n.most * dt, Math.min(n.most * dt, -(V[k] + d[k] * 0.15 / dt) / ease(b, ...e))); blow(b, j, ...e); }
}

// ---------- bending bodies
/** Bending strength of a thin tube, N m: yield stress x diameter² x wall. In the game's units. */
const tube = (yields, wide, wall) => yields * wide * wide * wall * METRE * METRE;
const ALU = 170e6, STEEL = 250e6, FLEX = 0.04; // Pa; how far a metal tube springs back, rad between two points
/** grid: [points along, upright, across]. bends: of each upright, strength at a joint. springs: how far a joint bends and still comes back. fast: its foot stays in the ground, and lets go after so many joules of bending there. top: share of the weight at its upper end.
 *  soft: cloth on a light frame, which folds; crush: a frame that is pressed out of shape at this many newtons. */
const BENDS = {
  flag: { grid: [1, 11, 1], bends: tube(ALU, 0.1, 0.0032), fast: 13e3, m: 26 }, // 4 in of 6063-T6, 1/8 in thick
  post: { grid: [0, 9, 1], bends: tube(ALU, 0.09, 0.003), fast: 5e3, each: 22 },
  mast: { grid: [1, 13, 1], bends: tube(STEEL, 0.14, 0.003), fast: 0, top: 0.25 },
  light: { grid: [1, 11, 1], bends: tube(STEEL, 0.14, 0.003), fast: 0, top: 0.35 },
  flood: { grid: [1, 11, 1], bends: tube(STEEL, 0.12, 0.003), fast: 0, top: 0.35 },
  zflag: { grid: [1, 10, 1], bends: 160 * METRE ** 2, springs: 0.22, fast: 400 }, // glass fibre
  stake: { grid: [1, 6, 1], bends: 70 * METRE ** 2, springs: 0.3, fast: 500 }, // plastic, made to be run over
  sign: { grid: [3, 5, 1], bends: 1300 * METRE ** 2 / 3, fast: 3e3 },
  board: { grid: [2, 5, 1], bends: 60 * METRE ** 2, springs: 0.1, fast: 200 },
  fence: { grid: [3, 5, 1], bends: tube(STEEL, 0.06, 0.0023) * 2 / 3, fast: 9e3, folds: 1 }, // posts of 60 mm: they fold at the ground, and the car goes over
  barrier: { grid: [3, 4, 1], bends: 400 * METRE ** 2, fast: 0 },
  hoard: { grid: [5, 3, 1], bends: 60 * METRE ** 2, springs: 0.3, fast: 0 },
  glh: { grid: [5, 6, 1], bends: 9e3 * METRE ** 2, fast: 0, folds: 0.3 },
  canopy: { grid: [3, 4, 3], bends: 50 * METRE ** 2, soft: 1, crush: 160, fast: 0 },
  tent: { grid: [3, 3, 3], bends: 0, soft: 1, crush: 60, fast: 60 },
  shrub: { grid: [2, 3, 2], bends: 12 * METRE ** 2, springs: 0.5, crush: 60, fast: 1e4 },
  bill: { grid: [3, 5, 2], bends: 3e3 * METRE ** 2, crush: 9e3, fast: 0 },
};
/** The points of a bending thing: cols along, rows upwards, d across, over 2 wide x high x 2 deep. row: poles that have nothing to do with each other. Its nodes are x, height, y of each on the map: along first, then up. */
export function gridOf(D) {
  const wide = Math.max(D.hx, D.body?.[0] || 0), deep = Math.max(D.hz, D.body?.[1] || 0), [a, rows, d] = BENDS[D.kind].grid, row = D.kind === 'post';
  return { cols: a || Math.round(2 * wide / METRE / 2.4) + 1, rows, d, wide, high: D.tall || D.h, deep, row };
}
/** Its points in its own directions at the start: [along, up, across], and how they are joined. */
function bending(T, p, g0) {
  const { D } = p, how = BENDS[D.kind], { cols, rows, d, wide, high, deep, row } = gridOf(D), n = cols * rows * d, co = Math.cos(p.yb), si = Math.sin(p.yb);
  const X = new Float64Array(n * 3), w = new Float64Array(n), at = (i, j, k) => i + cols * (j + rows * k), total = how.each * cols || how.m || D.m, rods = [], joints = [], base = [];
  for (let k = 0; k < d; k++) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = at(i, j, k), u = cols > 1 ? (2 * i / (cols - 1) - 1) * wide : 0, v = d > 1 ? (2 * k / (d - 1) - 1) * deep : 0, x = p.x + u * co + v * si, y = p.y - u * si + v * co;
    X[q * 3] = x; X[q * 3 + 1] = j / (rows - 1) * high; X[q * 3 + 2] = y;
    w[q] = 1 / (total * ((1 - (how.top || 0)) / n + (j === rows - 1 ? (how.top || 0) / cols / d : 0)));
  }
  const far = (p1, p2) => Math.hypot(X[p1 * 3] - X[p2 * 3], X[p1 * 3 + 1] - X[p2 * 3 + 1], X[p1 * 3 + 2] - X[p2 * 3 + 2]), rod = (p1, p2, cloth, crush) => { const l = far(p1, p2); if (l > 0.01) rods.push({ a: p1, b: p2, l, cloth, crush }); };
  const { soft, crush } = how, l = high / (rows - 1);
  for (let k = 0; k < d; k++) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = at(i, j, k), top = j === rows - 1, rim = i === 0 || i === cols - 1;
    if (!top) rod(q, at(i, j + 1, k), soft && !(rim && (k === 0 || k === d - 1)), D.kind === 'tent' ? 40 : 0);
    if (how.bends && j < rows - 1) { if (j) joints.push({ a: at(i, j - 1, k), b: q, c: at(i, j + 1, k), l, k: 0 }); else if (how.fast) base.push({ b: q, c: at(i, 1, k), l, k: 0, done: 0 }); }
    if (how.bends && !row && d === 1 && i && i < cols - 1) joints.push({ a: at(i - 1, j, k), b: q, c: at(i + 1, j, k), l: 2 * wide / (cols - 1), k: 0 }); // along it as well
    if (row) continue; // each pole for itself
    if (i < cols - 1) rod(q, at(i + 1, j, k), soft || !top && d === 1, crush);
    if (k < d - 1) rod(q, at(i, j, k + 1), soft, crush);
    if (i < cols - 1 && !top) { rod(q, at(i + 1, j + 1, k), 0, crush || 600); rod(at(i + 1, j, k), at(i, j + 1, k), 0, crush || 600); }
    if (k < d - 1 && !top) { rod(q, at(i, j + 1, k + 1), 0, crush); rod(at(i, j, k + 1), at(i, j + 1, k), 0, crush); }
    if (k < d - 1 && i < cols - 1 && crush) rod(q, at(i + 1, j, k + 1), 0, crush);
  }
  const feet = []; if (how.fast) for (let k = 0; k < d; k++) for (let i = 0; i < cols; i++) { const q = at(i, 0, k); feet.push([q, w[q], X[q * 3], X[q * 3 + 1], X[q * 3 + 2]]); w[q] = 0; }
  const beads = []; for (let q = 0; q < n; q++) beads.push([q, q, 0]); for (const r of rods) if (r.l > 5 && !r.crush) { const m = Math.min(4, Math.ceil(r.l / 5)); for (let t = 1; t < m; t++) beads.push([r.a, r.b, t / m]); }
  const B = { how, X, Q: X.slice(), v: new Float64Array(n * 3), w, rods, joints, base, feet, beads, n, g0, r: Math.max(0.35, Math.min(1.2, d > 1 ? 0.4 : D.hz)), reach: Math.hypot(wide, high, deep) + 4, calm: 0, still: false, age: 0, mass: total, spent: 0, folds: how.bends * (how.folds || 2) * Math.PI * cols * d, area: high * Math.max(wide, deep, 0.6) * 2 };
  if (T.elev) for (let q = 0; q < n; q++) { const up = groundOf(T)(X[q * 3], X[q * 3 + 2]) - g0; X[q * 3 + 1] += up; if (feet.find(f => f[0] === q)) feet.find(f => f[0] === q)[3] += up; }
  return B;
}
function bendStep(p, dt, cars, ground, hilly) {
  const B = p.bends, { X, Q, v, w, n, how, g0 } = B, mid = Math.floor(n / 2) * 3;
  let near = false; for (const C of cars) if (Math.hypot(X[mid] - C.o.x, X[mid + 2] - C.o.y) < B.reach + 30) near = true;
  if (B.still && !near) return;
  B.age += dt; const slip = B.stuck > 1 && cars.length ? Math.min(60, (B.stuck - 1) * 60) * dt : 0, S = slip && B.on;
  const drag = AIR * B.area / (how.m || p.D.m) / METRE * (how.soft ? 1.6 : 1);
  for (let q = 0; q < n; q++) {
    const i = q * 3; Q[i] = X[i]; Q[i + 1] = X[i + 1]; Q[i + 2] = X[i + 2]; if (!w[q]) continue;
    const s = Math.hypot(v[i], v[i + 1], v[i + 2]), f = (1 - Math.min(0.5, drag * s * dt)) * (s > 900 ? 900 / s : 1);
    v[i] *= f; v[i + 2] *= f; v[i + 1] = v[i + 1] * f - ONE_G * dt;
    if (S) { v[i] += S[0] * slip; v[i + 2] += S[1] * slip; }
    X[i] += v[i] * dt; X[i + 1] += v[i + 1] * dt; X[i + 2] += v[i + 2] * dt;
  }
  const pushed = cars.map(C => [C.jx, C.jy]), before = near ? energy(B) : 0; let work = 0;
  for (const j of B.joints) j.f = [0, 0, 0]; for (const j of B.base) j.f = [0, 0, 0]; for (const r of B.rods) r.f = 0;
  const heights = hilly ? B.heights ||= new Float64Array(n) : undefined; if (hilly) for (let q = 0; q < n; q++) heights[q] = ground(X[q * 3], X[q * 3 + 2]) - g0;
  const high = (a, b, t) => (hilly ? heights[a] + (heights[b] - heights[a]) * t : 0);
  let touched = false;
  for (let pass = 0; pass < 10; pass++) {
    for (const r of B.rods) {
      const a = r.a * 3, b = r.b * 3, W = w[r.a] + w[r.b]; if (!W) continue;
      const dx = X[b] - X[a], dh = X[b + 1] - X[a + 1], dy = X[b + 2] - X[a + 2], l = Math.sqrt(dx * dx + dh * dh + dy * dy) || 1e-6; let c = l - r.l; if (r.cloth && c < 0) continue;
      let f = c / W; if (r.crush) { const most = r.crush * METRE * dt * dt, was = r.f; r.f = Math.max(-most, Math.min(most, r.f + f)); f = r.f - was; }
      const k = f / l; X[a] += dx * k * w[r.a]; X[a + 1] += dh * k * w[r.a]; X[a + 2] += dy * k * w[r.a]; X[b] -= dx * k * w[r.b]; X[b + 1] -= dh * k * w[r.b]; X[b + 2] -= dy * k * w[r.b];
    }
    const springs = how.springs || FLEX, most = how.bends * dt * dt, soft = springs / (how.bends || 1) / dt / dt;
    for (const j of B.joints) bend(X, w, j, j.a * 3, most, soft);
    for (const j of B.base) bend(X, w, j, -1, most, soft);
    // the car, then the ground, which always wins
    if (near) for (const [a, b, t] of B.beads) {
      const s = 1 - t, i = a * 3, k = b * 3, x = X[i] * s + X[k] * t, y = X[i + 2] * s + X[k + 2] * t, up = X[i + 1] * s + X[k + 1] * t - high(a, b, t);
      for (const C of cars) {
        if (!inCar(C, x, y, up, B.r, Math.min(up, Q[i + 1] * s + Q[k + 1] * t - high(a, b, t)) < C.floor + C.up + 2)) continue;
        const wa = w[a] * s * s, wb = w[b] * t * t, W = wa + wb; if (!W) continue;
        const { deep, x: nx, y: ny, h: nh } = out, f = deep / W; touched = C;
        X[i] += nx * f * w[a] * s; X[i + 1] += nh * f * w[a] * s; X[i + 2] += ny * f * w[a] * s; if (t) { X[k] += nx * f * w[b] * t; X[k + 1] += nh * f * w[b] * t; X[k + 2] += ny * f * w[b] * t; }
        push(C, f / dt, nx, ny);
        const vx = (X[i] - Q[i]) - C.vx * dt, vy = (X[i + 2] - Q[i + 2]) - C.vy * dt, vh = X[i + 1] - Q[i + 1], vn = vx * nx + vy * ny + vh * nh, tx = vx - vn * nx, ty = vy - vn * ny, tt = Math.hypot(tx, ty); // it is carried along a little
        if (tt > 1e-4 && w[a]) { const m = Math.min(1, (S ? 0 : RUB_CAR) * deep / tt); X[i] -= tx * m; X[i + 2] -= ty * m; }
      }
    }
    for (let q = 0; q < n; q++) {
      if (!w[q]) continue; const i = q * 3, low = (hilly ? heights[q] : 0) + B.r * 0.8 - X[i + 1]; if (low <= 0) continue;
      X[i + 1] += low; const tx = X[i] - Q[i], ty = X[i + 2] - Q[i + 2], t = Math.hypot(tx, ty); if (t > 1e-5) { const m = Math.min(1, RUB * low / t); X[i] -= tx * m; X[i + 2] -= ty * m; }
    }
  }
  // what bent too far stays bent
  const springs = how.springs || FLEX;
  for (const j of B.joints) work += flow(X, j, j.a * 3, springs) * how.bends;
  let torn = B.base.length > 0 || B.feet.length > 0; for (const j of B.base) { const done = flow(X, j, -1, springs) * how.bends; work += done; j.done += done / METRE / METRE; if (how.each || j.done < how.fast / B.base.length) torn = false; }
  if (!B.base.length && B.feet.length) torn = B.feet.some(f => B.rods.some(r => (r.a === f[0] || r.b === f[0]) && Math.hypot(X[r.a * 3] - X[r.b * 3], X[r.a * 3 + 1] - X[r.b * 3 + 1], X[r.a * 3 + 2] - X[r.b * 3 + 2]) > r.l * 1.12));
  if (torn && B.feet.length) { for (const f of B.feet) w[f[0]] = f[1]; B.feet = []; B.base = []; }
  if (how.each) for (const j of B.base) if (j.done > how.fast) { const f = B.feet.find(q => q[0] === j.b); if (f) { w[j.b] = f[1]; B.feet = B.feet.filter(q => q !== f); B.base = B.base.filter(q => q !== j); } }
  for (const r of B.rods) if (r.crush && !how.springs) { const l = Math.hypot(X[r.a * 3] - X[r.b * 3], X[r.a * 3 + 1] - X[r.b * 3 + 1], X[r.a * 3 + 2] - X[r.b * 3 + 2]), e = l - r.l; if (Math.abs(e) > r.l * 0.03) r.l = Math.max(0.3, r.l + (e - Math.sign(e) * r.l * 0.03) * 0.5); }
  let fastest = 0;
  for (let q = 0; q < n; q++) { const i = q * 3; for (let k = 0; k < 3; k++) v[i + k] = w[q] ? (X[i + k] - Q[i + k]) / dt : 0; fastest = Math.max(fastest, Math.hypot(v[i], v[i + 1], v[i + 2])); }
  // The car pays for the metal that it bends and for the speed that it gives away (a blow without a bounce takes twice what arrives), no more: the passes above push again and again against the same root
  if (touched) { const all = 2 * Math.max(0, energy(B) - before) + work, gave = Math.min(all, Math.max(0, B.folds + 1.5 * B.mass * (touched.vx ** 2 + touched.vy ** 2) - B.spent)); B.spent += all; cars.forEach((C, k) => { const [x, y] = pushed[k], jx = C.jx - x, jy = C.jy - y, j = Math.hypot(jx, jy); if (!j) return; const l = Math.min(1, gave / Math.max(20, Math.hypot(C.vx, C.vy)) / j); C.jx = x + jx * l; C.jy = y + jy * l; }); }
  if (fastest < 5 && !touched) { if ((B.calm += dt) > 0.35) { B.still = true; v.fill(0); } } else { B.calm = 0; B.still = false; }
  if (touched && !B.feet.length) { if (!B.stuck) { const C = touched, side = Math.sign(-(X[mid] - C.o.x) * C.s + (X[mid + 2] - C.o.y) * C.c) || 1; B.on = [-C.s * side, C.c * side]; } B.stuck = (B.stuck || 0) + dt; } else if (B.stuck) B.stuck = Math.max(0, B.stuck - dt * 2); // what hangs on the nose slips off to the side it hangs out on
}
const energy = ({ v, w, n }) => { let e = 0; for (let q = 0; q < n; q++) if (w[q]) e += (v[q * 3] ** 2 + v[q * 3 + 1] ** 2 + v[q * 3 + 2] ** 2) / w[q] / 2; return e; };
/** A joint: e is how far the direction from b to c is from that before it, k how far it is bent for good. The push goes along e, so it never turns the body as a whole. a < 0: the joint in the ground, which stands upright. */
const E = [0, 0, 0];
function apart(X, j, a) {
  const b = j.b * 3, c = j.c * 3, l = j.l;
  for (let i = 0; i < 3; i++) E[i] = ((X[c + i] - X[b + i]) - (a < 0 ? (i === 1 ? l : 0) : X[b + i] - X[a + i])) / l;
  return Math.hypot(E[0], E[1], E[2]);
}
function bend(X, w, j, a, most, soft) {
  const b = j.b * 3, c = j.c * 3, l = j.l, wa = a < 0 ? 0 : w[j.a], wb = w[j.b], wc = w[j.c], W = (wa + 4 * wb + wc) / l / l; if (!W) return;
  const f = j.f, e = apart(X, j, a), left = e > 1e-6 ? 1 - j.k / e : 1, U = W + soft;
  const g0 = f[0] - (E[0] * left + soft * f[0]) / U, g1 = f[1] - (E[1] * left + soft * f[1]) / U, g2 = f[2] - (E[2] * left + soft * f[2]) / U, s = Math.hypot(g0, g1, g2), m = s > most ? most / s : 1;
  const d0 = g0 * m - f[0], d1 = g1 * m - f[1], d2 = g2 * m - f[2]; f[0] += d0; f[1] += d1; f[2] += d2;
  const kb = -(a < 0 ? 1 : 2) * wb / l, kc = wc / l; if (a >= 0) { const ka = wa / l; X[a] += d0 * ka; X[a + 1] += d1 * ka; X[a + 2] += d2 * ka; }
  X[b] += d0 * kb; X[b + 1] += d1 * kb; X[b + 2] += d2 * kb; X[c] += d0 * kc; X[c + 1] += d1 * kc; X[c + 2] += d2 * kc;
}
/** Bends it for good as far as it went over what springs back. Returns that, in rad. */
function flow(X, j, a, springs) { const over = apart(X, j, a) - j.k; if (Math.abs(over) <= springs) return 0; j.k = Math.max(0, over > 0 ? j.k + over - springs : j.k + over + springs); return Math.abs(over) - springs; }

// ---------- what becomes of a thing
const TREE_WOOD = 900, PUSH = 0.12; // kg/m³ of green wood; share of a trunk's strength that its last fibres have
const upright = (yaw, dir = 0) => [0, Math.sin((yaw + dir) / 2), 0, Math.cos((yaw + dir) / 2)];
/** A car has hit it hard enough: it bends, falls or breaks. speed: closing speed. by: the car. */
export function wrecked(sim, c, T, p, vn) {
  const { D, home: L } = p, own = c.props.indexOf(p), rnd = sim.env.random, ground = groundOf(T);
  c.bits ||= []; c.bent = true;
  if (D.kind === 'tree' || ['pole', 'juniper', 'sapling'].includes(D.kind)) { trunk(sim, c, p, own, vn); return true; }
  if (BENDS[D.kind] && !(D.snap && D.kind === 'board' && vn > D.snap * METRE)) { p.broken = 2; p.bends = undefined; Object.defineProperty(p, 'bends', { value: bending(T, p, T.elev ? ground(p.x, p.y) : 0), enumerable: false, writable: true, configurable: true }); p.nodes = p.bends.X; p.w = p.vx = p.vy = 0; noise(sim, D.tone || 500, vn, D.m); return true; }
  const hard = D.snap && vn > D.snap * METRE, tyres = D.kind === 'tyrewall' || D.kind === 'tirerow' || D.kind === 'tyres' || p.t === 'tyre';
  if (!(D.shape === 'b' || tyres || D.tall)) return false;
  if (tyres) return stack(sim, c, p, own, vn);
  const parts = hard ? D.parts : [1, 1, 1], [nx, ny, nz] = parts, n = nx * ny * nz; if (c.bits.length + n > MOST) return false;
  const yaw = D.shape === 'b' ? p.yb : -p.ry, co = Math.cos(yaw), si = Math.sin(yaw), high = D.tall || D.h, hx = D.hx / nx, hy = high / 2 / ny, hz = D.hz / nz;
  p.broken = 1; p.parts = parts; const carry = hard ? 0.3 : 0;
  for (let k = 0; k < n; k++) {
    const lx = (2 * (k % nx) + 1 - nx) * hx, lz = (2 * Math.floor(k / nx / ny) + 1 - nz) * hz, x = p.x + lx * co + lz * si, y = p.y - lx * si + lz * co;
    const b = rigid(c, own, k, D.m / n, [hx, hy, hz], x, y, (2 * (Math.floor(k / nx) % ny) + 1) * hy, upright(yaw));
    if (hard) { const dir = L?.dir ?? p.dir; b.vx = Math.cos(dir) * vn * carry * (0.6 + 0.8 * rnd()) + (rnd() - 0.5) * vn * 0.1; b.vy = Math.sin(dir) * vn * carry * (0.6 + 0.8 * rnd()) + (rnd() - 0.5) * vn * 0.1; b.vh = vn * 0.12 * rnd(); for (let i = 0; i < 3; i++) b.w[i] = (rnd() - 0.5) * vn / Math.max(5, hx + hy) * 0.3; } else { b.vx = p.vx; b.vy = p.vy; }
  }
  if (hard && D.wood) splinters(sim, c, own, n, p.x, p.y, high * 0.4, L?.dir ?? p.dir, vn, D.wood);
  p.vx = p.vy = p.w = 0; noise(sim, D.tone * (hard ? 1.2 : 1), vn, D.m);
  return true;
}
/** Tires, as large as real ones: 65 cm wide, 20 cm thick, 9 kg. */
function stack(sim, c, p, own, vn) {
  const { D } = p, high = D.tall || D.h, yaw = D.shape === 'b' ? p.yb : -p.ry, co = Math.cos(yaw), si = Math.sin(yaw), R = 3.3, rnd = sim.env.random;
  const row = D.kind === 'tirerow', pile = D.kind !== 'tyrewall' && !row; // one on top of the other
  const nx = pile ? 1 : Math.max(1, Math.round(D.hx / R)), nz = pile ? 1 : Math.max(1, Math.round(D.hz / R)), ny = pile ? 3 : Math.max(row ? 1 : 2, Math.round(high / 2.1)), size = Math.max(1, Math.cbrt(nx * ny * nz / 30)), a = Math.max(1, Math.round(nx / size)), b = Math.max(1, Math.round(ny / size)), d = Math.max(1, Math.round(nz / size)), n = a * b * d; // no more than about 30, larger ones if need be
  if (c.bits.length + n > MOST) return false;
  const r = Math.min(D.hx / a, D.hz / d, pile ? 9 : 4.6), hy = high / b / 2; p.broken = 1; p.parts = [a, b, d]; p.vx = p.vy = p.w = 0;
  for (let k = 0; k < n; k++) {
    const lx = (2 * (k % a) + 1 - a) * D.hx / a, lz = (2 * Math.floor(k / a / b) + 1 - d) * D.hz / d, j = Math.floor(k / a) % b, t = rigid(c, own, k, Math.min(D.m / n, 40), [r, hy, r], p.x + lx * co + lz * si, p.y - lx * si + lz * co, (2 * j + 1) * hy, upright(yaw), { tyre: 1 + (j + (k % a)) % 2, stands: ring(r, hy), feels: ring(r, hy) });
    t.vh = vn * 0.05 * rnd(); for (let i = 0; i < 3; i++) t.w[i] = (rnd() - 0.5) * 2;
  }
  noise(sim, 130, vn, D.m); return true;
}
const ring = (r, hy) => { const l = []; for (let i = 0; i < 8; i++) for (const y of [-hy, hy]) l.push([r * Math.cos(i * Math.PI / 4), y, r * Math.sin(i * Math.PI / 4), 0]); return l; };
/** A tree or a wooden pole breaks off at its foot. */
function trunk(sim, c, p, own, vn) {
  const { D, home: L } = p, tree = D.kind === 'tree', tall = tree ? L.tall : D.h, wide = Math.max(0.04, tree ? L.wide || 0.2 : D.hx * 2 / METRE), r = Math.max(0.3, wide / 2 * METRE), high = tall / METRE, m = Math.max(3, TREE_WOOD * Math.PI / 4 * wide * wide * high * (D.kind === 'pole' ? 0.7 : 0.6));
  const mid = D.kind === 'pole' ? 0.48 : 0.42, com = tall * mid, crown = D.kind === 'pole' ? 0 : Math.min(tall * 0.16, 26), stands = [], feels = [], many = Math.ceil(Math.min(tall, 70) / 4);
  for (let i = 0; i < 4; i++) stands.push([r * [1, 0, -1, 0][i], -com, r * [0, 1, 0, -1][i], 0]);
  for (const [at, share] of [[0.35, 0.25], [0.6, 0.3], [0.85, 0.16], [1, 0]]) stands.push([0, tall * at - com, 0, Math.max(r * (1.1 - at), crown * share)]);
  for (let i = 0; i <= many; i++) feels.push([0, Math.min(tall, 70) * i / many - com, 0, r * (1 - 0.6 * i / many)]); // along the trunk. Its leaves give way (world/tree-shader.js)
  p.broken = 1; p.parts = [1, 1, 1]; p.vx = p.vy = p.w = 0; p.wide = wide;
  const strong = Math.PI * 45e6 * wide ** 3 / 32 / 0.5 * METRE; // the push that breaks it half a metre up, in the game's units
  const b = rigid(c, own, 0, m, [r, tall / 2, r], p.x, p.y, com, upright(p.yb || 0), { stands, feels, area: tall * Math.max(crown, r) * 0.5, trunk: com, pin: { x: p.x, y: p.y, h: 0, foot: [0, -com, 0], most: strong * PUSH, gives: Math.max(2.5, r * 1.5), pull: 0 } });
  const dir = L?.dir ?? p.dir; // what a course sets out itself, such as MotorLand's marker poles, was never part of the scenery and has no home
  b.vx = Math.cos(dir) * 2; b.vy = Math.sin(dir) * 2;
  splinters(sim, c, own, 1, p.x, p.y, 5, dir, vn, Math.min(2, 0.4 + wide * 4));
  noise(sim, 240, vn, m); noise(sim, 900, vn, 20);
}
/** Slivers of wood that fly from the break: long and thin, because wood splits along its grain. much: size and number. */
function splinters(sim, c, own, k, x, y, h, dir, vn, much) {
  const rnd = sim.env.random, n = Math.min(MOST + 60 - c.bits.length, Math.round(6 + 9 * much)); // pale inside, k tells them from the pieces
  for (let i = 0; i < n; i++) {
    const long = (0.7 + 2.6 * rnd() ** 2) * (0.6 + much * 0.7), thin = 0.12 + 0.16 * rnd() * much, a = rnd() * 6.28, q = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, 1], l = Math.hypot(...q);
    const b = rigid(c, own, k + i, 0.2 + long * thin * thin * 3, [thin * 1.8, long, thin], x + Math.cos(dir) * 1.5 + Math.cos(a) * much, y + Math.sin(dir) * 1.5 + Math.sin(a) * much, h * (0.5 + rnd()), q.map(v => v / l), { chip: 1 + (i % 3 === 0), feels: [[0, -long, 0, 0], [0, 0, 0, 0], [0, long, 0, 0]] });
    const go = vn * (0.5 + 0.8 * rnd()); b.vx = Math.cos(dir) * go + Math.cos(a) * vn * 0.25 * rnd(); b.vy = Math.sin(dir) * go + Math.sin(a) * vn * 0.25 * rnd(); b.vh = 20 + vn * 0.3 * rnd(); b.w = [0, 1, 2].map(() => (rnd() - 0.5) * 24);
  }
}
function noise(sim, tone, speed, m) {
  const now = sim.env.now(), hard = Math.min(1, speed / 350);
  if (now - (sim.lastSmash || -1e9) < 45 || hard < 0.04) return;
  sim.lastSmash = now;
  engBurst(sim, tone * (0.85 + 0.3 * sim.env.random()), 0.9, 0.08 + Math.min(0.3, m / 1500), hard * Math.min(0.9, 0.25 + m / 400));
  if (tone > 350) engBurst(sim, tone * 2.7, 2.5, 0.06, hard * 0.25);
}

export const SHOVED = new Set(['car', 'parked', 'truck', 'camper', 'motorhome', 'heavy', 'cart']); // they stay whole and on their wheels: props.js
/** Things that came loose since the last step, for the list of the run. They stay at its end, in this order, so that a recording can tell them apart. */
export function wake(sim, c, T, made) {
  for (const L of T.woken) {
    const tree = L.kind === 'tree', p = made(tree ? { kind: 'tree', shape: 'b', hx: L.r, hz: L.r, h: L.tall, m: 1, r: L.r, I: 1 } : madeOf(L.kind, L.hx, L.hz, L.h), 'loose', L.x, L.y, 0, L.yaw || 0);
    p.home = L; c.props.push(p);
    if (SHOVED.has(L.kind)) noise(sim, p.D.tone, L.speed, p.D.m); else wrecked(sim, c, T, p, L.speed);
  }
  T.woken.length = 0;
}
/** One step of everything that is loose. cars: whatever can run into it. */
export function wreckStep(sim, c, T, dt, cars) {
  const bent = c.props.filter(p => p.bends); if (!c.bits?.length && !bent.length) return;
  const hulls = cars.map(o => carOf(sim, o)), ground = groundOf(T), hilly = !!T.elev;
  for (const b of c.bits || []) bitStep(b, dt, hulls, ground, hilly);
  for (const p of bent) bendStep(p, dt, hulls, ground, hilly);
  for (const C of hulls) if (C.jx || C.jy) { const x = C.jx / C.m, y = C.jy / C.m, l = Math.min(1, 12 / Math.hypot(x, y)); C.o.vx += x * l; C.o.vy += y * l; }
}
