// The packed 3D model format of the car files. A model is { meta: { dims, wheels, parts }, buffer }.
// Each part: v vertices as 16-bit positions (times sc, plus c), 8-bit normals and colours, one material number each;
// then t triangles of 32-bit vertex numbers. pos, nor, col, mat and idx are byte offsets into the buffer.
// Optional: uv, two 16-bit numbers a vertex (0 to 65535 is 0 to 1, from the top left), the place in the car's picture. See render/car-pictures.js.
const TAIL = 3, METAL = 10;

/** A part as arrays, checked. kinds: [the file's material number] = the game's; without it they are the same. */
export function readPart(buffer, p, kinds) {
  const v = p.v | 0, t = p.t | 0, end = buffer.byteLength, inside = (at, size) => at >= 0 && at + size <= end;
  if (!(v > 0 && t > 0) || p.pos % 2 || p.idx % 4 || !inside(p.pos, v * 6) || !inside(p.nor, v * 3) || !inside(p.col, v * 3) || !inside(p.mat, v) || !inside(p.idx, t * 12)
    || !Number.isFinite(+p.sc) || !Array.isArray(p.c) || !p.c.slice(0, 3).every(n => Number.isFinite(+n))) throw new Error('Corrupt mesh data');
  const mat = new Uint8Array(buffer, p.mat, v).slice();
  if (kinds) mat.forEach((m, i) => { mat[i] = kinds[m] || 0; });
  return withNormals({
    name: p.name, c: [+p.c[0], +p.c[1], +p.c[2]], sc: +p.sc, mat,
    pos: new Int16Array(buffer, p.pos, v * 3).slice(), nor: new Int8Array(buffer, p.nor, v * 3).slice(), col: new Uint8Array(buffer, p.col, v * 3).slice(),
    idx: new Uint32Array(buffer, p.idx, t * 3).map(i => (i < v ? i : 0)),
  });
}

/** Points without a direction would be drawn black: they get one from the triangles around them. */
function withNormals(part) {
  const { pos, nor, idx } = part, sums = new Map();
  for (let i = 0; i < nor.length; i += 3) if (!nor[i] && !nor[i + 1] && !nor[i + 2]) sums.set(i / 3, [0, 0, 0]);
  if (!sums.size) return part;
  for (let k = 0; k < idx.length; k += 3) {
    const corners = [idx[k], idx[k + 1], idx[k + 2]];
    if (!corners.some(i => sums.has(i))) continue;
    const [a, b, c] = corners.map(i => pos.subarray(i * 3, i * 3 + 3)), u = [0, 1, 2].map(j => b[j] - a[j]), w = [0, 1, 2].map(j => c[j] - a[j]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const i of corners) sums.get(i)?.forEach((_, j, sum) => { sum[j] += n[j]; });
  }
  for (const [i, n] of sums) { const l = Math.hypot(...n); nor.set(l ? n.map(v => Math.round(v / l * 127)) : [0, 127, 0], i * 3); }
  return part;
}

/** The reverse: parts as arrays into one buffer. */
export function packParts(list) {
  let size = 0;
  const place = bytes => { const at = size; size += Math.ceil(bytes / 4) * 4; return at; };
  const parts = list.map(p => ({
    name: p.name, v: p.mat.length, t: p.idx.length / 3, c: p.c, sc: p.sc,
    pos: place(p.pos.byteLength), nor: place(p.nor.byteLength), col: place(p.col.byteLength), mat: place(p.mat.byteLength), idx: place(p.idx.byteLength), ...(p.uv && { uv: place(p.uv.byteLength) }),
  }));
  const bytes = new Uint8Array(size);
  list.forEach((p, i) => { for (const k of ['pos', 'nor', 'col', 'mat', 'idx', 'uv']) if (p[k]) bytes.set(new Uint8Array(p[k].buffer, p[k].byteOffset, p[k].byteLength), parts[i][k]); });
  return { parts, buffer: bytes.buffer };
}

/** Makes the chosen triangles tail lamps. is(centre, colour, material): colour is 0 to 1. lamp(colour) is the new colour. */
export function markTail(part, is, lamp) {
  const { pos, nor, col, mat, c, sc } = part, idx = part.idx.slice(), extra = [], copies = new Map();
  const v = mat.length, mean = (a, k, j) => (a[idx[k] * 3 + j] + a[idx[k + 1] * 3 + j] + a[idx[k + 2] * 3 + j]) / 3;
  for (let k = 0; k < idx.length; k += 3) {
    const colour = [0, 1, 2].map(j => mean(col, k, j) / 255);
    if (!is([0, 1, 2].map(j => mean(pos, k, j) * sc + c[j]), colour, mat[idx[k]])) continue;
    for (let j = k; j < k + 3; j++) { // lamps get their own points, so their neighbours keep their colour
      const i = idx[j];
      if (!copies.has(i)) { copies.set(i, v + extra.length); extra.push([i, lamp([0, 1, 2].map(n => col[i * 3 + n] / 255), colour)]); }
      idx[j] = copies.get(i);
    }
  }
  const grow = (a, n, values) => { const out = new a.constructor(a.length + extra.length * n); out.set(a); extra.forEach((e, i) => out.set(values(e), a.length + i * n)); return out; };
  const same = (a, i) => a.subarray(i * 3, i * 3 + 3);
  return {
    ...part, idx,
    pos: grow(pos, 3, ([i]) => same(pos, i)), nor: grow(nor, 3, ([i]) => same(nor, i)), mat: grow(mat, 1, () => [TAIL]),
    col: grow(col, 3, ([, colour]) => colour.map(x => Math.min(255, Math.round(x * 255)))),
  };
}

/** A body without lamps of its own: red parts at the very back become tail lamps, as in the live game. */
export function findTail(body) {
  const { pos, mat, idx, c, sc } = body;
  if (idx.reduce((n, i) => n + (mat[i] === TAIL), 0) >= 300) return body;
  let low = Infinity, high = -Infinity;
  for (const i of idx) { const x = pos[i * 3] * sc + c[0]; if (x < low) low = x; if (x > high) high = x; }
  const back = low + (high - low) * 0.1;
  return markTail(body, ([x], [r, g, b], m) => (m === 0 || m === METAL) && x < back && r > 0.18 && r > g * 2.5 && r > b * 2.5, (own, [r]) => own.map(v => v * Math.min(3, 0.8 / r)));
}
