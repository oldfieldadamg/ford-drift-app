// Seats, door panels, floor, roof lining, pillars and belts of the Nissan Silvia S13, built by us after photos (docs/silvia-s13.md). Metres, x to the left, y up, z forward.
import { cut, mirrored, pipe, plate, round, sheet, stand } from '../gt40/kit.mjs';
import { MM, apply, block, clamp, curve, ease, facing, loft, mix, move, outline, oval, pillow, printed, soft, table } from './shapes.mjs';

const mm = (...l) => l.map(v => v * MM), print = name => [11, [0.08, 0.08, 0.08], name], both = list => list.flat().flatMap(p => [p, mirrored(p)]);
const FLOOR = 0.2;

export function trim(file, L) {
  return [lining(file, L), both(door(L)), both(quarter(L)), floor(L), [1, -1].map(s => seat(L, s * 0.355, s)), bench(L), overhead(L), both(belt(L))];
}

/** Roof, pillars and window frames: the car's own skin above the belt line, moved inwards, so every edge follows the glass. */
function lining(file, { ROOF, TRIM, BLACK }) {
  const known = new Map(), pos = [], nor = [], idx = [];
  const add = (p, n) => { const k = p.map(v => Math.round(v * 5e3)).join(); if (!known.has(k)) { known.set(k, pos.length); pos.push([...p]); nor.push([0, 0, 0]); } const i = known.get(k); n.forEach((v, j) => { nor[i][j] += v; }); return i; };
  for (const p of file.filter(q => q.node === 'Body' && (q.material === 'CarPaint' || q.material === 'Plastic.002'))) {
    for (let k = 0; k < p.idx.length; k += 3) {
      const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], c = [0, 1, 2].map(j => t.reduce((s, i) => s + p.pos[i][j], 0) / 3), n = [0, 1, 2].map(j => t.reduce((s, i) => s + p.nor[i][j], 0) / 3);
      if (Math.abs(c[0]) > 0.752 && c[2] > 0.05) continue; // the door mirrors
      if (c[1] < 0.87 || c[2] > 0.7 || c[2] < -1.55 || Math.abs(c[0]) > 0.78 || c[0] * n[0] + (c[1] - 0.7) * n[1] + (c[2] + 0.3) * n[2] < 0) continue;
      const ids = t.map((i, j) => add(p.pos[i], p.nor[t[j]]));
      if (ids[0] !== ids[1] && ids[1] !== ids[2] && ids[0] !== ids[2]) idx.push(ids[2], ids[1], ids[0]);
    }
  }
  const unit = nor.map(n => { const l = Math.hypot(...n) || 1; return n.map(v => v / l); });
  const all = { node: 'pillars', mat: TRIM[0], col: TRIM[1], pos: pos.map((p, i) => p.map((v, j) => v - unit[i][j] * (0.03 - 0.006 * ease((p[1] - 1.1) / 0.1)))), nor: unit.map(n => n.map(v => -v)), uv: pos.map(() => [0, 0]), idx: Uint32Array.from(idx) };
  const over = cut(all, ([, y, z]) => Math.min(y - 0.888 - 0.03 * ease((-1 - z) / 0.2), z + 1.48, 0.66 - z))[1];
  const [post, roof] = cut(over, ([x, y, z]) => Math.min(y - 1.16, 0.075 - z, z + 0.955, 0.575 - Math.abs(x)));
  return [post, { ...roof, node: 'roof lining', mat: ROOF[0], col: ROOF[1] }, ...seals(file, BLACK)];
}
/** A black strip all round each window, over the rough edge where lining and glass meet. */
function seals(file, look) {
  const out = [];
  for (const p of file.filter(q => q.material === 'Windows')) {
    const at = new Map(), id = p.pos.map(q => { const k = q.map(v => Math.round(v * 4e3)).join(); if (!at.has(k)) at.set(k, at.size); return at.get(k); }), place = [], edges = new Map();
    id.forEach((k, i) => { place[k] = p.pos[i]; });
    for (let k = 0; k < p.idx.length; k += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const u = id[p.idx[k + a]], v = id[p.idx[k + b]], key = u < v ? `${u}_${v}` : `${v}_${u}`; edges.set(key, (edges.get(key) || 0) + 1); }
    const next = new Map(); for (const [key, n] of edges) if (n === 1) { const [u, v] = key.split('_').map(Number); for (const [a, b] of [[u, v], [v, u]]) next.set(a, [...next.get(a) || [], b]); }
    const done = new Set();
    for (const first of next.keys()) {
      if (done.has(first)) continue;
      const loop = [first]; done.add(first);
      for (let q = next.get(first).find(k => !done.has(k)); q !== undefined; q = next.get(q).find(k => !done.has(k))) { loop.push(q); done.add(q); }
      if (loop.length < 8) continue;
      const line = loop.map(k => place[k]), mid = [0, 1, 2].map(j => line.reduce((s, q) => s + q[j], 0) / line.length), long = line.reduce((s, q, i) => s + Math.hypot(...q.map((v, j) => v - line[(i + 1) % line.length][j])), 0);
      if (long < 0.6) continue;
      const in_ = [mid[0] > 0.4 ? -1 : mid[0] < -0.4 ? 1 : 0, Math.abs(mid[0]) > 0.4 ? -0.3 : -0.8, Math.abs(mid[0]) > 0.4 ? 0 : mid[2] > 0 ? -0.6 : 0.6], n = Math.round(long / 0.035), even = curve(line, n, { closed: true, tension: 0.2 }).map(q => q.map((v, j) => v + in_[j] * 0.017));
      out.push(pipe('window seal', look, [...even, even[0]], 0.0115, { seg: 6, smooth: 1 }));
    }
  }
  return out;
}

