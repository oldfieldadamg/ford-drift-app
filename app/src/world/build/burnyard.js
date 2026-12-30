// The Burn Yard beside Irwindale Speedway as it was in 2019 and 2020, drawn from the shapes in T.circuit.core (tools/burnyard/) on laser-measured ground. Its large pieces are in yard-pieces.js, the graffiti and the rubber on the ground in world/yard-art.js.
// What follows photos and what is our own choice: docs/burn-yard.md. Called by circuit.js, which draws the land, streets and buildings around it.
import { pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd } from './capture.js';
import { pen, unpack } from './central.js';
import { SMALL } from './chunks.js';
import { MeshB } from './mesh.js';
import { hash, patches } from './woods.js';
import { spot } from './yard-atlas.js';
import { DECK, M, bleachers, container, flatbed, forklift, frame, motorhome } from './yard-pieces.js';

const PLAIN = 0, LAMP = 2, FLAT = 6, CONCRETE = 7, PAINT = 8, METAL = 10, SOIL = 11, ASPHALT = 12, GRASS = 16, WALL = 18, MOVES = 40;
const LIFT = 0.45, WHITE = [0.84, 0.84, 0.81], STEEL = [0.42, 0.43, 0.44], BLACK = [0.07, 0.07, 0.075], SPOOL = [0.62, 0.13, 0.085], LIME = [0.36, 0.72, 0.1], BLUE = [0.05, 0.17, 0.5];
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// On the ground, as traced: [east, north, how wide the rings of tyre marks are in metres, how many], cracks [from, to, how wide, how many forks], trenches that were closed again [from, to, how wide]
const RINGS = [[32, 1, 5.2, 34], [15, -33, 5, 30], [27, -3, 4, 14]], CRACKS = [[[22.5, 6], [30, -9], 0.022, 3], [[34, 5.5], [25.5, -1], 0.018, 2], [[14, -12], [24, -31], 0.024, 3], [[9.5, -24], [18, -40], 0.02, 2], [[29.5, -14], [24, -33], 0.018, 2], [[18, 2], [16, -11], 0.016, 1], [[36, -4], [29, -22], 0.016, 2], [[12, -37], [21, -47], 0.02, 1], [[16, -52], [22, -56], 0.02, 1]], SEAMS = [[[33, 0], [43.5, 3.6], 0.55], [[17, 12], [21, -8], 0.6]];
const TRACED = [-3.2, -14]; // from the aerial picture to the map, as SHIFT in tools/burnyard/shapes.py

/** Pieces of our own scenery around the yard, placed by tools/venues.mjs: [piece, east, north, turn], as traced. */
export const NEAR_YARD = [['circuit/lorry', 72, 31.5, -0.5], ['circuit/canopy-red', 41, 48, 0.35], ['circuit/canopy-black', 52, 45, 0.35], ['circuit/canopy-white', 47.5, 39.5, 0.35], ['us/foodtruck', 66, 41.5, 1.15], ['us/foodtruck-2', 32, 51, -0.4], ['circuit/loos', 47, -49, 1.15], ['us/flag', 24, 45, 0], ['us/tailgate-1', 98, 6, 1.1], ['us/classc', -9, 16, 1.6], ['circuit/scaffold', 152, -4, 2.4], ['us/coach-1', 101, 40, -0.45], ['us/tailgate-2', 112, 34, -0.45]];

/** The ground of a core as its file has it. colour: { [part]: (x, z) => [colour, material] }. */
export function layParts(X, C, colour) {
  const { T, main } = X, { core } = T.circuit;
  const x1 = core.x + core.w, z1 = core.z + core.h, rim = (a, b) => (a[0] === b[0] && (a[0] === core.x || a[0] === x1)) || (a[2] === b[2] && (a[2] === core.z || a[2] === z1));
  for (const [name, t] of Object.entries(C.parts)) {
    const known = new Map(), look = i => { let c = known.get(i); if (!c) known.set(i, c = colour[name](C.at[i][0], C.at[i][2])); return c; };
    for (let i = 0; i < t.length; i += 3) {
      const l = [t[i], t[i + 1], t[i + 2]];
      for (const k of l) main.v(C.at[k], C.normal[k], ...look(k));
      l.forEach((k, q) => { const a = C.at[k], b = C.at[l[(q + 1) % 3]]; if (!rim(a, b)) return; const [c, m] = look(k); for (const e of [-16, Math.max(0, elevAt(T, a[0], a[2]) - a[1] + 0.3)]) if (e) main.quad(a, b, [b[0], b[1] + e, b[2]], [a[0], a[1] + e, a[2]], c, m, [0, 1, 0]); }); // no crack toward the larger squares around it
    }
  }
}

function drawGround(X, C) {
  const { T, main } = X, { core } = T.circuit, n = (x, z, r, k) => patches(x / r, z / r, k), old = [0.5, 0.495, 0.47], worn = [0.42, 0.42, 0.405];
  const colour = {
    lot: (x, z) => [mix(old, worn, clamp(n(x, z, 520, 21) * 1.8 - 0.5, 0, 1) * 0.7).map(v => v * (0.94 + 0.12 * n(x, z, 70, 22))), ASPHALT],
    yard: (x, z) => [tint([0.4, 0.395, 0.38], 0.88 + 0.2 * n(x, z, 60, 23)), ASPHALT],
    black: (x, z) => [tint([0.535, 0.53, 0.515], 0.8 + 0.22 * n(x, z, 80, 24) + 0.18 * n(x, z, 19, 33)), ASPHALT],
    slab: (x, z) => [tint([0.6, 0.575, 0.52], 0.84 + 0.2 * n(x, z, 45, 25)), CONCRETE],
    pave: (x, z) => [mix([0.64, 0.5, 0.42], [0.58, 0.53, 0.47], clamp(n(x, z, 120, 26) * 1.6 - 0.3, 0, 1)).map(v => v * (0.9 + 0.16 * n(x, z, 34, 27))), ASPHALT],
    road: (x, z) => [tint([0.44, 0.44, 0.435], 0.92 + 0.14 * n(x, z, 160, 28)), ASPHALT],
    pad: (x, z) => [tint([0.3, 0.305, 0.31], 0.9 + 0.18 * n(x, z, 240, 29)), ASPHALT],
    curb: (x, z) => [tint([0.62, 0.61, 0.575], 0.86 + 0.2 * n(x, z, 50, 30)), CONCRETE],
    soil: (x, z) => [mix([0.42, 0.34, 0.25], [0.35, 0.36, 0.2], clamp(n(x, z, 38, 31) * 2 - 0.9, 0, 1) * 0.7), SOIL],
    grass: (x, z) => [mix([0.34, 0.41, 0.19], [0.55, 0.5, 0.31], clamp(n(x, z, 90, 32) * 2 - 0.6, 0, 1)), GRASS],
  };
  layParts(X, C, colour);
  for (const l of core.curbs) for (let i = 4; i < l.length; i += 4) {
    const [ax, az, a0, a1, bx, bz, b0, b1] = l.slice(i - 4, i + 4), s = Math.hypot(bx - ax, bz - az); if (s < 0.05) continue;
    main.quad([ax, a0 - 1, az], [bx, b0 - 1, bz], [bx, b1 + LIFT, bz], [ax, a1 + LIFT, az], [0.53, 0.52, 0.49], CONCRETE, [(bz - az) / s, 0, -(bx - ax) / s]);
  }
}

/** The sheet with rubber, cracks and stains that lies over the yard: its triangles, and the square of ground it shows. */
function rubberSheet(C, black) {
  const p = pairs(black), xs = p.map(q => q[0]), zs = p.map(q => q[1]), area = [Math.min(...xs) - 60, Math.min(...zs) - 40, Math.max(...xs) + 40, Math.max(...zs) + 200], vertices = [];
  for (const name of ['black', 'yard', 'slab', 'pave']) { const t = C.parts[name]; if (t) for (let i = 0; i < t.length; i += 3) { const l = [t[i], t[i + 1], t[i + 2]].map(k => C.at[k]), m = [0, 2].map(k => (l[0][k] + l[1][k] + l[2][k]) / 3); if (m[0] > area[0] && m[0] < area[2] && m[1] > area[1] && m[1] < area[3]) for (const [x, y, z] of l) vertices.push(x, y + 0.06, z, 0, 1, 0, 0, 0, 0, (x - area[0]) / (area[2] - area[0]), 1 - (z - area[1]) / (area[3] - area[1]), 0); } }
  return { area, vertices };
}

