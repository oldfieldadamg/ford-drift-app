// Irwindale Speedway as Formula Drift used it: the ground, walls, lines, lamps and what stands around, from the shapes in T.circuit.core (tools/speedway/) that were traced on a laser scan. The grandstand is in speedway-stand.js, pictures, rubber and fences in world/speedway-art.js.
// What follows scan and photos and what is our own choice: docs/irwindale.md. Called by circuit.js, which draws the land, streets and buildings around it.
import { pairs } from '../../physics/circuit.js';
import { elevAt } from '../../physics/terrain.js';
import { roadQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { layParts, palm } from './burnyard.js';
import { capBeg, capEnd } from './capture.js';
import { pen, unpack } from './central.js';
import { SMALL } from './chunks.js';
import { MeshB } from './mesh.js';
import { buildStand } from './speedway-stand.js';
import { spot } from './speedway-atlas.js';
import { hash, patches } from './woods.js';
import { M, bleachers, frame } from './yard-pieces.js';

const PLAIN = 0, LAMP = 2, CONCRETE = 7, PAINT = 8, METAL = 10, SOIL = 11, ASPHALT = 12, GRASS = 16, WALL = 18, LIFT = 0.45;
const WHITE = [0.86, 0.86, 0.83], STEEL = [0.45, 0.46, 0.47], BLACK = [0.06, 0.06, 0.065], ROAD = ['oval', 'apron', 'inner', 'slab', 'concrete', 'lot'];
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** Pieces from tools/scenery/ around it, placed by tools/venues.mjs: [piece, metres east and north as on the scan, turn]. All our own choice. */
export const NEAR_SPEEDWAY = [['us/foodtruck', -139, 160, -0.41], ['us/foodtruck-2', -128, 155.5, -0.41], ['circuit/loos', -205, 187, -0.41], ['us/coach-1', -388, 60, 1.45], ['us/tailgate-1', -356, 143, 0.7], ['circuit/lorry-dark', -384, 38, 1.45], ['us/flags', -62, 124, 1.2], ['us/coach-2', -390, 120, 1.2]];
const HIGH = 1.07, THICK = 0.3, POST = 3.05, LEAN = 0.8; // of the walls; where the posts of the catch fence bend toward the track, and how far

function drawGround(X, C) {
  const n = (x, z, r, k) => patches(x / r, z / r, k), [, , west, east] = X.T.circuit.core.walls.map(pairs), gaps = [[west.at(-1), east[0]], [east.at(-1), west[0]]];
  const open = (x, z) => Math.min(...gaps.map(([[ax, az], [bx, bz]]) => { const u = bx - ax, v = bz - az, t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v), 0, 1); return Math.hypot(x - ax - t * u, z - az - t * v); })); // how far from the gaps between the inner walls: there both ovals are one piece of asphalt
  const oval = (x, z) => tint([0.475, 0.455, 0.445], 0.93 + 0.12 * n(x, z, 150, 41) + 0.05 * n(x, z, 34, 42));
  layParts(X, C, { // colours after the aerial picture of the USDA (NAIP)
    oval: (x, z) => [oval(x, z), ASPHALT],
    inner: (x, z) => [mix([0.41, 0.415, 0.39], [0.47, 0.46, 0.43], clamp(n(x, z, 240, 43) * 2 - 0.6, 0, 1)).map(v => v * (0.94 + 0.12 * n(x, z, 46, 44))), ASPHALT],
    apron: (x, z) => [mix(oval(x, z), tint([0.56, 0.535, 0.495], 0.92 + 0.12 * n(x, z, 110, 45)), clamp(open(x, z) / (22 * M) - 0.1, 0, 1)), ASPHALT],
    lot: (x, z) => [tint([0.475, 0.47, 0.45], 0.9 + 0.16 * n(x, z, 260, 46)), ASPHALT],
    slab: (x, z) => [tint([0.63, 0.61, 0.57], 0.88 + 0.16 * n(x, z, 45, 47)), CONCRETE], concrete: (x, z) => [tint([0.64, 0.62, 0.58], 0.88 + 0.16 * n(x, z, 70, 48)), CONCRETE],
    sand: (x, z) => [mix([0.62, 0.55, 0.43], [0.55, 0.49, 0.37], n(x, z, 90, 49)), SOIL],
    grass: (x, z) => [mix([0.31, 0.4, 0.2], [0.47, 0.44, 0.26], clamp(n(x, z, 75, 50) * 2.2 - 0.75, 0, 1)), GRASS],
  });
}

