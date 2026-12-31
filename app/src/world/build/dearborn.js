// Ford's proving ground in Dearborn: what is painted on its asphalt and what stands around, from T.circuit.site (tools/circuits/ddc.py, traced in the laser scan of 2017).
// What is measured and what is our own choice: docs/ddc.md. Called by circuit.js, which draws land, asphalt, lap, walls, trees and the other buildings. Places are in meters, x east and z south of the middle of the map.
import { pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd, parkCar } from './capture.js';
import { SMALL } from './chunks.js';
import { BLOCK, FRAME, M, METAL, NIGHT, PANE, PLAIN, RIBBED, frame, framed } from './garages.js';
import { MeshB } from './mesh.js';
import { hash, patches } from './woods.js';

const ASPHALT = 12, PAINT = 8, GLASS = 4, CAST = 0, BRICK = 18, WHITE = [0.8, 0.8, 0.77], WALL = [0.7, 0.69, 0.66], TRIM = [0.2, 0.21, 0.23], LEAST = 0.3;
export const pale = (T, x, z) => { const { x0, z0, G, nx, nz, d } = T.circuit.grounds, i = clamp(Math.round((x - x0) / G), 0, nx - 1), j = clamp(Math.round((z - z0) / G), 0, nz - 1); return parseInt(d[j * nx + i], 36); };
/** The color of asphalt or concrete that looks so bright to the laser (0 to 35): fresh asphalt is nearly black, old gray, concrete pale. */
const colourOf = v => { const g = clamp(0.2 + v * 0.0125, 0.2, 0.37) + clamp((v - 12) / 8, 0, 1) * 0.2, warm = clamp((v - 11) / 6, 0, 1) * 0.02; return [g + warm, g, g * 1.015 - warm * 1.6]; };

/** The stripes of a line that is packed as quarter units, each point from the one before. */
const unpack = f => { const out = [[f[0] / 4, f[1] / 4]]; for (let i = 2; i < f.length; i += 2) out.push([out.at(-1)[0] + f[i] / 4, out.at(-1)[1] + f[i + 1] / 4]); return out; };

export function openDearborn(X) {
  const { T } = X, { site } = T.circuit, [ox, oz] = site.o, L = (x, z) => [ox + x * M, oz + z * M];
  X.site = { ...site, L }; X.boards = []; X.near = new MeshB();
  X.pave = (x, z) => { const worn = 0.94 + 0.12 * patches(x / 170, z / 170, 31); return colourOf(pale(T, x, z)).map(v => v * worn); };
}

/** A painted line whose pieces meet without gaps. */
export function strip(X, line, broad, y = 0.62, c = WHITE, m = PAINT) {
  const n = line.length, side = line.map((p, i) => { const wide = broad.call ? broad(i / (n - 1)) : broad, a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * wide / 2, (b[0] - a[0]) / l * wide / 2]; });
  for (let i = 1; i < n; i++) { const [a, b, p, q] = [line[i - 1], line[i], side[i - 1], side[i]]; X.main.quad([a[0] - p[0], y, a[1] - p[1]], [b[0] - q[0], y, b[1] - q[1]], [b[0] + q[0], y, b[1] + q[1]], [a[0] + p[0], y, a[1] + p[1]], c, m, [0, 1, 0]); }
}
export const fine = (a, b, most = 6) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / most)); return Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };

/** Flat things, for flush() to lift onto the ground. */
export function layDearborn(X) {
  const { site } = X, { L } = site, line = (l, w) => l.slice(1).forEach((b, i) => strip(X, fine(l[i], b).map(p => L(...p)), w));
  for (const [ends, tones] of site.lanes) { // the lanes of test surfaces, each its own mix of asphalt and concrete
    const [a, b] = pairs(ends), n = tones.length, P = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (let k = 0; k < n; k++) strip(X, [P(k), P(k + 0.5), P(k + 1)], 3.6 * M, 0.2, colourOf(parseInt(tones[k], 36)), ASPHALT);
  }
  for (const f of site.edges) strip(X, unpack(f), 1.2);
  for (const f of site.dash) strip(X, unpack(f), 1.3);
  for (const f of site.marks) strip(X, unpack(f), 2);
  for (const [x, z, r, a0 = 0, a1 = 6.2832] of site.rings) { const n = Math.ceil((a1 - a0) * r / 2.4); for (let i = 0; i < n; i++) { const P = k => { const a = a0 + (a1 - a0) * (i + k) / n; return L(x + Math.cos(a) * r, z + Math.sin(a) * r); }; strip(X, [P(0), P(0.35), P(0.7)], 1.2); } } // skid pads of 200 and 400 feet, painted in short dashes
  site.lines.forEach((l, k) => line(l, k > 4 ? 3 : 1.2));
  for (const [x0, z0, x1, z1, deep, wide] of site.bays) { const l = Math.hypot(x1 - x0, z1 - z0), u = [(x1 - x0) / l, (z1 - z0) / l], n = Math.floor(l / wide); for (let i = 0; i <= n; i++) { const a = [x0 + u[0] * i * wide, z0 + u[1] * i * wide]; line([a, [a[0] - u[1] * deep, a[1] + u[0] * deep]], 1.1); } }
  // light poles in the big lot and in front of the building
  X.byHand = true; // they stand on asphalt
  for (const [x, z, t] of [[283.8, -200, 0], [283.8, -181, 0], [301.5, -200, 0], [301.5, -181, 0], [320, -200, 0], [320, -181, 0], [146, -254.4, -1.57], [188, -253, -1.57], [214, -281, 1.57]]) {
    const { main } = X, [px, pz] = L(x, z), s = capBeg(X), c = [0.24, 0.24, 0.25]; main.lathe([[3, 0], [3, 7], [1, 7.4], [0.75, 88], [0, 88]], 6, c, METAL, px, 0, pz);
    for (const k of t ? [1] : [1, -1]) { const a = t || (k > 0 ? 0 : Math.PI); main.box(px + Math.cos(a) * 8, 87.4, pz - Math.sin(a) * 8, 15, 0.8, 1.2, c, METAL, a); main.box(px + Math.cos(a) * 15, 87, pz - Math.sin(a) * 15, 7, 1.1, 3.4, c, METAL, a); }
    capEnd(X, s, px, pz, 'light');
  }
  X.byHand = false;
}

/** Windows in a band, or doors of glass, with bars: from [a, b] to [a, b] on a wall that looks along n. */
export function panes(X, F, p, q, n, y0, y1, bars) {
  F.wall(p, q, y0, y1, PANE, GLASS, n, 0.04); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / bars)), P = t => [p[0] + (q[0] - p[0]) * t / l, p[1] + (q[1] - p[1]) * t / l];
  for (let k = 0; k <= m; k++) { const t = clamp(l * k / m - 0.04, 0, l - 0.08), g = P(t), h = P(t + 0.08); F.face([[...g, y0], [...h, y0], [...h, y1], [...g, y1]].map(([a, b, y]) => [a + n[0] * 0.09, b + n[1] * 0.09, y]), TRIM, PLAIN, [n[0], 0, n[1]], X.near); }
  for (const y of [y0, y1 - 0.08]) F.wall(p, q, y, y + 0.08, TRIM, PLAIN, n, 0.09);
}
/** A door for cars: gray slats, one row of panes. */
export function shutter(F, a0, a1, b, side, high) { F.wall([a0 - 0.15, b], [a1 + 0.15, b], -0.3, high + 0.15, TRIM, PLAIN, [0, side], 0.03); F.wall([a0, b], [a1, b], -0.3, high, [0.62, 0.64, 0.65], RIBBED, [0, side], 0.07); F.wall([a0 + 0.2, b], [a1 - 0.2, b], high * 0.55, high * 0.7, PANE, GLASS, [0, side], 0.1); }

