// A real circuit as the maps have it: its slopes, the land around it, gravel, roads, buildings, stands, walls and woods. T.circuit is made by tools/circuits/ from OpenStreetMap, laser heights and tree heights; docs/real-circuits.md says how.
// Fetched with the first such track (world/venue-kit.js), not in the start download.
import { CELL, inPolygon, laneEdge, pairs } from '../../physics/circuit.js';
import { edgeAt } from '../../physics/survey.js';
import { elevAt, terrainAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd, looseWall } from './capture.js';
import { corner as key, Corners, createKept } from './corners.js';
import { buildBurnYard } from './burnyard.js';
import { buildCentral, coreOf } from './central.js';
import { CLOSE, FAR, MARKS, ROUGH, SMALL } from './chunks.js';
import { growConcourse, layConcourse, openConcourse, raiseConcourse } from './concourse.js';
import { growDearborn, layDearborn, openDearborn, raiseDearborn } from './dearborn.js';
import { METRE as PERSON } from './people.js';
import { placePosts } from './posts.js';
import { growRaceway, layRaceway, openRaceway, raiseRaceway } from './raceway.js';
import { buildRoads } from './road.js';
import { buildSpeedway } from './speedway.js';
import { triangles } from './touge.js';
import { buildTown, closeTown, drawStreet, openTown, townLayer } from './town.js';
import { drawFront, drawRoof, frontOf, landmarks, shopOf } from './town-shops.js';
import { hash, patches } from './woods.js';

const FULL = 36 * 6000; // so many numbers of finished triangles are kept before they go to their blocks: a phone has little memory
const METRE = 10.17, U = 20, TOP = 12, LEAST = 1, ROUGH_CELLS = 4; // the smallest square of the ground is 2 m, 8 m where it is far from the camera, the whole of it 8 km wide
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const heading = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]);

/** The other roads with a point every 24 or nearer, fewer where the ground is even: [{ kind, half, line }]. */
const lanesOf = T => T.circuit.lanes.map(([kind, half, flat]) => {
  const line = [], raw = pairs(flat);
  raw.slice(1).forEach((b, i) => {
    const a = raw[i], P = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], h = k => elevAt(T, ...P(k)); let m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24));
    while (m > 1) { const less = Math.ceil(m / 2); let bent = 0; for (let k = 0; k < less; k++) bent = Math.max(bent, Math.abs(h((k + 0.5) / less) - (h(k / less) + h((k + 1) / less)) / 2)); if (bent > 0.4 || roadQuery(null, T, ...P(0.5), 400).d < 200) break; m = less; }
 for (let k = i ? 1 : 0; k <= m; k++) line.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); });
  return { kind, half, line };
});

