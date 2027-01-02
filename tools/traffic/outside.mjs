// What can be seen of a car from outside, for the traffic's very simple shapes. The cars of a race use app/src/core/seen.js.
const PEEP = 0.4;

/** Without the triangles nobody can see from outside, such as the seats: looks at the part from 26 sides and keeps what is in front.
 * A triangle that only peeps out at an edge, such as the lining under a panel, goes too: it would come through once there are fewer triangles. */
export function outside(whole) {
  const part = { ...whole, idx: once(whole) }, { pos, idx } = part, size = 300, seen = new Uint8Array(idx.length / 3), tried = new Uint8Array(idx.length / 3), depth = new Float32Array(size * size), front = new Int32Array(size * size), covers = new Uint32Array(idx.length / 3), wins = new Uint32Array(idx.length / 3), n = pos.length / 3;
  let most = 1;
  for (const v of pos) most = Math.max(most, Math.abs(v));
  const k = size / 2 / (most * 1.75), px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  for (let side = 0; side < 27; side++) {
    if (side === 13) continue; // the middle is no direction
    const d = [side % 3 - 1, Math.floor(side / 3) % 3 - 1, Math.floor(side / 9) - 1], l = Math.hypot(...d), [a, b, c] = d.map(v => v / l);
    const flat = Math.hypot(a, c), [ux, uz] = flat > 0.01 ? [-c / flat, a / flat] : [1, 0], [vx, vy, vz] = [-b * uz, uz * a - ux * c, b * ux]; // two directions across the view
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      px[i] = (x * ux + z * uz) * k + size / 2;
      py[i] = (x * vx + y * vy + z * vz) * k + size / 2;
      pz[i] = x * a + y * b + z * c;
    }
    depth.fill(-Infinity);
    front.fill(-1);
    covers.fill(0);
    wins.fill(0);
    for (let t = 0; t < seen.length; t++) {
      const [i, j, m] = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], area = (px[j] - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (py[j] - py[i]);
      if (Math.abs(area) < 1e-6) continue;
      const x1 = Math.min(size - 1, Math.floor(Math.max(px[i], px[j], px[m]))), y1 = Math.min(size - 1, Math.floor(Math.max(py[i], py[j], py[m])));
      for (let y = Math.max(0, Math.ceil(Math.min(py[i], py[j], py[m]))); y <= y1; y++) for (let x = Math.max(0, Math.ceil(Math.min(px[i], px[j], px[m]))); x <= x1; x++) {
        const wj = ((x - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (y - py[i])) / area, wm = ((px[j] - px[i]) * (y - py[i]) - (x - px[i]) * (py[j] - py[i])) / area;
        if (wj < 0 || wm < 0 || wj + wm > 1) continue;
        covers[t]++;
        const z = pz[i] + (pz[j] - pz[i]) * wj + (pz[m] - pz[i]) * wm, at = y * size + x;
        if (z > depth[at]) { depth[at] = z; front[at] = t; }
      }
    }
    for (const t of front) if (t >= 0) wins[t]++;
    for (let t = 0; t < seen.length; t++) { if (wins[t] > covers[t] * PEEP) seen[t] = 1; if (covers[t]) tried[t] = 1; }
  }
  for (let turn = 0; turn < 3; turn++) { // too small to be met by any point of the picture: they go with their neighbours, or a dense patch would become a hole
    const shown = new Set();
    for (let t = 0; t < seen.length; t++) if (seen[t]) for (let j = 0; j < 3; j++) shown.add(idx[t * 3 + j]);
    for (let t = 0; t < seen.length; t++) if (!tried[t] && [0, 1, 2].some(j => shown.has(idx[t * 3 + j]))) seen[t] = 1;
  }
  return { ...part, idx: part.idx.filter((_, i) => seen[Math.floor(i / 3)]) };
}

/** The triangles without doubles: some models have every panel twice, once for each side. */
function once({ pos, idx }) {
  const known = new Set(), at = i => pos.subarray(i * 3, i * 3 + 3).join(), out = [];
  for (let k = 0; k < idx.length; k += 3) {
    const id = [at(idx[k]), at(idx[k + 1]), at(idx[k + 2])].sort().join(' ');
    if (!known.has(id)) { known.add(id); out.push(idx[k], idx[k + 1], idx[k + 2]); }
  }
  return Uint32Array.from(out);
}
