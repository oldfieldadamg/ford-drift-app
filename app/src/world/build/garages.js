// M1 Concourse: the private garages, after the photos: ribbed steel in two grays, a door with three rows of panes for each unit, white shutters between them, piers of gray block at the ends, white roofs. Called by concourse.js, which has the other buildings.
import { elevAt } from '../../physics/terrain.js';
import { hash } from './woods.js';

export const M = 10.17, RIBBED = 17, BLOCK = 7, GLASS = 14, METAL = 10, PLAIN = 0;
export const LIGHT = [0.74, 0.755, 0.77], DARK = [0.27, 0.262, 0.255], BAND = [0.36, 0.352, 0.345], PIER = [0.45, 0.44, 0.43], ROOF = [0.86, 0.87, 0.88], FRAME = [0.88, 0.89, 0.9], NIGHT = [0.05, 0.055, 0.06], PANE = [0.12, 0.15, 0.17];

/** A rectangle to build in, in metres: u along its longer side, v across it toward `look` ([x, z], where its front faces), y up from its floor. p: four corners in units. */
export function frame(X, p, look) {
  const d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), l = [d(p[0], p[1]) + d(p[2], p[3]), d(p[1], p[2]) + d(p[3], p[0])], [a, b, c, e] = l[0] >= l[1] ? p : [p[1], p[2], p[3], p[0]], o = [0, 1].map(k => (a[k] + b[k] + c[k] + e[k]) / 4);
  let v = [0, 1].map(k => (c[k] + e[k] - a[k] - b[k]) / 2); const w = Math.hypot(...v); v = v.map(k => k / w); if (v[0] * look[0] + v[1] * look[1] < 0) v = v.map(k => -k);
  return framed(X, o, [v[1], -v[0]], Math.max(...l) / 2 / M, w / M);
}
/** o: middle, u: direction of the longer side, v is the one to its right as seen on the map. */
export function framed(X, o, u, long, wide) {
  const { T, main } = X, v = [-u[1], u[0]], flat = (a, b) => [o[0] + (u[0] * a + v[0] * b) * M, o[1] + (u[1] * a + v[1] * b) * M], ends = [-1, 0, 1].flatMap(i => [-1, 1].map(j => elevAt(T, ...flat(i * long / 2, j * wide / 2)))), base = Math.max(...ends), yaw = -Math.atan2(u[1], u[0]);
  const at = (a, b, y) => { const q = flat(a, b); return [q[0], base + y * M, q[1]]; }, turn = n => [u[0] * n[0] + v[0] * n[2], n[1], u[1] * n[0] + v[1] * n[2]];
  const F = { long, wide, base, yaw, u, v, flat, at, L: long / 2, W: wide / 2, floor: (base - Math.min(...ends)) / M + 0.4,
    /** Four corners [a, b, y], seen from the side where n points: [along u, up, along v]. */
    face(p, c, m, n, mesh = main) {
      const q = p.map(k => at(...k)), s = turn(n), [A, B, C] = q, e = [0, 1, 2].map(k => B[k] - A[k]), f = [0, 1, 2].map(k => C[k] - A[k]), up = (e[1] * f[2] - e[2] * f[1]) * s[0] + (e[2] * f[0] - e[0] * f[2]) * s[1] + (e[0] * f[1] - e[1] * f[0]) * s[2]; if (up < 0) q.reverse();
      if (q.length === 3) mesh.tri(...q, c, m, s); else mesh.quad(...q, c, m, s);
    },
    /** A wall from [a, b] to [a, b], y0 to y1, `out` in front of itself; lean: how much further out its top is. n: which way it looks. */
    wall([a0, b0], [a1, b1], y0, y1, c, m, n, out = 0, lean = 0) { const g = (a, b, y, k) => [a + n[0] * k, b + n[1] * k, y]; F.face([g(a0, b0, y0, out), g(a1, b1, y0, out), g(a1, b1, y1, out + lean), g(a0, b0, y1, out + lean)], c, m, [n[0], lean ? -lean / (y1 - y0) : 0, n[1]]); },
    top(a0, b0, a1, b1, y, c, m) { F.face([[a0, b0, y], [a1, b0, y], [a1, b1, y], [a0, b1, y]], c, m, [0, 1, 0]); },
    box(a0, a1, b0, b1, y0, y1, c, m) { const q = at((a0 + a1) / 2, (b0 + b1) / 2, (y0 + y1) / 2); main.box(...q, Math.abs(a1 - a0) * M, (y1 - y0) * M, Math.abs(b1 - b0) * M, c, m, yaw); },
    /** Four walls and a flat roof. */
    block(a0, a1, b0, b1, y0, y1, c, m, roof, rm = PLAIN) { F.wall([a0, b1], [a1, b1], y0, y1, c, m, [0, 1]); F.wall([a0, b0], [a1, b0], y0, y1, c, m, [0, -1]); F.wall([a1, b0], [a1, b1], y0, y1, c, m, [1, 0]); F.wall([a0, b0], [a0, b1], y0, y1, c, m, [-1, 0]); if (roof) F.top(a0, b0, a1, b1, y1, roof, rm); },
    solid(a0, a1, b0, b1) { X.rec.b.push([...flat((a0 + a1) / 2, (b0 + b1) / 2), Math.abs(a1 - a0) / 2 * M, Math.abs(b1 - b0) / 2 * M, yaw]); },
    ground: (a, b) => (elevAt(T, ...flat(a, b)) - base) / M,
  };
  return F;
}

