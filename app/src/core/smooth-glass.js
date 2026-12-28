// Window glass with even reflections. In some models the directions stored with the windows are uneven (the Raptor R's windscreen), which shows as torn patches as soon as the glass is clear.
// Its panes also have an inner and an outer layer that share points, so half of a triangle would face in and half out: here all glass faces out. The shader turns it to whoever looks (SEEN in render/materials.js).
import { withPoints } from './lighter.js';

const GLASS = 4;

/** The triangles of glass: i, where it starts in part.idx; n, which way it faces (out of the car), as long as twice its area; unit, the same with length 1; out, whether its own corners say so too. */
function glass({ pos, idx, mat }) {
  const panes = [], low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const i of idx) if (mat[i] === GLASS) for (let j = 0; j < 3; j++) { low[j] = Math.min(low[j], pos[i * 3 + j]); high[j] = Math.max(high[j], pos[i * 3 + j]); }
  for (let i = 0; i < idx.length; i += 3) {
    if (mat[idx[i]] !== GLASS) continue;
    const [a, b, c] = [0, 1, 2].map(j => idx[i + j] * 3), e = [0, 1, 2].map(j => pos[b + j] - pos[a + j]), f = [0, 1, 2].map(j => pos[c + j] - pos[a + j]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], size = Math.hypot(...n); // a sliver counts little
    if (!size) continue;
    // Out is where a round shape as long, high and wide as all the windows would face there: seen from the middle alone, the last side windows of a long car seem to face in.
    const out = n.reduce((sum, v, j) => sum + v * (pos[a + j] - (low[j] + high[j]) / 2) / (high[j] - low[j] || 1) ** 2, 0) >= 0;
    if (!out) n.forEach((v, j) => { n[j] = -v; });
    panes.push({ i, n, unit: n.map(v => v / size), out });
  }
  return panes;
}

/** part: from readPart() in model.js. Gives the points of its glass new directions, from the triangles around each place. sharp: triangles that meet at a wider angle than this (its cosine) stay an edge. */
export function smoothGlass(part, sharp = 0.9) {
  const { pos, idx } = part, nor = part.nor.slice(), at = new Map(), panes = glass(part), place = i => String(pos.slice(i * 3, i * 3 + 3));
  for (const pane of panes) for (let j = 0; j < 3; j++) { const key = place(idx[pane.i + j]); if (!at.has(key)) at.set(key, []); at.get(key).push(pane); }
  // The largest last: where a pane shares a point with its own narrow edge, the pane's direction counts, or its rim would mirror the sky.
  for (const { i, unit } of panes.sort((a, b) => Math.hypot(...a.n) - Math.hypot(...b.n))) for (let j = 0; j < 3; j++) {
    const p = idx[i + j], sum = [0, 0, 0];
    for (const o of at.get(place(p))) if (o.unit[0] * unit[0] + o.unit[1] * unit[1] + o.unit[2] * unit[2] > sharp) for (let q = 0; q < 3; q++) sum[q] += o.n[q];
    const l = Math.hypot(...sum) || 1;
    for (let q = 0; q < 3; q++) nor[p * 3 + q] = Math.round(sum[q] / l * 127);
  }
  return { ...part, nor };
}

/** Leaves out the inner side of panes that have two, because it would mirror everything a second time. part: from readPart(), before its triangles are thinned out: later the two sides are no longer alike. thick: how far apart they are at most, in the part's own steps. treeOf: rayTree() of tools/ray-tree.mjs, only there when cars are exported. */
export function outerGlass(part, treeOf, thick = 0.7 / part.sc) {
  const { pos, idx } = part, panes = glass(part), outer = panes.filter(p => p.out);
  if (!outer.length) return part;
  const tree = treeOf(Float32Array.from(outer.flatMap(({ i }) => [0, 1, 2].flatMap(j => [...pos.subarray(idx[i + j] * 3, idx[i + j] * 3 + 3)])))), drop = new Set();
  for (const { i, unit: [x, y, z], out } of panes) {
    if (out) continue;
    const [a, b, c] = [0, 1, 2].map(q => (pos[idx[i] * 3 + q] + pos[idx[i + 1] * 3 + q] + pos[idx[i + 2] * 3 + q]) / 3);
    // From one side of the pane to the other, so that a side in the very same place is met too.
    if (tree.hit(a - x * thick, b - y * thick, c - z * thick, x, y, z, thick * 2) < thick * 2) drop.add(i);
  }
  return withPoints(part, idx.filter((_, k) => !drop.has(k - k % 3)));
}