/** The ground, in squares: small ones beside the road and where gravel or asphalt ends, larger ones the flatter and the further away it is. Under the roads it lies a little lower, under the middle of the track there is none. */
function buildLand(X, land, lane, woods) {
  const { T, E, main, hw } = X, half = 2 ** (TOP - 1), fromX = CELL * Math.round((T.ww / 2 - half * U) / CELL), fromZ = CELL * Math.round((T.wh / 2 - half * U) / CELL), X_ = i => fromX + i * U, Z_ = j => fromZ + j * U;
  const away = (x, z, limit = Infinity) => roadQuery(null, X.lower || T, x, z, limit).d - hw, heights = [new Corners(), new Corners()], fine = new Set(), blockOf = (x, z) => `${Math.floor(x / X.block)},${Math.floor(z / X.block)}`; let leaves = [], corners = new Corners(), rough = false;
  const low = (x, z) => { const d = away(x, z, hw + 60); let h = elevAt(T, x, z); if (d > 3000) return h; const e = d > 30 ? lane(x, z, 90) : 0; if (X.bridge) { const q = roadQuery(null, T, x, z, hw + 60); if (q.d < hw + 24 && X.bridge(q.mi)) h = Math.min(h, terrainAt(T, ...T.pts[q.mi], q.mi).h - 14); } return rough ? h - clamp((60 - d) / 60, 0, 1) * 7 - clamp((50 - e) / 50, 0, 1) * 4 : h - clamp((4 - d) / 14, 0, 1) * 6 - clamp((2 - e) / 10, 0, 1) * 2.4; };
  const high = (i, j) => { const k = key(i, j), known = heights[+rough]; let h = known.get(k); if (h !== h) known.set(k, h = low(X_(i), Z_(j))); return h; };
  const plain = new Corners(), flat = (i, j) => { const k = key(i, j); let h = plain.get(k); if (h !== h) plain.set(k, h = elevAt(T, X_(i), Z_(j))); return h; };
  const bent = (i, j, s, miss) => { const h = s / 2, a = flat(i, j), b = flat(i + s, j), c = flat(i, j + s), f = flat(i + s, j + s); return Math.abs(flat(i + h, j + h) - (a + b + c + f) / 4) > miss || Math.abs(flat(i + h, j) - (a + b) / 2) > miss || Math.abs(flat(i, j + h) - (a + c) / 2) > miss || Math.abs(flat(i + s, j + h) - (b + f) / 2) > miss || Math.abs(flat(i + h, j + s) - (c + f) / 2) > miss; };
  const core = coreOf(T), visit = (i, j, s) => {
    if (core && X_(i) < core[2] && X_(i + s) > core[0] && Z_(j) < core[3] && Z_(j + s) > core[1]) { // central.js draws this rectangle
      if (X_(i) >= core[0] && X_(i + s) <= core[2] && Z_(j) >= core[1] && Z_(j + s) <= core[3]) return;
      const q = s / 2; visit(i, j, q); visit(i + q, j, q); visit(i, j + q, q); visit(i + q, j + q, q); return;
    }
    const h = s / 2, x = X_(i + h), z = Z_(j + h), reach = s * U * 0.71, m = away(x, z), d = m - reach;
    if (m + reach < (rough ? -40 : -26)) return; // under the road
    const map = land.cut, own = map && (land.at(x, z) === 4 || s < 32 && map(X_(i), Z_(j), s)); // asphalt of a proving ground, however far from the lap
    let more = s > 256;
    if (map && rough && !more && s === ROUGH_CELLS) more = map(X_(i), Z_(j), s); // or its roads would come apart in the distance
    if (!more && s > (rough ? ROUGH_CELLS : LEAST)) {
      const most = d < 60 ? 2 : d < 300 ? 4 : d < 1000 ? 8 : d < 4000 ? 16 : 64;
      more = s > most;
      if (!more) more = bent(i, j, s, d < 200 || own ? 0.4 : map && d < 4000 ? Math.min(2.5, 0.8 + (d - 200) * 0.0035) : 0.8 + (d - 200) * 0.0035);
      if (!more && map) more = map(X_(i), Z_(j), s);
      if (!more && d < 3000) more = s >= 16 ? land.busy(X_(i), Z_(j), s / 16) : s > (d < 100 ? 1 : d < 500 ? 2 : 4) && land.near(x, z) < reach;
      if (!more && d < 1500 && s > (d < 500 ? 2 : 4)) more = lane(x, z, 300) < reach;
    }
    if (more) { visit(i, j, h); visit(i + h, j, h); visit(i, j + h, h); visit(i + h, j + h, h); return; }
    leaves.push([i, j, s]);
    corners.set(key(i, j), 1); corners.set(key(i + s, j), 1); corners.set(key(i, j + s), 1); corners.set(key(i + s, j + s), 1);
  };
  visit(0, 0, 2 ** TOP);

  const rock = X.rock || [0.42, 0.39, 0.34], floor = mix(E.ground, [0.12, 0.17, 0.08], 0.62), COLOURS = [null, [0.74, 0.66, 0.49], X.trail || [0.47, 0.4, 0.3], E.trap, E.asphalt.map(v => v * 1.12)];
  const looks = createKept(), look = (x, z, kind) => { const i = (x - fromX) / U, j = (z - fromZ) / U; return Number.isInteger(i) && Number.isInteger(j) ? looks.of(i, j, kind, () => lookAt(x, z, kind)) : lookAt(x, z, kind); };
  const lookAt = (x, z, kind) => {
    const far = away(x, z, 7000), w = clamp(far / 16, 12, 400), dx = elevAt(T, x + w, z) - elevAt(T, x - w, z), dz = elevAt(T, x, z + w) - elevAt(T, x, z - w), l = Math.hypot(dx, 2 * w, dz), n = [-dx / l, 2 * w / l, -dz / l];
    let colour = kind === 4 && X.pave ? X.pave(x, z) : COLOURS[kind]; if (!kind && X.lawn?.(x, z)) colour = [0.24, 0.42, 0.13]; if (!kind) colour ||= X.field?.(x, z);
    if (!colour) {
      const d = far, mown = clamp(1 - (d - 40) / 160, 0, 1), p = patches(x / 260, z / 260, 71);
      colour = mix(mix(mix(E.ground, E.runoff, mown), floor, woods(x, z) * (1 - mown * 0.8)), rock, clamp((0.8 - n[1]) / 0.2, 0, 1) * 0.7).map(c => c * (0.93 + 0.14 * p));
    }
    return { n, colour, m: kind === 4 ? 12 : kind === 3 ? 15 : kind ? 11 : 16 };
  };
  const P = (x, z, h) => ({ 0: x, 1: z, h, e: 0 }), point = (p, kind) => { const v = look(p[0], p[1], kind); main.v([p[0], p.h, p[1]], v.n, v.colour, v.m); };
  const tri = (a, b, c, kind) => { if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-3) return; point(a, kind); point(c, kind); point(b, kind); };
  const cut = (list, one, two) => { // along the edge of kind one; the rest is two
    const on = list.filter(p => p.e < 0).length;
    if (on === 0 || on === 3) { tri(...list, on ? one : two); return; }
    const q = list.findIndex(p => (p.e < 0) === (on === 1)), a = list[q], b = list[(q + 1) % 3], c = list[(q + 2) % 3], meet = p => { const k = a.e / (a.e - p.e); return P(a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k, a.h + (p.h - a.h) * k); }, m = meet(b), n = meet(c), [near, rest] = on === 1 ? [one, two] : [two, one];
    tri(a, m, n, near); tri(m, b, c, rest); tri(m, c, n, rest);
  };
  const between = (i0, j0, i1, j1, out) => { // corners of smaller neighbours on a side
    const i = (i0 + i1) / 2, j = (j0 + j1) / 2;
    if (Math.abs(i1 - i0) + Math.abs(j1 - j0) < 2 || !corners.has(key(i, j))) return;
    between(i0, j0, i, j, out); out.push([i, j]); between(i, j, i1, j1, out);
  };
  const draw = flush => {
    for (const [i, j, s] of leaves) {
      if (main.a.length > FULL) flush();
      const round = [[i, j]], u = i + s, v = j + s; between(i, j, u, j, round); round.push([u, j]); between(u, j, u, v, round); round.push([u, v]); between(u, v, i, v, round); round.push([i, v]); between(i, v, i, j, round);
      const p = round.map(([a, b]) => P(X_(a), Z_(b), high(a, b))), busy = land.cut || s < 16 && land.busy(X_(i), Z_(j), 1), kinds = busy ? p.map(q => land.at(q[0], q[1])) : [0], most = Math.max(...kinds);
      const c = p.length > 4 ? P(X_(i + s / 2), Z_(j + s / 2), s > 1 ? high(i + s / 2, j + s / 2) : low(X_(i + s / 2), Z_(j + s / 2))) : null, put = kinds.some(k => k !== most) ? (() => { const rest = kinds.find(k => k !== most); for (const q of c ? [...p, c] : p) q.e = Math.min(land.off(most, q[0], q[1]), 60); return (...t) => cut(t, most, rest); })() : (...t) => tri(...t, most);
      if (c) p.forEach((a, q) => put(a, p[(q + 1) % p.length], c)); else { put(p[0], p[1], p[2]); put(p[0], p[2], p[3]); }
    }
  };
  X.measured = { leaves: leaves.length };
  // blocks with small squares get a second ground of larger ones, to be seen from afar
  for (const [i, j, s] of leaves) if (s < ROUGH_CELLS) for (const a of [0, s]) for (const b of [0, s]) fine.add(blockOf(X_(i + a), Z_(j + b)));
  const far = (x, z) => Math.hypot(x - T.ww / 2, z - T.wh / 2) > 26000;
  const close = () => X.flushWide((_, x, z) => (fine.has(blockOf(x, z)) ? CLOSE : far(x, z) ? FAR : '')), coarse = () => X.flushWide((_, x, z) => (fine.has(blockOf(x, z)) ? ROUGH : null));
  draw(close); close();
  leaves = []; corners = new Corners(); rough = true;
  visit(0, 0, 2 ** TOP);
  draw(coarse); coarse();
}

