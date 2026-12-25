// The marks of a truck's body in soft ground: roof, bonnet, sides, bumpers, skid plates and the outsides of the wheels press their shape into the map of earth-map.js. A body that slides shoves the earth along in front of it.
// How deep: as far as the ground gives way to the weight on the area that touches (Bekker, as for the tyres), and never deeper than it is loose. Nothing on rock. Only for the trucks of crawler.js.
// How it works, sizes and what is our own choice: docs/soft-ground.md. Metres and N, unless a name says units.
import { CELL } from './earth-map.js';

const UNIT = 10.168; // game units in a metre
const FINE = 0.08; // between two points of the shape; each presses the four squares around it
const LIGHT = 300; // N: less than this leaves nothing
const SLOW = 0.4; // m/s: slower than this the earth goes out to all sides, faster it goes along
const STILL = 0.001; // of all its speeds squared, m/s and radians/s: it lies still
const AHEAD = [0.06, 0.3]; // how far the earth is shoved in one step
const PLATE = 0.5; // m, width of what presses, for Bekker's kc: it hardly matters
const NEAR = 5; // units: soil is looked up once for each square of this size

/**
 * The drawn bodies, measured from the game's own models. Each row is a cut across the truck: how far it is in front of the centre of gravity, then corners [out from the middle, above the ground] from the middle of the
 * bottom around to the middle of the roof. Between two rows the skin is straight.
 */
const SHAPES = {
  ford_bronco_4dr_2022: [
    [-2.4, [0, 0.55], [0.6, 0.55], [0.85, 0.65], [0.84, 1.05], [0.81, 1.3], [0.66, 1.86], [0, 1.9]],
    [-1.9, [0, 0.4], [0.6, 0.45], [0.92, 0.6], [0.96, 1.05], [0.84, 1.3], [0.69, 1.88], [0, 1.92]],
    [-1.1, [0, 0.35], [0.6, 0.35], [0.95, 0.6], [0.92, 1.08], [0.85, 1.3], [0.7, 1.88], [0, 1.92]],
    [0.4, [0, 0.35], [0.6, 0.37], [0.87, 0.55], [0.87, 1.1], [0.85, 1.3], [0.7, 1.86], [0, 1.9]],
    [0.9, [0, 0.35], [0.6, 0.4], [0.95, 0.6], [0.96, 1.06], [0.86, 1.25], [0.8, 1.38], [0, 1.42]],
    [2.05, [0, 0.38], [0.5, 0.42], [0.9, 0.55], [0.92, 0.98], [0.84, 1.15], [0.78, 1.26], [0, 1.28]],
  ],
  f150_raptor_r: [ // with an open bed behind the cabin
    [-3.4, [0, 0.52], [0.7, 0.55], [0.97, 0.7], [1, 1.2], [0.97, 1.5], [0.9, 1.55], [0, 1.55]],
    [-3.1, [0, 0.51], [0.7, 0.55], [1.06, 0.65], [1.08, 1.2], [1.05, 1.5], [0.8, 1.55], [0, 0.97]],
    [-2.3, [0, 0.4], [0.7, 0.4], [1.08, 0.6], [1.17, 1.2], [1.1, 1.5], [0.8, 1.55], [0, 0.97]],
    [-1.65, [0, 0.4], [0.7, 0.4], [1.1, 0.5], [1.12, 1.2], [1.07, 1.5], [0.8, 1.55], [0, 0.97]],
    [-1.6, [0, 0.4], [0.7, 0.4], [1.1, 0.5], [1.1, 1.2], [1.06, 1.5], [0.78, 2.08], [0, 2.13]],
    [0.4, [0, 0.41], [0.7, 0.42], [1.1, 0.5], [1.08, 1.2], [1.04, 1.5], [0.8, 2.08], [0, 2.13]],
    [1.25, [0, 0.41], [0.7, 0.42], [1.12, 0.6], [1.17, 1.15], [1.1, 1.45], [0.9, 1.6], [0, 1.69]],
    [2.2, [0, 0.4], [0.5, 0.42], [1, 0.75], [1.15, 1.2], [1.06, 1.4], [0.85, 1.51], [0, 1.54]],
    [2.6, [0, 0.5], [0.4, 0.5], [0.66, 0.7], [0.85, 1.1], [0.82, 1.3], [0.6, 1.42], [0, 1.45]],
  ],
};

