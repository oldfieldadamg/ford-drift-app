// What stands at USAIR Motorsports Raceway in Shawano, Wisconsin. Places, outlines and heights come from aerial photos and the laser scan, how the walls look from photos of its events; what is guessed: docs/usair.md. Called by raceway.js. In meters, x east and z south.
import { elevAt } from '../../physics/terrain.js';
import { mulberry } from '../../physics/util.js';
import { animTag, capBeg, capEnd, loose, parkCar } from './capture.js';
import { starsAndStripes } from './concourse.js';
import { panes, shutter, strip } from './dearborn.js';
import { BLOCK, GLASS, M, METAL, NIGHT, PANE, PLAIN, RIBBED, frame, framed } from './garages.js';
import { pole, stack } from './motorland-kit.js';
import { hash } from './woods.js';
import { frame as thing } from './yard-pieces.js';

const PAINT = 8, BRICK = 18, WHITE = [0.83, 0.84, 0.84], TRIM = [0.42, 0.47, 0.52], GRAY = [0.47, 0.49, 0.51], BARN = [0.4, 0.11, 0.08], BROWN = [0.42, 0.33, 0.25], STONE = [0.62, 0.55, 0.46], IRON = [0.045, 0.045, 0.05], ALU = [0.62, 0.64, 0.65];
const deg = (a, b) => [b[0] - a[0], b[1] - a[1]];

/** Flat things on the ground. */
export function layUsair(X) {
  const { L } = X.site;
  for (const [o, c] of [[0, [0.66, 0.12, 0.1]], [0.45, WHITE]]) strip(X, [[127, 187], [133, 196], [145, 207], [157, 217]].map(([x, z]) => L(x + o * 0.8, z - o * 0.6)), 0.3 * M, 0.6, c, PAINT);
  { const { main } = X, [a, b] = [L(287, 197), L(304, 214)]; main.box((a[0] + b[0]) / 2, 0.4, (a[1] + b[1]) / 2, b[0] - a[0], 1.2, b[1] - a[1], [0.7, 0.68, 0.63], BLOCK, 0.55); } // the terrace
  const stones = X.site.stumps; for (let i = 0; i < stones.length; i += 2) { // feet of the lamps of the kart track, in rings of stones
    const [x, z] = [stones[i], stones[i + 1]]; for (let k = 0; k < 9; k++) { const a = k * 0.698, h = 2.4 + 1.6 * hash(x, k, 1), g = 0.5 + 0.2 * hash(z, k, 2); X.main.lathe([[2.3, -1], [2.1, h * 0.7], [0, h]], 5, [g, g * 0.97, g * 0.92], PLAIN, x + Math.cos(a) * 7, 0, z + Math.sin(a) * 7); } X.main.lathe([[1.7, 0], [1.5, 7], [0, 7]], 7, [0.45, 0.4, 0.33], PLAIN, x, 0, z);
  }
  X.byHand = true;
  for (const [x, z] of [[326, 146], [312, 149], [299, 153], [303, 187], [318, 181]]) lantern(X, ...L(x, z));
  pole(X, ...L(383, 157), 11, { heads: 2, thick: 0.24, colour: [0.4, 0.38, 0.35] });
  for (const [x, z, n, m] of [[286, 262, 4, 2], [309, 285, 3, 3], [331, 262, 4, 1], [297, 297, 3, 3], [341, 232, 5, 1]]) stack(X, ...L(x, z), n, m); // piles of tires in the pits
  for (const [x, z, a, c] of [[262, 301.6, 0.2, 0], [265.4, 302.4, 0.25, 1], [268.8, 303.2, 0.2, 2], [272.2, 304, 0.3, 0], [290, 240, 1.2, 1], [294, 236.6, 1.1, 2], [298, 233.2, 1.2, 0]]) feather(X, ...L(x, z), a, c);
  for (const [x, z, a, c] of TENTS) canopy(X, ...L(x, z), a, c);
  if (X.T.key === 'usairpad' || X.T.circuit.course === 'usairpad') for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 7.5 : 8.6; X.cones.push(L(382 + Math.cos(a) * r, 100 + Math.sin(a) * r * 0.85)); }
  X.byHand = false;
}
const TENTS = [[299, 249, 0.6, 0], [305, 245, 0.6, 1], [316, 236.5, 0.62, 2], [327, 228, 0.6, 1], [299, 281, 0.3, 1], [306, 283, 0.3, 3], [319, 281.5, -0.6, 0], [337, 257, -1.2, 2], [335.5, 263.5, -1.2, 1]];