/** The left door from inside; its outline and every place in it traced from a straight photo of one. */
const wall = table([[0.2, 0.7], [0.3, 0.708], [0.42, 0.712], [0.55, 0.711], [0.68, 0.704], [0.78, 0.704], [0.825, 0.712], [0.85, 0.738]]);
function door({ TRIM, GRAIN, WEAVE: TWEED, SATIN, BLACK, DARK, GLOSS, SHAFT, SEAM }) {
  const out = [], at = (z, y, h = 0) => [wall(y) - h, y, z], P = ([a, b]) => [0.63 - (a - 75) * 0.00118, 0.845 - (b - 155) * 0.00119]; // from the photo's pixels
  const back = y => -0.545 + (0.85 - y) * 0.16, front = 0.655;
  out.push(facing(sheet('door', TRIM, Array.from({ length: 25 }, (_, i) => { const y = 0.248 + (0.856 - 0.248) * i / 24; return Array.from({ length: 15 }, (_, k) => at(front + (back(y) - front) * k / 14, y, i === 24 ? -0.012 : 0)); })), [-1, 0, 0]));
  // The top, where an arm lies, stands out a little; below it the field in seat cloth.
  out.push(facing(sheet('door', GRAIN, [[0.853, -0.004], [0.85, 0.008], [0.838, 0.0135], [0.815, 0.014], [0.803, 0.009], [0.799, 0]].map(([y, h]) => Array.from({ length: 13 }, (_, k) => at(0.51 + (back(y) - 0.51) * k / 12, y, h)))), [-1, 0, 0]));
  const shape = curve([[268, 246], [288, 214], [340, 200], [500, 196], [700, 190], [880, 186], [940, 192], [962, 226], [960, 300], [940, 380], [905, 432], [850, 450], [760, 444], [640, 424], [500, 394], [380, 364], [310, 322], [276, 282]].map(P), 90, { closed: true, tension: 0.4 });
  out.push(pillow('door cloth', TWEED, shape, 0.013, at, { rings: 8, edge: 0.13, way: [-1, 0, 0], middle: P([640, 316]) }), pipe('door lines', SEAM, [...shape, shape[0]].filter((_, i) => i % 3 === 0).map(([z, y]) => at(z, y, 0.0012)), 0.0016, { seg: 5, smooth: 2 }));
  const frame = ([a, b], h = 0, turn = 0) => { const [z, y] = P([a, b]); return move(stand(at(z, y, h), [-1, 0, 0]), 0, 0, 0, turn); }; // its x runs to the front of the car on the left door
  // The opener in its box.
  const O = frame([467, 272], 0.013); out.push(plate('door opener', BLACK, move(O, 0, 0, 1), outline(132, 74, 17, 5), 9 * MM, { holes: [outline(114, 57, 12, 5)], bevel: 2 * MM, steps: 3 }), block('door opener', DARK, move(O, 0, 0, -3), [118, 60, 1]), soft('door opener', GLOSS, move(O, 16, 0, 3, -0.06, 0, 0.14), [62, 34, 7], 6, 3), soft('door opener', GLOSS, move(O, -36, 0, 2), [18, 44, 6], 3, 2), block('door opener', DARK, move(O, -36, 0, 5.4), [11, 2, 0.8]));
  // The strip with the window switches, which sinks into a grip behind them.
  const S = frame([527, 361], 0.012, 0.115), strip = curve([[150, 25], [40, 27], [-90, 26], [-140, 20], [-152, 0], [-140, -20], [-90, -25], [40, -26], [140, -25], [152, 0]].map(q => mm(...q)), 60, { closed: true, tension: 0.4 });
  out.push(plate('door switches', GLOSS, move(S, 0, 0, 3), strip, 12 * MM, { holes: [outline(132, 34, 15, 6, [-68, 0])], bevel: 2.4 * MM, steps: 3 }), block('door switches', DARK, move(S, -68, 0, -4), [134, 36, 1]), printed(plate('door switches', print('windows'), move(S, 74, 0, 9.4), outline(118, 32, 4), 1.2 * MM), move(S, 74, 0), 120, 33));
  for (const a of [96, 58]) out.push(soft('door switches', GLOSS, move(S, a, 0, 11, 0, 0, 0.12), [22, 20, 6], 3, 2));
  // The pocket: a wall that leans inwards.
  const top = [[372, 530], [450, 534], [600, 550], [760, 570], [912, 588]].map(P), low = [[344, 634], [450, 644], [600, 660], [760, 676], [880, 686]].map(P), lean = [0, 1, 2, 3, 4, 5].map(i => { const t = i / 5; return curve(top, 16).map((p, k) => { const q = curve(low, 16)[k], e = Math.min(1, Math.min(k, 16 - k) / 1.6); return at(...mix(p, q, t), e * (0.036 - 0.022 * t ** 1.4)); }); });
  out.push(facing(sheet('door pocket', TRIM, [curve(top, 16).map(p => at(...p, 0.022)), ...lean]), [-1, 0, 0]), facing(sheet('door pocket', DARK, [curve(top, 16).map(p => at(...p, 0.03)), curve(top, 16).map(p => at(...p, 0))]), [0, 1, 0]));
  // The speaker, and the panel before it whose line runs down to it.
  const C = P([146, 531]), oval_ = curve([[0.09, 0.02], [0.05, 0.076], [-0.03, 0.078], [-0.088, 0.04], [-0.1, -0.012], [-0.07, -0.064], [0, -0.078], [0.062, -0.062], [0.09, -0.02]].map(([a, b]) => [C[0] + a, C[1] + b]), 44, { closed: true });
  out.push(pillow('speaker', TRIM, oval_, 0.017, at, { rings: 6, edge: 0.14, way: [-1, 0, 0] }), pipe('door lines', SEAM, [...oval_, oval_[0]].filter((_, i) => i % 2 === 0).map(([z, y]) => at(z, y, 0.001)), 0.0014, { seg: 5, smooth: 2 }));
  const B = frame([108, 527], 0.018); out.push(printed(plate('speaker print', print('pro'), move(B, 0, 0, 0.6), outline(60, 13.4, 6), 1.4 * MM), B, 60, 13.7));
  out.push(pipe('door lines', SEAM, [[190, 158], [192, 220], [204, 268], [200, 318], [172, 366], [130, 400], [76, 424]].map(P).map(([z, y]) => at(z, y, 0.0004)), 0.0013, { seg: 5, smooth: 4 }));
  // The black triangle that carries the mirror.
  out.push(facing(sheet('door', TRIM, [0.335, 0.4, 0.47, 0.54, 0.61, 0.68].map(z => { const low = 0.848 - (z - 0.335) * 0.03, high = Math.max(low, 1.068 - (z - 0.335) * 0.66); return [0, 0.5, 1].map(t => { const y = low + (high - low) * t; return [0.728 - (y - 0.85) * 0.33 - (z - 0.335) * 0.03, y, z]; }); })), [-1, 0, 0]));
  return out.flat().map(p => ({ ...p, door: true }));
}