/** The skin as points from the centre of gravity: [forward, left, up, the same three of the way it faces, m2, the wheel it is on or -1] each. */
function skin(id, { truck, origin }) {
  const rows = SHAPES[id], out = [];
  /** A flat piece with these corners, forwards and outwards; mirrored to the other side too. */
  const piece = (a, b, c, d) => { // a, b: rear and front end of one edge; c, d: of the next edge
    const long = Math.max(dist(a, b), dist(c, d)), wide = Math.max(dist(a, c), dist(b, d)), n = Math.ceil(long / FINE), m = Math.ceil(wide / FINE);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / m, at = k => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v;
      const along = [0, 1, 2].map(k => (b[k] - a[k]) * (1 - v) + (d[k] - c[k]) * v), across = [0, 1, 2].map(k => (c[k] - a[k]) * (1 - u) + (d[k] - b[k]) * u), f = cross(across, along), size = Math.hypot(...f);
      if (size > 1e-6) for (const s of [1, -1]) out.push(at(0), s * at(1), at(2), f[0] / size, s * f[1] / size, f[2] / size, size / n / m, -1);
    }
  };
  const put = (x, [y, z]) => [x, y, z - truck.cg], middle = (x, row) => [x, 0, (row[1][1] + row.at(-1)[1]) / 2 - truck.cg];
  rows.forEach((row, r) => {
    for (let k = 1; k < row.length - 1; k++) {
      const next = rows[r + 1], x = row[0], p = put(x, row[k]), q = put(x, row[k + 1]);
      if (next) piece(p, put(next[0], next[k]), q, put(next[0], next[k + 1]));
      if (!r) piece(middle(x, row), p, middle(x, row), q); // the back
      if (!next) piece(p, middle(x, row), q, middle(x, row)); // the front
    }
  });
  const { front, back, side, radius } = truck.wheels, R = radius / UNIT, rim = R * 0.93; // the sides of the tyres stand out as far as the body
  for (let i = 0; i < 4; i++) for (let a = -R; a <= R; a += FINE) for (let b = -R; b <= R; b += FINE) if (a * a + b * b < rim * rim) {
    const s = i % 2 ? 1 : -1;
    out.push((i < 2 ? front : back) / UNIT - origin + a, s * (side / UNIT + truck.tyre.width / 2), R - truck.cg + b, 0, s, 0, FINE * FINE, i);
  }
  return Float64Array.from(out);
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const EACH = 8, skins = new Map(), touching = new Float64Array(5 * 4096); // place in the skin, then x, y, z and how far down it faces
/** How deep a flat thing sinks that presses this hard, kPa. */
export const gives = ({ kc, kf, n }, kPa) => (kPa / (kc / PLATE + kf)) ** (1 / n);

/**
 * One step. id: of the truck; s: from createCrawler(); map: from createEarthMap(); random: 0 to 1. hard(x, y): height of the untouched ground, m, y to the left; ground(x, y): { soil, deep } there, units on the map.
 * number(soil): its number for the map. Returns how much earth moved, m3.
 */
