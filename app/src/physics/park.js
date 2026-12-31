// The off-road park: a mountain, a lake and a base camp, and trails between them. The Meadow Loop is easy and goes all the way round; Red Fins climbs over real sandstone fins from Moab. South of the camp lie Silver Sands, real dunes from Michigan, and Hell's Gate (south.js), and behind that a river with two fords (river.js) and the Sandstone Trail (rock-trail.js); in the east a wooded mountain with snow on top (east.js), and behind it the Rocky Mountains (rockies.js).
// The ground comes from app/data/tracks/survey-park.json (tools/park/make.py). Here are the trails with what lies on them: ledges, rocks, holes and mud are formulas, and the tyres and the picture both read them here.
// Lengths in this file are metres: x to the right and z down the map, s along a trail and y to the right of its middle. Where the sizes come from: docs/offroad-park.md.
import { chance, EARTH, fromTrail, hillAt, noise, onHill, PARTS, stoneLies, stonePath } from './rock-trail.js';
import { currentAt, FORDS, fordOn, HALF, inRiver, LEVEL, loopPath, nearRiver, PLAIN, RIVER, riverBed, riverShare, acrossAt } from './river.js';
import { AREA, BOG, DEEP, GRIP, inLab, labGround, labHeight, nearLab, overWater, POOLS, ROAD, STRIPS, stripAt } from './surface-lab.js';
import { EAST, EAST_SIGNS, EAST_STARTS, EAST_STONY, eastLies, fieldGround, laneAt, LOG_GRIP, snowOn } from './east.js';
import { SOUTH, SOUTH_LIES, SOUTH_SIGNS, veeAt } from './south.js';
import { LOOSE, PLOWED, ROCKIES, ROCKIES_FROM, ROCKY_SIGNS, ROCKY_STONY, rockyLies } from './rockies.js';
import { ICE } from './snow.js';
import { surveyElev } from './survey.js';
import { clamp } from './util.js';

const METRE = 10.17, SIZE = [4100, 1420], STEP = 0.5, CELL = 2, NEAR = 14; // STEP: between two points of a trail. CELL: squares of the map that says which trail is near, up to NEAR
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, between = (s, a, b, over = 3) => ease((s - a) / over) * ease((b - s) / over);
const SUGAR = 0.5; // m: how deep dune sand is loose
const SNOW = { snow: 0.28, packed: 0.28, ice: ICE }; // for whatever asks for one number; soil.js works it out from the tires
const { dirt: DRY, rock: SANDSTONE, bog: SLICK } = GRIP;

