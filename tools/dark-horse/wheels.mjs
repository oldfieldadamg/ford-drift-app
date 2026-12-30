// The carbon wheels of the Dark Horse SC's Track Pack, 20 by 11.5 inches: five spokes that fork into ten arms, a deep middle, ceramic discs and green calipers. Drawn after Ford's photo of one (docs/dark-horse.md).
import { curve, dense, joined, sheetMaker } from './panels.mjs';

const PLAIN = 0, METAL = 10, CARBON = { mat: PLAIN, col: [50, 51, 54] }, INSIDE = { mat: PLAIN, col: [13, 13, 14] }, DISC = { mat: PLAIN, col: [150, 150, 153] }, DOT = { mat: PLAIN, col: [40, 40, 42] }, HAT = { mat: PLAIN, col: [18, 18, 19] }, NUT = { mat: METAL, col: [168, 168, 172] }, CALIPER = [44, 158, 126];
const FACE = curve([[0, 0.36], [0.2, 0.36], [0.27, 0.42], [0.36, 0.78], [0.45, 0.94], [0.62, 1.05], [0.94, 1.22], [1, 1.24]]), TURN = Math.PI / 180; // how far out the front of the wheel is, by the share of the rim's radius
const NARROW = [[0.93, -13.7], [0.93, -7], [0.94, 0], [0.93, 7], [0.93, 13.7], [0.71, 11.5], [0.62, 4], [0.62, -4], [0.71, -11.5]], WIDE = [[0.93, -13.7], [0.93, -7], [0.94, 0], [0.93, 7], [0.93, 13.7], [0.67, 19.5], [0.52, 14], [0.455, 5], [0.455, -5], [0.52, -14], [0.67, -19.5]];

/** part: a wheel of the Dark Horse with its tyre. rim: how far the rim reaches. half: half the tyre's width. side: 1 right, -1 left. disc: radius of the brake disc, game units (9.25 cm each). */
export function carbonWheel(part, { rim, half, side, disc }) {
  const S = sheetMaker(), { pos, idx, sc, c } = part, out = half - 1.38, towards = [0, 0, side], at = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), side * (z + out)];
  const face = (x, y) => [x, y, side * (FACE(Math.hypot(x, y) / rim) + out)], circle = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * Math.PI * 2), r * Math.sin(i / n * Math.PI * 2)]);
  const holes = []; for (let k = 0; k < 5; k++) for (const [shape, turn] of [[NARROW, 0], [WIDE, 36]]) holes.push(dense(shape.map(([r, a]) => { const b = (a + turn + k * 72 + 90) * TURN; return [r * rim * Math.cos(b), r * rim * Math.sin(b)]; }), 0.6));
  S.sheet(circle(rim * 0.985, 60), holes, face, CARBON, { step: 0.45, towards });
  for (const h of holes) S.band(h.map(([x, y]) => face(x, y)), h.map(([x, y]) => { const p = face(x * 0.995, y * 0.995); return [p[0], p[1], p[2] - side * (Math.hypot(x, y) > rim * 0.9 ? 0.2 : 0.42)]; }), CARBON);
  const ring = (r, z, n = 60) => Array.from({ length: n }, (_, i) => at(r, i / n * Math.PI * 2, z));
  S.band(ring(rim * 0.985, 1.24), ring(rim, 1.3), CARBON, { soft: true }); S.band(ring(rim, 1.3), ring(rim, 1.1), CARBON, { soft: true });
  S.band(ring(rim * 0.95, 1.05, 40), ring(rim * 0.93, -1.2 - out, 40), INSIDE, { soft: true });
  // The disc: ceramic, with holes, around a black hat.
  const flat = (r0, r1, z, look, n = 40) => S.band(ring(r0, z, n), ring(r1, z, n), look); flat(disc, disc * 0.6, -0.12 - out, DISC); flat(disc * 0.6, 0.5, -0.05 - out, HAT, 24); S.band(ring(disc, -0.12 - out, 40), ring(disc, -0.48 - out, 40), DISC, { soft: true });
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, r = disc * (0.68 + 0.26 * (k % 4) / 3), d = 0.035; S.quad(...[[-d, -d], [d, -d], [d, d], [-d, d]].map(([u, v]) => at(r + u, a + v / r, -0.105 - out)), DOT); }
  const cap = circle(0.36, 20); S.sheet(cap, [], (x, y) => [x, y, side * (0.52 + out)], HAT, { step: 2, towards }); S.band(cap.map(([x, y]) => [x, y, side * (0.52 + out)]), cap.map(([x, y]) => [x * 1.06, y * 1.06, side * (0.36 + out)]), HAT, { soft: true });
  for (let k = 0; k < 5; k++) { const a = (k * 72 + 126) * TURN, six = (r, z) => Array.from({ length: 6 }, (_, i) => { const b = i * 60 * TURN; return [0.618 * Math.cos(a) + r * Math.cos(b), 0.618 * Math.sin(a) + r * Math.sin(b), side * (z + out)]; }); S.band(six(0.125, 0.36), six(0.125, 0.6), NUT); S.band(six(0.125, 0.6), six(0.07, 0.68), NUT); const t = six(0.07, 0.68); for (let i = 1; i < 5; i++) S.add(t[0], t[i], t[i + 1], NUT); }
  const far = i => Math.hypot(pos[i * 3] * sc + c[0], pos[i * 3 + 1] * sc + c[1]);
  return joined(part, S.tris, { keep: k => Math.max(far(idx[k]), far(idx[k + 1]), far(idx[k + 2])) > rim + 0.012 * rim / 0.77 });
}