/** A lamp post of cast iron with three globes, as along the entrance. */
function lantern(X, x, z) {
  const s = capBeg(X), F = thing(X.main, x, z, 0, 0); X.main.lathe([[2.6, -2], [2.6, 2], [1.4, 5], [0.7, 8], [0.6, 30], [0, 30.5]], 8, IRON, METAL, x, 0, z);
  F.block(-0.62, 0.62, -0.03, 0.03, 2.7, 2.76, IRON, METAL); for (const [u, h] of [[-0.6, 2.76], [0.6, 2.76], [0, 3.05]]) { X.main.lathe([[0.5, 0], [1.6, 1.6], [1.6, 2.8], [0, 4.1]], 8, [0.88, 0.86, 0.78], PLAIN, x + u * M, h * M, z); X.main.lathe([[1.9, 0], [0, 1.3]], 8, IRON, METAL, x + u * M, h * M + 3.4, z); }
  capEnd(X, s, x, z, 'post');
}
const CLOTH = [[0.75, 0.09, 0.1], [0.08, 0.22, 0.6], [0.85, 0.85, 0.85]];
/** A flag like a feather on a bent pole. */
export function feather(X, x, z, turn, c) {
  const s = capBeg(X), { main } = X, from = main.a.length; main.lathe([[0.35, 0], [0.22, 38], [0, 38]], 5, ALU, METAL, x, 0, z); const mid = main.a.length;
  const W = h => 6.4 * Math.sin(Math.min(1, (39 - h) / 9) * 1.57), P = (h, k) => [x + 0.3 + W(h) * k, h, z + 0.35 * Math.sin(h * 0.3 + k * 2)]; for (let i = 0; i < 9; i++) { const h0 = 8 + i * 3.4, h1 = h0 + 3.4; for (const f of [1, -1]) { const q = [P(h0, 0), P(h0, 1), P(h1, 1), P(h1, 0)]; main.quad(...(f > 0 ? q : q.reverse()), i === 4 ? WHITE : CLOTH[c], PLAIN, [0, 0, f]); } }
  animTag(main, mid, 3, hash(x, z, 1)); void from; capEnd(X, s, x, z, 'flag', turn);
}
/** A roof of cloth on four legs, 3 m square. */
export function canopy(X, x, z, turn, c) {
  const s = capBeg(X), F = thing(X.main, x, z, 0, 0), col = [[0.07, 0.22, 0.62], [0.07, 0.07, 0.08], [0.84, 0.84, 0.84], [0.8, 0.55, 0.05]][c], a = 1.5;
  for (const u of [-1, 1]) for (const v of [-1, 1]) F.block(u * a - 0.03, u * a + 0.03, v * a - 0.03, v * a + 0.03, 0, 2.2, ALU, METAL);
  for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const e = k => [du * a - dv * a * k, dv * a + du * a * k], [p, q] = [e(-1), e(1)], n = [du * 0.5, dv * 0.5, 0.86], tip = [0, 0, 3.15], tri = (l, nn, col2) => { const r = l.map(t => F.P(...t)); X.main.tri(...r, col2, PLAIN, F.N(...nn)); };
    tri([[...p, 2.3], [...q, 2.3], tip], n, col); tri([[...q, 2.28], [...p, 2.28], [0, 0, 3.12]], n.map(t => -t), col.map(t => t * 0.6)); F.face([[...p, 2.02], [...q, 2.02], [...q, 2.3], [...p, 2.3]], col, PLAIN, [du, dv, 0]); F.face([[...q, 2.02], [...p, 2.02], [...p, 2.3], [...q, 2.3]], col.map(t => t * 0.6), PLAIN, [-du, -dv, 0]);
  }
  capEnd(X, s, x, z, 'canopy', 0, turn);
}

