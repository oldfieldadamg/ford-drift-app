// The Truck Proving Ground: a short loop with the obstacles that car makers and armies test trucks on. Slow going, one obstacle at a time.
// Every shape is a formula, and the tyres and the picture both read it here. Lengths in this file are metres, s along the road from the start of its straight and y to the right of its middle; percent is rise over run.
// Where the sizes come from: docs/proving-ground.md.
import { road } from './dirt-test.js';
import { clamp } from './util.js';

const METRE = 10.17, HALF = 5.4, BESIDE = 0.8; // HALF: of the road's width. Obstacles go on for BESIDE more on each side, then a bank leads down
const LONG = 240, BEND = 25.5, X0 = 90, Z0 = 95, START = 15; // the two straights, the radius of the turns between them, where the first straight begins, and the start line on it
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ends = (s, len, over) => ease(s / over) * ease((len - s) / over);
/** -1 on the left half of the road, 1 on the right one, changing over in the middle 1.4 m. */
const side = y => 2 * ease(y / 1.4 + 0.5) - 1;

/** A hill: up, a level top and down again. Slopes change over 5 m, so that no truck touches with its middle (at 60% that is a radius of 8 m). */
function hill(up, down, high, top) {
  const over = 5, a = over / 2, b = a + high / up, c = b + top, d = c + high / down, bends = [[a, up], [b, -up], [c, -down], [d, down]];
  const bend = t => (t <= -over / 2 ? 0 : t < over / 2 ? (t + over / 2) ** 2 / 2 / over : t);
  return { len: d + over / 2, h: s => bends.reduce((h, [at, slope]) => h + slope * bend(s - at), 0) };
}
/** Bumps that are high on the left when they are low on the right. apart: from one to the next on the same side. */
const alternate = (high, apart, count) => ({ high, len: apart * count, h: (s, y) => high / 2 * (1 - side(y) * Math.cos(2 * Math.PI * s / apart)) * ends(s, apart * count, apart / 2) });

const SLANT = [0.36, -0.36, 0.36, -0.36, 0], LOG = 0.25; // how far each log lies askew, and how high it stands out. Slanted ones lift one wheel at a time
/** The middle of log k at y. */
const logAt = (k, y) => 3 + 4.6 * k + SLANT[k] * y;
/** The way of a wheel's hub over a round log that lies half in the ground, d metres from the middle of the log: the tyre is as high as this above the ground. */
const WHEEL = 0.45, overLog = d => Math.max(0, Math.sqrt(Math.max(0, (WHEEL + LOG) ** 2 - d * d)) - WHEEL);
const logs = { len: 25, h: (s, y) => SLANT.reduce((h, slant, k) => Math.max(h, overLog((s - logAt(k, y)) * Math.cos(Math.atan(slant)))), 0) };

const chance = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const STONE = 1.15; // about one stone in each square of this size
/** The highest stone at s, y: { h: metres, id: 0 to 1, for its colour }. */
function stone(s, y) {
  const i0 = Math.floor(s / STONE), j0 = Math.floor(y / STONE);
  let h = 0, id = 0;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    const d = Math.hypot(s - (i + 0.2 + 0.6 * chance(i, j, 1)) * STONE, y - (j + 0.2 + 0.6 * chance(i, j, 2)) * STONE) / (0.5 + 0.3 * chance(i, j, 3));
    const high = d < 1 ? (0.1 + 0.18 * chance(i, j, 4)) * (1 - d * d) ** 2 : 0;
    if (high > h) { h = high; id = chance(i, j, 5); }
  }
  return { h, id };
}
const rocks = { len: 26, h: (s, y) => stone(s, y).h * ends(s, 26, 2) };

