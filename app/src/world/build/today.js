// Michigan Central as it is today (T.circuit.core.today): Roosevelt Park after its rebuild of 2022 and 2023, the forecourt of the restored station, the streets around it, and a car show on the lawn like "Cars at the Station" in September 2025.
// Paths, beds and streets come from the map (tools/central/today.py); lamps, wall, bollards, benches and paint follow photos of 2023 to 2025; cars, tents, barriers and people are our own choice: docs/michigan-central.md, "Today".
// Everything here is built flat, chunks.add() lifts it. Each loose thing is an object of its own (capBeg, capEnd), so that a car can knock it over. Called by central.js.
import { pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd } from './capture.js';
import { LOW, MARKS, SMALL, TINY } from './chunks.js';
import { hash, patches } from './woods.js';

const M = 10.17, PLAIN = 0, LAMP = 2, FLAT = 6, CONCRETE = 7, ASPHALT = 12, METAL = 10, PAINT = 8;
const LOW_SEEN = 1600; // benches, bins, fences and barriers are drawn up to here, about 160 m; lamps and traffic lights further
const YELLOW = [0.8, 0.62, 0.16], WHITE = [0.86, 0.86, 0.83], GREEN = [0.2, 0.5, 0.27], IRON = [0.085, 0.1, 0.095], STEEL = [0.6, 0.61, 0.62], ORANGE = [0.93, 0.36, 0.06];
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** Points every `step` along a line, with the direction there: [[x, z, dx, dz]]. */
function along(line, step, from = step / 2) {
  const out = []; let left = from;
  for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let u = left; for (; u < l; u += step) out.push([a[0] + d[0] * u, a[1] + d[1] * u, ...d]); left = u - l; }
  return out;
}
const within = (p, x, z) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };

// --- the car show. Ours, and a few everyday ones
const GT = 'ford_gt_2017', GT40 = 'ford_gt40_1968', GTD = 'ford_mustang_gtd_2025', MACH = 'ford_mustang_mach1_2021', SHELBY = 'ford_shelby_gt500_2020', DARK = 'mustang', BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', S13 = 'nissan_silvia_s13_1992', AE = 'toyota_ae86_trueno_coupe_beams', F100 = 'ford_f100_1970', VIC = 'ford_crown_victoria_2005';
const RED = [0.66, 0.06, 0.07], BLUE = [0.05, 0.2, 0.55], NAVY = [0.06, 0.1, 0.22], BLACK = [0.05, 0.05, 0.06], PEARL = [0.88, 0.88, 0.86], LIME = [0.5, 0.68, 0.1], AMBER = [0.9, 0.42, 0.05], SILVER = [0.62, 0.64, 0.66], GREY = [0.3, 0.32, 0.34], SKY = [0.4, 0.62, 0.78], TEAL = [0.08, 0.36, 0.38], SUN = [0.9, 0.7, 0.08], FOREST = [0.08, 0.24, 0.14], WINE = [0.3, 0.04, 0.08];
const RING = [[SHELBY, RED], [F100, SKY], [MACH, GREY], [S13, PEARL], [DARK, BLUE], [BRONCO, FOREST], [GTD, SILVER], [AE, PEARL], [VIC, BLACK], [MACH, SUN], [RAPTOR, AMBER], [SHELBY, BLACK], [F100, RED], [DARK, WINE], [S13, TEAL], [GT, LIME], [BRONCO, SKY], [MACH, BLUE], [GTD, NAVY], [F100, PEARL]];
const ROWS = [[88, 30, [[DARK, RED], [MACH, PEARL], [BRONCO, AMBER], [SHELBY, BLUE], [F100, FOREST], [S13, RED]]], [100, 36, [[RAPTOR, BLACK], [GT, SILVER], [DARK, SUN], [AE, RED], [VIC, SILVER], [MACH, BLACK]]]];
const HEROES = [[GT40, -11.5, -17.5, -0.75, SKY], [GT, 5, -22.7, -0.32, BLUE], [GTD, 19.5, -27.8, 0.1, [0.2, 0.22, 0.24]]]; // in front of the station

/** The pieces of the venue file, placed by tools/venues.mjs: [name, east, north, turned]. */
export const PIECES = [
  ['circuit/canopy-blue', 41, 60.5, 0.3], ['circuit/canopy-white', 43.2, 66.5, 0.3], ['circuit/canopy-black', 52, 100.5, 0.3], ['circuit/canopy-white', 54, 106.5, 0.3], ['circuit/canopy-blue', 28.5, 104, 0.3],
  ['us/foodtruck', 13.6, 28, 1.87], ['us/foodtruck', 31.4, 78, 1.87], ['us/foodtruck', 40.5, 107, 1.87], ['circuit/canopy-red', -8, 84.5, 0.1], ['circuit/canopy-white', 9, 85, -0.1], ['circuit/loos', 57.8, 172.5, 1.3], ['circuit/loos', 59.4, 176.5, 1.3],
];

// iron fences in m east and north, from the map (OpenStreetMap ways 633440626, 613543293, 613543297, 613543299, 613543300); the poles are placed after a photo
const FENCES = [[[-86, 83], [-106, 130], [-117, 157], [-146, 146], [-115, 71], [-86, 83]], [[-198, 125], [-195, 119], [-180, 81], [-174, 70], [-172, 64], [-206, 51]], [[-188, 12], [-176, -14], [-171, -17], [-167, -19], [-141, -13]], [[-197, 43], [-178, 51], [-173, 39], [-175, 38], [-167, 21]]];
const POLES = [[-79, 71, 0.4], [-97, 118, 0.4], [-114, 158.5, 0.4], [-152, 128, 0.4], [-166, 88, 0.4]];

