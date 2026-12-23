// Finds a car's own interior in its 3D model, for the view from the driver's seat. The live game's vInFind, without three.js:
//   1. the windscreen: the front-most glass near the middle, at its foot
//   2. an interior: enough shapes in the space behind it, inside the doors
//   3. the steering wheel: a round part of the right size on one side only. It turns, and tells left- from right-hand drive
//   4. the eye: behind and above the wheel, under the roof lining and clear of the headrest
import { clamp } from '../physics/util.js';

export const GLASS = 4;
const NONE = 1e9;

/** The body as loose triangles: at has 9 numbers for each, kind its material. */
export function trianglesOf({ meta, buffer }) {
  const part = meta.parts.find(p => p.name === 'body'), { v, t, sc, c } = part, pos = new Int16Array(buffer, part.pos, v * 3), idx = new Uint32Array(buffer, part.idx, t * 3), mat = new Uint8Array(buffer, part.mat, v);
  const at = new Float32Array(t * 9), kind = new Uint8Array(t);
  for (let i = 0; i < t * 3; i++) for (let j = 0; j < 3; j++) at[i * 3 + j] = pos[idx[i] * 3 + j] * sc + c[j];
  for (let i = 0; i < t; i++) kind[i] = mat[idx[i * 3]];
  return { at, kind, n: t };
}

/** Points spread over triangle t, more on a big one, so that parts with few triangles count as much. */
function each(at, t, use) {
  const b = t * 9, [ax, ay, az, bx, by, bz, cx, cy, cz] = at.subarray(b, b + 9);
  const long = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - bx, cy - by, cz - bz), Math.hypot(ax - cx, ay - cy, az - cz)), k = Math.min(10, Math.max(1, Math.ceil(long / 0.8)));
  for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) { const u = i / k, v = j / k, w = 1 - u - v; use(ax * w + bx * u + cx * v, ay * w + by * u + cy * v, az * w + bz * u + cz * v); }
}

/** How far the nearest thing that is not glass is from o in the direction d, or null if it is further than most. */
export function ray({ at, kind, n }, o, d, most) {
  let best = most;
  for (let t = 0; t < n; t++) {
    if (kind[t] === GLASS) continue;
    const b = t * 9, ax = at[b], ay = at[b + 1], az = at[b + 2], e1x = at[b + 3] - ax, e1y = at[b + 4] - ay, e1z = at[b + 5] - az, e2x = at[b + 6] - ax, e2y = at[b + 7] - ay, e2z = at[b + 8] - az;
    const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, a = e1x * hx + e1y * hy + e1z * hz;
    if (a > -1e-9 && a < 1e-9) continue;
    const f = 1 / a, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = f * (sx * hx + sy * hy + sz * hz);
    if (u < 0 || u > 1) continue;
    const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d[0] * qx + d[1] * qy + d[2] * qz);
    if (v < 0 || u + v > 1) continue;
    const far = f * (e2x * qx + e2y * qy + e2z * qz);
    if (far > 1e-4 && far < best) best = far;
  }
  return best < most ? best : null;
}