/** Everything painted: the edges of both ovals, lines across, old lines that shine through, the squares at start and finish. */
function drawPaint(X, C, { laid, line }) {
  const { core } = X.T.circuit, put = (l, wide, c, up) => line(pairs(l), wide, c, PAINT, up, 14, ROAD);
  for (const l of core.white) put(l, 1.25, WHITE, 0.3); for (const l of core.bars) put(l, 1.5, tint(WHITE, 0.97), 0.32); for (const l of core.strip) put(l, 1.1, tint(WHITE, 0.85), 0.3);
  for (const l of core.faint) put(l, 0.9, [0.57, 0.56, 0.53], 0.26); for (const l of core.old) put(l, 0.9, [0.55, 0.54, 0.52], 0.24);
  for (const [ax, az, bx, bz, wide, k] of core.checkers) {
    const l = Math.hypot(bx - ax, bz - az), side = wide * M / k, m = Math.round(l / side), t = [(bx - ax) / l, (bz - az) / l], P = (i, j) => [ax + t[0] * l * i / m - t[1] * side * (j - k / 2), az + t[1] * l * i / m + t[0] * side * (j - k / 2)];
    for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) laid([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], 0.31, (i + j) % 2 ? tint(WHITE, 0.95) : [0.1, 0.1, 0.105], PAINT, ROAD);
  }
}

/** A wall of white concrete with the catch fence on it. l: its middle, the track on its left. Returns nothing; the net goes into `net`, signs into `art`. */
function drawWall(X, G, S, art, net, ground, l, rnd, bank) {
  const { rec } = X, n = l.length, side = l.map((_, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / s, -(b[0] - a[0]) / s]; }), y = l.map(p => ground(...p) - 0.3), at = (i, o, h) => [l[i][0] + side[i][0] * o * M, y[i] + h * M, l[i][1] + side[i][1] * o * M], half = THICK / 2;
  const face = (i, o0, h0, o1, h1, c, m, q) => G.quad(at(i, o0, h0), at(i + 1, o0, h0), at(i + 1, o1, h1), at(i, o1, h1), c, m, [side[i][0] * q[0], q[1], side[i][1] * q[0]]);
  let way = 0, name = 0;
  for (let i = 0; i < n - 1; i++) {
    const s = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]) / M, c = tint(WHITE, 0.92 + rnd() * 0.08), low = mix(c, [0.3, 0.3, 0.31], bank ? 0.42 : 0.2);
    face(i, half + 0.02, -0.1, half + 0.01, 0.2, low, CONCRETE, [1, 0]); face(i, half + 0.01, 0.2, half, HIGH, c, CONCRETE, [1, 0]); face(i, half, HIGH, -half, HIGH, tint(c, 0.97), CONCRETE, [0, 1]); face(i, -half, HIGH, -half, -0.3, tint(c, 0.86), CONCRETE, [-1, 0]);
    // signs painted on the wall, each over two pieces, with bare wall between
    if (i % 2 === 0) name = i < n - 2 && hash(i, l[0][0], 3) < 0.62 ? 1 + Math.floor(hash(i, l[0][0], 4) * 12) : 0;
    if (name) { const u0 = 1 - (i % 2) * 0.5, u1 = u0 - 0.5, nn = [side[i][0], 0, side[i][1]], c4 = [[i, 0.16, u0, 0], [i + 1, 0.16, u1, 0], [i + 1, HIGH - 0.02, u1, 1], [i, HIGH - 0.02, u0, 1]]; for (const e of [0, 1, 2, 0, 2, 3]) { const [j, h, u, v] = c4[e]; art.push(...at(j, half + 0.014, h), ...nn, 1, 1, 1, ...spot(`wall${name}`, u, v), 5); } } // from the track its left end is the later point
    // black and coloured scrapes where cars hang their tails on it
    for (let k = 0; k < (bank ? 5 : 2); k++) { const u = rnd(), w = 0.12 + rnd() * 0.5, h = 0.12 + rnd() ** 1.6 * 0.62, t = 0.012 + rnd() ** 3 * 0.1, P = (v, e) => { const a = at(i, half + 0.022, e), b = at(i + 1, half + 0.022, e); return a.map((q, j) => q + (b[j] - q) * Math.min(1, v)); }, d = rnd() < 0.8 ? [0.13, 0.13, 0.135] : [[0.5, 0.1, 0.08], [0.1, 0.2, 0.45], [0.75, 0.45, 0.1]][Math.floor(rnd() * 3)]; S.quad(P(u, h), P(u + w, h + 0.01), P(u + w * 0.9, h + t), P(u + 0.03, h + t), mix(c, d, 0.35 + rnd() * 0.45), CONCRETE, [side[i][0], 0, side[i][1]]); }
    // the net: upright, then bent over the track
    for (const [o0, h0, o1, h1, v0] of [[-0.02, HIGH, -0.02, POST, 0], [-0.02, POST, LEAN, POST + 0.72, POST - HIGH]]) { const v1 = v0 + Math.hypot(o1 - o0, h1 - h0), q = [[i, o0, h0, way, v0], [i + 1, o0, h0, way + s, v0], [i + 1, o1, h1, way + s, v1], [i, o1, h1, way, v1]]; for (const e of [0, 1, 2, 0, 2, 3]) { const [j, o, h, u, v] = q[e]; net.push(...at(j, o, h), side[i][0], 0.2, side[i][1], 1, 1, 1, u / 2.4, v / 1.2, 5); } }
    way += s;
    if (i % 2 === 0) { // posts, every 6.2 m
      const F = frame(S, l[i][0], l[i][1], y[i], -Math.atan2(-side[i][0], side[i][1])), p = (o, h) => [0, o, h]; F.bar(p(-half - 0.05, 0.25), p(-half - 0.05, POST), 0.09, STEEL, METAL, 5); F.bar(p(-half - 0.05, POST), p(LEAN, POST + 0.74), 0.075, STEEL, METAL, 5); F.block(-0.1, 0.1, -half - 0.12, -half, 0.35, 0.9, tint(STEEL, 0.8), METAL);
    }
  }
  for (const [i, e] of [[0, -1], [n - 1, 1]]) { const t = [-side[i][1] * e, 0, side[i][0] * e]; G.quad(at(i, -half, -0.3), at(i, half, -0.3), at(i, half, HIGH), at(i, -half, HIGH), tint(WHITE, 0.8), CONCRETE, t); }
  for (let i = 0; i < n - 1; i += 2) { const a = l[i], b = l[Math.min(n - 1, i + 2)], s = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(n - 1, i + 1), o = -0.15 * M; rec.concrete.push(rec.b.length); rec.b.push([(a[0] + b[0]) / 2 + side[k][0] * o, (a[1] + b[1]) / 2 + side[k][1] * o, s / 2, 0.3 * M, -Math.atan2(b[1] - a[1], b[0] - a[0])]); } // its front face is that of the wall
}