const LETTERS = { R: [[0, 0, 0, 5], [0, 5, 2.2, 5], [2.2, 5, 3, 4.3], [3, 4.3, 3, 3.3], [3, 3.3, 2.2, 2.6], [2.2, 2.6, 0, 2.6], [1.5, 2.6, 3.2, 0]], O: [[0.9, 0, 0, 1.4], [0, 1.4, 0, 3.6], [0, 3.6, 0.9, 5], [0.9, 5, 2.4, 5], [2.4, 5, 3.3, 3.6], [3.3, 3.6, 3.3, 1.4], [3.3, 1.4, 2.4, 0], [2.4, 0, 0.9, 0]], S: [[0, 0.7, 0.8, 0], [0.8, 0, 2.2, 0], [2.2, 0, 3, 0.9], [3, 0.9, 2.8, 2.1], [2.8, 2.1, 0.3, 3], [0.3, 3, 0.1, 4.2], [0.1, 4.2, 0.9, 5], [0.9, 5, 2.2, 5], [2.2, 5, 2.9, 4.4]], E: [[0, 0, 0, 5], [0, 5, 2.7, 5], [0, 2.6, 2.2, 2.6], [0, 0, 2.8, 0]], V: [[0, 5, 1.6, 0], [1.6, 0, 3.2, 5]], L: [[0, 5, 0, 0], [0, 0, 2.7, 0]], T: [[0, 5, 3.2, 5], [1.6, 5, 1.6, 0]], P: [[0, 0, 0, 5], [0, 5, 2.2, 5], [2.2, 5, 3, 4.3], [3, 4.3, 3, 3.1], [3, 3.1, 2.2, 2.4], [2.2, 2.4, 0, 2.4]], A: [[0, 0, 1.6, 5], [1.6, 5, 3.2, 0], [0.55, 1.7, 2.65, 1.7]], K: [[0, 0, 0, 5], [0, 1.9, 2.8, 5], [1, 2.9, 3.1, 0]] };

/** Paint: Michigan Avenue with its turning lane, bicycle lanes and green crossings, the other streets, ladders of white bars where people cross. */
function drawPaint(X, C, P, { laid, line }, streets) {
  const { T } = X, road = ['asphalt'], mid = e => 205.6 - 0.006 * e, avenue = (o, a = -174, b = 201, step = 25) => { const l = []; for (let e = a; e < b; e += step) l.push(P(e, mid(e) + o)); l.push(P(b, mid(b) + o)); return l; };
  const dashes = (l, on, off, w, c) => { for (const [x, z, dx, dz] of along(l, (on + off) * M, on * M)) line([[x - dx * on * M / 2, z - dz * on * M / 2], [x + dx * on * M / 2, z + dz * on * M / 2]], w, c, PAINT, 0.3, 16, road); };
  for (const s of [-1, 1]) { line(avenue(s * 1.75), 1.1, YELLOW, PAINT, 0.3, 16, road); dashes(avenue(s * 1.5), 3, 9, 1, YELLOW); dashes(avenue(s * 5.1), 3, 9, 1.1, WHITE); for (const o of [8.4, 9.3, 11.1]) line(avenue(s * o), 1.1, WHITE, PAINT, 0.3, 16, road);
    for (const [a, b] of [[-125, -99], [92, 113], [-52, -18], [64, 98]]) if (s < 0 === a % 2 !== 0 || a < 0) line(avenue(s * 10.2, a, b, 6), 14, GREEN, PAINT, 0.29, 16, road); }
  const double = l => { for (const o of [-1.2, 1.2]) { const q = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], s = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / s * o, p[1] + (b[0] - a[0]) / s * o]; }); line(q, 0.95, YELLOW, PAINT, 0.3, 16, road); } };
  const north = p => (p[1] - P(0, mid(0) - 16)[1]) > 0; for (const k of ['vernor', 'st14', 'dalzelle', 'lacombe']) double(streets[k].filter(north));
  const ladder = (a, b, wide) => { const A = P(...a), B = P(...b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], w = wide * M / 2; for (let u = 0.6 * M; u < l; u += 1.25 * M) { const c = [A[0] + d[0] * u, A[1] + d[1] * u]; laid([[-3, -w], [3, -w], [3, w], [-3, w]].map(([p, q]) => [c[0] + d[0] * p - d[1] * q, c[1] + d[1] * p + d[0] * q]), 0.31, WHITE, PAINT, road); } };
  ladder([-124, 187.5], [-101, 187.5], 3); ladder([-128.5, 190], [-128.5, 223], 3); ladder([92, 187], [109, 186.5], 3); ladder([114, 188], [114.5, 222], 3); ladder([-46, 227], [-25, 226.5], 3); ladder([74, 226], [95, 225.5], 3);
  ladder([5.5, 0], [2, -13], 8); ladder([154.5, 18], [170, 21], 3); ladder([149, 11], [153.5, -5], 3); ladder([68, -20], [71, -39], 3); ladder([-60, 21], [-44, 34], 3); ladder([-57, 20], [-46, 9], 3); ladder([-88, 73], [-83, 86], 3);
  // the start, in front of the station
  const { at, hw } = X; for (let c = 0; c < 14; c++) for (let r = 0; r < 2; r++) laid([[r * 6 - 6, c], [r * 6, c], [r * 6, c + 1], [r * 6 - 6, c + 1]].map(([u, o]) => at(0, u, (o / 14 - 0.5) * hw * 2)), 0.36, (r + c) % 2 ? WHITE : [0.09, 0.09, 0.09], PAINT, road);
}