/** The Product Review Center inside the half round of the handling course: the hall in the back, the low front toward the lot. Outline and heights are the scan's, how its walls look is our own. */
function reviewCenter(X) {
  const { L } = X.site, F = framed(X, L(180.7, -297), [0.9995, 0.032], 30, 32), low = -F.floor - 0.4, H = 6.2, E = 4.6; // u: east, v: south
  F.block(-14.2, 13.2, -15.8, 7, low, H, WALL, RIBBED, [0.8, 0.81, 0.82]); F.block(-15, 16.2, 7, 15.7, low, E, [0.66, 0.64, 0.6], BRICK, [0.76, 0.77, 0.78]);
  for (const [a0, a1, b0, b1, y] of [[-14.2, 13.2, -15.8, 7, H], [-15, 16.2, 7, 15.7, E]]) for (const [p, q, n] of [[[a0, b1], [a1, b1], [0, 1]], [[a0, b0], [a1, b0], [0, -1]], [[a0, b0], [a0, b1], [-1, 0]], [[a1, b0], [a1, b1], [1, 0]]]) F.wall(p, q, y - 0.35, y + 0.25, TRIM, PLAIN, n, 0.08);
  F.solid(-14.2, 13.2, -15.8, 7); F.solid(-15, 16.2, 7, 15.7);
  shutter(F, -13.6, -9.6, 15.7, 1, 3.6); // at the end of the drive
  panes(X, F, [-7.4, 15.7], [-2.6, 15.7], [0, 1], 0.05, 3.1, 1.2); panes(X, F, [-0.6, 15.7], [14.6, 15.7], [0, 1], 0.95, 2.9, 1.52); panes(X, F, [16.2, 8.4], [16.2, 14.4], [1, 0], 0.95, 2.9, 1.5);
  F.box(-8.2, -1.8, 15.7, 18.6, 3.25, 3.55, TRIM, PLAIN); for (const a of [-7.9, -2.1]) { F.box(a - 0.09, a + 0.09, 18.2, 18.4, low, 3.25, FRAME, METAL); X.rec.c.push([...F.flat(a, 18.3), 2]); }
  shutter(F, -12.5, -8, -15.8, -1, 4.4); shutter(F, -6, -1.5, -15.8, -1, 4.4); shutter(F, 0.5, 5, -15.8, -1, 4.4);
  for (const [n, a] of [[-1, -14.2], [1, 13.2]]) panes(X, F, [a, -13], [a, 5], [n, 0], 4.3, 5.4, 2);
  for (const [a, b, l, w, h] of [[-6, -6, 3.4, 2.2, 1.5], [5, -7, 3.4, 2.2, 1.5], [4, 11.2, 2.2, 1.6, 1.1]]) { const y = b > 7 ? E : H; F.box(a - l / 2, a + l / 2, b - w / 2, b + w / 2, y, y + h, [0.55, 0.57, 0.57], RIBBED); F.box(a - 0.7, a + 0.7, b - 0.7, b + 0.7, y + h, y + h + 0.15, [0.1, 0.1, 0.11], PLAIN); }
  // the wall that goes on to the east, and the terrace behind it
  F.block(16.2, 22.6, 15.4, 15.7, low, 2.4, [0.66, 0.64, 0.6], BRICK, TRIM); F.solid(16.2, 22.6, 15.4, 15.7);
  F.box(14, 16.4, 1.2, 4.4, -0.2, 1.3, [0.36, 0.39, 0.37], RIBBED); F.solid(14, 16.4, 1.2, 4.4);
  { const [x, z] = L(173.6, -277.9), y = elevAt(X.T, x, z), W = 1.9 * M, S = (u, v) => [x + u, y + v, z]; X.main.box(x, y + 7, z, W * 2, 13, 2.4, [0.5, 0.48, 0.44], BLOCK, 0); X.rec.b.push([x, z, W, 1.6, 0]); X.boards.push({ text: ['PRODUCT REVIEW', 'CENTER', 'blue'], corners: [S(-W * 0.92, 3), S(W * 0.92, 3), S(W * 0.92, 12), S(-W * 0.92, 12)].map(p => [p[0], p[1], p[2] + 1.5]), normal: [0, 0, 1] }); }
}
/** The control tower beside the black lake: eight sides, 11 m high, windows all around at the top. */
function tower(X) {
  const { main, rec, T, site: { L } } = X, [x, z] = L(369, -170.6), y0 = elevAt(T, x, z), ring = (r, y) => Array.from({ length: 9 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [x + Math.cos(a) * r * M, y0 + y * M, z + Math.sin(a) * r * M]; });
  const band = (r0, y0_, r1, y1, c, m) => { const p = ring(r0, y0_), q = ring(r1, y1); for (let i = 0; i < 8; i++) { const a = (i + 1) * Math.PI / 4, l = Math.hypot(y1 - y0_, r1 - r0) || 1; main.quad(p[i + 1], p[i], q[i], q[i + 1], c, m, [Math.cos(a) * (y1 - y0_) / l, (r0 - r1) / l, Math.sin(a) * (y1 - y0_) / l]); } }, lid = (r, y, c) => { const p = ring(r, y); for (let i = 0; i < 8; i++) main.tri(p[i + 1], p[i], [x, y0 + y * M, z], c, PLAIN, [0, 1, 0]); };
  band(3.5, -0.6, 3.5, 7.2, [0.7, 0.68, 0.64], BRICK); band(3.5, 7.2, 4.6, 7.6, TRIM, PLAIN); band(4.6, 7.6, 4.6, 8.5, [0.72, 0.72, 0.7], RIBBED); band(4.6, 8.5, 4.9, 10.5, PANE, GLASS); band(4.9, 10.5, 5.2, 10.6, TRIM, PLAIN); band(5.2, 10.6, 5.2, 11.2, [0.74, 0.74, 0.72], PLAIN); lid(5.2, 11.2, [0.7, 0.7, 0.7]);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; main.box(x + Math.cos(a) * 4.76 * M, y0 + 9.5 * M, z + Math.sin(a) * 4.76 * M, 1.2, 2 * M, 1.2, TRIM, PLAIN, -a); }
  main.lathe([[0.5, 0], [0.35, 48], [0, 48]], 5, [0.7, 0.71, 0.72], METAL, x, y0 + 11.2 * M, z); rec.c.push([x, z, 3.5 * M]);
}
/** The bridge on which the road from outside crosses both oval tracks: a curved deck on piers, closed at its inner end. */
function bridge(X) {
  const { main, rec, T, site } = X, f = site.bridge, P = []; for (let i = 0; i < f.length; i += 3) P.push([f[i], f[i + 2], f[i + 1]]);
  const n = P.length, side = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; }), at = (i, o, y) => [P[i][0] + side[i][0] * o * M, P[i][1] + y * M, P[i][2] + side[i][1] * o * M], grey = [0.6, 0.59, 0.56], dark = [0.42, 0.41, 0.39];
  const face = (i, o0, y0, o1, y1, c, m, nn) => { const q = [at(i, o0, y0), at(i + 1, o0, y0), at(i + 1, o1, y1), at(i, o1, y1)]; main.quad(...q, c, m, nn); };
  for (let i = 0; i < n - 1; i++) {
    const s = side[i]; face(i, -4.6, 0, 4.6, 0, [0.33, 0.33, 0.33], ASPHALT, [0, 1, 0]); face(i, -4.9, -1.3, 4.9, -1.3, dark, CAST, [0, -1, 0]);
    for (const k of [-1, 1]) { face(i, k * 4.9, -1.3, k * 4.9, 0.95, grey, CAST, [s[0] * k, 0, s[1] * k]); face(i, k * 4.6, 0, k * 4.6, 0.95, grey, CAST, [-s[0] * k, 0, -s[1] * k]); face(i, k * 4.6, 0.95, k * 4.9, 0.95, grey, CAST, [0, 1, 0]); }
    const mid = P[i], g = elevAt(T, mid[0], mid[2]), high = (mid[1] - g) / M;
    if (i % 4 === 2 && high > 2.5 && site.piers !== false && !X.onRoad(mid[0], mid[2], 10) && T.circuit.map.at(mid[0], mid[2]) !== 4) for (const o of [-3, 0, 3]) { const p = at(i, o, 0); main.lathe([[4.5, 0], [4.5, mid[1] - g - 1.2 * M]], 10, grey, CAST, p[0], g, p[2]); rec.c.push([p[0], p[2], 4.5]); }
  }
  const e = P[n - 1], t = side[n - 1]; main.box(e[0], elevAt(T, e[0], e[2]) + 5, e[2], 9.4 * M, 9, 4, [0.75, 0.74, 0.7], CAST, -Math.atan2(t[1], t[0])); rec.b.push([e[0], e[2], 4.7 * M, 3, -Math.atan2(t[1], t[0])]);
}
/** Who is parked where. */
function cars(X) {
  const { T, site: { L } } = X, rnd = mulberry(1951), COLOURS = [[0.05, 0.05, 0.06], [0.62, 0.64, 0.66], [0.86, 0.86, 0.85], [0.08, 0.2, 0.5], [0.36, 0.38, 0.4], [0.55, 0.05, 0.07], [0.07, 0.1, 0.22]], ours = ['ford_explorer_2020', 'mustang', 'f150_raptor_r', 'ford_mustang_mach1_2021', 'ford_explorer_2020', 'ford_bronco_4dr_2022', 'ford_crown_victoria_2005'];
  X.parked = []; let k = 0; const put = (id, x, z, a, c = COLOURS[Math.floor(rnd() * COLOURS.length)]) => { const [px, pz] = L(x + (rnd() - 0.5) * 0.3, z + (rnd() - 0.5) * 0.3); parkCar(X, { id, x: px, y: pz, z: elevAt(T, px, pz), a: a + (rnd() - 0.5) * 0.03, steer: 0, colour: c }, 24, 10); };
  for (const i of [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 20]) put(ours[k++ % ours.length], 131 + (i + 0.5) * 2.75, -259 + i * 0.11, i % 3 ? Math.PI / 2 : -Math.PI / 2); // in front of the building
  for (const i of [1, 2, 5, 8]) put(ours[(k++ * 3) % ours.length], 180 + (i + 0.5) * 2.75, -272.4, -Math.PI / 2);
  for (const [x, z] of [[268.1, -198.5], [268.1, -183.5], [286.7, -201.5], [286.7, -186.5], [281, -195.5], [281, -180.5], [304.4, -198.5], [304.4, -189.5], [298.8, -204], [322.8, -183.5], [317.2, -192.5]]) put(ours[(k++ * 5) % ours.length], x, z, rnd() < 0.5 ? 0 : Math.PI);
}

/** What stands level: at its own height and not lifted. */
export function raiseDearborn(X) {
  const { site: { L } } = X; X.rec.off++;
  reviewCenter(X); tower(X); bridge(X); cars(X);
  X.rec.off--; X.chunks.add(X.near.a, null, () => SMALL); X.near.a.length = 0;
  for (const [x, z, t] of [[174, -276.2, 1.2], [175.1, -275.6, -1.9], [152.6, -262, 0.4], [287, -190.4, 2.2]]) X.person(...L(x, z), 0, t, false); // a few engineers beside their cars
}
/** The trees beside the building, at their places and as tall as in the scan. */
export function growDearborn(X) {
  const { T, site: { L, trees } } = X;
  for (const [x, z, tall] of trees) {
    const p = L(x, z); X.trunks.push([...p, 2]);
    if (X.groves) X.trees.push({ x: p[0], y: elevAt(T, ...p) - 1, z: p[1], kind: tall > 4.3 ? 'crabapple' : 'birch', tall: tall * M, turn: hash(x, z, 5) * 6.283, tint: [1.1, 1.15, 1, 0] });
  }
}