/** What is too small to be seen from afar goes into X.near, a mesh of its own. */
const thin = (X, F, side, along, a0, a1, y0, y1, c, out) => { const n = along ? [side, 0] : [0, side], e = (along ? F.L : F.W) + out, P = (a, y) => (along ? [side * e, a, y] : [a, side * e, y]); F.face([P(a0, y0), P(a1, y0), P(a1, y1), P(a0, y1)], c, PLAIN, [n[0], 0, n[1]], X.near); };
/** A roll-up door: a gray sheet, three rows of panes in white bars above it, a lamp over it. Now and then it stands open. */
function door(X, F, side, a, wide, high, luck) {
  const g = Math.min(0, F.ground(a, side * F.W)), y = high * 0.55, a0 = a - wide / 2, a1 = a + wide / 2, put = (p0, p1, y0, y1, c, m, o) => F.wall([p0, side * F.W], [p1, side * F.W], y0, y1, c, m, [0, side], o);
  if (luck > 0.88) put(a0, a1, g, high, NIGHT, PLAIN, 0.07);
  else {
    put(a0, a1, g, y, [0.5, 0.515, 0.53], RIBBED, 0.07); put(a0, a1, y, high, [0.075, 0.09, 0.105], PLAIN, 0.07);
    for (let k = 0; k <= 3; k++) thin(X, F, side, false, a0, a1, y + (high - y) * k / 3 - 0.035, y + (high - y) * k / 3 + 0.035, FRAME, 0.1);
    for (let k = 0; k <= 4; k++) thin(X, F, side, false, a0 + wide * k / 4 - 0.03, a0 + wide * k / 4 + 0.03, y, high, FRAME, 0.1);
  }
  for (const k of [a0 - 0.06, a1 + 0.06]) thin(X, F, side, false, k - 0.06, k + 0.06, g, high + 0.1, FRAME, 0.09);
  thin(X, F, side, false, a - 0.22, a + 0.22, high + 0.42, high + 0.62, [0.06, 0.06, 0.07], 0.22);
}
/** The white slatted shutter between two doors: hinged at its top, its foot stands out; below it the door for people, with a small number board. */
function shutter(X, F, side, a, high) {
  const b = side * F.W, y0 = high * 0.62, y1 = high * 0.98, g = Math.min(0, F.ground(a, b)), P = (k, o, y) => [a + k * 0.42, b + side * o, y], near = X.near;
  F.face([P(-1, 0.75, y0), P(1, 0.75, y0), P(1, 0.06, y1), P(-1, 0.06, y1)], [0.92, 0.93, 0.94], RIBBED, [0, 0.45, side * 0.89], near);
  for (const k of [-1, 1]) F.face([P(k, 0.75, y0), P(k, 0.04, y0), P(k, 0.06, y1)], [0.72, 0.73, 0.74], PLAIN, [k, 0, 0], near);
  F.wall([a - 0.5, b], [a + 0.5, b], g, 2.2, [0.13, 0.135, 0.14], PLAIN, [0, side], 0.06);
  thin(X, F, side, false, a - 0.24, a + 0.24, 1.1, 1.75, [0.93, 0.93, 0.92], 0.1); thin(X, F, side, false, a - 0.24, a - 0.1, 1.1, 1.75, [0.72, 0.07, 0.1], 0.11);
}
/** The long front: two colors of ribbed steel, doors every unit, piers at both ends. low, high: colors below and above; top: height of the wall there. */
function front(X, F, side, low, high, top, floors) {
  const b = side * F.W, DOOR = 4.1, split = floors ? 4.75 : 4.95, wide = 3.7, pier = 1.4, n = Math.floor((F.long - pier * 2) / 6.9), pitch = (F.long - pier * 2) / n;
  F.wall([-F.L, b], [F.L, b], -F.floor, split, low, RIBBED, [0, side]); F.wall([-F.L, b], [F.L, b], split, top, high, RIBBED, [0, side], floors ? 0.5 : 0.12);
  F.face([[-F.L, b + side * 0.02, split], [F.L, b + side * 0.02, split], [F.L, b + side * (floors ? 0.5 : 0.12), split], [-F.L, b + side * (floors ? 0.5 : 0.12), split]], high.map(v => v * 0.7), PLAIN, [0, -1, 0]);
  for (const s of [-1, 1]) F.box(s * F.L, s * (F.L - pier), b - side * 0.6, b + side * 0.3, -F.floor, split + 0.15, PIER, BLOCK);
  for (let i = 0; i < n; i++) {
    const a = -F.L + pier + (i + 0.5) * pitch; door(X, F, side, a, wide, DOOR, hash(F.base + i * 31, side * 7 + F.long, 201)); if (i) shutter(X, F, side, a - pitch / 2, DOOR);
    if (floors) { // windows of the rooms above, some with a balcony
      const w = 4.3, y0 = split + 0.55, y1 = split + 2.2; F.wall([a - w / 2, b], [a + w / 2, b], y0, y1, PANE, GLASS, [0, side], 0.56);
      for (const k of [0, 1 / 3, 2 / 3, 1]) thin(X, F, side, false, a - w / 2 + w * k - 0.04, a - w / 2 + w * k + 0.04, y0, y1, FRAME, 0.6);
      if (i % 3 === 1) for (const y of [0.1, 0.35, 0.6, 0.85, 1.1]) thin(X, F, side, false, a - w / 2, a + w / 2, y0 - 0.2 + y, y0 - 0.17 + y, [0.55, 0.57, 0.59], 1.3);
    }
  }
}
const ends = (F, low, high, split, eaves, ridge, slope) => { for (const s of [-1, 1]) { F.wall([s * F.L, -F.W], [s * F.L, F.W], -F.floor, split, low, RIBBED, [s, 0]); F.wall([s * F.L, -F.W], [s * F.L, F.W], split, eaves, high, RIBBED, [s, 0], 0.04); if (slope) F.face([[s * (F.L + 0.04), -F.W, eaves], [s * (F.L + 0.04), F.W, eaves], [s * (F.L + 0.04), F.W, ridge]], high, RIBBED, [s, 0, 0]); else if (ridge > eaves) F.face([[s * (F.L + 0.04), -F.W, eaves], [s * (F.L + 0.04), F.W, eaves], [s * (F.L + 0.04), 0, ridge]], high, RIBBED, [s, 0, 0]); } };