/** The track, with its worn lane, and beside it a strip of grass that runs down into the ground: so nothing of the ground, which is made of larger squares, shows on the road or leaves a gap beside it. step: 4 for the one seen from afar. */
function drawRoad(X, step = 1) {
  const { T, main, at, hw, n, asp, E } = X, off = new Float32Array(n), up = [0, 1, 0], rub = asp.map((v, k) => v * (k === 2 ? 0.86 : 0.84)), y = 0.3, own = X.site?.kind === 'raceway'; // its asphalt has no lap painted on it
  for (let i = 0; i < n; i++) { let s = 0; for (let j = -12; j <= 12; j++) s += T.kap[((i + j) % n + n) % n]; off[i] = clamp(-s / 25 * hw * 260, -hw * 0.5, hw * 0.5); }
  const side = (i, s) => (T.circuit.map.at(...at(i, 0, s * (hw + 12))) === 4 ? [E.asphalt.map(v => v * 1.12), 12] : [E.runoff, 16]);
  const line = i => [[-hw - 16, -5, ...side(i, -1)], [-hw, y, ...side(i, -1)], [-hw, y, asp, 12], [off[i] - hw * 0.42, y, asp, 12], [off[i], y, rub, 12], [off[i] + hw * 0.42, y, asp, 12], [hw, y, asp, 12], [hw, y, ...side(i, 1)], [hw + 16, -5, ...side(i, 1)]].map(([o, h, c, m]) => { const p = at(i, 0, o); if (own && m === 12) c = X.pave(...p); return [[p[0], h + (X.above ? X.above(...p, i) : 0), p[1]], up, c, m]; });
  for (let i = 0, a = line(0); i < n; i += step) { const b = line(i + step >= n ? 0 : i + step); for (let k = 0; k < 8; k++) if (k !== 1 && k !== 6 && !(X.bridge?.(i) && k % 7 === 0)) { main.v(...a[k]); main.v(...b[k]); main.v(...b[k + 1]); main.v(...a[k]); main.v(...b[k + 1]); main.v(...a[k + 1]); } a = b; }
}

/** The bridge where the track crosses itself: X.bridge(i): is this point of the lap on it, X.above(x, z, i): how high the road is over the ground there. The road on it is drawn with the rest. */
function bridge(X) {
  const { T } = X, { deck } = T.circuit;
  if (!deck) return;
  const each = X.n / T.ctrl.length, from = Math.ceil((deck.at + 1.6) * each), to = Math.floor((deck.at + deck.h.length - 2.6) * each), of = i => ((i % X.n) + X.n) % X.n;
  X.bridge = i => of(i - from) <= to - from;
  X.above = (x, z, i) => terrainAt(T, x, z, i).h - elevAt(T, x, z);
  X.lower = { pts: T.pts.filter((_, i) => !X.bridge(i)) };
}
function drawBridge(X) {
  if (!X.bridge) return;
  const { T, main, hw, at } = X, grey = [0.62, 0.62, 0.61], edge = hw + 9;
  for (let i = 0; i < X.n; i++) if (X.bridge(i)) {
    const P = (k, o, up) => { const p = at(k, 0, o); return [p[0], terrainAt(T, ...at(k, 0, 0), k).h + up, p[1]]; }, j = i + 1, q = T.nrm[i];
    main.quad(P(i, -edge, -12), P(j, -edge, -12), P(j, edge, -12), P(i, edge, -12), [0.45, 0.45, 0.45], 7, [0, -1, 0]);
    for (const s of [-1, 1]) for (const [a, ya, b, yb, n] of [[edge, -12, edge, 10, [q[0] * s, 0, q[1] * s]], [edge, 10, edge - 4, 10, [0, 1, 0]], [edge - 4, 10, hw, -1, [-q[0] * s, 0.4, -q[1] * s]]]) main.quad(P(i, a * s, ya), P(j, a * s, ya), P(j, b * s, yb), P(i, b * s, yb), grey, 7, n);
  }
}

/** What the maps have too close to the track, or across it: a wall loses the part, a building or a stand is left out. The road is drawn evenly wide, the real one is not. */
function keepOff({ T, hw }) {
  const ROOM = 10, on = (x, z) => roadQuery(null, T, x, z, 200).d < hw + ROOM, touches = p => p.some((a, i) => { const b = p[(i + 1) % p.length], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20) || 1; for (let k = 0; k < m; k++) if (on(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m)) return true; return false; });
  const walls = [];
  for (const [kind, flat] of T.circuit.walls) {
    let line = []; const end = () => { if (line.length > 2) walls.push([kind, line]); line = []; };
    pairs(flat).forEach((b, i, p) => {
      const a = p[i - 1] || b, m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12) || 1; let was = !on(...a);
      for (let k = 1; k <= m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m, ok = !on(x, z); if (ok && (!was || k === m)) line.push(x, z); else if (!ok && was) { if (k > 1) line.push(a[0] + (b[0] - a[0]) * (k - 1) / m, a[1] + (b[1] - a[1]) * (k - 1) / m); end(); } was = ok; }
    });
    end();
  }
  return { walls, buildings: T.circuit.buildings.filter(([, , flat]) => !touches(pairs(flat))), stands: T.circuit.stands.filter(([[x0, z0, x1, z1]]) => !touches([[x0, z0], [x1, z1]])) };
}

/** Pit lane, paddock and public roads, built flat for flush() to lift. */
function drawLanes(X, lanes) {
  const { T, main, E } = X, colours = [E.asphalt.map(v => v * (T.cruise ? 1.05 : 1.15)), T.circuit.core?.yard ? [0.35, 0.35, 0.355] : E.asphalt.map(v => v * 1.03), [0.5, 0.44, 0.34], [0.66, 0.65, 0.62]];
  lanes.forEach(({ kind, half, line }, k) => {
    const y = (kind === 1 ? 0.18 : 0.5) + kind * 0.03 + (k % 5) * 0.012, n = line.length, side = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, c = colours[kind], m = kind === 3 ? 7 : kind === 2 ? 11 : 12;
    // white lines along the pit lane, not where it meets the track, and no scraps of them
    const lined = [-1, 1].map(s => { const on = line.map((p, i) => { const q = side(i); return kind === 1 && half > 30 && roadQuery(null, T, p[0] + q[0] * s * half, p[1] + q[1] * s * half, 200).d >= X.hw + 14; }); for (let i = 0; i < n; i++) if (on[i] && !on[i - 1]) { let j = i, l = 0; while (on[j + 1]) { l += Math.hypot(line[j + 1][0] - line[j][0], line[j + 1][1] - line[j][1]); j++; } if (l < 200) on.fill(false, i, j + 1); i = j; } return on; });
    let was = side(0);
    for (let i = 0; i < n - 1; i++) {
      const now = side(i + 1), P = (p, s, o) => [p[0] + s[0] * o, y, p[1] + s[1] * o], strip = (o0, o1, col, mat, up = 0) => { const q = [P(line[i], was, o0), P(line[i + 1], now, o0), P(line[i + 1], now, o1), P(line[i], was, o1)]; for (const v of q) v[1] += up; main.quad(...q, col, mat, [0, 1, 0]); };
      strip(-half, half, c, m);
      [-1, 1].forEach((s, q) => { if (lined[q][i] && lined[q][i + 1]) strip(Math.min(s * (half - 4), s * (half - 6)), Math.max(s * (half - 4), s * (half - 6)), [0.86, 0.86, 0.84], 8, 0.12); });
      was = now;
    }
  });
}

