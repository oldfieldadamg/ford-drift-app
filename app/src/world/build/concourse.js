// M1 Concourse in Pontiac: what stands and lies around the lap, from T.circuit.site (tools/circuits/m1_site.py) and photos. garages.js has the garages, event-center.js the Event Center and the fuel station.
// What follows photos, what the map, and what is our own choice: docs/m1-concourse.md. Called by circuit.js, which draws land, road, lanes, walls, trees and the houses around it. Lengths and places here are meters, x east and z south of the middle of the map.
import { inPolygon, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { animTag, capBeg, capEnd, parkCar } from './capture.js';
import { SMALL } from './chunks.js';
import { drawEventCenter, drawStation } from './event-center.js';
import { BLOCK, DARK, FRAME, GLASS, LIGHT, M, METAL, PANE, PLAIN, RIBBED, ROOF, drawGarage, frame, framed } from './garages.js';
import { MeshB } from './mesh.js';
import { hash, patches } from './woods.js';

const ASPHALT = 12, PAINT = 8, WHITE = [0.86, 0.86, 0.84], RED = [0.72, 0.09, 0.1];
const SWAPPED = ['Bristol', 'Laguna Seca', 'Road America', 'Talladega', 'Spa', 'Catalunya']; // dark below, light above

/** Dark patches in the asphalt of the Arena, where cars drift and burn: [x, z, radius of the ring, width of it, how dark], as the scan of 2017 and the photo at sunset show them. */
const RINGS = [[-95, -157, 11, 7, 1], [-101, -107, 9, 5, 0.9], [-66, -106, 9, 6, 0.95], [-96, -130, 34, 9, 0.45], [-130, -128, 12, 8, 0.35]];
/** What is paved around M1 has more than one color: X.pave(x, z), asked by circuit.js for each corner of the ground. */
export function openConcourse(X) {
  const { site } = X.T.circuit, arena = pairs(site.arena), [ox, oz] = site.o, L = (x, z) => [ox + x * M, oz + z * M];
  X.site = { ...site, L, back: (x, z) => [(x - ox) / M, (z - oz) / M], arena }; X.boards = []; X.near = new MeshB();
  const plain = X.E.asphalt, old = [0.27, 0.27, 0.275];
  const [fx, fz] = L(70, -186), fresh = [0.31, 0.29, 0.275]; // the yard of the fuel station is newer and darker
  X.pave = (x, z) => {
    if (!inPolygon(arena, x, z)) { const near = clamp((Math.hypot(x - fx, z - fz) - 300) / 60, 0, 1); return near === 1 ? plain : plain.map((v, i) => fresh[i] + (v - fresh[i]) * near); }
    const [e, s] = X.site.back(x, z), dark = Math.max(...RINGS.map(([cx, cz, r, w, k]) => k * clamp(1.25 - Math.abs(Math.hypot(e - cx, s - cz) - r) / w * 1.25, 0, 1))), worn = 0.92 + 0.2 * patches(x / 190, z / 190, 31);
    return old.map(v => v * worn * (1 - 0.55 * dark));
  };
}

/** A line painted or rubbed onto the ground: points in units, width in units. */
function strip(X, line, wide, y, c, m = PAINT, from = 0) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue;
    const q = [-(b[1] - a[1]) / l * wide / 2, (b[0] - a[0]) / l * wide / 2]; X.main.quad([a[0] - q[0], y, a[1] - q[1]], [b[0] - q[0], y, b[1] - q[1]], [b[0] + q[0], y, b[1] + q[1]], [a[0] + q[0], y, a[1] + q[1]], typeof c === 'function' ? c(from + i) : c, m, [0, 1, 0]);
  }
}
/** The middle of the drag strip at a height z of the map, in units: the lap's own, and north of turn 1, where the lap bends away, straight on. */
function middleOf(X) {
  const { T, site: { L } } = X, on = z => T.pts[roadQuery(null, T, ...L(-341 - (z + 420) * 0.02, z), 200).mi], a = on(-428), b = on(-330), k = (a[0] - b[0]) / (a[1] - b[1]);
  return z => { const y = L(0, z)[1]; return z < -400 ? [b[0] + (y - b[1]) * k, y] : on(z); };
}
/** Both edges of the lap: a white and a red line side by side, all the way around; and a second set of rubber where everybody brakes and turns. */
function edges(X) {
  const { T, at, hw, n, main } = X, band = (o0, o1, c, on = () => true) => { for (let i = 0; i < n; i++) if (on(i)) { const P = (k, o) => { const p = at(k, 0, o); return [p[0], 0.62, p[1]]; }; main.quad(P(i, o0), P(i + 1, o0), P(i + 1, o1), P(i, o1), c, PAINT, [0, 1, 0]); } };
  const mid = middleOf(X), free = s => i => { const p = at(i, 0, s * hw), [, z] = X.site.back(...p); return z > -440 || z < -500 || Math.abs(p[0] - mid(z)[0]) > hw - 6; }; // no line across the strip
  for (const s of [-1, 1]) for (const [a, b, c] of [[hw - 1.4, hw - 0.1, WHITE], [hw - 3.8, hw - 1.4, RED], [hw - 5, hw - 3.8, WHITE]]) band(Math.min(s * a, s * b), Math.max(s * a, s * b), c, free(s));
  const rnd = mulberry(1511); // single tyre marks along the bends
  for (let k = 0; k < 90; k++) {
    const i = Math.floor(rnd() * n), bend = Math.abs(T.kap[i]); if (bend < 1 / 900) continue;
    const o = (rnd() - 0.5) * hw * 1.3, drift = (rnd() - 0.5) * 1.6, m = 3 + Math.floor(rnd() * 7), g = 0.2 + rnd() * 0.1; for (const t of [0, 16]) strip(X, Array.from({ length: m }, (_, j) => at(i + j, 0, clamp(o + t + drift * j, -hw + 8, hw - 8))), 1.7, 0.48, [g, g, g], ASPHALT);
  }
}
/** The drag strip: rubber of two lanes from the start in the north, the start lines and the stripe between the lanes. */
function dragStrip(X) {
  const { site: { L }, main } = X, mid = middleOf(X), line = (z0, z1, o) => { const out = []; for (let z = z0; z <= z1; z += 6) { const p = mid(z); out.push([p[0] + o * M, L(0, z)[1]]); } return out; };
  for (const lane of [-2.1, 2.1]) for (const t of [-0.75, 0.75]) { const l = line(-482, -210, lane + t); strip(X, l, 5.2, 0.5, i => { const k = clamp(1 - (i - 4) / 42, 0, 1), v = 0.4 - 0.23 * k; return [v, v, v * 1.01]; }, ASPHALT); }
  strip(X, line(-470, -270, 0), 1.2, 0.6, WHITE);
  for (const z of [-471, -470, -269]) { const p = mid(z), y = L(0, z)[1]; main.quad([p[0] - 43, 0.63, y - 1.4], [p[0] + 43, 0.63, y - 1.4], [p[0] + 43, 0.63, y + 1.4], [p[0] - 43, 0.63, y + 1.4], WHITE, PAINT, [0, 1, 0]); }
}
/** The Arena: marks of drifting cars, concrete barriers at its rim, yellow cones. */
function arena(X) {
  const { main, rec, site: { L, arena: rim } } = X, rnd = mulberry(2024), inside = p => inPolygon(rim, ...p);
  for (let k = 0; k < 150; k++) {
    const [cx, cz, r] = RINGS[Math.floor(rnd() ** 1.3 * RINGS.length)], R = r * (0.75 + rnd() * 0.6), a0 = rnd() * 6.283, long = 0.8 + rnd() * 3.4, x = cx + (rnd() - 0.5) * r * 0.7, z = cz + (rnd() - 0.5) * r * 0.7, g = 0.1 + rnd() * 0.11, grow = (rnd() - 0.5) * 2.4;
    for (const t of [0, 1.55]) { const l = []; for (let i = 0; i <= 26; i++) { const a = a0 + long * i / 26, q = R + t + grow * i / 26, p = L(x + Math.cos(a) * q, z + Math.sin(a) * q); if (!inside(p)) break; l.push(p); } strip(X, l, 1.1 + rnd() * 1.1, 0.3 + k * 0.0012, [g, g, g * 1.03], ASPHALT); }
  }
  const barrier = (x, z, turn) => { // 3 m of concrete, as beside a highway
    const [px, pz] = L(x, z), u = [Math.cos(turn), Math.sin(turn)], v = [-u[1], u[0]], P = (a, b, y) => [px + (u[0] * a + v[0] * b) * M, y, pz + (u[1] * a + v[1] * b) * M], c = [0.6, 0.575, 0.52].map(q => q * (0.88 + 0.2 * rnd())), prof = [[0.3, 0], [0.3, 0.75], [0.12, 3.4], [0.08, 8.2]];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const [b0, y0] = prof[i], [b1, y1] = prof[i + 1], n = [v[0] * s, (b0 - b1) * 3, v[1] * s], q = [P(-1.48, s * b0, y0), P(1.48, s * b0, y0), P(1.48, s * b1, y1), P(-1.48, s * b1, y1)]; main.quad(...(s > 0 ? [q[1], q[0], q[3], q[2]].reverse() : q.reverse()), c, BLOCK, n); }
    main.quad(P(-1.48, 0.08, 8.2), P(1.48, 0.08, 8.2), P(1.48, -0.08, 8.2), P(-1.48, -0.08, 8.2), c, BLOCK, [0, 1, 0]);
    for (const s of [-1, 1]) { const e = b => [P(s * 1.48, b[0], b[1]), P(s * 1.48, -b[0], b[1])]; for (let i = 0; i < 3; i++) { const [a, b] = e(prof[i]), [d, f] = e(prof[i + 1]), q = [a, b, f, d]; main.quad(...(s > 0 ? q : q.reverse()), c.map(w => w * 0.8), BLOCK, [u[0] * s, 0, u[1] * s]); } }
    rec.concrete.push(rec.b.length); rec.b.push([px, pz, 1.5 * M, 0.3 * M, -turn]);
  };
  const row = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(l / 3.05), t = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; barrier(x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, t + (rnd() - 0.5) * 0.02); } };
  X.rims.forEach(r => row(...r));
  for (const [x, z] of X.cones_) { const p = L(x, z), s = capBeg(X); main.box(p[0], 0.25, p[1], 4.4, 0.5, 4.4, [0.85, 0.66, 0.05], 0); main.lathe([[1.7, 0.5], [0.35, 9], [0, 9]], 8, [0.93, 0.74, 0.06], 0, p[0], 0, p[1]); X.byHand = true; capEnd(X, s, p[0], p[1], 'board'); X.byHand = false; }
}

