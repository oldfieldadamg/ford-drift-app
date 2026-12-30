// The smoothest way along a road between two limits: its curve changes as little as it can. For drift-line.js.
// Every point may move sideways between lo and hi. What is made small is the square of the change of curve along the way (and, with bend, of the curve itself).
// That is a problem with a band matrix, solved by the interior point method: a few dozen small steps, some milliseconds for a mile.

const REACH = 80; // the ends of a loop overlap by this many points, then the seam cannot be seen

/** track: { pts, nrm, open }. lo, hi: limits beside the middle for every point of it, positive along nrm. step: units between the points that are moved. bend: how much the curve itself counts. Returns the place for every point of the track. */
export function smoothest(track, lo, hi, { step = 25, bend = 0, rounds = 5 } = {}) {
  const { pts, nrm, open } = track, n = pts.length, next = i => (open ? Math.min(n - 1, i + 1) : (i + 1) % n), way = new Float64Array(n + 1); // the points of a track are not evenly apart: way is where each lies
  for (let i = 0; i < n; i++) way[i + 1] = way[i] + Math.hypot(pts[next(i)][0] - pts[i][0], pts[next(i)][1] - pts[i][1]);
  const len = way[open ? n - 1 : n], m = Math.max(12, Math.round(len / step)), wrap = open ? 0 : Math.min(m, REACH), N = open ? m + 1 : m + 2 * wrap;
  let near = 0;
  const at = k => { const s = (open ? k : ((k - wrap) % m + m) % m) * len / m; while (near < n - 1 && way[near + 1] <= s) near++; while (near && way[near] > s) near--; return near + Math.min(1, (s - way[near]) / Math.max(1e-6, way[near + 1] - way[near])); };
  const [Cx, Cy, Qx, Qy, A, B, X, Y] = Array.from({ length: 8 }, () => new Float64Array(N));
  let d = new Float64Array(N);
  for (let k = 0; k < N; k++) {
    const u = at(k), i = Math.min(n - 1, Math.floor(u)), f = u - i, j = next(i), qx = nrm[i][0] + (nrm[j][0] - nrm[i][0]) * f, qy = nrm[i][1] + (nrm[j][1] - nrm[i][1]) * f, l = Math.hypot(qx, qy);
    Cx[k] = pts[i][0] + (pts[j][0] - pts[i][0]) * f; Cy[k] = pts[i][1] + (pts[j][1] - pts[i][1]) * f; Qx[k] = qx / l; Qy[k] = qy / l;
    A[k] = lo[i] + (lo[j] - lo[i]) * f; B[k] = hi[i] + (hi[j] - hi[i]) * f;
    if (B[k] - A[k] < 2) { const c = (A[k] + B[k]) / 2; A[k] = c - 1; B[k] = c + 1; } // the method needs some room
    d[k] = (A[k] + B[k]) / 2;
  }
  const THIRD = [-1, 3, -3, 1], SECOND = [1, -2, 1], e = new Float64Array(4);
  for (let r = 0; r < rounds; r++) {
    for (let k = 0; k < N; k++) { X[k] = Cx[k] + Qx[k] * d[k]; Y[k] = Cy[k] + Qy[k] * d[k]; }
    const H = Array.from({ length: 4 }, () => new Float64Array(N)), g = new Float64Array(N); // half the square's second part and its first
    const row = (k, coefs, weight) => { // a difference of neighbouring points, seen across the line as it runs now
      const z = k + coefs.length - 1, l = Math.hypot(X[z] - X[k], Y[z] - Y[k]) || 1, nx = -(Y[z] - Y[k]) / l, ny = (X[z] - X[k]) / l;
      let still = 0;
      for (let i = 0; i < coefs.length; i++) { still += coefs[i] * (Cx[k + i] * nx + Cy[k + i] * ny); e[i] = coefs[i] * (Qx[k + i] * nx + Qy[k + i] * ny); }
      for (let i = 0; i < coefs.length; i++) { g[k + i] += weight * e[i] * still; for (let j = 0; j <= i; j++) H[i - j][k + i] += weight * e[i] * e[j]; }
    };
    const gap = k => Math.max(4, Math.hypot(X[k + 1] - X[k], Y[k + 1] - Y[k])) / step;
    for (let k = 0; k + 3 < N; k++) row(k, THIRD, ((gap(k) + gap(k + 1) + gap(k + 2)) / 3) ** -5);
    if (bend) for (let k = 0; k + 2 < N; k++) row(k, SECOND, bend * ((gap(k) + gap(k + 1)) / 2) ** -3);
    d = between(H, g, A, B, d);
  }
  const out = new Float64Array(n), curve = u => { // through four neighbours
    const i = Math.min(N - 2, Math.max(0, Math.floor(u))), f = u - i, a = d[Math.max(0, i - 1)], b = d[i], c = d[i + 1], z = d[Math.min(N - 1, i + 2)];
    return b + f * ((c - a) / 2 + f * (a - 2.5 * b + 2 * c - z / 2 + f * (1.5 * (b - c) + (z - a) / 2)));
  };
  for (let i = 0; i < n; i++) {
    const s = way[i] * m / len;
    if (open) { out[i] = curve(s); continue; }
    const seam = Math.min(s, m - s), v = curve(s + wrap);
    if (seam >= wrap / 2) { out[i] = v; continue; }
    const w = 0.5 + seam / wrap; // the same place at the other end of the overlap
    out[i] = v * w + curve(s < m / 2 ? s + wrap + m : s + wrap - m) * (1 - w);
  }
  return out;
}

