// A car under its cover: cloth, sewn a little wider than the car, that falls onto the outline of one of the game's cars and is drawn in at its foot by an elastic. The folds are worked out, not drawn: points on springs (position based, Müller et al. 2007) that a picture of distances to the car keeps outside.

export const CLOTH = 7; // what the points are made of, see lot.js
const CELL = 0.4, OFF = 0.16, WIDE = 1.9, HEM = 1.9, STEP = 0.75; // game units: squares of the distances; how far the cloth stays off the car; how far from the car it starts; how high its foot hangs; from point to point
const SLACK = 1.0, STEPS = 520, ROUNDS = 14;

/** How far each place is from the car, below 0 inside: a function (x, y, z). parts: what is solid, as from readPart(). */
function outline(parts, { len, wid, h }) {
  const nx = Math.ceil((len + 14) / CELL), ny = Math.ceil((h + 7) / CELL), nz = Math.ceil((wid + 14) / CELL), x0 = -nx * CELL / 2, z0 = -nz * CELL / 2, top = new Float32Array(nx * nz).fill(-1), side = new Float32Array(nx * ny).fill(-1);
  for (const { pos, idx, sc, c } of parts) for (let t = 0; t < idx.length; t += 3) {
    const [a, b, d] = [0, 1, 2].map(j => [0, 1, 2].map(k => pos[idx[t + j] * 3 + k] * sc + c[k])), n = Math.min(80, 1 + Math.ceil(Math.max(Math.hypot(...a.map((v, k) => v - b[k])), Math.hypot(...a.map((v, k) => v - d[k])), Math.hypot(...b.map((v, k) => v - d[k]))) / (CELL * 0.7)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const [x, y, z] = a.map((v, k) => v + (b[k] - v) * i / n + (d[k] - v) * j / n), u = Math.floor((x - x0) / CELL), w = Math.floor((z - z0) / CELL), q = Math.floor(y / CELL); if (u < 0 || u >= nx || w < 0 || w >= nz || q < 0 || q >= ny) continue; top[w * nx + u] = Math.max(top[w * nx + u], y); side[q * nx + u] = Math.max(side[q * nx + u], Math.abs(z)); }
  }
  for (let q = 2; q >= 0; q--) for (let u = 0; u < nx; u++) side[q * nx + u] = Math.max(side[q * nx + u], side[(q + 1) * nx + u]); // under the sills
  const FAR = 1e6, n = nx * ny * nz, at = (u, q, w) => (w * ny + q) * nx + u, solid = (u, q, w) => (q + 0.5) * CELL < top[w * nx + u] && Math.abs(z0 + (w + 0.5) * CELL) < side[q * nx + u];
  const spread = inside => { // squared distance to the nearest place that is (or is not) solid, one direction after the other (Felzenszwalb and Huttenlocher)
    const f = new Float32Array(n); for (let w = 0; w < nz; w++) for (let q = 0; q < ny; q++) for (let u = 0; u < nx; u++) f[at(u, q, w)] = solid(u, q, w) === inside ? 0 : FAR;
    const line = (start, step, m) => { const g = Float32Array.from({ length: m }, (_, i) => f[start + i * step]), v = [0], z = [-Infinity, Infinity]; for (let i = 1; i < m; i++) { let s; for (;;) { const p = v.at(-1); s = (g[i] + i * i - g[p] - p * p) / (2 * i - 2 * p); if (s > z.at(-2)) break; v.pop(); z.pop(); } z.pop(); z.push(s, Infinity); v.push(i); } for (let i = 0, k = 0; i < m; i++) { while (z[k + 1] < i) k++; f[start + i * step] = (i - v[k]) ** 2 + g[v[k]]; } };
    for (let w = 0; w < nz; w++) for (let q = 0; q < ny; q++) line(at(0, q, w), 1, nx);
    for (let w = 0; w < nz; w++) for (let u = 0; u < nx; u++) line(at(u, 0, w), nx, ny);
    for (let q = 0; q < ny; q++) for (let u = 0; u < nx; u++) line(at(u, q, 0), nx * ny, nz);
    return f;
  };
  const out = spread(true), into = spread(false), d = out.map((v, i) => (Math.sqrt(v) - Math.sqrt(into[i])) * CELL), clamp = (v, m) => Math.max(0, Math.min(m - 1.001, v));
  return (x, y, z) => { const u = clamp((x - x0) / CELL - 0.5, nx), q = clamp(y / CELL - 0.5, ny), w = clamp((z - z0) / CELL - 0.5, nz), [i, j, k] = [u, q, w].map(Math.floor), [a, b, c] = [u - i, q - j, w - k]; let s = 0; for (let e = 0; e < 8; e++) s += d[at(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))] * (e & 1 ? a : 1 - a) * (e >> 1 & 1 ? b : 1 - b) * (e >> 2 ? c : 1 - c); return s; };
}