/** The plaza in front of the Event Center: curved fields of tan, light and dark pavers. Each field ends in steps, as stones do. */
function plaza(X) {
  const { main, site: { L, back }, site } = X, rings = site.plaza.map(pairs), TAN = [0.68, 0.61, 0.42], PALE = [0.62, 0.62, 0.61], GREY = [0.35, 0.345, 0.34], C = 6; // a stone of 60 cm
  const u = [0.546, -0.838], v = [0.838, 0.546], o = [36, -49], field = (x, z) => {
    const [e, s] = back(x, z), a = (e - o[0]) * u[0] + (s - o[1]) * u[1], b = (e - o[0]) * v[0] + (s - o[1]) * v[1] - 12, disc = (p, q, r) => (a - p) ** 2 + (b - q) ** 2 < r * r;
    if (disc(-31, 27, 13)) return GREY; if (disc(-33, 24, 22)) return PALE; if (disc(-4, -4, 13) && b > a * 0.5 - 6) return GREY; if (disc(33, 27, 15)) return TAN; if (disc(38, 8, 17)) return disc(33, 21, 17) ? TAN : GREY;
    if (disc(2, 44, 33)) return b > 24 + 0.2 * a ? GREY : TAN; if (disc(22, -6, 21)) return PALE; return a < -20 && b < 4 ? PALE : TAN;
  };
  for (const p of rings) {
    const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.floor(Math.min(...xs) / C), x1 = Math.ceil(Math.max(...xs) / C);
    for (let j = Math.floor(Math.min(...zs) / C); j < Math.max(...zs) / C; j++) {
      let was = null, from = 0; const end = i => { if (was) main.quad([from * C, 0.55, j * C], [from * C, 0.55, (j + 1) * C], [i * C, 0.55, (j + 1) * C], [i * C, 0.55, j * C], was, ASPHALT, [0, 1, 0]); };
      for (let i = x0; i <= x1; i++) { const c = inPolygon(p, (i + 0.5) * C, (j + 0.5) * C) ? field((i + 0.5) * C, (j + 0.5) * C) : null; if (c !== was || i - from > 9) { end(i); was = c; from = i; } }
      end(x1);
    }
  }
  // young trees in square beds, black lamps, a string of bulbs between some of them
  const place = (a, b) => L(o[0] + u[0] * a + v[0] * (b + 12), o[1] + u[1] * a + v[1] * (b + 12)), posts = [];
  for (const [a, b] of [[-38, 6], [-40, 17], [-36, 30], [-24, 35], [-13, 37.5], [-3, 38.5], [7, 38], [18, 35.5], [30, 31], [41, 22]]) {
    const [x, z] = place(a, b); if (!rings.some(r => inPolygon(r, x, z)) || roadQuery(null, X.T, x, z, 300).d < 200) continue;
    main.box(x, 1, z, 15, 2, 15, [0.55, 0.54, 0.51], BLOCK); main.box(x, 2.2, z, 13.4, 0.6, 13.4, [0.16, 0.25, 0.09], 16); X.rec.b.push([x, z, 7.5, 7.5, 0]); X.beds.push([x, z]);
  }
  for (const [a, b] of [[-36, 12], [-30, 38], [-10, 40], [13, 39], [36, 30], [-27, 0.5], [-14, 0], [1, 0], [14, 3]]) { const [x, z] = place(a, b); if (!rings.some(r => inPolygon(r, x, z))) continue; posts.push([x, z]); lamp(X, x, z, 7.4, Math.atan2(v[1], v[0]) + (b < 5 ? 0 : Math.PI)); }
}
function lamp(X, x, z, high, turn) {
  const { main } = X, s = capBeg(X), h = high * M, c = [0.04, 0.04, 0.045]; main.lathe([[2, 0], [2, 3], [0.9, 3.4], [0.7, h], [0, h]], 6, c, METAL, x, 0, z); main.box(x + Math.cos(turn) * 6, h - 0.5, z + Math.sin(turn) * 6, 14, 1, 3, c, METAL, -turn); main.box(x + Math.cos(turn) * 9, h - 1.2, z + Math.sin(turn) * 9, 6, 0.5, 2.4, [0.95, 0.92, 0.8], 2, -turn); X.byHand = true; capEnd(X, s, x, z, 'light'); X.byHand = false;
}
/** White lines of a parking lot: rows of bays along [x0, z0] to [x1, z1], deep to the side given. */
function bays(X, x0, z0, x1, z1, deep) {
  const { site: { L } } = X, l = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(l / 2.75), u = [(x1 - x0) / l, (z1 - z0) / l], v = [-u[1], u[0]]; for (let i = 0; i <= n; i++) { const a = [x0 + u[0] * i * 2.75, z0 + u[1] * i * 2.75]; strip(X, [L(...a), L(a[0] + v[0] * deep, a[1] + v[1] * deep)], 1.1, 0.62, WHITE); }
}
const LOTS = [[34, -172, 58, -188, -5.2], [70, -116, 112, -142, 5.2], [70, -116, 112, -142, -5.2], [118, -56, 158, -84, 5], [116, -40, 150, -62, -5], [2, 80, 2, 116, -5], [14, 80, 14, 116, 5], [14, 80, 14, 116, -5], [28, 80, 28, 116, 5], [28, 80, 28, 116, -5]];
/** Who is parked where: [car, x, z, turn, color]. */
const GRAY = [0.36, 0.38, 0.4], BLACK = [0.05, 0.05, 0.06], SILVER = [0.62, 0.64, 0.66], CREAM = [0.88, 0.88, 0.86], BLUE = [0.08, 0.2, 0.55], CHERRY = [0.62, 0.05, 0.06], AMBER = [0.9, 0.45, 0.05], NAVY = [0.07, 0.1, 0.22];
function cars(X) {
  const { T, site: { L } } = X, rnd = mulberry(1511), put = (id, x, z, a, colour) => { const [px, pz] = L(x, z); if (roadQuery(null, T, px, pz, 200).d < 110) return; parkCar(X, { id, x: px, y: pz, z: elevAt(T, px, pz), a, steer: 0, colour }, 24, 10); };
  X.parked = [];
  // Corvettes and friends in rows on the plaza, as at the club meetings
  const o = [36, -49], u = [0.546, -0.838], v = [0.838, 0.546], face = Math.atan2(u[1], u[0]); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const a = -17 + k * 7, b = 21.5 + r * 5, c = [BLUE, CHERRY, CHERRY, CREAM, CHERRY, CREAM, BLACK][(k + r * 2) % 7]; put((k + r) % 4 === 3 ? 'ford_mustang_mach1_2021' : 'chevrolet_corvette_c8', o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, face, c); }
  // in front of the garages, noses to the doors
  for (const [id, x, z, a, c] of [['ford_gt_2017', -361, -444, Math.PI, BLUE], ['mustang', -361, -372, Math.PI, AMBER], ['porsche_911_turbo_s_2021', -360, -300, Math.PI, SILVER], ['bmw_525i_e34_1990', -359, -214, Math.PI, BLACK], ['ford_shelby_gt500_2020', -357, -139, Math.PI, CHERRY], ['chevrolet_corvette_c8', -356, -118, Math.PI, CREAM], ['f150_raptor_r', -355, -52, Math.PI, GRAY], ['nissan_silvia_s13_1992', -353, 20, Math.PI, CREAM], ['toyota_ae86_trueno_coupe_beams', -353, 40, Math.PI, CREAM],
    ['ford_mustang_gtd_2025', -270, -327, Math.PI / 2, GRAY], ['porsche_911_gt3rs_992_2023', -243, -328, Math.PI / 2, CREAM], ['mustang', -294, -262, 0, NAVY], ['ford_bronco_4dr_2022', -294, -232, 0, CREAM], ['ford_gt40_1968', -293, -160, 0, BLUE], ['ford_mustang_mach1_2021', -213, -262, Math.PI, CHERRY], ['mustang', -211, -168, Math.PI, CREAM], ['chevrolet_corvette_c8', -210, -146, Math.PI, AMBER]]) put(id, x, z, a + (rnd() - 0.5) * 0.06, c);
  // the paddock behind the Event Center on a drift day
  [['nissan_silvia_s13_1992', CREAM], ['mustang', BLACK], ['bmw_525i_e34_1990', NAVY], ['nissan_silvia_s13_1992', AMBER], ['toyota_ae86_trueno', CREAM], ['f150_raptor_r', CREAM], ['mustang', CHERRY]].forEach(([id, c], k) => put(id, 5.6 + k * 0.05 - k * 5.4, -26 + k * 1.1 - 3, -Math.PI / 2 + 0.3, c));
  [['f150_raptor_r', BLACK], ['ford_bronco_4dr_2022', BLUE], ['mustang', SILVER], ['chevrolet_corvette_c8', CHERRY], ['porsche_911_turbo_s_2021', BLACK]].forEach(([id, c], k) => put(id, 74 + k * 7.8, -115.5 - k * 4.9, 1.03, c));
}

