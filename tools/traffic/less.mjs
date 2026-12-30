// Fewer triangles for a car that is only met in traffic. Each look (paint, glass, a colour) is made simpler by itself, so that no window runs into the roof, and gets new directions afterwards.
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { GLASS, LIGHT, PAINT, TAIL } from '../detailed-car.mjs';

const SMALL = 4; // loose pieces smaller than so many times the error go
const CARE = { [PAINT]: 1, [GLASS]: 0.5, [LIGHT]: 0.4, [TAIL]: 0.4 }; // panes and lamps keep their shape for longer, trim goes first
const CREASE = Math.cos(38 * Math.PI / 180);

/** part: as from readPart(). most: triangles. MOVE: nothing moves further than this, even if more triangles are left then. Returns the same form. */
export function less(part, most, MOVE = 1.6) {
  const { pos, idx, mat, col, sc, c } = part, looks = new Map();
  for (let t = 0; t < idx.length; t += 3) {
    const i = idx[t], key = [mat[i], ...col.subarray(i * 3, i * 3 + 3)].join();
    if (!looks.has(key)) looks.set(key, { mat: mat[i], col: [...col.subarray(i * 3, i * 3 + 3)], tris: [] });
    looks.get(key).tris.push(idx[t], idx[t + 1], idx[t + 2]);
  }
  const bits = [...looks.values()].map(l => ({ ...l, ...joined(l.tris, pos, sc) }));
  let made, low = 0, high = MOVE; // how far a surface may move, in game units (9 cm)
  const at = error => bits.map(b => { const own = error * (CARE[b.mat] ?? 1.5), idx = b.idx.filter((_, i) => b.size[Math.floor(i / 3)] >= own * SMALL); return own && idx.length ? MeshoptSimplifier.simplify(idx, b.place, 3, 0, own, ['ErrorAbsolute'])[0] : idx; }), count = list => list.reduce((n, l) => n + l.length / 3, 0);
  made = at(0);
  if (count(made) > most) { made = at(high); for (let i = 0; i < 12 && count(made) < most; i++) { const error = low ? Math.sqrt(low * high) : high / 60, list = at(error); if (count(list) > most) low = error; else { high = error; made = list; } } } else high = 0;
  const out = { pos: [], nor: [], col: [], mat: [], idx: [] };
  bits.forEach((b, n) => shaded(b.place, made[n], b, out));
  return { part: { name: part.name, c, sc, pos: Int16Array.from(out.pos, v => Math.round(v / sc)), nor: Int8Array.from(out.nor), col: Uint8Array.from(out.col), mat: Uint8Array.from(out.mat), idx: Uint32Array.from(out.idx) }, error: high };
}

/** Points at the same place become one, triangles that are there twice go. */
function joined(tris, pos, sc) {
  const ids = new Map(), place = [], known = new Set(), idx = [];
  const at = i => { const p = [0, 1, 2].map(j => pos[i * 3 + j] * sc), k = p.map(v => Math.round(v * 80)).join(); if (!ids.has(k)) { ids.set(k, place.length / 3); place.push(...p); } return ids.get(k); };
  for (let t = 0; t < tris.length; t += 3) {
    const v = [at(tris[t]), at(tris[t + 1]), at(tris[t + 2])], id = [...v].sort((a, b) => a - b).join();
    if (v[0] !== v[1] && v[1] !== v[2] && v[0] !== v[2] && !known.has(id)) { known.add(id); idx.push(...v); }
  }
  // how large the loose piece is that each triangle belongs to
  const up = Int32Array.from({ length: place.length / 3 }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, boxes = new Map();
  for (let t = 0; t < idx.length; t += 3) for (const j of [1, 2]) { const a = root(idx[t]), b = root(idx[t + j]); if (a !== b) up[a] = b; }
  idx.forEach(i => { const r = root(i); if (!boxes.has(r)) boxes.set(r, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); const b = boxes.get(r); for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], place[i * 3 + j]); b[j + 3] = Math.max(b[j + 3], place[i * 3 + j]); } });
  const size = Float32Array.from({ length: idx.length / 3 }, (_, t) => { const b = boxes.get(root(idx[t * 3])); return Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]); });
  return { place: Float32Array.from(place), idx: Uint32Array.from(idx), size };
}

/** Directions from the triangles around each point, apart where the surface has an edge. Files are not careful about which side is the front, so a neighbour that looks the other way is turned round. */
function shaded(place, idx, { mat, col }, out) {
  const face = [], around = new Map(), p = i => place.subarray(i * 3, i * 3 + 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [p(idx[t]), p(idx[t + 1]), p(idx[t + 2])], u = [0, 1, 2].map(j => b[j] - a[j]), w = [0, 1, 2].map(j => c[j] - a[j]);
    face.push([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    for (let j = 0; j < 3; j++) { const i = idx[t + j]; if (!around.has(i)) around.set(i, []); around.get(i).push(t / 3); }
  }
  const size = face.map(n => Math.hypot(...n) || 1e-9), made = new Map();
  for (let t = 0; t < idx.length; t += 3) for (let j = 0; j < 3; j++) {
    const i = idx[t + j], f = t / 3, own = face[f], sum = [0, 0, 0];
    for (const g of around.get(i)) { const dot = (own[0] * face[g][0] + own[1] * face[g][1] + own[2] * face[g][2]) / size[f] / size[g]; if (Math.abs(dot) > CREASE) for (let q = 0; q < 3; q++) sum[q] += face[g][q] * Math.sign(dot); }
    const l = Math.hypot(...sum) || 1, n = sum.map(v => Math.round(v / l * 127)), key = `${i}|${n.map(v => v >> 3)}`;
    if (!made.has(key)) { made.set(key, out.mat.length); out.pos.push(...p(i)); out.nor.push(...n); out.col.push(...col); out.mat.push(mat); }
    out.idx.push(made.get(key));
  }
}