/** A house with a gable roof. o: { wall, wm, roof, door, windows, eaves, ridge }: meters above its highest corner. */
export function house(X, corners, look, { wall = WHITE, wm = RIBBED, roof = GRAY, eaves, ridge, over = 0.4, doors = [], glass = [], band }) {
  const { L } = X.site, F = frame(X, corners.map(p => L(...p)), look), low = -F.floor - 0.4, a = F.L, b = F.W;
  F.block(-a, a, -b, b, low, eaves, wall, wm); for (const s of [-1, 1]) { F.face([[s * a, -b, eaves], [s * a, b, eaves], [s * a, 0, ridge]], wall, wm, [s, 0, 0]); F.face([[-a - over, s * (b + over), eaves - over * (ridge - eaves) / b], [a + over, s * (b + over), eaves - over * (ridge - eaves) / b], [a + over, 0, ridge + 0.05], [-a - over, 0, ridge + 0.05]], roof, RIBBED, [0, b, s * (ridge - eaves)].map((v, _, l) => v / Math.hypot(...l))); F.wall([-a - over, s * (b + over)], [a + over, s * (b + over)], eaves - over * (ridge - eaves) / b - 0.18, eaves - over * (ridge - eaves) / b, WHITE, PLAIN, [0, s]); }
  if (band) for (const s of [-1, 1]) F.wall([-a, s * b], [a, s * b], 0, band[0], band[1], band[2], [0, s], 0.03);
  for (const [u, side, w, h] of doors) shutter(F, u - w / 2, u + w / 2, side * b, side, h);
  for (const [u0, u1, side, y0, y1, bars = 1.4] of glass) panes(X, F, [u0, side * b], [u1, side * b], [0, side], y0, y1, bars);
  F.solid(-a, a, -b, b); return F;
}
/** The white building for tech with its stepped tower in the middle, toward the pits. */
function tech(X) {
  const F = house(X, [[209.5, 192], [236.5, 183], [238.5, 191.5], [212.5, 198.5]], [0.3, 1], { eaves: 6.2, ridge: 7.6, doors: [[-10.6, 1, 3.6, 3.4], [-5.9, 1, 3.6, 3.4]], glass: [[5.4, 13, 1, 3.7, 4.9, 1.25], [-13, -4.6, 1, 4.3, 5.2, 1.4], [6, 9, 1, 0.9, 2.1, 1.5]] }), b = F.W, low = -F.floor - 0.4;
  F.block(-3.6, 4.6, b - 5, b + 1.6, low, 8.8, WHITE, RIBBED, GRAY); F.block(-1.9, 2.9, b - 5, b + 1.7, 8.8, 10.4, WHITE, RIBBED, GRAY); F.solid(-3.6, 4.6, b - 5, b + 1.6);
  for (const [u0, u1, y] of [[-3.6, 4.6, 8.8], [-1.9, 2.9, 10.4]]) F.wall([u0, b + 1.7], [u1, b + 1.7], y - 0.25, y + 0.1, TRIM, PLAIN, [0, 1], 0.05);
  panes(X, F, [-2.9, b + 1.6], [3.9, b + 1.6], [0, 1], 4.4, 6, 1.35); F.wall([-0.6, b + 1.6], [1.6, b + 1.6], 0, 2.3, NIGHT, PLAIN, [0, 1], 0.05); F.wall([-1.7, b + 1.7], [2.7, b + 1.7], 6.9, 8.3, [0.12, 0.2, 0.42], PLAIN, [0, 1], 0.04);
  sign(X, F, [2.5, b + 1.78], [-1.5, b + 1.78], [0, 1], 7.05, 8.15, ['TECH BUILDING', 'blue']);
}
const sign = (X, F, p, q, n, y0, y1, text) => X.boards.push({ text, corners: [F.at(...q, y0), F.at(...p, y0), F.at(...p, y1), F.at(...q, y1)], normal: [F.u[0] * n[0] + F.v[0] * n[1], 0, F.u[1] * n[0] + F.v[1] * n[1]] });
/** The tower beside the big bend: two floors, dark windows, a roof that falls to the back, a terrace over the track. */
function tower(X) {
  const { L } = X.site, F = frame(X, [[251, 293], [261, 283.5], [267, 289], [257, 298.5]].map(p => L(...p)), [-1, -1.05]), low = -F.floor - 0.4, a = F.L, b = F.W, roofs = [8.7, 6.35];
  F.block(-a, a, -b, b, low, 6.3, WHITE, RIBBED); for (const s of [-1, 1]) F.face([[s * a, -b, 6.3], [s * a, b, 6.3], [s * a, b, roofs[0]], [s * a, -b, roofs[1]]], WHITE, RIBBED, [s, 0, 0]); F.wall([-a, b], [a, b], 6.3, roofs[0], WHITE, RIBBED, [0, 1]); F.wall([-a, -b], [a, -b], 6.3, roofs[1], WHITE, RIBBED, [0, -1]);
  F.face([[-a - 0.5, -b - 0.5, roofs[1]], [a + 0.5, -b - 0.5, roofs[1]], [a + 0.5, b + 1, roofs[0] + 0.2], [-a - 0.5, b + 1, roofs[0] + 0.2]], GRAY, RIBBED, [0, 0.97, -0.24]); F.wall([-a - 0.5, b + 1], [a + 0.5, b + 1], roofs[0] - 0.15, roofs[0] + 0.2, TRIM, PLAIN, [0, 1]); F.face([[-a - 0.5, b + 1, roofs[0] - 0.15], [a + 0.5, b + 1, roofs[0] - 0.15], [a + 0.5, b, roofs[0] - 0.3], [-a - 0.5, b, roofs[0] - 0.3]], WHITE, PLAIN, [0, -1, 0]);
  panes(X, F, [-a + 0.5, b], [a - 0.5, b], [0, 1], 4.5, 6.9, 1.6); panes(X, F, [-a + 0.6, b], [-0.6, b], [0, 1], 0.9, 2.7, 1.4); F.wall([0.6, b], [1.7, b], 0, 2.1, NIGHT, PLAIN, [0, 1], 0.05); panes(X, F, [2.3, b], [a - 0.6, b], [0, 1], 0.9, 2.7, 1.4);
  for (const s of [-1, 1]) panes(X, F, [s * a, -b + 1.2], [s * a, b - 0.4], [s, 0], 4.5, 6.4, 1.5);
  for (const [lo, hi] of [[4, 5.7], [0.95, 2.75]]) panes(X, F, [-a + 0.3, -b], [a - 0.3, -b], [0, -1], lo, hi, (2 * a - 0.6) / 5); // five wide ones on each floor to the hairpin
  F.solid(-a, a, -b, b);
  // the terrace on posts, with its railing and stairs
  const d = b + 4.6, y = 3.7; F.box(-a + 1, a - 2.2, b, d, y - 0.22, y, [0.5, 0.42, 0.33], PLAIN);
  for (const u of [-a + 1.1, -0.6, a - 2.3]) { F.box(u - 0.09, u + 0.09, d - 0.25, d - 0.07, low, y, [0.45, 0.38, 0.3], PLAIN); X.rec.c.push([...F.flat(u, d - 0.16), 2]); }
  const rail = (p, q) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.4)); for (let i = 0; i <= n; i++) { const u = p[0] + (q[0] - p[0]) * i / n, v = p[1] + (q[1] - p[1]) * i / n; F.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, y, y + 1.05, WHITE, PLAIN); } for (const h of [0.5, 1.03]) F.box(Math.min(p[0], q[0]) - 0.03, Math.max(p[0], q[0]) + 0.03, Math.min(p[1], q[1]) - 0.03, Math.max(p[1], q[1]) + 0.03, y + h, y + h + 0.07, WHITE, PLAIN); };
  rail([-a + 1, d - 0.05], [a - 2.2, d - 0.05]); rail([-a + 1, b + 0.1], [-a + 1, d]); rail([a - 2.2, b + 1.4], [a - 2.2, d]);
  for (let k = 0; k < 12; k++) F.box(a - 2.2 + k * 0.29, a - 1.9 + k * 0.29, b + 0.15, b + 1.25, y - (k + 1) * 0.3 - 0.05, y - (k + 1) * 0.3, [0.5, 0.42, 0.33], PLAIN);
  for (const [u, v, t] of [[-4.4, d - 0.7, 0.2], [-3.3, d - 0.6, -0.3], [-0.4, d - 0.7, 0.1], [1.4, d - 0.8, 0.4], [3, b + 2.4, -0.2]]) { const [x, z] = F.flat(u, v); X.person(x, z, F.base + y * M - elevAt(X.T, x, z), Math.atan2(-F.v[1], F.v[0]) + t, false); }
  starsAndStripes(X, L(248.5, 299.5), 11, 3, [0.86, -0.51]);
}
/** Registration and the kitchen, in brick below and white above. */
function registration(X) {
  const F = house(X, [[320, 117], [332, 124], [323, 135.5], [311, 128.5]], [-1, 0.6], { eaves: 3.3, ridge: 5.7, over: 0.9, wm: PLAIN, roof: [0.4, 0.41, 0.42], band: [1.1, [0.5, 0.29, 0.22], BRICK], glass: [[-5.6, -2.8, 1, 1.2, 2.5], [2.4, 5.4, 1, 1.2, 2.5], [-4, 4, -1, 1.3, 2.4]] });
  F.wall([-1.2, F.W], [1.2, F.W], 0, 2.3, PANE, GLASS, [0, 1], 0.06); sign(X, F, [2.4, F.W + 0.12], [-2.4, F.W + 0.12], [0, 1], 2.5, 3.15, ['REGISTRATION', 'blue']);
}
/** Aluminum benches, five rows. a, b: along the front; `away` from the track is to the right of that way when s is 1. */
export function benches(X, a, b, s, rows, full) {
  const { L } = X.site, turn = -Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(...deg(a, b)), [x, z] = L((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), y = Math.max(...[0, 0.5, 1].map(k => elevAt(X.T, ...L(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)))), F = thing(X.main, x, z, y, turn), S = thing(X.near, x, z, y, turn), look = Math.atan2(s * Math.cos(turn), -s * Math.sin(turn)) , w = l / 2;
  const box = (S0, u0, u1, v0, v1, h0, h1, c) => S0.block(u0, u1, Math.min(s * v0, s * v1), Math.max(s * v0, s * v1), h0, h1, c, METAL);
  for (let r = 0; r < rows; r++) { const v = r * 0.62, h = 0.42 + r * 0.24; box(F, -w, w, v + 0.24, v + 0.5, h, h + 0.05, ALU); if (r) box(F, -w, w, v - 0.12, v + 0.14, h - 0.38, h - 0.34, ALU.map(c => c * 0.8)); for (let u = -w + 0.5 + hash(r, x, 1) * 0.4; u < w - 0.3; u += 0.62) if (hash(u, r, z) < full) { const p = F.P(u, s * (v + 0.36), h); X.person(p[0], p[2], p[1] + 0.05 * M - elevAt(X.T, p[0], p[2]), look + (hash(u, r, 4) - 0.5) * 0.4, true); } }
  const n = Math.max(1, Math.round(l / 1.9)); for (let i = 0; i <= n; i++) { const u = -w + 0.05 + (l - 0.1) * i / n, d = rows * 0.62; box(S, u - 0.03, u + 0.03, 0.2, d, 0.02, 0.07, ALU); S.bar([u, s * 0.3, 0.4], [u, s * (d - 0.2), 0.4 + (rows - 1) * 0.24], 0.05, ALU, METAL, 4); S.bar([u, s * (d - 0.2), 0], [u, s * (d - 0.2), 0.4 + (rows - 1) * 0.24], 0.05, ALU, METAL, 4); }
  const p = F.P(0, s * rows * 0.31, 0); X.rec.b.push([p[0], p[2], w * M, rows * 0.31 * M, turn]);
}
/** A closed white trailer on two axles. l: its length. */
export function trailer(X, x, z, a, l, c = WHITE) {
  const [px, pz] = X.site.L(x, z), y = elevAt(X.T, px, pz);
  loose(X, 'camper', a, () => {
    const F = thing(X.main, px, pz, y, a), S = thing(X.near, px, pz, y, a), h = l / 2, w = 1.22; F.block(-h, h, -w, w, 0.55, 2.75, c, PLAIN); F.face([[h, -w, 0.55], [h + 0.7, 0, 0.55], [h + 0.7, 0, 2.6], [h, -w, 2.75]], c, PLAIN, [0.87, -0.5, 0]); F.face([[h, w, 0.55], [h + 0.7, 0, 0.55], [h + 0.7, 0, 2.6], [h, w, 2.75]], c, PLAIN, [0.87, 0.5, 0]); F.face([[h, -w, 2.75], [h + 0.7, 0, 2.6], [h, w, 2.75]].concat([[h, w, 2.75]]), c, PLAIN, [0.1, 0, 1]);
    for (const s of [-1, 1]) { for (const u of [-0.55, 0.35]) F.wheel(u, s * (w - 0.1), 0.36, 0.36, 0.22, s, [0.75, 0.76, 0.77], 10); F.block(-h, h, s * (w + 0.012), s * w, 0.55, 0.78, [0.3, 0.31, 0.32], METAL); S.block(h - 1.6, h - 0.8, s * (w + 0.02), s * w, 0.7, 2.5, c.map(v => v * 0.93)); }
    F.bar([h + 0.6, 0, 0.55], [h + 1.6, 0, 0.45], 0.09, [0.12, 0.12, 0.13]); S.block(-h - 0.02, -h, -w + 0.1, w - 0.1, 0.65, 2.6, c.map(v => v * 0.9)); X.rec.b.push([px, pz, h * M, w * M, a]);
  }, { box: [px, pz, l / 2 * M, 1.22 * M, 2.8 * M] });
}
/** The black fence with points at the entrance. */
function railing(X, line) {
  const { L } = X.site; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], l = Math.hypot(...deg(a, b)), n = Math.round(l / 2.4), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let k = 0; k < n; k++) { const [x, z] = L(a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n), y = elevAt(X.T, x, z), w = l / n / 2; loose(X, 'railfence', turn, () => { const F = thing(X.main, x, z, y, turn), S = thing(X.near, x, z, y, turn); F.block(-w - 0.05, -w + 0.05, -0.05, 0.05, -0.2, 1.55, IRON, METAL); for (const h of [0.2, 1.2]) F.block(-w, w, -0.02, 0.02, h, h + 0.05, IRON, METAL); for (let u = -w + 0.2; u < w; u += 0.2) S.block(u - 0.012, u + 0.012, -0.012, 0.012, 0.2, 1.38, IRON, METAL); X.rec.b.push([x, z, w * M, 1.6, turn]); }, { box: [x, z, w * M, 1.6, 15] }); } }
}

