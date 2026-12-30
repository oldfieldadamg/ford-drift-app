// A real street through a town (T.cruise): carriageways with lane lines, crossings with traffic lights, street lamps, shops with made-up names. Called by circuit.js, which draws the land, the side streets, the other buildings and the trees.
// What the map does not know is our own choice; docs/woodward.md says which is which. Fetched with the first real circuit, like circuit.js.
import { inPolygon, laneEdge, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { capBeg, capEnd } from './capture.js';
import { hash } from './woods.js';

const M = 10.17, FEET = M * 0.3048, WHITE = [0.86, 0.86, 0.84], YELLOW = [0.86, 0.64, 0.12], KERB = [0.62, 0.61, 0.58], STEEL = [0.45, 0.46, 0.47], BLACK = [0.05, 0.05, 0.055], PAINT = 8, CONCRETE = 7, METAL = 10;
const LANES = 4, GUTTER = 6; // four lanes each way; 0.6 m of concrete
/** Invented, one line on the sign each and a second below it. Any likeness to a real shop is a mistake. */
const SHOPS = [
  ['WHITEWALL DINER', 'Breakfast all day'], ['BIG CAM BURGERS', 'Shakes & fries'], ['FLATHEAD CONEY', 'Open late'], ['TWIN PIPES BBQ', 'Slow smoked'], ['OAK & VINE', 'Fresh market'], ['VINYL DEN', 'Records bought & sold'], ['GEARHEAD HOBBY', 'Model kits'], ['MAPLE DENTAL', 'New patients welcome'],
  ['FOURTH GEAR', 'Coffee roasters'], ['BLUE COMET', 'Dry cleaners'], ['NORTH END CARPET', 'Floors since 1961'], ['ROYAL GLASS', 'Windows & mirrors'], ['MOONLIGHT LANES', 'Bowling'], ['CHROME SHOP', 'Polish & plating'], ['LUCKY SPUR', 'Boots & shoes'], ['PINE STREET BANK', 'Drive-thru'],
  ['SUNDAE CLUB', 'Ice cream'], ['MITTEN PHARMACY', 'Drive-thru'], ['OVERDRIVE AUDIO', 'Car stereo'], ['TORQUE FITNESS', '24 hours'], ['CORNER LAMP CO.', 'Lighting'], ['PAWS & CO.', 'Pet supply'], ['GREAT LAKES TIRE', 'Alignment & brakes'], ['SILVER SPOON', 'Family dining'],
];
const FRONTS = [[0.5, 0.27, 0.2], [0.62, 0.42, 0.3], [0.72, 0.66, 0.56], [0.42, 0.24, 0.19], [0.8, 0.77, 0.7], [0.56, 0.5, 0.44], [0.66, 0.64, 0.62]], BANDS = ['red', 'blue', 'green', 'black', 'cream'];

/** The carriageway without a racing line, concrete beside it, then grass that runs down into the ground. step: 4 for the one seen from afar. */
export function drawStreet(X, step = 1) {
  const { T, main, at, hw, n, asp, E } = X, up = [0, 1, 0], y = 0.3, paved = E.asphalt.map(v => v * 1.12);
  const side = (i, s) => (T.circuit.map.at(...at(i, 0, s * (hw + 12))) === 4 ? [paved, 12] : [E.runoff, 16]), out = hw + GUTTER;
  const line = i => [[-out - 14, -5, ...side(i, -1)], [-out, y, ...side(i, -1)], [-out, y, KERB, CONCRETE], [-hw, y, KERB, CONCRETE], [-hw, y, asp, 12], [0, y, asp, 12], [hw, y, asp, 12], [hw, y, KERB, CONCRETE], [out, y, KERB, CONCRETE], [out, y, ...side(i, 1)], [out + 14, -5, ...side(i, 1)]].map(([o, h, c, m]) => { const p = at(i, 0, o); return [[p[0], h, p[1]], up, c, m]; });
  for (let i = 0, a = line(0); i < n; i += step) { const b = line(i + step >= n ? 0 : i + step); for (const k of [0, 2, 4, 5, 7, 9]) { main.v(...a[k]); main.v(...b[k]); main.v(...b[k + 1]); main.v(...a[k]); main.v(...b[k + 1]); main.v(...a[k + 1]); } a = b; }
}

/** Places by length: { long, at(s, across): [x, z], dir(s): [tx, tz], of(x, z): s }. s in units from the first point of the loop. */
function measure({ T, n }) {
  const way = [0]; for (let i = 0; i < n; i++) way.push(way[i] + Math.hypot(T.pts[(i + 1) % n][0] - T.pts[i][0], T.pts[(i + 1) % n][1] - T.pts[i][1]));
  const long = way[n], find = s => { s = ((s % long) + long) % long; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (way[m] <= s) a = m; else b = m; } return [a, (s - way[a]) / (way[a + 1] - way[a])]; };
  const mix = (l, i, k) => { const a = l[i], b = l[(i + 1) % n]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  return { long, at(s, o = 0) { const [i, k] = find(s), p = mix(T.pts, i, k), q = mix(T.nrm, i, k); return [p[0] + q[0] * o, p[1] + q[1] * o]; }, dir(s) { const [i, k] = find(s); return mix(T.tan, i, k); }, of: (x, z) => way[roadQuery(null, T, x, z, Infinity).mi] };
}

/** Where cars cross the loop at lights: [[s of the stop line, s behind the crossing]]. */
const crossings = (T, way) => T.circuit.signals.flatMap(j => j.main.map(m => [way.of(m.x, m.z), way.of(...m.post) - 1.5 * M]));

/** Lines: white between the lanes, yellow along the median, stop lines, crosswalks, and the stalls of the parking lots. */
export function drawMarks(X, way) {
  const { T, main, hw } = X, streets = laneEdge(T, [0]), crossed = crossings(T, way), inside = s => crossed.some(([a, b]) => s > a - 1 && s < b), y = 0.62, width = hw * 2 / LANES;
  const strip = (s0, s1, o0, o1, c) => { const m = Math.max(1, Math.ceil((s1 - s0) / 40)); for (let k = 0; k < m; k++) { const a = s0 + (s1 - s0) * k / m, b = s0 + (s1 - s0) * (k + 1) / m, P = (s, o) => { const p = way.at(s, o); return [p[0], y, p[1]]; }; main.quad(P(a, o0), P(b, o0), P(b, o1), P(a, o1), c, PAINT, [0, 1, 0]); } };
  // 10 ft of line, 30 ft of gap, 4 in wide; they end 15 m ahead of a stop line, where they are solid
  const near = s => crossed.some(([a]) => s < a && s > a - 15 * M);
  for (let s = 0; s < way.long - 40 * FEET; s += 40 * FEET) for (let k = 1; k < LANES; k++) if (!inside(s) && !inside(s + 10 * FEET) && !near(s + 5 * FEET)) strip(s, s + 10 * FEET, -hw + width * k - 0.6, -hw + width * k + 0.6, WHITE);
  for (const [a] of crossed) for (let k = 1; k < LANES; k++) strip(a - 15 * M, a - 2, -hw + width * k - 0.6, -hw + width * k + 0.6, WHITE);
  for (let s = 0, d = 2 * M; s < way.long - d; s += d) if (!inside(s) && !inside(s + d) && [0, 1].every(k => streets(...way.at(s + d * k, -hw - 6), 60) > 2)) strip(s, s + d, -hw + 4, -hw + 5.4, YELLOW);
  // a stop line 2 ft wide, and a crosswalk of bars along the way of the cars
  const bars = (p, t, o0, o1, along, deep) => { const q = [-t[1], t[0]], P = (u, o) => [p[0] + t[0] * u + q[0] * o, y + 0.05, p[1] + t[1] * u + q[1] * o]; for (let o = o0; o < o1 - 6; o += 12) main.quad(P(along, o), P(along + deep, o), P(along + deep, o + 6), P(along, o + 6), WHITE, PAINT, [0, 1, 0]); };
  const stop = ({ x, z, turn, half }) => { const t = [Math.cos(turn), Math.sin(turn)], q = [-t[1], t[0]], P = (u, o) => [x + t[0] * u + q[0] * o, y, z + t[1] * u + q[1] * o]; main.quad(P(-6, -half + 3), P(0, -half + 3), P(0, half - 3), P(-6, half - 3), WHITE, PAINT, [0, 1, 0]); return [[x, z], t]; };
  for (const j of T.circuit.signals) {
    for (const m of j.main) { const [p, t] = stop(m); if (j.name) { bars(p, t, -hw + 6, hw - 3, 12, 27); const b = way.of(...m.post) - 2 * M; bars(way.at(b), way.dir(b), -hw + 6, hw - 3, -14, 27); } }
    for (const c of j.cross) { const [p, t] = stop(c), outer = c.at < 0 && !!j.name && (() => { const r = roadQuery(null, T, p[0], p[1], Infinity).mi, q = T.nrm[r]; return (p[0] - T.pts[r][0]) * q[0] + (p[1] - T.pts[r][1]) * q[1] > 0; })(); if (outer) bars(p, t, -c.half * 2.8, c.half, 10, 24); }
  }
  // stalls 9 ft wide and 18 ft deep on both sides of the aisles, where the lot is that wide
  const lot = T.circuit.map, all = laneEdge(T, [0]);
  for (const [kind, half, flat] of T.circuit.lanes) if (kind === 0 && half === AISLE) pairs(flat).forEach((b, i, l) => {
    const a = l[i - 1]; if (!a) return;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], q = [-t[1], t[0]], P = (u, o) => [a[0] + t[0] * u + q[0] * o, a[1] + t[1] * u + q[1] * o], V = p => [p[0], y, p[1]];
    for (const s of [-1, 1]) for (let u = 5 * FEET; u < long - 4 * FEET; u += 9 * FEET) { const o = s * (half + 1), e = s * (half + 18 * FEET); if ([o + s * 8, e].every(v => { const p = P(u, v); return lot.at(...p) === 4 && all(...p, 60) > 3; })) main.quad(...(s > 0 ? [V(P(u, o)), V(P(u + 1.2, o)), V(P(u + 1.2, e)), V(P(u, e))] : [V(P(u, e)), V(P(u + 1.2, e)), V(P(u + 1.2, o)), V(P(u, o))]), WHITE, PAINT, [0, 1, 0]); }
  });
}
const AISLE = 26; // half of a parking aisle, 2.6 m, from tools/circuits/circuits.py

