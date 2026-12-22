// Finds the wheels in a model: by the names of its parts, or by their shape. The same rules as v4.8.
// Points in the same place count as one, and the model falls apart into connected pieces. Pieces on one axle (tyre, rim, hub) are a wheel, if together
// they are round and stand on the ground. A car needs two on each side.

function pieces({ pos, idx }, triangles, near) {
  const n = pos.length / 3, ids = new Map(), spot = new Int32Array(n), at = v => Math.round(v / near);
  for (let v = 0; v < n; v++) {
    const key = ((at(pos[v * 3]) + 65536) * 131072 + at(pos[v * 3 + 1]) + 65536) * 131072 + at(pos[v * 3 + 2]) + 65536;
    if (!ids.has(key)) ids.set(key, ids.size);
    spot[v] = ids.get(key);
  }
  const parent = Int32Array.from({ length: ids.size }, (_, i) => i);
  const find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  for (const t of triangles) { const [a, b, c] = [0, 1, 2].map(j => spot[idx[t * 3 + j]]); parent[find(a)] = find(b); parent[find(c)] = find(b); }
  const found = new Map();
  for (const t of triangles) {
    const root = find(spot[idx[t * 3]]);
    if (!found.has(root)) found.set(root, { triangles: [], low: [Infinity, Infinity, Infinity], high: [-Infinity, -Infinity, -Infinity] });
    const p = found.get(root);
    p.triangles.push(t);
    for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) { const x = pos[idx[t * 3 + j] * 3 + q]; if (x < p.low[q]) p.low[q] = x; if (x > p.high[q]) p.high[q] = x; }
  }
  return [...found.values()].map(measured);
}
const measured = p => ({ ...p, mid: p.low.map((v, q) => (v + p.high[q]) / 2), size: p.low.map((v, q) => p.high[q] - v) });
const round = p => Math.abs(p.size[0] - p.size[1]) < 0.3 * Math.max(p.size[0], p.size[1]);
const sameSide = (a, b) => Math.sign(a.mid[2]) === Math.sign(b.mid[2]);

/**
 * mesh: { pos, idx, wheel } with +X forward, +Y up, on the ground. dims: { len, wid, h }. how: 'auto', 'names' or 'shape'.
 * Returns { wheels: [{ c: centre, r, triangles, front }], how } or { why }.
 */
export function findWheels(mesh, { len, wid, h }, how) {
  const { pos, idx, wheel } = mesh, total = idx.length / 3, near = Math.max(len * 0.0004, 1e-4), all = Array.from({ length: total }, (_, t) => t);
  const likely = p => p.size[1] > len * 0.07 && p.size[1] < Math.min(len * 0.42, h * 0.95) && p.low[1] < h * 0.2 + len * 0.01 && Math.abs(p.mid[2]) > wid * 0.15 && p.mid[1] < h * 0.5;
  function onAxles(parts) {
    const found = [];
    for (const p of [...parts].sort((a, b) => b.size[1] - a.size[1])) {
      const w = found.find(f => { const R = f.size[1] / 2; return sameSide(f, p) && Math.abs(f.mid[0] - p.mid[0]) < R * 0.45 && Math.abs(f.mid[1] - p.mid[1]) < R * 0.45 && Math.abs(f.mid[2] - p.mid[2]) < Math.max(R, wid * 0.25) && p.size[1] / 2 <= R * 1.08; });
      if (!w) { found.push({ ...p, low: [...p.low], high: [...p.high], parts: [p] }); continue; }
      w.parts.push(p);
      for (let q = 0; q < 3; q++) { w.low[q] = Math.min(w.low[q], p.low[q]); w.high[q] = Math.max(w.high[q], p.high[q]); }
    }
    return found.map(measured).filter(w => round(w) && likely(w));
  }
  const four = list => {
    const best = list.length > 8 ? [...list].sort((a, b) => b.size[1] - a.size[1]).slice(0, 8) : list;
    return best.filter(w => w.mid[2] < 0).length > 1 && best.filter(w => w.mid[2] > 0).length > 1 ? best : undefined;
  };
  let found, by, why = '';
  if (how !== 'shape') {
    const named = all.filter(t => [0, 1, 2].every(j => wheel[idx[t * 3 + j]]));
    if (named.length) found = four(onAxles(pieces(mesh, named, near).filter(p => p.mid[1] < h * 0.55)));
    by = 'part names';
    why = named.length ? 'Some parts are called wheel, tyre or rim, but they do not make round wheels at the four corners' : 'No part is called wheel, tyre or rim';
  }
  if (!found && how !== 'names') {
    const low = all.filter(t => (pos[idx[t * 3] * 3 + 1] + pos[idx[t * 3 + 1] * 3 + 1] + pos[idx[t * 3 + 2] * 3 + 1]) / 3 < h * 0.6);
    const parts = pieces(mesh, low, near).filter(p => p.size[1] > len * 0.03 && p.size[1] < len * 0.42 && p.size[0] < len * 0.42 && p.mid[1] < h * 0.5 && Math.abs(p.mid[2]) > wid * 0.15 && (round(p) || p.size[1] < len * 0.12));
    const big = new Set(parts.filter(p => round(p) && p.size[2] < p.size[1] * 1.1)), wheels = onAxles(big);
    for (const p of parts) { // caps, nuts and spokes inside a wheel
      if (big.has(p)) continue;
      wheels.find(w => {
        const R = w.size[1] / 2, slack = R * 0.05;
        return sameSide(w, p) && [0, 1].every(q => p.low[q] >= w.low[q] - slack && p.high[q] <= w.high[q] + slack) && Math.hypot(p.mid[0] - w.mid[0], p.mid[1] - w.mid[1]) < R * 0.45 && Math.abs(p.mid[2] - w.mid[2]) < R;
      })?.parts.push(p);
    }
    found = four(wheels);
    by = 'shape';
    if (!why || how === 'auto') why = 'There are no round, separate wheels at the four corners';
  }
  if (!found) return { why };
  const first = Math.max(...found.map(w => w.mid[0]));
  return { how: by, wheels: found.map(w => { const r = w.size[1] / 2; return { c: w.mid, r, triangles: w.parts.flatMap(p => p.triangles), front: w.mid[0] > first - r * 1.2 && w.mid[0] > 0 ? 1 : 0 }; }) };
}
