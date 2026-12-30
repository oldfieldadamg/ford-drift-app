// The buildings of MotorLand SP (motorland.js): the club house with its green roof, the timekeeper's hut, the prefab, the workshop, containers, and the barns across the lane. Sizes from the aerial photo, heights from the drone photo and films (docs/motorland.md).
import { elevAt } from '../../physics/terrain.js';
import { hash } from './woods.js';
import { frame, M } from './yard-pieces.js';
import { WHITE, ZINC, tire } from './motorland-kit.js';

const PLAIN = 0, FLAT = 6, CONCRETE = 7, METAL = 10, SHEET = 17, PLASTER = 18;
const tint = (c, k) => c.map(v => v * k), TEAL = [0.24, 0.59, 0.54], CREAM = [0.72, 0.68, 0.58], GREY = [0.42, 0.42, 0.41], DARK = [0.055, 0.06, 0.07], PANE = [0.1, 0.13, 0.15], ROOFWHITE = [0.95, 0.95, 0.93], RED = [0.5, 0.08, 0.06];

/** A building from its corners on the map, listed clockwise: u from the first to the second, v from the first to the last. floor: metres of its floor above the highest ground. Returns { F: main shapes, S: small ones, L, W, low: the lowest ground, both in metres }. */
function onMap(X, near, q, floor = 0.1) {
  const { T, main, rec } = X, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [w, e, n, s] = [mid(q[0], q[3]), mid(q[1], q[2]), mid(q[0], q[1]), mid(q[3], q[2])], dx = e[0] - w[0], dz = e[1] - w[1], L = Math.hypot(dx, dz) / M, turn = -Math.atan2(dz, dx), W = Math.hypot(s[0] - n[0], s[1] - n[1]) / M, c = mid(w, e);
  const o = [c[0] - Math.cos(turn) * L / 2 * M - Math.sin(turn) * W / 2 * M, c[1] + Math.sin(turn) * L / 2 * M - Math.cos(turn) * W / 2 * M], ys = [...q, c].map(p => elevAt(T, ...p)), y = Math.max(...ys) + 0.3 + floor * M;
  rec.b.push([c[0], c[1], L / 2 * M, W / 2 * M, turn]);
  return { F: frame(main, ...o, y, turn), S: frame(near, ...o, y, turn), L, W, low: (Math.min(...ys) - y) / M - 0.3 };
}
/** A window in a wall that stands at v (side 1: looks toward +v, -1: toward -v), or at u with `end`. */
function pane({ F, S }, a0, a1, h0, h1, at, side, { end = false, frameC = [0.62, 0.63, 0.63], glass = PANE, split = 1 } = {}) {
  const put = (G, x0, x1, o0, o1, y0, y1, col, m) => (end ? G.block(at + side * o0, at + side * o1, x0, x1, y0, y1, col, m) : G.block(x0, x1, at + side * o0, at + side * o1, y0, y1, col, m));
  put(F, a0, a1, -0.02, 0.03, h0, h1, glass, METAL); for (const [x0, x1, y0, y1] of [[a0 - 0.05, a1 + 0.05, h1, h1 + 0.06], [a0 - 0.05, a1 + 0.05, h0 - 0.06, h0], [a0 - 0.05, a0, h0, h1], [a1, a1 + 0.05, h0, h1]]) put(S, x0, x1, 0, 0.06, y0, y1, frameC, METAL);
  for (let k = 1; k <= split; k++) { const x = a0 + (a1 - a0) * k / (split + 1); put(S, x - 0.02, x + 0.02, 0, 0.05, h0, h1, frameC, METAL); }
}
/** A flat or slanted roof sheet of ribbed metal over a box, with its edge. h0 at v = 0, h1 at v = W. */
function lid({ F, L, W }, h0, h1, colour, over = 0.25, m = SHEET) {
  const k = (h1 - h0) / W, at = v => h0 + k * v, [a, b, c, d] = [-over, L + over, -over, W + over], n = [0, -k, 1];
  F.face([[a, c, at(c)], [b, c, at(c)], [b, d, at(d)], [a, d, at(d)]], colour, m, n); F.face([[a, c, at(c) - 0.12], [b, c, at(c) - 0.12], [b, d, at(d) - 0.12], [a, d, at(d) - 0.12]], tint(colour, 0.6), PLAIN, n.map(v => -v));
  for (const [p, q, s] of [[[a, c], [b, c], [0, -1, 0]], [[a, d], [b, d], [0, 1, 0]], [[a, c], [a, d], [-1, 0, 0]], [[b, c], [b, d], [1, 0, 0]]]) F.face([[...p, at(p[1]) - 0.12], [...q, at(q[1]) - 0.12], [...q, at(q[1])], [...p, at(p[1])]], tint(colour, 0.92), PLAIN, s);
}
/** Four walls up to a slanted roof. */
function walls({ F, L, W, low }, h0, h1, colour, m = PLASTER, open = []) {
  for (const [name, q, n] of [['n', [[0, 0, low], [L, 0, low], [L, 0, h0], [0, 0, h0]], [0, -1, 0]], ['s', [[0, W, low], [L, W, low], [L, W, h1], [0, W, h1]], [0, 1, 0]], ['w', [[0, 0, low], [0, W, low], [0, W, h1], [0, 0, h0]], [-1, 0, 0]], ['e', [[L, 0, low], [L, W, low], [L, W, h1], [L, 0, h0]], [1, 0, 0]]]) if (!open.includes(name)) F.face(q, colour, m, n);
}

