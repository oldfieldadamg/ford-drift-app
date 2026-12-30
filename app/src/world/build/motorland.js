// MotorLand SP, the drift and kart course in Nanbu, Aomori, Japan: what one sees there, traced from the aerial photo of Japan's mapping agency (T.venue.site, tools/survey/motorland-site.json) and built after the circuit's own photos and films. docs/motorland.md
// Everything is in units of the map; heights and small sizes in metres. scene.js calls siteOf() before the ground is drawn, paintSite() while things are built flat, and standSite() for what stands at its own height.
import { edgeAt } from '../../physics/survey.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp } from '../../physics/util.js';
import { capBeg, capEnd, loose, parkCar } from './capture.js';
import { SMALL } from './chunks.js';
import { MeshB } from './mesh.js';
import { box, clubHouse, huts, lookout } from './motorland-house.js';
import { CEMENT, WHITE, ZINC, along, heap, pole, run, sheets, sides, stack, van, wires } from './motorland-kit.js';
import { inPolygon, triangles } from './touge.js';
import { hash, patches } from './woods.js';
import { M, frame } from './yard-pieces.js';

const PLAIN = 0, CONCRETE = 7, PAINT = 8, ROCK = 9, METAL = 10, GROUND = 11, ASPHALT = 12, GRAVEL = 15;
const tint = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const LUSH = [0.2, 0.33, 0.035], STRAW = [0.47, 0.42, 0.16], EARTH = [0.35, 0.3, 0.24], LANE = [0.56, 0.5, 0.41], FIELD = [0.36, 0.28, 0.2], CROP = [0.21, 0.38, 0.1], SAND = [0.56, 0.48, 0.35], CEDARS = [0.07, 0.12, 0.045], WOOD = [0.13, 0.21, 0.05], DIRT = [0.33, 0.3, 0.27];
const ROAD_HALF = 36, LANE_HALF = 22, FRESH = [1.05, 1.12, 0.62], BRUSH = [1.65, 1.55, 0.8], GOLD = [2.5, 2.05, 0.75]; // colours laid over the pictures of the leaves, for a midsummer day

/** How far a point is from a line. */
function awayFrom(line, x, z) { let d = Infinity; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], u = bx - ax, v = bz - az, k = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v), 0, 1), e = (ax + u * k - x) ** 2 + (az + v * k - z) ** 2; if (e < d) d = e; } return Math.sqrt(d); }
/** A line through the same points without corners. */
function smooth(line, step) {
  const at = i => line[clamp(i, 0, line.length - 1)], out = [];
  for (let i = 0; i + 1 < line.length; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  out.push(line.at(-1)); return out;
}

/** What the photo says about each place, for the ground: { look(x, z, asphalt, up, cover), most(x, z, reach), dry(x, z), light(x, z) }. */
export function siteOf(X) {
  const { T, E } = X, S = T.venue.site, grid = T.survey.beside, bits = atob(T.survey.tone), { nx, nz, G, x0, z0 } = grid, road = smooth(S.road, 90), lane = smooth(S.lane, 40);
  const read = shift => (x, z) => { const u = clamp((x - x0) / G, 0, nx - 1.001), v = clamp((z - z0) / G, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p, q) => (bits.charCodeAt((j + q) * nx + i + p) >> shift) & 15; return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b; };
  const islands = T.venue.islands.map(p => ({ p, x0: Math.min(...p.map(q => q[0])), x1: Math.max(...p.map(q => q[0])), z0: Math.min(...p.map(q => q[1])), z1: Math.max(...p.map(q => q[1])) })), mown = (x, z) => islands.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inPolygon(q.p, x, z)); // the infields
  const bright = read(4), brown = read(0), light = (x, z) => 0.6 + 0.05 * bright(x, z), within = (x, z) => x > x0 && z > z0 && x < x0 + (nx - 1) * G && z < z0 + (nz - 1) * G, dry = (x, z) => (within(x, z) ? brown(x, z) / 15 : 0.3 + 0.35 * patches(x / 900, z / 900, 31));
  const near = (line, half) => { const xs = line.map(p => p[0]), zs = line.map(p => p[1]), box = [Math.min(...xs) - half, Math.min(...zs) - half, Math.max(...xs) + half, Math.max(...zs) + half]; return (x, z) => (x < box[0] || z < box[1] || x > box[2] || z > box[3] ? Infinity : awayFrom(line, x, z)); };
  const toRoad = near(road, 400), toLane = near(lane, 200);
  const roadX = z => { const i = clamp(road.findIndex(p => p[1] > z), 1, road.length - 1), [a, b] = [road[i - 1], road[i]]; return a[0] + (b[0] - a[0]) * clamp((z - a[1]) / (b[1] - a[1]), 0, 1); };
  const turf = (x, z) => tint(mix(LUSH, STRAW, clamp(dry(x, z) * 1.2 - 0.42, 0, 1)), 0.86 + 0.28 * patches(x / 95, z / 95, 34));
  return {
    S, road, lane, light, dry, toRoad, toLane,
    asphalt(x, z) { // with the dark smudges where they turn on the spot
      let k = light(x, z) * (0.94 + 0.12 * patches(x / 140, z / 140, 33)); for (const [u, v, r] of S.donuts) { const d = Math.hypot(x - u, (z - v) * 0.8) / r; if (d < 1.7) k *= 1 - 0.42 * clamp(1.7 - d, 0, 0.75) / 0.75 * (0.55 + 0.45 * clamp(d / 0.45, 0, 1)) * (0.75 + 0.5 * patches(x / 34, z / 34, 38)); }
      return tint(E.asphalt, k);
    },
    /** Under lane and road, which lie on the ground like carpets: [the largest square of ground in units, how far it may be from the measured ground]. */
    most(x, z, reach) { return toLane(x, z) - reach < LANE_HALF + 8 ? [76, 0.5] : toRoad(x, z) - reach < ROAD_HALF + 12 ? (z > -1500 && z < 5500 ? [82, 0.8] : [164, 2.4]) : undefined; },
    look(x, z, asphalt, up, { forest, bare, dark, soil, field, sand }) {
      if (asphalt) return { colour: this.asphalt(x, z), m: ASPHALT };
      const steep = clamp((0.8 - up) / 0.2, 0, 1), l = toLane(x, z), r = toRoad(x, z), e = edgeAt(T, x, z);
      let colour = turf(x, z);
      colour = mix(colour, mix(WOOD, CEDARS, dark), forest); colour = mix(colour, tint(EARTH, 0.85 + 0.3 * patches(x / 60, z / 60, 35)), clamp(bare * 1.1, 0, 1)); colour = mix(mix(mix(colour, FIELD, soil), CROP, field), SAND, sand);
      colour = mix(colour, tint(EARTH, 0.92), clamp(1 - e / 9, 0, 1) * 0.55); // where the asphalt crumbles into the grass
      if (l < LANE_HALF + 30) colour = mix(colour, tint(LANE, 0.8), clamp((LANE_HALF + 30 - l) / 34, 0, 0.6));
      if (r < 170 && forest < 0.3 && x > roadX(z)) colour = mix(colour, tint(DIRT, 0.86 + 0.3 * patches(x / 40, z / 40, 39)), clamp((170 - r) / 40, 0, 1) * clamp(patches(x / 120, z / 160, 40) * 2.2 - 0.25, 0.15, 0.9)); // the bare strip between road and fence
      if (r < ROAD_HALF + 26) colour = mix(colour, tint(EARTH, 1.05), clamp((ROAD_HALF + 26 - r) / 20, 0, 0.8));
      return { colour: mix(colour, EARTH, steep * 0.5), m: GROUND };
    },
    /** One tree of the forest, by its place: cedars in stands, red pines and broad trees between them, only brush close to the asphalt, as on the drone photo. Returns whether it has a trunk that stops a car. */
    plant(X, x, y, z, cedar) {
      const e = edgeAt(T, x, z), u = hash(x, z, 8), g = 0.85 + 0.27 * hash(x, z, 2), add = (kind, high, [a, b, c]) => X.groves && X.trees.push({ x, y, z, kind, tall: high * M, turn: hash(x, z, 4) * 6.283, tint: [a * g, b * g, c * g, 0] });
      if (e < 70 || e < 126 && hash(x, z, 9) < 0.5) { this.bush(X, x, z, 9 + 13 * u); return false; }
      if (e < 126) { add(u < 0.7 ? 'oak' : 'zelkova', 4.5 + 5 * u, FRESH); return true; }
      if (cedar) { add('sugi', 14 + 11 * u, [0.92, 0.98, 0.72]); return true; }
      const stand = patches(x / 420, z / 420, 51) * 0.7 + hash(x, z, 51) * 0.3; if (stand < 0.4) add('redpine', 11 + 7 * u, [1.02, 1, 0.66]); else add(stand < 0.78 ? 'oak' : 'zelkova', 8 + 6.5 * u, FRESH); return true;
    },
    /** A bush of about r units. tone: over its picture, which is a dark evergreen. */
    bush(X, x, z, r, tone = BRUSH) { const g = 0.85 + 0.35 * hash(x, z, 91); if (X.groves) X.trees.push({ x, y: elevAt(T, x, z) - 0.14 * r, z, kind: 'evergreen', tall: r * 2.1, turn: hash(x, z, 92) * 6.283, tint: [tone[0] * g, tone[1] * g, tone[2] * g, 0], bush: true }); },
    /** For render/grass.js: tufts in the infields and on the banks, tall and lush where the photo is green. */
    grass(x, z, chance) {
      const e = edgeAt(T, x, z); if (e < 5 || toLane(x, z) < LANE_HALF || toRoad(x, z) < ROAD_HALF + 12 || !within(x, z)) return undefined;
      const d = clamp(dry(x, z) * 1.2 - 0.42, 0, 1), low = Math.min(1, 0.4 + e / 80), wild = mown(x, z) ? 0 : clamp((e - 60) / 150, 0, 1) * (1 - d), tall = patches(x / 85, z / 85, 36);
      if (chance > 0.8 + 0.2 * wild) return undefined;
      if (chance < 0.006 + 0.03 * wild) return { kind: 2, high: 2.5 + 2 * wild, tint: [0.72, 0.74, 0.62] };
      if (chance < 0.02 + 0.14 * d + 0.06 * tall + 0.16 * wild) return { kind: 1, high: (2 + 1.6 * tall + 7 * wild) * low, tint: mix(tint(turf(x, z), 0.95), [0.5, 0.45, 0.25], 0.25 + 0.35 * d) };
      return { kind: 0, high: (1.7 + 1.5 * tall + 6 * wild) * low, tint: tint(turf(x, z), 0.95) }; // hardly lighter than the ground, or the blades look like confetti
    },
  };
}

