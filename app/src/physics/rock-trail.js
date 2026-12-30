// The Sandstone Trail: a short climb up a red rock hill, for trucks in low range. Alternating moguls, boulders, a steep slab, ledges, a side slope and a last climb, one after the other.
// Every height is a formula of the place, and the tyres and the picture both read it here. Lengths in this file are metres, s along the trail and y to the right of its middle; a grade is rise over run.
import { road } from './dirt-test.js';
import { smoothAt } from './survey.js';
import { clamp } from './util.js';

const METRE = 10.17, HALF = 5.6, LANE = 8, WIDE = [325, 145]; // HALF: how far to each side the rock is drawn finely. LANE: width of the trail itself. WIDE: size of the map
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, between = (s, a, b, over = 3) => ease((s - a) / over) * ease((b - s) / over);
export const chance = (i, j, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Smooth noise, -1 to 1, one bump about every 2 units. Whoever draws the ground asks for one place after the other, mostly between the same four numbers as before: they are kept for each k. */
export function noise(x, y, k = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j), q = (k & 255) * 7;
  if (cells[q] !== i || cells[q + 1] !== j || cells[q + 2] !== k) {
    cells[q] = i; cells[q + 1] = j; cells[q + 2] = k;
    cells[q + 3] = chance(i, j, k); cells[q + 4] = chance(i + 1, j, k); cells[q + 5] = chance(i, j + 1, k); cells[q + 6] = chance(i + 1, j + 1, k);
  }
  return ((cells[q + 3] * (1 - u) + cells[q + 4] * u) * (1 - v) + (cells[q + 5] * (1 - u) + cells[q + 6] * u) * v) * 2 - 1;
}
const cells = new Float64Array(256 * 7).fill(NaN);

const START = [50, 50], WAY = [[24], [44, 38], [8], [23, -76], [34], [14, 98], [20], [30, -62], [27], [22, 48], [16]]; // [metres] straight on, or [radius, degrees], more than 0 turns right
/** What lies where: { id, from, to }. For boards, tests and the look. */
export const PARTS = [
  { id: 'moguls', from: 22, to: 52, sign: ['MOGULS', '24 INCHES, ALTERNATING'] },
  { id: 'boulders', from: 58, to: 90, sign: ['BOULDERS', 'PICK A LINE'] },
  { id: 'slab', from: 94, to: 118, sign: ['SLAB', '40% UP'] },
  { id: 'ledges', from: 146, to: 166, sign: ['LEDGES', '9, 12 AND 15 INCHES'] },
  { id: 'lean', from: 170, to: 197, sign: ['SIDE SLOPE', '35%'] },
  { id: 'climb', from: 203, to: 221, sign: ['LAST CLIMB', '50% UP, LOOSE EARTH'] },
];
const MOGUL = 0.6, APART = 6; // high, and from one to the next on the same side: twice a Bronco's wheelbase, so that the front lifts one side while the back lifts the other
export const LEDGES = [[149, 0.23], [156, 0.3], [163, 0.38]]; // [where, how high]
const GRADES = [[95, 0.4], [116, -0.4], [204, 0.5], [218, -0.5]]; // [where the grade changes, by how much]
const BEND = 5; // over this length, so that no truck touches with its middle
const LEAN = 0.35;

/** Height of the trail's middle without its rocks. */
export function climbAt(s) {
  const bend = t => (t <= -BEND / 2 ? 0 : t < BEND / 2 ? (t + BEND / 2) ** 2 / 2 / BEND : t);
  let h = 0.012 * s;
  for (const [at, by] of GRADES) h += by * bend(s - at);
  for (const [at, high] of LEDGES) h += high * ease((s - at) / 0.22 + 0.5);
  return h;
}

/** Boulders: [s, y, radius, height]. In the garden they leave a way through for one who steers; at the sides they are bigger. */
export const BOULDERS = (() => {
  const out = [];
  for (let k = 0; k < 15; k++) { const s = 60 + k * 1.95, r = 0.7 + 0.55 * chance(k, 1), y = (k % 2 ? 1 : -1) * (0.35 + 1.3 * chance(k, 2)); out.push([s, y, r, 0.2 + 0.24 * chance(k, 3)]); }
  for (let k = 0; k < 9; k++) out.push([124 + k * 2.4, (k % 2 ? 1 : -1) * (0.7 + 1.6 * chance(k, 4)), 0.5 + 0.4 * chance(k, 5), 0.12 + 0.14 * chance(k, 6)]);
  for (let k = 0; k < 6; k++) out.push([223 + k * 2, (k % 2 ? -1 : 1) * (0.5 + 1.4 * chance(k, 7)), 0.6 + 0.5 * chance(k, 8), 0.16 + 0.16 * chance(k, 9)]);
  for (let k = 0; k < 74; k++) { const q = chance(k, 10), side = k % 2 ? 1 : -1; if (q > 0.72) continue; const r = 0.6 + 1.1 * chance(k, 11); out.push([6 + k * 3.2 + 2 * q, side * (3.3 + r + 0.9 * chance(k, 12)), r, r * (0.55 + 0.4 * chance(k, 13))]); }
  return out;
})();
const rocksNear = new Map(); // [every 2 m of the trail]: the boulders that reach there
BOULDERS.forEach(b => { for (let q = Math.floor((b[0] - b[2] * 1.3) / 2); q <= Math.floor((b[0] + b[2] * 1.3) / 2); q++) rocksNear.set(q, [...(rocksNear.get(q) || []), b]); });