/** Lines and marks outside the yard: lane lines, faded bays, cracks, the rings on the skid pad. */
function drawMarks(X, C, L, { laid, line }) {
  const { T } = X, { core } = T.circuit, rnd = mulberry(2020), YELLOW = [0.68, 0.57, 0.27], lot = ['lot'], pad = ['pad'], road = ['road'];
  const mid = [[3, 100], [-5.2, 85], [-6.7, 65], [-5.7, 50], [-3.4, 32], [-1.6, 18], [-0.6, 5], [-1.4, -8], [-5.6, -22], [-10.4, -35], [-16.4, -49], [-25, -69], [-37, -97]], at = o => mid.map((p, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return L(p[0] + (b[1] - a[1]) / l * -o, p[1] - (b[0] - a[0]) / l * -o); });
  for (const o of [-0.13, 0.13]) line(at(o), 1, YELLOW, PAINT, 0.3, 14, road); for (const o of [-5.4, 5.4]) line(at(o), 1.1, tint(WHITE, 0.82), PAINT, 0.3, 14, road);
  for (const [a, b] of [[[62, 41], [74, 68]], [[88, 30], [120, 104]], [[60, -76], [50, -99]], [[104, 12], [128, 68]]]) for (let k = 0; k < 9; k++) { const u = k * 2.75, d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), q = [a[0] + d[0] / l * u, a[1] + d[1] / l * u]; if (u < l && rnd() < 0.8) for (const s of [-1, 1]) line([L(...q), L(q[0] + s * 4.6, q[1] - 2.4)], 0.9, mix([0.5, 0.49, 0.45], s < 0 ? YELLOW : WHITE, 0.35 + rnd() * 0.3), PAINT, 0.26, 14, lot); } // bays, mostly worn away
  for (let k = 0, put = 0; k < 3000 && put < 150; k++) {
    let x = core.x + rnd() * core.w, z = core.z + rnd() * core.h, turn = rnd() * 6.283; const where = ['lot', 'road'].find(n => !Number.isNaN(C.y(x, z, [n]))); if (!where) continue;
    put++; const l = [[x, z]], w = 0.2 + rnd() * 0.42; turn = Math.round(turn / 0.785) * 0.785 + 0.38 + (rnd() - 0.5) * 0.4; for (let i = 0, m = 5 + Math.floor(rnd() * 14); i < m; i++) { turn += (rnd() - 0.5) * 0.7; x += Math.cos(turn) * 10; z += Math.sin(turn) * 10; l.push([x, z]); }
    line(l, t => w * (0.6 + 0.8 * Math.sin(Math.PI * clamp(t, 0.05, 0.95))), [0.22, 0.22, 0.22], ASPHALT, 0.2 + put * 0.0002, 11, [where]);
  }
  for (let k = 0; k < 60; k++) { const [e, n, r] = [[133, -47, 11], [128, -68, 8], [114, -22, 9], [146, -78, 7], [96, -52, 9], [138, -28, 7]][Math.floor(rnd() * 6)], R = r * (0.7 + rnd() * 0.6), a0 = rnd() * 6.283, long = 1 + rnd() * 4, x = e + (rnd() - 0.5) * r * 0.6, z = n + (rnd() - 0.5) * r * 0.6, g = rnd() < 0.3 ? 0.42 : 0.12 + rnd() * 0.08; for (const t of [0, 1.5]) line(Array.from({ length: 21 }, (_, i) => { const a = a0 + long * i / 20; return L(x + Math.cos(a) * (R + t), z + Math.sin(a) * (R + t)); }), q => (1.1 + 1.2 * Math.sin(Math.PI * q)) * 1.2, [g, g, g * 1.02], ASPHALT, 0.2 + k * 0.0012, 18, pad); } // where others drift
}

/** Concrete barriers of 3.05 m, painted white and rubbed by tyres. l: places in units, the yard on their left side. ads: words stencilled on some. */
function barriers(X, G, l, { ads = [], art, stripes = false } = {}) {
  const { rec, T } = X, rnd = mulberry(Math.round(l[0][0])), prof = [[0.305, 0], [0.305, 0.075], [0.15, 0.33], [0.082, 0.81]]; let k = 0;
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]], s = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = Math.max(1, Math.round(s / M / 3.05)), w = s / M / m / 2 - 0.012;
    for (let q = 0; q < m; q++, k++) {
      const f = (q + 0.5) / m, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, F = frame(G, x + (rnd() - 0.5) * 0.4, z + (rnd() - 0.5) * 0.4, X.ground.y(x, z) - 0.2, turn + (rnd() - 0.5) * 0.012), col = tint([0.8, 0.795, 0.77], 0.9 + rnd() * 0.14), scuff = [0.24, 0.24, 0.24];
      for (const t of [-1, 1]) for (let e = 1; e < prof.length; e++) {
        const [p, r] = [prof[e - 1], prof[e]], n = Math.hypot(r[0] - p[0], r[1] - p[1]), N = [0, t * (r[1] - p[1]) / n, (p[0] - r[0]) / n];
        if (stripes) for (let g = 0; g < 6; g++) { const u0 = -w + 2 * w * g / 6, u1 = u0 + w / 3, lean = v => 0.2 * v; F.face([[u0 + lean(p[1]), t * p[0], p[1]], [u1 + lean(p[1]), t * p[0], p[1]], [u1 + lean(r[1]), t * r[0], r[1]], [u0 + lean(r[1]), t * r[0], r[1]]], g % 2 ? [0.08, 0.08, 0.085] : col, CONCRETE, N); }
        else F.face([[-w, t * p[0], p[1]], [w, t * p[0], p[1]], [w, t * r[0], r[1]], [-w, t * r[0], r[1]]], e < 3 ? tint(col, 0.82) : col, CONCRETE, N);
      }
      F.face([[-w, 0.082, 0.81], [w, 0.082, 0.81], [w, -0.082, 0.81], [-w, -0.082, 0.81]], tint(col, 1.04), CONCRETE, [0, 0, 1]);
      for (const t of [-1, 1]) for (let e = 1; e < prof.length; e++) F.face([[t * w, -prof[e - 1][0], prof[e - 1][1]], [t * w, prof[e - 1][0], prof[e - 1][1]], [t * w, prof[e][0], prof[e][1]], [t * w, -prof[e][0], prof[e][1]]], [0.5, 0.49, 0.46], CONCRETE, [t, 0, 0]);
      if (!stripes) for (const side of [-1, 1]) for (let g = 0; g < 3; g++) { const u = -w + rnd() * w * 1.5, long = 0.3 + rnd() ** 2 * 2, fat = 0.012 + rnd() ** 2 * 0.04, h = 0.12 + rnd() * 0.45, v = h < 0.33 ? 0.305 - (h - 0.075) * 0.6 : 0.15 - (h - 0.33) * 0.142; F.face([[u, side * (v + 0.004), h], [Math.min(w, u + long), side * (v + 0.004), h + 0.01], [Math.min(w, u + long * 0.94), side * (v - 0.004), h + 0.01 + fat], [u + 0.05, side * (v - 0.004), h + fat]], mix(col, scuff, 0.25 + rnd() * 0.5), CONCRETE, [0, side, 0.3]); }
      const word = ads[k]; if (word) { const y = [0.36, 0.76], V = h => 0.15 - (h - 0.33) * 0.142 + 0.006, c = [[-w * 0.95, y[0]], [w * 0.95, y[0]], [w * 0.95, y[1]], [-w * 0.95, y[1]]], n = F.N(0, 0.99, 0.14); for (const e of [0, 1, 2, 0, 2, 3]) art.push(...F.P(c[e][0], V(c[e][1]), c[e][1]), ...n, 1, 1, 1, ...spot(word, e === 1 || e === 2 ? 1 : 0, e > 1 ? 1 : 0), 5); }
    }
    rec.concrete.push(rec.b.length); rec.b.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s / 2, 0.31 * M, turn]); X.art.ground.feet.push(rec.b.at(-1));
  }
}

