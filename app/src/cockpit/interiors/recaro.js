// The Recaro seats of the Mustang Dark Horse and Dark Horse SC, after Ford's photos (docs/dark-horse.md): one shell with its headrest, two openings for a belt, deep sides in leather, the middle in perforated suede with cross seams.
// Two pads, back and cushion, each a surface over (q, h). h: along the pad from the hinge. q: across it, 0 the middle, 0 to 1 the soft middle, 1 to 2 the side that rises around the body, 2 to 3 its outer wall.
import { CLOTHS } from '../../core/cloth-kinds.js';
import { SOFT, softened, frame } from './kit.js';

const { leather: HIDE, holes: HOLES, suede: SUEDE, belt: BELT } = CLOTHS;
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const LEAN = 0.33, ROLL = 4.75, REPEAT = { [HIDE]: 1.0, [HOLES]: 1.3, [SUEDE]: 0.97 };

/** Between [place, value] pairs, without a kink or a flat spot at any of them. */
function along(list, at) {
  let i = 1; while (i < list.length - 1 && at > list[i][0]) i++;
  const [a, v] = list[i - 1], [b, w] = list[i], wide = b - a, t = Math.max(0, Math.min(1, (at - a) / wide)), slope = k => (k < 1 || k > list.length - 2 ? 0 : (list[k + 1][1] - list[k - 1][1]) / (list[k + 1][0] - list[k - 1][0]) * wide);
  return v * (1 + 2 * t) * (1 - t) ** 2 + slope(i - 1) * t * (1 - t) ** 2 + w * t * t * (3 - 2 * t) - slope(i) * t * t * (1 - t);
}

const top = (from, h, r, most) => Math.min(Math.max(0, h - from) / r, most); // the angle a pad has rolled over its end
/**
 * Shapes: half the width of the soft middle and of all of it, how far the sides stand out, cross seams, how thick the pad is, and the line it follows, as [forward, up] with the direction it faces.
 * The back is an hourglass: wide at the ribs, a waist, wide again at the shoulders, then in to the neck. Its line has the small of the back forward and the shoulder blades behind it.
 */
const BACK = {
  soft: [[0, 1.12], [1.1, 1.18], [2.3, 1.34], [3.4, 1.58], [4.3, 1.68], [4.95, 1.6], [5.5, 1.34], [6.0, 0.92], [6.4, 0.7], [7.2, 0.72], [7.9, 0.76], [8.5, 0.7]],
  wide: [[0, 1.98], [0.9, 2.3], [2.0, 2.52], [2.8, 2.5], [3.45, 2.32], [4.2, 2.4], [4.85, 2.32], [5.5, 1.94], [6.1, 1.5], [6.7, 1.28], [7.5, 1.24], [8, 1.16], [8.5, 1.0]],
  high: [[0, 0.98], [1.0, 1.2], [2.0, 1.22], [2.75, 1.08], [3.2, 0.84], [3.55, 0.6], [4.2, 0.62], [4.9, 0.5], [5.5, 0.3], [6.1, 0.14], [6.8, 0.07], [8.5, 0.03]],
  seams: [1.05, 1.98, 2.92], dish: 0.17, slant: 0.5, joint: 0.09, bow: h => (h < 4.4 ? 0.13 * Math.sin(h / 4.4 * Math.PI) : 0), deep: h => 1.05 - 0.55 * Math.min(1, Math.max(0, (h - 7.2) / 1)),
  line(h) {
    const from = 7.75, r = 0.5, a = LEAN + top(from, h, r, 1.35), on = Math.min(h, from), out = along([[0, 0.02], [0.8, 0.16], [1.7, 0.27], [2.8, 0.17], [4.1, -0.02], [5.4, 0.06], [6.4, 0.12], [7.3, 0.2], [7.75, 0.2]], on), s = Math.sin(LEAN), c = Math.cos(LEAN), n = [Math.cos(a), Math.sin(a)];
    return { p: [-s * on + c * out + (n[0] - c) * r, c * on + s * out + (n[1] - s) * r], n };
  },
  pad(q, h) { const t = Math.min(1, (h - 6.2) / 0.42), a = Math.min(1, (1.02 - q) / 0.42); return t > 0 && a > 0 ? (0.34 - 0.2 * Math.min(1, Math.max(0, (h - 7.7) / 0.7))) * Math.sqrt(1 - (1 - t) ** 2) * Math.sqrt(1 - (1 - a) ** 2) : 0; }, // the cushion of the headrest
};
// The cushion: its sides are highest beside the hips and swing down to the thighs, and a thick roll of leather carries the knees.
const SEAT = {
  soft: [[0, 1.12], [1.4, 1.24], [3, 1.44], [4.4, 1.6], [5.2, 1.66], [7.4, 1.64]], wide: [[0, 1.94], [1.1, 2.28], [2.6, 2.42], [3.7, 2.34], [4.5, 2.14], [5.2, 1.98], [7.4, 1.9]], high: [[0, 0.9], [1.1, 1.02], [2.2, 0.94], [3.1, 0.68], [3.9, 0.36], [4.6, 0.13], [5.2, 0.04], [7.4, 0.02]],
  seams: [1.3, 2.45, 3.6], dish: 0.13, slant: 0, joint: 0, bow: h => (h < 4.6 ? -0.1 * Math.sin(h / 4.6 * Math.PI) : 0), deep: () => 1.5,
  line(h) { const s = 0.1, c = Math.cos(s), k = Math.sin(s), end = 4.95, r = 0.72, sag = -0.1 * Math.sin(Math.min(1, h / end) * Math.PI); if (h <= end) return { p: [c * h - k * sag, k * h + c * sag], n: [-k, c] }; const a = Math.min((h - end) / r, 1.75), on = (h - end - a * r), m = [-k * Math.cos(a) + c * Math.sin(a), c * Math.cos(a) + k * Math.sin(a)], t = [m[1], -m[0]]; return { p: [c * end + k * r + m[0] * r + t[0] * on, k * end - c * r + m[1] * r + t[1] * on], n: m }; },
  pad(q, h) { const t = Math.min(1, (h - ROLL) / 0.45); return t > 0 ? 0.27 * Math.sqrt(1 - (1 - t) ** 2) * Math.sqrt(1 - (1 - Math.min(1, (1.03 - q) / 0.3)) ** 2) : 0; }, // the roll under the knees
};
const RIDGE = 0.72; // where across a side its highest line runs