/** A flat polygon in pieces no larger than 2 m, so that it follows the ground when it is lifted. */
function lay(mesh, poly, y, colour, m) {
  const up = [0, 1, 0], c = p => (typeof colour === 'function' ? colour(p[0], p[1]) : colour);
  const fill = (a, b, d) => { const long = [[a, b], [b, d], [d, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), most = Math.max(...long); if (most < 21) { for (const p of [a, b, d]) mesh.v([p[0], y, p[1]], up, c(p), m); return; } const k = long.indexOf(most), [p, q, r] = [[a, b, d], [b, d, a], [d, a, b]][k], h = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; fill(p, h, r); fill(h, q, r); };
  for (const t of triangles(poly)) fill(poly[t[0]], poly[t[1]], poly[t[2]]);
}
/** A painted line, in pieces of 1.5 m. */
function stripe(mesh, line, wide, y, colour, m = PAINT) { for (const [a, b] of sides(line)) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 15)), x = -(b[1] - a[1]) / l * wide / 2, z = (b[0] - a[0]) / l * wide / 2; for (let k = 0; k < n; k++) { const at = f => [a[0] + (b[0] - a[0]) * f / n, a[1] + (b[1] - a[1]) * f / n], [p, q] = [at(k), at(k + 1)]; mesh.quad([p[0] - x, y, p[1] - z], [q[0] - x, y, q[1] - z], [q[0] + x, y, q[1] + z], [p[0] + x, y, p[1] + z], colour, m, [0, 1, 0]); } } }
/** A trace of a tire: dark in its middle, at its rim as light as the asphalt, thin at both ends. */
function trace(X, mesh, line, wide, dark, y = 0.44) {
  const up = [0, 1, 0], n = line.length, base = X.site.asphalt, at = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * wide / 2, z = (b[0] - a[0]) / l * wide / 2, c = base(...p), k = 1 - dark * Math.min(1, Math.sin(Math.PI * i / (n - 1)) * 2.5); return { p, l: [p[0] - x, y, p[1] - z], r: [p[0] + x, y, p[1] + z], m: [p[0], y, p[1]], c, d: tint(c, k) }; });
  for (let i = 1; i < n; i++) { const a = at[i - 1], b = at[i]; for (const s of ['l', 'r']) for (const [p, c] of [[a[s], a.c], [b[s], b.c], [b.m, b.d], [a[s], a.c], [b.m, b.d], [a.m, a.d]]) mesh.v(p, up, c, ASPHALT); }
}
const onAsphalt = (T, p, room = 3) => edgeAt(T, p[0], p[1]) < -room;