/** A date palm as they line the speedway: a trunk like a mast, rough below the crown, feathered leaves, most of the lower ones cut. */
export function palm(X, G, x, z, y, tall, rnd, simple) {
  const lean = [(rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5], bark = [0.36, 0.32, 0.275], seg = simple ? 6 : 8, rings = [[0.34, 0], [0.26, 0.5], ...(simple ? [[0.215, 3], [0.2, tall * 0.55]] : Array.from({ length: Math.floor((tall - 3) / 0.6) }, (_, i) => [0.205 + 0.045 * Math.exp(-i * 0.43) + (i % 2 ? 0.009 : -0.004), 0.8 + i * 0.6])), [0.2, tall - 1.9], [0.3, tall - 1.3], [0.36, tall - 0.6], [0.2, tall]], P = (a, r, h) => { const k = (h / tall) ** 2; return [x + (Math.cos(a) * r + lean[0] * k) * M, y + h * M, z + (Math.sin(a) * r + lean[1] * k) * M]; };
  for (let i = 1; i < rings.length; i++) for (let k = 0; k < seg; k++) { const [r0, h0] = rings[i - 1], [r1, h1] = rings[i], a = k / seg * 6.28319, b = (k + 1) / seg * 6.28319, c = tint(bark, (i > rings.length - 4 ? 1.12 : 0.92) + 0.14 * (k % 2) + (simple ? 0 : (i % 2 ? 0.13 : -0.12) + 0.16 * (hash(i, x, 8) - 0.5))), n0 = [Math.cos(a), 0, Math.sin(a)], n1 = [Math.cos(b), 0, Math.sin(b)], q = [P(a, r0, h0), P(b, r0, h0), P(b, r1, h1), P(a, r1, h1)]; for (const [j, n] of [[0, n0], [1, n1], [2, n1], [0, n0], [2, n1], [3, n0]]) G.v(q[j], n, c, PLAIN); }
  for (let k = 0; k < 15; k++) { const a = k * 2.4, h = tall - 1.6 + k * 0.1, p = P(a, 0.3, h), q = P(a + 0.4, 0.3, h), t = P(a + 0.2, 0.5, h + 0.22); G.tri(p, q, t, tint([0.42, 0.33, 0.22], 0.8 + rnd() * 0.4), PLAIN); } // stumps of cut leaves
  const top = P(0, 0, tall - 0.15), count = simple ? 24 : 30 + Math.floor(rnd() * 7);
  for (let k = 0; k < count; k++) {
    const f = k / count, a = k * 2.39996 + rnd() * 0.3, up = 1.38 - 1.55 * f ** 0.8 + (rnd() - 0.5) * 0.12, long = (2.5 + rnd() * 0.8) * (0.86 + 0.24 * Math.sin(Math.PI * clamp(f + 0.15, 0, 1))), dry = f > 0.9 ? 0.75 : rnd() < 0.05 ? 0.5 : 0, green = mix(mix([0.24, 0.31, 0.12], [0.36, 0.41, 0.17], rnd()), [0.5, 0.41, 0.25], dry), side = [-Math.sin(a), Math.cos(a)], N = 11; let p = [0, 0], el = up; const mid = [];
    for (let i = 0; i <= N; i++) { mid.push([p[0], p[1], el]); el -= (0.05 + 0.115 * (i / N)) * (0.75 + f * 0.6); p = [p[0] + Math.cos(el) * long / N, p[1] + Math.sin(el) * long / N]; }
    const at = (i, o, d) => { const [r, h] = mid[i]; return [top[0] + (Math.cos(a) * r + side[0] * o) * M, top[1] + (h - d) * M, top[2] + (Math.sin(a) * r + side[1] * o) * M]; }, n = [Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3];
    for (let i = 0, by = simple ? 4 : 2; i < N; i += by) { const j = Math.min(N, i + by), w = 0.035 * (1 - i / N) + 0.01; G.quad(at(i, -w, 0), at(i, w, 0), at(j, w * 0.7, 0), at(j, -w * 0.7, 0), tint(mix(green, [0.55, 0.5, 0.3], 0.5), 0.95), MOVES + PLAIN, n); } // the rib
    for (let i = 2; i < N; i++) for (const s of [-1, 1]) for (const g of simple ? [0] : [0, 0.5]) { const t = (i + g) / N, w = (0.2 + 0.46 * Math.sin(Math.PI * clamp(t * 0.92 + 0.08, 0, 1))) * long / 2.9, i1 = Math.min(N, i + 1), A = at(i, 0, 0), B = at(i1, 0, 0), o = q => A.map((v, e) => v + (B[e] - v) * q), T = at(Math.min(N, i + 1), s * w, 0.1 + w * 0.42 + rnd() * 0.07); G.tri(o(g), o(g + (simple ? 0.62 : 0.34)), T, tint(green, 0.82 + rnd() * 0.36), MOVES + PLAIN, [side[0] * s * 0.35, 0.93, side[1] * s * 0.35]); }
  }
  X.rec.c.push([x, z, 0.34 * M]);
}

/** A steel fence panel for crowds, 2.3 m, on its feet. */
const crowdFence = (X, x, z, turn) => { const b = capBeg(X), F = frame(X.main, x, z, 0, turn), w = 1.15, c = [0.56, 0.57, 0.58]; for (const h of [0.22, 1.08]) F.bar([-w, 0, h], [w, 0, h], 0.04, c, METAL, 4); for (const s of [-1, 1]) { F.bar([s * w, 0, 0.1], [s * w, 0, 1.08], 0.04, c, METAL, 4); F.block(s * w * 0.72 - 0.03, s * w * 0.72 + 0.03, -0.3, 0.3, 0, 0.05, c, METAL); } for (let k = 1; k < 18; k++) F.bar([-w + 2 * w * k / 18, 0, 0.22], [-w + 2 * w * k / 18, 0, 1.08], 0.016, c, METAL, 3); capEnd(X, b, x, z, 'barrier', turn); };
/** Tires, lying on each other. */
function tyres(X, x, z, count, rnd) {
  const b = capBeg(X); for (let k = 0; k < count; k++) { const r = 3.05 + rnd() * 0.45, y = k * 2.05, dx = (rnd() - 0.5) * 0.7, dz = (rnd() - 0.5) * 0.7, c = tint([0.055, 0.055, 0.06], 0.8 + rnd() * 0.7); const top = k === count - 1; X.main.lathe([[r * 0.7, y], [r * 0.94, y + 0.08], [r, y + 0.6], [r, y + 1.45], [r * 0.94, y + 1.97], [r * 0.7, y + 2.05], ...(top ? [[r * 0.6, y + 1.6]] : [])], 10, c, PLAIN, x + dx, 0, z + dz); if (top) X.main.lathe([[r * 0.6, y + 1.2], [0, y + 1.1]], 7, [0.02, 0.02, 0.02], PLAIN, x + dx, 0, z + dz); }
  capEnd(X, b, x, z, 'tyres', 0);
}
/** A wooden cable drum standing on one of its discs. */
function spool(X, x, z, r, h, col, rnd) {
  const { main } = X, b = capBeg(X), k = r * M, H = h * M, t = 0.055 * M, turn = rnd() * 3;
  for (const y of [0, H - t]) { main.lathe([[k, y], [k, y + t], [0, y + t]], 22, tint(col, y ? 1.06 : 0.86), PLAIN, x, 0, z); main.lathe([[0, y], [k, y]], 22, tint(col, 0.6), PLAIN, x, 0, z); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + turn, w = 0.186 * k * 0.56, c = [Math.cos(a), Math.sin(a)], F = 0.56 * k; main.quad([x + c[0] * F + c[1] * w, t, z + c[1] * F - c[0] * w], [x + c[0] * F - c[1] * w, t, z + c[1] * F + c[0] * w], [x + c[0] * F - c[1] * w, H - t, z + c[1] * F + c[0] * w], [x + c[0] * F + c[1] * w, H - t, z + c[1] * F - c[0] * w], tint(col, 0.72 + 0.28 * rnd()), PLAIN, [c[0], 0, c[1]]); } // staves
  const F = frame(main, x, z, H, turn); for (let i = -5; i < 5; i++) { const v0 = (i + 0.03) * r / 5.5, v1 = (i + 0.97) * r / 5.5, e = v => Math.sqrt(Math.max(0, r * r - v * v)) * 0.975, bare = hash(i, r, 4) ** 2; F.face([[-e(v0), v0, 0.002], [e(v0), v0, 0.002], [e(v1), v1, 0.002], [-e(v1), v1, 0.002]], tint(mix(col, [0.4, 0.31, 0.24], bare * 0.65), 0.82 + 0.3 * hash(i, r, 6)), PLAIN, [0, 0, 1]); } // boards, their paint rubbed off
  for (let i = -5; i <= 5; i++) { const v = i * r / 5.5, w = Math.sqrt(Math.max(0, r * r - v * v)); F.face([[-w * 0.97, v - 0.006, 0.003], [w * 0.97, v - 0.006, 0.003], [w * 0.97, v + 0.006, 0.003], [-w * 0.97, v + 0.006, 0.003]], tint(col, 0.35), PLAIN, [0, 0, 1]); } // the gaps between its boards
  F.block(-0.045, 0.045, -0.045, 0.045, 0, 0.006, [0.02, 0.02, 0.02]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; F.bar([Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, 0], [Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, 0.035], 0.05, STEEL, METAL, 6); }
  capEnd(X, b, x, z, 'spool', 0);
}
const drum = (X, x, z, col, open) => { const b = capBeg(X), c = tint(col, 0.8); X.main.lathe([[2.85, 0], [2.95, 0.2], [2.95, 2.9], [3.08, 3], [3.08, 3.2], [2.95, 3.3], [2.95, 5.8], [3.08, 5.9], [3.08, 6.1], [2.95, 6.2], [2.95, 8.8], [2.85, 9], ...(open ? [[2.7, 9], [2.7, 6]] : [[2.7, 8.8], [0, 8.8]])], 14, col, open ? METAL : PLAIN, x, 0, z); if (open) X.main.lathe([[2.7, 6.4], [0, 6.8]], 10, tint(c, 0.3), PLAIN, x, 0, z); capEnd(X, b, x, z, 'bin', 0); };
/** A sheet of plywood that leans on something: from its low edge at (x, z) up toward turn. */
function ramp(X, x, z, turn, long, high, art) {
  const b = capBeg(X), F = frame(X.main, x, z, 0, turn), w = 0.61, l = Math.sqrt(long * long - high * high), N = [-high / long, 0, l / long], col = art ? [0.09, 0.09, 0.095] : [0.53, 0.39, 0.25], t = 0.02;
  { const n = 15, at = (u, v) => [u * l, v, high * u + t]; for (let k = 0; k < n; k++) { const v0 = -w + 2 * w * k / n, v1 = v0 + 2 * w / n, cut = 0.25 + hash(k, long, 3) * 0.5; for (const [a, b, q] of [[0, cut, 1], [cut, 1, 2]]) F.face([at(a, v1), at(b, v1), at(b, v0), at(a, v0)], tint(mix(col, [0.44, 0.4, 0.35], hash(k, q, 5) * (art ? 0.12 : 0.6)), 0.86 + 0.26 * hash(k, q, 7)), PLAIN, N); } } // plywood: its grain, worn grey where tires ran
 F.face([[0, -w, 0], [l, -w, high], [l, w, high], [0, w, 0]], [0.45, 0.33, 0.2], PLAIN, N.map(v => -v)); for (const s of [-1, 1]) F.face([[0, s * w, 0], [l, s * w, high], [l, s * w, high + t], [0, s * w, t]], [0.4, 0.28, 0.16], PLAIN, [0, s, 0]);
  for (const s of [-0.5, 0, 0.5]) F.face([[0.05, s + 0.045, 0.02], [l - 0.05, s + 0.045, high - 0.02], [l - 0.05, s + 0.045, high - 0.1], [0.05, s + 0.045, -0.02]], [0.5, 0.38, 0.23], PLAIN, [0, 1, 0]);
  if (art) ['111100111001111', '111010010010010', '111101111101101', '110101110101101', '111010010010010'].forEach((bits, k) => { for (let q = 0; q < 15; q++) if (bits[q] === '1') { const c = q % 3, r = Math.floor(q / 3), u0 = l * (0.95 - (k + (c + 1) / 3) * 0.175 - k * 0.006), u1 = u0 + l * 0.0585, v0 = -w * 0.76 + r * w * 0.304, v1 = v0 + w * 0.306, at = (u, v) => [u, v, high * u / l + t + 0.004]; F.face([at(u0, v1), at(u1, v1), at(u1, v0), at(u0, v0)], [0.8, 0.8, 0.79], FLAT, N); } }); // START, painted with a broad brush
  capEnd(X, b, x, z, 'crate', turn);
}

export function buildBurnYard(X, flush) {
  const { T, main, rec, person } = X, { core } = T.circuit, { origin: [ox, oz] } = core, C = unpack(T.circuit), P = (e, n) => [ox + e * M, oz - n * M], L = (e, n) => P(e + TRACED[0], n + TRACED[1]), rnd = mulberry(20190317); // L: as traced on the aerial picture, P: as on the map
  const near = new MeshB(), art = [], ground = (x, z) => { const y = C.y(x, z); return Number.isNaN(y) ? elevAt(T, x, z) + LIFT : y; };
  X.lamps = []; X.ground = C; X.parked = []; const lot = pairs(core.black), at = k => lot.map(p => p[k]), low = ground(...T.pts[0]); X.art = { still: [Math.min(...at(0)) - 12 * M, Math.min(...at(1)) - 12 * M, Math.max(...at(0)) + 12 * M, Math.max(...at(1)) + 12 * M, low - 0.5 * M, low + 3 * M], vertices: art, skyline: core.skyline, ground: { ...rubberSheet(C, core.black), outline: pairs(core.black), lap: T.pts.map(p => [p[0], p[1]]), rings: RINGS.map(([e, n, r, k]) => [...L(e, n), r, k]), feet: [], cracks: CRACKS.map(([a, b, ...r]) => [L(...a), L(...b), ...r]), seams: SEAMS.map(([a, b, w]) => [L(...a), L(...b), w]) } };
  X.onGround = a => { for (let i = 0; i < a.length; i += 12) a[i + 1] += ground(a[i], a[i + 2]) - 0.3; };
  drawGround(X, C); flush(); drawMarks(X, C, L, pen(X, C)); flush();

  // --- the walls of the yard: containers
  const boxes = [], paint = (name, flip) => (a, h) => { const l = name === 'badge' ? 2.869 : 5.936; return spot(name, clamp((flip ? l - a : a + l) / l / 2, 0, 1), clamp((h - 0.18) / 2.341, 0, 1)); }, look = { 'mural-red': 'red', 'mural-teal': 'teal', 'mural-violet': 'violet', tags: 'tags', badge: 'badge', name: 'name', plain: 'bare', bridge: 'bare' };
  const BRIDGE = { left: [[-5.5, -4.6, 0.2, 2.2]], right: [[-4.9, -3.95, 0.2, 2.15], [-1.6, 1.7, 1.05, 2.0], [4.5, 5.4, 0.2, 2.15]] }; // doors and the hatch, open toward the yard
  for (const [x, z, turn, feet, level, kind] of core.containers) {
    const c = Math.cos(turn), s = Math.sin(turn), h = feet / 2 * 0.3048 * M, y = Math.max(...[-1, 0, 1].map(k => ground(x + c * h * k * 0.95, z - s * h * k * 0.95))) - 0.1 + level * 2.6 * M;
    // which long side looks into the yard
    const mid = T.pts.reduce((v, p) => [v[0] + p[0] / T.pts.length, v[1] + p[1] / T.pts.length], [0, 0]), right = (mid[0] - x) * s + (mid[1] - z) * c > 0, side = right ? 'right' : 'left', name = look[kind], bridge = kind === 'bridge';
    const B = container(main, near, x, z, y, turn, feet, { art, paint: name && { [side]: paint(name, !right) }, holes: bridge ? BRIDGE : {}, doors: kind === 'plain' || right ? 1 : -1, colour: tint([0.105, 0.108, 0.115], 0.9 + rnd() * 0.25), roof: bridge ? [0.74, 0.74, 0.72] : [0.17, 0.17, 0.175], deck: bridge }); boxes.push({ ...B, x, z, y, turn, kind, side, level, feet });
    if (!level) { rec.b.push([x, z, h, 1.219 * M, turn]); X.art.ground.feet.push([x, z, h, 1.219 * M, turn]); }
    else { rec.b.push([x - c * 5.1 * M, z + s * 5.1 * M, 0.7 * M, 1.219 * M, turn]); }
  }
  const rails = (F, a, b, v, h, posts = 1.5) => { const m = Math.max(1, Math.round(Math.abs(b - a) / posts)); for (const t of [0.55, 1.05]) F.bar([a, v, h + t], [b, v, h + t], 0.042, [0.2, 0.2, 0.21], METAL, 4); for (let k = 0; k <= m; k++) F.bar([a + (b - a) * k / m, v, h], [a + (b - a) * k / m, v, h + 1.05], 0.042, [0.2, 0.2, 0.21], METAL, 4); };
  for (const b of boxes) {
    const { F, S, W, H } = b, a = b.L / 2, w = W / 2, out = b.side === 'right' ? 1 : -1;
    if (b.kind === 'bridge') { // the look-out over the gate
      F.block(-a + 0.2, a - 0.2, -w + 0.1, w - 0.1, 0.16, 0.2, [0.3, 0.22, 0.15]); F.face([[-a + 0.2, 0.1, 0.2], [a - 0.2, 0.1, 0.2], [a - 0.2, 0.1, H - 0.1], [-a + 0.2, 0.1, H - 0.1]], [0.16, 0.15, 0.14], PLAIN, [0, out, 0]); // a wall inside, a counter, shelves
      F.block(-1.6, 1.7, out * (w - 0.35), out * (w + 0.22), 1.0, 1.05, [0.42, 0.3, 0.18]); for (const u of [-0.9, 0.2, 1.1]) S.block(u, u + 0.18, out * 0.15, out * 0.32, 1.05, 1.3, [[0.6, 0.1, 0.08], [0.7, 0.68, 0.6], [0.1, 0.3, 0.45]][Math.round(u + 1)]);
      F.face([[-1.65, out * (w + 0.01), 2.02], [1.75, out * (w + 0.01), 2.02], [1.75, out * (w + 0.62), 2.34], [-1.65, out * (w + 0.62), 2.34]], [0.13, 0.135, 0.14], PLAIN, [0, -out * 0.45, -0.89]); F.face([[-1.65, out * (w + 0.01), 2.04], [1.75, out * (w + 0.01), 2.04], [1.75, out * (w + 0.62), 2.36], [-1.65, out * (w + 0.62), 2.36]], [0.16, 0.165, 0.17], PLAIN, [0, out * 0.45, 0.89]); for (const u of [-1.6, 1.7]) S.bar([u, out * (w + 0.6), 2.33], [u, out * w, 1.5], 0.025, STEEL, METAL, 4); // the shutter, propped open upward
      for (const v of [-w + 0.05, w - 0.05]) rails(F, -a + 0.05, a - 0.05, v, H); for (const u of [-a + 0.05, a - 0.05]) for (const t of [0.55, 1.05]) F.bar([u, -w + 0.05, H + t], [u, w - 0.05, H + t], 0.042, [0.2, 0.2, 0.21], METAL, 4);
      for (let k = 0; k < 4; k++) F.block(-4.6 + k * 2.35, -2.4 + k * 2.35, out * (w - 0.02), out * w, H + 0.12, H + 0.98, [0.82, 0.82, 0.8]); // white panels behind the railing
      F.block(-a, a, -w, w, H - 0.02, H + 0.02, [0.72, 0.72, 0.7]);
      // the stairs up to it at its west end, outside the gate
      for (let k = 0; k < 13; k++) F.block(-a - 0.25 - k * 0.27, -a - 0.0 - k * 0.27, -out * 0.1, -out * (w - 0.1), -0.22 - k * 0.2 + 0.18, -0.22 - k * 0.2 + 0.21, STEEL, METAL); for (const v of [-out * 0.1, -out * (w - 0.1)]) { F.bar([-a, v, -0.02], [-a - 3.5, v, -2.55], 0.1, STEEL, METAL, 4); F.bar([-a, v, 1.0], [-a - 3.5, v, -1.55], 0.04, STEEL, METAL, 4); F.bar([-a - 3.5, v, -2.55], [-a - 3.5, v, -1.55], 0.04, STEEL, METAL, 4); }
      person(...F.P(-0.4, 0, 0).filter((_, i) => i !== 1), 0, 0, false); X.people.at(-1).y = b.y + 0.2 * M; X.people.at(-1).yaw = b.turn - out * Math.PI / 2;
    } else if (!b.level && ['mural-red', 'plain', 'tags', 'mural-teal'].includes(b.kind) && b.feet === 40) { rails(F, -a + 0.06, a - 0.06, out * (w - 0.06), H, 1.75); if (b.kind !== 'plain') rails(F, -a + 0.06, a - 0.06, -out * (w - 0.06), H, 1.75); F.block(-a, a, -w + 0.1, w - 0.1, H, H + 0.03, [0.34, 0.28, 0.21]); }
  }
  barriers(X, main, pairs(core.rail[0]), { art, ads: { 6: 'ad1', 7: 'ad2', 18: 'ad3', 21: 'ad1' } }); barriers(X, main, pairs(core.rail[1]), { art, ads: { 0: 'ad4', 1: 'ad1', 2: 'ad3' } }); barriers(X, main, pairs(core.rail[2]).reverse(), { art, ads: { 0: 'ad2', 1: 'ad4' } });
  for (const l of core.pad) barriers(X, main, pairs(l));

  // --- the flatbed trailer: a car hits its legs and wheels, not its deck
  { const [x, z, turn] = core.trailer, y = Math.min(ground(x, z), ground(x + Math.cos(turn) * 34, z - Math.sin(turn) * 34), ground(x - Math.cos(turn) * 50, z + Math.sin(turn) * 50)) - 0.1, { F, top } = flatbed(main, near, x, z, y, turn), hit = (u, hu, hv) => { const p = F.P(u, 0, 0); rec.b.push([p[0], p[2], hu * M, hv * M, turn]); };
    hit(DECK.legs, 0.16, 0.93); hit(-4.98, 1.16, 1.27);
    for (const [u, v, yaw] of [[1.6, -0.5, 1.2], [2.9, 0.4, -0.6], [-2.2, 0.1, 2.4]]) { const p = F.P(u, v, 0); person(p[0], p[2], 0, turn + yaw, false); X.people.at(-1).y = y + top(u) * M; } }

  // --- the bleachers outside, with who watches
  const stand = (x, z, yaw, y) => { person(x, z, 0, yaw, false); X.people.at(-1).y = y; };
  core.bleachers.forEach(([ax, az, bx, bz], i) => {
    const mid = [(ax + bx) / 2, (az + bz) / 2], y = ground(...mid) - 0.2, face = -Math.atan2(bz - az, bx - ax) + Math.PI / 2 * -1; // looks at the yard
    const { F, w, end } = bleachers(main, near, [bx, bz], [ax, az], y, 12.6, { sit: (p, h) => { if (rnd() < [0.13, 0.22, 0.2, 0.1][i] * (h < 3.4 ? 1.35 : 0.8)) { person(p[0], p[2], 0, face + (rnd() - 0.5) * 0.4, true); X.people.at(-1).y = p[1]; } },
      banners: (G, half, v, h) => { const m = Math.max(1, Math.floor(half * 2 / 3)); for (let k = 0; k < m; k++) { const u0 = -half + 0.15 + k * (2 * half - 0.3) / m, u1 = u0 + (2 * half - 0.3) / m - 0.08, name = `ban${(k + i) % 4 + 1}`, n = G.N(0, -1, 0), c = [[u0, h + 0.15], [u1, h + 0.15], [u1, h + 0.95], [u0, h + 0.95]]; for (const e of [0, 1, 2, 0, 2, 3]) art.push(...G.P(c[e][0], v - 0.06, c[e][1]), ...n, 1, 1, 1, ...spot(name, e === 1 || e === 2 ? 0 : 1, e > 1 ? 1 : 0), 5); } } });
    const p = F.P(0, end / 2, 0); rec.b.push([p[0], p[2], w * M, end / 2 * M, F.turn]);
  });

  // --- palms, the last in a round tub of concrete on the way out
  const middle = L(23, -14);
  core.palms.forEach(([x, z], i) => { const last = i === core.palms.length - 1, y = ground(x, z); palm(X, main, x, z, y - 0.5, (i % 3 ? 13.5 : 16.5) + hash(x, z, 9) * 3.4, rnd, Math.hypot(x - middle[0], z - middle[1]) > 30 * M); if (last) { main.lathe([[1.15 * M, 0], [1.15 * M, 4.6], [0.98 * M, 4.6], [0.98 * M, 3.8], [0, 3.8]], 20, [0.6, 0.58, 0.53], CONCRETE, x, y - 0.2, z); rec.c.push([x, z, 1.15 * M]); } });
  // --- broad trees in the beds, shrubs between
  if (X.groves) { const kinds = [...X.grove.kinds].sort((a, b) => b[3] - a[3]); for (const [x, z, tall] of core.trees) { const fit = kinds.filter(k => k[3] >= tall * 0.8), g = 0.86 + 0.24 * hash(x, z, 2), [kind] = fit[Math.floor(hash(x, z, 11) * Math.min(2, fit.length))] || kinds[0]; X.trees.push({ x, y: ground(x, z) - 1, z, kind, tall: tall * M, turn: hash(x, z, 4) * 6.283, tint: [1.15 * g, 1.2 * g, 1.05 * g, 0] }); } for (const [x, z, tall] of core.shrubs) X.trees.push({ x, y: ground(x, z) - 1, z, kind: kinds.at(-1)[0], tall: tall * M, turn: hash(x, z, 4) * 6.283, tint: [1.1, 1.15, 1, 0] }); }
  for (const [x, z] of [...core.trees, ...core.shrubs]) X.trunks.push([x, z, 2.2]);

  drawOffice(X, ground, pairs(core.office)); drawLamps(X, near, L, ground); flush(); X.chunks.add(near.a, null, () => SMALL); near.a.length = 0;

  // --- what a car can knock over or break
  X.byHand = true;
  for (const [x, z, turn, kind] of core.motorhomes) { // on the films they look south, doors to the yard
    const b = capBeg(X); motorhome(main, x, z, turn + Math.PI, kind); capEnd(X, b, x, z, 'motorhome', turn); }
  loose(X, L, core, rnd); X.byHand = false;
  if (main.a.length) { X.onGround(main.a); flush(); }

  crowd(X, L, boxes, rnd); parked(X, L, rnd);
}

/** The ticket office across the road: white block walls, a roof of pale blue sheet, a canopy, windows for tickets. */
function drawOffice(X, ground, p) {
  const { main, rec } = X, [a, b, , d] = p, mid = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], turn = -Math.atan2(d[1] - a[1], d[0] - a[0]), l = Math.hypot(d[0] - a[0], d[1] - a[1]) / M / 2, w = Math.hypot(b[0] - a[0], b[1] - a[1]) / M / 2, y = Math.min(...p.map(q => ground(...q))) - 0.5, F = frame(main, ...mid, y, turn), H = 4.3, wall = [0.76, 0.74, 0.68], roof = [0.46, 0.58, 0.64];
  F.block(-l, l, -w, w * 0.45, 0, H, wall, WALL); for (const [v0, v1, h0, h1, n] of [[-w - 0.5, -w * 0.28, H, H + 1.5, -1], [-w * 0.28, w * 0.45 + 0.5, H + 1.5, H, 1]]) F.face([[-l - 0.5, v0, h0], [l + 0.5, v0, h0], [l + 0.5, v1, h1], [-l - 0.5, v1, h1]], roof, 17, [0, n * 0.25, 0.97]); for (const s of [-1, 1]) F.face([[s * l, -w, H], [s * l, w * 0.45, H], [s * l, -w * 0.28, H + 1.45], [s * l, -w * 0.28, H + 1.45]], wall, WALL, [s, 0, 0]);
  F.block(-l + 1, l - 1, w * 0.45, w, 3.0, 3.18, [0.8, 0.8, 0.78]); for (let u = -l + 1.4; u < l - 1; u += 4.2) { F.block(u - 0.09, u + 0.09, w - 0.35, w - 0.17, 0, 3, [0.7, 0.7, 0.68]); F.block(u + 1, u + 2.8, w * 0.45, w * 0.45 + 0.04, 1.1, 2.2, [0.12, 0.15, 0.17], METAL); F.block(u + 0.9, u + 2.9, w * 0.45, w * 0.45 + 0.3, 1.0, 1.08, [0.6, 0.6, 0.58]); }
  rec.b.push([...F.P(0, -w * 0.275, 0).filter((_, i) => i !== 1), l * M, w * 0.725 * M, turn]);
}

