// The Ford GT's steering wheel: nearly square, a thick rim in suede, a frame of carbon with two groups of switches around a tall cushion. Read off a photo from straight ahead (docs/ford-gt-cabin.md).
// In millimetres in the plane of the wheel: x to the driver's right, y up, z towards the driver, 0 in the middle of the rim.
import { both, flat, melt, skin, steep } from '../implicit.mjs';
import { CLOTH, thin } from '../detailed-car.mjs';
import { TILES } from '../../app/src/core/cloth-kinds.js';
import { joined, pipe, plate, round } from '../gt40/kit.mjs';
import { MM, apply, block, curve, ease, loft, move, outline, printed, soft as cushion } from '../silvia/shapes.mjs';

const mm = (...l) => l.map(v => v * MM), g = r => [r, r, r], turned = half => [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
/** The middle line of the rim, right half from the top, and how thick it is: wider than tall, flat above and below. */
const RIM = curve(turned([[0, 147], [34, 146], [66, 142], [100, 121], [131, 84], [153, 36], [161, -8], [155, -54], [134, -96], [106, -130], [84, -143], [44, -146.5], [0, -147]]), 160, { closed: true, tension: 0.5 }), TUBE = 15.5;
const AIRBAG = curve(turned([[0, 71], [28, 70], [41, 67.5], [54, 56], [69, 38], [77.5, 6], [73, -20], [60, -44], [47, -63], [37, -69], [20, -71], [0, -71.5]]), 130, { closed: true, tension: 0.35 }).map(([x, y]) => [x, y - 8]);
/** The carbon around it: arms at the top for the first switches, a field at each side, a bow below. */
const FRAME = curve(turned([[0, 60], [40, 62], [76, 66], [92, 60], [95, 46], [88, 30], [92, 23], [118, 19], [133, 8], [138, -12], [136, -32], [126, -47], [104, -59], [78, -69], [50, -80], [26, -87], [0, -89]]), 200, { closed: true, tension: 0.3 }).map(([x, y]) => [x, y - 8]);

const rimLine = flat(RIM), bag = flat(AIRBAG), frame = flat(FRAME), known = new Map();
const at = (f, n) => (x, y) => { const k = ((x + 512) * 4 * 8192 + (y + 512) * 4) * 4 + n; let v = known.get(k); if (v === undefined) { v = f(x, y); if (Number.isInteger(x * 2) && Number.isInteger(y * 2)) known.set(k, v); } return v; };
const rimAt = at(rimLine, 0), bagAt = at(bag, 1), frameAt = at(frame, 2);
const tube = (x, y, z) => Math.hypot(Math.abs(rimAt(x, y)), z * 0.94) - TUBE;
/** The cushion is a shallow dome with a raised field in its middle; the frame lies lower and falls back to the rim. */
const dome = (x, y) => 25 - 9 * ease(Math.hypot(x, (y + 8) * 1.05) / 86) + 1.6 * ease((54 - Math.hypot(x * 0.9, (y - 14) * 1.5)) / 26);
const deck = (x, y) => 12 - 9 * ease((Math.abs(x) - 84) / 52);
const shapes = {
  rim: (x, y, z) => { const t = tube(x, y, z), a = Math.abs(x); if (a < 92 || y > 40 || y < -74) return t; const arm = both(both(frameAt(x, y) - 5, both(z - deck(x, y) + 2.4, -20 - z, 5), 9), 104 - a, 4); return melt(t, arm, 24); },
  cushion: (x, y, z) => both(both(bagAt(x, y) + 0.8, z - dome(x, y), 9), -2 - z, 2),
  frame: (x, y, z) => both(both(both(frameAt(x, y), z - deck(x, y), 3.4), -9 - z, 2), both(-bagAt(x, y) + 0.6, TUBE + 0.4 - Math.abs(rimAt(x, y)) * 1, 1), 1),
};
function made(node, [mat, col], f, low, high, step, share, error) {
  const s = skin(f, low, high, step), nor = s.pos.map(p => { const n = steep(f, p), l = Math.hypot(...n) || 1; return n.map(v => v / l); });
  return thin({ node, mat, col, pos: Float32Array.from(s.pos.flat().map(v => v * MM)), nor: Float32Array.from(nor.flat()), idx: Uint32Array.from(s.idx) }, share, { error });
}
/** The pattern lies flat on what faces the driver, and along the rim elsewhere. */
function covered(bit, wide) {
  const pos = [], nor = [], uv = [], idx = [], seen = new Map();
  for (let t = 0; t < bit.idx.length; t += 3) {
    const c = [0, 1, 2].map(j => bit.idx[t + j]), p = c.map(i => [0, 1, 2].map(j => bit.pos[i * 3 + j] / MM)), n = [0, 1, 2].map(j => Math.abs(c.reduce((s, i) => s + bit.nor[i * 3 + j], 0))), a = n[2] >= Math.max(n[0], n[1]) * 0.8 ? [0, 1] : n[0] > n[1] ? [2, 1] : [0, 2];
    c.forEach((i, j) => { const u = a.map(k => (p[j][k] / wide + 8) / TILES), k = `${i} ${a}`; if (!seen.has(k)) { seen.set(k, pos.length); pos.push([...bit.pos.subarray(i * 3, i * 3 + 3)]); nor.push([...bit.nor.subarray(i * 3, i * 3 + 3)]); uv.push(u); } idx.push(seen.get(k)); });
  }
  return { ...bit, pos, nor, uv, idx: Uint32Array.from(idx), tiles: true };
}
const placed = (p, F) => { const o = apply(F, [0, 0, 0]); return { ...p, pos: p.pos.map(q => apply(F, q)), nor: p.nor.map(n => apply(F, n).map((v, j) => v - o[j])) }; };

/** F: the wheel's plane in the car, its z towards the driver. look: LOOK of cabin.mjs; print: a picture's look. */
export function wheel(F, { BLACK, DARK, GLOSS, SATIN, THREAD, CARBON }, print) {
  const B = 184, out = [covered(made('wheel rim', [CLOTH.nap, g(0.2)], shapes.rim, [-B, -B + 16, -24], [B, B - 16, 20], 2, 0.12, 0.0004), 90), covered(made('wheel cushion', [CLOTH.leather, g(0.115)], shapes.cushion, [-84, -84, -6], [84, 70, 32], 2, 0.12, 0.00025), 108), covered(made('wheel frame', CARBON, shapes.frame, [-144, -102, -14], [144, 64, 18], 2, 0.16, 0.0003), 26)].map(p => placed(p, F));
  // The gap around the cushion, and what is behind everything.
  out.push(plate('wheel back', DARK, move(F, 0, 0, -6), FRAME.map(([x, y]) => mm(x * 0.96, y * 0.96)), 5 * MM), loft('wheel back', BLACK, [[-9, 1], [-26, 0.82], [-44, 0.6], [-60, 0.5]].map(([z, k]) => AIRBAG.filter((_, i) => i % 4 === 0).map(([x, y]) => apply(F, mm(x * k, y * k, z))))));
  // Thread along the inside of the rim, left open where the frame joins; seams across it.
  const N = RIM.length, inward = i => { const a = RIM[(i + N - 1) % N], b = RIM[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; return n[0] * RIM[i][0] + n[1] * RIM[i][1] > 0 ? n.map(v => -v) : n; }, onRim = (i, q, r) => { const [x, y] = RIM[((i % N) + N) % N], n = inward(((i % N) + N) % N); return apply(F, mm(x + n[0] * Math.cos(q) * r, y + n[1] * Math.cos(q) * r, Math.sin(q) * r)); };
  const even = curve([...RIM], 190, { closed: true }), threads = []; even.forEach(([x, y], i) => { const m = RIM.reduce((a, p, k) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(RIM[a][0] - x, RIM[a][1] - y) ? k : a), 0), n = inward(m), [x2, y2] = even[(i + 1) % even.length]; if (Math.abs(x) > 120 && y < 30 && y > -72) return; for (const s of [0, 1]) { const q = s ? 0.34 : 0.1, a = [x, y].map((v, j) => v + n[j] * Math.cos(q) * (TUBE + 0.2)), b = [x + (x2 - x) * 0.7, y + (y2 - y) * 0.7].map((v, j) => v + n[j] * Math.cos(0.22) * (TUBE + 0.2)); threads.push(...pipe('wheel stitch', THREAD, [apply(F, mm(...a, Math.sin(q) * TUBE)), apply(F, mm(...b, Math.sin(0.22) * TUBE))], 0.00045, { seg: 3, smooth: 1 })); } });
  out.push(joined(threads));
  const near = (x, y) => RIM.reduce((a, p, k) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(RIM[a][0] - x, RIM[a][1] - y) ? k : a), 0); for (const [x, y] of [[112, 108], [-112, 108], [118, -116], [-118, -116]]) { const i = near(x, y); out.push(pipe('wheel stitch', [BLACK[0], g(0.035)], Array.from({ length: 19 }, (_, k) => onRim(i, k / 18 * 2 * Math.PI, TUBE + 0.05)), 0.0008, { seg: 4, smooth: 1 })); }
  // The row of shift lights: a black glassy strip in the upper part of the rim.
  const lights = [[-62, 0.35], [62, 0.35]], row = k => Array.from({ length: 25 }, (_, i) => { const x = lights[0][0] + (lights[1][0] - lights[0][0]) * i / 24; return onRim(near(x, 145), k, TUBE + 1.1); }); out.push(rowsOf([row(0.28), row(0.5), row(0.72), row(0.94)], GLOSS, F));

  // GT, pressed into the cushion.
  const Z = (x, y) => apply(F, mm(x, y, dome(x, y) - 0.15)), ink = [BLACK[0], g(0.045)], draw = l => out.push(pipe('wheel mark', ink, curve(l, Math.max(4, l.length * 3), { tension: 0.1 }).map(p => Z(...p)), 0.00075, { seg: 5, smooth: 1 })), slant = ([x, y]) => [x + y * 0.28, y + 16];
  for (const l of [[[-1, 9], [-28, 9], [-34, 4], [-34, -5], [-29, -9], [-4, -9], [-4, 1], [-18, 1]], [[-3, 5.4], [-26, 5.4], [-29.6, 2], [-29.6, -3], [-26, -5.4], [-8, -5.4], [-8, -2.4], [-18, -2.4]], [[3, 9], [36, 9]], [[3, 5.4], [13, 5.4], [13, -9]], [[18, -9], [18, 5.4], [34, 5.4]]]) draw(l.map(slant));
  out.push({ ...rowsOf([-25, -22, -19].map(y => Array.from({ length: 9 }, (_, i) => Z(-17 + i * 4.25, y).map((v, j) => v + F.elements[8 + j] * 0.0003))), print('airbag'), F), uv: [1, 0.5, 0].flatMap(v => Array.from({ length: 9 }, (_, i) => [i / 8, v])) });

  // Switches, the same places left and right; h: how high the frame is there.
  const Y = -8, ballAt = (x, y, r = 6.6) => { const z = deck(x, y); out.push(round('wheel switch', SATIN, move(F, x, y, z - 1), [[r + 1.7, 0], [r + 1.3, 2], [r, 2.2]].map(p => mm(...p)), 20), round('wheel switch', GLOSS, move(F, x, y, z), [[r, 0], [r * 0.99, 2], [r * 0.86, 4.4], [r * 0.5, 6.2], [0, 6.8]].map(p => mm(...p)), 20)); };
  const tag = (name, x, y, w, h, r = 2, z = 2.2, lean = 0) => { const P = move(F, x, y, deck(x, y), lean, 0, Math.sign(x) * 0.07); out.push(plate('wheel switch', BLACK, move(P, 0, 0, z - 1.6), outline(w, h, r, 3), 4 * MM, { bevel: 0.9 * MM, steps: 2 }), printed(plate('wheel switch', print(name), move(P, 0, 0, z + 0.2), outline(w - 1.6, h - 1.6, r * 0.8, 3), 1 * MM), P, w - 1.6, h - 1.6)); };
  for (const s of [-1, 1]) {
    const n = s < 0 ? 'l' : 'r';
    ballAt(s * 82, 59 + Y, 6.2); tag(`w_top_${n}`, s * 68.5, 58 + Y, 12, 11, 1.6, 1);
    // The drum with the milled end: drive mode on the left, wipers on the right.
    const A = move(F, s * 86, 35 + Y, 13, 0, 0, s * Math.PI / 2); out.push(round('wheel drum', BLACK, A, [[11.4, -5], [11.4, 10], [10.6, 11]].map(p => mm(...p)), 30), round('wheel drum', SATIN, A, [[10.4, 11], [12.6, 12], [12.6, 26], [11.4, 27.6], [0, 28]].map(p => mm(...p)), 30)); for (let i = 0; i < 20; i++) { const q = i / 20 * 2 * Math.PI; out.push(block('wheel drum', SATIN, move(A, Math.cos(q) * 12.9, Math.sin(q) * 12.9, 19, q), [1.4, 1.9, 13])); }
    { const T = move(F, s * 89, 35 + Y, 24.3); out.push(printed(plate('wheel print', print(`w_drum_${n}`), T, outline(20, 8.6, 1, 2), 0.7 * MM), T, 20, 8.6)); }
    tag(`w_arrow_${n}`, s * 110, 9 + Y, 25, 11.5, 3); ballAt(s * 91, 9 + Y);
    tag(`w_keys_${n}`, s * 106, -15 + Y, 42, 24, 5, 3.4); tag(`w_keymid_${n}`, s * 106, -15 + Y, 13.4, 25.6, 1.4, 5);
    tag(`w_low_${n}`, s * 96.5, -40.5 + Y, 30, 9.4, 2, 1); ballAt(s * 115.5, -40.5 + Y, 6.4); ballAt(s * 77.5, -41.5 + Y, 6.4);
  }
  // The paddles: tall, curved with the rim, cut through like a ladder.
  for (const s of [-1, 1]) {
    const shape = curve([[88, 74], [112, 76], [124, 66], [136, 30], [141, -10], [138, -50], [128, -84], [118, -92], [106, -86], [103, -60], [101, -10], [97, 40]].map(([x, y]) => mm(s * x, y + Y)), 90, { closed: true, tension: 0.35 }), slots = Array.from({ length: 11 }, (_, i) => { const y = 42 - i * 10.4, mid = 119.5 + 3 * Math.cos((y + 10) / 40) * 0.6; return outline(20 - Math.abs(y + 10) * 0.05, 4.6, 2, 2, [s * mid, y + Y]); });
    const P = move(F, 0, 0, -44, 0, 0, s * 0.02); out.push(plate('paddle', SATIN, P, shape, 5 * MM, { holes: slots, bevel: 1.2 * MM, steps: 2 }), printed(plate('wheel print', print(s > 0 ? 'plus' : 'minus'), move(P, s * 108, 62 + Y, 2.7), outline(10, 10, 1, 2), 0.5 * MM), move(P, s * 108, 62 + Y), 10, 10), cushion('paddle', BLACK, move(P, s * 86, 0, -6), [60, 34, 7], 3));
  }
  return out;
}
/** A strip through rows of points, its light side to the driver. */
function rowsOf(rows, [mat, col, shown], F) {
  const e = F.elements, way = [e[8], e[9], e[10]], w = rows[0].length, pos = rows.flat(), idx = []; for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < w - 1; c++) { const a = r * w + c; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const [a, b, c] = [pos[0], pos[1], pos[w]], u = b.map((v, j) => v - a[j]), v = c.map((q, j) => q - a[j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], good = n.reduce((s, q, j) => s + q * way[j], 0) > 0;
  return { node: shown ? 'wheel print' : 'shift lights', mat, col, ...(shown && { shown }), pos, nor: pos.map(() => way), uv: pos.map(() => [0, 0]), idx: Uint32Array.from(good ? idx : idx.map((_, k, l) => l[k - k % 3 + 2 - k % 3])) };
}
