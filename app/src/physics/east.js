// The east of the off-road park: Timber Ridge. A road from the Meadow Loop to its trailhead, the Wagon Road through the woods, Cedar Creek down a rocky stream bed, the Snowline over a pass, and the Snow Lab on top. park.js joins it to the rest.
// The ground is real, measured from the air where the Naches Trail crosses the Cascades in Washington (tools/park/east.py). Here is what was put on it. Metres; sizes, sources and what is our own choice: docs/offroad-park.md, for the snow docs/snow.md.
import { chance, noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, between = (s, a, b, over = 3) => ease((s - a) / over) * ease((b - s) / over);
export const EAST = [
  { id: 'timber', name: 'Timber Road', rated: 1, half: 4, colour: '#e8e4d8', squares: [8, 4, 0.6], starts: [], hint: 'To the woods and the snow' },
  { id: 'wagon', name: 'Wagon Road', rated: 4, half: 2.4, colour: '#ffb02e', closed: true, squares: [4, 1, 0.3, 12], starts: [[8, 'Wagon Road'], [1052, 'Stump Squeeze']], hint: 'Low range (L or LOW), 20 PSI (I, RB or PSI), slowly over logs and roots' },
  { id: 'creek', name: 'Cedar Creek', rated: 6, half: 2.4, colour: '#3ddc97', squares: [4, 1, 0.24, 12], starts: [[5, 'Cedar Creek'], [505, 'Cedar Creek Boulders']], hint: 'Low range (L or LOW), lockers (K or LOCK), pick a line between the boulders' },
  { id: 'snowline', name: 'Snowline', rated: 4, half: 3.3, colour: '#8fd3ff', squares: [8, 2, 0.4, 14], starts: [[6, 'Snowline'], [1190, 'Deep Snow']], hint: '4 wheels, 12 PSI (I, RB or PSI), gentle feet: packed snow has a third of the grip of a road' },
  { id: 'down', name: 'Backside', rated: 5, half: 3, colour: '#d8b4ff', squares: [8, 2, 0.4, 14], hint: 'Steep and white: low range, first gear, hardly any brake' },
];

/** Logs across a trail: s, r: radius, sunk: how much of it is in the ground, long, mid: its middle beside the trail's, turn: rise of s for each metre to the right. */
export const LOGS = {
  wagon: [
    { s: 118, r: 0.11, sunk: 0.06, long: 5.5, turn: 0.25 }, { s: 336, r: 0.15, sunk: 0.05, long: 7, turn: -0.2 }, { s: 640, r: 0.19, sunk: 0.08, long: 8, turn: 0.12 }, { s: 1296, r: 0.16, sunk: 0.05, long: 6.5, turn: 0.35 },
    { s: 1462, r: 0.13, sunk: 0.04, long: 6, turn: -0.3 }, { s: 1465.5, r: 0.17, sunk: 0.07, long: 7, turn: -0.12 },
    ...Array.from({ length: 34 }, (_, k) => ({ s: 703 + k * 0.42, r: 0.115 + 0.02 * chance(k, 71), sunk: 0.13, long: 4.6 + 0.5 * chance(k, 72), mid: (chance(k, 73) - 0.5) * 0.3, turn: (chance(k, 74) - 0.5) * 0.05 })), // corduroy: a wagon road over wet ground, log beside log
  ],
  creek: [
    { s: 288, r: 0.2, sunk: 0.1, long: 7, turn: 0.3 }, { s: 434, r: 0.23, sunk: 0.12, long: 9, turn: -0.25 }, { s: 437.2, r: 0.16, sunk: 0.04, long: 6, turn: -0.1, mid: 0.6 }, { s: 655, r: 0.24, sunk: 0.1, long: 8, turn: 0.2 }, { s: 905, r: 0.17, sunk: 0.06, long: 6.5, turn: -0.3 },
  ],
  snowline: [{ s: 128, r: 0.14, sunk: 0.06, long: 7.5, turn: 0.2 }], down: [{ s: 742, r: 0.16, sunk: 0.06, long: 7, turn: -0.2 }],
};
/** Steps of earth held by a root, or of rock in the creek: { s, high, back: over this length the ground comes back, down: a drop, rock }. */
export const RISES = {
  wagon: [{ s: 226, high: 0.18, back: 5 }, { s: 233, high: 0.23, back: 5 }, { s: 241, high: 0.2, back: 7 }, { s: 968, high: 0.25, back: 8 }, { s: 976, high: 0.2, back: 8 }, { s: 1388, high: 0.25, back: 8, down: true }],
  creek: [{ s: 92, high: 0.25, back: 8, down: true }, { s: 128, high: 0.3, back: 9, down: true }, { s: 318, high: 0.33, back: 9, down: true, rock: true }, { s: 470, high: 0.4, back: 10, down: true, rock: true }, { s: 606, high: 0.46, back: 12, down: true, rock: true }, { s: 858, high: 0.3, back: 9 }, { s: 1010, high: 0.25, back: 8 }],
};
/** Roots across the way: from, to, how many, their radius at the most. */
const ROOTS = { wagon: [[60, 96, 16, 0.06], [214, 262, 26, 0.075], [955, 992, 20, 0.07], [1110, 1160, 22, 0.07], [1376, 1400, 12, 0.07], [1690, 1735, 18, 0.06]], creek: [[60, 150, 34, 0.08], [850, 900, 22, 0.075], [995, 1040, 18, 0.07]] };
/** Boulders and stones, as STONY in park.js. */
export const EAST_STONY = { wagon: [[1560, 1606, 46, 0.24]], creek: [[196, 238, 34, 0.26], [258, 360, 90, 0.36], [382, 535, 130, 0.4], [556, 640, 84, 0.46], [668, 785, 96, 0.36], [806, 842, 28, 0.26]] };
/** Holes of mud: from, to, how deep the hole is, how deep the mud in it. */
export const MUDS = { wagon: [[446, 460, 0.24, 0.26], [822, 838, 0.3, 0.3]], creek: [[930, 946, 0.26, 0.28]], down: [[796, 812, 0.18, 0.2]] };
/** Ruts that years of wheels have worn: from, to, how deep. */
const RUTS = { wagon: [[1190, 1276, 0.2], [500, 560, 0.12]], creek: [[866, 892, 0.24]], down: [[770, 840, 0.14]] };
const LEANS = { wagon: [[1040, 1092, 0.1], [1500, 1546, -0.11]], creek: [[180, 205, 0.1]] }; // off camber: from, to, rise for each metre to the right
/** A washed-out ditch across the way: s, turn, how deep, half its width. */
const DITCHES = { wagon: [{ s: 884, turn: 0.55, deep: 0.42, half: 1.3 }], down: [{ s: 690, turn: -0.5, deep: 0.35, half: 1.2 }] };
/** Two big trees that leave this much room between their trunks: Stump Squeeze. A Raptor R is 87 inches wide, a Bronco 76. */
export const SQUEEZE = [{ trail: 'wagon', s: 1100, room: 2.75, r: 0.42 }, { trail: 'wagon', s: 1172, room: 2.65, r: 0.38 }, { trail: 'creek', s: 164, room: 2.9, r: 0.4 }];

const bars = {}; // of each trail: what lies near every 2 m of it
function barsOf(id) {
  if (bars[id]) return bars[id];
  const near = new Map(), list = (LOGS[id] || []).map(l => ({ mid: 0, wavy: 0, ...l }));
  (ROOTS[id] || []).forEach(([from, to, n, most], part) => { for (let k = 0; k < n; k++) { const q = part * 100 + k, r = most * (0.45 + 0.55 * chance(q, 81)); list.push({ s: from + (to - from) * (k + chance(q, 82)) / n, r, sunk: r * (0.7 + 0.6 * chance(q, 83)), long: 2 + 3.4 * chance(q, 84), mid: (chance(q, 85) - 0.5) * 3, turn: (chance(q, 86) - 0.5) * 1.9, wavy: 0.1 + 0.12 * chance(q, 87), root: true }); } });
  for (const l of list) { const reach = Math.abs(l.turn) * l.long / 2 + l.r + 0.3; for (let q = Math.floor((l.s - reach) / 2); q <= Math.floor((l.s + reach) / 2); q++) near.set(q, [...(near.get(q) || []), l]); }
  return bars[id] = { near, list };
}
/** Logs and roots of a trail, for the picture. */
export const barsOn = id => barsOf(id).list;
/** Where the middle of a log or root is at y. */
export const alongOf = (l, y) => l.s + (y - l.mid) * l.turn + (l.wavy ? l.wavy * noise(y * 1.3, l.s, 88) : 0);
/** How high the top of the logs stands at s, y above the ground they lie on; 0 beside them. */
function woodAt(id, s, y) {
  let top = 0;
  for (const l of barsOf(id).near.get(Math.floor(s / 2)) || []) {
    const out = Math.abs(y - l.mid) - l.long / 2;
    if (out > 0) continue;
    const u = (s - alongOf(l, y)) / Math.hypot(1, l.turn), thin = l.root ? ease(-out / 0.8) : 1, r = l.r;
    if (Math.abs(u) < r) top = Math.max(top, (Math.sqrt(r * r - u * u) + r - l.sunk) * thin);
  }
  return top;
}
const WHEEL = 0.84; // m from the middle to the ruts
function earthOf(id, s, y) {
  let h = 0, face = 0, stony = 0, mud = 0, worn = 0;
  for (const { s: at, high, back, down, rock } of RISES[id] || []) {
    const over = down ? at - s : s - at;
    if (over < -2 || over > back + 2) continue;
    const step = ease((over - 0.35 * noise(y * 0.8, at, 91)) / 0.24 + 0.5), f = 4 * step * (1 - step);
    h += high * step * (1 - ease((over - 1) / back));
    face = Math.max(face, f); if (rock) stony = Math.max(stony, ease((over + 0.6) * 2) * (1 - ease((over - 1.4) / 0.8)));
  }
  for (const [from, to, deep] of RUTS[id] || []) { const on = between(s, from, to, 6), w = Math.exp(-(((Math.abs(y + 0.12 * noise(s * 0.3, 3, 92)) - WHEEL) / 0.26) ** 2)); h -= deep * w * on * (0.8 + 0.35 * noise(s * 0.35, y > 0 ? 1 : 5, 93)); worn = Math.max(worn, w * on); }
  for (const [from, to, rise] of LEANS[id] || []) h += rise * clamp(y, -3.4, 3.4) * between(s, from, to, 9);
  for (const { s: at, turn, deep, half } of DITCHES[id] || []) { const u = Math.abs((s - at - y * turn) / Math.hypot(1, turn)) / half; if (u < 1.6) { h += u < 1 ? -deep * (1 - u) ** 0.8 * (0.9 + 0.2 * noise(y, at, 94)) : 0.12 * deep * Math.sin((u - 1) / 0.6 * Math.PI); face = Math.max(face, 0.5 * ease(1.2 - u)); } }
  for (const [from, to, hole] of MUDS[id] || []) { const on = between(s, from, to, 3.5); mud = Math.max(mud, on); h -= hole * on * (1 + 0.2 * noise(s * 0.6, y * 0.7, 95)); }
  return { h, face, stony, mud, worn };
}
const plainOf = (id, rough) => (near, s, y, stone) => {
  const { h, face, stony, mud, worn } = earthOf(id, s, y), wood = woodAt(id, s, y), log = Math.max(0, wood - stone.top);
  return { h: h + rough * (noise(s * 0.45, y * 0.6, 96) + 0.35 * noise(s * 1.4, y * 1.4, 97)) + stone.top + log, log, wood: wood > 0.015 && log > 0 ? 1 : 0, rock: Math.max(stone.rock, stony), id: stone.rock ? stone.id : 0.4, mud: mud * (stone.rock > 0.3 ? 0 : 1), face: stony ? 0 : face, worn: 0, rutted: worn };
};
/** The part of the creek that is stream bed: wet stones and gravel. */
export const BED = [196, 846];
/** What lies on each of these trails at s, y; see LIES in park.js. stone: from its stones. */
export const eastLies = stoneAt => Object.fromEntries([['timber', 0.03], ['wagon', 0.045], ['creek', 0.05], ['snowline', 0.03], ['down', 0.04]].map(([id, rough]) => { const lies = plainOf(id, rough); return [id, (near, s, y) => { const on = lies(near, s, y, stoneAt(near, s, y)); if (id === 'creek') on.bed = between(s, ...BED, 6); if (id === 'snowline' || id === 'down') { on.drift = driftAt(id, s, y); on.bank = bankAt(ENDS[id], s, y); on.h += on.drift + on.bank; } return on; }]; }));

// ---- snow. On the trails it is driven hard, beside them it lies as deep as it fell
const THIN = 0.3, LOOSE = 0.05; // m of loose snow on the packed road
/** Stretches that are different: from, to, soil, how deep. */
const STRETCHES = {
  snowline: [[542, 578, 'ice', 0], [1196, 1390, 'snow', 0.4], [1560, 1640, 'snow', 0.25]],
  down: [[60, 150, 'snow', 0.35], [214, 262, 'ice', 0], [520, 640, 'snow', 0.3]],
};
/** Drifts that the wind laid across the road: s, how high, half as long, loose all the way down. */
const DRIFTS = { snowline: [{ s: 720, high: 0.42, half: 5 }, { s: 1040, high: 0.5, half: 6 }, { s: 1052, high: 0.36, half: 4.5 }], down: [{ s: 318, high: 0.45, half: 6 }] };
const ENDS = { snowline: { id: 'snowline', half: 3.3, length: 1758, from: 190 }, down: { id: 'down', half: 3, length: 700, from: 12 } };
/** What the plow pushed aside: a bank along both sides of the snow roads. It stops a truck that slides, gently. */
const BANK = { from: 0.2, wide: 1.9, high: 0.55 };
const bankAt = (t, s, y) => { const u = (Math.abs(y) - t.half - BANK.from) / BANK.wide; return u > 0 && u < 1 ? BANK.high * Math.sin(u * Math.PI) ** 2 * (0.85 + 0.25 * noise(s * 0.3, y > 0 ? 1 : 7, 99)) * between(s, t.from, t.length - 20, 40) : 0; };
function driftAt(id, s, y) { let h = 0; for (const { s: at, high, half } of DRIFTS[id] || []) { const u = (s - at - 0.5 * y) / half; if (Math.abs(u) < 1) h = Math.max(h, high * (1 - u * u) ** 2 * (0.9 + 0.15 * noise(y * 0.7, at, 98))); } return h; }
/** The snow at a point: { soil, deep } or null. natural: how deep it fell, m. p, on: near() and lies() of park.js. */
export function snowOn(p, on, natural) {
  if (natural < 0.03) return null;
  const t = p.trail, wide = t ? ease((p.d - t.half) / 4) : 1; // a soft shoulder
  if (!t || wide >= 1) return { soil: 'snow', deep: natural };
  if (natural < THIN) return wide > 0.3 ? { soil: 'snow', deep: natural * wide } : null; // wheels have worn thin snow off the road
  let soil = 'packed', deep = Math.min(LOOSE, natural);
  for (const [from, to, kind, m] of STRETCHES[t.id] || []) { const k = between(p.s, from, to, 6); if (k > 0.5 || kind === 'snow' && k > 0.1) { soil = kind; deep = kind === 'ice' ? 0 : deep + (Math.min(m, natural) - deep) * k; } }
  if (on?.bank > 0.04) { soil = 'snow'; deep = Math.max(deep, on.bank); }
  if (on?.drift > 0.04) { soil = 'snow'; deep = Math.max(deep, on.drift + LOOSE); }
  deep += (natural - deep) * wide;
  return { soil: deep > 0.09 && soil !== 'snow' ? 'snow' : soil, deep };
}

/** The Snow Lab: six lanes side by side on a levelled field, each with another snow. The field: left, top, right, bottom, as LAB in tools/park/east.py. */
export const FIELD = [1732, 176, 1800, 242];
const INCH = 0.0254;
export const LANES = [
  { id: 'ice', name: 'Ice', soil: 'ice', deep: 0, sign: 'GRIP 0.09' }, { id: 'packed', name: 'Packed Snow', soil: 'packed', deep: 0.04, sign: 'GRIP 0.27' }, { id: 'in8', name: 'Snow, 8 Inches', soil: 'snow', deep: 8 * INCH, sign: 'ANY TIRE PRESSURE' },
  { id: 'in16', name: 'Snow, 16 Inches', soil: 'snow', deep: 16 * INCH, sign: 'KEEP MOVING' }, { id: 'in24', name: 'Snow, 24 Inches', soil: 'snow', deep: 24 * INCH, sign: 'AIR DOWN TO 12 PSI' }, { id: 'in32', name: 'Snow, 32 Inches', soil: 'snow', deep: 32 * INCH, sign: '12 PSI OR YOU SIT ON YOUR BELLY' },
].map((l, k) => ({ ...l, x: FIELD[0] + 6, long: 56, z: FIELD[1] + 5.5 + 11 * k, wide: 8.4 }));
/** The lane at a point and how far it is to its edge, or null. */
export function laneAt(x, z) {
  if (x < FIELD[0] || x > FIELD[2] || z < FIELD[1] || z > FIELD[3]) return null;
  for (const lane of LANES) { const end = Math.min(x - lane.x, lane.x + lane.long - x), side = lane.wide / 2 - Math.abs(z - lane.z); if (end > 0 && side > 0) return { lane, end, side }; }
  return null;
}
/** 1 on the field, 0 from 5 m beside it. */
export const onField = (x, z) => 1 - ease(Math.hypot(Math.max(FIELD[0] - x, 0, x - FIELD[2]), Math.max(FIELD[1] - z, 0, z - FIELD[3])) / 5);
export function fieldGround(x, z) {
  if (onField(x, z) < 0.5) return null;
  const at = laneAt(x, z);
  if (!at) return { soil: 'packed', deep: 0.02 };
  return { soil: at.lane.soil, deep: at.lane.soil === 'snow' ? Math.max(0.03, at.lane.deep * ease(at.end / 6) * ease(at.side / 0.7)) : at.lane.deep };
}

export const EAST_STARTS = [{ id: 'snowlab', name: 'Snow Lab', at: [FIELD[0] - 1, 209, 0] }];
export const LOG_GRIP = 0.5; // rubber on bark: our own estimate, half of dry rock
const inches = m => Math.round(m / INCH);
export const EAST_SIGNS = [
  { trail: 'timber', s: 392, text: ['WAGON ROAD, LEFT', 'SNOW: FOLLOW IT 1/4 MILE'] },
  { trail: 'wagon', s: 14, text: ['WAGON ROAD  RATED 4', 'LOGS, ROOTS, MUD. LOW RANGE'] }, { trail: 'wagon', s: 208, text: ['ROOT STAIRS', '7, 9 AND 8 INCHES'] }, { trail: 'wagon', s: 326, text: ['LOG', `${inches(0.25)} INCHES. ONE WHEEL AFTER THE OTHER`] },
  { trail: 'wagon', s: 404, text: ['SNOWLINE, NEXT LEFT', 'AIR DOWN TO 12 PSI'] }, { trail: 'wagon', s: 434, text: ['MUD HOLE', '10 INCHES. KEEP MOVING'] }, { trail: 'wagon', s: 694, text: ['CORDUROY', 'LOGS LAID BY THE WAGON TRAINS'] },
  { trail: 'wagon', s: 810, text: ['MUD HOLE', '12 INCHES. KEEP MOVING'] }, { trail: 'wagon', s: 872, text: ['WASHOUT', '16 INCHES. TAKE IT AT AN ANGLE'] }, { trail: 'wagon', s: 1030, text: ['OFF CAMBER', 'STAY UPHILL'] }, { trail: 'wagon', s: 1088, text: ['STUMP SQUEEZE', `${inches(2.75)} INCHES. FOLD YOUR MIRRORS`] },
  { trail: 'wagon', s: 1184, text: ['DEEP RUTS', '8 INCHES. STRADDLE THEM'] }, { trail: 'wagon', s: 1232, text: ['CEDAR CREEK, RIGHT', 'RATED 6. LOCKERS'] }, { trail: 'wagon', s: 1552, text: ['ROCK GARDEN', 'STONES TO 9 INCHES'] },
  { trail: 'creek', s: 12, text: ['CEDAR CREEK  RATED 6', 'ONE WAY DOWN. LOCKERS'] }, { trail: 'creek', s: 82, text: ['ROOT LEDGES', '10 AND 12 INCHES DOWN'] }, { trail: 'creek', s: 188, text: ['STREAM BED', 'WET ROCK: HALF THE GRIP'] }, { trail: 'creek', s: 308, text: ['LEDGE', '13 INCHES DOWN'] },
  { trail: 'creek', s: 424, text: ['LOG JAM', '14 INCHES'] }, { trail: 'creek', s: 460, text: ['LEDGE', '16 INCHES DOWN'] }, { trail: 'creek', s: 598, text: ['THE SPILLWAY', '18 INCHES DOWN'] }, { trail: 'creek', s: 850, text: ['WAY OUT', 'RUTS AND ROOTS'] },
  { trail: 'snowline', s: 14, text: ['SNOWLINE  RATED 4', '12 PSI. SNOW FROM HERE UP'] }, { trail: 'snowline', s: 522, text: ['ICE', 'NO BRAKES, NO GAS'] }, { trail: 'snowline', s: 706, text: ['SNOWDRIFT', '16 INCHES'] }, { trail: 'snowline', s: 1026, text: ['SNOWDRIFTS', '20 INCHES. TAKE A RUN'] },
  { trail: 'snowline', s: 1184, text: ['NOT PLOWED', '16 INCHES. KEEP MOVING'] }, { trail: 'snowline', s: 1540, text: ['THE PASS', '480 FEET ABOVE CAMP'] },
  { trail: 'down', s: 12, text: ['BACKSIDE  RATED 5', '240 FEET DOWN, TO 18%'] }, { trail: 'down', s: 192, text: ['ICE', 'SLOW DOWN BEFORE IT'] }, { trail: 'down', s: 680, text: ['WASHOUT', '14 INCHES'] },
];