/** Smallest d'Hd / 2 + g'd with lo < d < hi. H: the diagonal and the three beside it, H[k][i] belongs to i and i - k. */
function between(H, g, lo, hi, from) {
  const n = g.length, w = H.length - 1, L = H.map(() => new Float64Array(n)), [d, a, b, t, da, db] = Array.from({ length: 6 }, () => new Float64Array(n));
  let top = 0;
  for (let i = 0; i < n; i++) { const m = 0.02 * (hi[i] - lo[i]); d[i] = Math.min(hi[i] - m, Math.max(lo[i] + m, from[i])); top = Math.max(top, H[0][i]); }
  for (let i = 0; i < n; i++) { a[i] = top * 1e-3 / (d[i] - lo[i]); b[i] = top * 1e-3 / (hi[i] - d[i]); }
  for (let step = 0; step < 60; step++) {
    let mean = 0;
    for (let i = 0; i < n; i++) mean += a[i] * (d[i] - lo[i]) + b[i] * (hi[i] - d[i]);
    mean /= 2 * n;
    if (mean < top * 1e-12) break;
    const goal = mean * 0.15;
    for (let i = 0; i < n; i++) {
      let r = g[i];
      for (let q = Math.max(0, i - w); q <= i; q++) r += H[i - q][i] * d[q];
      for (let q = i + 1; q <= Math.min(n - 1, i + w); q++) r += H[q - i][q] * d[q];
      t[i] = -(r - goal / (d[i] - lo[i]) + goal / (hi[i] - d[i]));
      for (let q = Math.min(w, i); q >= 0; q--) { // H and the walls as L L'
        const j = i - q;
        let s = H[q][i];
        if (!q) s += a[i] / (d[i] - lo[i]) + b[i] / (hi[i] - d[i]);
        for (let k = Math.max(0, i - w); k < j; k++) s -= L[i - k][i] * L[j - k][j];
        if (q) L[q][i] = s / L[0][j]; else L[0][i] = Math.sqrt(Math.max(1e-300, s));
      }
      let s = t[i];
      for (let q = 1; q <= Math.min(w, i); q++) s -= L[q][i] * t[i - q];
      t[i] = s / L[0][i];
    }
    let go = 1;
    for (let i = n - 1; i >= 0; i--) {
      let s = t[i];
      for (let q = 1; q <= w && i + q < n; q++) s -= L[q][i + q] * t[i + q];
      t[i] = s / L[0][i];
      const u = d[i] - lo[i], v = hi[i] - d[i];
      da[i] = goal / u - a[i] - a[i] * t[i] / u; db[i] = goal / v - b[i] + b[i] * t[i] / v;
      if (t[i] < 0) go = Math.min(go, 0.97 * u / -t[i]); else if (t[i] > 0) go = Math.min(go, 0.97 * v / t[i]);
      if (da[i] < 0) go = Math.min(go, 0.97 * a[i] / -da[i]);
      if (db[i] < 0) go = Math.min(go, 0.97 * b[i] / -db[i]);
    }
    for (let i = 0; i < n; i++) { d[i] += go * t[i]; a[i] += go * da[i]; b[i] += go * db[i]; }
  }
  return d;
}
