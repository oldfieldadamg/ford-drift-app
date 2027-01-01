// The way round a track that bends the least: wide in, close to the inside, wide out. Drawn for the player and driven by opponents.
import { ONE_G, terrainAt } from './terrain.js';
import { v27Idx } from './track.js';
import { clamp } from './util.js';

const EDGE = 17; // the middle of the car stays this far from the edge of the road
const INSIDE = 5; // how much more a bend counts where the points are close together, on the inside of a corner. Without it the line cuts so close that it bends more than the road
const HAIRPIN = 0.45; // the line comes at most this share of the way to the centre of a corner
const STEPS = [64, 32, 16, 8, 4, 2, 1]; // first the whole track with few points, then finer

/** How far beside the middle of the road the line runs at each point of the track, positive along T.nrm. Worked out once per track. */
export function racingLine(T) {
  if (T._line) return T._line;
  const n = T.pts.length, room = Math.max(4, T.width / 2 - EDGE), tight = side => Float32Array.from(T.kap, k => Math.min(room, HAIRPIN / Math.max(1e-6, k * side)));
  const most = tight(1), least = tight(-1).map(v => -v);
  let line = new Float32Array(n);
  for (const step of STEPS) {
    const m = T.open ? Math.floor((n - 1) / step) + 1 : Math.round(n / step);
    if (m < 5) continue;
    const at = k => (T.open ? Math.min(n - 1, k * step) : Math.round(k * n / m)), wrap = k => (T.open ? clamp(k, 0, m - 1) : ((k % m) + m) % m);
    const off = Float64Array.from({ length: m }, (_, k) => line[at(k)]), x = new Float64Array(m), y = new Float64Array(m);
    const px = new Float64Array(m), py = new Float64Array(m), nx = new Float64Array(m), ny = new Float64Array(m), lo = new Float64Array(m), hi = new Float64Array(m); // plain numbers, because this is done some hundred times for each point
    for (let k = 0; k < m; k++) { const i = at(k); [px[k], py[k]] = T.pts[i]; [nx[k], ny[k]] = T.nrm[i]; lo[k] = least[i]; hi[k] = most[i]; }
    const put = (k, v) => { off[k] = v; x[k] = px[k] + nx[k] * v; y[k] = py[k] + ny[k] * v; };
    for (let k = 0; k < m; k++) put(k, off[k]);
    const stiff = new Float64Array(m);
    for (let round = 0; round < (step > 2 ? 400 : 60); round++) { // each point moves sideways to where its stretch is straightest
      if (round % 10 === 0) for (let k = 0; k < m; k++) { const a = wrap(k - 1), b = wrap(k + 1); stiff[k] = (200 / (Math.hypot(x[k] - x[a], y[k] - y[a]) + Math.hypot(x[b] - x[k], y[b] - y[k]) + 1)) ** INSIDE; }
      let moved = 0;
      for (let q = 0; q < m; q++) {
        const k = round % 2 ? m - 1 - q : q, a = wrap(k - 2), b = wrap(k - 1), c = wrap(k + 1), d = wrap(k + 2), u = stiff[b], v = stiff[k], w = stiff[c];
        const pullX = u * (x[a] - 2 * x[b] + x[k]) - 2 * v * (x[b] - 2 * x[k] + x[c]) + w * (x[k] - 2 * x[c] + x[d]), pullY = u * (y[a] - 2 * y[b] + y[k]) - 2 * v * (y[b] - 2 * y[k] + y[c]) + w * (y[k] - 2 * y[c] + y[d]);
        const to = clamp(off[k] - (pullX * nx[k] + pullY * ny[k]) / (u + 4 * v + w) * 1.3, lo[k], hi[k]);
        moved = Math.max(moved, Math.abs(to - off[k]));
        put(k, to);
      }
      if (moved < 0.02) break;
    }
    line = new Float32Array(n);
    for (let k = 0; k < m; k++) {
      const from = at(k), to = k + 1 < m ? at(k + 1) : T.open ? n - 1 : n, next = off[wrap(k + 1)];
      for (let i = from; i <= to; i++) line[i % n] = off[k] + (next - off[k]) * (to > from ? (i - from) / (to - from) : 0);
    }
  }
  return (T._line = line);
}

/** The line in the world: x and y of each point, the length to the next one (ds) and the bend there (kap, 1 / radius), and way, the length from the start. */
export function lineShape(T) {
  if (T._lineShape) return T._lineShape;
  const off = racingLine(T), n = off.length, x = new Float64Array(n), y = new Float64Array(n), ds = new Float64Array(n), rough = new Float64Array(n), kap = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = T.pts[i][0] + T.nrm[i][0] * off[i]; y[i] = T.pts[i][1] + T.nrm[i][1] * off[i]; }
  for (let i = 0; i < n; i++) {
    const j = v27Idx(T, i + 1), a = v27Idx(T, i - 5), b = v27Idx(T, i + 5), ux = x[i] - x[a], uy = y[i] - y[a], vx = x[b] - x[i], vy = y[b] - y[i];
    ds[i] = Math.max(0.01, Math.hypot(x[j] - x[i], y[j] - y[i]));
    rough[i] = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / ((Math.hypot(ux, uy) + Math.hypot(vx, vy)) / 2 || 1);
  }
  for (let i = 0; i < n; i++) { let s = 0; for (let j = -3; j <= 3; j++) s += rough[v27Idx(T, i + j)]; kap[i] = s / 7; }
  const way = new Float64Array(n);
  for (let i = 1; i < n; i++) way[i] = way[i - 1] + ds[i - 1];
  return (T._lineShape = { x, y, ds, kap, way });
}

/** On a road with hills: how camber and crests change what a car can do at point i of the line. side(i, v, most): sideways limit at this speed, from the limit on level ground. fall[i]: how much the slope helps the brakes. light(i, v): the share of the brakes that is left where the road drops away and the wheels go light; in a dip they get no better. Null on level tracks and on dirt. */
export function lineGround(T) {
  if (!T.elev || T.surf === 'dirt') return null;
  if (T._lineGround) return T._lineGround;
  const { x, y, kap } = lineShape(T), n = x.length, lean = new Float32Array(n), crest = new Float32Array(n), fall = new Float32Array(n), by = T.survey ? 30 : 220; // 3 m, about a wheelbase, or 22 m: heights from maps are rougher than the road, and the springs take up what is shorter (own choice; 12 m gives the same laps within 0.6%)
  for (let i = 0; i < n; i++) {
    const [tx, ty] = T.tan[i], at = (along, across) => terrainAt(T, x[i] + tx * along - ty * across, y[i] + ty * along + tx * across, i).e, here = at(0, 0), ahead = at(by, 0), behind = at(-by, 0);
    lean[i] = -ONE_G * (at(0, 10) - at(0, -10)) / 20 * Math.sign(kap[i]);
    crest[i] = (2 * here - ahead - behind) / by / by / ONE_G;
    fall[i] = ONE_G * (ahead - behind) / 2 / by;
  }
  return (T._lineGround = { fall, light: (i, v) => clamp(1 - v * v * crest[i], 0.3, 1), side: (i, v, most, still = most) => Math.max(5, Math.max(0.1 * most, most - Math.min(still, most) * v * v * crest[i]) + lean[i]) });
}