/** Slabs of the walks and the forecourt: joints, and pavers in three shades of warm grey. */
function drawPavers(X, C, P, { laid, line }, core) {
  const slab = ['slab'], rnd = mulberry(1926), a = 0.3224, c = Math.cos(a), s = Math.sin(a), O = [3.4, -14.5], W = (u, v) => P(O[0] + u * c + v * s, O[1] - u * s + v * c);
  // the forecourt: long pavers of three pale colours in rows, with open joints
  const U = 1.9, V = 0.95, TONES = [[0.63, 0.575, 0.525], [0.6, 0.55, 0.505], [0.615, 0.58, 0.54]];
  for (let v = -12 - 7 * V, k = 0; v < 10; v += V, k++) for (let u = -42 + (k % 2) * U / 2; u < 50; u += U) { const at = (a, b) => W(u + a, v + b); laid([at(-0.01, -0.01), at(U, -0.01), at(U, V), at(-0.01, V)], 0.1, [0.42, 0.385, 0.355], PAINT, slab); laid([at(0.012, 0.012), at(U - 0.012, 0.012), at(U - 0.012, V - 0.012), at(0.012, V - 0.012)], 0.16, tint(TONES[Math.floor(rnd() ** 1.5 * 3)], 0.95 + rnd() * 0.1), PAINT, slab); }
  for (const [w10, flat] of core.walks) for (const [x, z, dx, dz] of along(pairs(flat), w10 > 60 ? 2.4 * M : 3 * M)) { const w = w10 / 10 * M / 2 - 1; line([[x - dz * w, z + dx * w], [x + dz * w, z - dx * w]], 0.35, [0.46, 0.45, 0.43], PAINT, 0.14, 12, slab); }
  const wide = core.walks.find(w => w[0] > 60); // the center walk: a darker band along both sides
  if (wide) for (const o of [-3.7, 3.7]) line(pairs(wide[1]).map((p, i, l) => { const q = l[Math.min(l.length - 1, i + 1)], r = l[Math.max(0, i - 1)], d = Math.hypot(q[0] - r[0], q[1] - r[1]); return [p[0] - (q[1] - r[1]) / d * o * M, p[1] + (q[0] - r[0]) / d * o * M]; }), 7, [0.5, 0.47, 0.43], PAINT, 0.13, 14, slab);
}

/** Flowers, grasses and low shrubs in the beds. Two leaves of three are only there near the car, one of six everywhere. */
function drawBeds(X, C, core) {
  const { main, T, grove } = X, rnd = mulberry(2023), kinds = [[[0.86, 0.16, 0.38], [0.95, 0.5, 0.62]], [[0.55, 0.28, 0.72], [0.72, 0.5, 0.86]], [[0.95, 0.76, 0.2], [0.97, 0.9, 0.62]], [[0.93, 0.92, 0.88], [0.9, 0.7, 0.8]]];
  const far = [], mid = [], near = [], leaves = k => { main.a = k % 3 ? near : k % 6 ? mid : far; }, own = main.a; // lifted already, so they go straight into their blocks
  const leaf = (x, y, z, t, lean, h, w, low, top) => { const dx = Math.cos(t), dz = Math.sin(t), n = [dx * 0.25, 0.94, dz * 0.25]; main.v([x + dx * 0.4 - dz * w, y - 0.4, z + dz * 0.4 + dx * w], n, low, 0); main.v([x + dx * 0.4 + dz * w, y - 0.4, z + dz * 0.4 - dx * w], n, low, 0); main.v([x + dx * lean, y + h, z + dz * lean], n, top, 0); };
  for (const flat of core.beds) {
    const p = pairs(flat), xs = p.map(q => q[0]), zs = p.map(q => q[1]); let last = 0;
    for (let x = Math.min(...xs) + 4; x < Math.max(...xs); x += 9.6) for (let z = Math.min(...zs) + 4; z < Math.max(...zs); z += 9.6) {
      const px = x + (rnd() - 0.5) * 7, pz = z + (rnd() - 0.5) * 7, y = C.y(px, pz, ['bed']); if (Number.isNaN(y) || !within(p, px, pz)) continue;
      const what = patches(px / 60, pz / 60, 51), t0 = rnd() * 6.283;
      if (what < 0.42) { const [a, b] = kinds[Math.floor(patches(px / 130, pz / 130, 52) * 3.99)]; for (let k = 0; k < 6; k++) { leaves(k); const t = t0 + k * 1.047, r = 1.2 + rnd() * 2.6, fx = px + Math.cos(t) * r, fz = pz + Math.sin(t) * r, h = 2.4 + rnd() * 1.6, col = mix(a, b, rnd()); leaf(fx, y, fz, t, 0.7, h * 0.8, 0.5, [0.16, 0.27, 0.1], [0.3, 0.45, 0.17]); main.v([fx - 0.65, y + h, fz], [0, 1, 0], col, 0); main.v([fx + 0.65, y + h, fz + 0.3], [0, 1, 0], col, 0); main.v([fx, y + h + 1.1, fz], [0, 1, 0], tint(col, 1.1), 0); main.v([fx, y + h, fz - 0.65], [0, 1, 0], col, 0); main.v([fx + 0.3, y + h, fz + 0.65], [0, 1, 0], col, 0); main.v([fx, y + h + 1.1, fz], [0, 1, 0], tint(col, 1.1), 0); } }
      else if (what < 0.62) for (let k = 0; k < 11; k++) { leaves(k); leaf(px, y, pz, t0 + k * 0.571, 1.6 + rnd() * 3, 5 + rnd() * 4, 0.36 + rnd() * 0.25, [0.32, 0.34, 0.17], mix([0.72, 0.6, 0.38], [0.5, 0.55, 0.3], rnd())); }
      else for (let k = 0; k < 18; k++) { leaves(k); const q = (k * 0.618) % 1; leaf(px + Math.cos(k * 2.4) * q * 1.6, y, pz + Math.sin(k * 2.4) * q * 1.6, t0 + k * 2.4, 0.8 + 2.4 * q, 4.4 - 2 * q + rnd(), 0.55, [0.13, 0.23, 0.09], mix([0.27, 0.44, 0.17], [0.42, 0.55, 0.24], rnd())); }
      if (grove && rnd() < 0.06 && ++last < 7) { const g = 0.9 + 0.3 * rnd(); X.trees.push({ x: px, y: elevAt(T, px, pz), z: pz, kind: grove.bushes[rnd() < 0.7 ? 0 : 1][0], tall: (0.9 + rnd() * 0.9) * M, turn: t0, tint: [1.1 * g, 1.2 * g, 1.05 * g, 0] }); }
    }
  }
  main.a = own; for (const v of far) own.push(v); X.chunks.add(near, null, () => TINY); X.chunks.add(mid, null, () => LOW);
}