export const CARS = [['nissan_silvia_s13_1992', [0.75, 0.07, 0.08]], ['mustang', [0.86, 0.86, 0.85]], ['nissan_silvia_s13_1992', [0.88, 0.7, 0.05]], ['bmw_525i_e34_1990', [0.08, 0.2, 0.5]], ['toyota_ae86_trueno', [0.86, 0.86, 0.84]], ['nissan_silvia_s13_1992', [0.3, 0.55, 0.75]], ['toyota_ae86_trueno_coupe_beams', [0.86, 0.86, 0.85]], ['ford_mustang_mach1_2021', [0.9, 0.32, 0.04]], ['nissan_silvia_s13_1992', [0.86, 0.86, 0.85]], ['mustang', [0.06, 0.06, 0.07]]], TOWING = [['f150_raptor_r', [0.1, 0.1, 0.11]], ['ford_bronco_4dr_2022', [0.55, 0.57, 0.58]], ['f150_raptor_r', [0.84, 0.84, 0.83]]];
/** Drift cars in the pits, each with room to work, trucks and trailers behind them; visitors in the front lot. */
function pits(X) {
  const { T, site: { L } } = X, rnd = mulberry(715); let k = 0;
  const put = ([id, c], x, z, a) => { const [px, pz] = L(x, z); parkCar(X, { id, x: px, y: pz, z: elevAt(T, px, pz), a: a + (rnd() - 0.5) * 0.12, steer: rnd() < 0.3 ? 0.4 : 0, colour: c }, 24, 10); };
  for (const [x, z, a] of [[301, 252, -0.9], [306.5, 248, -0.9], [318, 239.5, -0.9], [323.4, 235.5, -0.9], [329, 231.5, -0.9], [301, 277.5, 1.9], [307.6, 279.6, 1.9], [317, 277, 2.5], [332.4, 256.4, 3.5], [331, 263, 3.5]]) put(CARS[k++ % CARS.length], x, z, a);
  for (const [i, x, z, a] of [[0, 342.5, 209, 2.2], [1, 337, 213, 2.2], [2, 347, 205, 2.2], [0, 309, 291.4, 0.35]]) put(TOWING[i], x, z, a);
  for (const [i, x, z, a] of [[1, 352, 142, 0.6], [3, 355.4, 144.4, 0.6], [0, 362, 149, 0.6], [2, 345, 118, -2.5], [6, 348.6, 115.4, -2.5]]) put(i > 2 ? CARS[i] : TOWING[i], x, z, a);
  trailer(X, 407.5, 238, 0.25, 12.4); trailer(X, 145, 188, 1.1, 7.2); trailer(X, 151, 197, 1.1, 6.4); trailer(X, 318.5, 219.5, -0.68, 7.4); trailer(X, 329, 212, -0.68, 6.2, [0.13, 0.14, 0.15]);
  for (const [x, z, t, job] of [[303.4, 246, 0.4], [304.6, 246.8, -2.4, 'crew'], [313, 241, 2, 'crew'], [320.6, 236, 0.8], [326, 231, -1.2, 'crew'], [304, 283, 1.4], [312, 280, 3, 'crew'], [334, 260, 2.8], [325, 262, 0.4], [326, 263, -2.6], [291, 243, 2.6, 'guard'], [246.6, 301.6, 2.2, 'marshal'], [289.6, 321.6, 1.9, 'marshal'], [324, 137, 0.5], [316, 139, -0.7], [317, 140, 2.4], [260, 303, 2, 'photo']]) X.person(...L(x, z), 0, t, false, job);
}

