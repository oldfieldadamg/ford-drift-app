// What lies behind the clear cover of a headlight: a black housing, three modules with a square lens and a bright line around its corner, and the holders of the three daytime lights along the upper edge. Its edges are those of the model's own cover.
import { through } from './cage.mjs';

const LOW = through([[23.8, 7.42, 5.8], [23.4, 6.9, 6.0], [23.16, 6.69, 6.2], [22.84, 6.71, 6.7], [22.13, 6.76, 7.6], [21.55, 6.81, 8.2], [21.3, 6.83, 8.5], [20.61, 6.89, 9.05], [20.08, 7.08, 9.32], [19.08, 7.8, 9.5]]), HIGH = through([[23.82, 7.56, 5.8], [23.63, 7.62, 6.1], [23.01, 7.75, 6.7], [21.95, 7.9, 7.6], [21.58, 7.93, 8.0], [21.07, 7.93, 8.45], [20.0, 8.05, 9.0], [18.96, 8.13, 9.38], [18.9, 7.95, 9.52]]);
const at = (f, z) => { let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (f(m)[2] < z) a = m; else b = m; } return f(a); }, BACK = [-0.61, 0, -0.79];
/** A place behind the cover: z across, t from its lower edge to its upper, d how deep. */
export const behind = (z, t, d) => { const [p, q] = [at(LOW, z), at(HIGH, z)]; return p.map((v, j) => v + (q[j] - v) * t + BACK[j] * d); };
/** The middles of the modules. */
export const MODULES = [6.46, 7.42, 8.36];

export function lamp(S, { HOUSE, TRIM, LINE, EYE }) {
  for (const s of [1, -1]) {
    const L = (z, t, d) => { const [x, y, w] = behind(z, t, d); return [x, y, s * w]; }, row = (t, d, from = 5.84, to = 9.46, n = 16) => Array.from({ length: n + 1 }, (_, i) => L(from + (to - from) * i / n, t, d));
    const deep = z => 0.5 * Math.min(1, (9.5 - z) / 0.7), curved = (t, k = 1) => Array.from({ length: 17 }, (_, i) => { const z = 5.84 + 3.62 * i / 16; return L(z, t, deep(z) * k); });
    S.loft([row(-0.01, 0.02), curved(0.03), curved(0.3), curved(0.62), curved(0.97), row(1.01, 0.02)], HOUSE, { closed: false, soft: false });
    // The shelf along the top, cut in three, which the daytime lights lie on.
    for (const m of MODULES) {
      const [a, b] = [m - 0.44, m + 0.44];
      S.loft([row(0.6, 0.42, a, b, 4), row(0.61, 0.2, a, b, 4), row(0.645, 0.15, a, b, 4), row(0.9, 0.12, a, b, 4), row(0.97, 0.3, a, b, 4)], TRIM, { closed: false, soft: false });
      // The bright line: down the outer side of the lens, around the corner, along below it.
      const way = [[m + 0.42, 0.56], [m + 0.38, 0.4], [m + 0.32, 0.2], [m + 0.24, 0.14], [m - 0.26, 0.14], [m - 0.33, 0.18], [m - 0.37, 0.27]], mid = [m, 0.36];
      const part = (k, d) => way.map(([z, t]) => L(mid[0] + (z - mid[0]) * k, mid[1] + (t - mid[1]) * k, d));
      S.loft([part(1.05, 0.34), part(1.05, 0.2), part(0.95, 0.2), part(0.92, 0.42)], LINE, { closed: false, soft: false });
      S.loft([part(1.2, 0.46), part(1.06, 0.26), part(1.05, 0.34)], TRIM, { closed: false, soft: false });
      // The lens, a square with round corners that bulges.
      const ring = (r, d) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, q = (Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4) ** -0.25; return L(m + Math.cos(a) * q * r * 0.21, 0.37 + Math.sin(a) * q * r * 0.15, d); });
      S.band(ring(1.25, 0.48), ring(1.2, 0.28), TRIM); S.band(ring(1.2, 0.28), ring(1, 0.32), TRIM); S.band(ring(1, 0.32), ring(0.6, 0.25), EYE, { soft: true }); S.band(ring(0.6, 0.25), ring(0.02, 0.23), EYE, { soft: true });
    }
    // The long bright trim at the outer end.
    S.loft([row(0.8, 0.3, 8.85, 9.4, 5), row(0.82, 0.18, 8.85, 9.4, 5), row(0.88, 0.16, 8.85, 9.4, 5), row(0.9, 0.3, 8.85, 9.4, 5)], TRIM, { closed: false, soft: false });
  }
}
