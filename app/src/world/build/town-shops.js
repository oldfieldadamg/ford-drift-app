// The shops along Woodward: rows of small units, each with its own awning, window, door and sign, as on the street photos (docs/woodward.md); signs on poles, a few houses one knows the street by, without names of real shops; and parked cars.
import { inPolygon, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp } from '../../physics/util.js';
import { CONCRETE, GLASS, M, METAL, PLAIN, SHOP_GLASS, STEEL, WHITE, board, free } from './town-kit.js';
import { hash } from './woods.js';

/** Invented, one line on the sign each, a second below it, and its colours. Any likeness to a real shop is a mistake. */
const SHOPS = [
  ['WHITEWALL DINER', 'Breakfast all day', 'red'], ['BIG CAM BURGERS', 'Shakes & fries', 'yellow'], ['FLATHEAD CONEY', 'Open late', 'red'], ['TWIN PIPES BBQ', 'Slow smoked', 'black'], ['OAK & VINE', 'Fresh market', 'green'], ['VINYL DEN', 'Records bought & sold', 'black'], ['GEARHEAD HOBBY', 'Model kits', 'blue'], ['MAPLE DENTAL', 'New patients welcome', 'white'],
  ['FOURTH GEAR', 'Coffee roasters', 'cream'], ['BLUE COMET', 'Dry cleaners', 'blue'], ['NORTH END CARPET', 'Floors since 1961', 'white'], ['ROYAL GLASS', 'Windows & mirrors', 'blue'], ['MOONLIGHT LANES', 'Bowling', 'black'], ['CHROME SHOP', 'Polish & plating', 'white'], ['LUCKY SPUR', 'Boots & shoes', 'cream'], ['PINE STREET BANK', 'Drive-thru', 'green'],
  ['SUNDAE CLUB', 'Ice cream', 'white'], ['MITTEN PHARMACY', 'Drive-thru', 'red'], ['OVERDRIVE AUDIO', 'Car stereo', 'black'], ['TORQUE FITNESS', '24 hours', 'yellow'], ['CORNER LAMP CO.', 'Lighting', 'cream'], ['PAWS & CO.', 'Pet supply', 'green'], ['GREAT LAKES TIRE', 'Alignment & brakes', 'yellow'], ['SILVER SPOON', 'Family dining', 'red'],
  ['NAIL STUDIO', 'Walk-ins welcome', 'white'], ['AVENUE CUTS', 'Barber', 'red'], ['SALON NORTH', 'Hair & color', 'black'], ['CORNER DELI', 'Carry-out & catering', 'red'], ['PIZZA GARAGE', 'By the slice', 'yellow'], ['SLEEP DEPOT', 'Mattresses', 'blue'], ['THE KEY MAN', 'Locks & keys', 'yellow'], ['TWELFTH FRET', 'Guitars', 'cream'],
  ['ROSE & FERN', 'Flowers', 'green'], ['PHONE FIXERS', 'Screens in an hour', 'blue'], ['LITTLE LANTERN', 'Chinese kitchen', 'red'], ['CEDAR GRILL', 'Mediterranean', 'green'], ['BIKE ANNEX', 'Sales & repair', 'white'], ['SUDS & CO.', 'Coin laundry', 'blue'], ['TAX CORNER', 'Year round', 'white'], ['MAIN SEAT', 'Upholstery', 'black'],
];
const FRONTS = [[0.5, 0.27, 0.2], [0.62, 0.42, 0.3], [0.74, 0.68, 0.57], [0.42, 0.24, 0.19], [0.82, 0.78, 0.68], [0.56, 0.5, 0.44], [0.68, 0.66, 0.63], [0.36, 0.2, 0.17], [0.8, 0.72, 0.55]];
const CLOTH = [[0.55, 0.09, 0.09], [0.07, 0.22, 0.16], [0.1, 0.16, 0.36], [0.1, 0.1, 0.11], [0.52, 0.12, 0.1], [0.42, 0.3, 0.16]], ALUMINIUM = [0.62, 0.63, 0.63], CREAM = [0.86, 0.82, 0.72];

