// What the files of a town share: sizes, materials, places along the road, boards with words, thin bars and wires.
import { pairs, inPolygon } from '../../physics/circuit.js';
import { roadQuery } from '../../physics/track.js';

export const M = 10.17, FEET = M * 0.3048, WHITE = [0.86, 0.86, 0.84], STEEL = [0.55, 0.56, 0.56], WOOD = [0.27, 0.22, 0.17], BLACK = [0.05, 0.05, 0.055];
export const PLAIN = 0, LAMP = 2, GLASS = 4, CONCRETE = 7, PAINT = 8, METAL = 10, SHOP_GLASS = 18; // materials, see mesh.js

/** Places by length: { long, at(s, across): [x, z], dir(s): [tx, tz], of(x, z): s }. s in units from the first point of the loop, across: to the right of the middle. */
export function measure({ T, n }) {
  const way = [0]; for (let i = 0; i < n; i++) way.push(way[i] + Math.hypot(T.pts[(i + 1) % n][0] - T.pts[i][0], T.pts[(i + 1) % n][1] - T.pts[i][1]));
  const long = way[n], find = s => { s = ((s % long) + long) % long; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (way[m] <= s) a = m; else b = m; } return [a, (s - way[a]) / (way[a + 1] - way[a])]; };
  const mix = (l, i, k) => { const a = l[i], b = l[(i + 1) % n]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  return { long, at(s, o = 0) { const [i, k] = find(s), p = mix(T.pts, i, k), q = mix(T.nrm, i, k); return [p[0] + q[0] * o, p[1] + q[1] * o]; }, dir(s) { const [i, k] = find(s); return mix(T.tan, i, k); }, of: (x, z) => way[roadQuery(null, T, x, z, Infinity).mi] };
}
/** Where cars cross the loop at lights: [[s of the stop line, s behind the crossing]]. */
export const crossings = (T, way) => T.circuit.signals.flatMap(j => j.main.map(m => [way.of(m.x, m.z), way.of(...m.post) - 1.5 * M]));

/** Is there room for a post: not on Woodward, a street or an aisle, not in a house, and nothing else within `apart`. */
export function free(X, x, z, room = 8, apart = 0) {
  return roadQuery(null, X.T, x, z, 400).d > X.hw + room && X.streets(x, z, 100) > Math.min(room, 6) && !X.poles.some(p => Math.hypot(p[0] - x, p[1] - z) < apart) && !X.map.buildings.some(([, , f]) => Math.abs(f[0] - x) < 1500 && Math.abs(f[1] - z) < 1500 && inPolygon(pairs(f), x, z));
}
/** A post that stops a car, and keeps trees and other posts away. */
export function post(X, x, z) { X.poles.push([x, z]); X.rec.c.push([x, z, 2.5]); }

/** A flat board with words, seen from its front: turn is the direction it looks, y its lower edge above sea level. */
export function board(X, text, x, y, z, wide, high, turn) {
  const q = [-Math.sin(turn), Math.cos(turn)], P = (u, v) => [x - q[0] * u, y + v, z - q[1] * u];
  X.boards.push({ text, corners: [P(-wide / 2, 0), P(wide / 2, 0), P(wide / 2, high), P(-wide / 2, high)], normal: [Math.cos(turn), 0, Math.sin(turn)] });
}

const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A thin bar of three sides from one point to another, w thick. */
export function rod(mesh, p, q, w, c, m = METAL) {
  const d = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), u = unit(Math.abs(d[1]) > 0.95 ? [1, 0, 0] : cross(d, [0, 1, 0])), v = cross(u, d), at = (o, k) => { const a = k * Math.PI * 2 / 3 + 0.5; return o.map((x, i) => x + (u[i] * Math.cos(a) + v[i] * Math.sin(a)) * w * 0.58); };
  for (let k = 0; k < 3; k++) { const a = (k + 0.5) * Math.PI * 2 / 3 + 0.5; mesh.quad(at(p, k), at(q, k), at(q, k + 1), at(p, k + 1), c, m, u.map((x, i) => x * Math.cos(a) + v[i] * Math.sin(a))); }
}
/** Height of a wire k of the way (0 to 1) between two heights, hanging by sag in the middle. */
export const hang = (y0, y1, sag, k) => y0 + (y1 - y0) * k - sag * 4 * k * (1 - k);
export function wire(mesh, p, q, sag, w = 0.3, parts = 5) {
  const at = k => [p[0] + (q[0] - p[0]) * k, hang(p[1], q[1], sag, k), p[2] + (q[2] - p[2]) * k];
  for (let k = 0; k < parts; k++) { const a = at(k / parts), b = at((k + 1) / parts), up = h => [[a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, s = [(b[2] - a[2]) / l * w / 2, -(b[0] - a[0]) / l * w / 2]; mesh.quad(...up(-w / 2), ...up(w / 2).reverse(), BLACK, 6, [s[0] * 2 / w, 0, s[1] * 2 / w]); mesh.quad([a[0] - s[0], a[1], a[2] - s[1]], [b[0] - s[0], b[1], b[2] - s[1]], [b[0] + s[0], b[1], b[2] + s[1]], [a[0] + s[0], a[1], a[2] + s[1]], BLACK, 6, [0, 1, 0]); }
}

/** A wall to draw on: P(u, y, out): u along it from its left end as one stands before it, in units. quad(u0, u1, y0, y1, colour, material, out). */
export function wall(mesh, a, b, n) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], flip = t[0] * n[1] - t[1] * n[0] < 0, o = flip ? b : a, d = flip ? [-t[0], -t[1]] : t;
  const P = (u, y, out = 0) => [o[0] + d[0] * u + n[0] * out, y, o[1] + d[1] * u + n[1] * out];
  return { l, P, quad: (u0, u1, y0, y1, c, m = PLAIN, out = 0.4, to = mesh) => to.quad(P(u1, y0, out), P(u0, y0, out), P(u0, y1, out), P(u1, y1, out), c, m, [n[0], 0, n[1]]) };
}
