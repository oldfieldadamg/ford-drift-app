// What stands at Grange Motor Circuit, today Apple Valley Speedway, in the Mojave Desert, California. Places and heights come from the laser scan and aerial photos, how things look from films and photos of its events; what is guessed: docs/grange.md. Called by raceway.js. In meters, x east and z south.
import { inPolygon, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd, loose, parkCar } from './capture.js';

import { fine, panes, strip } from './dearborn.js';
import { GLASS, M, METAL, NIGHT, PANE, PLAIN, RIBBED, frame, framed } from './garages.js';
import { run, sides, stack } from './motorland-kit.js';
import { wire } from './town-kit.js';
import { CARS, TOWING, benches, canopy, feather, trailer } from './usair.js';
import { hash, patches } from './woods.js';
import { frame as thing } from './yard-pieces.js';

const LAMP = 2, CONCRETE = 7, PAINT = 8, STONES = 12, WOOD = [0.4, 0.31, 0.22], WHITE = [0.82, 0.81, 0.77], CREAM = [0.78, 0.68, 0.48], GRAY = [0.45, 0.45, 0.43], ALU = [0.6, 0.61, 0.61], SAND = [0.68, 0.56, 0.4], RED = [0.52, 0.16, 0.11], RUST = [0.62, 0.25, 0.13];
/** What was read off the aerial photos lies this far from the laser points. */
const at = (X, x, z) => X.site.L(x + 1.3, z + 0.5), corners = (X, l) => l.map(p => at(X, ...p));

/** What the ground looks like from above: raked and pale where it is driven, brown with dry grass on the infield and out in the desert. */
const FENCE = [43, 49, 409, 231], INFIELD = [[46, 52], [318, 52], [324, 74], [300, 90], [282, 88], [150, 184], [118, 206], [60, 224], [46, 214]], COURSE = [[318, 52], [334, 60], [330, 80], [312, 90], [288, 90], [262, 114], [160, 188], [118, 212], [110, 206], [150, 170], [282, 80]], LOT = [[342, 131], [370, 130], [388, 149], [355, 202], [309, 186]];
const FIELD = [[43, 49], [409, 49], [409, 231], [43, 231]]; // inside the fence
const bare = (u, v) => (u > FENCE[0] && u < FENCE[2] && v > FENCE[1] && v < FENCE[3] ? !inPolygon(INFIELD, u, v) : v > 18 && v < 50 && u > 8 && u < 432 || u > 9 && u < 44 || u > 408 && u < 430);
export function groundGrange(X) {
  const [ox, oz] = X.site.o, pave = X.pave, local = (x, z) => [(x - ox) / M - 1.3, (z - oz) / M - 0.5];
  X.trail = [0.56, 0.5, 0.385]; X.rock = [0.5, 0.45, 0.35];
  X.pave = (x, z) => { const [u, v] = local(x, z), c = pave(x, z), k = inPolygon(LOT, u, v) ? 0.46 : u > 40 && u < 420 && v > 45 ? inPolygon(INFIELD, u, v) || inPolygon(COURSE, u, v) ? 0.7 : 0.86 : 0.95; return [c[0] * k * 0.96, c[1] * k, c[2] * k * 1.03]; };
  X.field = (x, z) => { const [u, v] = local(x, z), w = patches(x / 90, z / 90, 21), e = 7 * (w - 0.5); if (bare(u + e, v - e)) return undefined; const g = 0.94 + 0.2 * patches(x / 400, z / 400, 22) - 0.12 * w; return inPolygon(FIELD, u, v) ? [0.55 * g, 0.49 * g, 0.36 * g] : [0.48 * g, 0.425 * g, 0.31 * g]; };
}

