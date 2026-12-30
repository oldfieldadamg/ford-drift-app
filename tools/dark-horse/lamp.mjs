// What lies behind the clear cover of a headlight: a black housing, three modules with a flat lens and a thin line around its corner, and along the upper edge the brow: three light bars, almost one line. Placed after Ford's photo straight from the front (photo 3 of the red car). Its edges are those of the model's own cover.
import { through } from './cage.mjs';
import { curve } from './panels.mjs';

const LOW = through([[23.8, 7.42, 5.8], [23.4, 6.9, 6.0], [23.16, 6.69, 6.2], [22.84, 6.71, 6.7], [22.13, 6.76, 7.6], [21.55, 6.81, 8.2], [21.3, 6.83, 8.5], [20.61, 6.89, 9.05], [20.08, 7.08, 9.32], [19.08, 7.8, 9.5]]), HIGH = through([[23.82, 7.56, 5.8], [23.63, 7.62, 6.1], [23.01, 7.75, 6.7], [21.95, 7.9, 7.6], [21.58, 7.93, 8.0], [21.07, 7.93, 8.45], [20.0, 8.05, 9.0], [18.96, 8.13, 9.38], [18.9, 7.95, 9.52]]);
const at = (f, z) => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (f(m)[2] < z) a = m; else b = m; } return f(a); }, BACK = [-0.61, 0, -0.79];
/** A place behind the cover: z across, t from its lower edge to its upper, d how deep. */
export const behind = (z, t, d) => { const [p, q] = [at(LOW, z), at(HIGH, z)]; return p.map((v, j) => v + (q[j] - v) * t + BACK[j] * d); };
/** The middles of the modules. */
export const MODULES = [6.7, 7.68, 8.72];
/** The brow's bars, from and to. */
export const BROW = [[6.07, 6.79], [6.9, 7.71], [7.84, 8.66]];
const BULGE = curve([[5.9, 0.12], [6.22, 0.18], [6.63, 0.25], [7.03, 0.33], [7.57, 0.42], [8.54, 0.41], [8.96, 0.28]]); // how far the cover stands out before the line between its edges, from t = 0.6 to 0.87; half as far at 0.93

export function lamp(S, { HOUSE, TRIM, LINE, EYE, CLEAR, GLOW, GLIMMER }) {
  for (const s of [1, -1]) {
    const L = (z, t, d) => { const [x, y, w] = behind(z, t, d); return [x, y, s * w]; }, row = (t, d, from = 5.84, to = 9.46, n = 16) => Array.from({ length: n + 1 }, (_, i) => L(from + (to - from) * i / n, t, d));
    const deep = z => 0.5 * Math.min(1, (9.5 - z) / 0.7), curved = (t, k = 1) => Array.from({ length: 17 }, (_, i) => { const z = 5.84 + 3.62 * i / 16; return L(z, t, deep(z) * k); });
    S.loft([row(-0.24, 0.2), row(-0.01, 0.02), curved(0.07, 0.4), curved(0.17, 0.8), curved(0.3), curved(0.62), curved(0.97), row(1.01, 0.02)], HOUSE, { closed: false, soft: false });
    // The brow: each bar stands out a little from a dark ledge and has a bright middle between two amber edges; short holders between them.
    S.loft([row(0.7, 0.3, 5.98, 9.2), row(0.712, 0.19, 5.98, 9.2), row(0.965, 0.19, 5.98, 9.2), row(0.985, 0.3, 5.98, 9.2)], HOUSE, { closed: false, soft: false });
    for (const [a, b] of BROW) {
      const spot = (z, t, under) => { const u = t - (0.93 - t) * 0.2 * (z - 6.2); return L(z, u, under - BULGE(z) * (u < 0.87 ? 1 : 1 - (u - 0.87) / 0.12)); };
      const bar = (t, under) => { const [p, q] = [spot(a, t, under), spot(b, t, under)]; return Array.from({ length: 7 }, (_, i) => p.map((v, k) => v + (q[k] - v) * i / 6)); }, back = t => row(t, 0.2, a, b, 6);
      const rows = [bar(0.728, 0.1), bar(0.735, 0.055), bar(0.76, 0.045), bar(0.9, 0.045), bar(0.92, 0.05), bar(0.93, 0.09)];
      for (let i = 0; i < 5; i++) S.loft([rows[i], rows[i + 1]], i === 2 ? GLOW : GLIMMER, { closed: false, soft: false });
      S.loft([back(0.72), rows[0]], TRIM, { closed: false, soft: false }); S.loft([rows[5], back(0.96)], TRIM, { closed: false, soft: false });
      for (const end of [0, 6]) { const [p, q, r, u, v, w] = rows.map(l => l[end]), [f, g] = [back(0.72)[end], back(0.96)[end]]; S.quad(p, q, v, w, GLIMMER); S.quad(q, r, u, v, GLIMMER); S.quad(f, p, w, g, TRIM); }
    }
    for (const m of MODULES) {
      // The bright line: down the outer side of the lens, around the corner, along below it.
      const way = [[m + 0.4, 0.6], [m + 0.37, 0.44], [m + 0.325, 0.24], [m + 0.29, 0.17], [m + 0.22, 0.135], [m - 0.26, 0.135], [m - 0.32, 0.16], [m - 0.35, 0.22]], mid = [m, 0.38];
      const part = (k0, d) => way.map(([z, t], i) => { const k = 1 + (k0 - 1) * [0.3, 1, 1, 1, 1, 1, 0.8, 0.05][i]; return L(mid[0] + (z - mid[0]) * k, mid[1] + (t - mid[1]) * k, d); });
      S.loft([part(1.03, 0.34), part(1.03, 0.21), part(0.975, 0.21), part(0.95, 0.42)], LINE, { closed: false, soft: false });
      S.loft([part(1.16, 0.46), part(1.04, 0.25), part(1.03, 0.34)], HOUSE, { closed: false, soft: false });
      // The lens, a square with round corners that bulges.
      const ring = (r, d) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2, q = (Math.abs(Math.cos(a)) ** 6 + Math.abs(Math.sin(a)) ** 6) ** (-1 / 6); return L(m + Math.cos(a) * q * r * 0.215, 0.4 + Math.sin(a) * q * r * 0.105, d); });
      S.band(ring(1.25, 0.48), ring(1.2, 0.28), TRIM); S.band(ring(1.2, 0.28), ring(1, 0.32), TRIM); S.band(ring(1, 0.32), ring(0.6, 0.25), EYE, { soft: true }); S.band(ring(0.6, 0.25), ring(0.02, 0.23), EYE, { soft: true });
      for (const [t, h, w, k] of [[0.44, 0.045, 0.14, 0.8], [0.35, 0.035, 0.12, 1.1]]) S.quad(L(m - 0.03 - w * k, t - h, 0.22), L(m - 0.03 + w * k, t - h, 0.22), L(m - 0.03 + w, t + h, 0.215), L(m - 0.03 - w, t + h, 0.215), CLEAR); // the two halves of the lens, which catch the light
    }
  }
}