/** Cracks that wander, and old rubber beside the darkest line: long arcs of cars that slid, rings where somebody turned on the spot. */
function wear(X, mesh) {
  const { T, site: { S } } = X, n = T.pts.length, lap = (i, o) => { const k = ((Math.round(i) % n) + n) % n; return [T.pts[k][0] + T.nrm[k][0] * o, T.pts[k][1] + T.nrm[k][1] * o]; }, dark = (S.rubber || []), off = i => (dark.length ? dark[Math.floor(((i % n) + n) % n / n * dark.length)] * M : 0);
  const crack = (a, b, wide) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(4, Math.round(l / 2.6)), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; let o = 0, before; for (let i = 0; i <= m; i++) { o = o * 0.93 + (hash(a[0] + i, a[1], 41) - 0.5) * 3.4; const f = i / m, p = [a[0] + (b[0] - a[0]) * f + nx * o, a[1] + (b[1] - a[1]) * f + nz * o]; if (before && onAsphalt(T, p, 2) && onAsphalt(T, before, 2)) stripe(mesh, [before, p], wide * (0.35 + 0.9 * hash(p[0], p[1], 42)), 0.46, tint(X.site.asphalt(...p), 0.34 + 0.3 * hash(p[1], p[0], 40)), PLAIN); before = p; } };
  for (let k = 0; k < 46; k++) { const i = hash(k, 1, 43) * n, o = (hash(k, 2, 43) - 0.5) * 70, long = 6 + 22 * hash(k, 3, 43); if (k % 5 < 2) { let p = lap(i, o); for (let j = 1; j < long / 3; j++) { const q = lap(i + j * 3, o + (hash(k, j, 44) - 0.5) * 7); crack(p, q, 0.19); p = q; } } else crack(lap(i, -44), lap(i + (hash(k, 4, 43) - 0.5) * 9, 44), 0.15); }
  for (let k = 0; k < 40; k++) { const x = 60 + 800 * hash(k, 1, 45), z = 1080 + 1580 * hash(k, 2, 45), a = hash(k, 3, 45) < 0.6 ? 1.45 : 0.05, l = 60 + 260 * hash(k, 4, 45); crack([x, z], [x + Math.cos(a) * l, z + Math.sin(a) * l], 0.15); }
  // seams between the strips the asphalt was laid in: two along the road, and one across every 50 m or so
  const seam = (at, count, wide, deep) => { let before; for (let k = 0; k <= count; k++) { const p = at(k), on = onAsphalt(T, p, 2) && p; if (before && on) stripe(mesh, [before, p], wide * (0.7 + 0.6 * hash(p[0], p[1], 66)), 0.455, tint(X.site.asphalt(...p), deep + 0.14 * hash(p[1], p[0], 67))); before = on; } };
  for (const o of [-13, 15]) seam(k => (patches(k / 38, o, 68) < 0.36 ? [-1e5, -1e5] : lap(k * 2, o + 3 * (patches(k / 17, o, 69) - 0.5) + 0.5 * hash(k, o, 70))), n / 2 - 1, 0.42, 0.5);
  for (let k = 0; k < 21; k++) { const i = (k + 0.6 * hash(k, 1, 71)) * n / 21, lean = (hash(k, 2, 71) - 0.5) * 8; seam(j => { const o = -84 + j * 8; const at = i + lean * o / 84, k = Math.floor(at), p = lap(k, o), q = lap(k + 1, o); return [p[0] + (q[0] - p[0]) * (at - k), p[1] + (q[1] - p[1]) * (at - k)]; }, 21, 0.5, 0.42); }
  for (let k = 0; k < 90; k++) { const i = hash(k, 1, 46) * n, long = 8 + 30 * hash(k, 2, 46) ** 1.5, o = off(i) + (hash(k, 3, 46) + hash(k, 4, 46) - 1) * 34, drift = (hash(k, 5, 46) - 0.5) * 40, deep = 0.1 + 0.32 * hash(k, 6, 46) ** 2; for (const t of [0, 1.48 * M * (0.4 + 0.6 * hash(k, 7, 46))]) { const l = []; for (let j = 0; j <= long; j += 1.5) { const f = j / long, p = lap(i + j, o + t + drift * (f - 0.5)); if (!onAsphalt(T, p, 4)) break; l.push(p); } if (l.length > 5) trace(X, mesh, l, 2.3, deep); } }
  for (const [x, z, r] of S.donuts) for (let k = 0; k < 16; k++) { const q = r * (0.55 + 0.6 * hash(k, x, 47)), from = hash(k, z, 47) * 6.28, long = 1.5 + 4.5 * hash(k, r, 47), ox = (hash(k, 5, 47) - 0.5) * 22, oz = (hash(k, 6, 47) - 0.5) * 22, l = []; for (let t = 0; t <= long; t += 0.17) l.push([x + ox + Math.cos(from + t) * q, z + oz + Math.sin(from + t) * q]); if (l.every(p => onAsphalt(T, p, 3))) trace(X, mesh, l, 2.2, 0.16 + 0.3 * hash(k, 8, 47)); }
}

/** The low wall between pits and home straight: rough concrete in lengths of 2 m, light on top, dark streaks below. */
function pitWall(X, line) {
  const { main, rec } = X, high = 0.86, thick = 0.32;
  rec.off++;
  for (const [a, b] of sides(line)) { const [turn, l] = run(a, b), n = Math.max(1, Math.round(l / 82)); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; rec.concrete.push(rec.b.length); rec.b.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, l / n / 2 + 1, 3.2, turn]); } } // as thick as the wall is, a little more
  for (const [i, [x, z, turn]] of along(line, 2 * M, M).entries()) {
    const k = 0.84 + 0.22 * hash(x, z, 51), c = Math.cos(turn), s = Math.sin(turn); main.box(x, high * M / 2 - 1.5, z, 2 * M - 0.25, high * M + 3, thick * M, tint(CEMENT, k), CONCRETE, turn); main.box(x, high * M + 0.05, z, 2 * M - 0.2, 0.3, thick * M + 0.2, tint([0.76, 0.75, 0.7], 0.92 + 0.12 * hash(x, z, 52)), CONCRETE, turn);
    if (hash(x, z, 53) < 0.55) for (const v of [-1, 1]) { const u = (hash(x, v, 54) - 0.5) * 14, w = 0.8 + 2.4 * hash(z, v, 55), h = high * M * (0.3 + 0.6 * hash(x, v, 56)), o = v * (thick * M / 2 + 0.06), P = (p, y) => [x + c * p + s * o, y, z - s * p + c * o]; main.quad(P(u - w / 2, high * M - h), P(u + w / 2, high * M - h * 0.9), P(u + w / 2, high * M), P(u - w / 2, high * M), tint(CEMENT, 0.5 * k), CONCRETE, [s * v, 0, c * v]); }
    if (i % 9 === 4) for (const v of [-1, 1]) main.box(x + s * v * 2.6, 0.7, z + c * v * 2.6, 5 + 6 * hash(x, v, 57), 1.4, 1.6, [0.2, 0.31, 0.09], PLAIN, turn); // weeds at its foot
  }
  rec.off--;
}