/** What the rock is like at s, y: { h: metres above the trail's middle, rock: 0 to 1, how much of a boulder, id: which }. */
function rockAt(s, y) {
  const side = clamp(y / 0.7, -1, 1), m = between(s, 22, 52, 4);
  let h = 0.05 * noise(s * 0.55, y * 0.55, 1) + 0.022 * noise(s * 1.5, y * 1.5, 2);
  if (m) h += m * MOGUL / 2 * (1 + side * Math.sin(2 * Math.PI * (s - 24) / APART)); // high on the left when it is low on the right
  h -= LEAN * between(s, 170, 197, 8) * y; // down to the right
  for (const [at, high] of LEDGES) { // the edge is not straight, and lower on the right: a choice of line
    const edge = 0.35 * noise(y * 0.7, at, 3), low = 0.55 * ease((y - 0.8) / 1.6);
    h += high * (ease((s - at - edge) / 0.22 + 0.5) * (1 - low) + low * ease((s - at) / 2.4 + 0.5) - ease((s - at) / 0.22 + 0.5));
  }
  let rock = 0, id = 0, top = 0;
  for (const [a, b, r, high] of rocksNear.get(Math.floor(s / 2)) || []) {
    const d = Math.hypot(s - a, y - b) / r * (1 + 0.14 * noise(s * 1.4 + a, y * 1.4, 4));
    if (d >= 1) continue;
    const up = high * Math.min(1, (1 - d * d) * 1.5) * (1 + 0.08 * noise(s * 2.2, y * 2.2, 5)); // a dome with a flat top
    if (up > top) { top = up; rock = ease((1 - d) * 5); id = chance(Math.round(a * 10), Math.round(b * 10)); }
  }
  return { h: h + top, rock, id };
}

const STEP = 0.8, CELL = 2; // layers of the sandstone in metres; size of a square of the maps below
/** Sandstone breaks in layers: walls become steps. */
const layered = h => { const q = h / STEP, i = Math.floor(q); return STEP * (i + ease((q - i) * 1.3 - 0.15)); };

let shape;
/** The way of the trail over the map and the hill around it, worked out once, when the trail is first looked at. */
function made() {
  if (shape) return shape;
  const pts = [], [x0, z0] = START, D = 0.25;
  let x = x0, z = z0, a = 0;
  for (const [size, turn] of WAY) {
    const angle = (turn || 0) * Math.PI / 180, long = turn ? size * Math.abs(angle) : size, n = Math.round(long / D), bend = turn ? Math.sign(turn) / size : 0;
    for (let k = 0; k < n; k++) { pts.push([x, z, Math.cos(a), Math.sin(a), bend]); a += angle / n / 2; x += Math.cos(a) * long / n; z += Math.sin(a) * long / n; a += angle / n / 2; }
  }
  pts.push([x, z, Math.cos(a), Math.sin(a), 0]);
  const long = [0];
  for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // two maps of 2 m squares: the nearest point of the trail, and the hill
  const nx = Math.ceil(WIDE[0] / CELL) + 41, nz = Math.ceil(WIDE[1] / CELL) + 41, from = -40, near = new Int16Array(nx * nz), h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const px = from + i * CELL, pz = from + j * CELL;
    let best = 0, least = Infinity, sum = 0, all = 0;
    for (let k = 0; k < pts.length; k += 12) {
      const d = (pts[k][0] - px) ** 2 + (pts[k][1] - pz) ** 2, w = 1 / (d + 16) ** 2;
      if (d < least) { least = d; best = k; }
      sum += w * climbAt(long[k]); all += w;
    }
    const d = Math.sqrt(least), out = ease(1 - (d - 14) / 62);
    near[j * nx + i] = best;
    h[j * nx + i] = out * (sum / all + 4.2 * ease((d - 9) / 16) * (0.35 + noise(px / 17, pz / 17, 6)) + 1.1 * noise(px / 6, pz / 6, 7) * ease((d - 8) / 8)); // domes around the trail, and down to the plain
  }
  return shape = { pts, long, near, hill: { x0: from, z0: from, G: CELL, nx, nz, h } };
}
/** From the map to the trail: { s, y, d: how far from its middle }, in metres. */
export function onTrail(x, z) {
  const { pts, long, near, hill } = made(), mx = x / METRE, mz = z / METRE, i = Math.round((mx - hill.x0) / CELL), j = Math.round((mz - hill.z0) / CELL);
  if (i < 0 || j < 0 || i >= hill.nx || j >= hill.nz) return { s: 0, y: Infinity, d: Infinity };
  let k = near[j * hill.nx + i];
  const far = q => (pts[q][0] - mx) ** 2 + (pts[q][1] - mz) ** 2, last = pts.length - 1;
  for (let by = 16; by; by >>= 1) for (;;) { const now = far(k); if (k + by <= last && far(k + by) < now) k += by; else if (k >= by && far(k - by) < now) k -= by; else break; }
  const [px, pz, c, n, bend] = pts[k], dx = mx - px, dz = mz - pz, over = dx * c + dz * n;
  const y = dz * c - dx * n, d = k === 0 && over < 0 || k === last && over > 0 ? Math.hypot(dx, dz) : Math.abs(y);
  return { s: long[k] + over / Math.max(0.3, 1 - y * bend), y, d }; // in a bend the inside is shorter
}
/** And back: a point on the map, in game units. */
export function placeAt(s, y) {
  const { pts, long } = made(); let k = clamp(Math.round(s / 0.25), 0, pts.length - 1);
  while (k > 0 && long[k] > s) k--;
  const [x, z, c0, n0, bend] = pts[k], over = s - long[k], a = Math.atan2(n0, c0), turn = over * bend, c = Math.cos(a + turn), n = Math.sin(a + turn), m = Math.cos(a + turn / 2), o = Math.sin(a + turn / 2);
  return [(x + m * over - n * y) * METRE, (z + o * over + c * y) * METRE, a + turn];
}
export const longest = () => made().long.at(-1);

