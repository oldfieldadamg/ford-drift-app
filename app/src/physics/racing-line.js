// The fastest way round a track: outside, inside, outside. No drawing in here.
import { clamp } from './util.js';

const EDGE = 17; // the middle of a car stays this far from the edge of the road
const at = (T, i) => { const n = T.pts.length; return T.open ? clamp(i, 0, n - 1) : ((i % n) + n) % n; };

/** How far beside the middle of the road the line runs at each track point, along T.nrm. The least bending that fits on the road. */
export function racingLine(T) {
  if (T._line) return T._line;
  const n = T.pts.length, most = Math.max(4, T.width / 2 - EDGE);
  let line;
  for (const step of [64, 32, 16, 8, 4]) { // from a rough line to a fine one
    const m = T.open ? Math.floor((n - 1) / step) + 1 : Math.max(5, Math.round(n / step)), wrap = k => (T.open ? clamp(k, 0, m - 1) : ((k % m) + m) % m);
    const id = Array.from({ length: m }, (_, k) => (T.open ? Math.min(n - 1, k * step) : Math.round(k * n / m) % n));
    const o = Float64Array.from(id, i => (line ? line[i] : 0)), X = o.map((v, k) => T.pts[id[k]][0] + T.nrm[id[k]][0] * v), Y = o.map((v, k) => T.pts[id[k]][1] + T.nrm[id[k]][1] * v);
    for (let round = 0, moved = 1; round < 400 && moved > 0.02; round++) {
      moved = 0;
      for (let q = 0; q < m; q++) {
        const k = round & 1 ? m - 1 - q : q, a = wrap(k - 2), b = wrap(k - 1), c = wrap(k + 1), d = wrap(k + 2), [px, py] = T.pts[id[k]], [nx, ny] = T.nrm[id[k]];
        const bend = (X[a] - 4 * X[b] + 6 * X[k] - 4 * X[c] + X[d]) * nx + (Y[a] - 4 * Y[b] + 6 * Y[k] - 4 * Y[c] + Y[d]) * ny, v = clamp(o[k] - bend / 6 * 1.3, -most, most);
        moved = Math.max(moved, Math.abs(v - o[k]));
        o[k] = v;
        X[k] = px + nx * v;
        Y[k] = py + ny * v;
      }
    }
    line = new Float32Array(n);
    for (let k = 0; k < m; k++) {
      const from = id[k], to = k + 1 < m ? id[k + 1] : T.open ? n - 1 : id[0] + n, next = o[wrap(k + 1)];
      for (let i = from; i <= to; i++) line[at(T, i)] = o[k] + (next - o[k]) * (to > from ? (i - from) / (to - from) : 0);
    }
  }
  const soft = line.map((_, i) => { let sum = 0; for (let j = -4; j <= 4; j++) sum += line[at(T, i + j)] * (5 - Math.abs(j)); return sum / 25; });
  return T._line = soft;
}

/** Of the racing line: length to the next point (ds) and how much it bends (bend, 1 / radius). */
export function lineShape(T) {
  if (T._shape) return T._shape;
  const line = racingLine(T), n = line.length, x = line.map((v, i) => T.pts[i][0] + T.nrm[i][0] * v), y = line.map((v, i) => T.pts[i][1] + T.nrm[i][1] * v);
  const ds = new Float32Array(n), raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const j = at(T, i + 1), a = at(T, i - 5), b = at(T, i + 5), ux = x[i] - x[a], uy = y[i] - y[a], vx = x[b] - x[i], vy = y[b] - y[i];
    ds[i] = Math.max(0.01, Math.hypot(x[j] - x[i], y[j] - y[i]));
    raw[i] = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / ((Math.hypot(ux, uy) + Math.hypot(vx, vy)) / 2 || 1);
  }
  return T._shape = { ds, bend: raw.map((_, i) => { let sum = 0; for (let j = -3; j <= 3; j++) sum += raw[at(T, i + j)]; return sum / 7; }) };
}

/** The speed to stay under at each point of the line, braking in time for all that is ahead. side(v): most sideways acceleration at a speed. brake: units/s2, shared with cornering. */
export function lineSpeeds(T, { side, brake, top }) {
  const { ds, bend } = lineShape(T), n = ds.length, speed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.abs(bend[i]);
    let low = 20, high = top;
    if (top * top * k <= side(top)) low = top;
    else for (let q = 0; q < 16; q++) { const v = (low + high) / 2; if (v * v * k <= side(v)) low = v; else high = v; }
    speed[i] = low;
  }
  for (let round = 0; round < (T.open ? 1 : 2); round++) for (let i = n - (T.open ? 2 : 1); i >= 0; i--) {
    const v = speed[at(T, i + 1)], used = Math.min(1, v * v * Math.abs(bend[i]) / side(v));
    speed[i] = Math.min(speed[i], Math.sqrt(v * v + 2 * brake * Math.sqrt(Math.max(0.05, 1 - used * used)) * ds[i]));
  }
  return speed;
}