/** parts: the body of a car. Returns cloth(step). seed: other folds. */
export function covered(parts, dims, seed = 1) {
  const far = outline(parts, dims), { len, wid, h } = dims, mid = [0, h * 0.3, 0];
  // the surface of a box, five of its sides, is laid around the car: no point where many corners meet
  const nx = Math.round((len + 4) / STEP), nz = Math.round((wid + 4) / STEP), ny = Math.round(h * 0.85 / STEP), ids = new Map(), p = [], hem = [], quads = [];
  const point = (i, j, k) => { // i along, j up, k across, on the box
    const key = `${i} ${j} ${k}`; if (ids.has(key)) return ids.get(key);
    const way = [(i / nx - 0.5) * (len + 4), j / ny * h * 0.9 - (j ? 0 : 0), (k / nz - 0.5) * (wid + 4)], from = [way[0] * 0.72, mid[1], way[2] * 0.3], to = [way[0] * 1.6 - from[0] * 0.6, j / ny * (h * 1.1) , way[2] * 2.2 - from[2]]; if (j === ny) to[1] = h * 2.4;
    if (j < ny) { from[1] = HEM + j / ny * (h * 0.62); to[1] = from[1]; } const l = Math.hypot(...to.map((v, n) => v - from[n])); let t = l; while (t > 0 && far(...from.map((v, n) => v + (to[n] - v) * t / l)) > WIDE) t -= 0.1;
    ids.set(key, p.length); if (!j) hem.push(p.length); p.push(from.map((v, n) => v + (to[n] - v) * t / l)); return p.length - 1;
  };
  const quad = (a, b, c, d) => quads.push([a, b, c, d]);
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) quad(point(i, ny, k), point(i + 1, ny, k), point(i + 1, ny, k + 1), point(i, ny, k + 1));
  for (const k of [0, nz]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) quad(point(i, j, k), point(i + 1, j, k), point(i + 1, j + 1, k), point(i, j + 1, k));
  for (const i of [0, nx]) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) quad(point(i, j, k), point(i, j, k + 1), point(i, j + 1, k + 1), point(i, j + 1, k));
  // springs along the threads, weaker ones across them, and from every second point so that it does not crease like paper
  const n = p.length, links = new Map(), apart = (a, b) => Math.hypot(...p[a].map((v, i) => v - p[b][i])), isHem = new Set(hem), beside = Array.from({ length: n }, () => new Set());
  const link = (a, b, stiff, k = SLACK) => { const key = a < b ? `${a} ${b}` : `${b} ${a}`; if (!links.has(key)) links.set(key, [a, b, apart(a, b) * k, stiff]); };
  for (const [a, b, c, d] of quads) { for (const [u, v] of [[a, b], [b, c], [c, d], [d, a]]) { link(u, v, 1, isHem.has(u) && isHem.has(v) ? 0.86 : SLACK); beside[u].add(v); beside[v].add(u); } link(a, c, 0.35); link(b, d, 0.35); }
  for (const [a, b, c, d] of quads) for (const [u, v, w] of [[a, b, c], [b, c, d], [c, d, a], [d, a, b]]) for (const e of beside[v]) if (e !== u && e !== w && !beside[u].has(e) && ![a, b, c, d].includes(e)) { const line = p[v].map((q, i) => (q - p[u][i])), next = p[e].map((q, i) => q - p[v][i]), dot = line.reduce((s, q, i) => s + q * next[i], 0) / apart(u, v) / apart(v, e); if (dot > 0.75) link(u, e, 0.06); }
  const list = [...links.values()], x = Float64Array.from(p.flat()), was = x.slice(); let r = seed * 7919; const luck = () => ((r = (r * 48271) % 2147483647) / 2147483647 - 0.5);
  for (let i = 0; i < x.length; i++) x[i] += luck() * 0.12;
  /** Out of the car again, where a point got into it. It rubs on the lacquer. */
  const push = () => {
    for (let i = 0; i < n; i++) {
      const [a, b, c] = [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], d = far(a, b, c); if (b < 0.25) x[i * 3 + 1] = 0.25;
      if (d < OFF) { const e = 0.3, g = [far(a + e, b, c) - far(a - e, b, c), far(a, b + e, c) - far(a, b - e, c), far(a, b, c + e) - far(a, b, c - e)], l = Math.hypot(...g) || 1; for (let k = 0; k < 3; k++) { x[i * 3 + k] += g[k] / l * (OFF - d); was[i * 3 + k] += (x[i * 3 + k] - was[i * 3 + k]) * 0.55; } }
    }
  };
  for (let step = 0; step < STEPS; step++) {
    const calm = 0.985 - 0.06 * (step / STEPS);
    for (let i = 0; i < n * 3; i++) { const v = (x[i] - was[i]) * calm; was[i] = x[i]; x[i] += v + (i % 3 === 1 ? -0.012 : 0); }
    for (let round = 0; round < ROUNDS; round++) for (const [a, b, rest, stiff] of list) { const dx = x[b * 3] - x[a * 3], dy = x[b * 3 + 1] - x[a * 3 + 1], dz = x[b * 3 + 2] - x[a * 3 + 2], l = Math.hypot(dx, dy, dz) || 1e-6, m = (l - rest) / l * 0.5 * (l < rest ? stiff * 0.35 : stiff); x[a * 3] += dx * m; x[a * 3 + 1] += dy * m; x[a * 3 + 2] += dz * m; x[b * 3] -= dx * m; x[b * 3 + 1] -= dy * m; x[b * 3 + 2] -= dz * m; }
    push();
  }
  for (let k = 0; k < 2; k++) { const old = x.slice(); for (let i = 0; i < n; i++) { const by = [...beside[i]]; for (let e = 0; e < 3; e++) x[i * 3 + e] += (by.reduce((s, j) => s + old[j * 3 + e], 0) / by.length - old[i * 3 + e]) * (isHem.has(i) ? 0.1 : 0.3); } push(); } // cloth does not crease as sharply as points on springs do
  const hollow = Array.from({ length: n }, (_, i) => { // how deep it lies between the points around it: folds stay to be seen where there are too few points for them
    const at = k => [x[k * 3], x[k * 3 + 1], x[k * 3 + 2]], a = at(i), by = [...beside[i]].map(at), mean = by.reduce((m, q) => m.map((v, k) => v + q[k] / by.length), [0, 0, 0]), way = [a[0] * 0.3, a[1] - h * 0.35, a[2]], l = Math.hypot(...way) || 1; return mean.reduce((d, v, k) => d + (v - a[k]) * way[k] / l, 0) / STEP; });
  const shade = i => Math.round(255 * Math.max(0.45, Math.min(1, 0.88 - 1.9 * hollow[i])));
  /** The cloth as a part, with every point of the grid or only each step-th. */
  return step => {
    const some = m => [...new Set([...Array.from({ length: Math.ceil(m / step) }, (_, i) => i * step), m])], I = some(nx), J = some(ny), K = some(nz), faces = [], at = (i, j, k) => ids.get(`${i} ${j} ${k}`);
    const each = (A, B, f) => { for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) faces.push([f(A[i - 1], B[j - 1]), f(A[i], B[j - 1]), f(A[i], B[j]), f(A[i - 1], B[j])]); };
    each(I, K, (i, k) => at(i, ny, k)); for (const k of [0, nz]) each(I, J, (i, j) => at(i, j, k)); for (const i of [0, nx]) each(K, J, (k, j) => at(i, j, k));
    const nor = new Float64Array(n * 3), idx = [], spot = i => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]];
    for (const [a, b, c, d] of faces) for (let tri of [[a, b, c], [a, c, d]]) {
      const [A, B, C] = tri.map(spot), u = B.map((v, k) => v - A[k]), w = C.map((v, k) => v - A[k]); let m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (m[0] * A[0] * 0.3 + m[1] * (A[1] - h * 0.35) + m[2] * A[2] < 0) { m = m.map(v => -v); tri = [tri[0], tri[2], tri[1]]; }
      for (const i of tri) for (let k = 0; k < 3; k++) nor[i * 3 + k] += m[k]; idx.push(...tri);
    }
    const most = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 32700;
    for (let i = 0; i < n; i++) { const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) nor[i * 3 + k] *= 127 / l; }
    return { name: 'body', c: [0, 0, 0], sc: most, pos: Int16Array.from(x, v => Math.round(v / most)), nor: Int8Array.from(nor, Math.round), col: Uint8Array.from({ length: n * 3 }, (_, i) => shade(Math.floor(i / 3))), mat: new Uint8Array(n).fill(CLOTH), idx: Uint32Array.from(idx) };
  };
}
