// A wheel for the small copies (simple-model.js). Thinning out a whole wheel tears its tyre first, the largest and plainest thing on it. So the tyre is a round one made here, in the size of the model's, and all triangles go into what one sees of the rim.
import { TYRES, tyreIn } from '../render/tyre-fit.js';
import { calm, less, plainer, turned } from './fewer-looks.js';
import { withPoints } from './lighter.js';
import { readPart } from './model.js';
import { seenFrom } from './seen.js';

const PLAIN = 0, METAL = 10, RUBBER = [17, 17, 18], DARK = [5, 5, 6];
const NEAR = { rim: 420, whole: 620, round: 26 }, FAR = { whole: 120, round: 14 }; // triangles, and corners of the tyre
/** The tyre from its outer edge on the rim to the inner one: [share of half its width, share of the sidewall's height]. */
const WALL = [[0.9, 0], [1, 0.5], [0.93, 0.88], [0.78, 1], [-0.78, 1], [-0.95, 0.8]], THIN = [[0.95, 0], [0.9, 1], [-0.9, 1]];

/** model: { id, meta, buffer }, p: the wheel's part in meta. Returns { near, far }. */
export function simpleWheel({ id, meta, buffer }, p, simplifier, points) {
  const i = +p.name.slice(5), w = meta.wheels[i], out = w.z < 0 ? -1 : 1, whole = readPart(buffer, p), tyre = TYRES[id] && tyreIn({ meta, buffer }, i, TYRES[id]);
  const facing = part => seenFrom(calm(plainer(part)), { points: Math.min(points, 360), from: (x, y, z) => z * out > 0.5 }); // nobody sees much of its inner side
  if (!tyre) { const seen = facing(whole); return { near: turned(less(seen, NEAR.whole, simplifier, 0.6), seen), far: less(seen, FAR.whole, simplifier, 2) }; }
  const seen = facing(withPoints(whole, whole.idx.filter((_, k) => tyre.keep(Math.floor(k / 3))))), half = (w.width || w.r * 0.68) / 2, size = { r: w.r, rim: tyre.rim, half, middle: tyre.middle, out };
  const rim = turned(less(seen, NEAR.rim, simplifier, 0.4), seen);
  return { near: joined(p.name, rim, [tread(size, WALL, NEAR.round), disc(size, NEAR.round, -0.45, DARK), lip(size, NEAR.round, edge(seen, tyre.rim))]), far: joined(p.name, null, [tread(size, THIN, FAR.round), disc(size, FAR.round, 0.72, ...mean(seen, size))]) };
}

/** The rim from far away, where its spokes run together: [its colour with the dark between them, its material]. */
function mean({ pos, idx, mat, col, sc, c: at }, { rim, half, middle, out }) {
  const sum = [0, 0, 0]; let all = 0, metal = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map(i => i * 3);
    if (((pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3 * sc + at[2] - middle) * out < half * 0.1) continue; // the brake behind them
    const area = Math.abs((pos[b] - pos[a]) * (pos[c + 1] - pos[a + 1]) - (pos[c] - pos[a]) * (pos[b + 1] - pos[a + 1])) * sc * sc / 2;
    all += area; if (mat[idx[t]] === METAL) metal += area;
    for (let k = 0; k < 3; k++) sum[k] += col[a + k] * area;
  }
  const cover = Math.min(1, all / (Math.PI * rim * rim));
  return [sum.map((v, k) => Math.round((all ? v / all : 0) * 0.85 * cover + DARK[k] * (1 - cover))), metal > all / 2 && cover > 0.5 ? METAL : PLAIN];
}

/** The colour of the rim's outer edge. */
function edge({ pos, idx, col, mat, sc }, rim) {
  const sum = [0, 0, 0], of = new Map(); let all = 0;
  for (let t = 0; t < idx.length; t++) { const i = idx[t]; if (Math.hypot(pos[i * 3], pos[i * 3 + 1]) * sc < rim * 0.93) continue; all++; of.set(mat[i], (of.get(mat[i]) || 0) + 1); for (let k = 0; k < 3; k++) sum[k] += col[i * 3 + k]; }
  return all ? [sum.map(v => Math.round(v / all)), (of.get(METAL) || 0) > all / 2 ? METAL : PLAIN] : [DARK, PLAIN];
}
/** A narrow ring where the rim meets the tyre, or one sees between the two once the rim has corners. */
function lip({ rim, half, middle, out }, round, [col, mat]) {
  const pos = [], nor = [], idx = [], z = middle + out * half * 0.84;
  for (let i = 0; i <= round; i++) { const a = i / round * 2 * Math.PI, [s, c] = [Math.sin(a), Math.cos(a)]; for (const d of [0.9, 1]) { pos.push(s * rim * d, c * rim * d, z + out * (d - 0.9) * half); nor.push(-s * 0.4, -c * 0.4, out * 0.9); } if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
  return { pos, nor, idx, col, mat };
}

/** Points and triangles around the axle. outline: as WALL. */
function tread({ r, rim, half, middle, out }, outline, round) {
  const pos = [], nor = [], idx = [], n = outline.length, at = outline.map(([z, up]) => [z * half, rim * 0.985 + (r - rim * 0.985) * up]);
  const way = at.map((_, k) => { const a = at[Math.max(0, k - 1)], b = at[Math.min(n - 1, k + 1)], z = b[0] - a[0], up = b[1] - a[1], l = Math.hypot(z, up); return [up / l, -z / l]; }); // [along the axle, away from it]
  for (let i = 0; i <= round; i++) at.forEach(([z, d], k) => {
    const a = i / round * 2 * Math.PI, [s, c] = [Math.sin(a), Math.cos(a)], here = i * n + k, last = here - n;
    pos.push(s * d, c * d, middle + out * z); nor.push(s * way[k][1], c * way[k][1], out * way[k][0]);
    if (i && k) idx.push(last - 1, here - 1, last, here - 1, here, last);
  });
  return { pos, nor, idx, col: RUBBER, mat: PLAIN };
}
/** deep: how far out it lies, a share of half the width. */
function disc({ rim, half, middle, out }, round, deep, col, mat = PLAIN) {
  const z = middle + out * half * deep, pos = [0, 0, z], nor = [0, 0, out], idx = [];
  for (let i = 0; i < round; i++) { const a = i / round * 2 * Math.PI; pos.push(Math.sin(a) * rim, Math.cos(a) * rim, z); nor.push(0, 0, out); idx.push(0, i + 1, (i + 1) % round + 1); }
  return { pos, nor, idx, col, mat };
}

/** A part and shapes from here as one part. */
function joined(name, part, shapes) {
  const pos = part ? Array.from(part.pos, (v, i) => v * part.sc + part.c[i % 3]) : [], nor = [...part?.nor || []], col = [...part?.col || []], mat = [...part?.mat || []], idx = [...part?.idx || []];
  for (const s of shapes) { const from = mat.length; for (let i = 0; i < s.pos.length; i += 3) { col.push(...s.col); mat.push(s.mat); } pos.push(...s.pos); nor.push(...s.nor.map(v => Math.round(v * 127))); idx.push(...s.idx.map(i => i + from)); }
  const sc = pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 32767;
  return { name, c: [0, 0, 0], sc, pos: Int16Array.from(pos, v => Math.round(v / sc)), nor: Int8Array.from(nor), col: Uint8Array.from(col), mat: Uint8Array.from(mat), idx: Uint32Array.from(idx) };
}