/** The trails. closed: a round. lap: the track's own. squares: of the ground there, for measured.js: [largest, smallest, how far the ground may be from it], in 25 cm and game units. half: of the width. starts: places where a run may begin, [s, name]; without them its beginning. rated: 1 to 10, as Moab's Red Rock 4-Wheelers rate theirs, by the highest step on the line most drivers take. */
export const TRAILS = [
  { id: 'meadow', name: 'Meadow Loop', rated: 2, half: 4.6, colour: '#58a6ff', closed: true, lap: true, squares: [4, 2, 0.36], starts: [], hint: 'High range is fine' },
  { id: 'fins', name: 'Red Fins', rated: 5, half: 4, colour: '#ff6a4d', squares: [4, 1, 0.28], hint: 'Low range (L or LOW), locked rear (K or LOCK)' },
  ...SOUTH,
  { id: 'river', name: 'River Crossing', rated: 3, half: HALF, colour: '#4fc3f7', closed: true, squares: [4, 2, 0.36], path: loopPath, hint: 'The second ford is 30 inches deep: walking pace' },
  { id: 'sandstone', name: 'Sandstone Trail', rated: 5, half: 4, colour: '#ff9d5c', squares: [4, 1, 0.28], path: stonePath, hint: 'Low range (L or LOW), locked rear (K or LOCK)' },
  ...EAST, ...ROCKIES,
];
/** Where a run may begin, for the menu and the pause panel: { id, name, trail, s } or { id, name, at: [x, z, heading] }. A new trail comes in by itself. */
export const STARTS = [
  { id: 'camp', name: 'Base Camp', trail: 'meadow', s: 3 }, { id: 'lab', name: 'Surface Lab', at: [ROAD.x, ROAD.from + 6, Math.PI / 2] }, { id: 'bog', name: 'Mud Tests', at: [BOG[0] - 9, BOG[1], 0] }, { id: 'deepbog', name: 'Deep Bog', at: [BOG[0] - 9, DEEP - 8.5, 0] },
  ...TRAILS.flatMap(({ id, name, starts = [[4, name]] }) => starts.map(([s, called], k) => ({ id: k ? `${id}${k + 1}` : id, name: called, trail: id, s }))),
  ...EAST_STARTS,
];
/** Ledges of Red Fins: { at, high, back: over this length the ground comes back to its own height, down: a drop instead of a climb, by: this side of the trail has a ramp }. */
export const LEDGES = [
  { at: 212, high: 0.3, back: 12 }, { at: 235, high: 0.3, back: 5 }, { at: 241, high: 0.38, back: 12 },
  { at: 406, high: 0.46, back: 16 }, { at: 700, high: 0.38, back: 12 }, { at: 735, high: 0.76, back: 22, by: -1 },
  { at: 792, high: 0.3, back: 12, down: true }, { at: 868, high: 0.46, back: 12, down: true },
];
/** A bowl in the rock beside the trail, for who wants it: long and wide are half its size. */
export const TUB = { s: 764, y: -5.4, long: 6, wide: 3.7, deep: 1.1 };
/** Where stones lie: [from, to, how many, the highest]. */
const STONY = { meadow: [[923, 983, 60, 0.16], [1943, 2023, 90, 0.18], [2738, 2803, 60, 0.13]], fins: [[286, 309, 26, 0.34], [484, 501, 20, 0.36], [964, 990, 26, 0.3]], ...EAST_STONY, ...ROCKY_STONY };
export const MUD = [2497, 2525]; // on the Meadow Loop
const ROLLERS = [[1198, 1283], [2818, 2893]]; // long waves in the road, 9 m apart
/** Boards: { trail, s, text }. They stand on the right for who comes along. */
export const SIGNS = [
  { trail: 'meadow', s: 908, text: ['ROCKY PATCH', 'STONES TO 6 INCHES'] }, { trail: 'meadow', s: 1184, text: ['ROLLERS', 'EASY ON THE GAS'] }, { trail: 'meadow', s: 1928, text: ['ROCKY PATCH', 'STONES TO 7 INCHES'] },
  { trail: 'meadow', s: 2480, text: ['MUD HOLLOW', 'KEEP MOVING'] }, { trail: 'meadow', s: 2804, text: ['ROLLERS', 'EASY ON THE GAS'] }, { trail: 'meadow', s: 3078, text: ['LAKE FORD', '14 INCHES'] },
  { trail: 'fins', s: 150, text: ['FIRST FIN', '42% UP'] }, { trail: 'fins', s: 203, text: ['THE STAIRCASE', '12, 12 AND 15 INCHES'] }, { trail: 'fins', s: 284, text: ['ROCK GARDEN', 'PICK A LINE'] }, { trail: 'fins', s: 398, text: ['LEDGE', '18 INCHES'] },
  { trail: 'fins', s: 505, text: ['SECOND FIN', '40% UP, STAY IN THE MIDDLE'] }, { trail: 'fins', s: 726, text: ['THE BIG STEP', '30 INCHES. WAY AROUND ON THE LEFT'] }, { trail: 'fins', s: 752, text: ['THE BATHTUB', 'ON THE LEFT, IF YOU DARE'] }, { trail: 'fins', s: 858, text: ['WAY DOWN', '18 INCH DROP, THEN 43%'] },
  ...SOUTH_SIGNS, ...FORDS.map(f => ({ trail: 'river', s: fordOn(f) - 24, text: f.sign })), ...PARTS.map(p => ({ trail: 'sandstone', s: p.from - 5, text: p.sign })), ...EAST_SIGNS, ...ROCKY_SIGNS,
];