/** Beside the bench: a black panel with a hollow for the elbow, and the wall behind the door. */
function quarter({ TRIM, GRAIN, SEAM, BLACK }) {
  const at = (z, y, h = 0) => [mix([wall(y)], [0.655], ease((-0.95 - z) / 0.4))[0] - h, y, z], out = [];
  out.push(facing(sheet('quarter', TRIM, Array.from({ length: 13 }, (_, i) => { const y = 0.2 + 0.7 * i / 12; return Array.from({ length: 13 }, (_, k) => { const z0 = -0.545 + (0.85 - Math.min(y, 0.85)) * 0.16; return at(z0 + (-1.42 - z0) * k / 12, y, y > 0.88 ? -0.02 : 0); }); })), [-1, 0, 0]));
  const line = curve([[-0.72, 0.8], [-0.95, 0.805], [-1.08, 0.78], [-1.12, 0.71], [-1.06, 0.645], [-0.9, 0.635], [-0.74, 0.66], [-0.68, 0.73]], 48, { closed: true });
  out.push(pillow('quarter', GRAIN, line, -0.002, (z, y, h) => at(z, y, h + 0.004), { rings: 5, edge: 0.12, way: [-1, 0, 0] }), pipe('quarter', TRIM, [...line, line[0]].filter((_, i) => i % 2 === 0).map(([z, y]) => at(z, y, 0.002)), 0.006, { seg: 7, smooth: 2 }));
  // The shut edge of the door: a rubber seal all the way up.
  out.push(pipe('seal', BLACK, [[-0.44, 0.215], [-0.47, 0.3], [-0.5, 0.42], [-0.525, 0.6], [-0.552, 0.8], [-0.56, 0.86]].map(([z, y]) => [wall(Math.min(y, 0.82)) + 0.006, y, z]), 0.008, { seg: 7, smooth: 4 }));
  return out;
}

