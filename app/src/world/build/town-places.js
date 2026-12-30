// Places one knows the stretch from 12 to 13 Mile by, after street photos from 2017 and 2018 (docs/woodward.md): the church with its tower at 12 Mile, flats, the gate of the cemetery and a motel's sign.
// Heights and widths are read off the photos beside the outline on the map: the tower is about 32 m high. Its architecture is public; the motel's name is made up.
import { roadQuery } from '../../physics/track.js';
import { GLASS, M, METAL, PLAIN, board, free, wall } from './town-kit.js';

const LIME = [0.9, 0.86, 0.76], GRANITE = [0.62, 0.57, 0.48], COPPER = [0.33, 0.47, 0.41], GOLD = [0.86, 0.66, 0.22], DARK = [0.13, 0.13, 0.14], STONE = [0.68, 0.66, 0.6], shade = (c, k) => c.map(v => v * k);

/** A tower whose corners are cut, from cross sections [height, half its width, half its depth]. P(u, y, v): u across, v towards its front. */
function hewn(mesh, P, list, cut, c) {
  const ring = ([y, w, d]) => [[w - cut, d], [cut - w, d], [-w, d - cut], [-w, cut - d], [cut - w, -d], [w - cut, -d], [w, cut - d], [w, d - cut]].map(([u, v]) => P(u, y, v));
  list.slice(1).forEach((to, i) => { const a = ring(list[i]), b = ring(to); a.forEach((p, k) => { const q = (k + 1) % 8; mesh.quad(p, a[q], b[q], b[k], shade(c, k % 2 ? 0.93 : 1), PLAIN); }); });
  const top = ring(list.at(-1)); for (let k = 1; k < 7; k++) mesh.tri(top[0], top[k], top[k + 1], c, PLAIN, [0, 1, 0]);
}