/** Tall lamps of the lots and the plaza, a portable light tower. */
function drawLamps(X, near, L, ground) {
  const { main } = X, lamp = (e, n, tall, heads) => { const [x, z] = L(e, n), y = ground(x, z), F = frame(main, x, z, y, 0.4); X.lamps.push([x, z]); main.lathe([[0.32 * M, 0], [0.32 * M, 0.75 * M], [0.13 * M, 0.76 * M], [0.08 * M, tall * M], [0, tall * M]], 8, tint(STEEL, 1.1), METAL, x, y - 0.4, z); for (let k = 0; k < heads; k++) { const a = k / heads * 6.283, G = frame(main, x, z, y, 0.4 + a); G.bar([0, 0, tall - 0.2], [0.75, 0, tall + 0.05], 0.06, STEEL, METAL, 4); G.block(0.6, 1.25, -0.2, 0.2, tall, tall + 0.18, [0.3, 0.3, 0.31], METAL); G.block(0.68, 1.18, -0.14, 0.14, tall - 0.02, tall, [0.95, 0.92, 0.82], LAMP); } void F; X.rec.c.push([x, z, 0.34 * M]); };
  for (const [e, n, h, k] of [[72, 45, 12, 4], [118, 26, 12, 4], [92, -28, 12, 4], [62, -84, 12, 4], [150, 60, 12, 4], [44, 21, 7, 2], [63.5, -20, 7, 2], [10.6, -57, 7, 2]]) lamp(e, n, h, k);
  void near;
}

