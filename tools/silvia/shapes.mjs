// Shapes for the inside of the Silvia, on top of tools/gt40/kit.mjs: in metres, x to the left, y up, z forward; sizes of small things in millimetres.
import { CatmullRomCurve3, Matrix4, Vector3 } from 'three';
import { box, joined, pad, piece, plate, rounded, sheet, stand } from '../gt40/kit.mjs';

export const MM = 0.001, mm = (...l) => l.map(v => v * MM);
/** A frame moved and turned within itself: millimetres and radians. */
export const move = (m, x, y, z = 0, turn = 0, tip = 0, lean = 0) => { const t = new Matrix4().makeTranslation(x * MM, y * MM, z * MM); if (turn) t.multiply(new Matrix4().makeRotationZ(turn)); if (tip) t.multiply(new Matrix4().makeRotationX(tip)); if (lean) t.multiply(new Matrix4().makeRotationY(lean)); return m.clone().multiply(t); };
export const apply = (m, [x, y, z]) => { const e = m.elements; return [0, 1, 2].map(j => e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]); };
export const outline = (w, h, r, n = 3, mid = [0, 0]) => rounded(w * MM, h * MM, r * MM, n, mm(...mid));
/** A block with soft edges, and one with hard ones. */
export const soft = (node, look, at, size, r = 1.5, steps = 2) => pad(node, look, at, mm(...size), r * MM, steps);
export const block = (node, look, at, size) => box(node, look, at, mm(...size));
/** A drawing laid on a piece, straight from the front of `frame`: w x h millimetres around its middle. */
export const printed = (p, frame, w, h) => { const back = frame.clone().invert(); return { ...p, uv: p.pos.map(q => { const [x, y] = apply(back, q); return [0.5 + x / MM / w, 0.5 - y / MM / h]; }) }; };