/** Walls of advertising, on posts, looking at the track. */
function drawBoards(X, G, art, ground, mid) {
  const { rec } = X; let k = 0;
  for (const [tall, flat] of X.T.circuit.core.boards) {
    const l = pairs(flat), rows = tall > 5 ? 2 : 1, each = Math.min(2.86, (tall - 0.4) / rows);
    for (let i = 1; i < l.length; i++, k++) {
      const [a, b] = [l[i - 1], l[i]], s = Math.hypot(b[0] - a[0], b[1] - a[1]) / M, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], F0 = -Math.atan2(b[1] - a[1], b[0] - a[0]), front = (mid[0] - c[0]) * Math.sin(F0) + (mid[1] - c[1]) * Math.cos(F0) > 0, F = frame(G, ...c, Math.min(ground(...a), ground(...b)) - 0.2, front ? F0 : F0 + Math.PI), w = s / 2; // its picture is on +v
      F.block(-w, w, -0.1, 0, 0.2, tall, [0.34, 0.35, 0.36], METAL); for (const u of [-w + 0.1, w - 0.1]) F.bar([u, -0.22, 0], [u, -0.22, tall], 0.14, STEEL, METAL, 5); F.bar([0, -0.15, tall * 0.8], [0, -2.2, 0], 0.08, STEEL, METAL, 4);
      for (let r = 0; r < rows; r++) { const h1 = tall - 0.06 - r * (each + 0.05), h0 = h1 - each, n = F.N(0, 1, 0), q = [[-w + 0.03, h0, 0, 0], [w - 0.03, h0, 1, 0], [w - 0.03, h1, 1, 1], [-w + 0.03, h1, 0, 1]]; for (const e of [0, 1, 2, 0, 2, 3]) { const [u, h, p, v] = q[e]; art.push(...F.P(u, 0.02, h), ...n, 1, 1, 1, ...spot(`big${(k * 3 + r * 5) % 8 + 1}`, p, v), 5); } }
      rec.b.push([...c, w * M, 0.35 * M, F0]);
    }
  }
}

/** A mast with floodlights, built flat for capEnd(). heads: rows of lamps. It looks along +v. */
function mast(mesh, x, z, turn, tall, rows) {
  const F = frame(mesh, x, z, 0, turn), r = 0.13 + tall * 0.007; mesh.lathe([[0.5 * M, 0], [0.5 * M, 0.5 * M], [r * M, 0.52 * M], [r * 0.45 * M, tall * M], [0, tall * M]], 9, tint(STEEL, 1.25), METAL, x, 0, z);
  for (let e = 0; e < rows; e++) { const h = tall - 0.5 - e * 1.25; F.bar([-2.3, 0.2, h], [2.3, 0.2, h], 0.11, STEEL, METAL, 5); for (let i = 0; i < 5; i++) { const u = -2 + i; F.block(u - 0.35, u + 0.35, 0.16, 0.5, h + 0.04, h + 0.72, [0.4, 0.41, 0.42], METAL); F.face([[u - 0.32, 0.56, h + 0.02], [u + 0.32, 0.56, h + 0.02], [u + 0.32, 0.505, h + 0.7], [u - 0.32, 0.505, h + 0.7]], [1, 0.98, 0.92], LAMP, [0, 0.95, -0.3]); } }
}

