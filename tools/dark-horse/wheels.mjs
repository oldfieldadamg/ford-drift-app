// The carbon wheels of the Dark Horse SC's Track Pack, 20 by 11.5 inches: five spokes that fork into ten arms, a deep middle, ceramic discs and green calipers. Measured in Ford's photos (docs/dark-horse.md).
import { curve, dense, joined, sheetMaker } from './panels.mjs';

const PLAIN = 0, METAL = 10, GLOSS = 12, WEAVE = 16, CARBON = { mat: WEAVE, col: [68, 70, 75] }, WELL = { mat: WEAVE, col: [84, 86, 92] }, DEEP = { mat: WEAVE, col: [40, 41, 44] }, INSIDE = { mat: PLAIN, col: [17, 17, 18] }, DISC = { mat: METAL, col: [232, 233, 238] }, DOT = { mat: PLAIN, col: [40, 40, 42] }, HAT = { mat: GLOSS, col: [12, 12, 13] }, MARK = { mat: PLAIN, col: [14, 26, 24] }, NUT = { mat: METAL, col: [168, 168, 172] }, CALIPER = [62, 174, 140];
const FACE = curve([[0, 0.2], [0.265, 0.2], [0.285, 0.28], [0.315, 0.62], [0.345, 0.84], [0.39, 0.97], [0.5, 1.04], [0.94, 1.22], [1, 1.24]]), TURN = Math.PI / 180; // how far out the front of the wheel is, by the share of the rim's radius
// The openings, [share of the rim's radius, degrees from their middle], measured on both wheels in Ford's photo straight from the side (photo 9 of the Track Pack, unrolled around the hub) and checked against its close-ups 18 and 21.
// They are the edges of the flat front; the chamfer lies inside them. On the rim side they follow the circle of the lip.
const LIP = 0.972, round = a => Array.from({ length: 8 }, (_, i) => [LIP, -a * (1 - i / 7)]), both = half => [...half, ...half.slice(1, -1).reverse().map(([r, a]) => [r, -a])];
const NARROW = both([[0.604, 0], [0.604, -5.6], [0.611, -7.6], [0.628, -9.1], [0.7, -11.3], [0.8, -13.5], [0.9, -15.3], [0.955, -16.1], ...round(15.8)]), WIDE = both([[0.376, 0], [0.376, -6.5], [0.379, -12.5], [0.384, -15.6], [0.396, -17.9], [0.42, -19.8], [0.46, -21.6], [0.5, -22.7], [0.545, -23.1], [0.59, -22.6], [0.65, -21.3], [0.7, -20.3], [0.8, -18.5], [0.9, -17.1], [0.955, -16.5], ...round(16.2)]);
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };

/** part: a wheel of the Dark Horse with its tyre. rim: how far the rim reaches. half: half the tyre's width. side: 1 right, -1 left. disc: radius of the brake disc, game units (9.25 cm each). */
export function carbonWheel(part, { rim, half, side, disc }) {
  const S = sheetMaker(), { pos, idx, sc, c } = part, out = half - 1.38, towards = [0, 0, side], at = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), side * (z + out)];
  const face = (x, y) => [x, y, side * (FACE(Math.hypot(x, y) / rim) + out)], circle = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos(i / n * Math.PI * 2), r * Math.sin(i / n * Math.PI * 2)]);
  const holes = []; for (let k = 0; k < 5; k++) for (const [shape, turn] of [[NARROW, 0], [WIDE, 36]]) holes.push(dense(shape.map(([r, a]) => { const b = (a + turn + k * 72 + 90) * TURN; return [r * rim * Math.cos(b), r * rim * Math.sin(b)]; }), 0.6));
  const bowl = [0.268, 0.28, 0.293, 0.305, 0.318, 0.33, 0.345, 0.362].map(r => circle(r * rim, 56).map(([x, y]) => face(x, y))); S.loft(bowl, CARBON, { caps: false });
  S.sheet(circle(rim * 0.985, 80), [...holes, circle(rim * 0.362, 56)], face, CARBON, { step: 0.42, towards });
  // Along every opening: the edge of the flat front, a chamfer, then a deep wall. Between the spokes the chamfer is almost as wide as the front of an arm, so that an arm is twice as wide as its front; within a fork it is only a thin edge. It runs out towards the lip.
  holes.forEach((h, k) => {
    const n = h.length, m = h.reduce((v, p) => [v[0] + p[0] / n, v[1] + p[1] / n], [0, 0]), turn = Math.sign(h.reduce((t, p, i) => { const q = h[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0));
    const inward = h.map((p, i) => { const q = h[(i + 1) % n]; return unit([-(q[1] - p[1]) * turn, (q[0] - p[0]) * turn]); }), wide = k % 2 ? 0.045 * rim : 0.011 * rim;
    const row = (step, d) => h.map(([x, y], i) => { const a = inward[(i + n - 1) % n], b = inward[i], u = unit([a[0] + b[0], a[1] + b[1]]), r = Math.hypot(x, y) / rim, less = Math.min(1, Math.max(0, (LIP - 0.004 - r) / 0.075), 0.62 + 0.38 * Math.max(0, (r - 0.38) / 0.08)), w = step * less / Math.max(0.5, u[0] * a[0] + u[1] * a[1]), q = [x + u[0] * w, y + u[1] * w], p = face(x, y); return [q[0], q[1], p[2] - side * d * (d < 0.3 ? Math.max(0.3, less) : 1 - 0.5 * (r > 0.94))]; });
    const rows = [[0, 0], [0.012, 0.004], [wide - 0.008, wide * 1.05], [wide, wide * 1.05 + 0.02], [wide + 0.02, 0.5]].map(([w, d]) => row(w, d)), lean = [[[0, 1], [0.5, 0.86]], [[0.72, 0.69], [0.72, 0.69]], [[0.72, 0.69], [1, 0.1]], [[1, 0.1], [1, 0.05]]];
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) {
      const e = (i + 1) % n, own = inward[i], at2 = o => (o[0] * own[0] + o[1] * own[1] > 0.6 ? unit([own[0] + o[0], own[1] + o[1]]) : own), [u, v] = [at2(inward[(i + n - 1) % n]), at2(inward[e])], N = (w, [across, up]) => unit([w[0] * across, w[1] * across, side * up]), [f, g] = lean[j];
      S.quad(rows[j][i], rows[j][e], rows[j + 1][e], rows[j + 1][i], j === 1 && k % 2 ? WELL : CARBON, [N(u, f), N(v, f), N(v, g), N(u, g)]);
    }
  });
  const ring = (r, z, n = 60) => Array.from({ length: n }, (_, i) => at(r, i / n * Math.PI * 2, z));
  S.band(ring(rim * 0.985, 1.235, 80), ring(rim, 1.2, 80), CARBON, { soft: true }); S.band(ring(rim, 1.2, 80), ring(rim, 1.05, 80), CARBON, { soft: true });
  // The rim behind the arms, round all the way: a hollow band of carbon that sweeps inwards from the lip, a ridge, a second band, then the dark inside.
  const well = [[LIP, 1.215], [0.962, 1.08], [0.945, 0.9], [0.92, 0.74], [0.895, 0.66], [0.888, 0.6], [0.88, 0.36], [0.85, 0.14], [0.815, 0.04], [0.808, -0.05], [0.835, -1.2 - out]], slope = well.map((p, j) => { const N = q => unit([q[0][1] - q[1][1], (q[0][0] - q[1][0]) * rim]), a = j && N([well[j - 1], p]), b = j < well.length - 1 && N([p, well[j + 1]]); return [a || b, b || a]; }), smooth = (a, b) => (a[0] * b[0] + a[1] * b[1] > 0.75 ? unit([a[0] + b[0], a[1] + b[1]]) : null), W = 80;
  for (let j = 0; j < well.length - 1; j++) { const [p, q] = [well[j], well[j + 1]], P = ring(rim * p[0], p[1], W), Q = ring(rim * q[0], q[1], W), own = slope[j][1], [f, g] = [smooth(...slope[j]) || own, smooth(...slope[j + 1]) || own], N = (i, v) => { const b = i / W * Math.PI * 2; return unit([-Math.cos(b) * v[0], -Math.sin(b) * v[0], side * v[1]]); }; for (let i = 0; i < W; i++) S.quad(P[i], P[(i + 1) % W], Q[(i + 1) % W], Q[i], j > 7 ? INSIDE : j === 4 || j === 5 ? DEEP : WELL, [N(i, f), N(i + 1, f), N(i + 1, g), N(i, g)]); }
  // The disc: ceramic, with holes, around a black hat.
  const flat = (r0, r1, z, look, n = 40) => S.band(ring(r0, z, n), ring(r1, z, n), look); flat(disc, disc * 0.6, -0.12 - out, DISC); flat(disc * 0.6, 0.5, -0.05 - out, HAT, 48); S.band(ring(disc, -0.12 - out, 40), ring(disc, -0.48 - out, 40), DISC, { soft: true });
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, r = disc * (0.68 + 0.26 * (k % 4) / 3), d = 0.031; const dot = Array.from({ length: 6 }, (_, i) => at(r + d * Math.cos(i * Math.PI / 3), a + d * Math.sin(i * Math.PI / 3) / r, -0.105 - out)); S.quad(...dot.slice(0, 4), DOT); S.quad(dot[0], ...dot.slice(3), DOT); }
  // The middle: a black plate with a raised cap, five chromed nuts on black feet, one in line with each spoke, and the valve.
  const disk = (r, z, look, n = 40) => S.sheet(circle(r, n), [], (x, y) => [x, y, side * (z + out)], look, { step: 2, towards }), wall = (r0, z0, r1, z1, look, n = 40) => S.band(ring(r0, z0, n), ring(r1, z1, n), look, { soft: true });
  wall(rim * 0.278, 0.2, rim * 0.272, 0.27, HAT, 48); wall(rim * 0.272, 0.27, 0.4, 0.27, HAT, 48); wall(0.4, 0.27, 0.385, 0.4, HAT); wall(0.385, 0.4, 0.35, 0.42, HAT); wall(0.35, 0.42, 0.33, 0.38, HAT); disk(0.33, 0.38, HAT);
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 + 90) * TURN, at5 = (r, z, n, turn = 0) => Array.from({ length: n }, (_, i) => { const b = (i * 360 / n + turn) * TURN; return [0.618 * Math.cos(a) + r * Math.cos(b), 0.618 * Math.sin(a) + r * Math.sin(b), side * (z + out)]; });
    S.band(at5(0.165, 0.27, 12), at5(0.15, 0.36, 12), HAT, { soft: true }); S.band(at5(0.15, 0.36, 12), at5(0.12, 0.36, 12), HAT); S.band(at5(0.135, 0.34, 6), at5(0.135, 0.5, 6), NUT); S.band(at5(0.115, 0.5, 12), at5(0.108, 0.58, 12), NUT, { soft: true }); S.band(at5(0.108, 0.58, 12), at5(0.05, 0.645, 12), NUT, { soft: true }); S.band(at5(0.05, 0.645, 12), at5(0.005, 0.66, 12), NUT, { soft: true }); S.band(at5(0.135, 0.5, 6), at5(0.1, 0.505, 6), NUT);
  }
  { const a = 126 * TURN, stem = (r, z) => Array.from({ length: 6 }, (_, i) => { const b = i * 60 * TURN, q = rim * 0.86; return [q * Math.cos(a) + r * Math.cos(b), q * Math.sin(a) + r * Math.sin(b), side * (z + out)]; }); S.band(stem(0.06, 0.2), stem(0.05, 0.75), NUT); S.band(stem(0.05, 0.75), stem(0.005, 0.76), NUT); }
  const far = i => Math.hypot(pos[i * 3] * sc + c[0], pos[i * 3 + 1] * sc + c[1]);
  return joined(part, S.tris, { keep: k => Math.max(far(idx[k]), far(idx[k + 1]), far(idx[k + 2])) > rim + 0.012 * rim / 0.77 });
}