/** Everything that lies on the ground or follows it. Built flat, scene.js lifts it. */
export function paintSite(X) {
  const { main, rec, site } = X, { S } = site; X.byHand = true; rec.off++;
  // two long slabs of concrete where the cars line up, cast in fields of 5 m
  for (const [n, p] of S.slabs.entries()) {
    lay(main, p, 0.62, (x, z) => tint([0.86, 0.85, 0.82], 0.86 + 0.18 * patches(x / 90, z / 90, 61 + n)), ASPHALT); // the pattern of concrete has joints of its own, along the axes of the map
    const [a, b, c, d] = p, l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(l / (5 * M)), at = (q, r, f) => [q[0] + (r[0] - q[0]) * f, q[1] + (r[1] - q[1]) * f]; for (let k = 0; k <= m; k++) stripe(main, [at(a, b, k / m), at(d, c, k / m)], 0.4, 0.78, [0.42, 0.41, 0.39], ASPHALT); for (const f of [0, 0.5, 1]) stripe(main, [at(a, d, f), at(b, c, f)], 0.4, 0.78, [0.46, 0.45, 0.43], ASPHALT);
  }
  wear(X, main);
  const old = [0.62, 0.62, 0.59], white = [0.8, 0.8, 0.77];
  for (const l of S.lines) stripe(main, l, 1.6, 0.6, white);
  for (const l of S.lips) for (const [a, b] of sides(l)) { const [turn, long, x, z] = run(a, b); main.box(x, 0.2, z, long + 0.4, 2.1, 2.3, tint(white, 0.86 + 0.2 * hash(x, z, 62)), CONCRETE, turn); } // white lips along the inside of corners, 10 cm high
  for (const [a, b] of sides(S.apron)) { const [turn, long, x, z] = run(a, b), n = Math.round(long / 20); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n; main.box(a[0] + (b[0] - a[0]) * f, -0.65, a[1] + (b[1] - a[1]) * f, long / n - 0.3, 2.4, 14, tint([0.74, 0.73, 0.69], 0.88 + 0.16 * hash(x + k, z, 63)), CONCRETE, turn); } }
  // faded marks: bays in the middle of the car park, boxes of the kart grid
  for (const x of [498, 540]) for (let z = 2450; z < 2606; z += 25.4) { stripe(main, [[x, z], [x + 30, z + 4]], 1, 0.56, old); if (z < 2580) stripe(main, [[x + 30, z + 4], [x + 33, z + 29]], 0.9, 0.56, tint(old, 0.94)); }
  for (const [x, z, a] of [[515, 1398, 1.02], [541, 1460, 1.02], [910, 2275, 1.32], [886, 2196, 1.32]]) { const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u - s * v, z + s * u + c * v]; stripe(main, [p(0, -8), p(0, 8)], 1.4, 0.58, white); for (const v of [-8, 8]) stripe(main, [p(0, v), p(-10, v)], 1.2, 0.58, white); }
  for (let k = 0; k < 12; k++) { const q = [[90, 1111], [90, 1640]][k % 2]; stripe(main, [[q[0] - 20, q[1] + k * 26], [q[0] + 24, q[1] + 5 + k * 26]], 0.9, 0.55, tint(old, 0.85)); }
  rec.off--;

  for (const l of S.pit) pitWall(X, l);
  // --- tires: rows half sunk into the strip north of the infield, heaps at the ends of the wall and outside the south hairpin
  for (const l of [S.strip.upper, S.strip.lower, S.strip.tail]) heap(X, smooth(l, 60), 1, 1);
  heap(X, S.heaps.hairpin, 4, 3); heap(X, S.heaps.stacks, 2, 3); heap(X, S.heaps.row, 2, 2);
  S.tires.forEach(([x, z], i) => stack(X, x, z, i % 7 === 0 ? 3 : i % 5 === 0 ? 2 : 1, i % 4 === 1 ? 1 : 0));
  // --- poles
  const { poles } = S; for (const [x, z, h] of poles.plain) pole(X, x, z, h, { foot: z > 2600 && x > 400 ? 0.75 : 0, arms: h > 9 ? 1 : 0 });
  for (const [i, [x, z, h]] of poles.flood.entries()) pole(X, x, z, h, { heads: i ? 4 : 3, bright: i ? 0.3 : 0.5, turn: 1.85, foot: i ? 0.4 : 0, thick: 0.26, colour: [0.78, 0.78, 0.75] });
  for (const [x, z, h] of poles.lamp) pole(X, x, z, h, { heads: 2, turn: -1.4, thick: 0.18, colour: [0.72, 0.72, 0.7], bright: 0.8 });
  for (const [x, z, h] of poles.road) pole(X, x, z, h, { arms: 2, thick: 0.3, colour: [0.55, 0.54, 0.51] }); for (const [x, z, h] of poles.field) pole(X, x, z, h, { thick: 0.14, colour: [0.6, 0.6, 0.57] });
  for (const [x, z, h, r] of poles.ringed) { pole(X, x, z, h, { heads: 3, thick: 0.24, turn: 0.5, colour: [0.74, 0.74, 0.71] }); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + 0.2, q = r * (0.42 + 0.12 * hash(x, k, 64)); stack(X, x + Math.cos(a) * q, z + Math.sin(a) * q, 1 + (hash(z, k, 65) < 0.45 ? 1 : 0)); } }
  // --- fences: white sheets along the national road, patched ones, the gate, the south side, wire in the north
  const { fence } = S; sheets(X, fence.sheets, 1.95, { tags: 0.06 }); sheets(X, fence.patchy, 1.85, { step: 1.5, gaps: 0.12, colour: [0.7, 0.7, 0.68], tags: 0.35 }); sheets(X, fence.south, 1.9, { colour: [0.83, 0.83, 0.81], tags: 0.08 });
  wires(X, fence.wire, 2.4, 1.6, [0.35, 0.8, 1.25, 1.55]); wires(X, fence.gate, 2, 1.7, [0.15, 0.95, 1.65], { colour: [0.78, 0.78, 0.76], thick: 0.1, wire: 0.05 });
  sheets(X, S.boards, 1.7, { step: 1.82, colour: [0.86, 0.86, 0.84] });
  for (const [l, col] of [[S.rail, [0.72, 0.72, 0.7]], [S.oldrail, [0.62, 0.66, 0.72]]]) for (const [i, [x, z, turn]] of along(l, 2 * M, M).entries()) loose(X, 'railfence', turn, () => { rec.off++; main.box(x, 6.2, z, 2 * M + 0.4, 3.2, 0.9, tint(i % 7 === 3 ? [0.2, 0.32, 0.55] : col, 0.8 + 0.25 * hash(x, z, 66)), METAL, turn); main.box(x - Math.cos(turn) * M, 3, z + Math.sin(turn) * M, 1.1, 8, 1.1, [0.4, 0.38, 0.35], METAL, turn); rec.off--; rec.b.push([x, z, M, 1.7, turn]); });
  wires(X, S.posts, 3.4, 1.5, [0.7, 1.3], { colour: [0.6, 0.58, 0.52] }); wires(X, [...S.pen, S.pen[0]], 2.4, 1.3, [0.45, 0.85, 1.25], { colour: [0.74, 0.74, 0.72], wire: 0.05 }); wires(X, S.logs, 1.4, 1.2, [0.6], { colour: [0.36, 0.28, 0.2], thick: 0.16 });
  things(X); X.byHand = false;
}