const TEAMS = [[[0.82, 0.81, 0.78], [0.62, 0.07, 0.06]], [[0.1, 0.105, 0.115], [0.85, 0.42, 0.05]], [[0.78, 0.78, 0.77], [0.08, 0.2, 0.5]], [[0.09, 0.16, 0.36], [0.85, 0.85, 0.83]], [[0.55, 0.06, 0.06], [0.88, 0.88, 0.86]], [[0.16, 0.17, 0.18], [0.35, 0.62, 0.12]]];
/** A team's trailer, long and wide in metres, built flat: box, ribs, wheels, a stripe in the team's colour. */
function trailer(mesh, x, z, turn, L, W, k) {
  const F = frame(mesh, x, z, 0, turn), a = L / 2, b = W / 2, [body, stripe] = TEAMS[k % TEAMS.length], big = L > 10, H = big ? 4.05 : 3.1, low = big ? 1.15 : 0.62, rear = big ? -a + 1.6 : -0.4;
  F.block(-a, a, -b, b, low, H, body); F.block(-a + 0.05, a - 0.05, -b + 0.05, b - 0.05, H, H + 0.05, tint(body, 1.05), METAL); F.block(-a + 0.4, big ? a - 3.2 : a - 0.6, -b + 0.06, b - 0.06, low - 0.45, low, BLACK, METAL);
  for (const s of [-1, 1]) {
    F.face([[-a + 0.1, s * (b + 0.012), low + 0.35], [a * 0.35, s * (b + 0.012), low + 0.35], [a * 0.7, s * (b + 0.012), H - 0.5], [-a + 0.1, s * (b + 0.012), low + (H - low) * 0.55]], stripe, PLAIN, [0, s, 0]); F.face([[a * 0.45, s * (b + 0.012), low + 0.35], [a * 0.53, s * (b + 0.012), low + 0.35], [a * 0.88, s * (b + 0.012), H - 0.5], [a * 0.8, s * (b + 0.012), H - 0.5]], stripe, PLAIN, [0, s, 0]);
    for (const e of [0, 1]) F.wheel(rear + e * (big ? 1.25 : 0.85), s * (b - 0.2), big ? 0.5 : 0.36, big ? 0.5 : 0.36, 0.28, s, [0.7, 0.7, 0.71], 12); if (big) F.block(a - 2.8, a - 2.6, s * (b - 0.5), s * (b - 0.3), 0, low, tint(STEEL, 0.7), METAL); else F.bar([a, s * 0.5, low], [a + 1.2, 0, low], 0.09, STEEL, METAL, 4);
    F.block(-a + 0.1, a - 0.1, s * (b + 0.02), s * b, H - 0.16, H - 0.1, tint(body, 0.6), METAL); F.block(-a, -a - 0.02, s * 0.3, s * (b - 0.1), low + 0.1, 1.6, [0.4, 0.05, 0.05]);
  }
  F.face([[-a - 0.012, -b + 0.1, low + 0.1], [-a - 0.012, b - 0.1, low + 0.1], [-a - 0.012, b - 0.1, H - 0.15], [-a - 0.012, -b + 0.1, H - 0.15]], tint(body, 0.86), METAL, [-1, 0, 0]);
}

/** A tent roof on four legs, 3 m square, built flat. */
function canopy(mesh, x, z, turn, col) { const F = frame(mesh, x, z, 0, turn), w = 1.5; for (const s of [-1, 1]) for (const t of [-1, 1]) F.bar([s * w, t * w, 0], [s * w, t * w, 2.2], 0.05, STEEL, METAL, 4); for (const [p, q, n] of [[[-w, -w], [w, -w], [0, -0.6, 0.8]], [[w, -w], [w, w], [0.6, 0, 0.8]], [[w, w], [-w, w], [0, 0.6, 0.8]], [[-w, w], [-w, -w], [-0.6, 0, 0.8]]]) { F.face([[...p, 2.2], [...q, 2.2], [0, 0, 3.15], [0, 0, 3.15]], col, PLAIN, n); F.face([[...p, 1.95], [...q, 1.95], [...q, 2.2], [...p, 2.2]], tint(col, 0.85), PLAIN, [n[0], n[1], 0]); } }