/** A flat board with words, seen from its front: turn is the direction it looks. */
function board(X, text, x, y, z, wide, high, turn) {
  const q = [-Math.sin(turn), Math.cos(turn)], P = (u, v) => [x - q[0] * u, y + v, z - q[1] * u];
  X.boards.push({ text, corners: [P(-wide / 2, 0), P(wide / 2, 0), P(wide / 2, high), P(-wide / 2, high)], normal: [Math.cos(turn), 0, Math.sin(turn)] });
}

/** Posts on the far right of each crossing, an arm over the lanes, a lamp head for every lane. X.signals: every lens, for render/signals.js: [x, y, z, direction it looks, colour 0 to 2, crossing, side]. */
export function drawSignals(X) {
  const { T, main, rec } = X, HEAD = 5.4 * M, housing = [0.09, 0.09, 0.08];
  T.circuit.signals.forEach((j, k) => [j.main, j.cross].forEach((list, side) => list.forEach(s => {
    const t = [Math.cos(s.turn), Math.sin(s.turn)], q = [-t[1], t[0]], [px, pz] = s.post, right = (px - s.x) * q[0] + (pz - s.z) * q[1], yaw = -s.turn, reach = Math.max(4 * M, right + s.half * (side ? 0.2 : 0.8)), turn = s.turn + Math.PI;
    const place = o => [px + q[0] * (o - right), pz + q[1] * (o - right)], top = HEAD + 1.15 * M; // o: across the lanes of who stops here
    main.lathe([[2.6, 0], [2.6, 3], [1.5, 4], [1.1, top + 4], [0, top + 4]], 8, STEEL, METAL, px, 0, pz); rec.c.push([px, pz, 2.5]);
    { const a = place(right), b = place(right - reach); main.box((a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2, 1.3, 1.3, reach, STEEL, METAL, yaw); }
    const lanes = Math.max(1, Math.round(s.half * 2 / 3.65 / M)), heads = Array.from({ length: lanes }, (_, i) => -s.half + (i + 0.5) * s.half * 2 / lanes).filter(o => o > right - reach - 6);
    if (heads.length < 2) heads.push(right - reach + 3);
    for (const [o, low] of [...heads.map(o => [o, HEAD]), [right, 3 * M]]) {
      const at = place(o), F = (u, v) => [at[0] - t[0] * u + q[0] * v, at[1] - t[1] * u + q[1] * v], c = F(1.6, 0), back = F(0.4, 0);
      main.box(back[0], low + 0.55 * M, back[1], 0.4, 1.4 * M, 0.72 * M, BLACK, 0, yaw); main.box(c[0], low + 0.55 * M, c[1], 2.2, 1.1 * M, 0.4 * M, housing, 0, yaw);
      for (let i = 0; i < 3; i++) { const y = low + (0.9 - i * 0.35) * M, l = F(3, 0), hood = F(3.6, 0); X.signals.push([l[0], y + elevAt(T, l[0], l[1]), l[1], turn, i, k, side]); main.box(hood[0], y + 1.75, hood[1], 1.9, 0.3, 3.4, BLACK, 0, yaw); }
    }
    const name = side ? 'Woodward Ave' : j.name, b = place(right - Math.min(reach * 0.35, 3 * M)), g = [b[0] - t[0] * 1, b[1] - t[1] * 1];
    if (name) board(X, [name, '', 'street'], g[0], top - 5.2 + elevAt(T, ...g), g[1], 17, 4.25 * 1.1, turn);
  })));
}

/** Tall lamps with two arms in the median, as on the photos, and what closes the streets where the town ends. */
export function drawPosts(X, way) {
  const { T, main, hw, rec } = X, half = way.long / 2, streets = laneEdge(T, [0]), crossed = crossings(T, way);
  for (let s = 20 * M; s < half; s += 56 * M) {
    // the middle between both carriageways
    const p = way.at(s, -hw - 4), q = way.dir(s), inner = [q[1], -q[0]]; let wide = 0;
    for (let d = 2 * M; d < 40 * M; d += 4) { const o = [p[0] + inner[0] * d, p[1] + inner[1] * d]; if (roadQuery(null, T, ...o, 400).d < hw) { wide = d; break; } }
    if (!wide || crossed.some(([a, b]) => s > a - 4 * M && s < b)) continue;
    const x = p[0] + inner[0] * wide / 2, z = p[1] + inner[1] * wide / 2, yaw = -Math.atan2(q[1], q[0]);
    if (streets(x, z, 100) < 12) continue;
    X.lamps.push([x, z]);
    const c = capBeg(X), top = 11 * M; main.lathe([[2.4, 0], [2.4, 4], [1.3, 5], [0.8, top], [0, top]], 6, STEEL, METAL, x, 0, z);
    main.box(x, top - 2, z, 1, 1, 5 * M, STEEL, METAL, yaw);
    for (const k of [-1, 1]) main.box(x + inner[0] * k * 2.6 * M, top - 1.6, z + inner[1] * k * 2.6 * M, 2.4, 1.6, 7, [0.95, 0.9, 0.78], 2, yaw);
    capEnd(X, c, x, z, 'light', yaw);
  }
  const closed = []; // barricades of three striped boards, before the road runs out of the world
  for (const [kind, w, flat] of T.circuit.lanes) if (kind === 0 && w >= 27) {
    const l = pairs(flat), over = p => p[0] < 420 || p[1] < 420 || p[0] > T.ww - 420 || p[1] > T.wh - 420 || roadQuery(null, T, ...p, 3500).d > 3250;
    l.forEach((b, i) => { const a = l[i - 1]; if (!a) return; const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20); for (let k = 0; k < m; k++) { const P = v => [a[0] + (b[0] - a[0]) * v / m, a[1] + (b[1] - a[1]) * v / m], p = P(k); if (over(p) === over(P(k + 1)) || closed.some(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < w)) continue; closed.push(p); barrier(X, p, Math.atan2(b[1] - a[1], b[0] - a[0]), w); } });
  }
  rec.b.push(...X.closed || []);
}
function barrier(X, [x, z], turn, half) {
  const { main, T } = X, q = [-Math.sin(turn), Math.cos(turn)], yaw = -turn, n = Math.max(2, Math.round(half * 2 / 26)), w = half * 2 / n;
  for (let i = 0; i < n; i++) {
    const o = -half + (i + 0.5) * w, c = [x + q[0] * o, z + q[1] * o];
    for (const s of [-1, 1]) main.box(c[0] + q[0] * s * w * 0.36, 7.5, c[1] + q[1] * s * w * 0.36, 0.8, 15, 0.8, WHITE, 0, yaw);
    for (const y of [4, 8.6, 13.2]) for (let k = 0; k < 6; k++) { const u = ((k + 0.5) / 6 - 0.5) * (w - 2); main.box(c[0] + q[0] * u, y, c[1] + q[1] * u, 1.1, 2.2, (w - 2) / 6, k % 2 ? [0.95, 0.4, 0.05] : WHITE, 0, yaw); }
  }
  (X.closed ||= []).push([x, z, 4, half, yaw]);
  for (const s of [0, Math.PI]) { const p = [x + Math.cos(turn + s) * 1.2, z + Math.sin(turn + s) * 1.2]; board(X, ['ROAD CLOSED', '', 'closed'], p[0], 15.5 + elevAt(T, ...p), p[1], 24, 6, turn + s); }
}

