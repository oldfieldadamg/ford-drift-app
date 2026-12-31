// The Silvia's steering wheel: the leather one of the K's, three spokes. Its shape was read off a photo from straight ahead (docs/silvia-s13.md); a slanted one makes the pad lopsided.
// In millimetres in the plane of the wheel: x to the driver's right, y up, z towards the driver, 0 in the middle of the rim.
import { both, flat, melt, skin, steep } from '../implicit.mjs';
import { CLOTH, thin } from '../detailed-car.mjs';
import { TILES } from '../../app/src/core/cloth-kinds.js';
import { joined, pipe, round } from '../gt40/kit.mjs';
import { MM, apply, curve, ease, loft, move, oval, printed, soft as cushion, table } from './shapes.mjs';

const mm = (...l) => l.map(v => v * MM), g = r => [r, r, r];
/** Middle of the rim and how thick it is: 380 mm across, 30 mm thick. */
const RIM = 175, TUBE = 15;
const HIDE = [CLOTH.leather, g(0.072)], PAD = [CLOTH.leather, g(0.09)];

// ---- Pad and spokes as one body, seen from ahead: right half from the top, the left one is its mirror.
const HALF = [[0, 52.4], [15.4, 51.4], [33, 46.6], [55, 34], [77, 21], [99, 9.6], [122, -0.2], [139, -2.6], [154, -1], [166, 2], [165, -30], [153, -65], [139, -61], [117, -53.4], [98, -47.8], [80, -46], [64, -48.8], [51, -59], [42.6, -75], [38.4, -92], [36.4, -115], [35.6, -134], [37, -152], [41, -162], [0, -167]];
const line = curve([...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 220, { closed: true, tension: 0.4 }), far = flat(line), columns = new Map();
/** The same column of a grid is asked for again and again. */
const around = (x, y) => { const k = (x + 512) * 4096 + y + 512; let v = columns.get(k); if (v === undefined) { v = far(x, y); if (Number.isInteger(x * 2) && Number.isInteger(y * 2)) columns.set(k, v); } return v; };
/** Below 0 in the pad, above 0 in the leather of the spokes: the seams at the sides bow outwards, the lower one is straight. */
const SIDE = table([[-60, 116.2], [-40, 121.4], [-20, 124], [0, 122.6], [12, 121]]);
const seam = (x, y) => Math.max(Math.abs(x) - SIDE(y), -115.8 - y);
/** How far the front stands out: a flat dome over the middle, a hollow for the thumbs before the rim. */
const front = (x, y) => { const r = Math.hypot(x, y * 1.05), dome = 19 - 11 * ease((r - 24) / 120); return dome - 4.5 * Math.exp(-(((r - 141) / 15) ** 2)); };
const back = (x, y) => -13 - 19 * ease((112 - Math.hypot(x, y * 1.1)) / 46);
/** How round the edge is: wide along the top of the pad, tighter below. */
const soft = (x, y) => 17 + 19 * ease((y + 16) / 36) * ease((132 - Math.abs(x)) / 30);
const body = (x, y, z) => { const a = around(x, y); return a > 34 ? a : both(a, both(z - front(x, y), back(x, y) - z, 6), soft(x, y)); };
const torus = (x, y, z) => { const b = Math.hypot(x, y) - RIM; return Math.hypot(b, z) - TUBE; };
const GAP = 0.45, CUT = 3;
const shapes = {
  leather: (x, y, z) => { const t = torus(x, y, z), s = seam(x, y); return s < -12 && t > 6 ? 6 : melt(t, both(body(x, y, z), GAP - s, CUT), 30); },
  pad: (x, y, z) => both(both(body(x, y, z), seam(x, y) + GAP, CUT), -7 - z, 2),
  cover: (x, y, z) => both(both(body(x, y, z), seam(x, y) + GAP, CUT), z + 8, 2),
};

/** The squares the shapes are made from bend with the seams at the sides, or those come out ragged. */
const bent = (u, y) => { const a = Math.abs(u); return u + Math.sign(u) * (SIDE(y) - 123) * (a < 123 ? a / 123 : 1 - ease((a - 123) / 40)); };
/** Points and triangles of a formula as a bit of the car; look: its material. */
function made(node, [mat, col], f, low, high, step, share, error) {
  const s = skin((u, y, z) => f(bent(u, y), y, z), low, high, step), pos = s.pos.map(([u, y, z]) => [bent(u, y), y, z]), nor = pos.map(p => { const n = steep(f, p), l = Math.hypot(...n) || 1; return n.map(v => v / l); });
  const bit = { node, mat, col, pos: Float32Array.from(pos.flat().map(v => v * MM)), nor: Float32Array.from(nor.flat()), idx: Uint32Array.from(s.idx) };
  return thin(bit, share, { error });
}
/** The leather's grain follows the rim around and lies flat on pad and spokes. Triangle by triangle, so that a pattern never runs backwards through one. */
function grained(bit, wide = 70) {
  const ROUND = Math.round(2 * Math.PI * RIM / wide), OVER = 2 * Math.PI * TUBE / wide, pos = [], nor = [], uv = [], idx = [], known = new Map();
  for (let t = 0; t < bit.idx.length; t += 3) {
    const c = [0, 1, 2].map(j => bit.idx[t + j]), p = c.map(i => [0, 1, 2].map(j => bit.pos[i * 3 + j] / MM)), onRim = p.every(q => torus(...q) < 1.2);
    let at = p.map(([x, y, z]) => { const r = Math.hypot(x, y); return onRim ? [Math.atan2(y, x) / (2 * Math.PI) * ROUND, Math.atan2(z, r - RIM) / (2 * Math.PI) * OVER] : [x / wide, y / wide]; });
    if (onRim) at = at.map(([u, v]) => [u - ROUND * Math.round((u - at[0][0]) / ROUND), v - OVER * Math.round((v - at[0][1]) / OVER)]);
    at = at.map(([u, v]) => [(u + ROUND) / TILES, (v + 6) / TILES]);
    c.forEach((i, j) => { const k = `${i} ${at[j].map(v => Math.round(v * 65535))}`; if (!known.has(k)) { known.set(k, pos.length); pos.push([...bit.pos.subarray(i * 3, i * 3 + 3)]); nor.push([...bit.nor.subarray(i * 3, i * 3 + 3)]); uv.push(at[j]); } idx.push(known.get(k)); });
  }
  return { ...bit, pos, nor, uv, idx: Uint32Array.from(idx), tiles: true };
}
/** From the plane of the wheel into the car. */
const placed = (p, F) => { const o = apply(F, [0, 0, 0]); return { ...p, pos: p.pos.map(q => apply(F, q)), nor: p.nor.map(n => apply(F, n).map((v, j) => v - o[j])) }; };

/** F: the wheel's plane in the car, its z towards the driver. look: LOOK of cabin.mjs; print: a picture's look. */
export function wheel(F, { BLACK, DARK }, print) {
  const box = 196, leather = grained(made('wheel leather', HIDE, shapes.leather, [-box, -box, -30], [box, box, 30], 2, 0.12, 0.00022)), pad = grained(made('wheel pad', PAD, shapes.pad, [-134, -126, -12], [134, 62, 28], 2, 0.13, 0.0002));
  const cover = grained(made('wheel cover', PAD, shapes.cover, [-134, -126, -40], [134, 62, -4], 2, 0.05, 0.0006)), out = [leather, pad, cover].map(p => placed(p, F));
  for (const [x, y, w, h] of [[-123, -27, 7, 34], [123, -27, 7, 34], [0, -115.8, 56, 7]]) out.push(cushion('wheel seam', DARK, move(F, x, y, -4), [w, h, 13], 1, 1)); // what one sees in the gap of a seam
  // The thread that closes the leather along the inner edge, and the two seams across it.
  const bare = a => { const x = Math.cos(a) * 157, y = Math.sin(a) * 157; return around(x, y) > 12; }, on = (a, b, r) => { const q = RIM + Math.cos(b) * r; return apply(F, mm(Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * r)); };
  const STEP = 5.2 / 160, threads = [];
  for (let a = 0; a < 2 * Math.PI - STEP / 2; a += STEP) if (bare(a)) for (const s of [-1, 1]) threads.push(...pipe('wheel stitch', [BLACK[0], g(0.13)], [0, 1].map(t => on(a + s * STEP * (t - 0.5) * 0.9, Math.PI - 0.62 + t * 0.4, TUBE + 0.12)), 0.00045, { seg: 3, smooth: 1 }));
  out.push(joined(threads));
  for (const a of [-133.4, -46.2]) out.push(pipe('wheel stitch', [BLACK[0], g(0.025)], Array.from({ length: 21 }, (_, k) => on(a * Math.PI / 180, k / 20 * 2 * Math.PI, TUBE - 0.1)), 0.0006, { seg: 4, smooth: 1 }));
  // Badge: a dark glassy disc in a thin edge; the mark on it is printed.
  const B = move(F, 0, -5.3, front(0, -5.3) - 0.5), R = 16;
  out.push(round('wheel badge', BLACK, B, [[R + 2.4, -1], [R + 1.9, 0.5], [R + 0.9, 0.9], [R, 0.3]].map(p => mm(...p)), 44), printed(round('wheel badge', print('badge'), B, [[R, 0.2], [R - 1.2, 1], [R * 0.55, 1.35], [0, 1.45]].map(p => mm(...p)), 44), B, 2 * R, 2 * R));
  // The horn's mark, pressed into the pad.
  const H = (x, y) => apply(F, mm(x, -43.7 + y, front(x, -43.7 + y) - 0.12)), ink = [BLACK[0], g(0.03)], draw = l => out.push(pipe('wheel mark', ink, l.map(p => H(...p)), 0.0003, { seg: 4, smooth: 1 }));
  draw(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = v => Math.sign(v) * Math.abs(v) ** 0.5; return [7 * k(c), 3.8 * k(s)]; }));
  draw([[-3.6, 0.9], [-1.2, 0.9], [2.4, 2.1], [3.2, 0], [2.4, -2.1], [-1.2, -0.9], [-3.6, -0.9], [-3.6, 0.9]]);
  // Behind: the block over the column's end.
  out.push(loft('wheel hub', BLACK, [oval(move(F, 0, -8, -24), 58, 42, 28, 0.7), oval(move(F, 0, -8, -42), 55, 41, 28, 0.75), oval(move(F, 0, -8, -46), 49, 38, 28, 0.8), oval(move(F, 0, -4, -70), 36, 38, 28, 0.9)]));
  return out.flat(2);
}