/** The footbridge over the track between turns 10 and 11: two trusses with a deck between them, stairs at both ends. The map shows where it is; how it looks is our own. */
function footbridge(X) {
  const { site: { L }, T } = X, a = L(-23, -116), b = L(49, -121.5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) / M, u = [(b[0] - a[0]) / l / M, (b[1] - a[1]) / l / M], F = framed(X, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u, l, 3), road = Math.max(...[-8, 0, 8].map(k => elevAt(T, ...L(8 + k, -118)))), y = (road - F.base) / M + 5.3, c = [0.42, 0.44, 0.46], bar = (p, q, w) => { for (const s of [-1, 1]) F.face([[p[0], s * 1.35, p[1] - w], [q[0], s * 1.35, q[1] - w], [q[0], s * 1.35, q[1] + w], [p[0], s * 1.35, p[1] + w]], c, METAL, [0, 0, s]); for (const s of [-1, 1]) F.face([[p[0], s * 1.27, p[1] - w], [q[0], s * 1.27, q[1] - w], [q[0], s * 1.27, q[1] + w], [p[0], s * 1.27, p[1] + w]], c.map(v => v * 0.8), METAL, [0, 0, -s]); };
  F.box(-F.L, F.L, -1.4, 1.4, y - 0.28, y, [0.3, 0.31, 0.32], BLOCK); bar([-F.L, y - 0.2], [F.L, y - 0.2], 0.16); bar([-F.L, y + 2.3], [F.L, y + 2.3], 0.09); for (const k of [0.45, 0.8, 1.15]) bar([-F.L, y + k], [F.L, y + k], 0.02);
  const n = Math.round(l / 3); for (let i = 0; i < n; i++) { const p = -F.L + l * i / n, q = -F.L + l * (i + 1) / n; bar([p, i % 2 ? y - 0.1 : y + 2.3], [q, i % 2 ? y + 2.3 : y - 0.1], 0.07); for (const s of [-1, 1]) F.box(p - 0.05, p + 0.05, s * 1.31 - 0.05, s * 1.31 + 0.05, y, y + 2.3, c, METAL); }
  for (const p of [-F.L + 1, 14.5, F.L - 1]) { for (const s of [-1, 1]) { F.box(p - 0.2, p + 0.2, s * 1.2 - 0.2, s * 1.2 + 0.2, F.ground(p, 0) - 0.3, y - 0.2, c, METAL); } F.solid(p - 0.4, p + 0.4, -1.6, 1.6); }
  for (const [end, s] of [[-F.L, 1], [F.L, -1]]) { // stairs down along the side
    const g = F.ground(end, s * 8), steps = 14; for (let i = 0; i < steps; i++) { const b0 = s * (1.4 + i * 0.62), h = y - (y - g) * (i + 1) / (steps + 1); F.box(end - 0.8, end + 0.8, Math.min(b0, b0 + s * 0.62), Math.max(b0, b0 + s * 0.62), h - 0.12, h, [0.36, 0.37, 0.38], METAL); }
    for (const k of [-0.85, 0.85]) for (const [d, w] of [[-0.25, 0.14], [0.95, 0.04]]) for (const f of [-1, 1]) F.face([[end + k, s * 1.4, y + d - w], [end + k, s * (1.4 + steps * 0.62), g + d + 0.25 - w], [end + k, s * (1.4 + steps * 0.62), g + d + 0.25 + w], [end + k, s * 1.4, y + d + w]], c, METAL, [f, 0, 0]);
    F.solid(end - 0.9, end + 0.9, Math.min(s * 1.4, s * 10.1), Math.max(s * 1.4, s * 10.1));
  }
}
/** The old foundry: long, white paint over brick, arched windows, a rust-red roof with skylights. */
function foundry(X, p) {
  const F = frame(X, p, [-0.75, 0.6]), low = -F.floor, e = 7.4, r = 9.5, wall = [0.97, 0.955, 0.92], n = Math.floor(F.long / 7.6);
  F.solid(-F.L, F.L, -F.W, F.W); F.block(-F.L, F.L, -F.W, F.W, low, e, wall, PLAIN);
  for (const s of [-1, 1]) { // both ends: a wall that hides the roof, with three tall arches and a cap of yellow brick
    const top = r + 0.9, x0 = s * (F.L + 0.5), x1 = s * (F.L - 0.35), W = F.W + 0.6, m = 3, lime = [0.8, 0.785, 0.745]; F.block(Math.min(x0, x1), Math.max(x0, x1), -W, W, low, top, lime, PLAIN); F.box(s * (F.L + 0.6), x1, -W - 0.1, W + 0.1, top, top + 0.35, [0.74, 0.64, 0.4], BLOCK);
    for (let i = 0; i < m; i++) {
      const b = (i - (m - 1) / 2) * F.W * 2 / m, w = 1.55, y0 = 1.2, y1 = 5.6, x = s * (F.L + 0.55), arc = Array.from({ length: 9 }, (_, k) => [x, b - Math.cos(k * Math.PI / 8) * w, y1 + Math.sin(k * Math.PI / 8) * w]); F.face([[x, b - w, y0], [x, b + w, y0], [x, b + w, y1], [x, b - w, y1]], [0.24, 0.35, 0.36], GLASS, [s, 0, 0]); for (let k = 0; k < 8; k++) F.face([[x, b, y1], arc[k], arc[k + 1]], [0.24, 0.35, 0.36], GLASS, [s, 0, 0]);
      F.wall([s * F.L, b - w - 0.2], [s * F.L, b + w + 0.2], y0 - 0.3, y0, [0.62, 0.55, 0.4], BLOCK, [s, 0], 0.62);
    }
    for (let k = 0; k < 34; k++) { const b = (hash(k, s, 81) * 2 - 1) * (W - 1), w = 0.15 + hash(k, s, 82) * 0.8, y1 = k % 4 ? top - hash(k, s, 83) * 2.4 : 1.1 + hash(k, s, 83), g = 0.015 + hash(k, s, 84) * 0.055; F.wall([s * F.L, b - w], [s * F.L, b + w], k % 4 ? y1 - 0.4 - hash(k, s, 85) * 1.8 : low, y1, [lime[0] - g, lime[1] - g * 1.4, lime[2] - g * 2], PLAIN, [s, 0], 0.512 + k * 0.0008); }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 60; k++) { // where the paint has come off and rain has run down
    const a = (hash(k, s, 71) * 2 - 1) * (F.L - 2), w = 0.2 + hash(k, s, 72) * 1.1, y1 = k % 3 ? e - 0.4 : 1.2 + hash(k, s, 73) * 1.4, y0 = k % 3 ? y1 - 0.5 - hash(k, s, 74) * 2.2 : low, g = 0.02 + hash(k, s, 75) * 0.055; F.wall([a - w, s * F.W], [a + w, s * F.W], y0, y1, [wall[0] - g, wall[1] - g * 1.35, wall[2] - g * 1.9], PLAIN, [0, s], 0.015 + k * 0.0006);
  }
  for (const s of [-1, 1]) {
    F.face([[s * F.L, -F.W, e], [s * F.L, F.W, e], [s * F.L, 0, r]], wall, PLAIN, [s, 0, 0]); F.face([[-F.L - 0.4, s * (F.W + 0.5), e - 0.1], [F.L + 0.4, s * (F.W + 0.5), e - 0.1], [F.L + 0.4, 0, r], [-F.L - 0.4, 0, r]], [0.36, 0.18, 0.13], RIBBED, [0, 1, s * 0.2]); F.wall([-F.L - 0.4, s * (F.W + 0.5)], [F.L + 0.4, s * (F.W + 0.5)], e - 0.4, e - 0.1, [0.28, 0.24, 0.22], PLAIN, [0, s]);
    for (let i = 0; i < n; i++) {
      const a = -F.L + (i + 0.5) * F.long / n, b = s * (F.W + 0.06), big = i % 6 === 4, w = big ? 1.9 : 1.4, y0 = big ? 0 : 1.1, y1 = big ? 3.6 : 4.5, c = big ? [0.3, 0.32, 0.33] : [0.24, 0.35, 0.36], m = big ? RIBBED : GLASS, arc = Array.from({ length: 9 }, (_, k) => [a - Math.cos(k * Math.PI / 8) * w, b, y1 + Math.sin(k * Math.PI / 8) * w * (big ? 0.35 : 1)]);
      F.face([[a - w, b, y0], [a + w, b, y0], [a + w, b, y1], [a - w, b, y1]], c, m, [0, 0, s]); for (let k = 0; k < 8; k++) F.face([[a, b, y1], arc[k], arc[k + 1]], c, m, [0, 0, s]);
      if (!big) { F.wall([a - w - 0.15, b], [a + w + 0.15, b], y0 - 0.25, y0, [0.6, 0.55, 0.45], BLOCK, [0, s], 0.08); for (const k of [-0.5, 0, 0.5]) F.face([[a + k - 0.03, b + s * 0.04, y0], [a + k + 0.03, b + s * 0.04, y0], [a + k + 0.03, b + s * 0.04, y1 + 0.8], [a + k - 0.03, b + s * 0.04, y1 + 0.8]], [0.5, 0.56, 0.55], PLAIN, [0, 0, s], X.near); F.face([[a - w, b + s * 0.04, y1 - 0.05], [a + w, b + s * 0.04, y1 - 0.05], [a + w, b + s * 0.04, y1 + 0.05], [a - w, b + s * 0.04, y1 + 0.05]], [0.5, 0.56, 0.55], PLAIN, [0, 0, s], X.near); }
      if (i % 2 === 0) F.face([[a - 1.2, s * 3, r - 0.58 + 0.12], [a + 1.2, s * 3, r - 0.46], [a + 1.2, s * 5.4, r - 1 + 0.02], [a - 1.2, s * 5.4, r - 0.98]], [0.75, 0.77, 0.76], PLAIN, [0, 1, s * 0.2]);
    }
  }
}
/** Roofs on posts: the pavilion (a white tent), the paddock, the suites inside turn 9. */
function shelter(X, F, kind, eaves, ridge) {
  const n = Math.max(2, Math.round(F.long / 6)), tent = kind !== 'suite', c = tent ? [0.9, 0.9, 0.89] : ROOF;
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const a = -F.L + F.long * i / n; F.box(a - 0.1, a + 0.1, s * F.W - 0.1, s * F.W + 0.1, -F.floor, eaves, [0.75, 0.76, 0.77], METAL); X.rec.c.push([...F.flat(a, s * F.W), 2.5]); }
  for (const s of [-1, 1]) { F.face([[-F.L - 0.3, s * (F.W + 0.3), eaves], [F.L + 0.3, s * (F.W + 0.3), eaves], [F.L + 0.3, 0, ridge], [-F.L - 0.3, 0, ridge]], c, tent ? PLAIN : RIBBED, [0, 1, s * 0.4]); F.face([[-F.L, s * F.W, eaves - 0.05], [F.L, s * F.W, eaves - 0.05], [F.L, 0, ridge - 0.05], [-F.L, 0, ridge - 0.05]], c.map(v => v * 0.75), PLAIN, [0, -1, -s * 0.4]); F.wall([-F.L - 0.3, s * (F.W + 0.3)], [F.L + 0.3, s * (F.W + 0.3)], eaves - 0.5, eaves, c.map(v => v * 0.96), PLAIN, [0, s]); F.wall([-F.L - 0.3, s * (F.W + 0.3)], [F.L + 0.3, s * (F.W + 0.3)], eaves - 0.5, eaves, c.map(v => v * 0.8), PLAIN, [0, -s], 0.02); F.face([[s * F.L, -F.W, eaves], [s * F.L, F.W, eaves], [s * F.L, 0, ridge]], c, PLAIN, [s, 0, 0]); }
  if (kind === 'suite') { F.block(-F.L, F.L, -F.W, F.W, -F.floor, 0.7, [0.5, 0.45, 0.38], PLAIN, [0.52, 0.47, 0.4]); F.wall([-F.L, -F.W + 0.4], [F.L, -F.W + 0.4], 0.7, eaves, PANE, GLASS, [0, 1]); F.wall([-F.L, -F.W], [F.L, -F.W], 0.7, eaves, FRAME, PLAIN, [0, -1]); F.solid(-F.L, F.L, -F.W, F.W); for (const y of [1, 1.3, 1.7]) F.face([[-F.L, F.W, y], [F.L, F.W, y], [F.L, F.W, y + 0.04], [-F.L, F.W, y + 0.04]], [0.3, 0.3, 0.31], PLAIN, [0, 0, 1], X.near); }
}
const shed = (F, e, wall, glazed) => { F.solid(-F.L, F.L, -F.W, F.W); F.block(-F.L, F.L, -F.W, F.W, -F.floor, e, wall, RIBBED, ROOF); if (glazed) for (const s of [-1, 1]) F.wall([-F.L + 1, s * F.W], [F.L - 1, s * F.W], 0.6, e * 0.55, PANE, 14, [0, s], 0.06); };