/** Everything loose: cable drums, ramps, tires, drums, fences, cones, chairs. Places after the films; built flat for capEnd(). */
function loose(X, L, core, rnd) {
  const { main } = X, on = (f, e, n, ...r) => f(X, ...L(e, n), ...r);
  on(spool, 15.9, -30.2, 0.76, 0.98, SPOOL, rnd); on(spool, 27.8, -3.2, 0.76, 0.98, SPOOL, rnd); on(spool, 38.3, 3.4, 0.76, 0.98, SPOOL, rnd); on(spool, 24.4, 9.2, 0.55, 0.62, LIME, rnd); on(spool, 42.2, 1.3, 0.6, 0.7, [0.5, 0.36, 0.22], rnd);
  ramp(X, ...L(13.7, -31.2), 0.44, 2.44, 0.98); ramp(X, ...L(40.1, 5.4), -2.4, 2.44, 0.98, true);
  // stacks along the containers, single ones beside them
  for (const [e, n, k] of [[13.9, 13.4, 4], [13.2, 7.4, 3], [12.9, 5.9, 4], [12.4, 1.2, 4], [12.2, -0.4, 3], [12.8, -5.1, 4], [13.1, -6.4, 2], [10.5, -13.5, 3], [9.0, -17.6, 4], [8.6, -19.1, 5], [6.4, -23.2, 3], [3.6, -35.0, 5], [5.0, -36.2, 4], [31.0, 9.2, 3], [44.0, 4.8, 3], [43.2, 3.2, 1], [15.0, 12.0, 1], [7.5, -21.3, 1], [4.9, -31.8, 1], [7.0, -37.3, 1], [28.2, -40.8, 3], [27.2, -43.4, 2]]) on(tyres, e, n, k, rnd);
  // the tractor tire, striped white
  { const [x, z] = L(13.0, -3.2), b = capBeg(X), r = 0.78 * M, h = 0.52 * M; main.lathe([[r * 0.5, h * 0.3], [r * 0.56, 0.2], [r * 0.93, 0], [r, h * 0.16], [r, h * 0.84], [r * 0.93, h], [r * 0.56, h - 0.2], [r * 0.5, h * 0.7]], 20, [0.05, 0.05, 0.055], PLAIN, x, 0, z); for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283, F = frame(main, x + Math.cos(a) * r, z + Math.sin(a) * r, h / 2, -a); for (const s of [-1, 1]) F.block(-0.02, 0.045, s * 0.02 + (k % 2) * 0.05, s * 0.09 + (k % 2) * 0.05, s > 0 ? 0 : -0.24, s > 0 ? 0.24 : 0, k % 2 ? [0.8, 0.8, 0.78] : [0.05, 0.05, 0.055]); } capEnd(X, b, x, z, 'tyres', 0); }
  for (const [e, n, c, o] of [[14.4, 10.9, BLUE], [13.7, 9.9, BLUE], [10.4, -15.3, BLUE], [6.0, -34.0, BLUE], [16.2, 14.0, [0.1, 0.1, 0.11], 1], [33.6, 8.4, [0.1, 0.1, 0.11], 1], [28.6, -38.6, [0.1, 0.1, 0.11], 1], [47.6, 3.2, [0.12, 0.2, 0.14], 1], [36.4, -36.6, [0.12, 0.2, 0.14], 1], [9.7, -45.9, BLUE]]) on(drum, e, n, c, o);
  // the south gate: black cloth on a chain-link fence, panels of crowd fence on both sides, two of them swung open
  const row = (a, b, step = 2.4) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(l / step), turn = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < m; k++) on(crowdFence, a[0] + (b[0] - a[0]) * (k + 0.5) / m, a[1] + (b[1] - a[1]) * (k + 0.5) / m, turn + (rnd() - 0.5) * 0.06); };
  row([8.6, -60.4], [13.4, -62.2]); row([19.8, -60.4], [15.0, -58.2]); row([47.4, 5.2], [40.6, -13.2]); row([39.4, -16.2], [29.6, -43]); row([32.4, 12.2], [45, 8.2]);
  const cloth = (a, b, col = [0.05, 0.05, 0.055]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(l / 3), turn = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < m; k++) { const f = (k + 0.5) / m, [x, z] = L(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), q = capBeg(X), F = frame(main, x, z, 0, turn), w = l / m / 2; for (const s of [-1, 1]) F.bar([s * (w - 0.03), 0, 0], [s * (w - 0.03), 0, 1.86], 0.05, STEEL, METAL, 5); F.bar([-w, 0, 1.83], [w, 0, 1.83], 0.04, STEEL, METAL, 4); for (let i = 0; i < 4; i++) { const u = -w + i * w / 2, sag = i % 2 ? 0.035 : 0; F.face([[u, sag, 0.08], [u + w / 2, 0.035 - sag, 0.08], [u + w / 2, 0.035 - sag, 1.78], [u, sag, 1.78]], tint(col, 0.9 + rnd() * 0.3), PLAIN, [i % 2 ? 0.1 : -0.1, 0.99, 0]); } capEnd(X, q, x, z, 'fence', turn); } };
  cloth([-4, -60.6], [7.4, -64.8]); cloth([22.6, -70.4], [29.4, -72.6]); cloth([34.2, 34.4], [62, 22.4]); cloth([53.6, -53], [62, -34]);
  // cones, chairs, coolers, a tool chest, pallets
  const small = (e, n, f, kind = 'small', turn = 0) => { const [x, z] = L(e, n), b = capBeg(X); f(frame(main, x, z, 0, turn), x, z); capEnd(X, b, x, z, kind, turn); };
  const chair = col => F => { F.block(-0.24, 0.24, -0.24, 0.24, 0.4, 0.43, col); F.face([[-0.24, 0.24, 0.45], [0.24, 0.24, 0.45], [0.24, 0.34, 0.92], [-0.24, 0.34, 0.92]], col, PLAIN, [0, -0.98, 0.2]); for (const s of [-1, 1]) { F.bar([s * 0.25, -0.25, 0], [s * 0.25, 0.3, 0.62], 0.025, STEEL, METAL, 4); F.bar([s * 0.25, 0.28, 0], [s * 0.25, -0.24, 0.62], 0.025, STEEL, METAL, 4); F.bar([s * 0.25, -0.24, 0.62], [s * 0.25, 0.3, 0.62], 0.03, BLACK, PLAIN, 4); } };
  for (const [e, n, t, c] of [[33.6, 9.0, 0.3, [0.55, 0.08, 0.07]], [34.8, 8.6, 0.1, BLACK], [38.2, -9.2, 1.9, BLACK], [29.8, -36.2, 1.4, [0.08, 0.2, 0.4]], [30.6, -37.4, 1.1, BLACK], [16.2, 12.6, 3.4, BLACK]]) small(e, n, chair(c), 'small', t);
  for (const [e, n, t, c] of [[34.2, 9.6, 0.2, [0.8, 0.15, 0.1]], [29.6, -37.6, 1.2, [0.1, 0.3, 0.6]], [15.4, 13.2, 0.4, [0.8, 0.8, 0.78]]]) small(e, n, F => { F.block(-0.3, 0.3, -0.19, 0.19, 0, 0.34, c); F.block(-0.31, 0.31, -0.2, 0.2, 0.34, 0.42, [0.84, 0.84, 0.82]); }, 'small', t);
  small(14.6, 3.2, F => { F.block(-0.35, 0.35, -0.24, 0.24, 0.12, 0.98, [0.62, 0.05, 0.05], METAL); for (let k = 0; k < 6; k++) { F.block(-0.33, 0.33, 0.24, 0.25, 0.16 + k * 0.135, 0.27 + k * 0.135, [0.54, 0.045, 0.045], METAL); F.bar([-0.28, 0.265, 0.25 + k * 0.135], [0.28, 0.265, 0.25 + k * 0.135], 0.02, [0.7, 0.7, 0.7], METAL, 4); } for (const u of [-0.28, 0.28]) for (const v of [-0.18, 0.18]) F.bar([u, v, 0], [u, v, 0.12], 0.06, BLACK, PLAIN, 5); }, 'small', 1.45);
  for (const [e, n, t, c] of [[14.4, 0.6, 1.5, 4], [5.7, -26.3, 1.2, 3], [18.6, 13.4, -0.4, 2]]) small(e, n, F => { for (let k = 0; k < c; k++) { const h = k * 0.145, o = (hash(e, k, 3) - 0.5) * 0.12; for (let i = 0; i < 7; i++) F.block(-0.61, 0.61, -0.5 + i * 0.155 + o, -0.4 + i * 0.155 + o, h + 0.12, h + 0.14, tint([0.52, 0.4, 0.26], 0.75 + hash(i, k, 5) * 0.4)); for (const u of [-0.55, 0, 0.55]) F.block(u - 0.045, u + 0.045, -0.5 + o, 0.53 + o, h, h + 0.12, [0.42, 0.32, 0.2]); } }, 'crate', t);
  const cone = (_, x, z) => { main.box(x, 0.2, z, 3.7, 0.4, 3.7, [0.9, 0.3, 0.05], PLAIN); main.lathe([[1.35, 0.4], [1.05, 2.8]], 10, [0.92, 0.32, 0.05], PLAIN, x, 0, z); main.lathe([[1.05, 2.8], [0.82, 4.4]], 10, WHITE, PLAIN, x, 0, z); main.lathe([[0.82, 4.4], [0.3, 7.2], [0, 7.2]], 10, [0.92, 0.32, 0.05], PLAIN, x, 0, z); };
  for (const [e, n] of [[13.4, 16.8], [18.2, 17.2], [13.2, 20.4], [18.8, 21], [15.2, -52.4], [20.2, -53.6], [112, -40], [108, -50], [124, -30], [131, -33], [120, -62], [113, -76], [74, 26], [78, 24.4]]) small(e, n, cone, 'small');
  // a light tower on its trailer, the forklift, a basketball hoop
  small(29.6, -42.2, F => { F.block(-0.9, 0.9, -0.5, 0.5, 0.4, 1.35, [0.78, 0.76, 0.7]); F.block(-0.7, 0.2, 0.5, 0.51, 0.6, 1.2, [0.2, 0.2, 0.2]); for (const s of [-1, 1]) F.wheel(0, s * 0.62, 0.33, 0.33, 0.18, s, [0.7, 0.7, 0.7], 12); F.bar([0.9, 0, 0.5], [1.9, 0, 0.45], 0.08, BLACK, PLAIN, 4); F.bar([-0.5, 0, 1.3], [-0.5, 0, 6.6], 0.12, STEEL, METAL, 6); F.bar([-0.5, 0, 6.4], [-0.5, 0, 6.42], 0.4, STEEL, METAL, 6); for (const [u, h] of [[-1.05, 6.35], [0.05, 6.35], [-1.05, 6.8], [0.05, 6.8]]) { F.block(u - 0.3, u + 0.3, -0.08, 0.08, h - 0.16, h + 0.16, [0.25, 0.25, 0.26]); F.block(u - 0.27, u + 0.27, -0.1, -0.08, h - 0.13, h + 0.13, [0.95, 0.93, 0.86], LAMP); } }, 'light', 1.2);
  { const [x, z] = L(16.2, 24.6), b = capBeg(X); forklift(main, x, z, -1.3); capEnd(X, b, x, z, 'car', -1.3); }
  small(13.4, -7.8, F => { F.block(-0.5, 0.5, -0.4, 0.4, 0, 0.28, [0.08, 0.08, 0.09]); F.bar([0, 0, 0.2], [0, 0, 3.3], 0.09, BLACK, METAL, 6); F.block(0.32, 0.36, -0.55, 0.55, 2.9, 3.65, [0.8, 0.8, 0.8]); F.block(0.36, 0.37, -0.22, 0.22, 3.02, 3.32, [0.7, 0.1, 0.08], FLAT); F.bar([0, 0, 3.2], [0.33, 0, 3.2], 0.06, BLACK, METAL, 4); for (let k = 0; k < 10; k++) { const a = k * 0.628, b = a + 0.628, Q = t => [0.62 + Math.cos(t) * 0.23, Math.sin(t) * 0.23, 3.05]; F.bar(Q(a), Q(b), 0.022, [0.85, 0.25, 0.05], METAL, 4); const q = Q(a); F.bar(q, [0.62 + (q[0] - 0.62) * 0.55, q[1] * 0.55, 2.66], 0.01, WHITE, PLAIN, 3); } }, 'light', 0);
}