/** Even steps along a smooth line through points of any dimension. */
export function curve(points, n, { closed = false, tension = 0.5 } = {}) {
  const c = new CatmullRomCurve3(points.map(p => new Vector3(p[0], p[1], p[2] || 0)), closed, 'catmullrom', tension), d = points[0].length;
  c.arcLengthDivisions = 400;
  return Array.from({ length: closed ? n : n + 1 }, (_, i) => c.getPointAt(i / n).toArray().slice(0, d));
}
export const mix = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = t => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** A value from a table [[at, value], ...], smooth in between. */
export const table = list => at => { if (at <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (at <= list[i][0]) { const t = ease((at - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return list[i - 1][1] + (list[i][1] - list[i - 1][1]) * t; } return list.at(-1)[1]; };

/** The piece with its light side towards `way`. */
export function facing(p, way) {
  let sum = 0;
  for (let k = 0; k < p.idx.length; k += 3) {
    const [a, b, c] = [0, 1, 2].map(j => p.pos[p.idx[k + j]]), e = b.map((v, j) => v - a[j]), f = c.map((v, j) => v - a[j]);
    sum += (e[1] * f[2] - e[2] * f[1]) * way[0] + (e[2] * f[0] - e[0] * f[2]) * way[1] + (e[0] * f[1] - e[1] * f[0]) * way[2];
  }
  return sum >= 0 ? p : { ...p, nor: p.nor.map(n => n.map(v => -v)), idx: p.idx.map((_, k, a) => a[k - k % 3 + 2 - k % 3]) };
}

/** A cushion inside a closed line that can be seen whole from its middle. at(u, v, h): the place in the car, h: how far it stands out. edge: how much of the way to the middle its round side takes. */
export function pillow(node, look, line, high, at, { rings = 7, edge = 0.3, middle, power = 2.2, way = [0, 0.2, -1], under = 0 } = {}) {
  const mid = middle || [0, 1].map(j => line.reduce((s, p) => s + p[j], 0) / line.length), loop = [...line, line[0]], rows = [];
  if (under) rows.push(loop.map(p => at(p[0], p[1], -under)));
  for (let r = 0; r <= rings; r++) {
    const t = r / rings, in_ = t < 0.65 ? edge * (1 - Math.cos(t / 0.65 * Math.PI / 2)) : edge + (1 - edge) * ((t - 0.65) / 0.35), h = high * (1 - (1 - Math.min(1, in_ / edge)) ** power);
    rows.push(loop.map(p => at(...mix(p, mid, in_), h)));
  }
  return facing(sheet(node, look, rows), way);
}
/** A skin through closed outlines, each a list of points; caps: closed at both ends. */
export function loft(node, look, rings, { caps = true } = {}) {
  const out = [sheet(node, look, rings.map(r => [...r, r[0]]))];
  if (caps) for (const [r, back] of [[rings[0], false], [rings.at(-1), true]]) { const mid = [0, 1, 2].map(j => r.reduce((s, q) => s + q[j], 0) / r.length), loop = [...r, r[0]]; out.push(sheet(node, look, back ? [loop, loop.map(() => mid)] : [loop.map(() => mid), loop])); }
  const p = joined(out), all = p.pos, mid = [0, 1, 2].map(j => all.reduce((s, q) => s + q[j], 0) / all.length);
  let sum = 0; // outwards
  for (let i = 0; i < all.length; i++) sum += all[i].reduce((s, v, j) => s + (v - mid[j]) * p.nor[i][j], 0);
  return sum >= 0 ? p : { ...p, nor: p.nor.map(n => n.map(v => -v)), idx: p.idx.map((_, k, a) => a[k - k % 3 + 2 - k % 3]) };
}
export const oval = (m, a, b, n = 16, square = 1) => Array.from({ length: n }, (_, i) => { const t = -i / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = v => Math.sign(v) * Math.abs(v) ** square; return apply(m, [a * MM * k(c), b * MM * k(s), 0]); });

/** An air vent: frame, dark hole, slats, upright vanes and the knob on the middle slat. at: its frame, sizes in millimetres. */
export function vent(at, w, h, look, { r = 10, rim = 5, slats = 5, vanes = 6, knob = true, deep = 14, upright = false } = {}) {
  const { FRAME, SLAT, HOLE } = look, out = [plate('vent', FRAME, move(at, 0, 0, 1), outline(w, h, r, 5), 9 * MM, { holes: [outline(w - rim * 2, h - rim * 2, Math.max(1, r - rim), 4)], bevel: 1.8 * MM, steps: 2 }), block('vent', HOLE, move(at, 0, 0, -deep), [w - rim, h - rim, 1])];
  const a = w - rim * 2, b = h - rim * 2, [long, tall] = upright ? [b, a] : [a, b], turn = upright ? Math.PI / 2 : 0, m = move(at, 0, 0, 0, turn);
  for (const s of [-1, 1]) { out.push(block('vent', HOLE, move(m, 0, s * tall / 2, -deep / 2), [long, 1, deep])); out.push(block('vent', HOLE, move(m, s * long / 2, 0, -deep / 2), [1, tall, deep])); }
  for (let i = 0; i < slats; i++) { const y = (i - (slats - 1) / 2) * tall / slats, short = Math.abs(y) > tall / 2 - (r - rim) ? (r - rim) * 1.1 : 0; out.push(soft('vent slats', SLAT, move(m, 0, y, -1.5, 0, upright ? 0 : 0.32), [long - short, 1.7, 9], 0.8, 1)); }
  for (let i = 0; i < vanes; i++) out.push(block('vent slats', HOLE, move(m, (i - (vanes - 1) / 2) * long / vanes, 0, -9), [1, tall, 6]));
  if (knob) out.push(soft('vent slats', SLAT, move(m, 0, slats % 2 ? 0 : tall / slats / 2, 3.4), [17, 6, 5], 1.8));
  return out;
}
export { stand };
