// A real street through a town (T.cruise): carriageways with their curbs, lane lines and sealed cracks, and where everything beside them is built from. Called by circuit.js, which draws the land, the side streets, the buildings and the trees.
// What the map does not know is our own choice; docs/woodward.md says which is which. town-street.js: lights, lamps, signs, wires. town-shops.js: fronts, landmarks, parked cars. Fetched with the first real circuit, like circuit.js.
import { laneEdge, pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { MID, NEAR } from './chunks.js';
import { MeshB } from './mesh.js';
import { CONCRETE, FEET, M, PAINT, WHITE, crossings, measure } from './town-kit.js';
import { parkAlong } from './town-shops.js';
import { drawPlaces } from './town-places.js';
import { drawBillboards, drawExtras, drawPosts, drawPower, drawRoadSigns, drawSignals } from './town-street.js';
import { hash } from './woods.js';

const KERB = [0.66, 0.65, 0.61], TAR = [0.25, 0.25, 0.25], LANES = 4;

/** The carriageway without a racing line, a narrow concrete curb beside it, then grass that runs down into the ground; where a driveway or a street comes in the curb is flat. step: every how many points of the road. */
export function drawStreet(X, step = 1) {
  const { T, main, at, hw, n, asp, E } = X, up = [0, 1, 0], y = 0.3, paved = E.asphalt.map(v => v * 1.12);
  const side = (i, s) => (T.circuit.map.at(...at(i, 0, s * (hw + 12))) === 4 ? [paved, 12, 0, 9] : [E.runoff, 16, 0.95, 2.2]); // its colour, material, how high the curb is, how wide
  const line = i => { const l = side(i, -1), r = side(i, 1), row = (s, [c, m, h, w]) => [[s * hw, y, KERB, CONCRETE], [s * (hw + 0.4), y + h, KERB, CONCRETE], [s * (hw + w), y + h, KERB, CONCRETE], [s * (hw + w), y + h, c, m], [s * (hw + w + 14), -5, c, m]]; return [...row(-1, l).reverse(), [-hw, y, asp, 12], [0, y, asp, 12], [hw, y, asp, 12], ...row(1, r)].map(([o, h, c, m]) => { const p = at(i, 0, o); return [[p[0], h, p[1]], up, c, m]; }); };
  for (let i = 0, a = line(0); i < n; i += step) { const b = line(i + step >= n ? 0 : i + step); for (const k of [0, 2, 3, 5, 6, 8, 9, 11]) { main.v(...a[k]); main.v(...b[k]); main.v(...b[k + 1]); main.v(...a[k]); main.v(...b[k + 1]); main.v(...a[k + 1]); } a = b; }
}

/** Joints and cracks sealed with tar, as everywhere on this road: along nearly every lane line, across every few car lengths. */
function drawCracks(X, way) {
  const { near, hw } = X, width = hw * 2 / LANES, y = 0.46, P = (s, o) => { const p = way.at(s, o); return [p[0], y, p[1]]; };
  const line = (pts, wide) => { let was = null; for (const [s, o, across, w] of pts) { const half = wide * w / 2, e = across ? [P(s - half, o), P(s + half, o)] : [P(s, o - half), P(s, o + half)]; if (was) near.quad(was[0], e[0], e[1], was[1], TAR, 12, [0, 1, 0]); was = e; } };
  const wave = (s, k, q) => { const c = s / q, i = Math.floor(c), u = c - i, e = u * u * (3 - 2 * u); return hash(i, k, 211) * (1 - e) + hash(i + 1, k, 211) * e - 0.5; };
  for (let k = 1; k < LANES; k++) for (let s = 0; s < way.long; s += 60 * M) {
    if (hash(s, k, 212) < 0.12) continue;
    const pts = [], to = Math.min(way.long, s + 60 * M * (hash(s, k, 213) < 0.2 ? 0.6 : 1)), off = -hw + k * width + 2.6;
    for (let u = s; u < to + 1.2 * M; u += 1.1 * M) pts.push([u, off + wave(u, k, 7 * M) * 6 + wave(u, k + 9, 1.9 * M) * 3.4, false, 0.4 + 1.1 * hash(u, k, 214) ** 2]);
    line(pts, 1.15);
    if (hash(s, k, 215) < 0.4) { const at = s + 20 * M * hash(s, k, 216), end = []; for (let u = 0; u <= 9 * M; u += 1.5 * M) end.push([at + u, off + wave(at + u, k, 9 * M) * 5 + 5.5 * Math.sin(u / (9 * M) * Math.PI) * (hash(s, k, 217) < 0.5 ? -1 : 1), false, 0.6 + 0.8 * hash(u, k, 218)]); line(end, 0.9); }
  }
  for (let s = 6 * M, i = 0; s < way.long - 6 * M; s += (9 + 11 * hash(i, 1, 219)) * M, i++) {
    const u = hash(i, 2, 219), a = u < 0.35 ? -hw + 2 : -hw + width * Math.floor(1 + u * 3), b = u < 0.35 || u > 0.7 ? hw - 2 : a + width * 1.4, pts = [];
    for (let o = a; o < b; o += 9) pts.push([s + wave(o * 3, i, 3 * M) * 7 + (o - a) * (hash(i, 3, 219) - 0.5) * 0.12, o, true, 0.5 + 0.7 * hash(o, i, 220)]);
    if (pts.length > 1) line(pts, 0.8);
  }
}

/** Lines: white between the lanes, stop lines, crosswalks, and the stalls of the parking lots, with cars on some. */
export function drawMarks(X, way) {
  const { T, mid: main, near, hw } = X, streets = X.streets, crossed = crossings(T, way), inside = s => crossed.some(([a, b]) => s > a - 1 && s < b), y = 0.66, width = hw * 2 / LANES;
  const strip = (s0, s1, o0, o1, c) => { const m = Math.max(1, Math.ceil((s1 - s0) / 40)); for (let k = 0; k < m; k++) { const a = s0 + (s1 - s0) * k / m, b = s0 + (s1 - s0) * (k + 1) / m, P = (s, o) => { const p = way.at(s, o); return [p[0], y, p[1]]; }; main.quad(P(a, o0), P(b, o0), P(b, o1), P(a, o1), c, PAINT, [0, 1, 0]); } };
  // 10 ft of line, 30 ft of gap, 4 in wide; they end 15 m ahead of a stop line, where they are solid
  const ahead = s => crossed.some(([a]) => s < a && s > a - 15 * M);
  for (let s = 0; s < way.long - 40 * FEET; s += 40 * FEET) for (let k = 1; k < LANES; k++) if (!inside(s) && !inside(s + 10 * FEET) && !ahead(s + 5 * FEET)) strip(s, s + 10 * FEET, -hw + width * k - 0.6, -hw + width * k + 0.6, WHITE);
  for (const [a] of crossed) for (let k = 1; k < LANES; k++) strip(a - 15 * M, a - 2, -hw + width * k - 0.6, -hw + width * k + 0.6, WHITE);
  // the left lane is for turning ahead of the wide openings of the median: a solid line beside it
  const turning = s => [2, 6].some(k => streets(...way.at(s, -hw - k * M), 60) < 0); let from = null;
  for (let s = 0; s < way.long; s += 2 * M) { const on = turning(s) && !inside(s); if (on && from === null) { from = s; if (s > 60 * M && turning(s + 10 * M)) for (let u = s - 45 * M; u < s; u += 12 * M) if (!inside(u) && !inside(u + 12 * M)) strip(u, u + 12 * M, -hw + width - 0.6, -hw + width + 0.6, WHITE); } if (!on) from = null; }
  // a stop line 2 ft wide, and a crosswalk of bars along the way of the cars
  const bars = (p, t, o0, o1, along, deep) => { const q = [-t[1], t[0]], P = (u, o) => [p[0] + t[0] * u + q[0] * o, y + 0.05, p[1] + t[1] * u + q[1] * o]; for (let o = o0; o < o1 - 6; o += 12) main.quad(P(along, o), P(along + deep, o), P(along + deep, o + 6), P(along, o + 6), WHITE, PAINT, [0, 1, 0]); };
  const stop = ({ x, z, turn, half }) => { const t = [Math.cos(turn), Math.sin(turn)], q = [-t[1], t[0]], P = (u, o) => [x + t[0] * u + q[0] * o, y, z + t[1] * u + q[1] * o]; main.quad(P(-6, -half + 3), P(0, -half + 3), P(0, half - 3), P(-6, half - 3), WHITE, PAINT, [0, 1, 0]); return [[x, z], t]; };
  for (const j of T.circuit.signals) {
    for (const m of j.main) { const [p, t] = stop(m); if (j.name) { bars(p, t, -hw + 6, hw - 3, 12, 27); const b = way.of(...m.post) - 2 * M; bars(way.at(b), way.dir(b), -hw + 6, hw - 3, -14, 27); } }
    for (const c of j.cross) { const [p, t] = stop(c), outer = c.at < 0 && !!j.name && (() => { const r = roadQuery(null, T, p[0], p[1], Infinity).mi, q = T.nrm[r]; return (p[0] - T.pts[r][0]) * q[0] + (p[1] - T.pts[r][1]) * q[1] > 0; })(); if (outer) bars(p, t, -c.half * 2.8, c.half, 10, 24); }
  }
  // stalls 9 ft wide and 18 ft deep on both sides of the aisles, where the lot is that wide
  const lot = T.circuit.map, all = streets;
  for (const [kind, half, flat] of T.circuit.lanes) if (kind === 0 && half === AISLE) pairs(flat).forEach((b, i, l) => {
    const a = l[i - 1]; if (!a) return;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], q = [-t[1], t[0]], P = (u, o) => [a[0] + t[0] * u + q[0] * o, a[1] + t[1] * u + q[1] * o], V = p => [p[0], y, p[1]];
    for (const s of [-1, 1]) for (let u = 5 * FEET; u < long - 4 * FEET; u += 9 * FEET) { const o = s * (half + 1), e = s * (half + 18 * FEET); if ([o + s * 8, e].every(v => { const p = P(u, v); return lot.at(...p) === 4 && all(...p, 60) > 3; })) { near.quad(...(s > 0 ? [V(P(u, o)), V(P(u + 1.2, o)), V(P(u + 1.2, e)), V(P(u, e))] : [V(P(u, e)), V(P(u + 1.2, e)), V(P(u + 1.2, o)), V(P(u, o))]), WHITE, PAINT, [0, 1, 0]); if (hash(...P(u, e), 221) < 0.45) parkAlong(X, ...P(u + 4.5 * FEET, s * (half + 9 * FEET)), Math.atan2(q[1] * s, q[0] * s)); } }
  });
}
const AISLE = 26; // half of a parking aisle, 2.6 m, from tools/circuits/circuits.py