/** Is this building a shop on the street: { edge: the wall that looks at the road most, edges: all that do }, or null. p: its outline. */
export function shopOf({ T, hw }, p, kind, turn) {
  if (kind === 1 || kind === 2) return null;
  const list = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5 * M) return;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, near = roadQuery(null, T, mx, mz, 1100), d = near.d - hw; if (!(d < 75 * M)) return;
    const r = T.pts[near.mi], nx = (b[1] - a[1]) / l * turn, nz = -(b[0] - a[0]) / l * turn, look = ((r[0] - mx) * nx + (r[1] - mz) * nz) / (near.d || 1); // 1: it faces the road
    if (look > 0.6) list.push({ i, d, score: l * look - d * 0.3 });
  });
  if (!list.length) return null;
  const best = list.reduce((v, e) => (e.score > v.score ? e : v));
  return { edge: best.i, edges: list.filter(e => e.d < best.d + 9 * M).map(e => e.i) };
}
export const frontOf = (x, z) => FRONTS[Math.floor(hash(x, z, 171) * FRONTS.length)];

/** A wall to draw on: P(u, y, out): u along it from its left end as one stands before it, in units. quad(u0, u1, y0, y1, colour, material, out). */
function wall(mesh, a, b, n) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], flip = t[0] * n[1] - t[1] * n[0] < 0, o = flip ? b : a, d = flip ? [-t[0], -t[1]] : t;
  const P = (u, y, out = 0) => [o[0] + d[0] * u + n[0] * out, y, o[1] + d[1] * u + n[1] * out];
  return { l, P, quad: (u0, u1, y0, y1, c, m = PLAIN, out = 0.4, to = mesh) => to.quad(P(u1, y0, out), P(u0, y0, out), P(u0, y1, out), P(u1, y1, out), c, m, [n[0], 0, n[1]]) };
}
/** Cloth from the wall down over the window: plain or striped. */
function awning(mesh, { P }, u0, u1, y, tall, out, c, striped, n) {
  const m = striped ? Math.max(4, Math.round((u1 - u0) / 7)) : 1, down = [n[0] * 0.55, 0.83, n[1] * 0.55];
  for (let k = 0; k < m; k++) { const a = u0 + (u1 - u0) * k / m, b = u0 + (u1 - u0) * (k + 1) / m, col = k % 2 ? CREAM : c; mesh.quad(P(b, y, out), P(a, y, out), P(a, y + tall, 0.5), P(b, y + tall, 0.5), col, PLAIN, down); mesh.quad(P(b, y - 2.2, out), P(a, y - 2.2, out), P(a, y, out), P(b, y, out), col.map(v => v * 0.92), PLAIN, [n[0], 0, n[1]]); }
  for (const u of [u0, u1]) mesh.tri(P(u, y, out), P(u, y + tall, 0.5), P(u, y, 0.5), c.map(v => v * 0.8), PLAIN);
}
const shopNo = (X, u) => SHOPS[1 + (X.shops += 1 + Math.floor(u * 3)) % (SHOPS.length - 1)]; // the first is the diner's