/** The rock beside the trail: up or down from its edge, in metres, for the bank s along it on this side. */
const bankAt = (s, side) => { const v = noise(s / 11, side * 3, 8), lean = between(s, 166, 200, 8); return (0.9 + 2.6 * v) * (1 - lean) + lean * side * -2.2; };
/** Height of the ground in game units. */
export function trailHeight(x, z) {
  const { hill } = made(), p = onTrail(x, z), wide = smoothAt(hill, x / METRE, z / METRE);
  if (p.d > 26) return METRE * wide;
  const { s, y } = p, r = rockAt(s, clamp(y, -HALF, HALF)), out = Math.abs(y) - 3.9;
  let h = climbAt(clamp(s, 0, longest())) + r.h;
  if (out > 0) { // beyond the trail: a bank in layers
    const bank = bankAt(s, Math.sign(y)) * ease(out / 3.4) + 0.3 * ease(out) * noise(s * 0.45, y * 0.45, 9);
    h += bank + (layered(bank) - bank) * 0.4;
  }
  const away = ease((p.d - 8) / 16);
  return METRE * (h * (1 - away) + wide * away);
}
/** How far a point is from the edge of the finely drawn rock, in game units, minus on it. */
export function trailEdge(x, z) {
  const e = (onTrail(x, z).d - HALF) * METRE;
  return e > 125 ? Infinity : e;
}
/** The last climb is earth washed down from above, not rock: 0 to 1. EARTH: metres of it. */
export const earthAt = s => between(s, 198, 225, 5);
const EARTH = 0.08;
/** For soil.js: what is under a point on the map, and how deep it is loose. */
export function trailSoil(x, z) {
  const { s, d } = onTrail(x, z), deep = EARTH * earthAt(s) * ease((5.5 - d) / 2);
  return { soil: 'red', deep: deep < 0.004 ? 0 : deep };
}
/** What the rock looks like at a point: { d: metres from the middle, s, rock, id }. */
export function trailLook(x, z) {
  const p = onTrail(x, z);
  return p.d > HALF ? { ...p, rock: 0, id: 0 } : { ...p, ...rockAt(p.s, p.y) };
}

export const rockTrail = () => {
  const cell = METRE / 5, none = [];
  return {
    name: 'Sandstone Trail', stars: 3, width: LANE * METRE, theme: 'canyon', surf: 'dirt', ww: WIDE[0] * METRE, wh: WIDE[1] * METRE, open: true, practice: true, rocks: true, tags: ['off'],
    desc: 'A climb up a red rock hill at walking pace, for trucks with a low range: moguls that lift a wheel, boulders, a 40% slab, ledges, a side slope and a 50% climb on loose earth. Soft gas, a lot of steering, and lock the differentials when a wheel hangs in the air.',
    ctrl: road(START.map(v => v * METRE), WAY.map(([size, ...turn]) => [size * METRE, ...turn])),
    elev: { f: trailHeight, raw: trailHeight, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 }, feat: none,
    survey: { exact: trailEdge, drawn: trailHeight, edge: { x0: 0, z0: 0, G: cell, nx: Math.round(WIDE[0] * 5), nz: Math.round(WIDE[1] * 5) } }, // drawn and driven like a measured track, but its heights are formulas
    course: true,
    venue: { green: none, white: none, kerbs: none, walls: none, stands: none, buildings: none, open: none },
  };
};