/** Carpet with the tunnel in the middle, the wall before the feet, sills with ribbed plates, the shelf behind the bench. */
function floor({ RUG, TRIM, SATIN, DARK, SEAM }) {
  const out = [], zs = Array.from({ length: 34 }, (_, i) => 0.86 - i * 0.068);
  const high = (x, z) => { const a = Math.abs(x), tunnel = 0.17 * ease((0.2 - a) / 0.085), kick = 0.42 * ease((z - 0.62) / 0.24), sill = 0.05 * ease((a - 0.6) / 0.05), heel = z < -0.62 ? 0.12 * ease((-0.62 - z) / 0.1) : 0; return FLOOR + Math.max(tunnel * (z > 0.6 ? 1.2 : 1), heel) + kick + sill; };
  out.push(facing(sheet('floor', RUG, zs.map(z => Array.from({ length: 41 }, (_, k) => { const x = -0.7 + 1.4 * k / 40; return [x, high(x, z), z]; }))), [0, 1, 0]));
  for (const s of [1, -1]) {
    const F = stand([s * 0.355, FLOOR + 0.004, 0.3], [0, 1, 0], [0, 0, 1]); out.push(plate('mats', RUG, F, outline(400, 540, 60, 6), 9 * MM, { bevel: 3 * MM, steps: 2 }), pipe('mats', SEAM, [...outline(396, 536, 58, 6), outline(396, 536, 58, 6)[0]].map(([a, b]) => apply(F, [a, b, 0.0052])), 0.0022, { seg: 5, smooth: 1 }));
    const S = stand([s * 0.677, 0.262, 0.06], [-s * 0.12, 1, 0], [0, 0, 1]); out.push(plate('sill', SATIN, S, outline(56, 1000, 10, 4), 6 * MM, { bevel: 1.5 * MM, steps: 2 })); for (let i = 0; i < 26; i++) out.push(soft('sill slats', SATIN, move(S, 0, (i - 12.5) * 36, 3.4, s * 0.5), [40, 7, 3], 1.4, 1));
  }
  // The shelf under the rear window with its two rows of slots.
  const shelf = z => 0.9 + (z + 1.3) * -0.02; out.push(facing(sheet('shelf', RUG, [-1.3, -1.32, -1.4, -1.5, -1.58].map((z, i) => Array.from({ length: 13 }, (_, k) => [(k / 6 - 1) * (0.66 - (i > 2 ? (i - 2) * 0.05 : 0)), shelf(z) - (i ? 0 : 0.02), z]))), [0, 1, 0]));
  for (const s of [1, -1]) for (const [a, w] of [[0.17, 90], [0.3, 110]]) { const F = stand([s * a, 0.9085, -1.36], [0, 1, 0], [0, 0, 1]); out.push(soft('slats', SATIN, F, [w, 34, 5], 2)); for (let i = 0; i < w / 10 - 1; i++) out.push(block('slats', DARK, move(F, (i - (w / 10 - 2) / 2) * 9.4, 0, 2.7), [4, 24, 0.6])); }
  return out.flat();
}