/** The front of a building with shops. a, b: the ends of the wall, ground, top: heights, n: which way it looks. */
export function drawFront(X, a, b, ground, top, n, colour, main = true) {
  const { near, mid } = X, w = wall(near, a, b, n), { l, P, quad } = w, turn = Math.atan2(n[1], n[0]), seed = hash(a[0], b[1], 172), units = clamp(Math.round(l / (8.5 * M)), 1, 12), each = l / units, high = Math.min(2.65 * M, (top - ground) * 0.68), row = seed < 0.62 && units > 1;
  const cloth = CLOTH[Math.floor(seed * 97) % CLOTH.length], dark = colour.map(v => v * 0.55), light = colour.map(v => Math.min(0.88, v * 0.4 + 0.52)); let first;
  if (row) quad(0, l, ground + high + 0.2 * M, top + 0.35 * M, light, PLAIN, 0.7, mid); // one band above all of them
  quad(0, l, top + 0.15 * M, top + 0.5 * M, dark, PLAIN, 1.6, mid);
  for (let k = 0; k < units; k++) {
    const u0 = each * k, u1 = u0 + each, r = i => hash(k * 7 + i, a[0] + b[1], 174), pier = 0.4 * M, own = row ? null : FRONTS[Math.floor(r(1) * FRONTS.length)], over = row ? 0 : [0, 0.5, 1.1][Math.floor(r(2) * 3)] * M, door = r(3) < 0.5 ? u0 + pier : u1 - pier - 1.05 * M, text = shopNo(X, r(4)); first ||= text;
    if (own) { const c = P((u0 + u1) / 2, (ground + top + over) / 2, 0.2); mid.box(...c, 1.4, top + over - ground + 6, each - 1, own, PLAIN, -turn); if (r(5) < 0.25) mid.quad(P(u1 - each * 0.2, top + over, 0.9), P(u0 + each * 0.2, top + over, 0.9), P(u0 + each * 0.36, top + over + 0.8 * M, 0.9), P(u1 - each * 0.36, top + over + 0.8 * M, 0.9), own, PLAIN, [n[0], 0, n[1]]); }
    else quad(u0, u1, ground - 3, ground + 0.55 * M, dark, PLAIN, 0.5);
    // window and door in frames of aluminium
    const g0 = door > (u0 + u1) / 2 ? u0 + pier : door + 1.25 * M, g1 = door > (u0 + u1) / 2 ? door - 0.2 * M : u1 - pier, o = own ? 1 : 0.5;
    quad(u0 + pier - 0.8, u1 - pier + 0.8, ground + 1, ground + high + 0.8, ALUMINIUM.map(v => v * (r(6) < 0.5 ? 0.35 : 1)), PLAIN, o + 0.1, mid);
    quad(g0, g1, ground + 0.45 * M, ground + high, [0.15, 0.19, 0.22], SHOP_GLASS, o + 0.3, mid); quad(door + 0.8, door + 1.05 * M - 0.8, ground + 2.4, ground + Math.min(high, 2.15 * M), [0.1, 0.12, 0.13], SHOP_GLASS, o + 0.3); quad(g0, g1, ground + 0.1 * M, ground + 0.4 * M, own ? own.map(v => v * 0.75) : dark, PLAIN, o + 0.3);
    const shade = row ? (seed < 0.4 ? 0 : 2) : Math.floor(r(7) * 4), c = row ? cloth : CLOTH[Math.floor(r(8) * CLOTH.length)], lift = Math.min(0.75 * M, top - ground - high + 2);
    if (shade < 2) awning(near, w, u0 + 0.25 * M, u1 - 0.25 * M, ground + high - 0.12 * M, lift, 1.15 * M, c, !row && shade === 1, n);
    else if (shade === 2) { const p = P((u0 + u1) / 2, ground + high + 2, 0.7 * M); mid.box(...p, 1.4 * M, 2.6, each - 1, c, PLAIN, -turn); }
    const from = ground + high + (shade < 2 ? lift + 1 : 4.5), room = Math.min(top + over + 0.3 * M, ground + 4.6 * M) - from, tall = clamp(Math.min(room, each * 0.72 / 4), 5, 1.25 * M), at = P((u0 + u1) / 2, 0, own ? 1.7 : 1.3);
    board(X, text, at[0], from + Math.max(0, (room - tall) * 0.4), at[2], Math.min(tall * 4, each * 0.9), tall, turn);
  }
  for (let y = ground + 4.3 * M; y + 2 * M < top; y += 3.3 * M) for (let k = 0, m = Math.max(1, Math.round(l / (3 * M))); k < m; k++) quad(l * (k + 0.2) / m, l * (k + 0.8) / m, y, y + 1.6 * M, [0.17, 0.21, 0.25], SHOP_GLASS, 2); // more floors
  // a walk of concrete along it, then cars, nose in, where there is asphalt
  for (let u = 0; u < l; u += 3 * M) { const v = Math.min(l, u + 3 * M), G = (k, o) => { const e = P(k, 0, o); return [e[0], X.level([e[0], e[2]]) + 0.55, e[2]]; }; near.quad(G(v, 1.7 * M), G(u, 1.7 * M), G(u, -2), G(v, -2), [0.6, 0.59, 0.56], CONCRETE, [0, 1, 0]); }
  for (const gap of [4.5, 5.6, 7.4]) { const spots = []; for (let u = 1.6 * M; u < l - 1.4 * M; u += 2.8 * M) { const p = P(u, 0, gap * M); spots.push([p[0], p[2]]); } if (spots.filter(p => room(X, ...p, Math.atan2(-n[1], -n[0]), 2.2 * M)).length < spots.length * 0.5) continue; for (const p of spots) if (hash(...p, 175) < 0.62) parkAlong(X, ...p, Math.atan2(n[1], n[0]) + (hash(...p, 176) < 0.85 ? Math.PI : 0), 2.2 * M); break; }
  if (main && hash(a[0], b[1], 173) < 0.55) poleSign(X, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], first, shopNo(X, seed), seed);
}