/** The club house. u runs south along it, v from the course (east) to the car park (west). */
export function clubHouse(X, near, corners) {
  const B = onMap(X, near, corners, 0.05), { F, S, L, W, low } = B, G = 26.5, T = 3.5, EAVE = 4.75, RIDGE = 7.5, mid = (T + W) / 2, white = [0.93, 0.92, 0.89];
  // walls: the upper floor stands back behind a terrace toward the course
  F.face([[0, W, low], [L, W, low], [L, W, 4.3], [0, W, EAVE]], white, PLASTER, [0, 1, 0]);
  F.face([[0, T, low], [0, W, low], [0, W, EAVE], [0, T, EAVE]], CREAM, PLASTER, [-1, 0, 0]); F.face([[0, T, EAVE], [0, W, EAVE], [0, mid, RIDGE - 0.1], [0, mid, RIDGE - 0.1]], CREAM, PLASTER, [-1, 0, 0]);
  F.face([[0, T, 2.4], [G, T, 2.4], [G, T, EAVE], [0, T, EAVE]], white, PLASTER, [0, -1, 0]); F.face([[0, 0, low], [L, 0, low], [L, 0, 2.3], [0, 0, 2.3]], tint(CREAM, 0.92), SHEET, [0, -1, 0]); F.face([[0, 0, low], [0, T, low], [0, T, 2.3], [0, 0, 2.3]], CREAM, PLASTER, [-1, 0, 0]);
  F.block(-0.05, G, -0.12, T, 2.28, 2.42, [0.66, 0.65, 0.61], CONCRETE); F.face([[G, 0, 2.3], [L, 0, 2.3], [L, 0, 4.2], [G, 0, 4.7]], white, PLASTER, [0, -1, 0]); F.face([[G, 0, 2.4], [G, T, 2.4], [G, T, 4.7], [G, 0, 4.7]], white, PLASTER, [-1, 0, 0]);
  // the checkered band under the eaves, as on a finish flag
  for (let k = 0; k < Math.floor((G - 1) / 0.6); k++) for (let r = 0; r < 3; r++) if ((k + r) % 2) S.face([[0.5 + k * 0.6, T - 0.015, 2.75 + r * 0.6], [1.1 + k * 0.6, T - 0.015, 2.75 + r * 0.6], [1.1 + k * 0.6, T - 0.015, 3.35 + r * 0.6], [0.5 + k * 0.6, T - 0.015, 3.35 + r * 0.6]], [0.05, 0.05, 0.055], PLAIN, [0, -1, 0]);
  for (const [a, b] of [[5.2, 7], [12, 13.8], [19, 20.8]]) pane(B, a, b, 2.9, 4.1, T, -1); F.block(9.4, 10.3, T - 0.05, T, 2.42, 4.4, GREY, METAL);
  // the roof: a gable along the house, and south of it a plane that falls to the eaves
  const e = T - 0.55, w = W + 0.5, u0 = -0.55, slope = (RIDGE - EAVE) / (mid - e), plane = (q, n, col = TEAL) => { F.face(q, col, SHEET, n); F.face(q.map(([u, v, h]) => [u, v, h - 0.1]), [0.3, 0.29, 0.27], PLAIN, n.map(k => -k)); };
  plane([[u0, e, EAVE], [G, e, EAVE], [G, mid, RIDGE], [u0, mid, RIDGE]], [0, -slope, 1]); plane([[u0, mid, RIDGE], [G, mid, RIDGE], [G, w, EAVE], [u0, w, EAVE]], [0, slope, 1]);
  const S0 = [L + 0.5, -0.5, 4.2], S1 = [L + 0.5, w, 4.2], n = [(RIDGE - 4.2) / (L - G), 0, 1.6];
  plane([[G, mid, RIDGE - 0.12], S0, S1, S1], n); plane([[G, mid, RIDGE - 0.12], S1, [G, w, EAVE - 0.05], [G, w, EAVE - 0.05]], [0.2, slope, 1]); plane([[G, mid, RIDGE - 0.12], S0, [G, -0.5, EAVE - 0.05], [G, -0.5, EAVE - 0.05]], [0.15, -0.28, 1], tint(TEAL, 0.96));
  const trim = [0.5, 0.62, 0.56]; F.bar([u0, mid, RIDGE + 0.02], [G + 0.05, mid, RIDGE + 0.02], 0.2, trim, METAL); for (const u of [u0, G + 0.02]) for (const v of [e, w]) F.bar([u, v, EAVE], [u, mid, RIDGE], 0.12, trim, METAL); for (const v of [e, w]) F.bar([u0, v, EAVE - 0.06], [v === w ? L + 0.5 : G, v, v === w ? 4.2 : EAVE - 0.06], 0.12, [0.66, 0.68, 0.66], METAL);
  for (let u = 1.5; u < G; u += 5.8) S.bar([u, w - 0.02, EAVE - 0.1], [u, W + 0.06, low], 0.07, [0.6, 0.6, 0.58], METAL);
  // west: four dark windows high up in the white wall
  for (const u of [3.2, 10.2, 16.6, 22.8]) pane(B, u, u + 1.25, 2.55, 3.95, W, 1, { split: 2 });
  // north: two tall windows under the gable, a door
  for (const v of [mid - 2.1, mid + 0.8]) pane(B, v, v + 1.3, 3.4, 5.3, 0, -1, { end: true, split: 1, glass: [0.05, 0.055, 0.06] }); F.block(-0.04, 0, W - 4.2, W - 3.2, 0, 2.05, GREY, METAL); S.block(-0.5, -0.02, 6.2, 7, 5.6, 6, GREY, METAL);
  // south, where people meet: a grey band, two shutters, one half open, doors, a sign, a ledge of light
  F.face([[L, 0, low], [L, W, low], [L, W, 4.2], [L, 0, 4.2]], CREAM, PLASTER, [1, 0, 0]); F.block(L, L + 0.03, 0.1, W - 0.1, 0, 0.95, GREY, CONCRETE);
  for (const [v, h] of [[3.2, 0], [8.2, 1.5]]) { F.block(L + 0.01, L + 0.05, v, v + 3.9, 0, 3.1, DARK); F.block(L + 0.03, L + 0.12, v, v + 3.9, h, 3.1, [0.5, 0.5, 0.49], SHEET); F.block(L, L + 0.32, v - 0.05, v + 3.95, 3.05, 3.42, tint(GREY, 1.1), METAL); for (let k = 0; k < 12; k++) if (h + k * 0.26 < 3.05) S.block(L + 0.12, L + 0.135, v, v + 3.9, h + k * 0.26, h + k * 0.26 + 0.02, [0.3, 0.3, 0.3], METAL); }
  for (const v of [13.4, 14.4]) F.block(L, L + 0.05, v, v + 0.94, 0.05, 2.1, [0.5, 0.53, 0.54], METAL); pane(B, 0.6, 2.4, 1.1, 2.1, L, 1, { end: true });
  // the white steel stair at the corner toward the course, tires under it
  const st = G + 1, steps = 13; for (let k = 0; k < steps; k++) S.block(st + 0.25 * k, st + 0.25 * k + 0.26, -1.15, -0.2, 2.36 - k * 0.185, 2.4 - k * 0.185, WHITE, METAL); for (const v of [-1.18, -0.17]) { F.bar([st, v, 2.28], [st + 3.3, v, 0], 0.12, WHITE, METAL, 4); F.bar([st, v, 3.3], [st + 3.3, v, 1], 0.045, WHITE, METAL, 4); for (const k of [0, 0.33, 0.66, 1]) S.bar([st + 3.3 * k, v, 2.3 - 2.3 * k], [st + 3.3 * k, v, 3.3 - 2.3 * k], 0.04, WHITE, METAL, 4); }
  F.block(st - 1.6, st, -1.2, 0, 2.3, 2.42, WHITE, METAL); for (const u of [st - 1.5, st - 0.1]) S.bar([u, -1.12, low], [u, -1.12, 2.3], 0.09, WHITE, METAL); for (let k = 0; k < 9; k++) { const p = F.P(st + 0.2 + (k % 3) * 0.66, -0.65, low + 0.05); tire(F.mesh, p[0], p[1] + Math.floor(k / 3) * 2.05, p[2]); }
  for (const h of [0.55, 1.05]) F.bar([0, -0.06, 2.42 + h], [G - 0.7, -0.06, 2.42 + h], 0.045, WHITE, METAL, 4); for (let u = 0; u <= G - 0.7; u += 2.15) F.bar([u, -0.06, 2.42], [u, -0.06, 3.47], 0.045, WHITE, METAL, 4); // the railing of the terrace, from where they judge
  return B;
}