function stonesOf(id) {
  const list = [], near = new Map();
  (STONY[id] || []).forEach(([from, to, n, most], part) => {
    for (let k = 0; k < n; k++) {
      const q = part * 200 + k, s = from + (to - from) * (k + chance(q, 21)) / n, y = (chance(q, 22) - 0.5) * 7.6, r = 0.35 + 0.75 * chance(q, 23) ** 2 + most * 0.8;
      list.push([s, y, r, most * (0.4 + 0.6 * chance(q, 24))]);
    }
  });
  list.forEach(b => { for (let q = Math.floor((b[0] - b[2] * 1.2) / 2); q <= Math.floor((b[0] + b[2] * 1.2) / 2); q++) near.set(q, [...(near.get(q) || []), b]); });
  return near;
}
/** Stones at s, y: { top: their height, rock: 0 to 1, id: which }. */
function stoneAt(near, s, y) {
  let rock = 0, id = 0, top = 0;
  for (const [a, b, r, high] of near.get(Math.floor(s / 2)) || []) {
    const d = Math.hypot(s - a, y - b) / r * (1 + 0.14 * noise(s * 1.4 + a, y * 1.4, 4));
    if (d >= 1) continue;
    const up = high * Math.min(1, (1 - d * d) * 1.5); // a dome with a flat top
    if (up > top) { top = up; rock = ease((1 - d) * 5); id = chance(Math.round(a * 10), Math.round(b * 10)); }
  }
  return { top, rock, id };
}
/** What lies on each trail at s, y: { h: metres above the ground of the file, rock, id, mud, face: on the front of a ledge, log: the part of h that is wood and drawn by itself }. */
const LIES = {
  meadow(near, s, y) {
    let h = 0.03 * noise(s * 0.4, y * 0.5, 1) + 0.01 * noise(s * 1.7, y * 1.7, 2);
    for (const [a, b] of ROLLERS) h += 0.14 * between(s, a, b, 9) * (1 - Math.cos(2 * Math.PI * (s - a) / 9));
    const mud = between(s, ...MUD, 5), stone = stoneAt(near, s, y);
    h -= mud * (0.22 + 0.06 * noise(s * 0.7, y * 0.7, 3));
    return { h: h + stone.top, rock: stone.rock, id: stone.id, mud };
  },
  fins(near, s, y) {
    let h = 0.05 * noise(s * 0.55, y * 0.55, 1) + 0.022 * noise(s * 1.5, y * 1.5, 2), face = 0;
    for (const { at, high, back, down, by = 0 } of LEDGES) {
      const over = down ? at - s : s - at;
      if (over < -4 || over > back + 2) continue;
      const step = ease((over - 0.35 * noise(y * 0.7, at, 3)) / 0.22 + 0.5), low = by ? ease((y * by - 0.6) / 1.4) : 0; // the edge is not straight
      face = Math.max(face, 4 * step * (1 - step) * (1 - low));
      h += high * (step * (1 - low) + low * ease((over + 3.4) / 5)) * (1 - ease((over - 1.5) / back));
    }
    const u = (s - TUB.s) / TUB.long, v = (y - TUB.y) / TUB.wide, r = Math.hypot(u, v);
    if (r < 1) h -= TUB.deep * ease((1 - r) * 1.7);
    const stone = stoneAt(near, s, y);
    return { h: h + stone.top, rock: stone.rock, id: stone.id, mud: 0, face };
  },
  ...SOUTH_LIES, sandstone: stoneLies, river: () => ({ h: 0, rock: 0, id: 0, mud: 0 }), ...eastLies(stoneAt), ...rockyLies(stoneAt),
};