const LEAN = [[10, 0.2], [20, 0.2], [10, 0.3], [20, 0.3], [10, 0.4], [20, 0.4], [14, 0]]; // [metres, slope at their end]
/** How steep the side slope is at s. */
export function leanAt(s) {
  let from = 0;
  for (const [len, to] of LEAN) { if (s < len) return from + (to - from) * ease(s / len); s -= len; from = to; }
  return 0;
}
const lean = { len: LEAN.reduce((sum, [len]) => sum + len, 0), h: (s, y) => leanAt(s) * (HALF + BESIDE - y) }; // down to the right, its low edge level with the ground

/** The wading basin: a ramp down at each end, level in between. Its water stands a little below the road and reaches past the road's edges, up to the banks. */
const BASIN = { len: 24, level: -0.12, deep: 0.51, ramp: 7, bank: 3 };
const basin = { len: BASIN.len, bank: BASIN.bank, h: s => (BASIN.level - BASIN.deep) * ends(s, BASIN.len, BASIN.ramp) };

/** back: on the second straight. at: where it begins. len, h(s, y): its length and height. sign: what the board in front of it says. kind: for the picture. */
export const OBSTACLES = [
  { id: 'hill', at: 30, ...hill(0.3, 0.4, 5, 5), kind: 'packed', sign: ['HILL', '30% UP, 40% DOWN'] },
  { id: 'steep', at: 76, ...hill(0.6, 0.6, 8, 6), kind: 'packed', sign: ['STEEP HILL', '60% UP AND DOWN'] },
  { id: 'water', at: 131, ...basin, kind: 'water', sign: ['WATER', '20 INCHES, WALKING PACE'] },
  { id: 'rocks', at: 166, ...rocks, kind: 'rocks', sign: ['ROCK BED', '4 TO 11 INCHES'] },
  { id: 'logs', at: 202, ...logs, kind: 'logs', sign: ['LOGS', '10 INCHES'] },
  { id: 'moguls', back: true, at: 8, ...alternate(0.25, 7.4, 4), kind: 'bumps', sign: ['MOGULS', '10 INCHES, ALTERNATING'] },
  { id: 'deep', back: true, at: 46, ...alternate(0.5, 7.4, 4), kind: 'bumps', sign: ['DEEP MOGULS', '20 INCHES, WHEELS LIFT'] },
  { id: 'lean', back: true, at: 88, ...lean, kind: 'packed', sign: ['SIDE SLOPE', '20%, 30%, 40%'] },
  { id: 'washboard', back: true, at: 206, ...alternate(0.152, 1.83, 13), kind: 'bumps', sign: ['STAGGERED BUMPS', '6 INCHES'] },
];

/** From the map to metres on the nearer straight: { back, s, y }. */
function onStraight(x, z) {
  const mx = x / METRE - X0, mz = z / METRE - Z0, back = mz > BEND;
  return back ? { back, s: LONG - mx, y: 2 * BEND - mz } : { back, s: mx, y: mz };
}
/** And back: a point on the map, in game units. */
export function placeOf({ back }, s, y) {
  return back ? [(X0 + LONG - s) * METRE, (Z0 + 2 * BEND - y) * METRE] : [(X0 + s) * METRE, (Z0 + y) * METRE];
}
export function obstacleAt(x, z) {
  const p = onStraight(x, z), on = OBSTACLES.find(o => !!o.back === p.back && p.s >= o.at && p.s < o.at + o.len);
  return on && { on, s: p.s - on.at, y: p.y };
}

/** Height of the ground in game units. */
export function provingHeight(x, z) {
  const p = obstacleAt(x, z);
  if (!p) return 0;
  const edge = HALF + BESIDE, h = p.on.h(p.s, clamp(p.y, -edge, edge)), out = Math.abs(p.y) - edge;
  return METRE * (out > 0 ? h * ease(1 - out / (p.on.bank || Math.max(1, 1.6 * h))) : h);
}
/** The same for the picture, without the logs, which are drawn as logs. */
const drawnHeight = (x, z) => (obstacleAt(x, z)?.on.kind === 'logs' ? 0 : provingHeight(x, z));
/** How far a point is from the edge of the road in game units, minus on it. */
export function provingEdge(x, z) {
  const mx = x / METRE - X0, d = Math.hypot(mx - clamp(mx, 0, LONG), z / METRE - Z0 - BEND), e = (Math.abs(d - BEND) - HALF) * METRE;
  return e > 125 ? Infinity : e;
}