function crowd(X, L, boxes, rnd) {
  const { person } = X, taken = [], put = (e, n, le, ln) => { const [x, z] = L(e, n), [u, v] = L(le, ln); if (taken.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 30)) return; taken.push([x, z]); person(x, z, 0, -Math.atan2(v - z, u - x) + (rnd() - 0.5) * 0.6, false); };
  const line = (a, b, count, off, to) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 0; k < count; k++) { const u = rnd() * l, v = off + rnd() * 1.6; put(a[0] + d[0] * u - d[1] * v, a[1] + d[1] * u + d[0] * v, ...to); } };
  line([32.6, 13], [45.6, 9], 16, 0.5, [27, -4]); line([31, -44], [41, -17], 26, -2.6, [21, -20]); line([42, -14], [48.6, 4.4], 16, -2.4, [27, -4]); line([10, -61.4], [20, -61.4], 7, -2.4, [18, -40]);
  for (const b of boxes) if (['mural-red', 'plain', 'tags', 'mural-teal'].includes(b.kind) && b.feet === 40 || b.kind === 'bridge') for (let k = 0; k < (b.kind === 'plain' ? 2 : 4); k++) { const p = b.F.P(-5 + k * 2.4 + rnd() * 1.6, (rnd() - 0.3) * 0.6, 0), m = L(21, -14); person(p[0], p[2], 0, -Math.atan2(m[1] - p[2], m[0] - p[0]) + (rnd() - 0.5) * 0.5, false); X.people.at(-1).y = b.y + 2.62 * M; }
  for (const [e, n, le, ln] of [[34.4, 10.2, 27, -4], [33, 9.6, 27, -4], [38.8, -10.2, 27, -4], [16.4, 13.4, 24, 0], [13.4, 2.4, 24, 0], [31.4, -38.2, 16, -30]]) put(e, n, le, ln);
}