function pathOf(flat, closed) {
  const n = flat.length / 2, at = k => { const q = closed ? (k + n) % n : clamp(k, 0, n - 1); return [flat[q * 2] / 100, flat[q * 2 + 1] / 100]; }, pts = [], parts = Math.round(2 / STEP);
  for (let k = 0; k < (closed ? n : n - 1); k++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(q => at(k + q));
    for (let j = 0; j < parts; j++) { const t = j / parts; pts.push([0, 1].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t))); }
  }
  if (!closed) pts.push(at(n - 1));
  const m = pts.length, long = [0], way = pts.map((_, i) => { const p = pts[closed ? (i - 1 + m) % m : Math.max(0, i - 1)], q = pts[closed ? (i + 1) % m : Math.min(m - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
  for (let i = 1; i < m; i++) long.push(long[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, way, long, length: long[m - 1] + (closed ? Math.hypot(pts[0][0] - pts[m - 1][0], pts[0][1] - pts[m - 1][1]) : 0) };
}

/** What park.js knows about the park of this file. Points here are metres; x, y in the functions for the game are its units. */
function createPark(file) {
  const trails = TRAILS.map(t => ({ ...t, ...pathOf(t.path?.() || file[t.id] || file.rockies[t.id], t.closed), near: stonesOf(t.id), lies: LIES[t.id] }));
  const nx = Math.ceil(SIZE[0] / CELL) + 1, nz = Math.ceil(SIZE[1] / CELL) + 1, which = new Int32Array(nx * nz).fill(-1), least = new Float32Array(nx * nz).fill(Infinity), reach = Math.ceil(NEAR / CELL) + 1;
  trails.forEach((t, k) => t.pts.forEach(([x, z], p) => {
    if (p % 4) return;
    const i0 = Math.round(x / CELL), j0 = Math.round(z / CELL);
    for (let j = Math.max(0, j0 - reach); j <= Math.min(nz - 1, j0 + reach); j++) for (let i = Math.max(0, i0 - reach); i <= Math.min(nx - 1, i0 + reach); i++) {
      const d = (i * CELL - x) ** 2 + (j * CELL - z) ** 2, q = j * nx + i;
      if (d < least[q]) { least[q] = d; which[q] = k * 65536 + p; }
    }
  }));
  const none = { trail: null, s: 0, y: 0, d: Infinity };
  /** The nearest trail within 14 m: { trail, s, y, d: how far from its middle }. */
  function near(x, z) {
    const i = Math.round(x / CELL), j = Math.round(z / CELL), found = i < 0 || j < 0 || i >= nx || j >= nz ? -1 : which[j * nx + i];
    if (found < 0) return none;
    const t = trails[found >> 16], { pts, closed } = t, m = pts.length, id = q => (closed ? (q + m) % m : clamp(q, 0, m - 1)), far = q => (pts[q][0] - x) ** 2 + (pts[q][1] - z) ** 2;
    let k = found & 65535, best = far(k);
    for (let by = 4; by; by >>= 1) for (;;) { const a = id(k + by), b = id(k - by), fa = far(a), fb = far(b); if (fa < best) { k = a; best = fa; } else if (fb < best) { k = b; best = fb; } else break; }
    const [c, n] = t.way[k], dx = x - pts[k][0], dz = z - pts[k][1], over = dx * c + dz * n, y = dz * c - dx * n, beyond = !closed && (k === 0 && over < 0 || k === m - 1 && over > 0);
    return { trail: t, s: t.long[k] + over, y, d: beyond ? Math.sqrt(best) : Math.abs(y) };
  }
  /** What lies at a point: { h, rock, id, mud } or null. */
  function lies(p) {
    const { trail: t, s, y, d } = p;
    if (!t || d > t.half + 7) return null;
    const w = (1 - ease((d - t.half - 1.5) / 5)) * (t.closed ? 1 : between(s, 6, t.length - 6, 10)), on = t.lies(t.near, s, y);
    return { ...on, h: on.h * w, log: (on.log || 0) * w, mud: on.mud * (1 - ease((d - t.half + 0.6) / 1.4)) };
  }
  const read = cover => ({ ...cover, kinds: Object.fromEntries(['red', 'stone', 'trees', 'sand', 'snow', 'talus', 'share'].filter(k => cover[k]).map(k => { const text = atob(cover[k]), list = new Uint8Array(text.length); for (let q = 0; q < list.length; q++) list[q] = text.charCodeAt(q); return [k, list]; })) }), older = read(file.cover), rocky = read(file.rockies.cover);
  function covered({ x0, z0, G, nx: w, nz: h, kinds }, kind, x, z) {
    const d = kinds[kind];
    if (!d) return 0;
    const fx = clamp((x - x0) / G, 0, w - 1.001), fz = clamp((z - z0) / G, 0, h - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * w + i;
    return ((d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + w] * (1 - u) + d[k + w + 1] * u) * v) / 15;
  }
  /** 0 to 1: how much a point belongs to the Rocky Mountains. */
  const high = (x, z) => (x < ROCKIES_FROM ? 0 : covered(rocky, 'share', x, z));
  /** 0 to 1: red (the ground of Red Fins and Hell's Gate), stone (bare rock), trees, sand (of the dunes), snow (1: a metre deep) or talus (loose rock below cliffs) at a point. */
  function grows(kind, x, z) {
    if (onHill(x, z)) { // the hill of the Sandstone Trail: bare rock on the trail and here and there, red sand between, no wood
      const d = fromTrail(x, z), hill = ease((66 - d) / 22);
      if (kind === 'red') return Math.max(hill, covered(older, kind, x, z));
      if (kind === 'stone') return Math.max(hill * Math.max(ease(1 - (d - 8) / 8), 0.4 + 0.4 * noise(x / 13, z / 13, 31)), covered(older, kind, x, z));
      if (kind === 'trees') return covered(older, kind, x, z) * (1 - hill) * (1 - riverShare(x, z));
    } else if (kind === 'trees' && nearRiver(x, z)) return covered(older, kind, x, z) * (1 - riverShare(x, z));
    const k = high(x, z);
    return k === 0 ? covered(older, kind, x, z) : covered(rocky, kind, x, z) * (kind === 'trees' ? 1 : k) + (k < 1 ? covered(older, kind, x, z) * (1 - k) : 0);
  }
  const bare = (x, z) => ease((grows('stone', x, z) - 0.42 + 0.1 * noise(x / 1.7, z / 1.7, 11)) * 6); // the edge between rock and earth is ragged
  const units = g => (Array.isArray(g) ? g.map(units) : { ...g, x0: g.x0 * METRE, z0: g.z0 * METRE, G: g.G * METRE, base: g.base * METRE, step: g.step * METRE });
  const base = surveyElev({ survey: Object.fromEntries(Object.entries({ ...file.survey, far: file.rockies.far, also: [...file.survey.also, ...file.rockies.also] }).map(([k, g]) => [k, units(g)])) }).f;
  const made = (x, z, h) => { // the river with its level banks, and the sandstone hill. h: height of the ground without them, metres
    const river = riverShare(x, z), up = onHill(x, z) ? hillAt(x, z) : 0;
    return h + (river && (PLAIN + riverBed(x, z) - h) * river) + up;
  };
  const plain = (x, y, drawn) => {
    if (nearRiver(x / METRE, y / METRE) || onHill(x / METRE, y / METRE)) return made(x / METRE, y / METRE, base(x, y) / METRE) * METRE;
    const p = near(x / METRE, y / METRE), vee = p.trail?.id === 'gate' && veeAt(file.vees, p.s, p.y), on = lies(p), h = base(x, y) + ((on?.h || 0) - (drawn && on?.log || 0)) * METRE;
    return vee ? h + (vee.level * METRE - base(x, y)) * vee.share : h;
  }, start = base(ROAD.x * METRE, ROAD.from * METRE) / METRE;
  /** Snow at a point: { soil, deep: metres of it that are loose } or null. p, on: near() and lies() there. */
  const snow = (x, z, p = near(x, z), on = lies(p)) => fieldGround(x, z) || snowOn(p, on, PLOWED(p, grows('snow', x, z)));
  const heightOf = drawn => (x, y) => (nearLab(x / METRE, y / METRE) ? labHeight(x / METRE, y / METRE, plain(x, y, drawn) / METRE, start) * METRE : plain(x, y, drawn)), height = heightOf(false);
  const LAKE = { from: 636, to: 836, left: 118, right: 422 }, level = file.level;
  /** The pools of Cedar Creek, each with its own level. */
  const creek = trails.find(t => t.id === 'creek'), pools = file.pools.map(([a, b, level]) => {
    const at = creek.pts.filter((_, i) => creek.long[i] > a - 8 && creek.long[i] < b + 2), [x, z] = [0, 1].map(i => at.map(p => p[i])), left = Math.min(...x) - 4, right = Math.max(...x) + 4;
    return { s: [a - 8, b + 1], level, from: Math.min(...z) - 4, to: Math.max(...z) + 4, across: () => [left, right], left, right, pieces: Math.round((right - left) / 0.5), gap: 0.5 };
  });
  const river = { level: PLAIN + LEVEL, from: RIVER.from, to: RIVER.to, across: acrossAt, flows: true };
  const poolAt = (x, z) => pools.find(q => x > q.left && x < q.right && z > q.from && z < q.to), inPool = (q, p) => p.trail?.id === 'creek' && p.d < 4 && p.s > q.s[0] && p.s < q.s[1];
  const over = (x, z) => {
    if (inRiver(x, z)) return Math.min(river.level - height(x * METRE, z * METRE) / METRE, LEVEL - riverBed(x, z)); // the second: no puddles beyond its ends
    const pool = poolAt(x, z);
    if (pool) return inPool(pool, near(x, z)) ? pool.level - height(x * METRE, z * METRE) / METRE : -1;
    return (x < LAKE.left || x > LAKE.right || z < LAKE.from || z > LAKE.to) && !overWater(x, z) ? -1 : level - height(x * METRE, z * METRE) / METRE;
  }, depth = (x, z) => Math.max(0, over(x, z));
  /** A point beside a trail on the map in game units, and the heading there. */
  const placeAt = (id, s, y = 0) => {
    const t = trails.find(q => q.id === id), k = clamp(Math.round(s / t.long[1]), 0, t.pts.length - 1);
    let q = k; while (q > 0 && t.long[q] > s) q--; while (q < t.pts.length - 1 && t.long[q + 1] <= s) q++;
    const [x, z] = t.pts[q], [c, n] = t.way[q], along = s - t.long[q];
    return [(x + c * along - n * y) * METRE, (z + n * along + c * y) * METRE, Math.atan2(n, c)];
  };
  return {
    trails, near, lies, grows, rockies: high, bare, height, placeAt, level, depth,
    snow, high, creeks: file.rockies.creeks, lane: laneAt, drawn: heightOf(true), pools,
    water: { level, depth, over, levelAt: (x, z) => (inRiver(x, z) ? river : poolAt(x, z))?.level ?? level, current: (x, z) => (inRiver(x, z) ? currentAt(x, z) : [0, 0]), still: true, flows: inRiver, /* the rest stands still */ from: LAKE.from, to: LAKE.to, across: () => [LAKE.left, LAKE.right], pieces: 100, also: [...POOLS, ...pools, river] },
    /** The strip of the Surface Lab at a point of the map, or undefined. */
    strip: (x, y) => stripAt(x / METRE, y / METRE)?.strip, strips: STRIPS,
    /** How far a point is from the edge of a trail in game units, minus on it. */
    edge(x, y) { const { trail, d } = near(x / METRE, y / METRE); return trail ? (d - trail.half) * METRE : Infinity; },
    /** For soil.js and low-range.js: what is under a point, how deep it is loose, and its grip. */
    ground(x, y) {
      const mx = x / METRE, mz = y / METRE, lab = labGround(mx, mz);
      if (lab) return lab;
      const dune = grows('sand', mx, mz);
      if (dune > 0.5) return { soil: 'sand', deep: SUGAR * ease((dune - 0.5) * 3), grip: GRIP.sugar };
      const p = near(mx, mz), on = lies(p);
      if (on?.mud > 0.5) return { soil: 'bog', deep: 0.25 * on.mud, grip: SLICK };
      if (on?.wood > 0.5) return { soil: 'loam', deep: 0, grip: LOG_GRIP, wood: true };
      const white = snow(mx, mz, p, on);
      if (white) return { ...white, grip: SNOW[white.soil] };
      if (high(mx, mz) > 0.5 && !(on?.bed > 0.5)) { // the Rocky Mountains: rock, chips of it, gravel roads, meadows
        if (on?.rock > 0.4 || !p.trail && bare(mx, mz) > 0.5) return { soil: 'red', deep: 0, grip: SANDSTONE };
        if (on?.shale > 0.5) return { soil: 'gravel', deep: 0.04, grip: LOOSE };
        if (p.trail && p.d < p.trail.half) return { soil: 'gravel', deep: 0.015, grip: GRIP.gravel };
        return grows('talus', mx, mz) > 0.4 ? { soil: 'gravel', deep: 0.06, grip: LOOSE } : { soil: 'loam', deep: 0.03, grip: DRY };
      }
      if (on?.bed > 0.5) return { soil: 'red', deep: 0, grip: GRIP.wetRock }; // the wet stones of the creeks
      if (on?.earth > 0.5 && on.rock < 0.4) return { soil: 'red', deep: EARTH * on.earth, grip: DRY }; // washed down over the rock
      if (on?.rock > 0.4 || bare(mx, mz) > 0.5) return { soil: 'red', deep: 0, grip: SANDSTONE };
      if (depth(mx, mz) > 0) return { soil: 'loam', deep: 0, grip: DRY };
      if (grows('red', mx, mz) > 0.5) return { soil: 'red', deep: 0.05, grip: DRY }; // sand and earth washed down between the fins
      return { soil: 'loam', deep: p.trail && p.d < p.trail.half ? on?.rutted > 0.5 ? 0.06 : 0.02 : 0.035, grip: DRY };
    },
    /** Where a run begins: [x, y, heading] in game units. id: of STARTS; the camp if there is no such place. */
    startAt(id) { const { trail, s, at } = STARTS.find(p => p.id === id) || STARTS[0]; return trail ? placeAt(trail, s) : [at[0] * METRE, at[1] * METRE, at[2]]; },
    /** Where RECOVER puts a car: [x, y, heading], on the nearest trail, facing the way it faced. */
    back(x, y, a) {
      if (nearLab(x / METRE, y / METRE) && inLab(x / METRE, y / METRE) > 0.5) { const z = clamp(y / METRE, ROAD.from + 6, AREA[3] - 6); return [ROAD.x * METRE, z * METRE, Math.sin(a) < 0 ? -Math.PI / 2 : Math.PI / 2]; } // in the Surface Lab: the lane between its strips
      let best = Infinity, at;
      for (const t of trails) for (let k = 8; k < t.pts.length - 8; k += 2) { const d = (t.pts[k][0] * METRE - x) ** 2 + (t.pts[k][1] * METRE - y) ** 2; if (d < best) { best = d; at = [t, k]; } }
      const [t, k] = at, way = Math.atan2(t.way[k][1], t.way[k][0]);
      return [t.pts[k][0] * METRE, t.pts[k][1] * METRE, Math.cos(way - a) < 0 ? way + Math.PI : way];
    },
  };
}

export function offroadPark(file) {
  const park = createPark(file), none = [], cell = METRE / 4, [meadow, ...others] = park.trails;
  const line = t => t.pts.filter((_, i) => i % 16 === 0 || !t.closed && i === t.pts.length - 1).map(p => p.map(v => v * METRE));
  return {
    name: 'Red Fins Trail Park', stars: 2, width: 2 * meadow.half * METRE, theme: 'park', surf: 'dirt', ww: SIZE[0] * METRE, wh: SIZE[1] * METRE, practice: true, crawl: true, tags: ['off'],
    desc: 'An off-road park to roam in, for trucks with a low range. The Meadow Loop goes 2 miles around the mountain, through forest, mud and a ford. Red Fins climbs over real sandstone fins from Moab, with ledges up to 30 inches. South of the camp lie Silver Sands, real sand dunes from Michigan with climbs, whoops and jumps, and the steep rock gullies of the real Hell\'s Gate; behind them a river with two fords, and the Sandstone Trail with moguls, boulders and ledges. In the east a wagon road winds through the woods over logs, roots and mud, Cedar Creek drops down a stream bed full of boulders, and Snowline climbs into the snow. Behind it rise the Rocky Mountains: the real valley above Telluride, Colorado, with Bridal Veil Road in eight hairpins, Black Bear Pass over The Steps, and a crawl to the foot of the falls. Colored posts show the way.',
    ctrl: line(meadow), branches: others.map(line), park,
    elev: { f: park.height, raw: park.height, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 }, feat: none,
    ground: park.ground, water: park.water,
    survey: { exact: park.edge, drawn: park.drawn, edge: { x0: 0, z0: 0, G: cell, nx: SIZE[0] * 4, nz: SIZE[1] * 4 } },
    course: true,
    venue: { green: none, white: none, kerbs: none, walls: none, stands: none, buildings: none, open: none },
  };
}