/** One piece of the water barricade: hollow plastic, 1.9 m, filled with water. */
function water(X, x, z, turn, k) { const b = capBeg(X), F = frame(X.main, x, z, 0, turn), c = k % 2 ? [0.78, 0.1, 0.06] : [0.86, 0.86, 0.84], w = 0.94; for (const s of [-1, 1]) { F.face([[-w, s * 0.27, 0], [w, s * 0.27, 0], [w, s * 0.27, 0.22], [-w, s * 0.27, 0.22]], tint(c, 0.8), PLAIN, [0, s, 0]); F.face([[-w, s * 0.27, 0.22], [w, s * 0.27, 0.22], [w, s * 0.13, 0.5], [-w, s * 0.13, 0.5]], c, PLAIN, [0, s * 0.89, 0.45]); F.face([[-w, s * 0.13, 0.5], [w, s * 0.13, 0.5], [w, s * 0.1, 0.92], [-w, s * 0.1, 0.92]], c, PLAIN, [0, s, 0.07]); F.block(s * w, s * (w + 0.04), -0.1, 0.1, 0.1, 0.8, tint(c, 0.7)); for (const u of [-0.5, 0, 0.5]) F.block(u - 0.05, u + 0.05, s * 0.115, s * 0.135, 0.52, 0.88, tint(c, 0.72)); } F.face([[-w, -0.1, 0.92], [w, -0.1, 0.92], [w, 0.1, 0.92], [-w, 0.1, 0.92]], tint(c, 1.05), PLAIN, [0, 0, 1]); capEnd(X, b, x, z, 'hay', turn); }

/** A flat building beside the stands: snacks, tickets, workshops. */
function house(X, G, ground, [x, z, L, W, turn, H]) {
  const F = frame(G, x, z, Math.min(...[-1, 1].flatMap(s => [-1, 1].map(t => { const c = Math.cos(turn), q = Math.sin(turn), u = s * L / 2 * M, v = t * W / 2 * M; return ground(x + u * c + v * q, z + v * c - u * q); }))) - 0.3 * M, turn), a = L / 2, b = W / 2, wall = [0.75, 0.71, 0.63];
  F.block(-a, a, -b, b, 0, H, wall, WALL); F.block(-a - 0.35, a + 0.35, -b - 0.35, b + 0.35, H, H + 0.35, [0.52, 0.16, 0.12]); F.block(-a, a, -b, b, H + 0.3, H + 0.38, [0.6, 0.59, 0.57], CONCRETE);
  for (const s of [-1, 1]) { const m = Math.max(1, Math.floor(L / 4)); for (let k = 0; k < m; k++) { const u = -a + (k + 0.5) * L / m; if ((k + (s > 0)) % 3 === 0) F.block(u - 0.5, u + 0.5, s * (b + 0.03), s * b, 0.3, 2.45, [0.3, 0.32, 0.34], METAL); else { F.block(u - 1.1, u + 1.1, s * (b + 0.03), s * b, 1.3, 2.4, [0.16, 0.18, 0.2], METAL); F.block(u - 1.25, u + 1.25, s * (b + 0.35), s * b, 1.2, 1.28, [0.6, 0.6, 0.6], METAL); F.face([[u - 1.3, s * (b + 0.02), 2.75], [u + 1.3, s * (b + 0.02), 2.75], [u + 1.3, s * (b + 0.95), 2.5], [u - 1.3, s * (b + 0.95), 2.5]], k % 2 ? [0.62, 0.1, 0.08] : [0.12, 0.2, 0.42], PLAIN, [0, s * 0.3, 0.95]); } } }
  X.rec.b.push([x, z, a * M, b * M, turn]);
}