/** A prefab with windows on named sides. windows: [side, from, to, h0, h1], side n, s, w, e as walls() has them. */
function prefab(X, near, q, { h0 = 2.6, h1 = 2.75, wall = ROOFWHITE, roof = ROOFWHITE, posts, windows = [], doors = [], over = 0.2, floor = 0.15, band, m = PLAIN } = {}) {
  const B = onMap(X, near, q, floor), { F, S, L, W, low } = B; walls(B, h0, h1, wall, m); lid(B, h0 + 0.1, h1 + 0.1, roof, over);
  const spot = side => ({ n: [0, -1, false], s: [W, 1, false], w: [0, -1, true], e: [L, 1, true] })[side];
  for (const [side, a, b, y0, y1] of windows) { const [at, s, end] = spot(side); pane(B, a, b, y0, y1, at, s, { end }); }
  for (const [side, a, b] of doors) { const [at, s, end] = spot(side), o = at + s * 0.04; if (end) F.block(at, o, a, b, 0.02, 2.02, [0.55, 0.57, 0.58], METAL); else F.block(a, b, at, o, 0.02, 2.02, [0.55, 0.57, 0.58], METAL); }
  if (posts) for (const [u, v] of [[0, 0], [L, 0], [0, W], [L, W], ...(L > 4.5 ? [[L / 2, 0], [L / 2, W]] : [])]) F.block(u - 0.06, u + 0.06, v - 0.06, v + 0.06, low, h0 + 0.05, posts, METAL);
  if (posts) for (const h of [0.02, Math.min(h0, h1) - 0.08]) { for (const v of [-0.015, W + 0.015]) F.block(0, L, v - 0.03, v + 0.03, h, h + 0.12, posts, METAL); for (const u of [-0.015, L + 0.015]) F.block(u - 0.03, u + 0.03, 0, W, h, h + 0.12, posts, METAL); }
  if (band) S.block(-0.02, L + 0.02, -0.02, W + 0.02, 0.9, 1.05, band, FLAT);
  return B;
}

