// Finds the first triangle that a ray meets: boxes within boxes, for the light on a car (car-shade.mjs).
const FEW = 4, BINS = 12;

/** t: corners of the triangles, nine numbers each. Returns { hit(ox, oy, oz, dx, dy, dz, most) }: how far it is to the first one, or most. */
export function rayTree(t) {
  const n = t.length / 9, order = Uint32Array.from({ length: n }, (_, i) => i), mid = new Float32Array(n * 3), low = new Float32Array(n * 3), high = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const a = t[i * 9 + j], b = t[i * 9 + 3 + j], c = t[i * 9 + 6 + j];
    low[i * 3 + j] = Math.min(a, b, c); high[i * 3 + j] = Math.max(a, b, c); mid[i * 3 + j] = (low[i * 3 + j] + high[i * 3 + j]) / 2;
  }
  const box = new Float32Array(Math.max(1, n * 2) * 6), first = new Int32Array(Math.max(1, n * 2)), count = new Int32Array(Math.max(1, n * 2)), axis = new Uint8Array(Math.max(1, n * 2)); // count 0: first is the left child, the right one follows it
  let nodes = 1;
  const area = b => { const x = b[3] - b[0], y = b[4] - b[1], z = b[5] - b[2]; return x < 0 ? 0 : x * y + y * z + z * x; }, empty = () => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const grow = (b, i) => { for (let j = 0; j < 3; j++) { if (low[i * 3 + j] < b[j]) b[j] = low[i * 3 + j]; if (high[i * 3 + j] > b[j + 3]) b[j + 3] = high[i * 3 + j]; } };
  const join = (a, b) => [0, 1, 2, 3, 4, 5].map(j => (j < 3 ? Math.min(a[j], b[j]) : Math.max(a[j], b[j])));
  const todo = [[0, 0, n]];
  while (todo.length) {
    const [node, from, to] = todo.pop(), b = empty(), m = empty();
    for (let k = from; k < to; k++) { const i = order[k]; grow(b, i); for (let j = 0; j < 3; j++) { m[j] = Math.min(m[j], mid[i * 3 + j]); m[j + 3] = Math.max(m[j + 3], mid[i * 3 + j]); } }
    box.set(b, node * 6);
    first[node] = from; count[node] = to - from;
    if (to - from <= FEW) continue;
    const size = [0, 1, 2].map(j => m[j + 3] - m[j]), long = size.indexOf(Math.max(...size));
    if (!(size[long] > 0)) continue;
    const bin = i => Math.min(BINS - 1, Math.floor((mid[i * 3 + long] - m[long]) / size[long] * BINS)), bins = Array.from({ length: BINS }, () => ({ n: 0, b: empty() }));
    for (let k = from; k < to; k++) { const c = bins[bin(order[k])]; c.n++; grow(c.b, order[k]); }
    let best = Infinity, cut = 0;
    for (let c = 1; c < BINS; c++) {
      let [l, r, nl, nr] = [empty(), empty(), 0, 0];
      bins.forEach((v, i) => { if (!v.n) return; if (i < c) { l = join(l, v.b); nl += v.n; } else { r = join(r, v.b); nr += v.n; } });
      const cost = nl && nr ? area(l) * nl + area(r) * nr : Infinity;
      if (cost < best) { best = cost; cut = c; }
    }
    if (!cut) continue;
    let i = from, j = to - 1;
    while (i <= j) { if (bin(order[i]) < cut) i++; else { const o = order[i]; order[i] = order[j]; order[j--] = o; } }
    first[node] = nodes; count[node] = 0; axis[node] = long;
    todo.push([nodes, from, i], [nodes + 1, i, to]);
    nodes += 2;
  }
  const f = new Float32Array(n * 9); // corner and two edges, in the order of the boxes
  order.forEach((i, k) => { for (let j = 0; j < 3; j++) { f[k * 9 + j] = t[i * 9 + j]; f[k * 9 + 3 + j] = t[i * 9 + 3 + j] - t[i * 9 + j]; f[k * 9 + 6 + j] = t[i * 9 + 6 + j] - t[i * 9 + j]; } });
  const stack = new Int32Array(128);
  return {
    hit(ox, oy, oz, dx, dy, dz, most) {
      const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
      let best = most, top = n ? 1 : 0;
      stack[0] = 0;
      while (top) {
        const node = stack[--top], o = node * 6;
        const x0 = (box[o] - ox) * ix, x1 = (box[o + 3] - ox) * ix, y0 = (box[o + 1] - oy) * iy, y1 = (box[o + 4] - oy) * iy, z0 = (box[o + 2] - oz) * iz, z1 = (box[o + 5] - oz) * iz;
        const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0), far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), best);
        if (near > far) continue;
        if (!count[node]) { // the nearer half first: what it finds makes the other one superfluous
          const a = first[node], turn = axis[node] === 0 ? dx < 0 : axis[node] === 1 ? dy < 0 : dz < 0;
          stack[top++] = turn ? a : a + 1; stack[top++] = turn ? a + 1 : a;
          continue;
        }
        for (let k = first[node], end = k + count[node]; k < end; k++) {
          const q = k * 9, ax = f[q + 3], ay = f[q + 4], az = f[q + 5], bx = f[q + 6], by = f[q + 7], bz = f[q + 8];
          const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz;
          if (Math.abs(det) < 1e-12) continue;
          const inv = 1 / det, sx = ox - f[q], sy = oy - f[q + 1], sz = oz - f[q + 2], u = (sx * px + sy * py + sz * pz) * inv;
          if (u < 0 || u > 1) continue;
          const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) * inv;
          if (v < 0 || u + v > 1) continue;
          const d = (bx * qx + by * qy + bz * qz) * inv;
          if (d > 0 && d < best) best = d;
        }
      }
      return best;
    },
  };
}
