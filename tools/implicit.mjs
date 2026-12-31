// Shapes from a formula instead of points: f(x, y, z) is below 0 inside, above 0 outside, and about the distance to the surface near it. What flows into each other on the real thing (spokes into a rim) does so by itself.
/** The nearer of two bodies, melted together where they are less than k apart; and what both have in common, its edge rounded. */
export const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
export const both = (a, b, k) => -melt(-a, -b, k);

/** How far a place is from a closed line of [x, y], below 0 inside. */
export function flat(line) {
  const n = line.length;
  return (x, y) => {
    let near = Infinity, inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [ax, ay] = line[j], [bx, by] = line[i], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), dx = wx - ex * t, dy = wy - ey * t;
      near = Math.min(near, dx * dx + dy * dy);
      if (ay > y !== by > y && x < ex * (y - ay) / ey + ax) inside = !inside;
    }
    return Math.sqrt(near) * (inside ? -1 : 1);
  };
}

/** Which way f grows, and how fast. */
export const steep = (f, p, e = 0.1) => [0, 1, 2].map(a => { const q = [...p], r = [...p]; q[a] += e; r[a] -= e; return (f(...q) - f(...r)) / (2 * e); });

/** The surface of f within low and high, in squares of about `step`, its points moved onto the surface and lit by its slope: { pos, nor, idx } in f's own measure ("surface nets"). */
export function skin(f, low, high, step) {
  const N = low.map((v, j) => Math.ceil((high[j] - v) / step) + 1), [nx, ny, nz] = N, at = (i, j, k) => i + nx * (j + ny * k), val = new Float32Array(nx * ny * nz), which = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], idx = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[at(i, j, k)] = f(low[0] + i * step, low[1] + j * step, low[2] + k * step);
  const slope = p => steep(f, p, step * 0.05);
  const EDGES = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) EDGES.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = Array.from({ length: 8 }, (_, a) => val[at(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))]);
    let n = 0; const m = [0, 0, 0];
    for (const [a, b] of EDGES) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); n++; for (let d = 0; d < 3; d++) m[d] += (a >> d & 1) + ((b >> d & 1) - (a >> d & 1)) * t; }
    if (!n) continue;
    const mid = m.map((v, d) => low[d] + ([i, j, k][d] + v / n) * step); let p = [...mid];
    for (let r = 0; r < 3; r++) { const g = slope(p), l = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1, v = f(...p); p = p.map((q, d) => q - g[d] * v / l); }
    if (Math.hypot(...p.map((v, d) => v - mid[d])) > step) p = mid;
    const g = slope(p), l = Math.hypot(...g) || 1; which[at(i, j, k)] = pos.length; pos.push(p); nor.push(g.map(v => v / l));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = val[at(i, j, k)] < 0;
    for (let d = 0; d < 3; d++) {
      const o = [[1, 0, 0], [0, 1, 0], [0, 0, 1]][d]; if (a === val[at(i + o[0], j + o[1], k + o[2])] < 0) continue;
      const [u, v] = [[[0, 1, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0]], [[1, 0, 0], [0, 1, 0]]][d], q = (s, t) => which[at(i - u[0] * s - v[0] * t, j - u[1] * s - v[1] * t, k - u[2] * s - v[2] * t)], c = [q(1, 1), q(0, 1), q(0, 0), q(1, 0)];
      if (c.some(w => w < 0)) continue;
      idx.push(...(a ? [c[0], c[1], c[2], c[0], c[2], c[3]] : [c[0], c[2], c[1], c[0], c[3], c[2]]));
    }
  }
  return { pos, nor, idx };
}
