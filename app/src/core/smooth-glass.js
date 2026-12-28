// Window glass with even reflections. In some models the directions stored with the windows are uneven (the Raptor R's windscreen), which shows as torn patches as soon as the glass is clear.
// Its panes also have an inner and an outer layer that share points, so half of a triangle would face in and half out: here all glass faces out. The shader turns it to whoever looks (SEEN in render/materials.js).
const GLASS = 4;

/** part: from readPart() in model.js. Gives the points of its glass new directions, from the triangles around each place. sharp: triangles that meet at a wider angle than this (its cosine) stay an edge. */
export function smoothGlass(part, sharp = 0.7) {
  const { pos, idx, mat } = part, nor = part.nor.slice(), at = new Map(), faces = [];
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const i of idx) if (mat[i] === GLASS) for (let j = 0; j < 3; j++) { low[j] = Math.min(low[j], pos[i * 3 + j]); high[j] = Math.max(high[j], pos[i * 3 + j]); }
  for (let i = 0; i < idx.length; i += 3) {
    if (mat[idx[i]] !== GLASS) continue;
    const [a, b, c] = [0, 1, 2].map(j => idx[i + j] * 3), e = [0, 1, 2].map(j => pos[b + j] - pos[a + j]), f = [0, 1, 2].map(j => pos[c + j] - pos[a + j]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], size = Math.hypot(...n); // twice the area, so a sliver counts little
    if (!size) continue;
    // Out is where a round shape as long, high and wide as all the windows would face there: seen from the middle alone, the last side windows of a long car seem to face in.
    if (n.reduce((sum, v, j) => sum + v * (pos[a + j] - (low[j] + high[j]) / 2) / (high[j] - low[j] || 1) ** 2, 0) < 0) n.forEach((v, j) => { n[j] = -v; });
    const face = { n, unit: n.map(v => v / size) };
    faces.push([i, face]);
    for (const p of [a, b, c]) { const key = `${pos[p]},${pos[p + 1]},${pos[p + 2]}`; if (!at.has(key)) at.set(key, []); at.get(key).push(face); }
  }
  for (const [i, { unit }] of faces) for (let j = 0; j < 3; j++) {
    const p = idx[i + j] * 3, sum = [0, 0, 0];
    for (const o of at.get(`${pos[p]},${pos[p + 1]},${pos[p + 2]}`)) if (o.unit[0] * unit[0] + o.unit[1] * unit[1] + o.unit[2] * unit[2] > sharp) for (let q = 0; q < 3; q++) sum[q] += o.n[q];
    const l = Math.hypot(...sum) || 1;
    for (let q = 0; q < 3; q++) nor[p + q] = Math.round(sum[q] / l * 127);
  }
  return { ...part, nor };
}