/** Signs on poles beside the road, no two alike: one board, two on top of each other, or a tall slab. */
function poleSign(X, c, text, second, u) {
  const { T, main, mid } = X, near = roadQuery(null, T, ...c, Infinity), r = T.pts[near.mi], s = Math.hypot(r[0] - c[0], r[1] - c[1]), d = [(r[0] - c[0]) / s, (r[1] - c[1]) / s], x = r[0] - d[0] * (X.hw + 40), z = r[1] - d[1] * (X.hw + 40);
  if (s < X.hw + 74 || !free(X, x, z, 14, 13 * M)) return;
  const h = elevAt(T, x, z), along = Math.atan2(T.tan[near.mi][1], T.tan[near.mi][0]), kind = Math.floor(u * 41) % 3, y = h + (kind === 2 ? 3.4 : 5 + u * 2) * M, q = [-Math.sin(along), Math.cos(along)];
  X.poles.push([x, z]); X.rec.c.push([x, z, 2.5]);
  const panel = (low, wide, tall, words, deep = 3.4) => { main.box(x, low + tall / 2, z, deep, tall + 2.4, wide + 2.4, [0.2, 0.2, 0.21], PLAIN, -along); for (const k of [0, Math.PI]) board(X, words, x + Math.cos(along + k) * (deep / 2 + 0.25), low, z + Math.sin(along + k) * (deep / 2 + 0.25), wide, tall, along + k); };
  if (kind === 2) { main.box(x, (h + y) / 2, z, 5, y - h + 6, 2.1 * M, FRONTS[Math.floor(u * 77) % FRONTS.length], PLAIN, -along); panel(y, 5.4 * M, 1.35 * M, text, 5.4); return; }
  for (const o of kind ? [-1.3, 1.3] : [0]) main.box(x + q[0] * o * M, (h + y) / 2 - 3, z + q[1] * o * M, 2.4, y - h + 8, 2.4, STEEL, METAL, -along);
  panel(y, 5.6 * M, 1.4 * M, text); if (kind) { panel(y - 1.35 * M, 4.4 * M, 1.1 * M, second, 2.6); } else mid.box(x, y + 1.75 * M, z, 2.6, 0.5 * M, 2.4 * M, CLOTH[Math.floor(u * 53) % CLOTH.length], PLAIN, -along);
}

/** Boxes for air conditioning, a hatch and pipes on a flat roof. */
export function drawRoof({ mid }, p, top, size) {
  const c = p.reduce((v, q) => [v[0] + q[0] / p.length, v[1] + q[1] / p.length], [0, 0]), e = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
  for (let k = 0; k < clamp(Math.round(size / 220), 1, 5); k++) { const u = hash(...c, 180 + k) - 0.5, v = hash(...c, 190 + k) - 0.5, x = c[0] + (p[0][0] - c[0]) * u * 1.1 + (p[1][0] - c[0]) * v, z = c[1] + (p[0][1] - c[1]) * u * 1.1 + (p[1][1] - c[1]) * v; if (inPolygon(p, x, z)) { const w = (1.4 + 1.2 * hash(x, z, 1)) * M; mid.box(x, top + 0.5 * M, z, w, 1.1 * M, w * 0.7, [0.66, 0.67, 0.67], PLAIN, -e); } }
}