/** Pale concrete around pumps, store and tanks of the fuel station. */
function pads(X) {
  const { L } = X.site, P = (a, b) => { const [x, z] = L(73.9 + 0.827 * a + 0.562 * b, -191.6 - 0.562 * a + 0.827 * b); return [x, 0.5, z]; };
  for (const [a0, a1, b0, b1] of [[-15, -5, -1, 12], [-7.4, 15, -13.4, 3], [-11, 1, -23.4, -13.4]]) for (let a = a0; a < a1; a += 4) for (let b = b0; b < b1; b += 4) { const c = Math.min(a1, a + 4), d = Math.min(b1, b + 4), g = 0.6 + 0.05 * hash(a, b, 3); X.main.quad(P(a, b), P(a, d), P(c, d), P(c, b), [g, g * 0.985, g * 0.94], ASPHALT, [0, 1, 0]); }
}
/** The flag on its tall pole outside turn 10: stripes and a field with stars, in the wind. */
const flag = X => starsAndStripes(X, X.site.L(27, -170), 27, 9.1, [0.86, -0.51]);
/** high: the pole, long: the cloth, both in meters. u: where the wind blows. */
export function starsAndStripes(X, [x, z], high, long, u) {
  const { main, T, rec } = X, y0 = elevAt(T, x, z), H = high * M, W = long * M, D = long * 0.5275 * M, from = main.a.length, n = 10, wave = k => Math.sin(k * 5.2) * 5 * k, P = (k, v) => [x + (u[0] * k * W) + u[1] * wave(k), y0 + H - 6 - v * D - k * k * 9, z + u[1] * k * W - u[0] * wave(k)];
  for (let i = 0; i < n; i++) for (let s = 0; s < 13; s++) { const a = i / n, b = (i + 1) / n, field = a < 0.399 && s < 7, c = field ? [0.05, 0.08, 0.26] : s % 2 ? [0.9, 0.9, 0.9] : [0.68, 0.05, 0.1]; for (const f of [1, -1]) { const q = [P(a, (s + 1) / 13), P(b, (s + 1) / 13), P(b, s / 13), P(a, s / 13)]; main.quad(...(f > 0 ? q : q.reverse()), c, PLAIN, [u[1] * -f, 0, u[0] * f]); } }
  for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { const a = 0.4 * (r % 2 ? 2 * k + 2 : 2 * k + 1) / 12, v = 7 / 13 * (r + 1) / 10, d = 0.0085; for (const f of [1, -1]) { const o = [u[1] * -f * 0.5, 0, u[0] * f * 0.5], q = [P(a - d, v + d * 1.9), P(a + d, v + d * 1.9), P(a + d, v - d * 1.9), P(a - d, v - d * 1.9)].map(p => [p[0] + o[0], p[1], p[2] + o[2]]); main.quad(...(f > 0 ? q : q.reverse()), [0.93, 0.93, 0.93], PLAIN, [u[1] * -f, 0, u[0] * f]); } }
  animTag(main, from, 3, 0.3); main.lathe([[3.2, -8], [3.2, 0], [1.6, H], [0, H]], 10, [0.72, 0.74, 0.76], METAL, x, y0, z); main.lathe([[0, H], [2.4, H + 2.4], [0, H + 4.8]], 8, [0.75, 0.6, 0.2], METAL, x, y0, z); rec.c.push([x, z, 3.2]);
}
/** Woodward Avenue: white dashes between its lanes and a line along both edges, near the grounds. */
function streets(X) {
  const { T: { circuit, ww, wh } } = X, wide = 5 * M;
  for (const [kind, half, flat] of circuit.lanes) {
    if (kind || half < wide) continue;
    const l = pairs(flat), lanes = Math.round(half * 2 / 3.45 / M); let run = 0;
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], P = (t, o) => [a[0] + u[0] * t - u[1] * o, a[1] + u[1] * t + u[0] * o]; if (d < 1) continue;
      if (Math.hypot(b[0] - ww / 2, b[1] - wh / 2) > 7500) { run += d; continue; }
      for (let t = 0; t < d; t += 60) for (const s of [-1, 1]) strip(X, [P(t, s * (half - 6)), P(Math.min(d, t + 60), s * (half - 6))], 1.4, 1.0, WHITE);
      for (let t = -(run % 120); t < d; t += 120) { const t0 = Math.max(0, t), t1 = Math.min(d, t + 31); if (t1 > t0) for (let k = 1; k < lanes; k++) { const o = -half + half * 2 * k / lanes; strip(X, [P(t0, o), P(t1, o)], 1.3, 1.0, WHITE); } }
      run += d;
    }
  }
}
/** Signals with raised arms where the railroad crosses Woodward: [x, z, the way the traffic comes from]. */
function crossing(X) {
  const { site: { L }, main, T, rec } = X, dir = [0.55, 0.835], c = [0.7, 0.71, 0.72];
  for (const [x, z, s] of [[73, -265, -1], [109, -239, 1]]) for (const side of [-1, 1]) {
    const e = x + dir[0] * s * 9 - dir[1] * side * 6.4, n = z + dir[1] * s * 9 + dir[0] * side * 6.4, [px, pz] = L(e, n), y = elevAt(T, px, pz), F = framed(X, [px, pz], [-dir[1] * s, dir[0] * s], 1, 1);
    main.lathe([[2.4, 0], [2.4, 3], [0.7, 3.4], [0.7, 44], [0, 44]], 6, c, METAL, px, y, pz); rec.c.push([px, pz, 3]);
    for (const k of [-1, 1]) for (const n1 of [-1, 1]) { const w = 0.115, l = 0.62, q = (a, b) => [a * 0.707 * k - b * 0.707, n1 * 0.09, 3.9 + a * 0.707 + b * 0.707 * k]; F.face([q(-l, -w), q(l, -w), q(l, w), q(-l, w)], [0.92, 0.92, 0.9], PLAIN, [0, 0, n1]); }
    for (const k of [-1, 1]) { F.box(k * 0.42 - 0.17, k * 0.42 + 0.17, -0.1, 0.1, 2.5, 2.84, [0.04, 0.04, 0.04], PLAIN); for (const n1 of [-1, 1]) F.wall([k * 0.42 - 0.1, n1 * 0.12], [k * 0.42 + 0.1, n1 * 0.12], 2.57, 2.77, [0.55, 0.05, 0.05], PLAIN, [0, n1]); }
    for (let i = 0; i < 9; i++) F.box(-0.35, -0.23, 0.12, 0.2, 1.2 + i * 0.62, 1.82 + i * 0.62, i % 2 ? [0.9, 0.9, 0.88] : RED, PLAIN); // the arm, up
  }
}
/** Railroad with its bed and the crossing with Woodward, steel masts and wooden poles with wires: built flat but for the wires. */
function railroad(X) {
  const { main, site } = X;
  for (const f of site.rail) { const l = pairs(f), side = o => l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / d * o, p[1] + (b[0] - a[0]) / d * o]; }), fine = l.flatMap((p, i) => { const b = l[i + 1]; if (!b) return [p]; const m = Math.ceil(Math.hypot(b[0] - p[0], b[1] - p[1]) / 60); return Array.from({ length: m }, (_, k) => [p[0] + (b[0] - p[0]) * k / m, p[1] + (b[1] - p[1]) * k / m]); }); l.length = 0; l.push(...fine); strip(X, l, 38, 0.75, [0.37, 0.345, 0.32], 15); for (const s of [-7.3, 7.3]) { strip(X, side(s), 0.9, 2.6, [0.42, 0.33, 0.27], METAL); } strip(X, l, 25, 1.4, [0.25, 0.215, 0.185], 11); }
}
function masts(X) {
  const { main, T, site, rec } = X, c = [0.55, 0.57, 0.58], wire = (a, b, sag) => { const n = 8, P = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k], l = Math.hypot(b[0] - a[0], b[2] - a[2]), s = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n); X.near.quad([p[0], p[1] - 0.2, p[2]], [q[0], q[1] - 0.2, q[2]], [q[0], q[1] + 0.2, q[2]], [p[0], p[1] + 0.2, p[2]], [0.12, 0.12, 0.13], PLAIN, [s[0], 0, s[1]]); X.near.quad([q[0], q[1] - 0.2, q[2]], [p[0], p[1] - 0.2, p[2]], [p[0], p[1] + 0.2, p[2]], [q[0], q[1] + 0.2, q[2]], [0.12, 0.12, 0.13], PLAIN, [-s[0], 0, -s[1]]); } };
  const row = pairs(site.towers).sort((a, b) => a[0] - b[0]).filter(p => p[1] < site.L(0, 260)[1] && p[1] > site.L(0, 120)[1]); let was;
  for (const [x, z] of row) { // lattice masts of the line south of the grounds
    const y = elevAt(T, x, z), H = 30 * M, w = k => (3.4 - 2.7 * k) * M, P = (k, a, b) => [x + a * w(k) / 2, y + k * H, z + b * w(k) / 2], leg = (p, q, t) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], flat = Math.hypot(d[0], d[2]) < Math.abs(d[1]); for (const s of flat ? [[t, 0, 0], [0, 0, t]] : [[0, t, 0]]) for (const f of [0, 1]) { const e = [[p[0] - s[0], p[1] - s[1], p[2] - s[2]], [q[0] - s[0], q[1] - s[1], q[2] - s[2]], [q[0] + s[0], q[1] + s[1], q[2] + s[2]], [p[0] + s[0], p[1] + s[1], p[2] + s[2]]]; main.quad(...(f ? e.reverse() : e), c, METAL); } };
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) leg(P(-0.01, a, b), P(1, a, b), 0.9);
    for (let i = 0; i < 6; i++) { const k0 = i / 6, k1 = (i + 1) / 6; for (const [a, b, d, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) leg(P(k0, a, b), P(k1, d, e), 0.55); }
    const arms = [0.68, 0.82, 0.96].flatMap(k => [-1, 1].map(s => [x, y + k * H - 8, z + s * 4.4 * M])); for (const k of [0.68, 0.82, 0.96]) main.box(x, y + k * H, z, 3, 3, 9 * M, c, METAL); if (was && Math.hypot(was.x - x, was.z - z) < 260 * M) arms.forEach((p, i) => wire(was.arms[i], p, 3 * M)); was = { x, z, arms }; rec.c.push([x, z, 1.8 * M]);
  }
  const poles = pairs(site.poles), done = new Set(); // each is joined with its nearest neighbors
  poles.forEach(([x, z], i) => {
    const near = poles.map((p, k) => [Math.hypot(p[0] - x, p[1] - z), k]).filter(([d, k]) => k !== i && d < 75 * M && d > 8 * M).sort((a, b) => a[0] - b[0]).slice(0, 2), y = elevAt(T, x, z), tall = 15 * M; main.lathe([[2.1, -4], [1.4, tall], [0, tall]], 6, [0.33, 0.28, 0.24], 0, x, y, z); rec.c.push([x, z, 2.5]);
    const p = near.length && poles[near[0][1]], turn = p ? Math.atan2(p[1] - z, p[0] - x) : 0; for (const h of [tall - 6, tall - 16]) main.box(x, y + h, z, 1.4, 1.4, 25, [0.3, 0.26, 0.22], 0, -turn);
    for (const [, k] of near) { const id = i < k ? `${i},${k}` : `${k},${i}`; if (done.has(id)) continue; done.add(id); const q = poles[k], s = [-Math.sin(Math.atan2(q[1] - z, q[0] - x)), Math.cos(Math.atan2(q[1] - z, q[0] - x))]; for (const o of [-11, 0, 11]) wire([x + s[0] * o, y + tall - 5, z + s[1] * o], [q[0] + s[0] * o, elevAt(T, ...q) + tall - 5, q[1] + s[1] * o], 9); }
  });
}

