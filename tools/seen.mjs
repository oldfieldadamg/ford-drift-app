// Which triangles of a car can be seen from a few places: its cabin from the driver's head, its inside from around the car. Used by the scripts that make the detailed cars.

/** { sees(eye, target, fov, size): marks what is in view, both: glass is looked through; seen: a 1 for each triangle }. pos: flat list of points, idx: triangles, clear: a 1 for each triangle that is glass. */
export function viewer(pos, idx, clear) {
  const count = idx.length / 3, seen = new Uint8Array(count), X = new Float32Array(pos.length / 3), Y = new Float32Array(X.length), W = new Float32Array(X.length);
  function sees(eye, target, fov, size) {
    const unit = v => { const l = Math.hypot(...v); return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const f = unit(target.map((v, i) => v - eye[i])), r = unit(cross(f, Math.abs(f[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0])), u = cross(r, f), k = size / 2 / Math.tan(fov * Math.PI / 360);
    for (let i = 0; i < X.length; i++) {
      const x = pos[i * 3] - eye[0], y = pos[i * 3 + 1] - eye[1], z = pos[i * 3 + 2] - eye[2], w = W[i] = x * f[0] + y * f[1] + z * f[2];
      X[i] = size / 2 + (x * r[0] + y * r[1] + z * r[2]) * k / w;
      Y[i] = size / 2 - (x * u[0] + y * u[1] + z * u[2]) * k / w;
    }
    const depth = new Float32Array(size * size), who = new Int32Array(size * size).fill(-1);
    for (let t = 0; t < count; t++) {
      const [a, b, c] = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]];
      if (W[a] < 1e-3 || W[b] < 1e-3 || W[c] < 1e-3) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(X[a], X[b], X[c]) - 0.5)), x1 = Math.min(size - 1, Math.floor(Math.max(X[a], X[b], X[c]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(Y[a], Y[b], Y[c]) - 0.5)), y1 = Math.min(size - 1, Math.floor(Math.max(Y[a], Y[b], Y[c]) - 0.5));
      const area = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]);
      if (x0 > x1 || y0 > y1 || Math.abs(area) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, v = ((px - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (py - Y[a])) / area, w = ((X[b] - X[a]) * (py - Y[a]) - (px - X[a]) * (Y[b] - Y[a])) / area;
        if (v < 0 || w < 0 || v + w > 1) continue;
        const near = (1 - v - w) / W[a] + v / W[b] + w / W[c], at = y * size + x; // 1 / distance changes evenly over the picture
        if (clear?.[t]) { if (near > depth[at]) seen[t] ||= 2; continue; }
        if (near > depth[at]) { depth[at] = near; who[at] = t; }
      }
    }
    for (const t of who) if (t >= 0) seen[t] = 1;
  }
  return {
    seen, sees,
    /** All around a point, six pictures. */
    around(eye, size) { for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) sees(eye, eye.map((v, i) => v + d[i]), 91, size); },
    /** What was seen and the triangles next to it, so that no small one is missing at an edge. */
    grown(steps = 1) {
      let now = Uint8Array.from(seen, v => +!!v);
      for (let s = 0; s < steps; s++) {
        const near = new Uint8Array(X.length);
        idx.forEach((i, k) => { if (now[k / 3 | 0]) near[i] = 1; });
        now = now.map((v, t) => v || near[idx[t * 3]] || near[idx[t * 3 + 1]] || near[idx[t * 3 + 2]]);
      }
      return now;
    },
  };
}