/** Is this building a shop on the street: { edge: number of the wall that looks at the road, d }, or null. p: its outline. */
export function shopOf({ T, hw }, p, kind, turn) {
  if (kind === 1 || kind === 2) return null;
  let best = null;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5 * M) return;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, near = roadQuery(null, T, mx, mz, 1100), d = near.d - hw; if (!(d < 75 * M)) return;
    const r = T.pts[near.mi], nx = (b[1] - a[1]) / l * turn, nz = -(b[0] - a[0]) / l * turn, look = ((r[0] - mx) * nx + (r[1] - mz) * nz) / (near.d || 1); // 1: it faces the road
    if (look > 0.6 && (!best || l * look - d * 0.3 > best.score)) best = { edge: i, d, score: l * look - d * 0.3, look };
  });
  return best;
}
export const frontOf = (x, z) => FRONTS[Math.floor(hash(x, z, 171) * FRONTS.length)];
/** The front of a shop: windows down to the ground between pillars, an awning or a canopy, a board with its name. a, b: the ends of the wall, ground, top: heights, n: which way it looks. */
export function drawFront(X, a, b, ground, top, n) {
  const { main } = X, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], turn = Math.atan2(n[1], n[0]), yaw = -turn, u = hash(a[0], b[1], 172), high = Math.min(3 * M, (top - ground) * 0.7), m = Math.max(2, Math.round(l / 26)), P = (k, y, o) => [a[0] + t[0] * l * k + n[0] * o, y, a[1] + t[1] * l * k + n[1] * o], left = -n[1] * t[0] + n[0] * t[1] > 0;
  for (let w = 0; w < m; w++) { const q = [P((w + 0.08) / m, ground + 4, 0.5), P((w + 0.92) / m, ground + 4, 0.5), P((w + 0.92) / m, ground + high, 0.5), P((w + 0.08) / m, ground + high, 0.5)]; main.quad(...(left ? [q[1], q[0], q[3], q[2]] : q), [0.15, 0.19, 0.22], 14, [n[0], 0, n[1]]); }
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cloth = [[0.55, 0.12, 0.1], [0.1, 0.25, 0.2], [0.13, 0.2, 0.42], [0.3, 0.3, 0.31]][Math.floor(u * 4)];
  main.box(c[0] + n[0] * 5, ground + high + 2, c[1] + n[1] * 5, 10, 2, l * 0.96, cloth, 0, yaw);
  const wide = Math.min(l * 0.7, 9 * M), tall = Math.min(wide / 4, Math.max(8, top - ground - high - 5)), text = [...SHOPS[X.shops++ % SHOPS.length], BANDS[Math.floor(u * 97) % BANDS.length]];
  board(X, text, c[0] + n[0] * 1.2, Math.min(ground + high + 5, top + 6 - tall), c[1] + n[1] * 1.2, tall * 4, tall, turn);
  // every third one has a sign on a pole at the road as well
  if (hash(c[0], c[1], 173) > 0.4) return;
  const near = roadQuery(null, X.T, ...c, Infinity), r = X.T.pts[near.mi], s = Math.hypot(r[0] - c[0], r[1] - c[1]), d = [(r[0] - c[0]) / s, (r[1] - c[1]) / s], x = r[0] - d[0] * (X.hw + 46), z = r[1] - d[1] * (X.hw + 46);
  if (s < X.hw + 90 || X.poles.some(p => Math.hypot(p[0] - x, p[1] - z) < 18 * M) || X.streets(x, z, 100) < 16 || X.map.buildings.some(([, , f]) => inPolygon(pairs(f), x, z))) return;
  X.poles.push([x, z]);
  const h = elevAt(X.T, x, z), along = Math.atan2(X.T.tan[near.mi][1], X.T.tan[near.mi][0]), y = h + (5.5 + u * 2) * M;
  main.box(x, h + (y - h) / 2 - 4, z, 3, y - h + 8, 3, STEEL, METAL, -along); main.box(x, y + 7.5, z, 3.4, 17, 62, [0.2, 0.2, 0.21], 0, -along); X.rec.c.push([x, z, 2.5]);
  for (const k of [0, Math.PI]) board(X, text, x + Math.cos(along + k) * 1.9, y, z + Math.sin(along + k) * 1.9, 60, 15, along + k);
}

/** Everything of a town but its buildings. Built flat, for flush() to lift onto the ground. */
export function buildTown(X) {
  const way = measure(X);
  drawMarks(X, way); drawPosts(X, way); drawSignals(X);
}
/** What the functions above collect. */
export function openTown(X) { X.boards = []; X.signals = []; X.poles = []; X.lamps = []; X.shops = 0; X.streets = laneEdge(X.T); }
