// Turns a model (source.js) into the parts of a car file: right way round, true size, wheels apart, not too many triangles. Works without a browser.
import { LIMITS, lighter } from '../core/lighter.js';
import { fewer } from '../core/simple-model.js';
import { clamp } from '../physics/util.js';
import { findWheels } from './wheels.js';

export const AXES = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] };
/** { [triangles of the body]: name }. The first is what the game's own cars have. A wheel gets its share of that. 0: everything. */
export const DETAIL = [[LIMITS.body.triangles, 'Recommended'], [40000, 'Lighter, for older phones'], [15000, 'Very light'], [0, 'Everything (can be slow)']];
export const HEAVY = 140000; // triangles of a whole car that can be too much on a big track

/** Which way is the front, which way is up, and how long is it? A guess from the size of the box around it. */
export function guessSetup({ pos }) {
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  pos.forEach((v, i) => { const j = i % 3; if (v < low[j]) low[j] = v; if (v > high[j]) high[j] = v; });
  const size = low.map((v, j) => high[j] - v), [flat, middle, long] = [0, 1, 2].sort((a, b) => size[a] - size[b]), name = j => `+${'xyz'[j]}`, L = size[long];
  const up = size[1] <= size[middle] * 1.05 && flat !== 1 && Math.abs(size[1] - size[flat]) < 0.2 * size[flat] ? '+y' : name(flat);
  const metres = L >= 2.5 && L <= 9 ? L : L >= 250 && L <= 900 ? L / 100 : L >= 2500 && L <= 9000 ? L / 1000 : 4.7;
  return { fwd: name(long), up, length: Math.round(metres * 100) / 100 };
}

/**
 * src: from createSource().finish(). set: { fwd, up: names from AXES, length in metres, detail, wheels: 'auto', 'names', 'shape' or 'off' }. simplifier: three's MeshoptSimplifier, ready.
 * Returns { parts: for packParts() in core/model.js, wheels, dims, triangles, before, how: how the wheels were found, or why: why not }.
 */
export function buildCar(src, set, simplifier) {
  const f = AXES[set.fwd], u = AXES[set.up], n = src.pos.length / 3;
  if (f.some((v, i) => v && u[i])) throw new Error('The front and the top cannot be the same direction. Change one of them.');
  const side = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]], pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n * 3; i += 3) [f, u, side].forEach((d, j) => {
    const v = pos[i + j] = src.pos[i] * d[0] + src.pos[i + 1] * d[1] + src.pos[i + 2] * d[2];
    nor[i + j] = src.nor[i] * d[0] + src.nor[i + 1] * d[1] + src.nor[i + 2] * d[2];
    if (v < low[j]) low[j] = v;
    if (v > high[j]) high[j] = v;
  });
  const scale = clamp(+set.length || 4.7, 0.5, 30) * 10 / (high[0] - low[0] || 1), from = [(low[0] + high[0]) / 2, low[1], (low[2] + high[2]) / 2];
  for (let i = 0; i < n * 3; i++) pos[i] = (pos[i] - from[i % 3]) * scale;
  const [len, h, wid] = high.map((v, j) => (v - low[j]) * scale), dims = { len, wid, h }, mesh = { ...src, pos, nor }, before = src.idx.length / 3;

  const found = set.wheels === 'off' ? { why: 'The wheels are part of the body, as you chose' } : findWheels(mesh, dims, set.wheels);
  const turning = new Uint8Array(before), limit = name => (name === 'body' ? { ...LIMITS.body, triangles: set.detail } : { ...LIMITS.other, triangles: Math.round(set.detail * LIMITS.other.triangles / LIMITS.body.triangles) });
  const kinds = src.mats.map(m => ({ head: 2, tail: 3, glass: 4 }[m.role] || 0));
  const make = (name, triangles, at) => {
    const part = packed(name, mesh, triangles, at);
    if (!set.detail) return part;
    const most = limit(name), less = lighter(part, most, simplifier, kinds);
    return less.idx.length / 3 > most.triangles * 1.15 ? fewer(less, most.triangles, simplifier) : less;
  };
  for (const w of found.wheels || []) for (const t of w.triangles) turning[t] = 1;
  const rest = [];
  for (let t = 0; t < before; t++) if (!turning[t]) rest.push(t);
  if (!rest.length) throw new Error('Nothing is left for the body. Choose another setting for the wheels.');
  const parts = [make('body', rest, [0, 0, 0]), ...(found.wheels || []).map((w, i) => make(`wheel${i}`, w.triangles, w.c))];
  return { parts, wheels: (found.wheels || []).map(({ c, r, front }) => ({ x: c[0], y: c[1], z: c[2], r, front })), dims, triangles: parts.reduce((s, p) => s + p.idx.length / 3, 0), before, how: found.how, why: found.why };
}

/** Some triangles of a mesh as one part of a car file: whole numbers around the middle of the part. Points that are the same in everything become one. at: where the part goes. */
function packed(name, { pos, nor, col, mat, idx }, triangles, at) {
  const now = new Int32Array(mat.length).fill(-1), used = [], low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const t of triangles) for (let j = 0; j < 3; j++) {
    const v = idx[t * 3 + j];
    if (now[v] >= 0) continue;
    now[v] = used.push(v) - 1;
    for (let q = 0; q < 3; q++) { const x = pos[v * 3 + q] - at[q]; if (x < low[q]) low[q] = x; if (x > high[q]) high[q] = x; }
  }
  const c = low.map((v, q) => (v + high[q]) / 2), sc = Math.max(...low.map((v, q) => high[q] - v), 1e-4) / 2 / 32767, first = new Map(), same = new Uint32Array(used.length);
  const P = new Int16Array(used.length * 3), N = new Int8Array(used.length * 3), C = new Uint8Array(used.length * 3), M = new Uint8Array(used.length);
  let n = 0;
  used.forEach((v, i) => {
    for (let q = 0; q < 3; q++) {
      P[n * 3 + q] = Math.round((pos[v * 3 + q] - at[q] - c[q]) / sc);
      N[n * 3 + q] = Math.round(clamp(nor[v * 3 + q], -1, 1) * 127);
      C[n * 3 + q] = Math.round(clamp(col[v * 3 + q], 0, 1) * 255);
    }
    M[n] = Math.min(255, mat[v]);
    const a = n * 3, place = ((P[a] + 32768) * 65536 + P[a + 1] + 32768) * 65536 + P[a + 2] + 32768, look = ((N[a] + 128) * 65536 + (N[a + 1] + 128) * 256 + N[a + 2] + 128) * 256 + M[n], tone = C[a] * 65536 + C[a + 1] * 256 + C[a + 2];
    const here = first.get(place), twin = here?.find(o => o.look === look && o.tone === tone);
    if (twin) { same[i] = twin.n; return; }
    if (here) here.push({ look, tone, n }); else first.set(place, [{ look, tone, n }]);
    same[i] = n++;
  });
  const list = new Uint32Array(triangles.length * 3);
  let k = 0;
  for (const t of triangles) for (let j = 0; j < 3; j++) list[k++] = same[now[idx[t * 3 + j]]];
  return { name, c, sc, pos: P.slice(0, n * 3), nor: N.slice(0, n * 3), col: C.slice(0, n * 3), mat: M.slice(0, n), idx: list };
}