/** What stands level. */
export function raiseUsair(X) {
  tech(X); tower(X); registration(X);
  house(X, [[405, 154], [413.5, 157], [400, 180], [392, 176]], [-1, -0.45], { eaves: 3, ridge: 4.1, wall: BARN, wm: 3, roof: GRAY, doors: [[-8, 1, 3, 2.5], [0, 1, 3, 2.5], [8, 1, 3, 2.5]] });
  for (const [x, z, h] of [[401.5, 131, 3.4], [404, 148, 3.6]]) house(X, [[x - 2.6, z - 2], [x + 2.6, z - 2], [x + 2.6, z + 2], [x - 2.6, z + 2]], [0, 1], { eaves: 2.3, ridge: h, wall: BROWN, wm: PLAIN, roof: BARN, glass: [[-1.8, -0.6, 1, 1, 1.9]] });
  house(X, [[254.5, 179], [266, 170], [270, 175.5], [259, 183]], [0.6, 0.8], { eaves: 3, ridge: 4.8, wm: PLAIN, roof: [0.33, 0.33, 0.35], glass: [[-5.4, -3.4, 1, 1, 2.2], [2.4, 5, 1, 1, 2.2]] });
  house(X, [[351, 225], [355, 228.5], [344.5, 243], [340.5, 239.5]], [-0.8, -0.58], { eaves: 2.5, ridge: 3.2, wall: BROWN, wm: PLAIN, roof: [0.35, 0.29, 0.25], glass: [[-7, -5, 1, 1, 1.9], [4, 6, 1, 1, 1.9]] });
  { const F = framed(X, X.site.L(171.5, 154), [1, 0], 12.2, 2.44); F.block(-6.1, 6.1, -1.22, 1.22, 0.05, 2.6, WHITE, RIBBED, [0.7, 0.71, 0.72]); F.solid(-6.1, 6.1, -1.22, 1.22); }
  { const F = framed(X, X.site.L(337, 139), [1, 0], 12, 10); F.box(-6, 6, -5, 5, -F.floor, 0.1, [0.6, 0.57, 0.52], BLOCK); F.block(3.4, 5.4, -1, 1, 0, 2.2, STONE, BRICK, STONE); F.block(3.9, 4.9, -0.5, 0.5, 2.2, 5, STONE, BRICK, STONE); F.box(3.38, 3.45, -0.5, 0.5, 0.3, 1.2, NIGHT, PLAIN); F.solid(3.4, 5.4, -1, 1); } // the terrace with its fireplace
  benches(X, [250.5, 299.6], [275, 304.2], 1, 5, 0.42); benches(X, [366.3, 309], [374.6, 323.4], -1, 5, 0.3);
  railing(X, [[296, 156], [309, 152], [322, 148.5]]); railing(X, [[287, 196], [304.5, 196]]);
  { const [x, z] = X.site.L(431, 98), y = elevAt(X.T, x, z), W = 1.75 * M, face = f => { const S = (u, v) => [x + u * f * 0.7, y + v, z - u * f * 0.714]; return h => [S(-W, h[0]), S(W, h[0]), S(W, h[1]), S(-W, h[1])].map(p => [p[0] + f * 0.714 * 1.4, p[1], p[2] + f * 0.7 * 1.4]); }; // the sign at the road
    X.main.lathe([[2.4, -4], [2.2, 60], [0, 60]], 8, [0.3, 0.3, 0.31], METAL, x, y, z); X.rec.c.push([x, z, 2.4]); X.main.box(x, y + 51, z, W * 2.1, 19, 2.4, [0.2, 0.2, 0.21], PLAIN, 0.795); X.main.box(x, y + 33, z, W * 1.9, 13, 2.2, [0.2, 0.2, 0.21], PLAIN, 0.795);
    for (const f of [1, -1]) { const q = face(f), n = [f * 0.714, 0, f * 0.7]; X.boards.push({ text: ['USAIR', 'MOTORSPORTS RACEWAY', 'blue'], corners: q([42.5, 59.5]), normal: n }); X.boards.push({ text: ['DRIFT', 'SAT SUN'], corners: q([27.5, 38.5]), normal: n }); } }
  pits(X);
}
/** Beds and single bushes are left to the meadow. */
export const growUsair = null;