/** Everything of a town but its buildings. Built flat, for flush() to lift onto the ground. */
export function buildTown(X) {
  const way = X.way = measure(X);
  drawSignals(X); drawRoadSigns(X, way); drawPlaces(X, way); drawPower(X, way); drawBillboards(X, way); drawExtras(X, way); drawPosts(X, way); drawMarks(X, way); drawCracks(X, way);
}
/** What the files of the town collect. near and mid: things that are drawn only up to some 400 and 700 m away. */
export function openTown(X) { Object.assign(X, { boards: [], signals: [], poles: [], masts: [], lamps: [], parked: [], shops: 0, near: new MeshB(), mid: new MeshB(), streets: laneEdge(X.T, [0]), level: p => elevAt(X.T, ...p) }); }
/** Hands both to the blocks. T: lift them onto the hills. */
export function closeTown({ chunks, near, mid }, T) { for (const [m, name] of [[near, NEAR], [mid, MID]]) { chunks.add(m.a, T, () => name); m.a.length = 0; } }
/** Which blocks the parts of the other buildings and streets go to: houses in the second row and all their windows are not seen from afar. */
export const townLayer = ({ T, hw }) => (m, x, z) => { const d = roadQuery(null, T, x, z, 1600).d - hw; return m === 4 || m === 14 || m === 18 || m === 8 ? (d > 500 ? NEAR : MID) : d > 900 ? MID : ''; };