/** What the ground looks like at a point of the road: { kind, tone: lighter where it is high and darker where it is low, sand: 0 to 1, stone: 0 to 1, how much of a stone, id: 0 to 1, differs from stone to stone }. */
export function provingLook(x, z) {
  const p = obstacleAt(x, z), look = { kind: p?.on.kind || 'road', tone: 1, stone: 0, id: 0 };
  if (look.kind === 'rocks') { const { h, id } = stone(p.s, p.y); look.stone = ease(h / 0.09); look.id = id; }
  look.sand = sandAt(x);
  if (look.kind === 'bumps') look.tone = 0.84 + 0.3 * p.on.h(p.s, p.y) / p.on.high;
  return look;
}
const SAND = 0.4, SAND_FROM = 4; // the bend after the logs is deep sand, from this far behind the end of the straight
/** How much of a point is in the sand, 0 to 1. */
export const sandAt = x => ease((x / METRE - X0 - LONG - SAND_FROM) / 3);
/** For soil.js: what the road is made of and how deep it is loose, in metres. */
export function provingSoil(x, z) {
  const sand = sandAt(x), kind = obstacleAt(x, z)?.on.kind;
  if (sand > 0) return { soil: 'sand', deep: Math.max(0.015, SAND * sand) };
  return { soil: 'loam', deep: kind === 'rocks' || kind === 'logs' || kind === 'water' ? 0 : kind === 'packed' ? 0.01 : 0.015 };
}
/** The water in the basin, for wading.js and the picture. It stands still. */
export function provingWater() {
  const o = OBSTACLES.find(q => q.id === 'water'), from = X0 + o.at, wide = HALF + BESIDE + BASIN.bank;
  return { level: BASIN.level, depth: (x, z) => (Math.abs(z - Z0) < wide && x > from && x < from + o.len ? Math.max(0, BASIN.level - provingHeight(x * METRE, z * METRE) / METRE) : 0), current: () => [0, 0], still: true, from: Z0 - wide, to: Z0 + wide, across: () => [from, from + o.len] };
}
/** The logs as lines on the map: [[x, z], [x, z]] each, and their radius in game units. */
export const LOGS = { radius: LOG * METRE, lines: SLANT.map((_, k) => { const on = OBSTACLES.find(o => o.id === 'logs'); return [-1, 1].map(q => { const y = q * (HALF + BESIDE); return placeOf(on, on.at + logAt(k, y), y); }); }) };

export const provingGround = () => {
  const height = provingHeight, cell = METRE / 4, none = [];
  return {
    name: 'Truck Proving Ground', stars: 2, width: 2 * HALF * METRE, theme: 'dirt', surf: 'dirt', ww: 4270, wh: 2460, practice: true, trucksOnly: true,
    desc: 'For trucks and SUVs only. A short loop to show what they can do, at walking pace: 30, 40 and 60% hills, side slopes up to 40%, moguls that lift a wheel, logs, rocks and 20 inches of water. In Drift there is no clock.',
    ctrl: road([(X0 + START) * METRE, Z0 * METRE], [[(LONG - START) * METRE], [BEND * METRE, 180], [LONG * METRE], [BEND * METRE, 180], [START * METRE]]),
    feat: none, water: provingWater(),
    elev: { f: height, raw: height, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 },
    survey: { exact: provingEdge, drawn: drawnHeight, edge: { x0: 0, z0: 0, G: cell, nx: Math.round(4270 / cell), nz: Math.round(2460 / cell) } }, // drawn and driven like a measured track, but its heights are formulas
    course: true,
    venue: { green: none, white: none, kerbs: none, walls: none, stands: none, buildings: none, open: none },
  };
};