/** A front seat. s: 1 the left one, -1 the driver's. */
function seat({ TWEED, TRIM, SATIN, BLACK, SEAM, STEEL }, mid, s) {
  const out = [], N = 48;
  /** A ring of a cushion: half width w, thickness t in front of (or above) its middle line and b behind; sides that rise by `wing`; edge: how square. */
  const ringOf = (w, front, back, wing, edge = 0.5) => Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI, c = Math.cos(a), q = Math.sin(a), f = (v, e) => Math.sign(v) * Math.abs(v) ** e, u = f(c, edge), v = f(q, edge); return [u * w, v > 0 ? v * (front + wing * Math.abs(u) ** 2.6) : v * back]; });
  // The cushion, from its front edge to the back rest: [z, y of its top, half width, thickness, wings].
  const base = [[0.235, 0.33, 0.19, 0.03, 0], [0.24, 0.35, 0.222, 0.05, 0], [0.225, 0.392, 0.238, 0.09, 0.006], [0.18, 0.418, 0.246, 0.115, 0.014], [0.08, 0.417, 0.25, 0.12, 0.028], [-0.05, 0.398, 0.252, 0.115, 0.038], [-0.18, 0.38, 0.246, 0.11, 0.036], [-0.29, 0.376, 0.236, 0.1, 0.02], [-0.33, 0.37, 0.225, 0.08, 0]];
  const smooth = (list, n) => { const d = list[0].length, c = curve(list.map((p, i) => [i, p[0]]), 1), t = Array.from({ length: n + 1 }, (_, i) => i / n * (list.length - 1)); return t.map(k => { const i = Math.min(list.length - 2, Math.floor(k)), f = k - i, P = j => list[clamp(j, 0, list.length - 1)]; return Array.from({ length: d }, (_, m) => { const [a, b, e, g] = [P(i - 1)[m], P(i)[m], P(i + 1)[m], P(i + 2)[m]]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f ** 3); }); }).filter(() => c); };
  out.push(loft('seat', TWEED, smooth(base, 30).map(([z, y, w, t, wing]) => ringOf(w, t * 0.42, t * 0.58, wing, 0.56).map(([a, b]) => [mid + a, y - t * 0.42 + b, z]))));
  // The back rest: [height along it, half width, thickness, wings]; it leans back by 21 degrees and narrows to the shoulders.
  const lean = 0.37, foot = [0.385, -0.3], up = [Math.cos(lean), -Math.sin(lean)], ahead = [Math.sin(lean), Math.cos(lean)], on = (d, f) => [foot[0] + up[0] * d + ahead[0] * f, foot[1] + up[1] * d + ahead[1] * f];
  const back = [[-0.05, 0.2, 0.09, 0], [-0.02, 0.232, 0.13, 0.01], [0.05, 0.252, 0.15, 0.03], [0.17, 0.26, 0.155, 0.05], [0.28, 0.254, 0.15, 0.05], [0.4, 0.226, 0.14, 0.034], [0.49, 0.192, 0.125, 0.016], [0.53, 0.176, 0.105, 0.004], [0.545, 0.15, 0.06, 0]];
  const bulge = d => 0.016 * Math.exp(-(((d - 0.13) / 0.11) ** 2)); // for the small of the back
  out.push(loft('seat', TWEED, smooth(back, 32).map(([d, w, t, wing]) => ringOf(w, t * 0.45 + bulge(d), t * 0.55, wing, 0.6).map(([a, b]) => { const [y, z] = on(d, b); return [mid + a, y, z]; }))));
  const head = [[0.558, 0.13, 0.05, 0], [0.564, 0.152, 0.082, 0.004], [0.595, 0.155, 0.098, 0.01], [0.66, 0.136, 0.098, 0.01], [0.73, 0.113, 0.088, 0.006], [0.768, 0.095, 0.064, 0], [0.777, 0.07, 0.03, 0]];
  out.push(loft('seat', TWEED, smooth(head, 20).map(([d, w, t, wing]) => ringOf(w, t * 0.5 + 0.012, t * 0.5 - 0.012, wing, 0.62).map(([a, b]) => { const [y, z] = on(d, b); return [mid + a, y, z]; }))));
  for (const e of [-0.075, 0.075]) { const p = d => { const [y, z] = on(d, 0); return [mid + e, y, z]; }; out.push(pipe('seat post', STEEL, [p(0.52), p(0.57)], 0.0055, { seg: 8, smooth: 1 }), round('seat post', BLACK, stand(p(0.541), [0, up[0], up[1]]), [[13, 0], [12, 6], [0, 6]].map(q => mm(...q)), 16)); }
  // Seams: where the wings begin, and across under the shoulders.
  for (const e of [-1, 1]) out.push(pipe('seat lines', SEAM, smooth(back, 24).slice(3, 22).map(([d, w, t, wing]) => { const u = 0.93, [y, z] = on(d, (t * 0.45 + bulge(d) + wing * u ** 2.6) * 0.72); return [mid + e * w * 0.985, y, z]; }), 0.0014, { seg: 5, smooth: 1 }));
  // The black shell at the side of the cushion with its lever, on both sides of the seat; rails under it.
  for (const e of [-1, 1]) {
    const x = mid + e * 0.262, side = curve([[0.2, 0.3], [0.1, 0.31], [-0.08, 0.33], [-0.26, 0.36], [-0.36, 0.42], [-0.395, 0.4], [-0.36, 0.3], [-0.2, 0.25], [0.1, 0.238], [0.21, 0.255]], 48, { closed: true, tension: 0.4 });
    out.push(pillow('seat shell', SATIN, side, 0.024, (z, y, h) => [x + e * h, y, z], { rings: 5, edge: 0.22, way: [e, 0, 0], under: 0.03 }));
    if (e === s) out.push(soft('seat lever', BLACK, stand([x + e * 0.03, 0.335, -0.2], [e, 0, 0], [0, 0.95, -0.3]), [96, 26, 12], 5, 3));
    out.push(soft('seat rail', STEEL, stand([mid + e * 0.19, FLOOR + 0.022, -0.06], [0, 1, 0], [0, 0, 1]), [34, 520, 26], 3));
  }
  return out.flat();
}