/** What lies and stands around in the car park: drums, crates, bumpers, a kart trolley, cones. */
function things(X) {
  const { main } = X, put = (kind, x, z, turn, build) => { const s = capBeg(X); build(frame(main, x, z, 0, turn)); capEnd(X, s, x, z, kind, turn); };
  const drum = (x, z, col) => put('bin', x, z, 0, () => main.lathe([[0.29 * M, 0], [0.29 * M, 0.88 * M], [0.27 * M, 0.88 * M], [0, 0.86 * M]], 10, col, METAL, x, 0, z)), crate = (x, z, t, col, h = 0.32) => put('crate', x, z, t, F => { F.block(-0.26, 0.26, -0.19, 0.19, 0, h, col); F.block(-0.24, 0.24, -0.17, 0.17, h - 0.02, h, tint(col, 0.4)); }), pallet = (x, z, t) => put('crate', x, z, t, F => { for (let k = 0; k < 6; k++) F.block(-0.55, 0.55, -0.53 + k * 0.2, -0.4 + k * 0.2, 0.11, 0.14, [0.46, 0.36, 0.24]); for (const v of [-0.5, 0, 0.42]) F.block(-0.55, 0.55, v, v + 0.09, 0, 0.11, [0.38, 0.29, 0.19]); });
  const bumper = (x, z, t, col) => put('small', x, z, t, F => { F.block(-0.8, 0.8, -0.05, 0.12, 0, 0.42, col); for (const s of [-1, 1]) F.block(s * 0.8, s * 0.86, -0.04, 0.42, 0.02, 0.4, tint(col, 0.94)); F.block(-0.4, 0.4, 0.121, 0.13, 0.06, 0.2, [0.04, 0.04, 0.045]); });
  const COL = [[0.1, 0.22, 0.5], [0.5, 0.08, 0.06], [0.72, 0.72, 0.7], [0.78, 0.6, 0.1], [0.25, 0.26, 0.27], [0.1, 0.32, 0.2]], col = (x, z) => COL[Math.floor(hash(x, z, 71) * COL.length)];
  for (let k = 0; k < 46; k++) { const [x0, z0, x1, z1] = [[590, 2262, 660, 2330], [588, 2680, 636, 2770], [250, 2650, 300, 2690], [700, 2215, 730, 2290], [440, 1905, 460, 2240]][k % 5], x = x0 + (x1 - x0) * hash(k, 1, 72), z = z0 + (z1 - z0) * hash(k, 2, 72), t = hash(k, 3, 72) * 6.28, what = hash(k, 4, 72); if (what < 0.22) drum(x, z, col(x, z)); else if (what < 0.5) crate(x, z, t, col(z, x), 0.26 + 0.2 * hash(k, 5, 72)); else if (what < 0.62) pallet(x, z, t); else if (what < 0.82) bumper(x, z, t, col(x + 9, z)); else stack(X, x, z, 2 + Math.floor(hash(k, 6, 72) * 3)); }
  for (const p of [[806, 1935], [800, 1900], [262, 1006], [235, 1000], [842, 2590], [1000, 2660], [1022, 2676], [1044, 2692], [560, 2420], [575, 2420], [250, 2700], [300, 2702]]) X.cones.push(p);
}

