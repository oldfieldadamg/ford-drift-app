// Closes holes in a car's skin where its model lacks triangles, with a sheet that lies just below the skin around them. It is seen only through the holes.
const STEP = 0.2, BELOW = 0.025, ROUNDS = 400; // of the sheet: size of its squares, how far below the skin (2 mm: tools/car-shade.mjs starts its rays 4 mm above a point, so the sheet is not in the shade of the skin), rounds until it is smooth

/**
 * part: from readPart() in model.js. hole:
 *   axis, way: from where it is looked at. 1 and 1 is from above, 0 and -1 from behind.
 *   low, high: the corners of the area, by the two other axes in their order (x before y before z).
 *   level: what lies deeper than this (along axis, times way) is not the skin.
 *   skin(material): which triangles are the skin. Default all.
 *   mat, col: material and colour of the sheet.
 * Holes that are open on one side of the area are left alone.
 */
export function patchHole(part, { axis, way, low, high, level, skin = () => true, mat, col }) {
  const { pos, idx, sc, c } = part, [U, V] = [0, 1, 2].filter(k => k !== axis), at = (i, j) => pos[i * 3 + j] * sc + c[j];
  const nu = Math.round((high[0] - low[0]) / STEP) + 1, nv = Math.round((high[1] - low[1]) / STEP) + 1, top = new Float64Array(nu * nv).fill(-Infinity);
  for (let k = 0; k < idx.length; k += 3) {
    if (!skin(part.mat[idx[k]])) continue;
    const [a, b, d] = [0, 1, 2].map(j => [at(idx[k + j], U), at(idx[k + j], V), at(idx[k + j], axis) * way]), size = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]);
    if (Math.abs(size) < 1e-9) continue;
    const from = q => Math.max(0, Math.ceil((Math.min(a[q], b[q], d[q]) - low[q]) / STEP)), to = (q, n) => Math.min(n - 1, Math.floor((Math.max(a[q], b[q], d[q]) - low[q]) / STEP));
    for (let u = from(0); u <= to(0, nu); u++) for (let v = from(1); v <= to(1, nv); v++) {
      const x = low[0] + u * STEP, y = low[1] + v * STEP, s = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / size, t = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / size;
      if (s < 0 || t < 0 || s + t > 1) continue;
      const h = s * a[2] + t * b[2] + (1 - s - t) * d[2];
      if (h >= level && h > top[u * nv + v]) top[u * nv + v] = h;
    }
  }
  // A hole has skin on both sides of it. The sheet starts as a straight line between them and becomes as smooth as a stretched cloth.
  const holes = [];
  for (let u = 0; u < nu; u++) for (let v = 0, last = -1; v < nv; v++) {
    if (top[u * nv + v] === -Infinity) continue;
    if (last >= 0) for (let q = last + 1; q < v; q++) holes.push([u * nv + q, top[u * nv + last] + (top[u * nv + v] - top[u * nv + last]) * (q - last) / (v - last)]);
    last = v;
  }
  const open = new Set(holes.map(([i]) => i));
  for (const [i, h] of holes) top[i] = h;
  for (let round = 0; round < ROUNDS; round++) for (const i of open) {
    const u = Math.floor(i / nv), v = i % nv, near = [u > 0 && i - nv, u < nu - 1 && i + nv, v > 0 && i - 1, v < nv - 1 && i + 1].filter(q => q !== false && top[q] > -Infinity);
    if (near.length) top[i] = near.reduce((sum, q) => sum + top[q], 0) / near.length;
  }

  const points = new Map(), add = { pos: [], nor: [], idx: [] }, first = part.mat.length, h = (u, v) => top[u * nv + v];
  const slope = (u, v, du, dv) => { const a = h(Math.max(0, u - du), Math.max(0, v - dv)), b = h(Math.min(nu - 1, u + du), Math.min(nv - 1, v + dv)); return a > -Infinity && b > -Infinity ? (b - a) / STEP / 2 : 0; };
  const point = (u, v) => {
    const i = u * nv + v;
    if (!points.has(i)) {
      points.set(i, first + points.size);
      const p = [], n = [];
      p[U] = low[0] + u * STEP; p[V] = low[1] + v * STEP; p[axis] = (h(u, v) - BELOW) * way;
      n[U] = -slope(u, v, 1, 0); n[V] = -slope(u, v, 0, 1); n[axis] = way;
      const l = Math.hypot(...n);
      add.pos.push(...p.map((x, j) => Math.round((x - c[j]) / sc))); add.nor.push(...n.map(x => Math.round(x / l * 127)));
    }
    return points.get(i);
  };
  const turned = (axis === 1) !== (way < 0); // so that the front of every triangle is outside
  for (let u = 0; u < nu - 1; u++) for (let v = 0; v < nv - 1; v++) {
    const square = [[u, v], [u + 1, v], [u + 1, v + 1], [u, v + 1]];
    if (!square.some(([a, b]) => open.has(a * nv + b)) || square.some(([a, b]) => h(a, b) === -Infinity)) continue;
    const [p, q, r, s] = square.map(([a, b]) => point(a, b));
    add.idx.push(...(turned ? [p, r, q, p, s, r] : [p, q, r, p, r, s]));
  }
  const n = points.size, join = (a, b) => { const all = new a.constructor(a.length + b.length); all.set(a); all.set(b, a.length); return all; };
  if (!n) return part;
  return { ...part, pos: join(part.pos, add.pos), nor: join(part.nor, add.nor), idx: join(idx, add.idx), mat: join(part.mat, new Uint8Array(n).fill(mat)), col: join(part.col, Array.from({ length: n * 3 }, (_, i) => col[i % 3])) };
}