function drawWater(X) {
  const { T, main } = X;
  for (const [name, rings] of T.circuit.land) if (name === 'water') {
    const p = pairs(rings[0]), y = p.map(q => elevAt(T, ...q)).sort((a, b) => a - b)[Math.floor(p.length * 0.3)] + 1.5;
    for (const t of triangles(p)) { const [a, b, c] = t.map(i => [p[i][0], y, p[i][1]]); main.tri(a, b, c, [0.14, 0.24, 0.29], 10, [0, 1, 0]); }
  }
}

const WALLS = [[0.66, 0.66, 0.65], [0.78, 0.76, 0.72], [0.72, 0.68, 0.6], [0.7, 0.72, 0.74], [0.6, 0.6, 0.62]], ROOFS = [[0.36, 0.35, 0.36], [0.5, 0.5, 0.5], [0.44, 0.3, 0.24], [0.62, 0.63, 0.65]];
/** Buildings by their outlines: level, so at their own heights and not lifted. */
function drawBuildings(X) {
  const { T, main, rec } = X, looks = T.cruise ? landmarks(X) : new Map();
  for (const building of X.map.buildings) {
    const own = looks.get(building), [, kind, flat] = building, tall = own?.tall || building[0], walls = [];
    const p = pairs(flat), n = p.length, h = p.map(q => elevAt(T, ...q)), base = Math.min(...h) - 8, top = Math.max(...h) * 0.5 + (Math.min(...h) + tall / 10 * METRE) * 0.5 + tall / 20 * METRE, turn = p.reduce((v, a, i) => v + a[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * a[1], 0) > 0 ? 1 : -1;
    const luck = hash(p[0][0], p[0][1], 91), size = Math.abs(p.reduce((v, a, i) => v + a[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * a[1], 0)) / 2 / METRE ** 2, shop = T.cruise && size > 90 && shopOf(X, p, kind, turn), wall = own ? own.wall : shop ? frontOf(...p[0]) : kind === 3 ? [0.66, 0.68, 0.7] : WALLS[Math.floor(luck * WALLS.length)], roof = ROOFS[Math.floor(hash(p[0][0], p[0][1], 92) * ROOFS.length)], open = kind === 1, home = !shop && !own && !kind && size < 260 && n === 4 && tall < 90;
    const eaves = home ? top - 0.28 * (top - base) : top, plain = X.site && roadQuery(null, T, ...p[0], 2600).d >= 2600; // 250 m from the lap nobody sees a window
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * turn, nz = -(b[0] - a[0]) / l * turn, quad = (y0, y1, c, m, out = 0) => { const q = [[a[0] + nx * out, y0, a[1] + nz * out], [b[0] + nx * out, y0, b[1] + nz * out], [b[0] + nx * out, y1, b[1] + nz * out], [a[0] + nx * out, y1, a[1] + nz * out]]; main.quad(...(turn > 0 ? [q[1], q[0], q[3], q[2]] : q), c, m, [nx, 0, nz]); };
      if (open) { main.box(a[0], (base + top) / 2, a[1], 3, top - base, 3, [0.5, 0.52, 0.55], 0, heading(a, b)); quad(top - 5, top, [0.8, 0.8, 0.8], 0); continue; }
      quad(base, eaves, wall, kind === 3 && !shop ? 3 : 0);
      if (own) walls.push({ a, b, n: [nx, nz], ground: Math.max(h[i], h[(i + 1) % n]), top: eaves, road: shop?.edge === i });
      else if (shop && shop.edges.includes(i)) { drawFront(X, a, b, Math.max(h[i], h[(i + 1) % n]), eaves, [nx, nz], wall, shop.edge === i); quad(eaves - 5, eaves + 4, roof.map(v => v * 0.8), 0, 1); continue; }
      const floors = Math.max(1, Math.round((eaves - Math.max(...h)) / 33)), g = Math.max(h[i], h[(i + 1) % n]);
      if (l > 40 && !(plain && home) && kind !== 2 && kind !== 3 && !own?.bare && !(shop && tall < 80)) for (let f = 0; f < floors; f++) { const y = g + (eaves - g) * (f + 0.35) / floors, up = (eaves - g) / floors * 0.42, long = (l > 160 && !own) || plain, m = long ? 1 : Math.max(1, Math.floor(l / 38)); for (let w = 0; w < m; w++) { const u0 = long ? 14 / l : (w + 0.22) / m, u1 = long ? 1 - 14 / l : (w + 0.78) / m, W = (u, yy) => [a[0] + (b[0] - a[0]) * u + nx * 0.4, yy, a[1] + (b[1] - a[1]) * u + nz * 0.4], q = [W(u0, y), W(u1, y), W(u1, y + up), W(u0, y + up)]; main.quad(...(turn > 0 ? [q[1], q[0], q[3], q[2]] : q), [0.17, 0.21, 0.25], long ? 14 : 4, [nx, 0, nz]); } }
      if (kind === 2) { const m = Math.max(1, Math.round(l / 45)); if (l > 60) for (let w = 0; w < m; w++) { const W = (u, yy) => [a[0] + (b[0] - a[0]) * u + nx * 0.4, yy, a[1] + (b[1] - a[1]) * u + nz * 0.4], q = [W((w + 0.12) / m, g), W((w + 0.88) / m, g), W((w + 0.88) / m, g + (eaves - g) * 0.72), W((w + 0.12) / m, g + (eaves - g) * 0.72)]; main.quad(...(turn > 0 ? [q[1], q[0], q[3], q[2]] : q), [0.28, 0.3, 0.33], 3, [nx, 0, nz]); } }
      else if (!home && !plain) quad(eaves - 5, eaves + 4, roof.map(v => v * 0.8), 0, 1);
    }
    if (home) { // a gable along the longer side
      const l0 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l1 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]), [a, b, c, d] = l0 >= l1 ? p : [p[1], p[2], p[3], p[0]], m = (q, r) => [(q[0] + r[0]) / 2, top + 2, (q[1] + r[1]) / 2], e = q => [q[0], eaves - 1, q[1]], r0 = m(a, d), r1 = m(b, c), both = (...t) => main.tri(...t, roof, 0);
      both(e(a), e(b), r1); both(e(a), r1, r0); both(e(d), r0, r1); both(e(d), r1, e(c));
      for (const [q, r, s] of [[a, d, r0], [b, c, r1]]) { main.tri(e(q), e(r), s, wall, 0); }
    } else for (const t of triangles(p)) { const [a, b, c] = t.map(i => [p[i][0], top, p[i][1]]); main.tri(a, b, c, roof, 0, [0, 1, 0]); }
    if (own) own.draw(X, walls); else if (shop) drawRoof(X, p, top, size);
    if (!open && (T.circuit.grounds || roadQuery(null, T, ...p[0], 1500).d < 900)) for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l * turn, nz = -(b[0] - a[0]) / l * turn; if (l > 6) rec.b.push([(a[0] + b[0]) / 2 - nx * 4, (a[1] + b[1]) / 2 - nz * 4, l / 2, 4, heading(a, b)]); }
  }
}