/** Pale concrete at both edges of the asphalt, about a foot wide, broken here and there. */
function rims(X) {
  for (const flat of X.site.edges) {
    const p = pairs(flat); let part = [];
    const end = () => { if (part.length > 1) { const c = 0.94 + 0.12 * hash(part[0][0], part[0][1], 4); strip(X, part, 0.34 * M, 0.5, [0.69 * c, 0.63 * c, 0.52 * c], CONCRETE); } part = []; };
    for (const q of p) { part.push(q); if (hash(q[0], q[1], 8) < 0.06) end(); else if (part.length > 9) { const last = part.at(-1); end(); part = [last]; } } end();
  }
}
/** Painted curbs along the inside of the bends, flat and worn: red and yellow, or blue and cream. */
const PAIRS = [[[0.5, 0.17, 0.2], [0.78, 0.62, 0.13]], [[0.16, 0.36, 0.5], [0.76, 0.71, 0.58]]];
function kerbs(X) {
  for (const [kind, flat] of X.site.kerbs) { const p = pairs(flat); for (let i = 1; i < p.length; i++) { const c = PAIRS[kind][(i >> 1) % 2], w = 0.84 + 0.22 * hash(p[i][0], p[i][1], 3), dust = 0.12 + 0.25 * hash(p[i][1], p[i][0], 5); strip(X, [p[i - 1], p[i]], 0.62 * M, 0.72, c.map((v, k) => (v * (1 - dust) + SAND[k] * dust) * w), PAINT); } }
}
/** Concrete slabs along the pit road and the square one in the infield, with their joints. */
const SLABS = [[5, [198.3, 195.5], [229.8, 169.6]], [4.8, [244.7, 155.6], [284.6, 126.2]], [7, [283.4, 122.6], [290, 116.4]], [3.7, [188.6, 214.8], [203.4, 201.2]], [3.7, [203.4, 201.2], [226, 182.2]], [3.7, [226, 182.2], [259.6, 156]], [3.7, [259.6, 156], [288.6, 135.4]], [3.7, [288.6, 135.4], [322, 109]], [4.4, [294.2, 134.4], [312, 120.4]], [11.4, [167, 141.8], [177.2, 133.4]]];
function slabs(X) {
  for (const [w, a, b] of SLABS) {
    const p = at(X, ...a), q = at(X, ...b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.ceil(w / 2.5), m = Math.max(1, Math.round(l / M / 4.4));
    for (let k = 0; k < m; k++) for (let j = 0; j < n; j++) {
      const o = ((j + 0.5) / n - 0.5) * w * M, P = t => [p[0] + u[0] * l * t - u[1] * o, p[1] + u[1] * l * t + u[0] * o], g = 0.92 + 0.12 * hash(p[0] + k, j, 6); strip(X, fine(P(k / m), P((k + 1) / m), 2 * M), w / n * M, 0.7, [0.66 * g, 0.62 * g, 0.54 * g], STONES);
      if (j === 0) strip(X, [[p[0] + u[0] * l * k / m + u[1] * w * M / 2, p[1] + u[1] * l * k / m - u[0] * w * M / 2], [p[0] + u[0] * l * k / m - u[1] * w * M / 2, p[1] + u[1] * l * k / m + u[0] * w * M / 2]], 0.07 * M, 0.95, [0.33, 0.3, 0.25], STONES);
    }
  }
}
/** Four flat lamps on a pole, set crosswise. */
function lamp(X, x, z, turn) {
  const s = capBeg(X), F = thing(X.main, x, z, 0, 0), H = 5.8; X.main.lathe([[1.1, -3], [0.75, H * M], [0, H * M + 0.5]], 6, WOOD, PLAIN, x, 0, z);
  for (let k = 0; k < 4; k++) { const a = 0.785 + k * 1.571, c = Math.cos(a), q = Math.sin(a), r = 0.62; F.bar([0, 0, H - 0.25], [c * r, q * r, H + 0.05], 0.05, ALU, METAL, 4); F.block(c * r - 0.2, c * r + 0.2, q * r - 0.2, q * r + 0.2, H, H + 0.13, [0.3, 0.3, 0.29], METAL); F.block(c * r - 0.16, c * r + 0.16, q * r - 0.16, q * r + 0.16, H - 0.02, H, [1, 0.97, 0.86], LAMP); }
  capEnd(X, s, x, z, 'flood'); const o = X.cap.at(-1); if (o) Object.assign(o, { yaw: turn, head: H * M, power: 0.6, pool: [230, 1], glare: [[0, H * M, 0]] });
}
/** Flat things on the ground. */
export function layGrange(X) {
  rims(X); kerbs(X); slabs(X);
  X.byHand = true; const l = X.site.lamps; for (let i = 0; i < l.length; i += 2) { lamp(X, l[i], l[i + 1], hash(l[i], l[i + 1], 2) * 1.5); if (hash(l[i], 3, 3) < 0.7) stack(X, l[i] + 5, l[i + 1] + 3, 2 + (i >> 1) % 2, 1 + (i >> 1) % 3); }
  for (const [x, z, a, c] of [[233.5, 152, -0.7, 1], [221, 166, -0.7, 2], [208, 177, -0.7, 3], [305, 143, 0.7, 0], [252, 178, 0.7, 2], [214, 210, 0.7, 1]]) canopy(X, ...at(X, x, z), a, c);
  for (const [x, z, a, c] of [[343.4, 46, 0.2, 0], [354.4, 46, 0.2, 1], [282, 134.6, 0.7, 2], [246, 160, 0.7, 0]]) feather(X, ...at(X, x, z), a, c);
  for (const [x, z, n, m] of [[262, 176, 4, 2], [231, 190, 3, 3], [300, 145, 4, 1], [277, 133, 3, 3], [318, 183, 5, 2], [297, 75, 4, 3], [303, 78, 3, 3]]) stack(X, ...at(X, x, z), n, m);
  if (X.T.key === 'grangepad' || X.T.circuit.course === 'grangepad') for (const [cx, cz] of [[340.2, 178.4], [357, 154]]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; X.cones.push(X.site.L(cx + Math.cos(a) * 4.6, cz + Math.sin(a) * 4.6)); }
  X.byHand = false;
}

/** A flat roof on steel legs with open sides. */
function shade(X, l, look, { high, drop = 0.3, roof, bays, solid = false, deep = 0.12 }) {
  const F = frame(X, corners(X, l), look), a = F.L, b = F.W, low = -F.floor - 0.3;
  F.face([[-a, b, high], [a, b, high], [a, -b, high - drop], [-a, -b, high - drop]], roof, RIBBED, [0, 1, -drop / b / 2]); F.face([[-a, b, high - 0.06], [a, b, high - 0.06], [a, -b, high - drop - 0.06], [-a, -b, high - drop - 0.06]], roof.map(v => v * 0.45), PLAIN, [0, -1, 0]); F.wall([-a, b], [a, b], high - deep, high, roof.map(v => v * 0.8), PLAIN, [0, 1], 0.02); F.wall([-a, -b], [a, -b], high - drop - deep, high - drop, roof.map(v => v * 0.8), PLAIN, [0, -1], 0.02);
  for (let k = 0; k <= bays; k++) for (const s of [-1, 1]) { const u = -a + 0.1 + (2 * a - 0.2) * k / bays, v = s * (b - 0.1), top = high - (s < 0 ? drop : 0) - 0.05; F.box(u - 0.05, u + 0.05, v - 0.05, v + 0.05, low, top, ALU, METAL); X.rec.c.push([...F.flat(u, v), 1]); }
  if (solid) F.wall([-a + 0.1, -b + 0.08], [a - 0.1, -b + 0.08], low, high - drop - 0.1, roof.map(v => v * 0.75), RIBBED, [0, 1]);
  return F;
}
/** A shed, a container or a trailer on the ground: L x W x H in meters. */
function box(X, x, z, turn, [l, w, h], c, m = RIBBED, roof = c.map(v => v * 1.08), kind = 'camper') {
  const [px, pz] = at(X, x, z); loose(X, kind, turn, () => { const F = framed(X, [px, pz], [Math.cos(turn), -Math.sin(turn)], l, w); F.block(-F.L, F.L, -F.W, F.W, -F.floor, h, c, m, roof); for (const s of [-1, 1]) F.wall([s * F.L, -F.W + 0.12], [s * F.L, F.W - 0.12], 0.1, h - 0.12, c.map(v => v * 0.86), PLAIN, [s, 0], 0.02); F.solid(-F.L, F.L, -F.W, F.W); });
}
/** The clubhouse: a hipped roof around a taller middle with a roof of its own, and a cream porch toward the pits. */
function club(X) {
  const F = frame(X, corners(X, [[265.8, 153.4], [282, 141.4], [289.6, 151.8], [277, 161]]), [-0.6, -0.8]), a = F.L, b = F.W, low = -F.floor - 0.3, brown = [0.3, 0.21, 0.17], wall = [0.6, 0.5, 0.38];
  F.block(-a + 1.2, a - 1.2, -b + 1.2, b - 1.2, low, 3, wall, PLAIN);
  const hip = (a1, b1, y1, a0, b0, y0) => { for (const s of [-1, 1]) { F.face([[-a0, s * b0, y0], [a0, s * b0, y0], [a1, s * b1, y1], [-a1, s * b1, y1]], brown, RIBBED, [0, 1, s * 0.6]); F.face([[s * a0, -b0, y0], [s * a0, b0, y0], [s * a1, b1, y1], [s * a1, -b1, y1]], brown, RIBBED, [s * 0.6, 1, 0]); F.wall([-a0, s * b0], [a0, s * b0], y0 - 0.25, y0, brown.map(v => v * 0.7), PLAIN, [0, s]); F.wall([s * a0, -b0], [s * a0, b0], y0 - 0.25, y0, brown.map(v => v * 0.7), PLAIN, [s, 0]); } };
  F.face([[-a, -b, 2.75], [a, -b, 2.75], [a, b, 2.75], [-a, b, 2.75]], brown.map(v => v * 0.6), PLAIN, [0, -1, 0]);
  hip(3.2, 3.2, 4.3, a, b, 3); F.block(-3.2, 3.2, -3.2, 3.2, 4, 6.1, wall, PLAIN); hip(0.3, 0.3, 7.6, 3.9, 3.9, 6);
  for (const s of [-1, 1]) { panes(X, F, [-2.7, s * 3.2], [2.7, s * 3.2], [0, s], 4.7, 5.7, 1.35); panes(X, F, [s * 3.2, -2.7], [s * 3.2, 2.7], [s, 0], 4.7, 5.7, 1.35); panes(X, F, [-a + 2.4, s * (b - 1.2)], [-1.4, s * (b - 1.2)], [0, s], 1, 2.2, 1.5); panes(X, F, [1.4, s * (b - 1.2)], [a - 2.4, s * (b - 1.2)], [0, s], 1, 2.2, 1.5); F.wall([-0.5, s * (b - 1.2)], [0.5, s * (b - 1.2)], 0, 2.1, NIGHT, PLAIN, [0, s], 0.04); }
  F.solid(-a + 0.6, a - 0.6, -b + 0.6, b - 0.6);
  shade(X, [[267.8, 155.4], [272.4, 153], [277, 160.6], [272.6, 163.4]], [-0.8, 0.6], { high: 3.9, drop: 0.2, roof: CREAM, bays: 2, deep: 0.3 });
}
/** The deck for judges beside the long straight: two floors of posts, a roof, stairs. */
function tower(X) {
  const F = framed(X, at(X, 188.8, 139.4), [0.82, 0.57], 5, 4.6), a = F.L, b = F.W, low = -F.floor - 0.3, y = 2.5, dark = [0.27, 0.2, 0.15];
  for (const s of [-1, 1]) for (const t of [-1, 1]) { F.box(s * a - 0.09, s * a + 0.09, t * b - 0.09, t * b + 0.09, low, 4.5, dark, PLAIN); X.rec.c.push([...F.flat(s * a, t * b), 1.4]); }
  F.box(-a - 0.1, a + 0.1, -b - 0.1, b + 0.1, y - 0.2, y, WOOD, PLAIN); for (const h of [y + 0.55, y + 1.05]) for (const s of [-1, 1]) { F.box(-a, a, s * b - 0.03, s * b + 0.03, h - 0.06, h, dark, PLAIN); if (s > 0) F.box(s * a - 0.03, s * a + 0.03, -b, b, h - 0.06, h, dark, PLAIN); }
  for (const s of [-1, 1]) { F.face([[-a - 0.5, s * (b + 0.5), 4.3], [a + 0.5, s * (b + 0.5), 4.3], [a + 0.5, 0, 5.7], [-a - 0.5, 0, 5.7]], dark, RIBBED, [0, 1, s * 0.5]); F.face([[-a - 0.5, s * (b + 0.5), 4.28], [a + 0.5, s * (b + 0.5), 4.28], [a + 0.5, 0, 5.66], [-a - 0.5, 0, 5.66]], dark.map(v => v * 0.6), PLAIN, [0, -1, -s * 0.5]); }
  for (let k = 0; k < 8; k++) F.box(-a - 0.3 - k * 0.27, -a - 0.03 - k * 0.27, -0.5, 0.5, y - 0.3 * (k + 1), y - 0.3 * k - 0.24, WOOD, PLAIN);
  for (const [u, v, t] of [[1.5, b - 0.5, 0.2], [0.3, b - 0.6, -0.2], [-1.2, b - 0.5, 0]]) { const [x, z] = F.flat(u, v); X.person(x, z, F.base + y * M - elevAt(X.T, x, z), 0.95 + t, false); }
}
/** White boards on the fence, weathered, some with words of our own: most look at the track, those at the gate at the road. */
const WORDS = [['GRANGE', 'MOTOR CIRCUIT', 'cream'], ['MOJAVE', 'TIRE & WHEEL', 'white'], ['HIGH DESERT', 'RADIATOR', 'red'], ['JACKRABBIT', 'TOWING', 'white'], ['DRY LAKE', 'MOTOR OIL', 'cream'], ['CREOSOTE', 'COFFEE', 'black'], ['TORTOISE', 'BRAKES', 'white'], ['SUNDOWN', 'MOTEL', 'cream'], ['DUST DEVIL', 'AIR FILTERS', 'blue']], FACE = { n: [0, 1], w: [1, 0], s: [0, -1] };
function boards(X) {
  let k = 0;
  for (const [side, high, flat] of X.site.boards) for (const [a, b] of sides(pairs(flat))) {
    const [turn, l] = run(a, b), n = Math.max(1, Math.round(l / 24.6)), [nx, nz] = FACE[side], c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i < n; i++, k++) {
      const w = l / n, x = a[0] + c * w * (i + 0.5), z = a[1] - s * w * (i + 0.5), y = elevAt(X.T, x, z), g = 0.86 + 0.16 * hash(k, 3, 7), r = hash(k, 5, 8), dirt = 0.04 + 0.2 * hash(k, 9, 9) ** 2, col = (r < 0.1 ? [0.55, 0.36, 0.33] : r < 0.2 ? [0.72, 0.68, 0.56] : WHITE).map((v, j) => (v * (1 - dirt) + SAND[j] * dirt) * g), lift = 0.12 + 0.12 * hash(k, 1, 2), h = high * (0.94 + 0.12 * hash(k, 2, 2));
      loose(X, 'hoard', turn, () => { X.main.box(x, y + (lift + h / 2) * M, z, w * 0.99, h * M, 0.4, col, PLAIN, turn); X.rec.b.push([x, z, w / 2, 1.2, turn]); });
      if (hash(k, 6, 4) < 0.5 && high < 2) { const text = WORDS[k % WORDS.length], P = (u, v) => { const e = u * (nz > 0 || nx < 0 ? 1 : -1) * w * 0.47; return [x + c * e + nx * 0.32, y + (lift + h * (0.5 + v * 0.45)) * M, z - s * e + nz * 0.32]; }; X.boards.push({ text, corners: side === 'w' ? [P(1, -1), P(-1, -1), P(-1, 1), P(1, 1)] : [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], normal: [nx, 0, nz] }); }
    }
  }
  for (const [u, w, h, text] of [[337.4, 5.2, 1.5, ['GRANGE', '', 'cream']], [329, 2.6, 1.2, ['MOTOR', '', 'red']], [322.5, 2.3, 1, ['CIRCUIT', '', 'cream']]]) { const [x, z] = X.site.L(u, 48.1), y = elevAt(X.T, x, z) + 0.5 * M; X.main.box(x, y + h * M / 2, z, w * M, h * M, 0.3, WHITE, PLAIN, 0); X.boards.push({ text, corners: [[x + w * M / 2, y, z - 0.3], [x - w * M / 2, y, z - 0.3], [x - w * M / 2, y + h * M, z - 0.3], [x + w * M / 2, y + h * M, z - 0.3]], normal: [0, 0, -1] }); } // on the fence at the gate, for who comes along the road
}
/** The line of H-shaped wooden poles north of the county road, 17 m tall as in the scan, with three wires. */
function power(X) {
  const { T, main } = X, H = 16.6 * M, spots = [-450, -291, -132, 27, 186.5, 346, 505, 664, 823].map(x => X.site.L(x, 18.5 + (x - 27) * 0.003)); let was;
  for (const [x, z] of spots) {
    const y = elevAt(T, x, z), top = y + H; for (const s of [-1, 1]) { main.lathe([[2.2, -6], [1.5, H], [0, H]], 6, [0.34, 0.25, 0.18], PLAIN, x, y, z + s * 1.7 * M); X.rec.c.push([x, z + s * 1.7 * M, 2.2]); }
    main.box(x, top - 7, z, 2.2, 2.6, 7.6 * M, [0.36, 0.28, 0.2], PLAIN, 0); const F = thing(main, x, z, y, 0); for (const s of [-1, 1]) F.bar([0.1, -1.65 * s, 9.5], [0.1, 1.65 * s, 13.6], 0.12, [0.34, 0.26, 0.19], PLAIN, 4);
    const now = [-3.5, 0, 3.5].map(v => [x, top - 21, z + v * M]); for (const [px, py, pz] of now) main.lathe([[0.7, 0], [0.9, 6], [0.7, 12], [0, 12.4]], 5, [0.35, 0.24, 0.2], PLAIN, px, py, pz);
    if (was) now.forEach((q, i) => wire(main, was[i], q, 34, 0.42, 12)); was = now;
  }
}
/** Drift cars and trucks in the pits and where the photos show them. */
function pits(X) {
  const { T } = X, rnd = mulberry(429); let k = 0;
  const put = ([id, c], x, z, a, big) => { const [px, pz] = at(X, x, z); parkCar(X, { id, x: px, y: pz, z: elevAt(T, px, pz), a: a + (rnd() - 0.5) * 0.12, steer: rnd() < 0.3 ? 0.4 : 0, colour: c }, big ? 28 : 24, 10); };
  for (const [x, z, a] of [[239, 171.6, 0.9], [244.8, 167.6, 0.9], [250.2, 163.6, 0.9], [256, 159.4, 0.9], [297.6, 130.6, 0.9], [303.2, 126.4, 0.9], [308.4, 122.4, 0.9], [233.6, 161, -2.2], [238.6, 157.4, -2.2], [219, 171, -0.66], [206, 183.4, -0.66], [252.6, 146.6, -0.6], [316.6, 184.4, 1.1], [318, 191, 0.9]]) put(CARS[k++ % CARS.length], x, z, a);
  for (const [i, x, z, a] of [[0, 263, 171, 1.4], [1, 250, 176, 1.1], [2, 261, 127, 1], [0, 254, 206, 1.4], [1, 281.6, 218, 1.4], [2, 297.6, 215.4, 1], [0, 327, 228.6, 1.4], [1, 331.4, 228, 1.3], [2, 386, 179.4, -1.2], [0, 352, 229, 1.3], [1, 229, 181.4, -0.68]]) put(TOWING[i % TOWING.length], x, z, a, true);
  const T1 = (x, z, a, l, c) => trailer(X, x + 1.3, z + 0.5, a, l, c); T1(167.4, 196, 0.5, 10.6); T1(169.6, 201.6, 0.5, 15); T1(379.6, 189.8, 0.98, 14); T1(294, 201.6, 0.62, 9.6, [0.7, 0.66, 0.6]); T1(241, 178.4, 0.7, 6.4); T1(312, 133.4, 0.7, 7);
  for (const [x, z, t, job] of [[242, 173.4, 0.4], [247.4, 169, -2.4, 'crew'], [253, 164.8, 2, 'crew'], [300.4, 131.4, 0.8], [306, 127.4, -1.2, 'crew'], [281, 137, 2.4], [283, 138.4, -0.7], [279.6, 131, 2.3], [346.4, 55, 1.3, 'guard'], [292.4, 101.4, 1.4, 'marshal'], [136, 208.8, 1.1, 'marshal'], [232, 164.4, 2.2], [236, 161.8, 2.4], [215.6, 176, 2.2], [313.6, 186.4, 0.3], [316.4, 187.8, 2.4], [270, 165, 0.6], [268.4, 166.4, 2.8], [283.4, 109.6, 1.2, 'photo']]) X.person(...at(X, x, z), 0, t, false, job);
}