/** Houses with a look of their own: { [entry of T.circuit.buildings]: { wall, tall, draw(X, walls) } }. Found by where they stand (m along the loop, m from its middle). walls: { a, b, n, ground, top, road: is this the one that faces the road }. */
export function landmarks(X) {
  const { T } = X, found = new Map(), where = X.map.buildings.map(b => { const p = pairs(b[2]), c = p.reduce((v, q) => [v[0] + q[0] / p.length, v[1] + q[1] / p.length], [0, 0]), q = roadQuery(null, T, ...c, 1500); return { b, s: X.way.of(...c) / M, o: q.d / M, c }; });
  for (const [s, o, look] of [[3530, 27, DINER], [4037, 29, HOTEL], [3619, 30, MANOR]]) { const near = where.reduce((v, w) => (Math.hypot(w.s - s, w.o - o) < Math.hypot(v.s - s, v.o - o) ? w : v)); if (Math.hypot(near.s - s, near.o - o) < 12) found.set(near.b, { ...look, c: near.c }); }
  return found;
}
const CHROME = [0.8, 0.82, 0.84], DINER = { bare: true, wall: [0.78, 0.45, 0.2], tall: 40, draw(X, walls) {
  const { near, mid } = X;
  for (const { a, b, n, ground: g, top, road } of walls) {
    const w = wall(mid, a, b, n), { l, P, quad } = w; if (l < 3 * M) continue;
    quad(0, l, g + 0.75 * M, g + 1.15 * M, CHROME, METAL, 0.6); quad(0.5 * M, l - 0.5 * M, g + 1.15 * M, g + 2.25 * M, [0.15, 0.19, 0.22], SHOP_GLASS, 0.7); quad(0, l, g + 2.25 * M, g + 2.5 * M, CHROME, METAL, 0.6);
    awning(near, w, 0.3 * M, l - 0.3 * M, g + 2.15 * M, 0.55 * M, 0.8 * M, CLOTH[0], true, n);
    // a white roll around the top, chrome lines, then the low red front of the roof
    const c = P(l / 2, 0); [[2.75, 0.55, 0.45], [3.05, 0.75, 0.6], [3.5, 0.6, 0.45]].forEach(([y, deep, high]) => mid.box(c[0] + n[0] * deep * M / 2, g + (y + high / 2) * M, c[2] + n[1] * deep * M / 2, deep * M, high * M, l + deep * M * 1.9, [0.9, 0.9, 0.88], PLAIN, -Math.atan2(n[1], n[0])));
    quad(0, l, top - 2, top + 0.5 * M, [0.5, 0.12, 0.1], PLAIN, 0.6); quad(0, l, top + 0.5 * M, top + 0.6 * M, CHROME, METAL, 0.7);
    if (!road) continue;
    const m = P(l / 2, 0, 0.3 * M), turn = Math.atan2(n[1], n[0]); mid.box(m[0], g + 1.5 * M, m[2], 1.6 * M, 3 * M, 3 * M, CHROME, METAL, -turn); const e = P(l / 2, 0, 1.15 * M); board(X, ['OPEN', '24 hours', 'red'], e[0], g + 2.35 * M, e[2], 2.4 * M, 0.6 * M, turn);
    w.quad(l / 2 - 0.55 * M, l / 2 + 0.55 * M, g + 2, g + 2.2 * M, [0.1, 0.12, 0.13], GLASS, 1.13 * M); mid.box(m[0], top + 1.25 * M, m[2], 3, 1.6 * M, 8 * M, [0.45, 0.08, 0.08], PLAIN, -turn); board(X, SHOPS[0], m[0] + n[0] * 1.8, top + 0.55 * M, m[2] + n[1] * 1.8, 6 * M, 1.4 * M, turn);
  }
} };
const HOTEL = { wall: [0.45, 0.22, 0.17], tall: 100, draw(X, walls) {
  const { mid, main } = X, { c } = this;
  for (const { a, b, n, ground: g, top } of walls) { const { l, quad, P } = wall(mid, a, b, n); quad(0, l, g - 4, g + 1 * M, [0.72, 0.68, 0.6], PLAIN, 0.6); quad(0, l, top - 0.5 * M, top + 0.35 * M, WHITE, PLAIN, 1.4); for (let u = 9 * M; u < l - 6 * M; u += 15 * M) { mid.quad(P(u + 3 * M, top, 1.2), P(u - 3 * M, top, 1.2), P(u - 0.2 * M, top + 1.9 * M, 1.2), P(u + 0.2 * M, top + 1.9 * M, 1.2), WHITE, PLAIN, [n[0], 0, n[1]]); } }
  const t = walls[0].top; for (const [w, y, h, k, m] of [[5, 0, 1.4, WHITE, 0], [3.2, 1.4, 1.9, [0.2, 0.24, 0.27], GLASS], [3.8, 3.3, 0.35, WHITE, 0]]) main.box(c[0], t + (y + h / 2) * M, c[1], w * M, h * M, w * M, k, m, 0.5);
  for (const u of [-1, 1]) for (const v of [-1, 1]) main.box(c[0] + (u * Math.cos(0.5) + v * Math.sin(0.5)) * 1.6 * M, t + 2.35 * M, c[1] + (v * Math.cos(0.5) - u * Math.sin(0.5)) * 1.6 * M, 4, 1.9 * M, 4, WHITE, 0, 0.5);
  main.lathe([[1.9 * M, 0], [1.7 * M, 0.7 * M], [1.1 * M, 1.25 * M], [0.25 * M, 1.55 * M], [0.08 * M, 2.4 * M], [0, 2.5 * M]], 10, [0.25, 0.3, 0.3], PLAIN, c[0], t + 3.65 * M, c[1]);
} };
const MANOR = { wall: [0.88, 0.87, 0.83], tall: 80, draw(X, walls) { // white, with columns before the door
  const { mid } = X;
  for (const { a, b, n, ground: g, top, road } of walls) if (road) {
    const { l, P } = wall(mid, a, b, n), c = l / 2, half = Math.min(l * 0.3, 7 * M), out = 2.6 * M, turn = Math.atan2(n[1], n[0]);
    for (let k = 0; k < 6; k++) { const p = P(c - half + half * 2 * k / 5, 0, out); mid.lathe([[3.4, 0], [3.4, 3], [2.7, 4], [2.3, top - g - 6], [3.3, top - g - 3], [3.3, top - g]], 9, WHITE, PLAIN, p[0], g, p[2]); X.rec.c.push([p[0], p[2], 3]); }
    const m = P(c, top + 0.35 * M, out / 2); mid.box(...m, out + 0.8 * M, 0.7 * M, half * 2 + 0.9 * M, WHITE, PLAIN, -turn);
    const y = top + 0.7 * M, peak = y + half * 0.36, e = [P(c - half - 4, y, out + 4), P(c + half + 4, y, out + 4), P(c, peak, out + 4)], back = [P(c - half - 4, y, -8), P(c + half + 4, y, -8), P(c, peak, -8)]; mid.tri(...e, WHITE, PLAIN, [n[0], 0, n[1]]);
    for (const k of [0, 1]) mid.quad(e[k], back[k], back[2], e[2], [0.3, 0.31, 0.33], PLAIN);
  }
} };