/** The church at 12 Mile: rough granite trimmed with limestone, a low roof of green copper with eight sides, and before it the tower with the cross carved into its front. */
export const SHRINE = { bare: true, wall: GRANITE, tall: 88, draw(X, walls) {
  const { main, mid, T } = X, far = w => roadQuery(null, T, (w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2, Infinity).d, front = walls.filter(w => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) > 7 * M).reduce((v, w) => (far(w) < far(v) ? w : v));
  const { n, ground: g, top } = front, m = [(front.a[0] + front.b[0]) / 2, (front.a[1] + front.b[1]) / 2], t = [-n[1], n[0]], c = [m[0] - n[0] * 3.7 * M, m[1] - n[1] * 3.7 * M];
  const P = (u, y, v) => [c[0] + (t[0] * u + n[0] * v) * M, g + y * M, c[1] + (t[1] * u + n[1] * v) * M];
  for (const { a, b, n, ground: g, top } of walls) {
    const { l, quad } = wall(main, a, b, n); quad(0, l, top - 0.5 * M, top + 0.45 * M, LIME, PLAIN, 1.4); if (l < 5 * M || Math.hypot((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]) < 8 * M) continue;
    quad(0, l, g - 4, g + 0.7 * M, LIME, PLAIN, 0.8, mid);
    for (let k = 0, m = Math.round(l / (4.6 * M)); k < m; k++) { const u = l * (k + 0.5) / m, w = wall(mid, a, b, n); w.quad(u - 0.95 * M, u + 0.95 * M, g + 2.3 * M, g + 6.1 * M, LIME, PLAIN, 0.6); w.quad(u - 0.6 * M, u + 0.6 * M, g + 2.6 * M, g + 5.1 * M, DARK, GLASS, 0.9); mid.tri(w.P(u + 0.6 * M, g + 5.1 * M, 0.9), w.P(u - 0.6 * M, g + 5.1 * M, 0.9), w.P(u, g + 5.9 * M, 0.9), DARK, GLASS, [n[0], 0, n[1]]); }
  }
  // the nave: its middle lies 48 m behind the front of the tower, a little to the side of it
  const nave = [m[0] + 396, m[1] - 281], R = 20.5 * M; main.lathe([[R, 0], [R * 0.93, 0.9 * M]], 8, LIME, PLAIN, nave[0], top, nave[1]); main.lathe([[R * 0.95, 0.9 * M], [R * 0.34, 5.8 * M], [R * 0.3, 7 * M], [0, 9.6 * M]], 8, COPPER, PLAIN, nave[0], top, nave[1]);
  main.box(nave[0], top + 11 * M, nave[1], 2, 3 * M, 2, GOLD, METAL); main.box(nave[0], top + 11.5 * M, nave[1], 2, 2, 1.5 * M, GOLD, METAL);
  hewn(main, P, [[-1, 5, 4.4], [1.6, 5, 4.4], [1.7, 4.35, 3.75], [25.5, 4.05, 3.45], [28.6, 3.8, 3.2], [30.2, 3.3, 2.7], [31.3, 2.5, 1.95], [31.9, 1.4, 1.1]], 0.75, LIME);
  // the front leans back a little: how far out it is at each height
  const out = y => 3.75 - (y - 1.7) * 0.0126, slab = (u0, u1, y0, y1, thick, k = 1) => { const f = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], e = f.map(([u, y]) => P(u, y, out(y) + thick)), i = f.map(([u, y]) => P(u, y, out(y) - 0.1)); main.quad(...e, shade(LIME, k), PLAIN, [n[0], 0, n[1]]); for (let q = 0; q < 4; q++) main.quad(i[q], i[(q + 1) % 4], e[(q + 1) % 4], e[q], shade(LIME, k * 0.5), PLAIN); };
  slab(-0.95, 0.95, 9.5, 28.2, 0.28, 0.8); slab(-3.05, 3.05, 21.9, 23.7, 0.28, 0.8); // the cross
  slab(-0.42, 0.42, 14.6, 18.6, 0.62, 1.1); slab(-0.62, 0.62, 18.6, 22.3, 0.7, 1.1); slab(-0.3, 0.3, 22.9, 23.9, 0.78, 1.1); for (const s of [-1, 1]) slab(Math.min(s * 0.6, s * 2.8), Math.max(s * 0.6, s * 2.8), 22, 22.65, 0.6, 1.1); // the figure on it
  { const y = 24, r = 0.95, k = [...Array(12)].map((_, i) => P(r * Math.cos(i / 12 * 6.2832), y + r * Math.sin(i / 12 * 6.2832), out(y) + 0.45)); for (let i = 1; i < 11; i++) main.tri(k[0], k[i], k[i + 1], GOLD, METAL, [n[0], 0, n[1]]); }
  slab(-1.3, 1.3, 1.7, 7.6, 0.35, 0.9); { const q = [[-0.7, 1.7], [0.7, 1.7], [0.7, 5], [-0.7, 5]].map(([u, y]) => P(u, y, out(y) + 0.4)); main.quad(...q, DARK, PLAIN, [n[0], 0, n[1]]); slab(-2, 2, 7.6, 8.7, 0.9, 1); } // the door, and above it the pulpit
  for (const s of [-1, 1]) for (const [v0, v1, y0, y1] of [[-0.45, 0.45, 9, 27], [-1.9, 1.9, 21.6, 22.9]]) { const w = y => 4.35 - (y - 1.7) * 0.0126 + 0.06, q = [[v0, y0], [v1, y0], [v1, y1], [v0, y1]].map(([v, y]) => P(s * w(y), y, v)); main.quad(...q, [0.24, 0.23, 0.22], PLAIN, [t[0] * s, 0, t[1] * s]); } // the cross on its sides: windows
} };

/** Flats of three floors in tan brick: white fields with balconies between the windows. */
export const FLATS = { wall: [0.84, 0.76, 0.63], tall: 88, draw({ mid }, walls) {
  for (const { a, b, n, ground: g, top } of walls) {
    const { l, P, quad } = wall(mid, a, b, n), turn = -Math.atan2(n[1], n[0]); quad(0, l, top - 0.55 * M, top + 0.3 * M, [0.36, 0.3, 0.25], PLAIN, 1.2); if (l < 10 * M) continue;
    for (let u = 5.5 * M; u < l - 4 * M; u += 11.5 * M) {
      quad(u - 2.4 * M, u + 2.4 * M, g, top - 0.5 * M, STONE, PLAIN, 1.2);
      for (let f = 0; f < 3; f++) { const y = g + (0.25 + f * 2.9) * M; quad(u - 1.2 * M, u + 1.2 * M, y + 0.1 * M, y + 2.15 * M, [0.15, 0.18, 0.21], GLASS, 1.6); if (!f) continue; const p = P(u, y, 0.75 * M); mid.box(p[0], y, p[2], 1.4 * M, 1.6, 3.7 * M, [0.7, 0.69, 0.66], PLAIN, turn); quad(u - 1.85 * M, u + 1.85 * M, y + 0.95 * M, y + 1.02 * M, DARK, METAL, 1.4 * M); for (let k = -1.85; k <= 1.86; k += 0.37) quad(u + (k - 0.02) * M, u + (k + 0.02) * M, y, y + 0.95 * M, DARK, METAL, 1.4 * M); }
    }
  }
} };