/** Cars that wait outside: [car, east, north, direction on the map in degrees, colour]. */
function parked(X, L, rnd) {
  const { T, rec } = X, W = [0.86, 0.86, 0.84], K = [0.05, 0.05, 0.055], R = [0.6, 0.07, 0.07], G = [0.4, 0.41, 0.42], B = [0.07, 0.15, 0.36];
  for (const [id, e, n, deg, colour] of [['bmw_525i_e34_1990', 23, 36.6, 160, K], ['nissan_silvia_s13_1992', 38.4, 32.6, 157, R], ['ford_f100_1970', 45, 29.8, 157, [0.2, 0.32, 0.34]], ['chevrolet_s10_1990', 61, 25.6, 68, K], ['nissan_silvia_s13_1992', 57.6, 27.6, 66, W], ['toyota_ae86_trueno', 53.6, 29.4, 246, W], ['chevrolet_impala_2009', 12, 53.4, 175, K], ['honda_accord_2007', 13, 45, 120, G], ['ford_crown_victoria_2005', -12, 3, 182, K], ['honda_crv_1999', -28, -25, 65, G], ['toyota_corolla_2014', -30, -44, 65, B], ['ford_explorer_2020', -27, -37, 245, W], ['mustang', 74, -13, 68, B], ['bmw_525i_e34_1990', 72.6, -30.6, 80, W], ['ford_f100_1970', 88, -34, 60, R], ['toyota_ae86_trueno_coupe_beams', 94, -45, 64, W], ['nissan_silvia_s13_1992', 82, -52, 63, [0.75, 0.55, 0.06]]]) {
    const [x, z] = L(e, n), a = -deg * Math.PI / 180; X.parked.push({ id, x, y: z, z: elevAt(T, x, z), a, steer: (rnd() - 0.5) * 0.5, colour }); rec.b.push([x, z, 22, 9.5, -a]);
  }
}