export function huts(X, near, H) {
  const { main } = X, out = [];
  // the timekeeper's hut at the pit wall: white with a passage, its front room under a blue roof
  { const B = prefab(X, near, H.timing, { h0: 2.9, h1: 2.9, windows: [['s', 1.6, 3.6, 1.0, 2.0], ['w', 3.4, 5.2, 1.0, 2.0]], doors: [['s', 0.4, 1.25]], posts: [0.7, 0.71, 0.7] }), { F } = B; F.block(-0.03, 0.02, 0.4, 2.7, 0, 2.25, DARK); out.push(B); }
  { const B = prefab(X, near, H.blue, { h0: 3.05, h1: 3.05, roof: [0.1, 0.27, 0.5], windows: [['e', 0.5, 4.6, 1.05, 2.3], ['n', 0.6, 3.0, 1.05, 2.3], ['s', 0.6, 3.0, 1.05, 2.3]], over: 0.35 }), { F, S, L } = B; for (const v of [1.2, 3.4]) S.block(L + 0.36, L + 0.5, v, v + 0.5, 2.55, 2.95, [0.2, 0.21, 0.22], METAL); F.bar([L - 0.3, 0.3, 3.1], [L - 0.3, 0.3, 5.4], 0.05, ZINC, METAL); }
  prefab(X, near, H.prefab, { h0: 3.0, h1: 3.0, windows: [['w', 1.7, 3.2, 1.1, 2.0], ['s', 1.2, 3, 1.1, 2], ['n', 3, 5, 1.1, 2]], doors: [['w', 4.2, 5.05]], over: 0.05, floor: 0.35 });
  prefab(X, near, H.cabin, { h0: 2.6, h1: 2.6, posts: [0.12, 0.3, 0.56], windows: [['n', 0.6, 2.4, 0.95, 2], ['w', 0.8, 2.9, 0.95, 2], ['w', 3.5, 5.6, 0.95, 2]], doors: [['s', 1, 1.8]], over: 0.02 });
  { const q = H.north, half = i => [(q[i][0] + q[i === 0 ? 3 : 2][0]) / 2, (q[i][1] + q[i === 0 ? 3 : 2][1]) / 2], [a, b] = [half(0), half(1)]; prefab(X, near, [q[0], q[1], [b[0], b[1] - 0.6], [a[0], a[1] - 0.6]], { h0: 2.55, h1: 2.55, posts: RED, windows: [['n', 1, 3, 1, 2], ['n', 4.2, 6.2, 1, 2]], over: 0 }); prefab(X, near, [[a[0], a[1] + 0.6], [b[0], b[1] + 0.6], q[2], q[3]], { h0: 2.55, h1: 2.55, posts: RED, windows: [['w', 0.6, 2, 1, 2]], over: 0 }); } // two containers with red frames side by side
  { const B = prefab(X, near, H.grey, { h0: 3.0, h1: 3.6, wall: [0.78, 0.77, 0.74], roof: [0.27, 0.28, 0.3], windows: [['w', 0.6, 1.6, 1.2, 2.2], ['w', 2.2, 3.2, 1.2, 2.2], ['s', 1, 2.6, 1.2, 2.2]], doors: [['n', 4.6, 5.5]], over: 0.4 }), { F, L, W, low } = B; F.block(-0.03, L + 0.03, -0.03, W + 0.03, low, 0.55, [0.55, 0.54, 0.5], CONCRETE); }
  // the workshop: a white roof high over it, open toward the car park, full of parts
  { const B = onMap(X, near, H.workshop, 0.05), { F, S, L, W, low } = B; walls(B, 4.3, 3.7, [0.62, 0.62, 0.59], SHEET, ['n']); lid(B, 4.4, 3.8, ROOFWHITE, 0.55); F.block(L * 0.62, L, -0.02, 0.05, low, 4.3, [0.62, 0.62, 0.59], SHEET); for (let k = 0; k <= 4; k++) F.block(k * L * 0.62 / 4 - 0.08, k * L * 0.62 / 4 + 0.08, 0, 0.16, low, 4.35, tint(ZINC, 0.75), METAL); F.block(0, L * 0.62, 0, 0.12, 4.0, 4.3, tint(ZINC, 0.7), METAL); F.face([[0, 0, 0.02], [L, 0, 0.02], [L, W, 0.02], [0, W, 0.02]], [0.33, 0.32, 0.31], CONCRETE, [0, 0, 1]);
    for (let k = 0; k < 26; k++) { const a = hash(k, 1, 61), b = hash(k, 2, 61), c = hash(k, 3, 61), u = 0.5 + a * (L * 0.6 - 1.2), v = 0.6 + b * (W - 2), col = [[0.5, 0.08, 0.06], [0.1, 0.2, 0.45], [0.75, 0.75, 0.72], [0.3, 0.3, 0.3], [0.65, 0.5, 0.12]][Math.floor(c * 4.99)], h = 0.3 + 1.2 * hash(k, 4, 61); S.block(u, u + 0.4 + c * 0.9, v, v + 0.35 + a * 0.7, 0.02, h, col, c > 0.5 ? METAL : PLAIN); }
    for (let k = 0; k < 24; k++) { const p = F.P(L * 0.66 + (k % 4) * 0.68, W + 0.45 + Math.floor(k / 16) * 0.68, low + 0.05); if (hash(k, 5, 1) > 0.2) tire(main, p[0], p[1] + (Math.floor(k / 4) % 4) * 2.05, p[2]); }
    F.block(-0.05, L * 0.35, W * 0.3, W * 0.34, 2.2, 2.24, [0.4, 0.3, 0.18]); }
  // across the lane: the barn with a white roof, the round one of a farm shed, its yard
  { const B = onMap(X, near, H.barn, 0), { W } = B; walls(B, 4.4, 3.6, [0.5, 0.46, 0.4], SHEET); lid(B, 4.5, 3.7, ROOFWHITE, 0.6); for (const u of [1.2, 4.6]) B.F.block(u, u + 2.6, W, W + 0.05, 0, 2.8, [0.3, 0.28, 0.26], SHEET); }
  { const B = onMap(X, near, H.arch, 0), { F, L, W, low } = B, n = 10, H0 = 3.6, at = k => { const t = Math.PI * k / n; return [W / 2 - Math.cos(t) * W / 2 * 1.02, Math.sin(t) ** 0.72 * H0]; };
    for (let k = 0; k < n; k++) { const [v0, y0] = at(k), [v1, y1] = at(k + 1), t = Math.PI * (k + 0.5) / n; F.face([[0, v0, y0 || low], [L, v0, y0 || low], [L, v1, y1 || low], [0, v1, y1 || low]], ROOFWHITE, SHEET, [0, -Math.cos(t), Math.sin(t)]); for (const [u, s] of [[0, -1], [L, 1]]) F.face([[u, v0, 0], [u, v1, 0], [u, v1, y1], [u, v0, y0]], s < 0 ? [0.4, 0.34, 0.27] : [0.3, 0.52, 0.42], SHEET, [s, 0, 0]); } }
  return out;
}