/** Where a point of a pad is, seen from the hinge: [forward, up, across]. */
function spot(P, q, h) {
  const across = Math.min(1, q), at = h + P.bow(h) * across * across + P.slant * Math.max(0, Math.min(1, q - 1)) * Math.exp(-(((h - 3.3) / 0.8) ** 2)), soft = along(P.soft, at), wide = along(P.wide, at), high = along(P.high, h), { p, n } = P.line(at);
  let u, d;
  if (q <= 1) { const near = Math.min(...P.seams.map(s => Math.abs(h - s))), quilt = h < 4.7 ? 0.045 * (1 - Math.exp(-((near / 0.26) ** 2))) * (1 - q ** 4) : 0; u = q * soft; d = -P.dish * (1 - q * q) + quilt - 0.05 * Math.exp(-((near / 0.06) ** 2)) - 0.04 * Math.exp(-(((1 - q) * soft / 0.06) ** 2)) + P.pad(q, h); }
  else if (q <= 2) { const s = q - 1; u = soft + (wide - soft) * s; d = high * (s < RIDGE ? 0.55 * Math.sin(s / RIDGE * Math.PI / 2) ** 1.4 + 0.45 * (s / RIDGE) ** 1.1 : 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - ((s - RIDGE) / (1 - RIDGE)) ** 2))) - 0.04 * Math.exp(-((s * (wide - soft) / 0.06) ** 2)) - P.joint * Math.exp(-(((h - 3.35) / 0.05) ** 2)) * Math.min(1, s * 6); }
  else { const t = q - 2, from = 0.42 * high; u = wide + 0.05 * Math.sin(Math.min(1, t * 2) * Math.PI) - 0.26 * t * t; d = from - (from + P.deep(h)) * t; }
  return [p[0] + n[0] * d, p[1] + n[1] * d, u];
}

/** What is left of a piece outside of a convex outline (counterclockwise). */
function outside(piece, hole) {
  const left = []; let rest = piece;
  for (let i = 0; i < hole.length && rest.length > 2; i++) {
    const a = hole[i], b = hole[(i + 1) % hole.length], side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), into = [], out = [];
    rest.forEach((p, j) => { const q = rest[(j + 1) % rest.length], s = side(p), t = side(q); (s >= 0 ? into : out).push(p); if (s * t < 0) { const m = p.map((v, k) => v + (q[k] - v) * s / (s - t)); into.push(m); out.push(m); } });
    if (out.length > 2) left.push(out);
    rest = into;
  }
  return left;
}