/** The bench: two shaped seats with a flat piece between them, its back rest in panels. */
function bench({ TWEED, SEAM, BLACK, TRIM }) {
  const out = [], NX = 56, xs = Array.from({ length: NX + 1 }, (_, k) => -0.655 + 1.31 * k / NX), dent = x => Math.exp(-(((Math.abs(x) - 0.315) / 0.15) ** 4)), groove = (x, list) => list.reduce((s, a) => s - 0.016 * Math.exp(-(((Math.abs(x) - a) / 0.009) ** 2)), 0), round_ = x => 0.05 * ease((Math.abs(x) - 0.58) / 0.075);
  const seat = [[-0.75, 0.24, 0], [-0.735, 0.33, 0.1], [-0.745, 0.385, 0.4], [-0.79, 0.415, 0.7], [-0.88, 0.412, 1], [-0.98, 0.396, 1], [-1.08, 0.382, 1], [-1.16, 0.375, 0.6]];
  out.push(facing(sheet('bench', TWEED, curve(seat, 26).map(([z, y, k]) => xs.map(x => [x, y - 0.05 * k * dent(x) + groove(x, [0.105, 0.5]) * k - round_(x) * k, z - (1 - k) * 0.03 * dent(x) * -1]))), [0, 1, 0.3]));
  const back = [[0.36, -1.12, 0.4], [0.42, -1.115, 0.8], [0.52, -1.14, 1], [0.64, -1.175, 1], [0.76, -1.208, 1], [0.86, -1.235, 0.8], [0.905, -1.262, 0.4], [0.912, -1.3, 0], [0.9, -1.33, 0]];
  out.push(facing(sheet('bench', TWEED, curve(back, 34).map(([y, z, k]) => xs.map(x => { const line = Math.abs(x) > 0.125 && Math.abs(x) < 0.5 ? 0.012 * Math.exp(-(((y - 0.69) / 0.008) ** 2)) : 0; return [x, y - round_(x) * 0.5 * (1 - k), z - 0.035 * k * dent(x) + groove(x, [0.125, 0.505]) * k - line - round_(x) * 0.8]; }))), [0, 0.2, 1]));
  for (const s of [-1, 1]) for (const a of [0.105, 0.5]) out.push(pipe('bench lines', SEAM, curve(seat, 26).slice(5, 24).map(([z, y, k]) => [s * a, y - 0.05 * k * dent(a) - 0.01 * k, z]), 0.0013, { seg: 4, smooth: 1 }));
  for (const s of [-1, 1]) { const F = stand([s * 0.16, 0.395, -1.0], [0, 0.9, 0.3], [0, 0, 1]); out.push(soft('buckle', BLACK, F, [28, 70, 18], 4), printed(soft('buckle', print('buckle'), move(F, 0, 22, 9.4), [18, 16, 2], 1), move(F, 0, 22), 20, 18)); }
  out.push(facing(sheet('bench', TRIM, [[[-0.68, 0.9, -1.34], [0.68, 0.9, -1.34]], [[-0.68, 0.2, -1.16], [0.68, 0.2, -1.16]]]), [0, 0, 1]));
  return out.flat();
}