/** What stands level. */
export function raiseGrange(X) {
  club(X); tower(X); boards(X); power(X);
  shade(X, [[226, 163.4], [241, 151.6], [244.4, 155.6], [229.4, 167.4]], [0.6, 0.8], { high: 2.8, drop: 0.25, roof: GRAY, bays: 6 });
  shade(X, [[234.6, 175], [257, 158], [260, 162], [237.6, 179.4]], [-0.6, -0.8], { high: 2.75, drop: 0.35, roof: [0.32, 0.31, 0.3], bays: 7 });
  shade(X, [[292, 130.4], [308.4, 118], [311.8, 122.4], [295.4, 135]], [-0.6, -0.8], { high: 2.75, drop: 0.35, roof: [0.5, 0.49, 0.46], bays: 5 });
  { const F = shade(X, [[269.6, 116], [274, 113.4], [281.4, 121], [276.4, 124.4]], [0.8, 0.6], { high: 3.2, drop: 0.2, roof: [0.33, 0.35, 0.33], bays: 2 }); void F; }
  shade(X, [[274, 126.6], [281, 121.6], [284.6, 125.4], [277.4, 130.4]], [0.6, 0.8], { high: 3, drop: 0.2, roof: CREAM, bays: 2, deep: 0.3 });
  { const F = frame(X, corners(X, [[144.4, 202.6], [154.6, 195.6], [159.4, 202], [149, 209.4]]), [0.6, 0.8]), a = F.L, b = F.W; F.block(-a, a, -b, b, -F.floor - 0.3, 3.3, [0.66, 0.57, 0.43], RIBBED); F.face([[-a - 0.3, -b - 0.3, 3.4], [a + 0.3, -b - 0.3, 3.4], [a + 0.3, b + 0.3, 3.9], [-a - 0.3, b + 0.3, 3.9]], CREAM, RIBBED, [0, 1, -0.06]); F.wall([-a, b], [a, b], 3.3, 3.85, [0.66, 0.57, 0.43], RIBBED, [0, 1]); for (const u of [-3, 2.4]) F.wall([u - 1.5, b], [u + 1.5, b], 0, 2.8, [0.5, 0.48, 0.44], RIBBED, [0, 1], 0.05); F.solid(-a, a, -b, b); }
  box(X, 141, 207, 0.62, [7.6, 2.5, 2.7], WHITE); box(X, 124, 225.6, 0.62, [10, 2.44, 2.9], RUST); box(X, 132.6, 228.8, 0, [12.2, 2.5, 2.8], WHITE); box(X, 151.4, 226.4, 1.55, [8, 6, 2.6], [0.72, 0.72, 0.7]); box(X, 172, 228.8, 0, [12.6, 3, 2.85], GRAY);
  shade(X, [[139, 219.4], [146.4, 219.4], [146.4, 227], [139, 227]], [0, -1], { high: 2.8, drop: 0.2, roof: GRAY, bays: 2 });
  for (const [x, z] of [[214.6, 198.6], [210.6, 202.6], [205.4, 207], [201, 211], [196.8, 215.4], [192.6, 219.4]]) { const F = framed(X, at(X, x, z), [0.72, 0.69], 3, 3), a = 1.5; F.block(-a, a, -a, a, -F.floor - 0.2, 2.1, WHITE, RIBBED); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = k => [(du - dv * k) * (a + 0.15), (dv + du * k) * (a + 0.15)]; F.face([[...e(-1), 2.05], [...e(1), 2.05], [0, 0, 2.65]], [0.86, 0.85, 0.8], RIBBED, [du * 0.4, 1, dv * 0.4]); } F.wall([-0.45, -a], [0.45, -a], 0, 1.95, [0.5, 0.48, 0.45], PLAIN, [0, -1], 0.03); F.solid(-a, a, -a, a); }
  box(X, 295.6, 219.4, 0.62, [6.6, 4.4, 2.9], [0.6, 0.52, 0.4], PLAIN, CREAM); box(X, 257.8, 229, 0, [4.6, 3.2, 1.8], [0.25, 0.27, 0.26]); box(X, 289, 229.4, 0, [6.4, 3, 2.4], [0.33, 0.32, 0.3]); box(X, 302.6, 188.4, 0.2, [2.4, 2.4, 2.3], WHITE); box(X, 311, 197.6, -0.6, [2.6, 1.8, 2.2], WHITE); box(X, 358.4, 63, 0, [2.8, 3.4, 2.4], WHITE);
  for (const [x, z, t, s, c] of [[406, 158, 1.571, [12.2, 2.44, 2.6], [0.42, 0.13, 0.11]], [403, 180.6, 0.35, [7, 3, 2.9], WHITE], [402, 191.2, 0, [7.4, 2.4, 2.7], WHITE], [399, 197.6, 0, [14, 2.44, 2.6], RUST], [396.8, 201.8, 0, [13.6, 2.6, 2.9], WHITE], [396, 205.4, 0, [14, 2.6, 2.9], WHITE], [396, 211.4, 0, [13.6, 4.4, 2.2], [0.46, 0.5, 0.48]], [404.8, 204, 1.571, [9.6, 2.4, 2.4], [0.36, 0.45, 0.54]], [376, 223, 0, [12.2, 2.44, 2.6], RUST], [377, 229.8, 0, [13.6, 2.5, 2.8], WHITE], [404.6, 226, 1.66, [12.2, 2.44, 2.6], [0.74, 0.55, 0.2]]]) box(X, x, z, t, s, c);
  { const [x, z] = at(X, 405.4, 60.4), y = elevAt(X.T, x, z); X.main.lathe([[16, -4], [16, 44], [9, 50], [0, 50]], 14, [0.7, 0.7, 0.66], RIBBED, x, y, z); X.rec.c.push([x, z, 16]); } // the water tank
  for (const [x, z] of [[188.4, 173], [180, 178.4], [173.4, 183.2], [167, 187.8]]) { const p = [x - 1.9 + 1.3, z + 1.1 + 0.5], q = [x + 1.9 + 1.3, z - 1.3 + 0.5]; benches(X, p, q, 1, 4, 0.35); }
  pits(X);
}

