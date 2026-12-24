// The River Crossing: a short loop that fords one river twice, first where it is wide and shallow, then where it is narrow and deep. For trucks with a low range, driven by crawler.js in both ranges.
// Every height is a formula of the place, and the tyres, the water and the picture all read it here. Lengths in this file are metres on the map, x to the right and z down the river; heights are above the plain.
// Where the sizes come from: docs/water.md.
import { road } from './dirt-test.js';
import { clamp } from './util.js';

const METRE = 10.17, HALF = 5.5, LONG = 128, BEND = 23, X0 = 60, Z0 = 75, START = 14; // HALF: of the road's width. LONG, BEND, X0, Z0, START: as in proving.js
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** The surface of the water, below the plain. */
export const LEVEL = -0.5;
const SHORE = 5, CARRIES = 4.5, MIDDLE = Z0 + BEND, REACH = 330; // from the water's edge up to the plain; m3/s; the river runs this far up and down from the middle of the loop

/** Along the river: [z, half its width, depth in its middle]. */
const SHAPE = [[Z0 - 22, 9.5, 0.5], [Z0 - 7, 13, 0.3], [Z0 + 7, 13, 0.3], [Z0 + 22, 9.5, 0.6], [Z0 + 2 * BEND - 7, 10.5, 0.75], [Z0 + 2 * BEND + 6, 10.5, 0.75], [Z0 + 2 * BEND + 16, 11.5, 1.35], [Z0 + 2 * BEND + 30, 11.5, 1.35], [Z0 + 2 * BEND + 55, 9.5, 0.6]];
/** The river at z: its middle, half width, depth in the middle and which way it runs. */
function runAt(z) {
  let k = 1; while (k < SHAPE.length - 1 && z > SHAPE[k][0]) k++;
  const [za, wa, da] = SHAPE[k - 1], [zb, wb, db] = SHAPE[k], t = ease((z - za) / (zb - za)), q = z - MIDDLE, out = ease((Math.abs(q) - 45) / 80), end = 1 - ease((Math.abs(q) - REACH + 60) / 60);
  return { x: X0 + 66 + 3.5 * Math.sin(q / 20) * (1 - out) + 16 * Math.sin(q / 55) * out, wide: (wa + (wb - wa) * t) * end, deep: (da + (db - da) * t) * end, end };
}
/** Height of the ground. */
export function riverBed(x, z) {
  const { x: middle, wide, deep, end } = runAt(z), n = Math.abs(x - middle);
  if (n > wide + SHORE || !end) return 0;
  if (n > wide) return LEVEL * end * (1 - ease((n - wide) / SHORE));
  const stones = 0.022 * Math.sin(x * 4.1 + z * 2.3) * Math.sin(z * 3.7 - x * 1.1);
  return (LEVEL - deep * ease((wide - n) / 6)) * end + stones * ease((wide - n) / 2);
}
/** How deep the water is, 0 on land. */
export const depthAt = (x, z) => (Math.abs(z - MIDDLE) > REACH ? 0 : Math.max(0, LEVEL - riverBed(x, z)));
/** The current: [x, z] in m/s. The same water has to get through everywhere, so it runs fast where the river is shallow. */
export function currentAt(x, z) {
  const { x: middle, wide, deep, end } = runAt(z), u = (x - middle) / Math.max(wide, 0.1);
  if (Math.abs(u) >= 1 || end < 0.5) return [0, 0];
  const v = CARRIES / (1.5 * wide * deep) * 1.3 * (1 - u * u), lean = (runAt(z + 0.5).x - runAt(z - 0.5).x), l = Math.hypot(lean, 1);
  return [v * lean / l, v / l];
}
/** For the picture: points across the river at z, from bank to bank. */
export const acrossAt = z => { const { x, wide } = runAt(z); return [x - wide - 1.5, x + wide + 1.5]; };
export const RIVER = { from: MIDDLE - REACH, to: MIDDLE + REACH };

/** The two fords. at: along their straight. sign: what the board in front says. */
export const FORDS = [
  { id: 'shallow', back: false, sign: ['SHALLOW FORD', '12 INCHES'] },
  { id: 'deep', back: true, sign: ['DEEP FORD', '30 INCHES, WALKING PACE'] },
];
/** A point of a ford's straight on the map, in game units: s from the middle of the river along the way one drives, y to the right of the road's middle. And the heading there. */
export function fordAt({ back }, s, y = 0) {
  const z = Z0 + (back ? 2 * BEND : 0), way = back ? -1 : 1;
  return [(runAt(z).x + way * s) * METRE, (z + way * y) * METRE, back ? Math.PI : 0];
}

const height = (x, z) => riverBed(x / METRE, z / METRE) * METRE;
/** How far a point is from the edge of the road in game units, minus on it. */
export function riverEdge(x, z) {
  const mx = x / METRE - X0, d = Math.hypot(mx - clamp(mx, 0, LONG), z / METRE - Z0 - BEND), e = (Math.abs(d - BEND) - HALF) * METRE;
  return e > 125 ? Infinity : e;
}
/** For soil.js: under water lie stones, the rest is loam. */
export const riverSoil = (x, z) => (height(x, z) < (LEVEL + 0.1) * METRE ? 0 : 0.015);

export const riverCrossing = () => {
  const cell = METRE / 4, none = [];
  return {
    name: 'River Crossing', stars: 2, width: 2 * HALF * METRE, theme: 'dirt', surf: 'dirt', ww: 2540, wh: 1980, practice: true, crawl: true, tags: ['off'],
    desc: 'A short loop through a river, for trucks with a low range. The first ford is 12 inches deep, the second one 30. Water holds the truck back harder the faster it goes, takes weight off the tires as it gets deep, and the current pushes to the side. Downstream of the deep ford a truck floats.',
    ctrl: road([(X0 + START) * METRE, Z0 * METRE], [[(LONG - START) * METRE], [BEND * METRE, 180], [LONG * METRE], [BEND * METRE, 180], [START * METRE]]),
    elev: { f: height, raw: height, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 }, feat: none,
    loose: riverSoil,
    water: { level: LEVEL, depth: depthAt, current: currentAt, river: true, ...RIVER, across: acrossAt },
    survey: { exact: riverEdge, drawn: height, edge: { x0: 0, z0: 0, G: cell, nx: Math.round(2540 / cell), nz: Math.round(1980 / cell) } }, // drawn and driven like a measured track, but its heights are formulas
    course: true,
    venue: { green: none, white: none, kerbs: none, walls: none, stands: none, buildings: none, open: none },
  };
};
