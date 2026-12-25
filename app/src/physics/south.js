// The south of the off-road park: the road down to it, Silver Sands (sand dunes with climbs, whoops and jumps) and Hell's Gate (a narrow sandstone fin and two steep gullies). park.js joins it to the rest.
// The shapes of the dunes and of the rock are real ones, measured from the air, and lie in the file of the park (tools/park/south.py). Here is what was put on them. Metres; where sizes come from: docs/offroad-park.md.
import { noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const SOUTH = [
  { id: 'south', name: 'South Road', rated: 1, half: 4, colour: '#e8e4d8', squares: [8, 4, 0.6], starts: [], hint: "To Silver Sands and Hell's Gate" },
  { id: 'dunes', name: 'Silver Sands', rated: 4, half: 6, colour: '#ffd23d', closed: true, squares: [8, 4, 0.4], starts: [[14, 'Dune Whoops'], [600, 'Dune Climbs']], hint: 'Air down to 12 PSI (I, RB or PSI), high range, carry speed' },
  { id: 'jumps', name: 'Jump Line', rated: 3, half: 6, colour: '#ff9d2e', squares: [8, 4, 0.4], hint: 'Air down, hold a steady gas over the lip' },
  { id: 'gate', name: "Hell's Gate", rated: 7, half: 4, colour: '#c65bff', closed: true, squares: [4, 2, 0.3], starts: [[14, 'The Narrow Fin'], [316, "Hell's Gate"]], hint: 'Low range (L or LOW), locked rear (K or LOCK)' },
];
/** Whoops on Silver Sands: from s to s, apart, high. The first two are measured on desert race courses in California, the third is our own. */
export const WHOOPS = [{ from: 60, to: 157, apart: 4.4, high: 0.22 }, { from: 205, to: 304, apart: 5.5, high: 0.36 }, { from: 352, to: 460, apart: 9, high: 0.6 }];
/** Tabletops on the Jump Line: at: where the ramp starts, up, top, down: how long its parts are, high. */
export const JUMPS = [{ at: 90, up: 4, top: 5, down: 5, high: 0.76 }, { at: 195, up: 5.5, top: 9, down: 7, high: 1.22 }, { at: 315, up: 7, top: 13, down: 10, high: 1.68 }, { at: 450, up: 8.5, top: 16, down: 13, high: 2.13 }];

const SOFT = 0.5; // m: edges of the ramps are round over this length
const ramp = t => (t <= -SOFT ? 0 : t < SOFT ? (t + SOFT) ** 2 / 4 / SOFT : t); // like max(0, t), without a kink
/** What lies on each of these trails at s, y; see LIES in park.js. */
export const SOUTH_LIES = {
  south: (_, s, y) => ({ h: 0.03 * noise(s * 0.4, y * 0.5, 61), rock: 0, id: 0, mud: 0 }),
  dunes(_, s) {
    let h = 0;
    for (const { from, to, apart, high } of WHOOPS) if (s > from && s < to) h += high / 2 * (1 - Math.cos(2 * Math.PI * (s - from) / apart)) * ease((s - from) / apart / 2) * ease((to - s) / apart / 2);
    return { h, rock: 0, id: 0, mud: 0 };
  },
  jumps(_, s) {
    let h = 0;
    for (const { at, up, top, down, high } of JUMPS) if (s > at - 1 && s < at + up + top + down + 1) h += high * ((ramp(s - at) - ramp(s - at - up)) / up - (ramp(s - at - up - top) - ramp(s - at - up - top - down)) / down);
    return { h, rock: 0, id: 0, mud: 0 };
  },
  gate: (_, s, y) => ({ h: 0.04 * noise(s * 0.55, y * 0.55, 62) + 0.018 * noise(s * 1.5, y * 1.5, 63), rock: 0, id: 0, mud: 0 }),
};
const feet = m => Math.round(m / 0.3048), inches = m => Math.round(m / 0.0254);
export const SOUTH_SIGNS = [
  { trail: 'south', s: 186, text: ['SILVER SANDS, RIGHT', "HELL'S GATE, LEFT"] },
  { trail: 'dunes', s: 24, text: ['SILVER SANDS', 'AIR DOWN TO 12 PSI NOW'] },
  ...WHOOPS.map(({ from, apart, high }, i) => ({ trail: 'dunes', s: from - 8, text: [`WHOOPS ${i + 1}`, `${inches(high)} INCHES, ${feet(apart)} FEET APART`] })),
  { trail: 'dunes', s: 612, text: ['FIRST CLIMB', '44 FEET UP, 26%'] }, { trail: 'dunes', s: 938, text: ['SECOND CLIMB', '45 FEET UP, 44%'] }, { trail: 'dunes', s: 1006, text: ['DROP BEHIND THE CREST', '20 FEET DOWN, 50%'] }, { trail: 'dunes', s: 1458, text: ['THE BIG DROP', '60 FEET DOWN, 50%. STRAIGHT!'] },
  ...JUMPS.map(({ at, up, top, high }, i) => ({ trail: 'jumps', s: at - 22, text: [`JUMP ${i + 1}`, `${(high / 0.3048).toFixed(1).replace('.0', '')} FEET HIGH, ${feet(top)} LONG`] })),
  { trail: 'gate', s: 40, text: ['THE NARROW FIN', '49 FEET UP, 13 FEET WIDE'] }, { trail: 'gate', s: 378, text: ['INTO THE GATE', '53 FEET DOWN, 55%'] }, { trail: 'gate', s: 508, text: ["HELL'S GATE", '57 FEET UP, 40%. ONE WHEEL ON EACH WALL'] },
];
