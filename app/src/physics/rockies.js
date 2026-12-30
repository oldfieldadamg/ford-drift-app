// The Rocky Mountain end of the off-road park: the valley above Telluride, Colorado. Valley Road comes over from Timber Ridge, Bridal Veil Road climbs in eight hairpins to the power house above the falls, from there Black Bear Pass goes on over The Steps into Ingram Basin, and the Falls Trail crawls over boulders to the foot of the water.
// The ground and the lines of the roads are the real ones (tools/park/rockies.py). Here is what lies on them; park.js joins it to the rest. Metres; sizes, sources and what is our own choice: docs/offroad-park.md.
import { noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, between = (s, a, b, over = 3) => ease((s - a) / over) * ease((b - s) / over);
export const ROCKIES_FROM = 2100; // here they begin
export const SEA = 2656; // height above the sea of what is 0 in the park, for the boards
export const ROCKIES = [
  { id: 'canyon', name: 'Valley Road', rated: 1, half: 4, colour: '#f2d16b', squares: [8, 4, 0.6], starts: [[60, 'Valley Road']], hint: 'To the high country' },
  { id: 'veil', name: 'Bridal Veil Road', rated: 3, half: 2.9, colour: '#5fd0c5', squares: [8, 2, 0.5, 13], starts: [[6, 'Bridal Veil Road'], [2714, 'Bridal Veil Hairpins']], hint: '4 wheels. The hairpins are tight: swing wide, or back up once' },
  { id: 'steps', name: 'Black Bear Pass', rated: 7, half: 1.9, colour: '#ff4fa3', squares: [4, 1, 0.3, 12], starts: [[6, 'Black Bear Pass'], [510, 'The Steps']], hint: 'Low range (L or LOW), first gear, hardly any brake. The drop is on your right' },
  { id: 'falls', name: 'Falls Trail', rated: 6, half: 2.3, colour: '#7fb2ff', squares: [4, 1, 0.3, 12], starts: [[8, 'Falls Trail']], hint: 'Low range (L or LOW), lockers (K or LOCK), 20 PSI (I, RB or PSI). Pick a line between the boulders' },
].map(t => ({ ...t, rocky: true }));
/** Steps of rock across the way: { s, high, back: over this length the ground comes back, down: a drop }. */
export const STAIRS = {
  steps: [{ s: 546, high: 0.3, back: 7, down: true }, { s: 557, high: 0.38, back: 8, down: true }, { s: 569, high: 0.3, back: 8, down: true }, { s: 690, high: 0.46, back: 12, down: true }, { s: 706, high: 0.3, back: 9, down: true }, { s: 1062, high: 0.3, back: 9, down: true }, { s: 1440, high: 0.25, back: 8, down: true }],
  falls: [{ s: 470, high: 0.25, back: 8 }, { s: 655, high: 0.3, back: 9 }, { s: 808, high: 0.36, back: 10 }, { s: 896, high: 0.3, back: 9 }, { s: 966, high: 0.4, back: 11 }, { s: 1262, high: 0.3, back: 9 }],
};
/** Loose rock and boulders, as STONY in park.js. */
export const ROCKY_STONY = {
  veil: [[600, 660, 40, 0.12], [2210, 2270, 40, 0.13]],
  steps: [[110, 180, 60, 0.17], [580, 662, 90, 0.2], [755, 826, 80, 0.2], [1255, 1335, 80, 0.18], [1500, 1550, 50, 0.16]],
  falls: [[60, 122, 60, 0.25], [350, 386, 60, 0.32], [600, 642, 60, 0.34], [742, 792, 70, 0.36], [1026, 1072, 60, 0.32], [1280, 1345, 70, 0.3]],
};
const LEANS = { steps: [[580, 664, -0.1], [738, 812, -0.08], [1250, 1335, 0.07]], falls: [[530, 580, -0.06]] }; // off camber: from, to, rise for each metre to the right. On The Steps towards the drop
/** What water has cut across the way: s, turn, how deep, half its width, creek: it still runs there. bar: a low ditch with a mound behind it, dug to lead rain off the road. */
export const CUTS = {
  veil: [[770, 0.35], [1250, -0.35], [1830, 0.3], [2660, -0.3]].map(([s, turn]) => ({ s, turn, deep: 0.16, half: 1, bar: true })),
  steps: [{ s: 503, turn: 0.2, deep: 0.42, half: 2.6, creek: true }], falls: [{ s: 366, turn: -0.3, deep: 0.4, half: 3, creek: true }],
};
const ROUGH = { canyon: 0.02, veil: 0.026, steps: 0.05, falls: 0.055 }, SHALE = { steps: [[530, 830], [1030, 1185]], falls: [[600, 940]] }; // SHALE: flat loose chips, where tires slip more

/** What lies on each of these trails at s, y; see LIES in park.js. */
export const rockyLies = stoneAt => Object.fromEntries(ROCKIES.map(({ id }) => [id, (near, s, y) => {
  let h = ROUGH[id] * (noise(s * 0.45, y * 0.6, 101) + 0.4 * noise(s * 1.5, y * 1.5, 102)), face = 0, stony = 0, bed = 0;
  for (const { s: at, high, back, down } of STAIRS[id] || []) {
    const over = down ? at - s : s - at;
    if (over < -2 || over > back + 2) continue;
    const step = ease((over - 0.4 * noise(y * 0.8, at, 103)) / 0.24 + 0.5);
    h += high * step * (1 - ease((over - 1.2) / back));
    face = Math.max(face, 4 * step * (1 - step)); stony = Math.max(stony, ease((over + 0.7) * 2) * (1 - ease((over - 1.8) / 1.2)));
  }
  for (const [from, to, rise] of LEANS[id] || []) h += rise * clamp(y, -3, 3) * between(s, from, to, 10);
  for (const { s: at, turn, deep, half, creek, bar } of CUTS[id] || []) {
    const u = (s - at - y * turn) / Math.hypot(1, turn) / half, v = Math.abs(u);
    if (v > 2.4) continue;
    h -= deep * (1 - ease((v - 0.35) / 0.75)) * (0.92 + 0.12 * noise(s, y, 104));
    if (bar) h += deep * 0.7 * Math.exp(-((Math.abs(u - 1.5) / 0.45) ** 2));
    if (creek) bed = Math.max(bed, 1 - ease((v - 0.8) / 0.4));
  }
  const stone = stoneAt(near, s, y), shale = Math.max(0, ...(SHALE[id] || []).map(([a, b]) => between(s, a, b, 8)));
  return { h: h + stone.top, rock: Math.max(stone.rock, stony * 0.9), id: stone.rock ? stone.id : 0.45, mud: 0, face: stony ? 0 : face, bed, shale };
}]));

export const PLOWED = (p, snow) => (p.trail?.id === 'canyon' ? snow * (1 - ease((p.s - 3) / 12) * (1 - ease((p.d - 4.6) / 1.6))) : snow); // the county plows Valley Road, the snow of Timber Ridge lies in banks beside it
export const LOOSE = 0.55; // grip on chips of rock that lie on rock: our own estimate, between gravel (0.6) and wet rock
const feet = z => Math.round((z + SEA) / 0.3048 / 10) * 10;
export const elevation = z => `${feet(z).toLocaleString('en-US')} FT`;
export const ROCKY_SIGNS = [
  { trail: 'canyon', s: 12, text: ['VALLEY ROAD  RATED 1', 'TO BRIDAL VEIL AND BLACK BEAR PASS'] }, { trail: 'canyon', s: 470, text: ['TELLURIDE VALLEY', '9,000 FEET. THE REAL ONE'] },
  { trail: 'veil', s: 14, text: ['BRIDAL VEIL ROAD  RATED 3', '8 HAIRPINS, 1,280 FEET UP'] }, { trail: 'veil', s: 100, text: ['FALLS TRAIL, RIGHT', 'RATED 6. BOULDERS'] }, { trail: 'veil', s: 296, text: ['HAIRPIN', 'SWING WIDE'] }, { trail: 'veil', s: 1364, text: ['INGRAM CREEK', 'UNDER THE ROAD'] },
  { trail: 'veil', s: 1650, text: ['HAIRPINS', '6 IN THE NEXT MILE'] }, { trail: 'veil', s: 3300, text: ['POWER HOUSE, 1907', 'BLACK BEAR PASS STRAIGHT ON'] },
  { trail: 'steps', s: 22, text: ['BLACK BEAR PASS  RATED 7', 'ONE WAY DOWN, THE REAL ONE TOO'] }, { trail: 'steps', s: 420, text: ['INGRAM FALLS', 'TURN LEFT BEFORE THE EDGE'] }, { trail: 'steps', s: 494, text: ['CREEK, THEN THE STEPS', 'LEDGES OF 12, 15 AND 12 INCHES'] },
  { trail: 'steps', s: 588, text: ['LOOSE AND OFF CAMBER', 'IT LEANS TOWARDS THE DROP'] }, { trail: 'steps', s: 676, text: ['BIG LEDGE', '18 INCHES. HUG THE WALL'] }, { trail: 'steps', s: 828, text: ['HAIRPIN', 'BACK UP IF YOU HAVE TO'] }, { trail: 'steps', s: 1048, text: ['LEDGE', '12 INCHES'] }, { trail: 'steps', s: 1660, text: ['POWER HOUSE', 'EASIER FROM HERE'] },
  { trail: 'falls', s: 14, text: ['FALLS TRAIL  RATED 6', 'LOW RANGE AND LOCKERS'] }, { trail: 'falls', s: 340, text: ['INGRAM CREEK', 'WET ROCK: HALF THE GRIP'] }, { trail: 'falls', s: 590, text: ['BOULDER FIELD', 'STONES TO 13 INCHES'] }, { trail: 'falls', s: 645, text: ['LEDGE', '12 INCHES UP'] },
  { trail: 'falls', s: 797, text: ['LEDGE', '14 INCHES UP, THEN 32%'] }, { trail: 'falls', s: 955, text: ['LEDGE', '16 INCHES UP'] }, { trail: 'falls', s: 1290, text: ['BRIDAL VEIL FALLS', '365 FEET, STRAIGHT AHEAD'] },
];