/** Flat things, for flush() to lift onto the ground. */
export function layConcourse(X) {
  X.beds = []; X.rims = [[-151, -178, -112, -181], [-152, -140, -151, -176], [-60, -176, -47, -140], [-140, -84, -110, -86]]; X.cones_ = [[-120, -140], [-112, -128], [-104, -121], [-90, -124], [-80, -130], [-72, -140], [-76, -152], [-84, -168], [-108, -170], [-116, -158], [-128, -112], [-122, -98], [-84, -94], [-62, -120]];
  edges(X); dragStrip(X); arena(X); plaza(X); LOTS.forEach(l => bays(X, ...l)); pads(X); railroad(X); streets(X);
  const { L } = X.site; for (const [x, z, t] of [[40, -168, 1], [68, -150, 2], [100, -168, 3.6], [116, -124, 3], [90, -100, 4.2], [58, -100, 5], [-8, 14, 1], [-8, 60, 0], [-8, 104, 0], [44, 30, 3.1], [44, 76, 3.1], [106, -44, 0.6], [140, -86, 2.2]]) lamp(X, ...L(x, z), 8, t);
}
/** What stands level: at its own height and not lifted. */
export function raiseConcourse(X) {
  const { site, T } = X, sign = (text, [x, y, z], w, n, style) => { const high = w / 4 * M, q = [-n[1], n[0]], P = (u, v) => [x - q[0] * u + n[0] * 0.4, y + v, z - q[1] * u + n[1] * 0.4], h = w * M / 2; X.boards.push({ text: [text, '', style], corners: [P(-h, 0), P(h, 0), P(h, high), P(-h, high)], normal: [n[0], 0, n[1]] }); };
  X.rec.off++;
  for (const [name, kind, e, r, flat] of site.buildings) {
    const p = pairs(flat), o = [0, 1].map(k => (Math.min(...p.map(q => q[k])) + Math.max(...p.map(q => q[k]))) / 2), eaves = e / 10, ridge = r / 10;
    if (['row', 'gable', 'tall'].includes(kind)) drawGarage(X, frame(X, p, name === 'Spa' ? [0.89, -0.46] : name === 'Catalunya' ? [0, -1] : [1, 0]), kind, eaves, ridge, SWAPPED.includes(name));
    else if (kind === 'foundry') foundry(X, p);
    else if (kind === 'event') drawEventCenter(X, site.L(31.3, -45.2), sign);
    else if (kind === 'fuel') drawStation(X, site.L(73.9, -191.6), sign);
    else if (kind === 'gate') { const F = frame(X, p, [0, 1]); shed(F, 2.8, [0.3, 0.33, 0.36]); F.block(-F.L - 0.6, F.L + 0.6, -F.W - 0.6, F.W + 0.6, 2.7, 3, FRAME, PLAIN, ROOF); for (const s of [-1, 1]) F.wall([-F.L + 0.4, s * F.W], [F.L - 0.4, s * F.W], 1, 2.2, PANE, GLASS, [0, s], 0.05); } else if (kind === 'box') shed(p.length === 4 ? frame(X, p, [1, 0]) : framed(X, o, [0.85, 0.52], 26, 24), eaves, name === 'Kart center' ? DARK : LIGHT, true);
    else shelter(X, frame(X, p, name === 'Suites west' ? [-1, 0] : [0, 1]), kind, eaves, ridge);
  }
  footbridge(X); crossing(X); flag(X); masts(X); cars(X);
  X.rec.off--; X.chunks.add(X.near.a, null, () => SMALL); X.near.a.length = 0;
  // who has come: on the terrace, at the rail outside turn 10, in the paddock
  const rnd = mulberry(77), look = (x, z) => { const q = roadQuery(null, T, x, z, Infinity), p = T.pts[q.mi]; return -Math.atan2(p[1] - z, p[0] - x); }, put = (x, z, up = 0) => { const p = site.L(x, z); X.person(p[0], p[1], up * M, look(...p), false); };
  for (let k = 0; k < 34; k++) { const t = k / 34, a = -2.1 + t * 1.75; put(-46 + Math.cos(a) * (72 + rnd() * 3), -152 + Math.sin(a) * (95 + rnd() * 3)); }
  for (let k = 0; k < 16; k++) put(14 + rnd() * 40 - 20, -20 + rnd() * 5);
}
/** Young trees with yellow-green leaves on the plaza, spruces and dark red crabapples behind turn 10, a hedge row at Franklin Road: pushes into X.trees, after the woods of the map. */
export function growConcourse(X) {
  const { T, site } = X, { L } = site, put = (kind, x, z, tall, tint, turn = hash(x, z, 5) * 6.283) => X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind, tall: tall * M, turn, tint: [...tint, 0] });
  for (const [x, z] of X.beds) { put('birch', x, z, 4.6 + hash(x, z, 6), [1.9, 1.75, 0.7]); X.trunks.push([x, z, 2]); }
  for (let i = 0; i < 40; i++) { // two rows between the flag and Woodward
    const k = i % 20 / 19, back = i > 19 ? 9 : 0, x = 0 + k * 128 + back * 0.5 + hash(i, 1, 8) * 4, z = -236 + k * 88 - back + hash(i, 2, 8) * 4, red = i % 5 === 3, p = L(x, z); if (!X.free(...p, 8)) continue;
    put(red ? 'crabapple' : 'bluespruce', ...p, red ? 7 + 2 * hash(i, 4, 8) : 10 + 5 * hash(i, 3, 8), red ? [0.75, 0.42, 0.42] : [1.15, 1.2, 1.2]); X.trunks.push([...p, 3]);
  }
}