/** Stands: rows of seats rising away from the road, with spectators: the closer to the start, the fuller. Of so many only the nearest are drawn as shapes, people/cards.js has the rest. */
function drawStands(X) {
  const { T, main, rec, person } = X, seat = mulberry(4711), from = ([[x, z]]) => Math.hypot(x - T.pts[0][0], z - T.pts[0][1]), rowsOf = X.map.stands.slice().sort((a, b) => from(a) - from(b)), seats = rowsOf.reduce((v, [[x0, z0, x1, z1], depth]) => v + Math.hypot(x1 - x0, z1 - z0) / 5.7 * Math.max(2, Math.round(depth / 10 / 0.95)), 1);
  let people = 8700; const some = 4900 / seats; // in the stands near the start, and what is spread over all of them
  const SEATS = [[0.1, 0.24, 0.55], [0.62, 0.12, 0.13], [0.6, 0.62, 0.64], [0.12, 0.36, 0.3]];
  for (const [[x0, z0, x1, z1], depth, height, roofed] of rowsOf) {
    const l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, near = roadQuery(null, T, mx, mz, Infinity), road = T.pts[near.mi], s = (road[0] - mx) * -dz + (road[1] - mz) * dx > 0 ? -1 : 1; // away from the road
    const at = (u, v) => [x0 + dx * u - dz * v * s, z0 + dz * u + dx * v * s], deep = depth / 10 * METRE, rows = Math.max(2, Math.round(deep / METRE / 0.95)), run = deep / rows, ground = [0, 0.25, 0.5, 0.75, 1].flatMap(u => [0, 0.5, 1].map(v => elevAt(T, ...at(l * u, deep * v)))), low = Math.min(...ground), front = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(u => elevAt(T, ...at(l * u, 0)))), back = Math.max(...ground);
    const rise = Math.max(Math.min(4.8, height / 10 * METRE / rows), (back - front) / rows + 0.6), y0 = front + (rows > 6 ? 12 : 4), turn = -Math.atan2(dz, dx), toRoad = -Math.atan2(-dx * s, dz * s), colour = SEATS[Math.floor(hash(x0, z0, 93) * SEATS.length)];
    const box = (u0, u1, v0, v1, a, b, c, m) => { const p = at((u0 + u1) / 2, (v0 + v1) / 2); main.box(p[0], (a + b) / 2, p[1], u1 - u0, b - a, v1 - v0, c, m, turn); };
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * rise, v = r * run, face = at(0, v), end = at(l, v);
      const top = [[...at(0, v)], [...at(l, v)], [...at(l, v + run)], [...at(0, v + run)]].map(p => [p[0], y, p[1]]);
      main.quad(...(s > 0 ? [top[3], top[2], top[1], top[0]] : top), [0.56, 0.57, 0.58], 7, [0, 1, 0]);
      main.quad([face[0], r ? y - rise : low - 5, face[1]], [end[0], r ? y - rise : low - 5, end[1]], [end[0], y, end[1]], [face[0], y, face[1]], [0.5, 0.51, 0.53], 7, [dz * s, 0, -dx * s]);
      if (r === rows - 1) break;
      box(1, l - 1, v + run - 2.6, v + run - 0.2, y + rise * 0.8, y + rise * 0.8 + 0.7, colour, 0);
      for (let u = 3 + seat() * 3; u < l - 3; u += 5.7) if (seat() < Math.min(0.85, some + clamp(people / 8700, 0, 0.75))) { const p = at(u + seat(), v + run - 1); person(p[0], p[1], y - elevAt(T, p[0], p[1]), toRoad, seat() < 0.85); people--; }
    }
    const high = y0 + (rows - 1) * rise;
    for (const u of [0, l]) { const a = at(u, 0), b = at(u, deep), q = [[a[0], low - 5, a[1]], [b[0], low - 5, b[1]], [b[0], high + 9, b[1]], [a[0], y0, a[1]]], n = u ? [dx, 0, dz] : [-dx, 0, -dz]; main.quad(...q, [0.46, 0.48, 0.5], 7, n); }
    box(0, l, deep - 1, deep + 0.6, low - 5, high + 11, [0.42, 0.45, 0.48], 3);
    if (roofed) { const y = high + 34; for (let u = 6; u < l; u += Math.max(60, (l - 12) / Math.ceil((l - 12) / 90))) box(u - 1.2, u + 1.2, deep - 4, deep - 1.6, high, y, [0.8, 0.81, 0.82], 0); box(-4, l + 4, deep * 0.12, deep + 5, y, y + 3, [0.8, 0.81, 0.82], 17); }
    const c = at(l / 2, deep / 2); rec.b.push([c[0], c[1], l / 2, deep / 2, turn]); X.crowd.push(c);
  }
}