export function buildSpeedway(X, flush) {
  const { T, main, rec, person } = X, { core } = T.circuit, { origin: [ox, oz] } = core, C = unpack(T.circuit), P = (e, n) => [ox + e * M, oz - n * M], rnd = mulberry(20111015), near = new MeshB(), art = [], net = [];
  const ground = (x, z) => { const y = C.y(x, z); return Number.isNaN(y) ? elevAt(T, x, z) + LIFT : y; }, off = (x, z) => roadQuery(null, T, x, z, 900).d, mid = T.pts.reduce((s, p) => [s[0] + p[0] / T.pts.length, s[1] + p[1] / T.pts.length], [0, 0]), low = ground(...mid), towards = (x, z, [u, v] = mid) => -Math.atan2(v - z, u - x);
  X.lamps = []; X.ground = C; X.parked = []; X.onGround = a => { for (let i = 0; i < a.length; i += 12) a[i + 1] += ground(a[i], a[i + 2]) - 0.3; };
  drawGround(X, C); flush(); drawPaint(X, C, pen(X, C)); flush();
  core.walls.forEach((flat, k) => drawWall(X, main, near, art, net, ground, pairs(flat), rnd, k !== 1));
  drawBoards(X, main, art, ground, mid); const lamps = buildStand(X, near, art, ground, rnd), glare = lamps.map(l => l.slice(0, 3)); for (const h of core.houses) house(X, main, ground, h);
  { const [x, z, L, W, turn] = core.bleacher, c = Math.cos(turn) * L / 2 * M, s = Math.sin(turn) * L / 2 * M, away = (mid[0] - x) * Math.sin(turn) + (mid[1] - z) * Math.cos(turn) > 0, dx = Math.sin(turn) * W / 2 * M * (away ? 1 : -1), dz = Math.cos(turn) * W / 2 * M * (away ? 1 : -1), a = [x + dx - c, z + dz + s], b = [x + dx + c, z + dz - s], face = towards(x, z); // the smaller stand in the north-west
    const { F, w, end } = bleachers(main, near, away ? b : a, away ? a : b, ground(x, z) - 0.2, W, { sit: p => { if (rnd() < 0.16) { person(p[0], p[2], 0, face + (rnd() - 0.5) * 0.4, true); X.people.at(-1).y = p[1]; } } }), p = F.P(0, end / 2, 0); rec.b.push([p[0], p[2], w * M, end / 2 * M, F.turn]); }
  { const [x, z] = core.flagman, turn = towards(...core.flagman), F = frame(main, x, z, ground(x, z), turn), S = frame(near, x, z, ground(x, z), turn); // the starter's stand, looks along +u
    F.block(-1.9, 0.5, -1.1, 1.1, 2.7, 2.8, STEEL, METAL); for (const [u, v] of [[-1.8, -1], [-1.8, 1], [0, -1], [0, 1]]) F.bar([u, v, 0], [u, v, 5], 0.1, [0.6, 0.08, 0.07], METAL, 5); F.block(-2, 0.7, -1.25, 1.25, 5, 5.12, [0.6, 0.08, 0.07]); for (const t of [3.3, 3.8]) { S.bar([0.5, -1.1, t], [0.5, 1.1, t], 0.05, [0.6, 0.08, 0.07]); for (const v of [-1.1, 1.1]) S.bar([-1.8, v, t], [0.5, v, t], 0.05, [0.6, 0.08, 0.07]); } F.block(0.5, 0.53, -1.1, 1.1, 2.75, 3.2, WHITE);
    const p = F.P(-0.4, 0, 0); person(p[0], p[2], 0, turn, false); Object.assign(X.people.at(-1), { y: p[1] + 2.8 * M, calm: 'flag', excited: 'flag' }); }
  // --- trees: date palms in the east, evergreens in rows beside the wall
  for (const [x, z, h] of core.palms) palm(X, main, x, z, ground(x, z) - 0.5, h, rnd, true);
  if (X.groves) { const kinds = [...X.grove.kinds].sort((a, b) => a[3] - b[3]); for (const [x, z, tall] of core.trees) { const g = 0.84 + 0.26 * hash(x, z, 2), [kind] = tall < 2.6 ? X.grove.bushes[0] : kinds.find(k => k[3] >= tall) || kinds.at(-1); X.trees.push({ x, y: ground(x, z) - 1, z, kind, tall: tall * M, turn: hash(x, z, 4) * 6.283, tint: [1.1 * g, 1.18 * g, g, 0], ...(tall < 2.6 && { bush: true }) }); } }
  for (const [x, z, tall] of core.trees) if (tall >= 2.6) X.trunks.push([x, z, 2.2]);
  flush(); X.chunks.add(near.a, null, () => SMALL); near.a.length = 0;

  // --- what a car can knock over
  X.byHand = true;
  const put = (kind, x, z, turn, f, ...more) => { const b = capBeg(X); f(main, x, z, turn, ...more); capEnd(X, b, x, z, kind, turn); return X.cap.at(-1); };
  for (const [[x, z], tall, rows, bright] of [...core.masts.map(p => [p, 21, 2, 1]), ...core.poles.map(([x, z, h]) => [[x, z], h, h > 25 ? 4 : 2, h > 25 ? 1.8 : 0.8])]) { const turn = towards(x, z) - Math.PI / 2, o = put('flood', x, z, turn, mast, tall, rows); o.pool = [0, 0]; o.glare = [-1, 1].map(s => [Math.cos(turn) * s * 1.2 * M + Math.sin(turn) * 0.7 * M, (tall - 0.3) * M, Math.cos(turn) * 0.7 * M - Math.sin(turn) * s * 1.2 * M]); lamps.push([x, ground(x, z) + tall * M, z, bright]); }
  // the water barricade that keeps the cars in the infield's bend: 7.4 m from the middle of the lane, on the side of the stands
  { const n = T.pts.length, [a, b] = [P(-229.7, 17), P(-162.8, 62.3)].map(q => T.pts.reduce((v, p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); return d < v[0] ? [d, i] : v; }, [Infinity, 0])[1]), i0 = Math.floor((a + b) / 2), q = P(-200.2, 49), side = Math.sign((q[0] - T.pts[i0][0]) * T.nrm[i0][0] + (q[1] - T.pts[i0][1]) * T.nrm[i0][1]); let last = null, k = 0;
    for (let i = a; i <= b; i += 0.1) { const j = Math.floor(i), f = i - j, u = T.pts[j], v = T.pts[(j + 1) % n], m = T.nrm[j], w = T.nrm[(j + 1) % n], o = side * 7.4 * M, p = [0, 1].map(e => u[e] + (v[e] - u[e]) * f + (m[e] + (w[e] - m[e]) * f) * o); if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.98 * M) continue; if (last) { const c = [(p[0] + last[0]) / 2, (p[1] + last[1]) / 2]; if ((k % 14) < 12) water(X, ...c, -Math.atan2(p[1] - last[1], p[0] - last[0]), k); k++; } last = p; } }
  // another one, from the tip of the western inner wall to the stands, closes the outer oval, as in the drawing of 2011; open where the crew gets through
  { const outer = pairs(core.walls[0]), west = pairs(core.walls[2]), to = q => (a, b) => (Math.hypot(b[0] - q[0], b[1] - q[1]) < Math.hypot(a[0] - q[0], a[1] - q[1]) ? b : a), corner = core.stand, tip = [west[0], west.at(-1)].reduce(to(corner)), end = outer.reduce(to(corner)), l = Math.hypot(end[0] - tip[0], end[1] - tip[1]) / M, turn = -Math.atan2(end[1] - tip[1], end[0] - tip[0]);
    for (let u = 1.6, k = 0; u < l - 1.2; u += 1.98, k++) if (u < l * 0.62 || u > l * 0.62 + 5) water(X, tip[0] + (end[0] - tip[0]) * u / l, tip[1] + (end[1] - tip[1]) * u / l, turn, k); }
  core.lorries.forEach(([x, z, L, W, turn], k) => { put('motorhome', x, z, turn, trailer, L, W, k); });
  // tents and people of the teams between the trailers
  const free = (x, z, r) => core.lorries.every(([a, b, L, W, t]) => { const c = Math.cos(t), s = Math.sin(t), u = (x - a) * c - (z - b) * s, v = (x - a) * s + (z - b) * c; return Math.abs(u) > L / 2 * M + r || Math.abs(v) > W / 2 * M + r; }) && rec.b.every(([a, b, hu, hv, t]) => { const c = Math.cos(t), s = Math.sin(t), u = (x - a) * c - (z - b) * s, v = (x - a) * s + (z - b) * c; return Math.abs(u) > hu + r || Math.abs(v) > hv + r; });
  for (const [e, n, t, c] of [[-368, 88, 0.2, [0.1, 0.1, 0.11]], [-366, 63, 0.1, [0.62, 0.07, 0.06]], [-371, 52, -0.1, [0.85, 0.85, 0.83]], [-366, 45, 0.15, [0.08, 0.2, 0.5]], [-358, 14, 0.5, [0.1, 0.1, 0.11]], [-353, 6, 0.6, [0.85, 0.42, 0.05]], [-377, 90, 0.1, [0.85, 0.85, 0.83]], [-352, 122, 0.8, [0.08, 0.2, 0.5]], [-331, 136, 0.7, [0.62, 0.07, 0.06]]]) { const p = P(e, n); if (free(...p, 18)) put('small', ...p, t, canopy, c); }
  for (let k = 0; k < 60; k++) { const [e, n] = [[-367, 82], [-369, 58], [-366, 42], [-358, 16], [-350, 2], [-346, 126]][k % 6], p = P(e + (rnd() - 0.5) * 13, n + (rnd() - 0.5) * 16); if (free(...p, 5) && off(...p) > 110) person(...p, 0, towards(...p) + (rnd() - 0.5) * (k % 3 ? 1 : 6), false); }
  // the cars that wait in front of the stands, each with an umbrella and somebody beside it
  const wall = pairs(core.walls[0]), start = core.flagman; let waits = 0;
  const FIELD = [['nissan_silvia_s13_1992', [0.75, 0.55, 0.06]], ['mustang', [0.6, 0.07, 0.07]], ['toyota_ae86_trueno', [0.86, 0.86, 0.84]], ['bmw_525i_e34_1990', [0.07, 0.15, 0.36]], ['nissan_silvia_s13_1992', [0.86, 0.86, 0.84]], ['toyota_ae86_trueno_coupe_beams', [0.05, 0.05, 0.055]], ['mustang', [0.08, 0.2, 0.42]], ['nissan_silvia_s13_1992', [0.12, 0.4, 0.2]], ['bmw_525i_e34_1990', [0.7, 0.7, 0.71]]];
  for (let i = 1, way = 0; i < wall.length && waits < FIELD.length; i++) {
    const a = wall[i - 1], b = wall[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], p = [b[0] + t[1] * 3.4 * M, b[1] - t[0] * 3.4 * M]; way += s; if (way < 7.2 * M || Math.hypot(b[0] - start[0], b[1] - start[1]) < 6 * M || !inFront(core.stand, b) || off(...p) < 14 * M) continue; way = 0;
    const [id, colour] = FIELD[waits], yaw = Math.atan2(t[1], t[0]) + 0.55, side = [-t[1], t[0]]; waits++; X.parked.push({ id, x: p[0], y: p[1], z: elevAt(T, ...p), a: yaw, steer: (rnd() - 0.5) * 0.4, colour }); rec.b.push([...p, 22, 9.5, -yaw]);
    const q = [p[0] + side[0] * 20 + t[0] * 26, p[1] + side[1] * 20 + t[1] * 26]; person(...q, 0, towards(...q) + (rnd() - 0.5), false); person(q[0] + t[0] * 12, q[1] + t[1] * 12, 0, towards(...q) + (rnd() - 0.5) * 2, false);
    put('small', q[0] - t[0] * 5, q[1] - t[1] * 5, 0, (mesh, x, z) => { const F = frame(mesh, x, z, 0, 0), c = [[0.08, 0.2, 0.5], [0.62, 0.07, 0.06], [0.1, 0.1, 0.11]][waits % 3]; F.bar([0, 0, 0], [0, 0, 2.3], 0.03, STEEL, METAL, 4); F.block(-0.22, 0.22, -0.22, 0.22, 0, 0.12, BLACK); for (let k = 0; k < 8; k++) { const u = k * 0.7854, v = u + 0.7854, R = 0.95; F.face([[Math.cos(u) * R, Math.sin(u) * R, 2.05], [Math.cos(v) * R, Math.sin(v) * R, 2.05], [0, 0, 2.42], [0, 0, 2.42]], k % 2 ? c : WHITE, PLAIN, [Math.cos(u + 0.39) * 0.3, Math.sin(u + 0.39) * 0.3, 0.95]); } });
  }
  X.byHand = false; if (main.a.length) { X.onGround(main.a); flush(); }

  // --- the sheets that lie over the ground: the rubber as dark as the scan has it, tyre marks along the lap, and after dark the light of the lamps
  const under = X.parked.map(({ x, y, a }) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const p = [x + Math.cos(a) * u * 27 - Math.sin(a) * v * 13, y + Math.sin(a) * u * 27 + Math.cos(a) * v * 13]; return [p[0], ground(...p) + 0.12, p[1]]; }));
  const film = [], lane = [], light = [], shine = new Map(), lit = i => { let v = shine.get(i); if (v === undefined) { const p = C.at[i], n = C.normal[i]; v = lamps.reduce((s, [x, y, z, k]) => { const d = [x - p[0], y - p[1], z - p[2]], l = Math.hypot(...d); return s + k * Math.max(0, d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / l / (1 + (l / 420) ** 2); }, 0); shine.set(i, v); } return v; };
  for (const [name, t] of Object.entries(C.parts)) for (let i = 0; i < t.length; i += 3) { const l = [t[i], t[i + 1], t[i + 2]]; if (l.some(k => lit(k) > 0.04)) for (const k of l) light.push(...C.at[k], lit(k)); if (['oval', 'inner', 'apron', 'slab'].includes(name)) for (const k of l) film.push(...C.at[k]); }
  { const n = T.pts.length, across = [-5.6, -3.2, -1, 1, 3.2, 5.6], P3 = (i, o) => { const j = i % n, x = T.pts[j][0] + T.nrm[j][0] * o * M, z = T.pts[j][1] + T.nrm[j][1] * o * M; return [x, C.y(x, z, ROAD), z]; }, each = T.len / n / M, by = Math.max(1, Math.round(2.4 / each)); for (let i = 0; i < n; i += by) for (let k = 1; k < across.length; k++) { const o0 = across[k - 1], o1 = across[k], q = [[i, o0], [Math.min(n, i + by), o0], [Math.min(n, i + by), o1], [i, o1]].map(([j, o]) => [...P3(j, o), j * each, o, 1 - (Math.abs(o) / 5.6) ** 3]); if (q.every(v => Number.isFinite(v[1]))) for (const e of [0, 1, 2, 0, 2, 3]) lane.push(...q[e]); } }
  X.art = { still: [core.x + 60, core.z + 60, core.x + core.w - 60, core.z + core.h - 60, low - 3 * M, low + 27 * M], vertices: art, skyline: core.skyline, speedway: { area: [core.x, core.z, core.w, core.h], rubber: core.rubber, film, lane, light, net, lamps: glare, panes: X.panes, under } };
}

/** How far along the grandstand's front a place is, from its west end. */
const inOrder = ([ax, az, bx, bz], [x, z]) => ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / Math.hypot(bx - ax, bz - az);
/** Is a place on the wall in front of the grandstand? */
function inFront(stand, p) { const u = inOrder(stand, p), l = Math.hypot(stand[2] - stand[0], stand[3] - stand[1]); return u > 4 * M && u < l - 4 * M; }