/** [m along the loop, m from its middle, look], see landmarks() in town-shops.js. */
export const PLACES = [[3, 128, SHRINE], [228, 35, FLATS], [332, 35, FLATS]];

/** What stands by itself; heights above the ground. */
export function drawPlaces(X, way) {
  const { main, near } = X;
  { // the gate of the cemetery at 12 Mile: four pillars of white stone, low walls between them on both sides of the drive
    const c = way.at(8725 * M, 35 * M), t = [0.348, -0.938], q = [0.938, 0.348], at = (u, v = 5) => [c[0] + (q[0] * u + t[0] * v) * M, c[1] + (q[1] * u + t[1] * v) * M], yaw = -Math.atan2(q[1], q[0]);
    for (const s of [-1, 1]) {
      for (const [u, tall] of [[4.6, 4.4], [12.5, 3.4]]) { const p = at(s * u); if (!free(X, ...p, 8)) continue; main.box(p[0], 0.4 * M, p[1], 1.9 * M, 0.8 * M, 1.9 * M, shade(STONE, 0.92), PLAIN, yaw); main.box(p[0], tall / 2 * M, p[1], 1.3 * M, tall * M, 1.3 * M, STONE, PLAIN, yaw); main.box(p[0], tall * M, p[1], 1.8 * M, 0.35 * M, 1.8 * M, STONE, PLAIN, yaw); main.lathe([[0.55 * M, 0], [0.62 * M, 0.45 * M], [0.35 * M, 0.95 * M], [0, 1.15 * M]], 8, STONE, PLAIN, p[0], (tall + 0.17) * M, p[1]); X.poles.push(p); }
      const w = at(s * 8.55); if (free(X, ...w, 8)) { main.box(w[0], 0.55 * M, w[1], 6.4 * M, 1.1 * M, 0.4 * M, shade(STONE, 0.88), PLAIN, yaw); for (let k = -3; k <= 3; k += 0.4) { const p = at(s * 8.55 + k); near.box(p[0], 1.65 * M, p[1], 0.7, 1.1 * M, 0.7, DARK, METAL, yaw); } }
    }
  }
  for (let d = 0; d < 40; d += 3) { // the old motel's sign: a pole, a large board with rounded ends, a smaller one below it
    const s = (862 + d) * M, p = way.at(s, X.hw + 9 * M); if (!free(X, ...p, 2.2 * M, 60)) continue;
    const h = X.level(p), r = way.dir(s), turn = Math.atan2(r[1], r[0]), yaw = -turn;
    main.box(p[0], 4.6 * M, p[1], 4, 9.2 * M, 4, [0.18, 0.2, 0.24], METAL, yaw); X.rec.c.push([...p, 3]); X.poles.push(p);
    for (const [y, wide, tall, words, edge] of [[6.1, 5.6, 1.9, ['LONE PINE', 'Motel', 'motel'], [0.75, 0.6, 0.2]], [4.2, 4, 1, ['COLOR TV', 'By the night or week', 'blue'], [0.2, 0.2, 0.21]]]) {
      main.box(p[0], (y + tall / 2) * M, p[1], 5, (tall + 0.3) * M, (wide + 0.3) * M, edge, METAL, yaw);
      for (const k of [0, Math.PI]) board(X, words, p[0] + Math.cos(turn + k) * 2.9, y * M + h, p[1] + Math.sin(turn + k) * 2.9, wide * M, tall * M, turn + k);
    }
    break;
  }
}
