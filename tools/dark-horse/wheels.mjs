// The carbon wheels of the Dark Horse SC's Track Pack, 20 by 11.5 inches: five spokes that fork into ten arms, a deep middle, ceramic discs and green calipers. Drawn after Ford's photo of one (docs/dark-horse.md).
import { curve, dense, joined, sheetMaker } from './panels.mjs';

const PLAIN = 0, METAL = 10, GLOSS = 12, WEAVE = 16, CARBON = { mat: WEAVE, col: [68, 70, 75] }, DEEP = { mat: WEAVE, col: [40, 41, 44] }, INSIDE = { mat: PLAIN, col: [17, 17, 18] }, DISC = { mat: METAL, col: [112, 112, 116] }, DOT = { mat: PLAIN, col: [40, 40, 42] }, HAT = { mat: GLOSS, col: [12, 12, 13] }, MARK = { mat: PLAIN, col: [14, 26, 24] }, NUT = { mat: METAL, col: [168, 168, 172] }, CALIPER = [44, 158, 126];
const FACE = curve([[0, 0.2], [0.265, 0.2], [0.285, 0.28], [0.315, 0.62], [0.345, 0.84], [0.39, 0.97], [0.5, 1.04], [0.94, 1.22], [1, 1.24]]), TURN = Math.PI / 180; // how far out the front of the wheel is, by the share of the rim's radius
// The openings, [share of the rim's radius, degrees from their middle], measured in Ford's close-up after turning it into a view from straight ahead.
const both = half => [...half, ...half.slice(1, -1).reverse().map(([r, a]) => [r, -a])], NARROW = both([[0.622, 0], [0.628, -7.6], [0.65, -9.8], [0.7, -11.1], [0.94, -16.2], [0.95, -15], [0.953, -8], [0.955, 0]]), WIDE = both([[0.372, 0], [0.377, -11], [0.39, -17.5], [0.42, -22], [0.47, -24.8], [0.53, -26.1], [0.59, -26.2], [0.66, -24.6], [0.94, -16.4], [0.95, -15], [0.953, -8], [0.955, 0]]);

/** part: a wheel of the Dark Horse with its tyre. rim: how far the rim reaches. half: half the tyre's width. side: 1 right, -1 left. disc: radius of the brake disc, game units (9.25 cm each). */
export function carbonWheel(part, { rim, half, side, disc }) {
  const S = sheetMaker(), { pos, idx, sc, c } = part, out = half - 1.38, towards = [0, 0, side], at = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), side * (z + out)];
  const face = (x, y) => [x, y, side * (FACE(Math.hypot(x, y) / rim) + out)], circle = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * Math.PI * 2), r * Math.sin(i / n * Math.PI * 2)]);
  const holes = []; for (let k = 0; k < 5; k++) for (const [shape, turn] of [[NARROW, 0], [WIDE, 36]]) holes.push(dense(shape.map(([r, a]) => { const b = (a + turn + k * 72 + 90) * TURN; return [r * rim * Math.cos(b), r * rim * Math.sin(b)]; }), 0.6));
  const bowl = [0.268, 0.28, 0.293, 0.305, 0.318, 0.33, 0.345, 0.362].map(r => circle(r * rim, 40).map(([x, y]) => face(x, y))); S.loft(bowl, CARBON, { caps: false });
  S.sheet(circle(rim * 0.985, 60), [...holes, circle(rim * 0.362, 40)], face, CARBON, { step: 0.42, towards });
  // Along every opening the arms fall away in a bevel, then steeply; so they are wider behind than in front.
  for (const h of holes) {
    const m = h.reduce((v, p) => [v[0] + p[0] / h.length, v[1] + p[1] / h.length], [0, 0]), row = (k, d) => h.map(([x, y]) => { const r = Math.hypot(x, y), rimward = r > rim * 0.9 ? 0.4 : 1, q = [x + (m[0] - x) * k * rimward, y + (m[1] - y) * k * rimward], p = face(...q); return [p[0], p[1], p[2] - side * d * (r > rim * 0.9 ? 0.6 : 1)]; });
    S.band(h.map(([x, y]) => face(x, y)), row(0.055, 0.07), CARBON, { soft: true }); S.band(row(0.055, 0.07), row(0.13, 0.62), DEEP, { soft: true });
  }
  const ring = (r, z, n = 60) => Array.from({ length: n }, (_, i) => at(r, i / n * Math.PI * 2, z));
  S.band(ring(rim * 0.985, 1.24), ring(rim, 1.3), CARBON, { soft: true }); S.band(ring(rim, 1.3), ring(rim, 1.1), CARBON, { soft: true });
  S.band(ring(rim * 0.95, 1.05, 40), ring(rim * 0.93, -1.2 - out, 40), INSIDE, { soft: true });
  // The disc: ceramic, with holes, around a black hat.
  const flat = (r0, r1, z, look, n = 40) => S.band(ring(r0, z, n), ring(r1, z, n), look); flat(disc, disc * 0.6, -0.12 - out, DISC); flat(disc * 0.6, 0.5, -0.05 - out, HAT, 24); S.band(ring(disc, -0.12 - out, 40), ring(disc, -0.48 - out, 40), DISC, { soft: true });
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, r = disc * (0.68 + 0.26 * (k % 4) / 3), d = 0.035; S.quad(...[[-d, -d], [d, -d], [d, d], [-d, d]].map(([u, v]) => at(r + u, a + v / r, -0.105 - out)), DOT); }
  // The middle: a black plate with a raised cap, five chromed nuts on black feet, and the valve.
  const disk = (r, z, look, n = 24) => S.sheet(circle(r, n), [], (x, y) => [x, y, side * (z + out)], look, { step: 2, towards }), wall = (r0, z0, r1, z1, look, n = 24) => S.band(ring(r0, z0, n), ring(r1, z1, n), look, { soft: true });
  wall(rim * 0.278, 0.2, rim * 0.272, 0.27, HAT, 30); wall(rim * 0.272, 0.27, 0.4, 0.27, HAT, 30); wall(0.4, 0.27, 0.385, 0.4, HAT); wall(0.385, 0.4, 0.35, 0.42, HAT); wall(0.35, 0.42, 0.33, 0.38, HAT); disk(0.33, 0.38, HAT);
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 + 126) * TURN, at5 = (r, z, n, turn = 0) => Array.from({ length: n }, (_, i) => { const b = (i * 360 / n + turn) * TURN; return [0.618 * Math.cos(a) + r * Math.cos(b), 0.618 * Math.sin(a) + r * Math.sin(b), side * (z + out)]; });
    S.band(at5(0.165, 0.27, 12), at5(0.15, 0.36, 12), HAT, { soft: true }); S.band(at5(0.15, 0.36, 12), at5(0.12, 0.36, 12), HAT); S.band(at5(0.125, 0.34, 6), at5(0.125, 0.56, 6), NUT); S.band(at5(0.125, 0.56, 6), at5(0.095, 0.63, 6), NUT); S.band(at5(0.095, 0.63, 6), at5(0.01, 0.65, 6), NUT);
  }
  { const a = 126 * TURN, stem = (r, z) => Array.from({ length: 6 }, (_, i) => { const b = i * 60 * TURN, q = rim * 0.86; return [q * Math.cos(a) + r * Math.cos(b), q * Math.sin(a) + r * Math.sin(b), side * (z + out)]; }); S.band(stem(0.06, 0.2), stem(0.05, 0.75), NUT); S.band(stem(0.05, 0.75), stem(0.005, 0.76), NUT); }
  const far = i => Math.hypot(pos[i * 3] * sc + c[0], pos[i * 3 + 1] * sc + c[1]);
  return joined(part, S.tris, { keep: k => Math.max(far(idx[k]), far(idx[k + 1]), far(idx[k + 2])) > rim + 0.012 * rim / 0.77 });
}

