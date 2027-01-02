// Which triangles of a part can be seen from outside: looked at from 26 sides, as pictures of their distance. Slivers along an edge stay, or a car has cracks from close by.
const CLOSE = 0.03, SAME = 0.001, GLASS = 4, SHOWN = 0.3; // how far behind the front something of the same material may lie and still be part of it, game units: more, and a lining comes through once there are fewer triangles; which share of a triangle must be seen

/** part: as from readPart(). points: of each picture across. from(x, y, z): which of the sides count, each a direction. low: looked at from below, only what is lower than this counts, game units: from there one looks up into the hood and the doors. Returns the part with only these triangles. */
export function seenFrom(part, { points = 720, from = () => true, low = Infinity } = {}) {
  const seen = shown(part, points, from, low);
  return { ...part, idx: part.idx.filter((_, i) => seen[Math.floor(i / 3)]) };
}

/** The same as a list: 1 for each triangle that is seen. */
export function shown(part, points = 720, from = () => true, low = Infinity) {
  const { pos, idx, mat, sc } = part, n = part.mat.length, T = idx.length / 3, seen = new Uint8Array(T), met = new Uint8Array(T), depth = new Float32Array(points * points), front = new Uint8Array(points * points), px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  let most = 1; for (const v of pos) most = Math.max(most, Math.abs(v));
  const k = points / 2 / (most * 1.45);
  for (let side = 0; side < 27; side++) {
    if (side === 13) continue; // the middle is no direction
    const d = [side % 3 - 1, Math.floor(side / 3) % 3 - 1, Math.floor(side / 9) - 1], l = Math.hypot(...d), [a, b, c] = d.map(v => v / l), flat = Math.hypot(a, c), [ux, uz] = flat > 0.01 ? [-c / flat, a / flat] : [1, 0], [vx, vy, vz] = [-b * uz, uz * a - ux * c, b * ux]; // two directions across the view
    if (!from(a, b, c)) continue;
    for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; px[i] = (x * ux + z * uz) * k + points / 2; py[i] = (x * vx + y * vy + z * vz) * k + points / 2; pz[i] = (x * a + y * b + z * c) * sc; }
    const high = b < 0 ? ((low - part.c[1]) / sc) * 3 : Infinity; // of a triangle's three corners together
    depth.fill(-Infinity);
    for (const last of [false, true]) for (let t = 0; t < T; t++) {
      if (last && seen[t]) continue;
      const i = idx[t * 3], j = idx[t * 3 + 1], m = idx[t * 3 + 2]; if (last && pos[i * 3 + 1] + pos[j * 3 + 1] + pos[m * 3 + 1] > high) continue;
      const area = (px[j] - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (py[j] - py[i]);
      if (Math.abs(area) < 1e-6) continue;
      const x1 = Math.min(points - 1, Math.floor(Math.max(px[i], px[j], px[m]))), y1 = Math.min(points - 1, Math.floor(Math.max(py[i], py[j], py[m])));
      let covers = 0, wins = 0;
      for (let y = Math.max(0, Math.ceil(Math.min(py[i], py[j], py[m]))); y <= y1; y++) for (let x = Math.max(0, Math.ceil(Math.min(px[i], px[j], px[m]))); x <= x1; x++) {
        const wj = ((x - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (y - py[i])) / area, wm = ((px[j] - px[i]) * (y - py[i]) - (x - px[i]) * (py[j] - py[i])) / area;
        if (wj < 0 || wm < 0 || wj + wm > 1) continue;
        const z = pz[i] + (pz[j] - pz[i]) * wj + (pz[m] - pz[i]) * wm, at = y * points + x;
        if (!last) { if (z > depth[at]) { depth[at] = z; front[at] = mat[i]; } } else { covers++; if (z > depth[at] - (front[at] === mat[i] && mat[i] !== GLASS ? CLOSE : SAME)) wins++; }
      }
      if (last && covers) { met[t] = 1; if (wins > covers * SHOWN) seen[t] = 1; }
    }
  }
  for (let turn = 0; turn < 3; turn++) { // no point of any picture met it: it goes with its neighbours, or a dense patch would become a hole
    const near = new Set();
    for (let t = 0; t < T; t++) if (seen[t]) for (let j = 0; j < 3; j++) near.add(idx[t * 3 + j]);
    for (let t = 0; t < T; t++) if (!met[t] && [0, 1, 2].some(j => near.has(idx[t * 3 + j]))) seen[t] = 1;
  }
  return seen;
}