/** Piles of five black tyres, drawn on the side of the road and from above: every tyre is wider and lighter toward its top, which parts them with few triangles, because a track has 2,800 piles. n: toward the road. */
function stacks(main, at, k, count, n) {
  const a0 = Math.atan2(n[1], n[0]), rim = [0, 1, 2, 3].map(i => a0 + (i / 3 - 0.5) * 3.3), dark = [0.018, 0.018, 0.02], light = [0.1, 0.1, 0.105], side = [Math.cos(a0 + 1.57) * 3.2, Math.sin(a0 + 1.57) * 3.2];
  for (let t = 0; t < count; t++) {
    const [x, z] = at(k + (t + 0.5) / count, 3), turn = ((t * 7) % 5 - 2) * 0.13, V = (j, q, y, c) => { const e = rim[j] + turn; return [[x + Math.cos(e) * q, y, z + Math.sin(e) * q], [Math.cos(e), 0.1, Math.sin(e)], c, 0]; };
    for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) { const y0 = r * 2.15, y1 = y0 + 2.15, a = V(i, 2.9, y0, dark), b = V(i + 1, 2.9, y0, dark), c = V(i + 1, 3.4, y1, light), d = V(i, 3.4, y1, light); for (const v of [a, c, b, a, d, c]) main.v(...v); }
    const P = (u, w) => [x + side[0] * u + Math.cos(a0) * w, 10.75, z + side[1] * u + Math.sin(a0) * w]; main.quad(P(-1, -2.6), P(1, -2.6), P(0.72, 2.9), P(-0.72, 2.9), dark, 0, [0, 1, 0]);
    const B = (u, y) => { const p = P(u, -2.6); p[1] = y; return p; }; main.quad(B(1, 0), B(-1, 0), B(-1, 10.75), B(1, 10.75), dark, 0, [-Math.cos(a0), 0, -Math.sin(a0)]); // seen from behind
  }
}

/** Walls, rails, fences, tyres and hedges, built flat for flush() to lift. What a car hits is one box for each straight piece. */
const LOOSE = { 2: ['fence', -5, 0.7, 19.5], 3: ['tyrewall', -2, 3.5, 9.6], 4: ['hedge', -5, 4.2, 15.1] }; // what of the walls can come loose: kind, its middle across the solid box, half as deep, height
function drawWalls(X) {
  const { T, main, rec } = X, far = (x, z) => roadQuery(null, T, x, z, 600).d, post = [0.55, 0.56, 0.58];
  for (const [kind, flat] of X.map.walls) {
    const p = pairs(flat);
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.5) continue;
      const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, s = far(x - dz * 9, z + dx * 9) > far(x + dz * 9, z - dx * 9) ? 1 : -1, nx = -dz * s, nz = dx * s, d = far(x, z), turn = heading(a, b); // n: away from the road
      if (d < 1400 || T.circuit.grounds) { if (kind === 0) rec.concrete.push(rec.b.length); rec.b.push([x + nx * 5, z + nz * 5, l / 2 + 1, 6.6, turn]); const w = LOOSE[kind]; if (w) looseWall(X, w[0], Math.max(1, Math.ceil(l / 42)), w[1] * s, w[2], w[3]); }
      const m = Math.max(1, Math.ceil(l / 42)), at = (k, o) => [a[0] + dx * l * k / m + nx * o, a[1] + dz * l * k / m + nz * o];
      const face = (k, o0, y0, o1, y1, c, mat, n, wide = 1) => { const q = [[...at(k, o0), y0], [...at(k + wide, o0), y0], [...at(k + wide, o1), y1], [...at(k, o1), y1]].map(v => [v[0], v[2], v[1]]); main.quad(...q, c, mat, n); };
      const fenced = kind === 0 && d < T.width / 2 + 260;
      for (let k = 0; k < m; k++) {
        if (kind === 0) {
          const c = [0.74, 0.74, 0.71];
          face(k, 0, -3, 0, 10, c, 7, [-nx, 0, -nz]); face(k, 0, 10, 3, 10, c, 7, [0, 1, 0]); face(k, 3, -3, 3, 10, c, 7, [nx, 0, nz]);
        } else if (kind === 1) {
          for (const y of X.site ? [1.5, 4.7, 7.9] : [3.4, 7]) face(k, 0, y, 0.5, y + 2.7, X.site ? [0.46, 0.51, 0.54] : [0.5, 0.51, 0.52], 10, [-nx * 0.95, 0.3, -nz * 0.95]);
          face(k + 0.49, 0.8, -2, 0.8, X.site ? 11 : 9, post, 10, [-nx, 0, -nz], 0.02);
          if (X.site) for (const y of [1.5, 4.7, 7.9]) face(k, 1, y, 0.9, y + 2.7, [0.4, 0.45, 0.48], 10, [nx, 0, nz]);
        } else if (kind === 3 && X.site) { stacks(main, at, k, Math.max(1, Math.round(l / m / 6.6)), [-nx, -nz]);
        } else if (kind === 3) {
          const n = Math.max(1, Math.round(l / m / 6.6)); for (let t = 0; t < n; t++) { const q = at(k + (t + 0.5) / n, 3); main.lathe([[3.3, 0], [3.3, 9.5], [0, 9.5]], 7, (t >> 1) % 2 ? [0.85, 0.85, 0.86] : [0.07, 0.07, 0.08], 0, q[0], 0, q[1]); }
        } else if (kind === 5) { // the brick wall of 1951, with a light cap
          const c = [0.47, 0.27, 0.2]; for (const [o, s] of [[0, -1], [3, 1]]) face(k, o, -6, o, 23, c, 18, [nx * s, 0, nz * s]); face(k, -0.4, 23, 3.4, 23, [0.66, 0.63, 0.57], 7, [0, 1, 0]); for (const [o, s] of [[-0.4, -1], [3.4, 1]]) face(k, o, 21.8, o, 23, [0.6, 0.57, 0.51], 7, [nx * s, 0, nz * s]);
        } else if (kind === 4) { const c = [0.16, 0.25, 0.1]; face(k, -4, -2, -3, 15, c, 0, [-nx, 0.3, -nz]); face(k, -3, 15, 3, 15, c, 0, [0, 1, 0]); face(k, 4, -2, 3, 15, c, 0, [nx, 0.3, nz]); }
        if (kind === 2 || fenced) { // wire: posts and lines, as thin as it looks from the car
          const y = fenced ? 10 : 0, up = fenced ? 24 : 19, o = fenced ? 2 : 0, l1 = l / m; face(k, o, y - 1, o, y + up, post, 10, [-nx, 0, -nz], 0.9 / l1);
          for (const v of fenced ? [0.33, 0.66, 1] : [0.12, 0.5, 1]) face(k, o, y + up * v - 0.25, o, y + up * v + 0.25, [0.6, 0.62, 0.64], 10, [-nx, 0, -nz]);
        }
      }
    }
  }
}