export function bodyMarks(id, s, map, hard, ground, number, random) {
  if (!(s.touch > LIGHT) || !SHAPES[id]) return 0;
  const lies = s.vx * s.vx + s.vy * s.vy + s.vz * s.vz + s.wx * s.wx + s.wy * s.wy + s.wz * s.wz < STILL;
  if (lies && s.marked) return 0; // it has sunk in as far as it does
  if (!skins.has(id)) skins.set(id, skin(id, s));
  const all = skins.get(id), { X, Y, Z } = s;
  let n = 0, area = 0, mx = 0, my = 0;
  const feel = (k, x, y, z, faces, size) => {
    if (n >= touching.length || z > hard(x, y) + map.smooth(x * UNIT, -y * UNIT) / UNIT + 0.005) return;
    touching[n] = k; touching[n + 1] = x; touching[n + 2] = y; touching[n + 3] = z; touching[n + 4] = faces; n += 5;
    area += size * faces; mx += x; my += y;
  };
  for (let k = 0; k < all.length; k += EACH) {
    const faces = -(X[2] * all[k + 3] + Y[2] * all[k + 4] + Z[2] * all[k + 5]);
    if (faces < 0.15) continue;
    const f = all[k], l = all[k + 1], u = all[k + 2] + (all[k + 7] < 0 ? 0 : s.hubs[all[k + 7]].u);
    feel(k, s.x + X[0] * f + Y[0] * l + Z[0] * u, s.y + X[1] * f + Y[1] * l + Z[1] * u, s.z + X[2] * f + Y[2] * l + Z[2] * u, faces, all[k + 6]);
  }
  s.marked = lies;
  if (!n) return 0;
  const kPa = s.touch / Math.max(area, 0.01) / 1000, sinks = new Map(), soils = new Map();
  mx /= n / 5; my /= n / 5;
  let moved = 0, i0 = Infinity, j0 = Infinity, i1 = -Infinity, j1 = -Infinity, last;
  for (let q = 0; q < n; q += 5) {
    const k = touching[q], x = touching[q + 1], y = touching[q + 2], z = touching[q + 3], down = touching[q + 4], px = x * UNIT, py = -y * UNIT, name = Math.floor(px / NEAR) * 65536 + Math.floor(py / NEAR);
    let on = soils.get(name);
    if (!on) soils.set(name, on = ground(px, py));
    const { soil, deep } = on;
    if (!(deep > 0) || soil.closes) continue;
    if (!sinks.has(soil)) sinks.set(soil, gives(soil, kPa));
    const floor = -Math.min(deep, sinks.get(soil)), nx = X[0] * all[k + 3] + Y[0] * all[k + 4] + Z[0] * all[k + 5], ny = X[1] * all[k + 3] + Y[1] * all[k + 4] + Z[1] * all[k + 5], a = Math.floor(px / CELL - 0.5), b = Math.floor(py / CELL - 0.5), to = number(soil);
    let earth = 0;
    for (let c = 0; c < 4; c++) {
      const i = a + (c & 1), j = b + (c >> 1), cx = (i + 0.5) * CELL / UNIT, cy = -(j + 0.5) * CELL / UNIT, high = z + (nx * (cx - x) + ny * (cy - y)) / down - hard(cx, cy);
      earth += map.dent(i, j, Math.max(high, floor) * UNIT, to);
    }
    i0 = Math.min(i0, a); j0 = Math.min(j0, b); i1 = Math.max(i1, a + 1); j1 = Math.max(j1, b + 1);
    last = soil;
    if (!(earth > 1e-5)) continue;
    moved += earth;
    const rx = x - s.x, ry = y - s.y, rz = z - s.z;
    let vx = s.vx + s.wy * rz - s.wz * ry, vy = s.vy + s.wz * rx - s.wx * rz, v = Math.hypot(vx, vy);
    if (v < SLOW) { vx = x - mx; vy = y - my; v = Math.hypot(vx, vy) || 1; }
    const far = AHEAD[0] + AHEAD[1] * random(), aside = (random() - 0.5) * 0.15, tx = (x + (vx * far - vy * aside) / v) * UNIT, ty = -(y + (vy * far + vx * aside) / v) * UNIT;
    map.drop(tx, ty, earth * CELL * CELL, to);
  }
  if (moved > 0) {
    map.note(i0 - 2, j0 - 2, i1 + 2, j1 + 2);
    map.slide((i0 + i1) / 2 * CELL, (j0 + j1) / 2 * CELL, (Math.max(i1 - i0, j1 - j0) / 2 + 8) * CELL, last.wall, number(last)); // edges that are too steep come down
  }
  return moved * CELL * CELL / UNIT ** 3;
}