/** The brake caliper in the green of the Track Pack: a block over the disc's edge, behind the front axle and ahead of the rear one. */
export function greenCaliper(part, { half, side, disc, front }) {
  const S = sheetMaker(), out = half - 1.38, middle = front ? 180 : 0, wide = front ? 46 : 38, rows = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 7 - 1, end = Math.max(0, Math.abs(t) - 0.8) / 0.2, a = (middle + t * wide) * TURN, r1 = disc * (1.07 - 0.07 * end), r0 = disc * (0.56 + 0.12 * end), z1 = 0.3 - 0.22 * end;
    rows.push([[r0, -0.75], [r0, z1 - 0.1], [r0 + 0.14, z1], [r1 - 0.2, z1], [r1, z1 - 0.16], [r1, -0.75]].map(([r, z]) => [r * Math.cos(a), r * Math.sin(a), side * (z + out)]));
  }
  S.loft(rows, { mat: GLOSS, col: CALIPER });
  // The car's name along it, in strokes.
  const NAME = { M: [[0, 0], [0, 1], [0.5, 0.35], [1, 1], [1, 0]], U: [[0, 1], [0, 0.15], [0.15, 0], [0.85, 0], [1, 0.15], [1, 1]], S: [[1, 0.9], [0.1, 1], [0, 0.6], [1, 0.45], [0.9, 0], [0, 0.08]], T: [[0, 1], [1, 1], [0.5, 1], [0.5, 0]], A: [[0, 0], [0.5, 1], [1, 0]], N: [[0, 0], [0, 1], [1, 0], [1, 1]], G: [[1, 0.85], [0.15, 1], [0, 0.5], [0.15, 0], [1, 0.1], [1, 0.5], [0.6, 0.5]] }, text = [...'MUSTANG'], letters = [];
  text.forEach((letter, n) => { const way = NAME[letter].map(([u, v]) => [(n + 0.1 + u * 0.72) / text.length * 2 - 1, v]), lay = ([t, v]) => { const a = (middle + side * (front ? 1 : -1) * -t * wide * 0.72) * TURN, r = disc * (0.79 + (v - 0.5) * 0.15 * (front ? 1 : -1)); return [r * Math.cos(a), r * Math.sin(a)]; };
    for (let i = 1; i < way.length; i++) { const [p, q] = [lay(way[i - 1]), lay(way[i])], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = [-(q[1] - p[1]) / l * 0.024, (q[0] - p[0]) / l * 0.024]; letters.push([[p, 1], [q, 1], [q, -1], [p, -1]].map(([o, k]) => [o[0] + w[0] * k, o[1] + w[1] * k, side * (0.315 + out)])); } });
  for (const q of letters) S.quad(...q, MARK);
  // Every face looks away from the middle of the block beside it.
  const tris = S.tris.map(t => {
    const m = [0, 1, 2].map(j => (t.p[0][j] + t.p[1][j] + t.p[2][j]) / 3), r = Math.hypot(m[0], m[1]), k = disc * 0.85 / r, away = [m[0] * (1 - k), m[1] * (1 - k), m[2] - side * (out - 0.2)], n = t.n[0].map((_, j) => t.n[0][j] + t.n[1][j] + t.n[2][j]);
    return away.reduce((sum, v, j) => sum + v * n[j], 0) < 0 ? { ...t, p: [t.p[0], t.p[2], t.p[1]], n: [t.n[0], t.n[2], t.n[1]].map(v => v.map(x => -x)) } : t;
  });
  return joined(part, tris, { keep: () => false });
}