const COLOURS = { w: [0.9, 0.9, 0.89], s: [0.68, 0.69, 0.71], k: [0.07, 0.07, 0.08], b: [0.1, 0.13, 0.26], B: [0.1, 0.27, 0.66], r: [0.66, 0.08, 0.09], o: [0.85, 0.4, 0.1], y: [0.88, 0.85, 0.14], g: [0.09, 0.3, 0.2], G: [0.38, 0.39, 0.41], m: [0.36, 0.08, 0.12], v: [0.3, 0.16, 0.42], e: [0.84, 0.8, 0.7] };
/** Who is parked there: mostly the cars people drift in Japan. [id, share, half as long, half as wide]. */
const MIX = [['nissan_silvia_s13_1992', 0.5, 22.7, 8.6], ['bmw_525i_e34_1990', 0.15, 24, 8.9], ['toyota_ae86_trueno', 0.19, 21.4, 8.3], ['toyota_ae86_trueno_coupe_beams', 0.16, 21.4, 8.3]];
/** Their wheels (tools/parked/make.mjs) with how many of ten cars have them, none for those that came with the car. Colours as on screen. */
const SHEETS = [[0.62, 0.74, 0.8], [0.62, 0.74, 0.8], [0.58, 0.6, 0.63], [0.7, 0.7, 0.68], [0.4, 0.52, 0.66]]; // covers
const BRONZE = [0.5, 0.37, 0.24], SILVER = [0.74, 0.75, 0.77], GILT = [0.76, 0.6, 0.28], GUN = [0.22, 0.23, 0.25], SOOT = [0.06, 0.06, 0.065], PALE = [0.88, 0.88, 0.87];
const WHEELS = { coupe: [[3, 'te37', [BRONZE, PALE, GUN, BRONZE]], [2, 'meister', [SILVER, GILT, SOOT]], [2, 'rpf1', [SILVER, SOOT, PALE]], [1, 'bbsrs', [GILT, SILVER]], [2]], sedan: [[2.5, 'bbsrs', [GILT, SILVER, SOOT]], [2.5, 'meister', [SILVER, SOOT, PALE]], [1.5, 'rpf1', [SILVER, GUN]], [3.5]], old: [[5, 'watanabe', [GUN, SOOT, SILVER, GILT]], [2, 'te37', [PALE, BRONZE, GUN]], [1, 'rpf1', [SILVER]], [2]] };
/** What its owner has done to a car: other wheels, lower, with some camber, now and then a hood of carbon or one from another car. */
function worked(id, x, z, colour) {
  let pick = hash(x, z, 85) * 10, rim; for (const [share, name, colours] of WHEELS[id.startsWith('toyota') ? 'old' : id.startsWith('bmw') ? 'sedan' : 'coupe']) if ((pick -= share) < 0) { if (name) rim = { name, colour: colours[Math.floor(hash(x, z, 86) * colours.length)] }; break; }
  const other = hash(x, z, 87), light = colour[0] + colour[1] + colour[2] > 0.5;
  return { rim, drop: rim ? 0.15 + 0.4 * hash(x, z, 88) : 0, camber: rim ? 0.015 + 0.05 * hash(x, z, 89) : 0, ...(light && other < 0.2 ? { hood: [0.035, 0.035, 0.04] } : other > 0.95 ? { hood: [0.42, 0.43, 0.45] } : {}) };
}
/** Where a car stands that is seen in the photo at (x, z): as far off the fences as its bumper needs, which the photo's pixels of 45 cm do not show. */
export function offFence(lines, x, z, turn, hx, hz, gap = 3) {
  const c = Math.cos(turn), s = Math.sin(turn);
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], ex = line[i][0] - ax, ez = line[i][1] - az, l = Math.hypot(ex, ez) || 1, u = ex / l, v = ez / l, along = (x - ax) * u + (z - az) * v, off = (z - az) * u - (x - ax) * v, side = off < 0 ? -1 : 1;
    const deep = hx * Math.abs(c * v + s * u) + hz * Math.abs(s * v - c * u) + gap - Math.abs(off); // turn: the car's length lies along (cos, -sin)
    if (deep > 0 && along > -hz && along < l + hz) { x -= v * side * deep; z += u * side * deep; }
  }
  return [x, z];
}
function cars(X) {
  const { T, site: { S }, main } = X, h = (x, z) => elevAt(T, x, z), fences = [S.fence.sheets, S.fence.patchy, S.fence.south, S.boards];
  for (const [i, [x, z, what, turn]] of S.cars.entries()) {
    const c = Math.cos(turn), s = Math.sin(turn), flip = hash(x, z, 81) < 0.72 ? Math.PI : 0;
    if (what === 'V' || what === 'K') { const k = capBeg(X), pick = hash(x, z, 82);
      van(main, x, z, 0, turn, what === 'V' ? { L: 4.7, W: 1.7, H: 1.98, colour: pick < 0.6 ? [0.78, 0.78, 0.76] : [0.3, 0.31, 0.33], nose: 0.85 } : { L: 3.39, W: 1.47, H: 1.88, colour: pick < 0.7 ? [0.79, 0.79, 0.77] : [0.44, 0.45, 0.47], nose: 0.55 }); capEnd(X, k, x, z, 'car', turn); continue; }
    let pick = hash(i, z, 83), id, hx, hz; for (const m of MIX) { [id, , hx, hz] = m; if ((pick -= m[1]) < 0) break; }
    const cloth = what === 'c', colour = cloth ? SHEETS[Math.floor(hash(x, z, 82) * SHEETS.length)] : COLOURS[what] || COLOURS.w; if (cloth) [id, hx, hz] = hash(x, z, 90) < 0.6 ? ['cover_silvia', 23.2, 9.2] : ['cover_trueno', 21.9, 8.9];
    const [px, pz] = offFence(fences, x, z, turn, hx, hz);
    parkCar(X, { lot: true, ...(cloth ? { rim: { name: 'te37', colour: BRONZE } } : worked(id, x, z, colour)), id, x: px, y: pz, z: h(px, pz), a: -(turn + flip), steer: (hash(x, z, 84) - 0.5) * 0.6, gp: Math.atan2(h(x + c * 13, z - s * 13) - h(x - c * 13, z + s * 13), 26) * (flip ? -1 : 1), gr: Math.atan2(h(x + s * 7, z + c * 7) - h(x - s * 7, z - c * 7), 14) * (flip ? -1 : 1), colour }, hx, hz);
  }
}