/** Creosote and saltbush all around, none where it is driven and raked: as thick as on the aerial near the fence, fewer and larger ones further out and on the hills. Three trees that somebody waters. */
export function growGrange(X) {
  const { T, main, site: { L } } = X, land = T.circuit.map, dist = (u, v) => Math.hypot(Math.max(38 - u, 0, u - 414), Math.max(8 - v, 0, v - 238));
  const wild = (u, v, x, z) => !(u > 38 && u < 414 && v > 8 && v < 238) && !bare(u, v) && [[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20]].every(([a, b]) => land.at(x + a, z + b) === 0);
  const bush = (u, v, i, j) => { const big = hash(i, j, 64), creosote = hash(i, j, 65) < 0.62, g = 0.85 + 0.3 * hash(i, j, 66); return { creosote, g, big, tall: creosote ? 0.9 + 1.1 * big * big : 0.4 + 0.6 * big }; };
  /** All bushes whose distance from the fence lies between `from` and `to`, one for each square of `step` meters or fewer. */
  const sow = (step, from, to, share, put) => {
    for (let i = Math.floor((38 - to) / step); i < (414 + to) / step; i++) for (let j = Math.floor((8 - to) / step); j < (238 + to) / step; j++) {
      const u = step * (i + hash(i, j, 61)), v = step * (j + hash(i, j, 62)), d = dist(u, v); if (d < from || d >= to) continue;
      const [x, z] = L(u, v); if (hash(i, j, 63) < share(d) * clamp(0.4 + 1.2 * patches(x / 420, z / 420, 44), 0, 1) && wild(u, v, x, z)) put(x, z, bush(u, v, i, j), d);
    }
  };
  const grown = (x, z, { creosote, g, big, tall }, d) => { const k = d < 130 ? 1 : 1.1 + d / 900; X.trees.push({ x, y: elevAt(T, x, z) - 0.05 * tall * M, z, kind: creosote ? 'coyotebrush' : 'sage', tall: tall * k * M, turn: big * 40, tint: creosote ? [1.32 * g, 1.08 * g, 0.92 * g, 0.18] : [1.45 * g, 1.24 * g, 1.08 * g, 0.2], bush: true, seen: d < 130 ? 4000 : 1e9 }); }; // the further, the fewer and larger
  const heap = (x, z, { creosote, g, big, tall }, d) => { // without the pictures of plants
    const k = 1.1 + d / 650, r = (0.5 + 0.35 * tall) * k * M, h = tall * k * 0.8 * M, turn = big * 1.5, c = creosote ? [0.24 * g, 0.235 * g, 0.12 * g] : [0.36 * g, 0.34 * g, 0.24 * g], top = [x + r * 0.2, h, z - r * 0.1], foot = [0, 1, 2].map(q => { const a = turn + q * 2.094; return [x + r * Math.cos(a), -0.6, z + r * Math.sin(a)]; });
    for (let q = 0; q < 3; q++) { const a = turn + q * 2.094 + 1.047; main.tri(foot[q], top, foot[(q + 1) % 3], c, PLAIN, [Math.cos(a) * 0.7, 0.7, Math.sin(a) * 0.7]); }
  }, put = X.groves ? grown : heap;
  if (X.groves) sow(5.8, 0, 130, () => 0.95, put);
  sow(8.4, X.groves ? 130 : 0, 420, d => 0.95 - d / 700, put); sow(17, 420, 1100, () => 0.85, put); sow(42, 1100, 2400, () => 0.85, put);
  if (!X.groves) { X.chunks.add(main.a, T); main.a.length = 0; }
  for (const [u, v, h, kind] of [[354, 66, 5.2, 'liveoak'], [325, 115.4, 5.3, 'liveoak'], [131, 210.6, 5.2, 'liveoak']]) { const [x, z] = L(u + 1.3, v + 0.5); X.trunks.push([x, z, 2]); if (X.groves) X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind, tall: h * M, turn: u, tint: [1.2, 1.2, 1, 0] }); }
}