/** Parts that hang together (points at the same place are one point) between the seats and the windscreen: { tris, c: middle, e: size }. */
function partsNear({ at, kind, n }, windscreen, top, W, H) {
  const zone = [], ids = new Map(), points = [];
  for (let t = 0; t < n; t++) {
    if (kind[t] === GLASS) continue;
    const b = t * 9, x = (at[b] + at[b + 3] + at[b + 6]) / 3, y = (at[b + 1] + at[b + 4] + at[b + 7]) / 3, z = (at[b + 2] + at[b + 5] + at[b + 8]) / 3;
    if (x < windscreen - 16 || x > windscreen || y < 0.25 * H || y > top + 2 || Math.abs(z) > 0.42 * W) continue;
    zone.push(t);
    for (let j = 0; j < 9; j += 3) {
      const key = `${Math.round(at[b + j] * 20)},${Math.round(at[b + j + 1] * 20)},${Math.round(at[b + j + 2] * 20)}`;
      if (!ids.has(key)) ids.set(key, ids.size);
      points.push(ids.get(key));
    }
  }
  const up = Int32Array.from({ length: ids.size }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  zone.forEach((_, i) => { for (const j of [1, 2]) { const a = root(points[i * 3 + j - 1]), b = root(points[i * 3 + j]); if (a !== b) up[a] = b; } });
  const parts = new Map();
  zone.forEach((t, i) => {
    const r = root(points[i * 3]), p = parts.get(r) || { tris: [], low: [NONE, NONE, NONE], high: [-NONE, -NONE, -NONE] };
    parts.set(r, p);
    p.tris.push(t);
    for (let j = 0; j < 9; j++) { const v = at[t * 9 + j], q = j % 3; if (v < p.low[q]) p.low[q] = v; if (v > p.high[q]) p.high[q] = v; }
  });
  return [...parts.values()].map(p => ({ tris: p.tris, c: p.low.map((v, q) => (v + p.high[q]) / 2), e: p.low.map((v, q) => p.high[q] - v) }));
}

function wheelAmong(parts, windscreen, W, H) {
  let wheel;
  for (const { tris, c, e } of parts) {
    const big = Math.max(e[1], e[2]);
    if (tris.length < 20 || big < 2 || big > 6.5 || Math.min(e[1], e[2]) < 0.45 * big || e[0] > 1.15 * big) continue; // a steering column can make it long
    if (Math.abs(c[2]) < 0.08 * W || Math.abs(c[2]) > 0.38 * W || c[1] < 0.3 * H || c[0] < windscreen - 11 || c[0] > windscreen - 2) continue; // between the dash and the seats
    const twin = parts.some(p => p.c !== c && Math.abs(p.c[2] + c[2]) < 0.6 && Math.abs(p.c[0] - c[0]) < 0.6 && Math.abs(p.c[1] - c[1]) < 0.6 && Math.abs(p.tris.length - tris.length) <= Math.max(3, tris.length * 0.1));
    if (!twin && (!wheel || tris.length > wheel.tris.length)) wheel = { tris, c, e }; // the same part on the other side as well is no wheel
  }
  return wheel;
}

/** Loose pieces in the middle of the wheel, such as the horn's cover and badge, turn with it. Levers and the column reach out of it and stay. */
function addHub(parts, wheel) {
  const { c, e } = wheel, half = Math.max(e[1], e[2]) / 2, own = wheel.tris;
  wheel.tris = parts.reduce((all, p) => {
    const within = p.tris !== own && p.e[0] < 1.2 && p.c[0] - c[0] < 0.6 && [1, 2].every(j => Math.abs(p.c[j] - c[j]) + p.e[j] / 2 < half * 0.62) && Math.abs(p.c[2] - c[2]) < half * 0.2;
    return within ? all.concat(p.tris) : all;
  }, own);
}

/** The steering wheel's axis, roughly forward: the direction in which its points are spread least. */
function axisOf(at, { tris, c }) {
  let xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0, best, least = Infinity;
  for (const t of tris) for (let j = 0; j < 9; j += 3) { const x = at[t * 9 + j] - c[0], y = at[t * 9 + j + 1] - c[1], z = at[t * 9 + j + 2] - c[2]; xx += x * x; yy += y * y; zz += z * z; xy += x * y; xz += x * z; yz += y * z; }
  for (let a = -0.9; a <= 0.9; a += 0.05) for (let b = -0.6; b <= 0.6; b += 0.05) {
    const d = [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)], spread = xx * d[0] ** 2 + yy * d[1] ** 2 + zz * d[2] ** 2 + 2 * (xy * d[0] * d[1] + xz * d[0] * d[2] + yz * d[1] * d[2]);
    if (spread < least) { least = spread; best = d; }
  }
  return best[0] < Math.cos(0.7) ? [Math.cos(0.35), -Math.sin(0.35), 0] : best; // no clear disc: a usual angle
}

/**
 * model: { meta, buffer }. size: { W, H } from seatFor(). right: right-hand drive, for a model whose wheel is not found.
 * Returns undefined for a car that is empty inside, or { eye, anchor (where the dice hang), wheel: { tris: a Set of triangles of the body, at, axis, rim } or undefined }.
 * rim: only the hub was found, so a rim of this radius has to be added; else 0.
 */
export function findInterior(model, { L, W, H }, right) {
  const body = trianglesOf(model), { at, kind, n } = body;
  let x = -NONE, y = 0;
  for (let t = 0; t < n; t++) if (kind[t] === GLASS) each(at, t, (px, py, pz) => { if (Math.abs(pz) < 0.15 * W && py > 0.45 * H && px > x) { x = px; y = py; } });
  if (x < -L) return undefined;

  const from = x - 10, to = x - 1, low = y - 6, high = y + 1.5, side = 0.33 * W, cells = new Set();
  for (let t = 0; t < n; t++) {
    if (kind[t] === GLASS) continue;
    const mid = (at[t * 9] + at[t * 9 + 3] + at[t * 9 + 6]) / 3;
    if (mid >= from - 6 && mid <= to + 6) each(at, t, (px, py, pz) => { if (px > from && px < to && py > low && py < high && Math.abs(pz) < side) cells.add(`${Math.floor(px)}|${Math.floor(py)}|${Math.floor(pz)}`); });
  }
  if (cells.size / ((to - from) * (high - low) * side * 2) < 0.1) return undefined;

  const parts = partsNear(body, x, y, W, H), wheel = wheelAmong(parts, x, W, H);
  let [ex, ey, ez] = wheel ? [wheel.c[0] - 6, wheel.c[1] + 3, wheel.c[2]] : [x - 12, clamp(H * 0.78, 7, 26), W * 0.2 * (right ? 1 : -1)];
  const up = ray(body, [ex, ey, ez], [0, 1, 0], 6);
  if (up !== null) ey = Math.min(ey, ey + up - 1.8);
  const back = ray(body, [ex, ey, ez], [-1, 0, 0], 2.5);
  if (back !== null) ex += 2.5 - back;
  const ahead = ray(body, [ex, ey, ez], [1, -0.2, 0], 3.5);
  if (ahead !== null) ex -= 3.5 - ahead;
  const roof = ray(body, [ex + 5.5, ey, 0], [0, 1, 0], 12), big = wheel && Math.max(wheel.e[1], wheel.e[2]);
  const axis = wheel && axisOf(at, wheel);
  if (wheel) addHub(parts, wheel);
  return { eye: [ex, ey, ez], anchor: [ex + 5.5, ey + (roof !== null ? roof - 0.25 : 1.6), 0], wheel: wheel && { tris: new Set(wheel.tris), at: wheel.c, axis, big, rim: big < 3 ? Math.max(1.75, big / 2 + 0.25) : 0 } };
}