/** A strip that lies on the ground along a line: rows of points every `step` units, each at its own height. Returns carpet(from, to, lift, colour, material, which rows), offsets to the right in units. */
function carpet(X, line, step) {
  const { T, main } = X, way = along(line, step), at = way.map(([x, z], i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x, z, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), up = [0, 1, 0];
  const lay = (o0, o1, y, colour, m, on = () => true) => { for (let i = 1; i < at.length; i++) { if (!on(i)) continue; const p = ([x, z, u, v], o) => { const px = x + u * o, pz = z + v * o; return [[px, elevAt(T, px, pz) + (typeof y === 'function' ? y(px, pz, o) : y), pz], up, typeof colour === 'function' ? colour(px, pz, o) : colour, m]; }, [a, b, c, d] = [p(at[i - 1], o0), p(at[i], o0), p(at[i], o1), p(at[i - 1], o1)]; for (const q of [a, b, c, a, c, d]) main.v(...q); } };
  return { at, lay };
}
/** The national road beside the car park, with its white lines and its rail. */
function nationalRoad(X, near) {
  const { T, main, rec, site: { road: line, S } } = X, { at, lay } = carpet(X, line, 37), far = z => clamp(Math.max(-1500 - z, z - 5500) / 600, 0, 1) * 2.4;
  for (const o of [-ROAD_HALF, -ROAD_HALF / 2, 0, ROAD_HALF / 2]) lay(o, o + ROAD_HALF / 2, (x, z) => 1.5 + far(z), (x, z) => tint([0.3, 0.3, 0.305], 0.9 + 0.2 * patches(x / 70, z / 70, 42)), ASPHALT); for (const o of [-29, 28]) lay(o, o + 1.5, (x, z) => 1.85 + far(z), WHITE, PAINT); lay(-0.7, 0.7, (x, z) => 1.85 + far(z), WHITE, PAINT, i => i % 3 === 0);
  const rail = at.filter(([, z]) => z > S.guard[0] && z < S.guard[1]).map(([x, z, u, v]) => { const s = u > 0 ? 1 : -1; return [x + u * 44 * s, z + v * 44 * s]; });
  for (const [x, z, turn] of along(rail, 2 * M, M)) { const y = elevAt(T, x, z), c = Math.cos(turn), s = Math.sin(turn); main.box(x, y + 6.6, z, 2 * M + 0.4, 3.5, 0.7, WHITE, METAL, turn); near.box(x - c * M, y + 3, z + s * M, 1.2, 8, 1.2, WHITE, METAL, turn); rec.b.push([x, z, M, 1.6, turn]); }
}
/** The gravel lane from the national road round the south of the course: two light wheel tracks, grass in the middle, soft at its edges. */
function gravelLane(X) {
  const { site } = X, { lay } = carpet(X, site.lane, 20), grassy = (x, z) => tint(LUSH, 0.85 + 0.3 * patches(x / 40, z / 40, 43)), worn = (x, z) => tint(LANE, 0.86 + 0.26 * patches(x / 50, z / 50, 44)), ROWS = [[-28, 0.15, 0.8], [-20, 0.95, 0.25], [-12, 1.05, 0], [-4, 1.05, 0.12], [0, 1.1, 0.4], [4, 1.05, 0.12], [12, 1.05, 0], [20, 0.95, 0.25], [28, 0.15, 0.8]];
  for (let k = 1; k < ROWS.length; k++) { const [a, b] = [ROWS[k - 1], ROWS[k]], of = o => (o === a[0] ? a : b), shift = (x, z) => (patches(x / 30, z / 30, 45) - 0.5) * 0.5; lay(a[0], b[0], (x, z, o) => of(o)[1], (x, z, o) => mix(worn(x, z), grassy(x, z), clamp(of(o)[2] + (of(o)[2] > 0.1 ? shift(x, z) : 0), 0, 1)), GRAVEL); }
}

/** What one sees in the distance: farms, greenhouses, tanks and sheds, from the photo of the wider area. */
function countryside(X) {
  const { T, main, rec } = X, house = (x, z, l, w, h, turn, wall, roof, ridge = 1.8) => { const y = elevAt(T, x, z), F = frame(main, x, z, y, turn), a = l / 2, b = w / 2; F.block(-a, a, -b, b, -1.5, h, wall, PLAIN); for (const s of [-1, 1]) { F.face([[-a - 0.5, s * (b + 0.6), h - 0.2], [a + 0.5, s * (b + 0.6), h - 0.2], [a + 0.5, 0, h + ridge], [-a - 0.5, 0, h + ridge]], roof, 17, [0, s * ridge / b, 1]); F.face([[s * a, -b, h], [s * a, b, h], [s * a, 0, h + ridge], [s * a, 0, h + ridge]], wall, PLAIN, [s, 0, 0]); } rec.b.push([x, z, a * M, b * M, turn]); };
  const TILE = [0.17, 0.18, 0.2], RUST = [0.42, 0.13, 0.09], BLUE = [0.16, 0.3, 0.48], PALE = [0.7, 0.68, 0.62], SHED = [0.62, 0.64, 0.64], TEAL = [0.12, 0.38, 0.36];
  house(500, 3850, 13, 9, 5.2, -1.3, PALE, TILE, 2.2); house(585, 3930, 8, 6, 3, -1.3, [0.55, 0.5, 0.42], TILE); house(520, 4070, 14, 9, 5.4, 0.2, PALE, TILE, 2.3); house(600, 4880, 17, 27, 5, 0.1, SHED, RUST, 2.6); house(660, 4620, 14, 9, 3.8, 0.15, SHED, BLUE); house(780, 4620, 12, 9, 3.6, 0.15, SHED, [0.8, 0.81, 0.8]); house(-350, 6050, 36, 34, 6.5, 0.05, SHED, TEAL, 5);
  for (let k = 0; k < 4; k++) { const x = -300 + k * 66, z = 4415, F = frame(main, x, z, elevAt(T, x, z), -1.52), n = 8, at = i => { const t = Math.PI * i / n; return [-Math.cos(t) * 2.9, Math.sin(t) * 3]; }; for (let i = 0; i < n; i++) { const [v0, y0] = at(i), [v1, y1] = at(i + 1), t = Math.PI * (i + 0.5) / n; F.face([[-8, v0, y0], [8, v0, y0], [8, v1, y1], [-8, v1, y1]], [0.78, 0.8, 0.8], PLAIN, [0, -Math.cos(t), Math.sin(t)]); } }
  for (const [x, z] of [[-480, 7000], [-580, 7350]]) main.lathe([[160, -10], [160, 60], [0, 95]], 20, [0.2, 0.36, 0.28], METAL, x, elevAt(T, x, z), z);
  for (const [x, z, rows] of [[1500, 7600, 6], [-500, 50, 3]]) for (let r = 0; r < rows; r++) for (let k = 0; k < 6; k++) { const px = x + k * 64, pz = z + r * 62, y = elevAt(T, px, pz), F = frame(main, px, pz, y, 0); F.face([[-3, 1.6, 0.8], [3, 1.6, 0.8], [3, -1.4, 2.3], [-3, -1.4, 2.3]], [0.05, 0.07, 0.13], METAL, [0, 0.45, 0.9]); F.block(-2.4, -2.3, -1, -0.9, -0.5, 2, ZINC, METAL); F.block(2.3, 2.4, -1, -0.9, -0.5, 2, ZINC, METAL); }
}

/** Who is there on a drift day: on the terrace, at the wall, beside the cars, at the hairpin. */
function folk(X, house) {
  const { person } = X, see = (x, z, tx, tz, floor = 0, seated = false, job) => { const p = person(x, z, floor, -Math.atan2(tz - z, tx - x), seated, job); return p; };
  for (const [u, v] of [[3, 0.8], [6.2, 0.9], [7, 1.3], [12.4, 0.8], [16, 0.9], [16.9, 1.1], [22.2, 0.8]]) { const p = house.F.P(u, v, 2.44); see(p[0], p[2], p[0] + 200, p[2] + 40, 1e-3).y = p[1]; } // the terrace
  for (const [x, z] of [[716, 1812], [724, 1822], [748, 1868], [778, 1985], [790, 2042], [797, 2068], [812, 2150], [838, 2242], [842, 2256], [866, 2344]]) see(x, z, x + 90, z - 20); // behind the wall
  for (const [x, z, tx, tz] of [[270, 1250, 284, 1246], [284, 1246, 270, 1250], [150, 1702, 162, 1712], [164, 1708, 150, 1702], [400, 2130, 412, 2142], [413, 2138, 400, 2130], [640, 2340, 652, 2332], [652, 2330, 640, 2340], [646, 2352, 648, 2338], [470, 2420, 480, 2410], [320, 2310, 334, 2312], [574, 2560, 590, 2550], [592, 2548, 574, 2560], [700, 2650, 720, 2640], [620, 2650, 640, 2680]]) see(x, z, tx, tz);
  see(810, 2470, 900, 2440, 0, false, 'crew'); see(806, 2350, 900, 2330, 0, false, 'crew'); see(1172, 2894, 1240, 2700, 0, false, 'photo'); see(1690, 2010, 1500, 2050, 0, false, 'photo'); see(258, 990, 330, 1040, 0, false, 'post');
  const [x, z] = X.site.S.huts.view; for (const [a, b] of [[-12, -4], [2, -8], [14, -2]]) see(x + a, z + b, x + 80, z - 200, 0.14 * M);
}

/** Bushes: kudzu along the walls and fences, round ones at the corners. */
function bushes(X) {
  const { T, site } = X, { S } = site, bush = (x, z, r, tone) => { if (X.groves) site.bush(X, x, z, r, tone); else { X.rec.off++; X.main.blob(x, elevAt(T, x, z) + r * 0.45, z, r, r * 0.8, r, 6, tone === GOLD ? [0.34, 0.4, 0.07] : [0.2, 0.34, 0.09], PLAIN, () => hash(x, z, r), true); X.rec.off--; } };
  for (const [x, z] of S.shrubs) bush(x, z, 9 + 7 * hash(x, z, 93));
  for (let k = 0; k < 22; k++) { const f = k / 21, x = 452 + 66 * f, z = 1912 + 335 * f; bush(x + (hash(k, 1, 95) - 0.5) * 9, z, 8 + 7 * hash(k, 2, 95), GOLD); } // yellow-green along the west wall of the house
  for (let k = 0; k < 34; k++) { const f = k / 33, x = 330 + 320 * f, z = 2745 + 30 * f + 26 * hash(k, 1, 96); bush(x, z + 8, 10 + 11 * hash(k, 2, 96)); } // behind the south fence
  for (let k = 0; k < 40; k++) { const f = k / 39, x = 30 + 160 * f - 26 - 14 * hash(k, 1, 97), z = 1400 + 1200 * f; if (hash(k, 4, 97) < 0.6) bush(x, z, 5 + 6 * hash(k, 2, 97)); }
  for (const [x, z, high] of S.trees) if (X.groves) X.trees.push({ x, y: elevAt(T, x, z) - 1, z, kind: 'zelkova', tall: high * M, turn: hash(x, z, 98) * 6.283, tint: [...FRESH, 0] });
}

/** What stands level, at its own height. taken: the ground that no tree may use, more is added. */
export function standSite(X, taken) {
  const { T, main, rec, site: { S } } = X, near = new MeshB(), house = (rec.off++, clubHouse(X, near, S.building.at)); huts(X, near, S.huts); box(X, near, S.box); lookout(X, near, S.huts.view, 0.32); nationalRoad(X, near); gravelLane(X); countryside(X); rec.off--;
  // stones at the north end, bare rock in the east bank
  const [rx, rz, r] = S.rubble; for (let k = 0; k < 16; k++) { const a = hash(k, 1, 99) * 6.28, d = r * Math.sqrt(hash(k, 2, 99)), x = rx + Math.cos(a) * d, z = rz + Math.sin(a) * d, q = 3 + 7 * hash(k, 3, 99); main.blob(x, elevAt(T, x, z) + q * 0.3, z, q, q * 0.75, q * 0.9, 6, tint([0.46, 0.44, 0.4], 0.8 + 0.4 * hash(k, 4, 99)), ROCK, () => hash(k, x, z)); }
  X.chunks.add(near.a, null, () => SMALL); near.a.length = 0;
  X.byHand = true; X.parked = []; cars(X); X.byHand = false; folk(X, house); bushes(X); board(X, house);
  taken.push(S.building.at, ...Object.values(S.huts).filter(h => h.length > 2));
}

/** The lit lap board at the pit wall and the sign over the shutters. The words are ours, no maker's name. */
function board(X, { F, L }) {
  X.boards ||= []; const put = (G, text, u, v0, v1, h0, h1, s) => X.boards.push({ text, corners: [G.P(u, v0, h0), G.P(u, v1, h0), G.P(u, v1, h1), G.P(u, v0, h1)], normal: G.N(s, 0, 0) });
  put(F, ['MotorLand SP', 'DRIFT  GRIP  KART', 'mlsign'], L + 0.09, 12.9, 8.5, 3.44, 4.14, 1);
  const x = 806, z = 2330, y = elevAt(X.T, x, z) + 0.3, B = frame(X.main, x, z, y, 0.25), rows = ['LASt', '40.895', '39.412', '38.888', '41.207', '38.641']; X.rec.off++;
  B.block(-0.18, 0.1, -0.66, 0.66, 0.55, 2.5, [0.05, 0.045, 0.045], METAL); for (const v of [-0.55, 0.55]) B.block(-0.08, 0, v - 0.04, v + 0.04, 0, 0.6, ZINC, METAL); for (let k = 0; k < 6; k++) { const h = 2.18 - k * 0.32; B.face([[0.1, -0.66, h + 0.3], [0.1, 0.66, h + 0.3], [0.27, 0.66, h + 0.24], [0.27, -0.66, h + 0.24]], [0.08, 0.06, 0.055], METAL, [0.3, 0, 1]); put(B, [`${k + 1}`, rows[k], 'mllap'], 0.115, 0.62, -0.62, h - 0.03, h + 0.25, 1); }
  X.rec.off--; X.rec.b.push([x, z, 2.5, 7, 0.25]);
}