/** Mirror, sun visors, reading lamp, grips. */
function overhead({ ROOF, BLACK, SATIN, METAL, SEAM, CHROME }) {
  const out = [], M = stand([0, 1.128, 0.105], [-0.3, -0.12, -1]), shape = (k, z) => curve([[122, 6], [118, 28], [60, 33], [-60, 33], [-118, 28], [-122, 6], [-116, -24], [-60, -31], [60, -31], [116, -24]].map(([a, b]) => mm(a * k, b * k)), 48, { closed: true, tension: 0.35 }).map(([a, b]) => apply(M, [a, b, z * MM]));
  out.push(loft('mirror case', SATIN, [shape(0.55, -34), shape(0.86, -24), shape(0.98, -8), shape(1, 0), shape(0.985, 3)]));
  const glass = shape(0.955, 3.6), c = apply(M, [0, 0, 3.6 * MM]); out.push({ ...facing(sheet('mirror glass', CHROME, [[...glass, glass[0]], [...glass, glass[0]].map(p => mix(p, c, 0.5)), [...glass, glass[0]].map(() => c)]), [0, 0, -1]), name: 'mirror' });
  out.push(pipe('mirror case', BLACK, [apply(M, mm(0, 14, -28)), [0.004, 1.17, 0.135], [0.002, 1.197, 0.122]], 0.0065, { seg: 9 }), soft('mirror case', BLACK, stand([0, 1.198, 0.108], [0, -1, -0.25]), [46, 60, 12], 5, 3));
  for (const s of [-1, 1]) { const V = stand([s * 0.315, 1.212, -0.03], [0, -1, -0.02], [0, 0, 1]); out.push(soft('visor', ROOF, V, [400, 152, 17], 7, 3), soft('visor', BLACK, move(V, s * -172, 62, 0), [36, 14, 14], 4, 2), pipe('visor lines', SEAM, [[-196, 72], [196, 72], [196, -70], [-196, -70], [-196, 72]].map(p => apply(V, mm(...p, 3))), 0.001, { seg: 4, smooth: 1 })); }
  const R = stand([0, 1.228, -0.13], [0, -1, 0], [0, 0, 1]); out.push(soft('lamp', SATIN, move(R, 0, 0, 5), [118, 74, 18], 6, 3), soft('lamp', [0, [0.82, 0.82, 0.78]], move(R, 0, 8, 13), [76, 38, 5], 2), ...[-1, 1].map(s => soft('lamp', BLACK, move(R, s * 24, -24, 14), [22, 9, 5], 2)));
  const G = [[0.505, 1.176, -0.42], [0.488, 1.158, -0.385], [0.485, 1.153, -0.3], [0.488, 1.158, -0.215], [0.505, 1.176, -0.18]]; out.push(pipe('grip', SATIN, G, 0.009, { seg: 10 }));
  return out.flat();
}

