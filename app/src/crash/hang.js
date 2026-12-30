// How the corners of the model hang on the points of the soft body. Each point says where it is and how the metal around it is turned and stretched; a corner follows the four nearest points of its own panel.
// The picture (bend.js) and the contact between panels (covers.js) both use this, so that what touches is what is seen.
export const HOLD = 4, NEAR = 9; // points a corner hangs on; neighbours that say how a point is turned

/** The points of each group. */
export function groupsOf(group) { const of = new Map(); group.forEach((g, i) => { if (!of.has(g)) of.set(g, []); of.get(g).push(i); }); return of; }

/** The four points a place hangs on, and its shares of them. points: of its group. */
export function holders(rest, points, x, y, z) {
  const d = new Float64Array(HOLD + 1).fill(1e9), who = new Int32Array(HOLD + 1);
  for (const p of points) { const e = (rest[p * 3] - x) ** 2 + (rest[p * 3 + 1] - y) ** 2 + (rest[p * 3 + 2] - z) ** 2; if (e >= d[HOLD]) continue; let k = HOLD; while (k && d[k - 1] > e) { d[k] = d[k - 1]; who[k] = who[k - 1]; k--; } d[k] = e; who[k] = p; }
  const far = Math.sqrt(d[HOLD]) || 1; let sum = 0; const w = [0, 0, 0, 0].map((_, k) => { const q = Math.max(0, 1 - Math.sqrt(d[k]) / far); const v = q * q + (k ? 0 : 1e-4); sum += v; return v; });
  return { who, share: w.map(v => v / sum) };
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** For each point its neighbours, their weight, and the inverse of their spread at rest. lost: what they cannot say, because a panel is flat; sides: two ways along the panel. */
export function turns(rest, group, of, flat = 0.012) {
  const n = group.length, near = new Int32Array(n * NEAR).fill(-1), back = new Float64Array(n * 9), weigh = new Float64Array(n * NEAR), lost = new Float64Array(n * 9), sides = new Float64Array(n * 6);
  for (const i of group.keys()) {
    const by = of.get(group[i]).filter(j => j !== i).map(j => [(rest[i * 3] - rest[j * 3]) ** 2 + (rest[i * 3 + 1] - rest[j * 3 + 1]) ** 2 + (rest[i * 3 + 2] - rest[j * 3 + 2]) ** 2, j]).sort((a, b) => a[0] - b[0]).slice(0, NEAR), C = new Float64Array(9);
    by.forEach(([e, j], k) => { const w = 1 / (e + 0.004); near[i * NEAR + k] = j; weigh[i * NEAR + k] = w; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a * 3 + b] += w * (rest[j * 3 + a] - rest[i * 3 + a]) * (rest[j * 3 + b] - rest[i * 3 + b]); });
    const tr = C[0] + C[4] + C[8]; for (const a of [0, 4, 8]) C[a] += tr * flat; // in a flat panel nothing is known across it
    const [a, b, c, dd, e, f, g, h, k] = C, det = a * (e * k - f * h) - b * (dd * k - f * g) + c * (dd * h - e * g);
    [e * k - f * h, c * h - b * k, b * f - c * e, f * g - dd * k, a * k - c * g, c * dd - a * f, dd * h - e * g, b * g - a * h, a * e - b * dd].forEach((v, q) => { back[i * 9 + q] = v / det; lost[i * 9 + q] = v / det * tr * flat; });
    // the way straight across the panel, and two ways along it
    let u = [0.5, 0.6, 0.62]; for (let t = 0; t < 40; t++) { u = [0, 3, 6].map(r => lost[i * 9 + r] * u[0] + lost[i * 9 + r + 1] * u[1] + lost[i * 9 + r + 2] * u[2]); const l = Math.hypot(...u) || 1; u = u.map(v => v / l); }
    const ax = Math.abs(u[0]) < 0.6 ? [1, 0, 0] : [0, 1, 0], s = cross(u, ax), l = Math.hypot(...s), s1 = s.map(v => v / l); sides.set([...s1, ...cross(u, s1)], i * 6);
  }
  return { near, back, weigh, lost, sides };
}

/** Where a corner is drawn is a sum of points (as long as nothing is folded flat). Returns it as [[point, share], ...]. */
export function drawnFrom(rest, { near, back, weigh }, { who, share }, x, y, z) {
  const sum = new Map(), add = (p, h) => sum.set(p, (sum.get(p) || 0) + h);
  for (let k = 0; k < HOLD; k++) {
    if (share[k] < 0.01) continue;
    const i = who[k], o = i * 3, B = i * 9, d = [x - rest[o], y - rest[o + 1], z - rest[o + 2]], q = [0, 1, 2].map(r => back[B + r * 3] * d[0] + back[B + r * 3 + 1] * d[1] + back[B + r * 3 + 2] * d[2]); add(i, share[k]);
    for (let m = i * NEAR; m < (i + 1) * NEAR; m++) { const j = near[m]; if (j < 0) break; const h = share[k] * weigh[m] * ((rest[j * 3] - rest[o]) * q[0] + (rest[j * 3 + 1] - rest[o + 1]) * q[1] + (rest[j * 3 + 2] - rest[o + 2]) * q[2]); add(j, h); add(i, -h); }
  }
  return [...sum].filter(([, h]) => Math.abs(h) > 0.004);
}
