// Some models have every surface twice, back to back on the same points (the Bronco). The two cancel each other out, so no point knows
// which way it faces and the light on the car is wrong. The game draws both sides of every triangle, so one of the two is enough.
const CREASE = Math.cos(40 * Math.PI / 180); // a sharper edge than this stays an edge

/** part: as from readPart() in model.js. Unchanged unless nearly all of it is there twice. */
export function oneSided(part) {
  const { pos, nor, col, mat, idx } = part, total = idx.length / 3, seen = new Set(), kept = [];
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, c] = [idx[k], idx[k + 1], idx[k + 2]].sort((x, y) => x - y), key = `${a},${b},${c}`;
    if (a === b || b === c || seen.has(key)) continue;
    seen.add(key);
    kept.push(idx[k], idx[k + 1], idx[k + 2]);
  }
  const count = kept.length / 3;
  if (!count || count > total * 0.55) return part;

  // Which way each triangle faces, longer for a larger one. Both ways are right for a surface seen from both sides.
  const face = new Float64Array(count * 3), size = new Float64Array(count), around = Array.from(mat, () => []);
  for (let t = 0; t < count; t++) {
    const [a, b, c] = [0, 1, 2].map(j => kept[t * 3 + j] * 3), u = [0, 1, 2].map(j => pos[b + j] - pos[a + j]), w = [0, 1, 2].map(j => pos[c + j] - pos[a + j]);
    face.set([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], t * 3);
    size[t] = Math.hypot(face[t * 3], face[t * 3 + 1], face[t * 3 + 2]);
    for (let j = 0; j < 3; j++) around[kept[t * 3 + j]].push(t);
  }
  // A corner takes the mean of the triangles around it that go on smoothly from its own. Points on an edge become several points.
  const from = [], normals = [], points = new Map(), out = new Uint32Array(kept.length);
  kept.forEach((i, k) => {
    const t = Math.floor(k / 3), sum = [0, 0, 0];
    for (const o of around[i]) {
      const dot = face[t * 3] * face[o * 3] + face[t * 3 + 1] * face[o * 3 + 1] + face[t * 3 + 2] * face[o * 3 + 2];
      if (Math.abs(dot) >= CREASE * size[t] * size[o]) for (let j = 0; j < 3; j++) sum[j] += Math.sign(dot) * face[o * 3 + j];
    }
    const l = Math.hypot(...sum), n = l ? sum.map(v => Math.round(v / l * 127)) : [0, 127, 0], key = `${i},${n}`;
    if (!points.has(key)) { points.set(key, from.length); from.push(i); normals.push(...n); }
    out[k] = points.get(key);
  });
  const pick = (a, n) => { const all = new a.constructor(from.length * n); from.forEach((i, k) => all.set(a.subarray(i * n, (i + 1) * n), k * n)); return all; };
  return { ...part, idx: out, pos: pick(pos, 3), nor: nor.constructor.from(normals), col: pick(col, 3), mat: pick(mat, 1) };
}
