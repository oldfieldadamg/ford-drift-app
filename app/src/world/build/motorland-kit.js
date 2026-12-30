// The small things of MotorLand SP (motorland.js), in metres from the films and photos named in docs/motorland.md: old tires, lamp poles, vans, cars under covers, sheet fences.
import { capBeg, capEnd, loose, looseWall } from './capture.js';
import { hash } from './woods.js';
import { frame, M } from './yard-pieces.js';

const PLAIN = 0, LAMP = 2, CONCRETE = 7, METAL = 10, SHEET = 17;
const tint = (c, k) => c.map(v => v * k);
export const RUBBER = [0.055, 0.055, 0.06], WHITE = [0.82, 0.82, 0.79], ZINC = [0.56, 0.57, 0.57], CEMENT = [0.63, 0.62, 0.58];
/** How a line runs: [turn as MeshB.box has it, its length, middle x and z]. */
export const run = (a, b) => [-Math.atan2(b[1] - a[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const sides = line => line.slice(1).map((b, i) => [line[i], b]);
/** Points every so many units along a line: [x, z, heading]. */
export function along(line, step, off = 0) {
  const out = []; let left = off;
  for (const [a, b] of sides(line)) { const [turn, l] = run(a, b); let s = left; for (; s <= l; s += step) out.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, turn]); left = s - l; }
  return out;
}

const TIRE = [[0.3, 0], [0.325, 0.1], [0.3, 0.2], [0.19, 0.17], [0.19, 0.03]], PILED = [[0.315, 0], [0.31, 0.2], [0.18, 0.15]]; // 195/60R14 lying flat; in a heap nobody sees inside
/** One tire lying on the ground, leaning by `lean` toward `way`. white: its wall was painted once. */
export function tire(mesh, x, y, z, lean = 0, way = 0, k = 1, piled = false) {
  const from = mesh.a.length, old = 0.75 + 0.6 * hash(x, z, y), grey = hash(x, z, 9) < 0.12 ? [0.5, 0.5, 0.49] : tint(RUBBER, old);
  mesh.lathe((piled ? PILED : TIRE).map(([r, h]) => [r * M * k, h * M * k]), piled ? 7 : 8, grey, PLAIN, x, y, z);
  if (!lean) return;
  const c = Math.cos(lean), s = Math.sin(lean), p = Math.cos(way), q = Math.sin(way), a = mesh.a, up = 0.325 * M * k * Math.abs(s);
  for (let i = from; i < a.length; i += 12) for (const [j, o, lift] of [[i, [x, y, z], up], [i + 3, [0, 0, 0], 0]]) { const u = (a[j] - o[0]) * p + (a[j + 2] - o[2]) * q, v = -(a[j] - o[0]) * q + (a[j + 2] - o[2]) * p, h = a[j + 1] - o[1], w = u * c - h * s; a[j] = o[0] + w * p - v * q; a[j + 2] = o[2] + w * q + v * p; a[j + 1] = o[1] + h * c + u * s + lift; }
}
/** Tires in a heap along a line, thrown there one by one: rows beside each other, layers on top of each other, fewer in each. A car shoves them. */
export function heap(X, line, rows, layers) {
  const { main, rec } = X, step = 6.4;
  for (const [a, b] of sides(line)) {
    const [turn, l, x, z] = run(a, b), c = Math.cos(turn), s = Math.sin(turn), wide = rows * step / 2;
    rec.b.push([x, z, l / 2, wide, turn]); looseWall(X, 'tyrewall', Math.max(1, Math.round(l / 20)), 0, wide * 2, layers * 2.1);
    for (let u = step / 2; u < l; u += step) for (let r = 0; r < rows; r++) for (let h = 0; h < layers; h++) {
      const px = a[0] + c * u, pz = a[1] - s * u, luck = hash(px + r * 7, pz + h * 13, 3); if (luck < h * 0.32 + (r === 0 || r === rows - 1 ? 0.12 : 0)) continue;
      const v = (r - (rows - 1) / 2) * step + (hash(px, pz + r, h) - 0.5) * 3, q = u + (hash(px, pz + r, h + 5) - 0.5) * 3; tire(main, a[0] + c * q + s * v, h * 2 + (luck > 0.9 ? 0.6 : 0), a[1] - s * q + c * v, luck > 0.62 ? 0.12 + (luck - 0.62) * 1.5 : 0, luck * 40, 1, true);
    }
  }
}
/** A stack of tires, or one alone, that a car knocks away. */
export function stack(X, x, z, many = 1, more = 0) {
  const s = capBeg(X); for (let k = 0; k < many; k++) tire(X.main, x + (k % 2 ? 0.5 : 0), k * 2.03, z + (k % 3 ? 0.4 : 0)); for (let k = 0; k < more; k++) tire(X.main, x + 6.6 * Math.cos(k * 2.2), 0, z + 6.6 * Math.sin(k * 2.2));
  capEnd(X, s, x, z, many > 1 || more ? 'tyres' : 'tire');
}

/** A pole on the ground at (x, z), high metres tall. heads: lamps on its cross arm. ring: tires around its foot, how many units away. */
export function pole(X, x, z, high, { heads = 0, turn = 0, foot, thick = 0.2, colour = [0.66, 0.66, 0.64], arms = 0, bright = 1 } = {}) {
  const s = capBeg(X), F = frame(X.main, x, z, 0, 0), m = heads ? METAL : PLAIN;
  X.main.lathe([[thick * M / 2, -3], [thick * M * 0.36, high * M]], 7, colour, m, x, 0, z); X.main.lathe([[thick * M * 0.36, 0], [0, 0.4]], 7, colour, m, x, high * M, z);
  if (foot) F.block(-foot, foot, -foot, foot, 0, 0.42, CEMENT, CONCRETE);
  for (let k = 0; k < arms; k++) { const h = high - 0.35 - k * 0.6; F.block(-0.75, 0.75, -0.04, 0.04, h, h + 0.08, tint(ZINC, 0.8), METAL); for (const u of [-0.62, -0.25, 0.25, 0.62]) X.main.lathe([[0.5, 0], [0.5, 1.6], [0.2, 2]], 5, [0.8, 0.8, 0.78], PLAIN, x + u * M, h * M + 0.8, z); }
  if (heads) { const half = (heads - 1) * 0.32; F.block(-half - 0.15, half + 0.15, -0.035, 0.035, high - 0.12, high - 0.05, ZINC, METAL); for (let k = 0; k < heads; k++) { const u = -half + k * 0.64; X.main.lathe([[0.27 * M, 0], [0.2 * M, 0.24 * M], [0.08 * M, 0.36 * M]], 8, [0.72, 0.73, 0.74], METAL, x + u * M, (high - 0.38) * M, z + 0.12 * M); X.main.lathe([[0.001, 0], [0.24 * M, 0.02]], 8, [1, 0.97, 0.86], LAMP, x + u * M, (high - 0.37) * M, z + 0.12 * M); } }
  // turned after it is built, so that equal poles share one shape
  capEnd(X, s, x, z, heads ? 'flood' : high > 7.5 ? 'pole' : 'post');
  const o = X.cap.at(-1); if (heads && o) { const c = Math.cos(turn), q = Math.sin(turn), half = (heads - 1) * 0.32 * M; o.yaw = turn; o.head = (high - 0.4) * M; o.power = bright * 0.6; o.pool = [Math.min(330, 150 + high * 14), bright]; o.glare = [-half, half].map(u => [u * c, (high - 0.4) * M, -u * q]); }
}

/** Wheels, windows and body of a van or a kei truck: L x W x H in metres. */
export function van(mesh, x, z, y, turn, { L, W, H, colour, nose = 0.75, dark = false }) {
  const F = frame(mesh, x, z, y, turn), a = L / 2, b = W / 2, belt = H * 0.52, top = b - 0.1, back = -a + 0.03, front = a - nose, glass = [0.07, 0.085, 0.095], low = dark ? [0.2, 0.2, 0.21] : colour;
  F.block(-a, a, -b, b, 0.24, 0.52, tint(low, 0.9)); F.face([[-a, -b, 0.52], [-a, b, 0.52], [-a, b, belt], [-a, -b, belt]], colour, PLAIN, [-1, 0, 0]); F.face([[a, -b, 0.52], [a, b, 0.52], [a - 0.08, b - 0.04, belt], [a - 0.08, -b + 0.04, belt]], colour, PLAIN, [0.98, 0, 0.17]);
  F.face([[a - 0.08, -b + 0.04, belt], [a - 0.08, b - 0.04, belt], [front + 0.05, top, H - 0.04], [front + 0.05, -top, H - 0.04]], glass, METAL, [0.75, 0, 0.66]);
  F.face([[back, -top, H], [front, -top, H], [front, top, H], [back, top, H]], tint(colour, 1.05), PLAIN, [0, 0, 1]); F.face([[front, -top, H], [front + 0.07, -top, H - 0.05], [front + 0.07, top, H - 0.05], [front, top, H]], colour, PLAIN, [0.6, 0, 0.8]);
  F.face([[-a, -b, belt], [-a, b, belt], [back, top, H], [back, -top, H]], colour, PLAIN, [-1, 0, 0.05]); F.face([[-a - 0.01, -b + 0.16, belt + 0.06], [-a - 0.01, b - 0.16, belt + 0.06], [back - 0.02, top - 0.1, H - 0.18], [back - 0.02, -top + 0.1, H - 0.18]], glass, METAL, [-1, 0, 0.05]);
  for (const s of [-1, 1]) {
    F.face([[-a, s * b, 0.52], [a, s * b, 0.52], [a - 0.08, s * b, belt], [-a, s * b, belt]], colour, PLAIN, [0, s, 0]); F.face([[-a, s * b, belt], [a - 0.08, s * b, belt], [front, s * top, H], [back, s * top, H]], colour, PLAIN, [0, s, 0.12]);
    const at = (u, h) => [u, s * (b - (h - belt) / (H - belt) * 0.1 + 0.008), h], h0 = belt + 0.05, h1 = H - 0.16; for (const [u0, u1, w1] of [[-a + 0.18, -a * 0.36, -a * 0.36], [-a * 0.32, a * 0.3, a * 0.3], [a * 0.34, a - 0.3, front - 0.02]]) F.face([at(u0, h0), at(u1, h0), at(w1, h1), at(u0 + 0.04, h1)], glass, METAL, [0, s, 0.12]);
    for (const u of [-a * 0.58, a * 0.6]) { const p = F.P(u, s * (b - 0.04), 0.29), r = 0.29 * M, from = mesh.a.length; mesh.lathe([[0, -0.9], [r, -0.9], [r, 0.9], [r * 0.62, 0.9], [r * 0.58, 0.55], [0, 0.55]], 10, RUBBER, PLAIN); const n = (from + 0); for (let i = n; i < mesh.a.length; i += 12) { const A = mesh.a, rim = Math.hypot(A[i], A[i + 2]) < r * 0.66 && A[i + 1] > 0; if (rim) { A[i + 6] = 0.45; A[i + 7] = 0.46; A[i + 8] = 0.47; } for (const j of [i, i + 3]) { const lx = A[j], ly = A[j + 1], lz = A[j + 2], v = s * ly, q = F.N(lx, v, lz); A[j] = q[0] + (j === i ? p[0] : 0); A[j + 1] = q[1] + (j === i ? p[1] : 0); A[j + 2] = q[2] + (j === i ? p[2] : 0); } } }
    F.block(a - 0.03, a + 0.01, s * (b - 0.36), s * (b - 0.08), 0.6, 0.76, [0.8, 0.82, 0.82], METAL); F.block(-a - 0.015, -a + 0.01, s * (b - 0.16), s * (b - 0.04), 0.62, belt, [0.42, 0.03, 0.03]);
  }
  F.block(a - 0.02, a + 0.03, -b + 0.4, b - 0.4, 0.58, 0.76, [0.09, 0.09, 0.1]); F.block(a, a + 0.02, -0.17, 0.17, 0.36, 0.52, WHITE);
}
const COVER = [[-2.36, 0.1, 0.62], [-2.24, 0.66, 0.7], [-2.02, 0.96, 0.82], [-1.36, 1.0, 0.86], [-0.76, 1.29, 0.74], [0.34, 1.31, 0.74], [1.02, 0.97, 0.86], [1.88, 0.82, 0.84], [2.24, 0.56, 0.68], [2.36, 0.1, 0.6]]; // where, how high and how wide a coupe holds its cover up
/** A car under a cover of cloth, tied down at its foot. */
export function covered(mesh, x, z, y, turn, colour, k = 1) {
  const F = frame(mesh, x, z, y, turn), ring = ([u, h, w], i) => { const j = (hash(x + i, z, 7) - 0.5) * 0.06; return [[-w - 0.1, 0.1], [-w - 0.02 + j, h * 0.55], [-w * 0.8, h * 0.95], [0, h], [w * 0.8, h * 0.95], [w + 0.02 + j, h * 0.55], [w + 0.1, 0.1]].map(([v, t]) => [u * k, v, t]); }, rows = COVER.map(ring);
  // the cloth hangs in soft folds: each point has the direction of the faces around it
  const at = rows.map(row => row.map(p => F.P(...p))), minus = (q, r) => q.map((v, k) => v - r[k]), last = rows.length - 1;
  const way = (i, j) => { const [a, b, c] = minus(at[Math.min(last, i + 1)][j], at[Math.max(0, i - 1)][j]), [d, e, f] = minus(at[i][Math.min(6, j + 1)], at[i][Math.max(0, j - 1)]), n = [b * f - c * e, c * d - a * f, a * e - b * d], l = (Math.hypot(...n) || 1) * (n[1] < 0 && j > 0 && j < 6 ? -1 : 1); return n.map(v => v / l); };
  const out = rows.map((row, i) => row.map((_, j) => way(i, j))), col = (i, j) => tint(colour, (j % 6 ? 0.94 : 0.72) + 0.1 * hash(x + i, z + j, 3));
  for (let i = 1; i <= last; i++) for (let j = 1; j < 7; j++) for (const [k, l] of [[i - 1, j - 1], [i, j - 1], [i, j], [i - 1, j - 1], [i, j], [i - 1, j]]) mesh.v(at[k][l], out[k][l], col(k, l), PLAIN);
  for (const [row, n] of [[rows[0], -1], [rows.at(-1), 1]]) for (let j = 1; j < 6; j++) F.face([row[0], row[j], row[j + 1], row[j + 1]], tint(colour, 0.8), PLAIN, [n, 0, 0.2]);
}

/** White corrugated sheets on posts, 1.8 m wide each, bent and leaning a little; each comes down by itself. */
export function sheets(X, line, high, { step = 1.8, colour = [0.8, 0.81, 0.8], gaps = 0, tags = 0 } = {}) {
  const { main, rec } = X, way = along(line, step * M);
  for (let i = 1; i < way.length; i++) {
    const [turn, l, x, z] = run(way[i - 1], way[i]), luck = hash(x, z, 5); if (l < 4 || luck < gaps) continue;
    const h = high * (0.94 + 0.1 * hash(x, z, 6)), c = Math.cos(turn), s = Math.sin(turn), lean = (hash(x, z, 8) - 0.5) * 0.9, col = tint(colour, 0.86 + 0.18 * hash(x, z, 2)), p = (u, v, y) => [x + c * u + s * v, y, z - s * u + c * v];
    loose(X, 'fence', turn, () => {
      rec.off++;
      main.quad(p(-l / 2, 0, -2), p(l / 2, 0, -2), p(l / 2, lean, h * M), p(-l / 2, lean, h * M), col, SHEET, [s, 0, c]);
      main.box(...p(-l / 2, -0.7, h * M / 2 - 1), 0.7, h * M + 2, 0.7, ZINC, METAL, turn);
      if (luck > 1 - tags) { const w = l * (0.3 + 0.4 * hash(x, z, 11)), col2 = [[0.55, 0.06, 0.06], [0.06, 0.07, 0.09], [0.08, 0.2, 0.45]][Math.floor(hash(x, z, 12) * 2.99)]; for (const v of [0.3, -0.3]) main.quad(p(-w / 2, v, h * 3.5), p(w / 2, v, h * 3.5), p(w / 2 - 1, v + lean, h * 7), p(-w / 2 + 1, v + lean, h * 7), col2, PLAIN, [s * Math.sign(v), 0, c * Math.sign(v)]); }
      rec.off--; rec.b.push([x, z, l / 2, 1.6, turn]);
    });
  }
}
/** Posts with wires, or with tubes, between them. h: heights of the wires in metres. */
export function wires(X, line, step, high, hs, { colour = [0.5, 0.46, 0.4], thick = 0.09, wire = 0.02, kind = 'railfence', solid = true } = {}) {
  const { main, rec } = X, way = along(line, step * M);
  for (let i = 1; i < way.length; i++) { const [turn, l, x, z] = run(way[i - 1], way[i]); loose(X, kind, turn, () => { rec.off++; main.box(way[i - 1][0], high * M / 2 - 1, way[i - 1][1], thick * M, high * M + 2, thick * M, tint(colour, 0.8 + 0.4 * hash(x, z, 1)), PLAIN, turn); for (const h of hs) if (wire > 0.03) main.box(x, h * M, z, l, wire * M, wire * M, colour, METAL, turn); else main.quad([way[i - 1][0], (h - wire) * M, way[i - 1][1]], [way[i][0], (h - wire) * M, way[i][1]], [way[i][0], (h + wire) * M, way[i][1]], [way[i - 1][0], (h + wire) * M, way[i - 1][1]], ZINC, METAL, [Math.sin(turn), 0, Math.cos(turn)]); rec.off--; if (solid) rec.b.push([x, z, l / 2, 1.6, turn]); }); }
}
