// Lacquer mirrors every small error in the directions of a panel. Models that were cut up and thinned out have seams in the middle of smooth panels where the two sides look in slightly different directions, which breaks a reflection in two.
// This gives each point of the paint the average direction of the panel around it, and joins points that are the same then. Edges, folds and gaps stay: only what looks almost the same way counts.
const PAINT = 1;

/** part: from readPart(). reach: how far around a point the panel counts, in game units (0.5 are 4.6 cm). near: up to how many degrees apart two directions belong to one smooth panel. fine: (x, y, z) => whether large pieces there are cut smaller first, where a coarse panel meets a fine one. Returns the part with other directions. */
export function evenPaint(part, { reach = 0.5, near = 11, rounds = 2, fine } = {}) {
  if (fine) for (let i = 0; i < 3; i++) part = halved(part, fine, reach);
  const { pos, idx, mat, sc, c } = part, n = mat.length, at = i => [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]), limit = near * Math.PI / 180, tris = [];
  let nor = Float32Array.from(part.nor); for (let i = 0; i < n; i++) { const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; for (let j = 0; j < 3; j++) nor[i * 3 + j] /= l; }
  for (let k = 0; k < idx.length; k += 3) if (mat[idx[k]] === PAINT) tris.push(k);
  // Points spread evenly over the paint, each with the triangle it lies on, in boxes of the size of the reach.
  const spots = [], boxes = new Map(), box = v => Math.floor(v / reach), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
  for (const k of tris) {
    const p = [0, 1, 2].map(q => at(idx[k + q])), side = (a, b) => Math.hypot(...a.map((v, j) => v - b[j])), m = Math.max(1, Math.min(40, Math.ceil(Math.max(side(p[0], p[1]), side(p[1], p[2]), side(p[2], p[0])) / (reach * 0.3))));
    const u = p[1].map((v, j) => v - p[0][j]), w = p[2].map((v, j) => v - p[0][j]), area = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / (m * m);
    for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) for (const [a, b] of i + j < m - 1 ? [[1 / 3, 1 / 3], [2 / 3, 2 / 3]] : [[1 / 3, 1 / 3]]) {
      const s = (i + a) / m, t = (j + b) / m, x = p[0].map((v, q) => v + u[q] * s + w[q] * t), b1 = key(...x.map(box));
      if (!boxes.has(b1)) boxes.set(b1, []); boxes.get(b1).push(spots.length); spots.push({ x, k, s, t, area });
    }
  }
  const places = new Map(), used = new Uint8Array(n); for (const k of tris) for (let q = 0; q < 3; q++) used[idx[k + q]] = 1;
  for (let i = 0; i < n; i++) if (used[i]) { const b = key(...at(i).map(box)); if (!places.has(b)) places.set(b, []); places.get(b).push(i); }
  for (let round = 0; round < rounds; round++) {
    const next = nor.slice(), look = spots.map(({ k, s, t }) => { const d = [0, 1, 2].map(j => nor[idx[k] * 3 + j] * (1 - s - t) + nor[idx[k + 1] * 3 + j] * s + nor[idx[k + 2] * 3 + j] * t), l = Math.hypot(...d) || 1; return d.map(v => v / l); });
    for (const list of places.values()) {
      const [bx, by, bz] = at(list[0]).map(box), around = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) around.push(...boxes.get(key(bx + x, by + y, bz + z)) || []);
      for (const i of list) {
        const p = at(i), a = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], sum = a.map(v => v * 1e-4);
        for (const g of around) {
          const { x, area } = spots[g], dx = x[0] - p[0], dy = x[1] - p[1], dz = x[2] - p[2], far = (dx * dx + dy * dy + dz * dz) / (reach * reach); if (far >= 1) continue;
          const b = look[g], off = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / limit; if (off >= 1) continue;
          const w = area * (1 - far) ** 2 * (1 - off * off) ** 2; for (let j = 0; j < 3; j++) sum[j] += b[j] * w;
        }
        const l = Math.hypot(...sum); for (let j = 0; j < 3; j++) next[i * 3 + j] = sum[j] / l;
      }
    }
    nor = next;
  }
  const out = Int8Array.from(part.nor); for (let i = 0; i < n; i++) if (used[i]) for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.round(nor[i * 3 + j] * 127);
  return joinSame({ ...part, nor: out });
}

/** One point instead of several with the same place, direction, colour and material. */
function joinSame(part) {
  const { pos, nor, col, mat, idx } = part, now = new Map(), from = [], to = new Uint32Array(mat.length);
  for (let i = 0; i < mat.length; i++) { const k = [mat[i], ...pos.subarray(i * 3, i * 3 + 3), ...nor.subarray(i * 3, i * 3 + 3), ...col.subarray(i * 3, i * 3 + 3)].join(); if (!now.has(k)) { now.set(k, from.length); from.push(i); } to[i] = now.get(k); }
  const pick = (list, m) => { const r = new list.constructor(from.length * m); from.forEach((i, q) => r.set(list.subarray(i * m, i * m + m), q * m)); return r; };
  return { ...part, pos: pick(pos, 3), nor: pick(nor, 3), col: pick(col, 3), mat: pick(mat, 1), idx: idx.map(i => to[i]) };
}

/** Cuts the edges of paint in two that are longer than `long` and lie where fine(x, y, z) says so, in all triangles that share them. */
function halved(part, fine, long) {
  const { pos, nor, col, mat, idx, sc, c } = part, P = [...pos], N = [...nor], C = [...col], M = [...mat], I = [], cut = new Map();
  const size = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) * sc, mid = (a, b) => [0, 1, 2].map(j => (P[a * 3 + j] + P[b * 3 + j]) / 2);
  const between = (a, b) => {
    const k = a < b ? `${a},${b}` : `${b},${a}`; if (cut.has(k)) return cut.get(k);
    const m = mid(a, b), yes = size(a, b) > long && fine(...m.map((v, j) => v * sc + c[j])); if (!yes) { cut.set(k, -1); return -1; }
    const n = [0, 1, 2].map(j => N[a * 3 + j] + N[b * 3 + j]), l = Math.hypot(...n) || 1; P.push(...m.map(Math.round)); N.push(...n.map(v => Math.round(v / l * 127))); C.push(...C.slice(a * 3, a * 3 + 3)); M.push(M[a]); cut.set(k, M.length - 1); return M.length - 1;
  };
  for (let k = 0; k < idx.length; k += 3) {
    const t = [idx[k], idx[k + 1], idx[k + 2]], h = mat[t[0]] === PAINT ? t.map((a, j) => between(a, t[(j + 1) % 3])) : [-1, -1, -1], n = h.filter(v => v >= 0).length;
    if (!n) { I.push(...t); continue; }
    if (n === 3) { I.push(t[0], h[0], h[2], h[0], t[1], h[1], h[2], h[1], t[2], h[0], h[1], h[2]); continue; }
    const q = n === 1 ? h.findIndex(v => v >= 0) : (h.findIndex(v => v < 0) + 1) % 3, [a, b, d] = [t[q], t[(q + 1) % 3], t[(q + 2) % 3]], [e, f] = [h[q], h[(q + 1) % 3]]; // turned so that the first cut edge comes first
    if (n === 1) I.push(a, e, d, e, b, d); else I.push(e, b, f, a, e, f, a, f, d);
  }
  return { ...part, pos: Int16Array.from(P), nor: Int8Array.from(N), col: Uint8Array.from(C), mat: Uint8Array.from(M), idx: Uint32Array.from(I) };
}