/** Where the trees are: { woods(x, z): 0 to 1, cells: f(x, z, high, dense) for every square with trees }. */
function woodsOf({ trees: g }) {
  const at = (i, j) => { const v = i < 0 || j < 0 || i >= g.nx || j >= g.nz ? 0 : parseInt(g.d[j * g.nx + i], 36); return v > 10 ? v - 10 : v; }, dense = (i, j) => i >= 0 && j >= 0 && i < g.nx && j < g.nz && parseInt(g.d[j * g.nx + i], 36) > 10;
  return {
    woods: (x, z) => { const fx = (x - g.x0) / g.G - 0.5, fz = (z - g.z0) / g.G - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, w = (a, b) => (dense(a, b) ? 1 : at(a, b) ? 0.45 : 0); return (w(i, j) * (1 - u) + w(i + 1, j) * u) * (1 - v) + (w(i, j + 1) * (1 - u) + w(i + 1, j + 1) * u) * v; },
    each(f) { for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) { const v = at(i, j); if (v) f(g.x0 + i * g.G, g.z0 + j * g.G, 3 + (v - 1) * 3, dense(i, j), g.G); } },
  };
}

/** In a town: would the crown of a tree stand in a wall, a sign, a traffic light or a street lamp, or a low one over the road? r: its radius, d: from the trunk to the road. */
function inTheWay(X, x, z, r, d) {
  return d < r || X.inWall(x, z, r * 0.85) || standing(X)(x, z, r);
}
const CROWN = 200; // units: no crown is wider
/** Everything of the town that stands there, by squares: f(x, z, r) says whether some of it is within r. */
function standing(X) {
  if (X.standing) return X.standing;
  const S = 200, cells = new Map(), add = (x, z, more) => { const w = CROWN + more; for (let i = Math.floor((x - w) / S); i <= (x + w) / S; i++) for (let j = Math.floor((z - w) / S); j <= (z + w) / S; j++) { const k = i * 8192 + j, l = cells.get(k); if (l) l.push([x, z, more]); else cells.set(k, [[x, z, more]]); } };
  for (const p of X.poles) add(p[0], p[1], 32); for (const l of X.signals) add(l[0], l[2], 4); for (const p of X.lamps) add(p[0], p[1], 26);
  for (const { corners: [a, b] } of X.boards) add((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.hypot(a[0] - b[0], a[2] - b[2]) / 2);
  return X.standing = (x, z, r) => { const l = cells.get(Math.floor(x / S) * 8192 + Math.floor(z / S)); if (l) for (const [px, pz, more] of l) if (Math.hypot(px - x, pz - z) < r + more) return true; return false; };
}

const MOST = 20000;
/** Trees where the measured tree heights show them, of the kinds of the region and as tall. */
function plant(X, wood, free) {
  const { T, hw, main, grove } = X, spots = [], away = (x, z) => roadQuery(null, T, x, z, Infinity).d - hw, wide = new Map(), WIDE = 800;
  /** The same for a whole wood, much quicker: far from the road it only has to be on the right side of 3000 and 4500, which the distance of the nearest of a few places says. */
  const about = (x, z) => {
    const i = Math.round(x / WIDE), j = Math.round(z / WIDE), key = `${i},${j}`, off = Math.hypot(x - i * WIDE, z - j * WIDE); if (!wide.has(key)) wide.set(key, away(i * WIDE, j * WIDE));
    const d = wide.get(key); return d - off > 4500 || d - off > 3000 && d + off < 4500 ? d : away(x, z);
  };
  wood.each((x, z, tall, dense, G) => {
    const d = about(x + G / 2, z + G / 2), n = (T.circuit.core ? 1.9 : X.site?.kind === 'raceway' ? 1.5 : 1) * (dense ? (d < 350 ? 2.6 : d < 900 ? 1.7 : d < 2200 ? 0.9 : d < 4500 ? 0.4 : 0.22) : d < 2200 ? 0.9 : 0.35); // the films of Michigan Central show about twice as many as one tree for each square of the tree heights
    for (let k = 0; k < n; k++) if (hash(x, z, 100 + k) < n - k) spots.push([Math.round(x + G * hash(x, z, 110 + k)), Math.round(z + G * hash(x, z, 120 + k)), tall * (0.72 + 0.34 * hash(x, z, 130 + k)), d]);
  });
  const thin = Math.min(1, MOST / Math.max(1, spots.length)), own = spots.filter(([x, z, , d]) => (d < 400 || hash(x, z, 140) < thin) && free(x, z, d < 60 ? 14 : 8));
  // what grows lower than the tree heights show, beside the road: gorse, broom, buckthorn in the dunes
  for (let i = 0; i < X.n && X.groves; i++) for (const side of [-1, 1]) {
    const p = X.at(i, 0, side * (hw + 110 + 800 * hash(i, side, 151) ** 1.6)), u = hash(i, side, 152);
    if (u < grove.scrub * 0.36 * clamp(patches(p[0] / 210, p[1] / 210, 57) * 3 - 0.9, 0, 1) && away(...p) > 100 && free(...p, 8)) own.push([...p, 1 + 2 * hash(i, side, 153), 999]);
  }
  const pick = (list, u) => { for (const k of list) { if (u <= k[1]) return k; u -= k[1]; } return list[0]; };
  for (const [x, z, tall, d] of own) {
    if (T.circuit.core?.speedway && !Number.isNaN(X.ground.y(x, z))) continue; // its trees are in the core's own list
    if (T.cruise && inTheWay(X, x, z, tall * METRE * 0.34, tall < 9 ? d : 1e3)) continue;
    const y = elevAt(T, x, z), g = 0.8 + 0.32 * hash(x, z, 2);
    if (tall >= 4.2 && d < 3000 && (edgeAt(T, x, z) < 340 || X.site?.kind === 'raceway' && d < 700)) X.trunks.push([x, z, 3]);
    if (!X.groves) { const h = tall * METRE, c = [0.17 * g, 0.29 * g, 0.12 * g]; if (d < 1500) main.lathe([[h * 0.3, h * 0.18], [h * 0.36, h * 0.45], [0, h]], 5, c, 0, x, y, z); continue; }
    if (tall < 4.2) { const [kind] = pick(grove.bushes, hash(x, z, 53)), t = grove.wash || [1.22, 1.22, 1.16]; X.trees.push({ x, y: y - 1.5, z, kind, tall: tall * METRE, turn: hash(x, z, 7) * 6.283, tint: [t[0] * g, t[1] * g, t[2] * g, 0], bush: true }); continue; }
    // the kind that grows about as tall as the tree there, more likely the more there are of it
    const list = grove.kinds.map(k => [k[0], k[1] * (k[0] === 'cherry' ? 0.25 : 1) * Math.exp(-(((tall - (k[2] + k[3]) / 2) / 6) ** 2)) + 0.004]), all = list.reduce((v, k) => v + k[1], 0), p = clamp((patches(x / 430, z / 430, 51) - 0.5) * 1.75 + 0.5, 0, 1), [kind] = pick(list.map(k => [k[0], k[1] / all]), hash(x, z, 51) < 0.5 ? p : hash(x, z, 52));
    X.trees.push({ x, y: y - 2, z, kind, tall: tall * METRE, turn: hash(x, z, 4) * 6.283, tint: [1.22 * g, 1.22 * g, 1.16 * g, 0] });
  }
}

/** Marker boards before the corners. */
function drawBoards(X) {
  const { T, main, at, yawOf, hw, n } = X;
  for (let i = 40, last = -200; i < n; i++) {
    const k = Math.abs(T.kap[i]);
    if (!(k > 1 / 620 && Math.abs(T.kap[i - 1]) <= 1 / 620) || i - last < 60) continue;
    last = i;
    const s = T.kap[i] > 0 ? -1 : 1;
    for (let m = 1; m <= 3; m++) {
      const b = i - Math.round(m * 50 * METRE / 10), p = at(b, 0, s * (hw + 40));
      if (b < 0 || X.onRoad(p[0], p[1], 22)) continue;
      const cs = capBeg(X); main.box(p[0], 5, p[1], 1, 10, 1, [0.3, 0.3, 0.33], 0); main.box(p[0], 11, p[1], 1, 7, 9, [0.96, 0.96, 0.96], 0, yawOf(b));
      for (let q = 0; q < m; q++) main.box(p[0], 8.8 + q * 2.2, p[1], 1.2, 1.1, 6.4, [0.05, 0.05, 0.06], 0, yawOf(b));
      capEnd(X, cs, p[0], p[1], 'board', yawOf(b));
    }
  }
}

/** What was built flat gets the slope of the ground it is lifted onto, or the light on a hill is wrong. a: vertices of MeshB. */
function tilt(T, a) {
  const known = new Float64Array(1024 * 5).fill(NaN); // x, z and the slope there: each point comes up to six times, soon after another
  for (let i = 0; i < a.length; i += 12) if (a[i + 4] > 0.95 && a[i + 11] !== 10) {
    const x = a[i], z = a[i + 2], k = ((Math.imul(x * 64 | 0, 73856093) ^ Math.imul(z * 64 | 0, 19349663)) >>> 12 & 1023) * 5;
    if (known[k] !== x || known[k + 1] !== z) { const dx = (elevAt(T, x + 6, z) - elevAt(T, x - 6, z)) / 12, dz = (elevAt(T, x, z + 6) - elevAt(T, x, z - 6)) / 12, l = Math.hypot(dx, 1, dz); known[k] = x; known[k + 1] = z; known[k + 2] = -dx / l; known[k + 3] = 1 / l; known[k + 4] = -dz / l; }
    a[i + 3] = known[k + 2]; a[i + 4] = known[k + 3]; a[i + 5] = known[k + 4];
  }
}

/** X: from scene.js. */
export function buildCircuit(X) {
  const { T, main, rec, chunks } = X, land = T.circuit.map, lane = laneEdge(T), wood = woodsOf(T.circuit), lift = layer => { tilt(T, main.a); chunks.add(main.a, T, layer); main.a.length = 0; };
  rec.off++; X.map = keepOff(X); bridge(X); const [open, lay, raise, grow] = T.circuit.site?.kind === 'raceway' ? [openRaceway, layRaceway, raiseRaceway, growRaceway] : T.circuit.grounds ? [openDearborn, layDearborn, raiseDearborn, growDearborn] : [openConcourse, layConcourse, raiseConcourse, growConcourse]; if (T.circuit.site) open(X);
  if (T.circuit.core?.lawn) { const l = T.circuit.core.lawn.map(pairs); X.lawn = (x, z) => l.some(p => inPolygon(p, x, z)); }
  buildLand(X, land, lane, wood.woods);
  const far = T.cruise ? townLayer(X) : undefined;
  if (T.circuit.core) { X.triangles = triangles; (T.circuit.core.yard ? buildBurnYard : T.circuit.core.speedway ? buildSpeedway : buildCentral)(X, X.flushWide); drawLanes(X, lanesOf(T)); lift(); X.onGround(main.a); X.flushWide(); } else {
    const road = T.cruise ? drawStreet : drawRoad;
    road(X, T.cruise ? 2 : 1); lift(() => CLOSE); road(X, T.cruise ? 8 : 4); lift(() => ROUGH);
    if (T.cruise) openTown(X); else buildRoads(X);
    drawLanes(X, lanesOf(T)); if (T.cruise) { lift(far); buildTown(X); closeTown(X, T); } else if (!T.circuit.grounds) { drawBoards(X); } if (X.site) { if (T.circuit.grounds) lift(); lay(X); } lift(T.circuit.grounds ? () => MARKS : undefined);
  }
  drawWalls(X); lift(() => SMALL);
  drawBridge(X); drawBuildings(X); drawStands(X); drawWater(X); if (X.site) raise(X); X.flushWide(far); if (T.cruise) closeTown(X, null);
  const spots = new Set(), mark = (x, z) => spots.add(`${Math.floor(x / 24)},${Math.floor(z / 24)}`);
  for (const b of rec.b) { const c = Math.cos(b[4]), s = Math.sin(b[4]); for (let u = -b[2]; u <= b[2]; u += 14) for (let v = -b[3]; v <= b[3]; v += 14) mark(b[0] + u * c + v * s, b[1] - u * s + v * c); }
  for (const [, , flat] of X.map.buildings) { const p = pairs(flat), xs = p.map(q => q[0]), zs = p.map(q => q[1]); for (let x = Math.min(...xs); x < Math.max(...xs); x += 20) for (let z = Math.min(...zs); z < Math.max(...zs); z += 20) if (inPolygon(p, x, z)) mark(x, z); }
  const clear = (x, z) => [-9, 9].every(u => [-9, 9].every(v => !spots.has(`${Math.floor((x + u) / 24)},${Math.floor((z + v) / 24)}`)));
  X.inWall = (x, z, r) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => spots.has(`${Math.floor((x + r * Math.cos(k * Math.PI / 4)) / 24)},${Math.floor((z + r * Math.sin(k * Math.PI / 4)) / 24)}`));
  X.free = (x, z, room = 0) => roadQuery(null, T, x, z, 400).d > X.hw + 12 + room && clear(x, z) && lane(x, z, 90) > 4 + room * 0.4 && land.at(x, z) === 0 && (!land.cut || land.off(4, x, z) > 6 + room);
  X.across?.(); plant(X, wood, X.free); if (X.site) grow(X); X.flushWide(); if (!T.circuit.core && !T.cruise && !T.circuit.grounds) placePosts(X, lane);
  rec.off--;
}