/** An outline with some of its corners rounded: [x, y] or [x, y, radius]. */
const rounded = points => points.flatMap(([x, y, r], i) => {
  if (!r) return [[x, y]];
  const n = points.length, a = points[(i + n - 1) % n], b = points[(i + 1) % n], u = unit([a[0] - x, a[1] - y]), v = unit([b[0] - x, b[1] - y]), p = [x + u[0] * r, y + u[1] * r], q = [x + v[0] * r, y + v[1] * r];
  return [0, 0.25, 0.5, 0.75, 1].map(t => [0, 1].map(j => p[j] * (1 - t) ** 2 + 2 * [x, y][j] * t * (1 - t) + q[j] * t ** 2));
});
// The name on the calipers: wide, upright, heavy letters, one high. Drawn by ourselves after the close-ups; [width, outline, holes].
const LETTERS = {
  M: [1.7, [[0, 0], [0, 1], [0.46, 1], [0.85, 0.5], [1.24, 1], [1.7, 1], [1.7, 0], [1.34, 0], [1.34, 0.56], [0.94, 0.05], [0.76, 0.05], [0.36, 0.56], [0.36, 0]]],
  U: [1.45, [[0, 1], [0.36, 1], [0.36, 0.25, 0.06], [1.09, 0.25, 0.06], [1.09, 1], [1.45, 1], [1.45, 0, 0.26], [0, 0, 0.26]]],
  S: [1.45, [[1.41, 1], [0, 1, 0.24], [0, 0.375, 0.22], [1.09, 0.375, 0.04], [1.09, 0.25, 0.04], [0.04, 0.25], [0.04, 0], [1.45, 0, 0.24], [1.45, 0.625, 0.22], [0.36, 0.625, 0.04], [0.36, 0.75, 0.04], [1.41, 0.75]]],
  T: [1.42, [[0, 1], [1.42, 1], [1.42, 0.74], [0.9, 0.74], [0.9, 0], [0.52, 0], [0.52, 0.74], [0, 0.74]]],
  A: [1.5, [[0, 0], [0.08, 1, 0.26], [1.42, 1, 0.26], [1.5, 0], [1.13, 0], [1.11, 0.26], [0.39, 0.26], [0.37, 0]], [[0.4, 0.5, 0.03], [0.42, 0.75, 0.06], [1.08, 0.75, 0.06], [1.1, 0.5, 0.03]]],
  N: [1.5, [[0, 0], [0, 1], [0.46, 1], [1.14, 0.42], [1.14, 1], [1.5, 1], [1.5, 0], [1.04, 0], [0.36, 0.58], [0.36, 0]]],
  G: [1.48, [[1.44, 1], [0, 1, 0.26], [0, 0, 0.26], [1.48, 0, 0.12], [1.48, 0.58], [0.76, 0.58], [0.76, 0.36], [1.12, 0.36], [1.12, 0.25], [0.36, 0.25, 0.06], [0.36, 0.75, 0.06], [1.44, 0.75]]],
};
// The caliper from the side, [along the disc's edge, outwards] in shares of the rim's radius: its raised face, straight towards the hub and round outside, and the lower half behind it that reaches over the disc.
const PLATE = [[0.56, 0.47, 0.045], [0.575, 0.585, 0.045], [0.44, 0.625, 0.04], [0.32, 0.66], [0.17, 0.692], [0, 0.703], [-0.17, 0.692], [-0.32, 0.66], [-0.44, 0.625, 0.04], [-0.575, 0.585, 0.045], [-0.56, 0.47, 0.045], [-0.42, 0.432, 0.05], [0.42, 0.432, 0.05]];