const HOLE = [[0.27, 5.52], [1.2, 5.16], [1.22, 5.46], [0.62, 6.08], [0.27, 6.08]]; // across and up
const range = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

/**
 * k: a Kit. hinge: where back and cushion meet, in the car. trim: { hide, sides, soft, thread, seam: colours, line: the two stripes or undefined, belt }. size: 1 is the real one. inboard: 1 or -1, the side of the buckle.
 * fine: from the driver's seat, with stitches; else as seen through the windows.
 */
export function recaro(k, hinge, trim, { size = 1, inboard = -1, fine = false } = {}) {
  const put = (p, side) => [hinge[0] + p[0] * size, hinge[1] + p[1] * size, hinge[2] + side * p[2] * size];
  const surface = (P, side) => (q, h) => put(spot(P, q, h), side), direction = (P, side) => (q, h) => { const f = surface(P, side), e = 0.012, q0 = q > 2 ? Math.max(2, q - e) : q > 1 ? Math.max(1, q - e) : Math.max(0, q - e), q1 = q < 1 ? Math.min(1, q + e) : q < 2 ? Math.min(2, q + e) : q + e, n = unit(cross(sub(f(q, h + e), f(q, h - e)), sub(f(q1, h), f(q0, h)))); return side > 0 ? n : n.map(v => -v); };
  const across = fine ? [0, 0.14, 0.3, 0.55, 0.8, 0.93, 1, 1.05, 1.14, 1.28, 1.44, 1.58, 1.72, 1.82, 1.9, 1.96, 2, 2.12, 2.3, 2.6, 3] : [0, 0.14, 0.5, 0.9, 1, 1.15, 1.4, 1.72, 1.9, 2, 2.4, 3];
  const rows = (P, to, step) => [...new Set([...range(0, to, Math.round(to / step)), ...P.seams.flatMap(s => (fine ? [-0.14, -0.07, 0, 0.07, 0.14] : [-0.12, 0, 0.12]).map(d => s + d)), ...(P === BACK ? [...(fine ? [2.8, 3.05, 3.25, 3.31, 3.35, 3.39, 3.45, 3.65] : [3.2]), 6.2, 6.24, 6.32, 6.46, 6.62, 7.9, 8.05, 8.2, 8.33, 8.45] : [ROLL, ROLL + 0.04, ROLL + 0.13, ROLL + 0.28, ROLL + 0.45])].map(v => Math.round(v * 1000) / 1000))].sort((a, b) => a - b).filter((v, i, all) => i === 0 || v - all[i - 1] > 0.025);

  for (const side of [1, -1]) for (const [P, to] of [[BACK, 8.45], [SEAT, 6.75]]) {
    const at = surface(P, side), facing = direction(P, side), list = rows(P, to, fine ? 0.2 : 0.42), hole = HOLE.map(([u, h]) => [u / along(P.soft, h), h]);
    const look = (q, h) => { // colour, surface
      if (q > 2) return [trim.sides, HIDE];
      if (q > 1) return [trim.sides.map(v => v * (0.62 + 0.38 * Math.min(1, (q - 1) / 0.3))), HIDE];
      if (P === SEAT ? h > ROLL : h > 5.42 - 0.2 * q) return [trim.hide, HIDE];
      const near = Math.min(...P.seams.map(s => Math.abs(h - s))), dark = 1 - 0.45 * Math.exp(-((near / 0.09) ** 2)) - 0.3 * Math.max(0, (q - 0.86) / 0.14);
      return [trim.soft.map(v => v * dark), q * along(P.soft, h) < 0.2 && trim.line ? SUEDE : HOLES];
    };
    for (let i = 0; i + 1 < list.length; i++) for (let j = 0; j + 1 < across.length; j++) {
      const cell = [[across[j], list[i]], [across[j + 1], list[i]], [across[j + 1], list[i + 1]], [across[j], list[i + 1]]], mid = [(cell[0][0] + cell[1][0]) / 2, (list[i] + list[i + 1]) / 2], mat = look(...mid)[1], wide = REPEAT[mat];
      for (const piece of P === BACK && mid[0] < 1 && mid[1] > 4.8 && mid[1] < 6.3 ? outside(cell, hole) : [cell]) for (let n = 1; n + 1 < piece.length; n++) for (const [q, h] of side > 0 ? [piece[0], piece[n], piece[n + 1]] : [piece[0], piece[n + 1], piece[n]]) {
        const inner = Math.min(Math.max(q, across[j] + 1e-4), across[j + 1] - 1e-4), p = at(q, h);
        k.v(p, facing(inner, h), look(inner, h)[0], mat, (hinge[2] + spot(P, q, h)[2] + (q > 2 ? q - 2 : 0)) / wide, h / wide);
      }
    }
    if (P === BACK) { // the shell behind, the edge of the opening and its wall, the belt's guide
      const edge = list.map(h => at(3, h)), middle = list.map(h => { const { p, n } = P.line(h), d = -P.deep(h) - 0.25 * Math.min(1, Math.max(0, (8.45 - h) / 1.5)); return put([p[0] + n[0] * d, p[1] + n[1] * d, 0], side); });
      k.loft(side > 0 ? [middle, edge] : [edge, middle], [0.05, 0.05, 0.054]);
      const ring = softened(HOLE, 0.09, 2), centre = [0.76, 5.7], on = (g, d) => ring.map(([u, h]) => { const a = centre[0] + (u - centre[0]) * g, b = centre[1] + (h - centre[1]) * g, { n } = P.line(b), p = spot(P, a / along(P.soft, b), b); return put([p[0] + n[0] * d, p[1] + n[1] * d, a], side); });
      const rings = [on(1.16, -0.02), on(1.12, 0.06), on(1.02, 0.07), on(0.95, 0.02), on(0.93, -0.12), on(0.9, -1.25)].map(r => [...r, r[0]]);
      k.loft(side > 0 ? rings.reverse() : rings, (i, j) => (((side > 0 ? 5 - i : i) > 3) ? [0.035, 0.035, 0.038] : [0.13, 0.13, 0.14]));
    } else { // the frame under the cushion
      k.loft([[0.2, -1.4], [4.6, -1.3]].map(([f, h]) => (side > 0 ? [0, 1.9] : [1.9, 0]).map(u => put([f, h, u], side))), [0.03, 0.03, 0.034]);
    }
    const up = (q, d) => h => { const p = at(q, h), n = facing(q, h); return p.map((v, i) => v + n[i] * d); };
    if (trim.line) k.tube(list.filter(h => h > 0.09 && h < (P === BACK ? 5.98 : ROLL) && P.seams.every(v => Math.abs(v - h) > 0.16)).map(h => up(0.2 / along(P.soft, h), 0.012)(h)), fine ? 0.026 : 0.04, trim.line, SOFT, { sides: fine ? 6 : 4 });
    if (!fine) continue;
    const seam = (q, from, end, col) => k.stitches(range(from, end, 40).map(up(q, 0.004)), p => { let best = 0, near = 1e9; for (const h of range(from, end, 40)) { const a = at(q, h), l = Math.hypot(...sub(a, p)); if (l < near) { near = l; best = h; } } return facing(q, best); }, col, { long: 0.062, gap: 0.042, wide: 0.02 });
    if (P === BACK) { seam(1.5, 3.5, 8, trim.seam); seam(1.42, 0.2, 3.1, trim.seam); seam(1.9, 0.2, 3.1, trim.thread); } else { seam(1.4, 0.3, 4.5, trim.seam); seam(1.9, 0.3, 4.6, trim.thread); }
  }
  // The buckle beside the cushion, and the belt that hangs down on the other side.
  const b = frame(put([0.75, 0.35, 2.32], inboard), { lean: 0.9 });
  k.panel(b, softened([[0.14, 0.32], [-0.14, 0.32], [-0.12, -0.5], [0.12, -0.5]], 0.05), [0.04, 0.04, 0.044], { deep: 0.2, soft: 0.03 });
  k.panel(b.moved(0, 0.24, 0.01), softened([[0.11, 0.1], [-0.11, 0.1], [-0.11, -0.08], [0.11, -0.08]], 0.03), [0.6, 0.06, 0.03], { deep: 0.03, soft: 0.02 });
  if (trim.belt) { const way = [[-3.0, 7.0], [-2.2, 4.4], [-1.2, 1.8], [-0.6, -0.9]].map(([f, h], i) => [put([f - 0.24, h, 2.62 + i * 0.03], -inboard), put([f + 0.24, h + 0.1, 2.66 + i * 0.03], -inboard)]); for (let i = 1; i < way.length; i++) for (const s of [1, -1]) k.quad(way[i - 1][0], way[i - 1][1], way[i][1], way[i][0], trim.belt, BELT, [0, 0, s], [0, i * 6, 1.1, i * 6 + 6]); }
}
