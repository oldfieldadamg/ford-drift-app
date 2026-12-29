// For files that have every surface twice, back to back: keeps one of the two and finds out which way it faces. A car's paint is black where that is wrong.
import { rayTree } from './ray-tree.mjs';

const CREASE = Math.cos(40 * Math.PI / 180), TRIES = 32, SIDES = 14, REACH = 1, OFF = 0.0015, SHUT = 0.12; // a sharper edge stays an edge; triangles to ask in a surface, rays from each side of them, how far they look and where they start, in metres; how much open edge a closed body may have
const minus = (p, a, b) => [p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** One triangle of each pair, on points without doubles. */
function single({ pos, idx }) {
  const ids = new Map(), first = [], at = new Uint32Array(pos.length / 3), seen = new Set(), tris = [];
  for (let i = 0; i < at.length; i++) { const k = `${Math.round(pos[i * 3] * 5e4)},${Math.round(pos[i * 3 + 1] * 5e4)},${Math.round(pos[i * 3 + 2] * 5e4)}`; if (!ids.has(k)) { ids.set(k, first.length); first.push(i); } at[i] = ids.get(k); }
  const points = Float64Array.from(first.flatMap(i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]));
  for (let k = 0; k < idx.length; k += 3) {
    const t = [at[idx[k]], at[idx[k + 1]], at[idx[k + 2]]], key = [...t].sort((a, b) => a - b).join();
    if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2] || seen.has(key)) continue;
    seen.add(key); tris.push(t);
  }
  return { points, tris };
}

/** Turns the triangles of each surface the same way round. Returns the surfaces, as { list, open }: their triangles, and how much of their edge leads nowhere. */
function agreed(tris) {
  const edges = new Map(), group = new Int32Array(tris.length).fill(-1), out = [];
  tris.forEach((t, n) => { for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], k = a < b ? `${a},${b}` : `${b},${a}`; if (!edges.has(k)) edges.set(k, []); edges.get(k).push(n); } });
  const runs = (t, a, b) => (t[0] === a && t[1] === b) || (t[1] === a && t[2] === b) || (t[2] === a && t[0] === b);
  for (let s = 0; s < tris.length; s++) {
    if (group[s] >= 0) continue;
    const list = [s]; let open = 0; group[s] = out.length;
    for (let q = 0; q < list.length; q++) {
      const t = tris[list[q]];
      for (let j = 0; j < 3; j++) {
        const a = t[j], b = t[(j + 1) % 3], pair = edges.get(a < b ? `${a},${b}` : `${b},${a}`);
        if (pair.length !== 2) { open += pair.length === 1; continue; } // where three meet nobody knows
        const o = pair[0] === list[q] ? pair[1] : pair[0];
        if (group[o] >= 0) continue;
        if (runs(tris[o], a, b)) tris[o].reverse();
        group[o] = out.length; list.push(o);
      }
    }
    out.push({ list, open: open / list.length });
  }
  return out;
}

/** pieces: [{ pos, idx }], in metres. Returns each with one side of its surfaces, turned to where there is room, and directions of its own. */
export function outward(pieces) {
  const all = pieces.map(single), tree = rayTree(Float32Array.from(all.flatMap(({ points, tris }) => tris.flatMap(t => t.flatMap(i => [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]])))));
  return all.map(({ points, tris }) => {
    const face = t => cross(minus(points, t[1], t[0]), minus(points, t[2], t[0])), size = f => Math.hypot(...f), of = n => face(tris[n]);
    for (const { list, open } of agreed(tris)) {
      const some = [...list].sort((a, b) => size(face(tris[b])) - size(face(tris[a]))).slice(0, TRIES);
      let room = 0;
      const mid = [0, 1, 2].map(j => list.reduce((sum, n) => sum + points[tris[n][0] * 3 + j], 0) / list.length), full = list.reduce((sum, n) => sum + dot(of(n), [0, 1, 2].map(j => points[tris[n][0] * 3 + j] - mid[j])), 0) / 6, about = list.reduce((sum, n) => sum + size(of(n)), 0) / 2;
      if (open < SHUT && Math.abs(full) > 0.02 * about ** 1.5) room = full; // a body with an inside, like a door: its sides face away from that
      else for (const n of some) {
        const f = face(tris[n]), l = size(f);
        if (!l) continue;
        const u = f.map(v => v / l), mid = [0, 1, 2].map(j => (points[tris[n][0] * 3 + j] + points[tris[n][1] * 3 + j] + points[tris[n][2] * 3 + j]) / 3);
        for (let k = 0; k < SIDES; k++) {
          const y = 1 - 2 * (k + 0.5) / SIDES, r = Math.sqrt(1 - y * y), d = [r * Math.cos(k * 2.399963), y, r * Math.sin(k * 2.399963)], up = dot(d, u), s = up < 0 ? -1 : 1;
          const way = d.map((v, j) => v - 2 * up * u[j]); // the same ray on the other side of the surface
          const here = tree.hit(...mid.map((v, j) => v + u[j] * OFF * s), ...d, REACH), there = tree.hit(...mid.map((v, j) => v - u[j] * OFF * s), ...way, REACH);
          room += s * (here - there) * l;
        }
      }
      if (room < 0) for (const n of list) tris[n].reverse();
    }
    const faces = tris.map(face), sizes = faces.map(size), around = Array.from({ length: points.length / 3 }, () => []), from = [], nor = [], made = new Map(), idx = [];
    tris.forEach((t, n) => t.forEach(i => around[i].push(n)));
    tris.forEach((t, n) => t.forEach(i => {
      const sum = [0, 0, 0];
      for (const o of around[i]) if (dot(faces[n], faces[o]) >= CREASE * sizes[n] * sizes[o]) for (let j = 0; j < 3; j++) sum[j] += faces[o][j];
      const l = Math.hypot(...sum), u = l ? sum.map(v => Math.round(v / l * 127) / 127) : [0, 1, 0], key = `${i},${u}`;
      if (!made.has(key)) { made.set(key, from.length); from.push(i); nor.push(...u); }
      idx.push(made.get(key));
    }));
    return { pos: Float32Array.from(from.flatMap(i => [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]])), nor: Float32Array.from(nor), uv: [new Float32Array(from.length * 2)], idx: Uint32Array.from(idx) };
  });
}