/** The little roof on posts at the south hairpin, where they stand and watch. */
export function lookout(X, near, [x, z], turn) {
  const y = elevAt(X.T, x, z) + 0.3, F = frame(X.main, x, z, y, turn), S = frame(near, x, z, y, turn), a = 2.65, b = 2.1, k = (3.1 - 2.6) / (2 * b);
  F.face([[-a, -b, 2.6], [a, -b, 2.6], [a, b, 3.1], [-a, b, 3.1]], ROOFWHITE, SHEET, [0, -k, 1]); F.face([[-a, -b, 2.52], [a, -b, 2.52], [a, b, 3.02], [-a, b, 3.02]], tint(ROOFWHITE, 0.6), PLAIN, [0, k, -1]);
  for (const u of [-a + 0.3, 0, a - 0.3]) for (const [v, h] of [[-b + 0.3, 2.6], [b - 0.3, 3.0]]) F.bar([u, v, -0.4], [u, v, h], 0.09, [0.34, 0.35, 0.36], METAL); F.block(-a + 0.25, a - 0.25, -b + 0.2, b - 0.2, 0.0, 0.14, [0.36, 0.27, 0.18]);
  for (const h of [0.55, 1.05]) F.bar([-a + 0.3, b - 0.3, h], [a - 0.3, b - 0.3, h], 0.05, [0.34, 0.35, 0.36], METAL, 4); S.block(-a + 0.5, a - 0.5, -b + 0.4, -b + 0.8, 0.45, 0.5, [0.42, 0.32, 0.2]); for (const u of [-1.6, 1.6]) S.block(u, u + 0.08, -b + 0.42, -b + 0.78, 0.14, 0.45, [0.3, 0.3, 0.3]);
  for (const s of [-1, 1]) F.face([[s * (a - 0.3), -b + 0.3, 0.2], [s * (a - 0.3), b - 0.3, 0.2], [s * (a - 0.3), b - 0.3, 1.6], [s * (a - 0.3), -b + 0.3, 1.6]], [0.42, 0.5, 0.55], SHEET, [s, 0, 0]);
  X.rec.b.push([x, z, (a - 0.2) * M, (b - 0.2) * M, turn]);
}
/** The container the drivers rent, white, with a window. p: [x, z, long, wide, turn] in units. */
export function box(X, near, [x, z, long, wide, turn]) { const c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [x + c * u + s * v, z - s * u + c * v], a = long / 2, b = wide / 2; return prefab(X, near, [at(-a, -b), at(a, -b), at(a, b), at(-a, b)], { h0: 2.6, h1: 2.6, over: 0.02, windows: [['s', 1, 2.4, 1.1, 2]], doors: [['s', 3.4, 4.3]], posts: [0.7, 0.71, 0.7] }); }
