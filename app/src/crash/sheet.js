// How the metal around each point of the soft body is turned and stretched, from where its neighbours are now. For the picture of the crash lab (bend.js, on the graphics card) and for the damage while driving (damage/shape.js).
import { NEAR } from './hang.js';

export const transpose = M => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];

/** rest: places of the points at rest; the second: from turns() in hang.js. Returns { matrixAt(point, places now): 3 x 3, bent: by how much each is stretched or sheared, and helpers for stiff parts }. */
export function createSheet({ n, rest, group, names }, { near, back, weigh, lost, sides }) {
  const F = new Float64Array(9), bent = new Float32Array(n);
  const [low, right, top1] = ['engine0L', 'engine0R', 'engine1L'].map(q => names.indexOf(q)), block = p => frame(way(p, right, low), way(p, low, top1)); // the engine only turns
  const matrixAt = (i, p) => {
    if (group[i] === 'engine') { bent[i] = 0; return times(block(p), transpose(block(rest))); }
    F.fill(0); const o = i * 3;
    for (let k = i * NEAR; k < (i + 1) * NEAR; k++) { const j = near[k] * 3; if (j < 0) break; const w = weigh[k], a = p[j] - p[o], b = p[j + 1] - p[o + 1], c = p[j + 2] - p[o + 2], x = w * (rest[j] - rest[o]), y = w * (rest[j + 1] - rest[o + 1]), z = w * (rest[j + 2] - rest[o + 2]); F[0] += a * x; F[1] += a * y; F[2] += a * z; F[3] += b * x; F[4] += b * y; F[5] += b * z; F[6] += c * x; F[7] += c * y; F[8] += c * z; }
    const B = i * 9, M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[r * 3 + c] = F[r * 3] * back[B + c] + F[r * 3 + 1] * back[B + 3 + c] + F[r * 3 + 2] * back[B + 6 + c];
    // what the neighbours cannot say, mostly across a flat panel, only turns with it: so at rest every corner is where the file has it
    const e = i * 6, along = [0, 3].map(q => [0, 3, 6].map(r => M[r] * sides[e + q] + M[r + 1] * sides[e + q + 1] + M[r + 2] * sides[e + q + 2])), N = times(frame(along[0], along[1]), transpose(frame(sides.subarray(e, e + 3), sides.subarray(e + 3, e + 6)))), L = times(N, lost.subarray(B, B + 9)); for (let r = 0; r < 9; r++) M[r] += L[r];
    // a point whose panel is nearly flat, or folded flat: what is missing across it is added, square to the rest
    const cols = [0, 1, 2].map(c => Math.hypot(M[c], M[c + 3], M[c + 6]));
    for (let c = 0; c < 3; c++) if (cols[c] < 0.62) { const [a, b] = [(c + 1) % 3, (c + 2) % 3], u = [M[a], M[a + 3], M[a + 6]], v = [M[b], M[b + 3], M[b + 6]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...x) || 1, add = 0.62 - cols[c]; for (let r = 0; r < 3; r++) M[r * 3 + c] += x[r] / l * add; }
    else if (cols[c] > 1.5) for (let r = 0; r < 3; r++) M[r * 3 + c] *= 1.5 / cols[c];
    bent[i] = Math.abs(cols[0] - 1) + Math.abs(cols[1] - 1) + Math.abs(cols[2] - 1) + 0.7 * (Math.abs(M[0] * M[1] + M[3] * M[4] + M[6] * M[7]) + Math.abs(M[1] * M[2] + M[4] * M[5] + M[7] * M[8]) + Math.abs(M[0] * M[2] + M[3] * M[5] + M[6] * M[8]));
    return M;
  };
  /** Three sides of a stiff part from the way its axle points and what was up. */
  const frame = (a, up) => { let l = Math.hypot(...a) || 1; const x = [a[0] / l, a[1] / l, a[2] / l], z0 = [x[1] * up[2] - x[2] * up[1], x[2] * up[0] - x[0] * up[2], x[0] * up[1] - x[1] * up[0]]; l = Math.hypot(...z0) || 1; const z = z0.map(v => v / l), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const times = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };
  const mid = (p, a, b) => [0, 1, 2].map(k => (p[a * 3 + k] + p[b * 3 + k]) / 2), way = (p, a, b, s = 1) => [0, 1, 2].map(k => (p[b * 3 + k] - p[a * 3 + k]) * s);
  return { matrixAt, bent, frame, times, mid, way };
}