/** The brake caliper in the green of the Track Pack: a block over the disc's edge, behind the front axle and ahead of the rear one. */
export function greenCaliper(part, { half, side, disc, front }) {
  const S = sheetMaker(), out = half - 1.38, middle = front ? 180 : 0, wide = front ? 37 : 31, rows = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 7 - 1, end = Math.max(0, Math.abs(t) - 0.8) / 0.2, a = (middle + t * wide) * TURN, r1 = disc * (1.06 - 0.07 * end), r0 = disc * (0.63 + 0.1 * end), z1 = 0.3 - 0.22 * end;
    rows.push([[r0, -0.75], [r0, z1 - 0.1], [r0 + 0.14, z1], [r1 - 0.2, z1], [r1, z1 - 0.16], [r1, -0.75]].map(([r, z]) => [r * Math.cos(a), r * Math.sin(a), side * (z + out)]));
  }
  S.loft(rows, { mat: PLAIN, col: CALIPER });
  for (const t of [-0.45, 0, 0.45]) { const a = (middle + t * wide) * TURN, r = disc * 0.86, dot = (d, z) => Array.from({ length: 12 }, (_, i) => [r * Math.cos(a) + d * Math.cos(i * 30 * TURN), r * Math.sin(a) + d * Math.sin(i * 30 * TURN), side * (z + out)]); S.band(dot(0.24, 0.3), dot(0.2, 0.36), { mat: PLAIN, col: CALIPER }); S.sheet(dot(0.2, 0.36).map(([x, y]) => [x, y]), [], (x, y) => [x, y, side * (0.36 + out)], { mat: PLAIN, col: CALIPER }, { step: 1, towards: [0, 0, side] }); }
  // Every face looks away from the middle of the block beside it.
  const tris = S.tris.map(t => {
    const m = [0, 1, 2].map(j => (t.p[0][j] + t.p[1][j] + t.p[2][j]) / 3), r = Math.hypot(m[0], m[1]), k = disc * 0.85 / r, away = [m[0] * (1 - k), m[1] * (1 - k), m[2] - side * (out - 0.2)], n = t.n[0].map((_, j) => t.n[0][j] + t.n[1][j] + t.n[2][j]);
    return away.reduce((sum, v, j) => sum + v * n[j], 0) < 0 ? { ...t, p: [t.p[0], t.p[2], t.p[1]], n: [t.n[0], t.n[2], t.n[1]].map(v => v.map(x => -x)) } : t;
  });
  return joined(part, tris, { keep: () => false });
}