/** What stands around. */
function drawThings(X, C, P, core, streets) {
  const { T, main, rec, person } = X, rnd = mulberry(20240606), taken = [], yawTo = (x, z, q) => -Math.atan2(q[1] - z, q[0] - x);
  const clear = (x, z, r = 8) => !X.onRoad(x, z, r) || (on(x, z, ['slab']) && roadQuery(null, T, x, z, 900).d > T.width / 2 + r + 10), free = (x, z, r) => taken.every(([a, b, d]) => (a - x) ** 2 + (b - z) ** 2 > (d + r) ** 2), take = (x, z, r) => taken.push([x, z, r]);
  const on = (x, z, kinds) => !Number.isNaN(C.y(x, z, kinds)), object = (x, z, kind, yaw, draw, plain) => { const lay = f => { const c = capBeg(X); f(); capEnd(X, c, x, z, kind, yaw); }; lay(draw); if (plain) { lay(plain); const { parts } = X.cap.pop(); X.cap.at(-1).plain = parts; } // plain: a simpler shape for far away
    if (!['light', 'bill'].includes(kind)) X.cap.at(-1).seen = LOW_SEEN; };
  const box = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (u, y, v, a, b, d, col, m = PLAIN) => main.box(x + u * c + v * s, y, z - u * s + v * c, a, b, d, col, m, yaw); };
  // the station's front: granite plinths (drawn with the station), steel bollards, three cars of the show between them
  const lot = -0.3224, W = (u, v) => P(-13.15 + 0.9485 * u + 0.3168 * v, -61.35 - 0.3168 * u + 0.9485 * v);
  for (const u of [-12, 12]) { const [x, z] = W(u, 30.5); rec.b.push([x, z, 20.5, 11, lot]); take(x, z, 26); }
  for (let k = 0; k < 24; k++) { const [x, z] = W(-40 + k * 3.4, 47.6 + (k * 3.4 > 62 ? (k * 3.4 - 62) * 0.045 : 0)); if (!clear(x, z, 6) || !on(x, z, ['slab', 'grass', 'curb'])) continue; object(x, z, 'stake', 0, () => { main.lathe([[1.15, 0], [1.15, 9.1], [0.9, 9.6], [0, 9.6]], 10, STEEL, METAL, x, 0, z); main.lathe([[1.2, 7.6], [1.2, 8.1]], 10, WHITE, PLAIN, x, 0, z); }); take(x, z, 3); }
  // lamps like the old ones of Detroit: a fluted post, one or two lanterns that hang from curled arms, a finial
  const lantern = (x, y, z, plain) => { main.lathe(plain ? [[0.5, 1.8], [2.3, 0]] : [[0.5, 1.8], [1.9, 0.9], [2.3, 0]], plain ? 5 : 8, IRON, METAL, x, y, z); main.lathe(plain ? [[2.1, 0], [1.6, -2.3], [0, -3.1]] : [[2.1, 0], [1.9, -1.7], [1, -2.9], [0, -3.1]], plain ? 5 : 8, [0.93, 0.95, 0.96], LAMP, x, y, z); };
  const lamp = (x, z, yaw, tall, arms, banner) => {
    if (!clear(x, z, 7) || !free(x, z, 6) || Math.hypot(x - W(0, 50)[0], z - W(0, 50)[1]) < 22 * M || X.lamps.some(([a, b]) => Math.hypot(a - x, b - z) < 13 * M)) return; take(x, z, 4); X.lamps.push([x, z]);
    const glare = (arms === 2 ? [-1, 1] : [1]).map(s => [Math.cos(yaw) * s * 9, tall * M - 9, -Math.sin(yaw) * s * 9]);
    const post = plain => { const b = box(x, z, yaw), h = tall * M; main.lathe(plain ? [[2.6, 0], [2.2, 6.5], [1.05, 10], [0.72, h], [0, h + 4.4]] : [[2.7, 0], [2.7, 1.4], [2.1, 2], [2.3, 6.5], [1.3, 8.5], [1.05, 10], [0.72, h], [1.1, h + 0.4], [0.5, h + 2.6], [0, h + 4.4]], plain ? 5 : 8, IRON, METAL, x, 0, z);
      for (const s of arms === 2 ? [-1, 1] : [1]) { // an arm that swings up and out from the post, with the lantern hanging from its tip
        const c = Math.cos(yaw), e = Math.sin(yaw), arm = plain ? [[0.6, -10], [3.4, -5.6], [6.8, -1.6], [9, -3.4], [9, -5.8]] : [[0.6, -10], [2.2, -8.4], [3.4, -5.6], [4.8, -3], [6.8, -1.6], [8.6, -1.9], [9, -3.4], [9, -5.8]], at = ([u, v], q, w = 0) => [x + c * s * u + e * w, h + v + q, z - e * s * u + c * w];
        for (let k = 1; k < arm.length; k++) { const [p, q] = [arm[k - 1], arm[k]]; for (const w of [-0.3, 0.3]) main.quad(at(p, -0.35, w), at(q, -0.35, w), at(q, 0.35, w), at(p, 0.35, w), IRON, METAL, [e * Math.sign(w), 0, c * Math.sign(w)]); main.quad(at(p, 0.35, -0.3), at(q, 0.35, -0.3), at(q, 0.35, 0.3), at(p, 0.35, 0.3), IRON, METAL, [0, 1, 0]); }
        b(s * 1.8, h - 10.4, 0, 3.4, 0.5, 0.5, IRON, METAL); lantern(x + c * s * 9, h - 7.4, z - e * s * 9, plain);
      }
      if (banner) { b(-3.6, h - 21, 0, 5.4, 15, 0.25, banner, PLAIN); b(-3.6, h - 17, 0, 3.4, 3.4, 0.4, WHITE, PLAIN); for (const y of [-13.2, -28.8]) b(-3.2, h + y, 0, 6.4, 0.4, 0.4, IRON, METAL); } }; object(x, z, 'light', yaw, () => post(), () => post(true));
    Object.assign(X.cap.at(-1), { pool: tall < 6 ? [tall * 24, 1.7] : [tall * 27, 1.7], glare });
  };
  const wide = core.walks.find(w => w[0] > 60), beside = (l, step, o, tall, arms, banner, from) => { for (const [x, z, dx, dz] of along(l, step * M, from * M)) { const px = x - dz * o * M, pz = z + dx * o * M; if (on(px, pz, ['grass', 'slab', 'bed'])) lamp(px, pz, yawTo(px, pz, [x, z]), tall, arms, banner); } };
  if (wide) for (const s of [-1, 1]) beside(pairs(wide[1]), 21, s * 4.9, 5.6, 2, null, 18 + (s > 0 ? 10 : 0));
  const NAVYB = [0.06, 0.13, 0.32], TEALB = [0.05, 0.34, 0.33];
  beside(streets.michigan, 31, 17.6, 7.6, 1, TEALB, 9); beside(streets.michigan, 31, -16.4, 7.6, 1, TEALB, 22); beside(streets.vernor, 33, -7.6, 6.6, 1, NAVYB, 64); beside(streets.vernor, 33, 7.4, 6.6, 1, null, 80); beside(streets.st14, 33, 8.8, 6.6, 1, null, 14); beside(streets.st14, 33, -9.4, 6.6, 1, NAVYB, 30); beside(streets.dalzelle, 27, 8.4, 6.6, 1, null, 10); beside(streets.dalzelle, 27, -8.6, 6.6, 1, null, 20); beside(streets.lacombe, 26, -7.2, 6.6, 1, null, 12);
  for (const [w10, flat] of core.walks) if (w10 === 36) beside(pairs(flat), 24, 2.6, 4.6, 1, null, 12);
  // benches of black iron along the walks, a trash can beside every other one
  const bench = (x, z, yaw) => { if (!free(x, z, 9)) return false; take(x, z, 9); object(x, z, 'table', yaw, () => { const b = box(x, z, yaw); for (let k = 0; k < 6; k++) b(0, 4.4, -2.2 + k * 0.85, 18, 0.35, 0.55, IRON, METAL); for (let k = 0; k < 5; k++) b(0, 5.2 + k * 0.95, 2.7 + k * 0.22, 18, 0.55, 0.3, IRON, METAL); for (const u of [-8.6, 0, 8.6]) { b(u, 2.2, -2, 0.7, 4.4, 0.7, IRON, METAL); b(u, 4.6, 2.7, 0.7, 9.2, 0.7, IRON, METAL); b(u, 6.6, 0.2, 0.6, 0.5, 5, IRON, METAL); } }, () => { const b = box(x, z, yaw); for (const v of [-1.3, 1.2]) b(0, 4.4, v, 18, 0.35, 1.7, IRON, METAL); for (const y of [5.6, 7.3, 9]) b(0, y, 3 + (y - 5.6) * 0.23, 18, 0.9, 0.3, IRON, METAL); for (const u of [-8.6, 8.6]) { b(u, 2.2, -2, 0.7, 4.4, 0.7, IRON, METAL); b(u, 4.6, 2.7, 0.7, 9.2, 0.7, IRON, METAL); } }); return true; };
  const can = (x, z, c) => { if (!free(x, z, 3) || !clear(x, z)) return; take(x, z, 3); object(x, z, 'bin', 0, () => { main.lathe([[2.4, 0], [2.7, 8.4], [2.9, 8.6], [2.9, 9.2], [2, 9.8], [0, 9.8]], 10, c, METAL, x, 0, z); }); };
  let seat = 0; const benches = (l, step, o, from) => { for (const [x, z, dx, dz] of along(l, step * M, from * M)) { const px = x - dz * o * M, pz = z + dx * o * M; if (!on(px, pz, ['grass', 'bed', 'slab'])) continue; const yaw = -Math.atan2(dz, dx) + (o > 0 ? 0 : Math.PI); if (bench(px, pz, yaw) && seat++ % 2) can(px + dx * 14, pz + dz * 14, seat % 4 ? [0.07, 0.2, 0.5] : IRON); } };
  if (wide) for (const s of [-1, 1]) benches(pairs(wide[1]), 13, s * 3.5, 24 + (s > 0 ? 5 : 0));
  for (const [w10, flat] of core.walks) if (w10 === 36) benches(pairs(flat), 19, -2.6, 9);
  // the wall with the name of the park, a shallow bow along Michigan Avenue
  { const from = main.a.length, O = [68, 185.4], R = 46, n = 24, half = 0.3, top = a => (0.95 + 0.95 * Math.cos(a / half * 1.45)) * M, V = (a, r, y) => { const p = P(O[0] + Math.sin(a) * r, O[1] - R + Math.cos(a) * r); return [p[0], y, p[1]]; }, grey = [0.64, 0.63, 0.6];
    for (let i = 0; i < n; i++) { const a = -half + 2 * half * i / n, b = a + 2 * half / n, N = [Math.sin((a + b) / 2), 0, -Math.cos((a + b) / 2)], g = tint(grey, 0.97 + 0.06 * rnd()); main.quad(V(b, R, -3), V(a, R, -3), V(a, R, top(a)), V(b, R, top(b)), g, PLAIN, N); main.quad(V(a, R - 0.5, -3), V(b, R - 0.5, -3), V(b, R - 0.5, top(b)), V(a, R - 0.5, top(a)), g, PLAIN, N.map(v => -v)); main.quad(V(a, R, top(a)), V(b, R, top(b)), V(b, R - 0.5, top(b)), V(a, R - 0.5, top(a)), tint(g, 1.08), PLAIN, [0, 1, 0]);
      if (i % 3 === 0) main.quad(V(a - 0.0002, R + 0.004, 0), V(a + 0.0002, R + 0.004, 0), V(a + 0.0002, R + 0.004, top(a)), V(a - 0.0002, R + 0.004, top(a)), tint(grey, 0.5), PLAIN, [0, 0, -1]);
      const m = V((a + b) / 2, R - 0.25, 0); rec.concrete.push(rec.b.length); rec.b.push([m[0], m[2], (b - a) * R * M / 2 + 0.6, 3, -(a + b) / 2]); take(m[0], m[2], 8); }
    const text = 'ROOSEVELT PARK', size = 0.168, wideOf = c => (c === ' ' ? 3 : 4.6) * size; let u = [...text].reduce((v, c) => v + wideOf(c), 0) / 2 - 0.1;
    for (const c of text) { for (const [x0, y0, x1, y1] of LETTERS[c] || []) { const l = Math.hypot(x1 - x0, y1 - y0), px = -(y1 - y0) / l * 0.26, py = (x1 - x0) / l * 0.26, q = [[x0 + px, y0 + py], [x1 + px, y1 + py], [x1 - px, y1 - py], [x0 - px, y0 - py]].map(([x, y]) => V((u - x * size) / R, R + 0.012, (0.5 + y * size) * M)); main.quad(...q, [0.36, 0.35, 0.33], PLAIN, [0, 0, -1]); } u -= wideOf(c); }
    const own = main.a.splice(from); for (let i = 0; i < own.length; i += 12) { own[i + 1] += elevAt(T, own[i], own[i + 2]) + 0.4; own[i + 9] = 0.42; own[i + 10] = 8; } if (X.lit) for (const v of own) X.lit.vertices.push(v); } // small lamps in the ground light it
  // traffic lights at both corners of the avenue: a mast with an arm over the street
  const signal = (e, n, to) => { const [x, z] = P(e, n), yaw = yawTo(x, z, P(...to)); if (!clear(x, z, 6)) return; take(x, z, 6); object(x, z, 'bill', yaw, () => { const b = box(x, z, yaw), h = 6.4 * M; main.lathe([[2.2, 0], [2.2, 3], [1.4, 4], [1.1, h + 12], [0, h + 12]], 8, STEEL, METAL, x, 0, z); b(36, h, 0, 72, 1, 1, STEEL, METAL); for (const u of [40, 68]) { b(u, h - 3.6, 0, 3.4, 9.4, 2.6, [0.75, 0.55, 0.08], PLAIN); for (const [k, c] of [[0, [0.25, 0.03, 0.03]], [1, [0.25, 0.16, 0.02]], [2, [0.1, 0.95, 0.5]]]) for (const v of [-1.4, 1.4]) b(u, h - 0.9 - k * 2.8, v, 2, 2, 0.2, c, k === 2 ? LAMP : PLAIN); } b(0, 25, 2, 3, 4.6, 2, [0.12, 0.12, 0.13], PLAIN); b(0, 25.6, 3.1, 1.6, 1.8, 0.2, ORANGE, FLAT); b(20, h + 4, 0, 26, 5, 0.4, [0.05, 0.3, 0.17], PLAIN); }); };
  signal(-124.5, 187.6, [-124, 200]); signal(-101.6, 224.6, [-102, 212]); signal(110.6, 185.6, [110.5, 200]); signal(92, 223.6, [92, 212]);
  // striped barricades close the streets that are not part of the course, orange drums mark the bends on the avenue
  // fences of black iron around the lot west of the park and along the way to the tracks, as on the map: panels between square posts, low shrubs at the foot
  const lanes = Object.values(streets).flatMap(l => along(l, 2 * M)), open = (x, z) => roadQuery(null, T, x, z, 900).d > T.width / 2 + 14 && lanes.every(([a, b]) => (a - x) ** 2 + (b - z) ** 2 > (5.4 * M) ** 2); // open: beside every street; the lot itself is paved
  const HIGH = 18, panel = (x, z, yaw, w) => { if (!open(x, z) || !free(x, z, 3)) return; take(x, z, 5); object(x, z, 'fence', yaw, () => { const b = box(x, z, yaw), c = Math.cos(yaw), s = Math.sin(yaw), N = [s, 0, c], bar = (u, y0, y1, r) => main.quad([x + (u - r) * c, y0, z - (u - r) * s], [x + (u + r) * c, y0, z - (u + r) * s], [x + (u + r) * c, y1, z - (u + r) * s], [x + (u - r) * c, y1, z - (u - r) * s], IRON, METAL, N);
    b(-w / 2, HIGH / 2 + 0.4, 0, 0.75, HIGH + 0.8, 0.75, IRON, METAL); for (const y of [1.6, HIGH - 3.2, HIGH - 1.4]) bar(0, y - 0.2, y + 0.2, w / 2); const m = Math.round(w / 1.45); for (let k = 1; k < m; k++) bar(-w / 2 + w * k / m, 0.7, HIGH, 0.11); }); };
  for (const l of FENCES) for (let i = 1; i < l.length; i++) { const A = P(...l[i - 1]), B = P(...l[i]), long = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(long / (2.4 * M))), yaw = -Math.atan2(B[1] - A[1], B[0] - A[0]); for (let k = 0; k < m; k++) panel(A[0] + (B[0] - A[0]) * (k + 0.5) / m, A[1] + (B[1] - A[1]) * (k + 0.5) / m, yaw, Math.round(long / m * 4) / 4); }
  // a line of old wooden poles beside the lot, with a crossarm and a transformer
  POLES.forEach(([e, n, turn], k) => { const [x, z] = P(e, n); if (!open(x, z) || !free(x, z, 3)) return; take(x, z, 4); object(x, z, 'light', turn, () => { const b = box(x, z, turn), h = 10.6 * M, wood = [0.2, 0.165, 0.13]; main.lathe([[1.7, 0], [1.1, h], [0, h + 0.4]], 7, wood, PLAIN, x, 0, z); b(0, h - 7, 1.3, 25, 1.2, 1, wood, PLAIN); for (const u of [-11.5, -5, 5, 11.5]) b(u, h - 5.8, 1.3, 0.7, 1.4, 0.7, [0.5, 0.5, 0.48], PLAIN); if (k % 2) main.lathe([[0, h - 24], [2.4, h - 23.6], [2.4, h - 14.5], [0, h - 14]], 9, [0.36, 0.38, 0.39], METAL, x + Math.sin(turn) * 3.6, 0, z + Math.cos(turn) * 3.6); }); X.cap.at(-1).pool = [1, 0]; });
  const barricade = (x, z, yaw) => { if (!clear(x, z, 6)) return; take(x, z, 8); object(x, z, 'board', yaw, () => { const b = box(x, z, yaw), w = 23; for (const u of [-0.4, 0.4]) for (const o of [-1.7, 1.7]) b(u * w, 5.2, o, 0.8, 10.4, 0.5, WHITE); for (const y of [4.4, 9]) for (let k = 0; k < 8; k++) b(((k + 0.5) / 8 - 0.5) * w, y, 0, w / 8, 2, 0.7, k % 2 ? ORANGE : WHITE); b(-9, 11, 0, 1.4, 1.8, 1.4, [1, 0.6, 0.1], LAMP); }); };
  const row = (a, b) => { const A = P(...a), B = P(...b), l = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.floor(l / (2.6 * M)), yaw = -Math.atan2(B[1] - A[1], B[0] - A[0]); for (let k = 0; k <= m; k++) barricade(A[0] + (B[0] - A[0]) * k / m, A[1] + (B[1] - A[1]) * k / m, yaw + (rnd() - 0.5) * 0.1); };
  row([-131, 192], [-131, 220.5]); row([118, 190], [118.5, 219.5]); row([-45, 224], [-27, 223.6]); row([75, 223], [94, 222.6]); row([-91, 68], [-86, 82]); row([-62, 9], [-50.5, 19]); row([172, 3], [176, 17]); row([163, -8], [178, -4]); row([75, -44], [90, -40]);
  const drum = (x, z) => { if (!clear(x, z, 2) || !free(x, z, 4)) return; take(x, z, 4); object(x, z, 'bin', 0, () => { for (const [r0, y0, r1, y1, c] of [[3.4, 0, 2.9, 1, ORANGE], [2.75, 1, 2.75, 3, ORANGE], [2.75, 3, 2.65, 4.8, WHITE], [2.65, 4.8, 2.5, 6.6, ORANGE], [2.5, 6.6, 2.4, 8.2, WHITE], [2.4, 8.2, 2.2, 10.2, ORANGE], [2.2, 10.2, 0, 10.4, ORANGE]]) main.lathe([[r0, y0], [r1, y1]], 10, c, PLAIN, x, 0, z); }); };
  { const { at, n, hw } = X, k0 = T.kap, onAvenue = i => { const z = T.pts[(i + n) % n][1]; return z < P(0, 194)[1]; }; for (let i = 0; i < n; i++) { if (!onAvenue(i) || Math.abs(k0[i]) < 0.0011 || Math.abs(k0[i]) < Math.abs(k0[(i + 9) % n]) || Math.abs(k0[i]) <= Math.abs(k0[(i + n - 9) % n])) continue; for (let q = -3; q < 4; q++) drum(...at(i + q * 5, 0, Math.sign(k0[i]) * (hw + 5 + q * q * 1.2))); } } // inside each bend
  // steel barriers between the course and those who watch
  const guard = (x, z, yaw) => { if (!clear(x, z, 5) || !free(x, z, 9)) return; take(x, z, 6); object(x, z, 'barrier', yaw, () => { const b = box(x, z, yaw); for (const y of [2.4, 11]) b(0, y, 0, 23, 0.5, 0.5, STEEL, METAL); for (const u of [-11.3, 11.3]) { b(u, 5.6, 0, 0.5, 11, 0.5, STEEL, METAL); b(u * 0.82, 0.3, 0, 0.6, 0.6, 7, STEEL, METAL); } for (let k = 0; k < 11; k++) { const u = -9.4 + k * 1.88, c = Math.cos(yaw), s = Math.sin(yaw); main.quad([x + (u - 0.15) * c, 2.4, z - (u - 0.15) * s], [x + (u + 0.15) * c, 2.4, z - (u + 0.15) * s], [x + (u + 0.15) * c, 11, z - (u + 0.15) * s], [x + (u - 0.15) * c, 11, z - (u - 0.15) * s], STEEL, METAL, [s, 0, c]); } }); };
  const GUARDS = [[[-33, -7], [-19, -11.3]], [[14, -21.4], [44, -31.6]], [[14, -1], [60, -16.8]], [[-86, 146], [-102, 184]], [[-60, 77], [-73, 111]], [[102, 156], [92.4, 180]], [[132, 82], [147, 45]], [[-80, 188.4], [-6, 188.7]], [[20, 188.8], [46, 188.8]], [[88, -11.3], [122, 1.9]]];
  for (const [a, b] of GUARDS) for (const [x, z, dx, dz] of along([P(...a), P(...b)], 2.5 * M)) guard(x, z, -Math.atan2(dz, dx));
  // the car show
  X.parked = []; const HALF = [22, 9.5], park = (id, x, z, a, colour) => { if (!clear(x, z, 20)) return; X.parked.push({ id, x, y: z, z: elevAt(T, x, z), a, steer: (rnd() - 0.5) * 0.3, colour }); rec.b.push([x, z, ...HALF, -a]); for (const u of [-15, 0, 15]) take(x + Math.cos(a) * u, z + Math.sin(a) * u, 11); };
  { const [cx, cz] = P(1.5, 117.6); RING.forEach(([id, colour], k) => { const t = (k + 0.5) / RING.length * 6.283, r = 21.5 * M; park(id, cx + Math.cos(t) * r, cz + Math.sin(t) * r, t, colour); }); }
  for (const [e, n, l] of ROWS) l.forEach(([id, colour], k) => { const [x, z] = P(e - k * 1.75, n + k * 5); park(id, x, z, 0.42, colour); });
  for (const [id, e, n, turn, colour] of HEROES) park(id, ...P(e, n), Math.PI / 2 + 0.33 + turn, colour);
  // light balloons on stands for the show, as crews set them up on a dark field
  for (const [e, n] of [[-12, 117.6], [15, 117.6], [1.5, 104], [1.5, 131], [1.5, 117.6], ...ROWS.map(([e, n]) => [e - 4.5, n + 12])]) { const [x, z] = P(e, n); if (!clear(x, z, 9) || !free(x, z, 4)) continue; take(x, z, 5); object(x, z, 'light', 0, () => { for (let k = 0; k < 3; k++) { const a = k * 2.094, c = Math.cos(a) * 8, s = Math.sin(a) * 8; for (const w of [-0.3, 0.3]) main.quad([x + c - s * 0.04 * w, 0, z + s + c * 0.04 * w], [x + c + s * 0.04 * w + 0.5, 0, z + s - c * 0.04 * w + 0.5], [x + 0.4, 13, z + 0.4], [x, 13, z], IRON, METAL, [Math.cos(a), 0.4, Math.sin(a)]); } main.lathe([[0.45, 6], [0.4, 36], [0, 36.2]], 6, STEEL, METAL, x, 0, z); main.lathe([[0, 35.5], [3.6, 36.6], [5.6, 39.2], [5.9, 41], [5.2, 43.4], [3.2, 45.2], [0, 46]], 12, [0.98, 0.94, 0.84], LAMP, x, 0, z); }); X.cap.at(-1).pool = [165, 1.7]; }
  for (const [what, e, n] of PIECES) take(...P(e, n), what.includes('truck') ? 34 : what.includes('canopy') ? 20 : 9);
  // young trees along the streets and walks, planted with the park
  const { grove } = X, kinds = ['maple', 'redoak', 'crabapple', 'birch'], axis = wide ? pairs(wide[1]) : [], plant = (x, z, tall, kind) => { if (axis.some(([a, b], i) => { const [c, d] = axis[i + 1] || axis[i - 1], l = Math.hypot(c - a, d - b), t = ((x - a) * (c - a) + (z - b) * (d - b)) / l; return t > -300 && t < l + 300 && Math.abs((x - a) * (d - b) - (z - b) * (c - a)) / l < 5.5 * M; }) || !clear(x, z, 9) || !free(x, z, 12) || [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].some(([a, b]) => !on(x + a, z + b, ['grass', 'bed']))) return; take(x, z, 6); X.trunks.push([x, z, 1.8]); const y0 = elevAt(T, x, z), stem = (1.35 + 0.35 * hash(x, z, 5)) * M; main.lathe([[1.15, -1], [0.8, stem + 3]], 6, [0.3, 0.26, 0.22], PLAIN, x, 0, z); if (grove && X.groves) { const g = 0.95 + 0.25 * hash(x, z, 2); X.trees.push({ x, y: y0 + stem, z, kind, tall: tall * 0.74 * M, turn: hash(x, z, 4) * 6.283, tint: [1.15 * g, 1.2 * g, 1.05 * g, 0] }); } };
  const avenueOf = (l, step, o, from, tall) => { for (const [x, z, dx, dz] of along(l, step * M, from * M)) plant(x - dz * o * M, z + dx * o * M, tall * (0.75 + 0.5 * rnd()), kinds[Math.floor(rnd() * 3.2)]); };
  if (wide) for (const s of [-1, 1]) avenueOf(pairs(wide[1]), 17, s * 7.6, 22, 4.2);
  avenueOf(streets.michigan, 14, 19.4, 15, 5.4); avenueOf(streets.vernor, 13, -10, 70, 5.8); avenueOf(streets.st14, 13, 11.6, 20, 5.8); avenueOf(streets.st14, 15, -11.4, 24, 6.2); avenueOf(streets.dalzelle, 13, 10.6, 16, 5.4);
  for (const [w10, flat] of core.walks) if (w10 === 36) avenueOf(pairs(flat), 24, 5, 15, 5);
  // people: behind the barriers, around the cars, on the walks
  const stand = (x, z, look, near = 4.6) => { if (!clear(x, z, 9) || !on(x, z, ['grass', 'slab', 'curb']) || !free(x, z, near)) return null; person(x, z, 0, yawTo(x, z, look) + (rnd() - 0.5) * 0.7, false); take(x, z, near - 2); return X.people.at(-1); };
  const courseAt = (x, z) => T.pts.reduce((b, p) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; return d < b[0] ? [d, p] : b; }, [Infinity])[1];
  for (const [a, b] of GUARDS) { const [A, B] = [P(...a), P(...b)], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], road = courseAt((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), side = Math.sign((road[0] - A[0]) * -d[1] + (road[1] - A[1]) * d[0]); for (let k = 0; k < l / 17; k++) { const u = rnd() * l, v = (0.9 + 3.6 * rnd() ** 1.7) * M * -side, x = A[0] + d[0] * u - d[1] * v, z = A[1] + d[1] * u + d[0] * v; stand(x, z, courseAt(x, z)); } }
  for (const p of X.parked) if (rnd() < 0.8) { const t = p.a + (rnd() < 0.5 ? 1 : -1) * (1.1 + rnd() * 0.9), r = 24 + rnd() * 8; for (let k = 0; k < 1 + rnd() * 1.6; k++) stand(p.x + Math.cos(t + k * 0.35) * r, p.y + Math.sin(t + k * 0.35) * r, [p.x, p.y]); }
  for (const [w10, flat] of core.walks) if (w10 >= 36) for (const [x, z, dx, dz] of along(pairs(flat), (w10 > 60 ? 7 : 26) * M)) { const o = (rnd() - 0.5) * w10 / 10 * M * 0.7, p = stand(x - dz * o, z + dx * o, [x + dx * (rnd() < 0.5 ? 60 : -60), z + dz * 30]); if (p) p.keen = 0.9; }
}

/** X, C, L, P: as in central.js. pen: { laid, line }, flush(layer), rubber(passes), cracks(many, patches). */
export function drawToday(X, C, L, P, pen) {
  const { core } = X.T.circuit, streets = Object.fromEntries(Object.entries(core.streets).map(([k, l]) => [k, pairs(l)]));
  drawPaint(X, C, P, pen, streets); drawPavers(X, C, P, pen, core); pen.flush(); pen.cracks(120, 14); pen.rubber(80); X.chunks.add(X.main.a, null, () => MARKS); X.main.a.length = 0; drawBeds(X, C, core); pen.flush();
  pen.station(); pen.flush();
  X.byHand = true; drawThings(X, C, P, core, streets); X.byHand = false; X.chunks.add(X.main.a, X.T, () => SMALL); X.main.a.length = 0;
}