/** A front belt at the pillar behind the door, with its buckle beside the seat. */
function belt({ WEB, BLACK, STEEL }) {
  const out = [], run = curve([[0.63, 1.075, -0.6], [0.655, 0.98, -0.57], [0.672, 0.8, -0.54], [0.672, 0.6, -0.52], [0.66, 0.4, -0.49], [0.645, 0.27, -0.46]], 18), wide = 0.0235;
  out.push(facing(sheet('belt', WEB, run.map(([x, y, z]) => [[x, y, z + wide], [x - 0.0015, y, z], [x, y, z - wide]])), [-1, 0, 0]), soft('belt', BLACK, stand([0.632, 1.08, -0.602], [-1, -0.4, 0.1]), [70, 44, 18], 6, 3), soft('belt', STEEL, stand([0.664, 0.7, -0.532], [-1, 0, 0.1]), [56, 30, 3.4], 1.4), soft('belt', BLACK, stand([0.662, 0.73, -0.535], [-1, 0, 0.1]), [58, 24, 11], 4), soft('belt', BLACK, stand([0.643, 0.262, -0.458], [-0.3, 1, 0]), [44, 26, 8], 2));
  const F = stand([0.112, 0.43, -0.29], [-0.1, 0.95, 0.35], [0, 0, 1]); out.push(soft('buckle', BLACK, move(F, 0, 0, -30), [22, 30, 80], 4), printed(soft('buckle', print('buckle'), move(F, 0, 0, 10), [15, 22, 3], 1.2), F, 17, 24));
  return out.flat();
}