/** One building of garages. kind: row (one slope, doors on one side), gable (doors on both), tall (rooms and roof terraces above). swap: which of the two grays is below. */
export function drawGarage(X, F, kind, eaves, ridge, swap) {
  const [low, high] = swap ? [DARK, LIGHT] : [LIGHT, BAND], over = 0.35;
  F.solid(-F.L, F.L, -F.W, F.W);
  if (kind === 'row') {
    front(X, F, 1, low, high, ridge); ends(F, low, high, 4.95, eaves, ridge, true); F.wall([-F.L, -F.W], [F.L, -F.W], -F.floor, eaves, DARK, RIBBED, [0, -1]);
    const s = (ridge - eaves) / F.wide; F.face([[-F.L - over, -F.W - over, eaves - s * over], [F.L + over, -F.W - over, eaves - s * over], [F.L + over, F.W + over, ridge + s * over], [-F.L - over, F.W + over, ridge + s * over]], ROOF, RIBBED, [0, 1, -s]);
    F.wall([-F.L - over, F.W + over], [F.L + over, F.W + over], ridge - 0.25, ridge + s * over, FRAME, PLAIN, [0, 1]); for (const k of [-1, 1]) F.face([[k * (F.L + over), -F.W - over, eaves - 0.3], [k * (F.L + over), F.W + over, ridge - 0.25], [k * (F.L + over), F.W + over, ridge + s * over], [k * (F.L + over), -F.W - over, eaves - s * over]], FRAME, PLAIN, [k, 0, 0]);
    return;
  }
  for (const s of [-1, 1]) front(X, F, s, low, high, eaves, kind === 'tall');
  ends(F, low, high, kind === 'tall' ? 4.75 : 4.95, eaves, ridge);
  const s = (ridge - eaves) / F.W;
  for (const k of [-1, 1]) { F.face([[-F.L - over, k * (F.W + 0.6), eaves - s * 0.6], [F.L + over, k * (F.W + 0.6), eaves - s * 0.6], [F.L + over, 0, ridge], [-F.L - over, 0, ridge]], ROOF, RIBBED, [0, 1, k * s]); F.wall([-F.L - over, k * (F.W + 0.6)], [F.L + over, k * (F.W + 0.6)], eaves - 0.3, eaves - s * 0.6 + 0.02, FRAME, PLAIN, [0, k]); }
  if (kind !== 'tall') return;
  // terraces cut into the roof on one side of the ridge, with a rail around them, and the stair of gray block that leads up
  const n = Math.floor(F.long / 14);
  for (let i = 0; i < n; i++) {
    const a = -F.L + (i + 0.5) * F.long / n, w = 4.2; F.block(a - w, a + w, 1.2, 7.6, eaves - 0.2, ridge + 0.55, LIGHT, RIBBED); F.top(a - w, 1.2, a + w, 7.6, ridge + 0.1, [0.3, 0.29, 0.28], PLAIN); F.block(a - w, a - w + 2.2, 1.2, 3.8, ridge - 0.4, ridge + 2.3, BAND, RIBBED, ROOF);
    for (const y of [0.55, 0.85, 1.12]) for (const b of [1.2, 7.6]) F.face([[a - w, b, ridge + y], [a + w, b, ridge + y], [a + w, b, ridge + y + 0.04], [a - w, b, ridge + y + 0.04]], [0.6, 0.62, 0.64], PLAIN, [0, 0, b > 2 ? 1 : -1], X.near);
  }
  F.box(F.L - 4.4, F.L + 0.4, -3, 3, -F.floor, ridge + 2.4, PIER, BLOCK);
}