/** The cars that stand around: a third of the everyday cars of the traffic (app/data/traffic/), so few files more than the traffic needs. How long and wide they are: modes/traffic-bodies.js. */
const PARKED = [['chrysler_town_country_2005', 26, 9.9], ['honda_accord_2007', 23.8, 9.6], ['ford_explorer_2020', 25.6, 10], ['chevrolet_impala_2009', 25.8, 9.5], ['chevrolet_s10_1990', 24, 8.8], ['honda_crv_1999', 22.9, 9], ['toyota_corolla_2014', 23.4, 9.2], ['buick_regal_2011', 24.2, 9.4]];
const COLOURS = [[0.91, 0.91, 0.9], [0.9, 0.89, 0.86], [0.09, 0.09, 0.1], [0.11, 0.12, 0.14], [0.43, 0.44, 0.46], [0.34, 0.35, 0.37], [0.7, 0.72, 0.73], [0.66, 0.68, 0.69], [0.12, 0.23, 0.41], [0.55, 0.1, 0.11], [0.43, 0.08, 0.09], [0.66, 0.61, 0.51]];
/** Is there room to park: all of it on the asphalt of a lot, clear of the lanes but for `over`, where only an aisle runs behind. a: which way the car looks. */
function room({ T, hw, streets }, x, z, a, over = -1) {
  const c = Math.cos(a), s = Math.sin(a);
  return ((d) => d > hw + 34 && d < hw + 900)(roadQuery(null, T, x, z, 1000).d) && [[24, 9], [24, -9], [-24, 9], [-24, -9], [0, 0]].every(([u, v]) => { const px = x + u * c - v * s, pz = z + u * s + v * c; return T.circuit.map.at(px, pz) === 4 && streets(px, pz, 60) > -over; });
}
export function parkAlong(X, x, z, a, over) {
  if (!room(X, x, z, a, over) || X.parked.some(p => Math.hypot(p.x - x, p.y - z) < 26) || X.poles.some(p => Math.hypot(p[0] - x, p[1] - z) < 30) || X.map.buildings.some(([, , f]) => Math.abs(f[0] - x) < 1200 && Math.abs(f[1] - z) < 1200 && [-22, 0, 22].some(u => inPolygon(pairs(f), x + Math.cos(a) * u, z + Math.sin(a) * u)))) return;
  const [id, long, wide] = PARKED[Math.floor(hash(x, z, 222) * PARKED.length)], turn = a + (hash(x, z, 223) - 0.5) * 0.06, c = Math.cos(turn), s = Math.sin(turn), { T } = X, h = (u, v) => elevAt(T, x + u * c - v * s, z + u * s + v * c);
  X.parked.push({ id, x, y: z, z: h(0, 0), a: turn, gp: Math.atan2(h(14, 0) - h(-14, 0), 28), gr: Math.atan2(h(0, -8) - h(0, 8), 16), colour: COLOURS[Math.floor(hash(x, z, 224) * COLOURS.length)] });
  X.rec.b.push([x, z, long, wide, -turn]);
}