/** The brake caliper in the green of the Track Pack, behind the axle on all four wheels as on the real car, the rear one smaller and a little higher. */
export function greenCaliper(part, { half, side, disc, front, rim }) {
  const S = sheetMaker(), out = half - 1.38, middle = (front ? 180 : 154) * TURN, size = front ? 1 : 0.76, er = [Math.cos(middle), Math.sin(middle)], et = [-er[1] * -side, er[0] * -side]; // er: outwards. et: the way one reads the name, so that its letters stand upright towards the tyre on both sides of the car
  const v0 = front ? 0 : 0.147, at = (u, v, z) => { const [a, b] = [u * size * rim, (v * size + v0) * rim]; return [er[0] * b + et[0] * a, er[1] * b + et[1] * a, side * (z + out)]; }, towards = [0, 0, side], look = { mat: GLOSS, col: CALIPER };
  const plate = dense(rounded(PLATE), 0.06), n = plate.length, turn = Math.sign(plate.reduce((t, p, i) => { const q = plate[(i + 1) % n]; return t + p[0] * q[1] - q[0] * p[1]; }, 0));
  const inward = plate.map((p, i) => { const q = plate[(i + 1) % n], o = plate[(i + n - 1) % n], d = unit([q[0] - o[0], q[1] - o[1]]); return [-d[1] * turn, d[0] * turn]; });
  // From the raised face over a rounded edge down to the shoulder, and from that down to the disc.
  const row = (w, z) => plate.map(([u, v], i) => at(u + inward[i][0] * w, v + inward[i][1] * w, z)), rows = [[0.028, 0.46], [0.024, 0.455], [0.005, 0.37], [0, 0.35], [-0.004, 0.32], [-0.004, -0.7]].map(r => row(...r)), up = [1, 0.75, 0.6, 0.35, 0.05, 0];
  const N = (i, g) => { const [a, b] = inward[(i + n) % n].map(x => -x), h = Math.sqrt(1 - up[g] ** 2); return [(et[0] * a + er[0] * b) * h, (et[1] * a + er[1] * b) * h, side * up[g]]; };
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) S.quad(rows[j][i], rows[j][(i + 1) % n], rows[j + 1][(i + 1) % n], rows[j + 1][i], look, [N(i, j), N(i + 1, j), N(i + 1, j + 1), N(i, j + 1)]);
  S.sheet(plate.map(([u, v], i) => [u + inward[i][0] * 0.028, v + inward[i][1] * 0.028]), [], (u, v) => at(u, v, 0.46), look, { step: 0.4, towards, e: 0.01 });
  // The half over the disc's edge.
  const arc = [], reach = 0.6; for (let i = 0; i <= 16; i++) { const a = (i / 8 - 1) * reach, end = Math.max(0, Math.abs(i / 8 - 1) - 0.8) / 0.2, r1 = 0.815 - 0.05 * end; arc.push([[0.5, 0.02], [0.56, 0.12 - 0.1 * end], [r1 - 0.05, 0.12 - 0.1 * end], [r1, 0.04 - 0.1 * end], [r1, -0.75], [0.5, -0.75]].map(([r, z]) => at(r * Math.sin(a), r * Math.cos(a), z))); }
  const edge = sheetMaker(); edge.loft(arc, look);
  for (const t of edge.tris) { // its faces look away from the middle of the block beside them
    const m = [0, 1, 2].map(j => (t.p[0][j] + t.p[1][j] + t.p[2][j]) / 3), r = Math.hypot(m[0], m[1]), k = 0.66 * rim / r, away = [m[0] * (1 - k), m[1] * (1 - k), m[2] - side * (out - 0.3)];
    S.tris.push(away.reduce((sum, v, j) => sum + v * (t.n[0][j] + t.n[1][j] + t.n[2][j]), 0) < 0 ? { ...t, p: [t.p[0], t.p[2], t.p[1]], n: [t.n[0], t.n[2], t.n[1]].map(v => v.map(x => -x)) } : t);
  }
  for (const k of [-1, 1]) { const spot = Array.from({ length: 10 }, (_, i) => { const b = i / 10 * Math.PI * 2; return at(0.75 * Math.sin(k * 0.47) + 0.026 * Math.cos(b), 0.75 * Math.cos(k * 0.47) + 0.026 * Math.sin(b), 0.128); }); S.quad(...spot.slice(0, 4), HAT); S.quad(spot[3], spot[4], spot[5], spot[6], HAT); S.quad(spot[6], spot[7], spot[8], spot[9], HAT); S.quad(spot[0], spot[3], spot[6], spot[9], HAT); }
  // The name.
  const high = 0.05, pitch = 0.094;
  [...'MUSTANG'].forEach((letter, k) => { const [wide, outline, hole] = LETTERS[letter], put = ([x, y]) => [(k - 3) * pitch + (x - wide / 2) * high, 0.585 + (y - 0.5) * high]; S.sheet(rounded(outline).map(put), hole ? [rounded(hole).map(put)] : [], (u, v) => at(u, v, 0.468), MARK, { step: 0.4, towards, e: 0.01 }); });
  return joined(part, S.tris, { keep: () => false });
}
