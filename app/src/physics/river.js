// The River Crossing of the off-road park (park.js): a short loop that fords one river twice, first where it is wide and shallow, then where it is narrow and deep. It lies in the flat wood between the dunes and Timber Ridge.
// Every height is a formula of the place, and the tyres, the water and the picture all read it here. Lengths in this file are metres on the park's map, x to the right and z down the river; heights are above the plain.
// Where the sizes come from: docs/water.md.
import { clamp } from './util.js';

const METRE = 10.17, LONG = 128, BEND = 23, X0 = 716, Z0 = 1177, START = 14; // two straights of LONG joined by half circles; X0, Z0: where the first one begins. A run begins START along it
/** Half the road's width, and how high the plain lies there in the park. */
export const HALF = 4.8, PLAIN = 9;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** The surface of the water, below the plain. */
export const LEVEL = -0.5;
const SHORE = 5, CARRIES = 4.5, MIDDLE = Z0 + BEND, UP = 270, DOWN = 145, OUT = 18; // from the water's edge up to the plain; m3/s; the river rises from a spring so far up from the middle of the loop, and sinks away so far down; over OUT the level ground around it goes over into the park's

/** Along the river: [z, half its width, depth in its middle]. */
const SHAPE = [[Z0 - 22, 9.5, 0.5], [Z0 - 7, 13, 0.3], [Z0 + 7, 13, 0.3], [Z0 + 22, 9.5, 0.6], [Z0 + 2 * BEND - 7, 10.5, 0.75], [Z0 + 2 * BEND + 6, 10.5, 0.75], [Z0 + 2 * BEND + 16, 11.5, 1.35], [Z0 + 2 * BEND + 30, 11.5, 1.35], [Z0 + 2 * BEND + 55, 9.5, 0.6]];
/** The river at z: its middle, half width, depth in the middle and which way it runs. */
function runAt(z) {
  let k = 1; while (k < SHAPE.length - 1 && z > SHAPE[k][0]) k++;
  const [za, wa, da] = SHAPE[k - 1], [zb, wb, db] = SHAPE[k], t = ease((z - za) / (zb - za)), q = z - MIDDLE, out = ease((Math.abs(q) - 45) / 80), end = 1 - ease((Math.abs(q) - (q < 0 ? UP : DOWN) + 60) / 60);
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
export const depthAt = (x, z) => (z < RIVER.from || z > RIVER.to ? 0 : Math.max(0, LEVEL - riverBed(x, z)));
/** The current: [x, z] in m/s. The same water has to get through everywhere, so it runs fast where the river is shallow. */
export function currentAt(x, z) {
  const { x: middle, wide, deep, end } = runAt(z), u = (x - middle) / Math.max(wide, 0.1);
  if (Math.abs(u) >= 1 || end < 0.5) return [0, 0];
  const v = CARRIES / (1.5 * wide * deep) * 1.3 * (1 - u * u), lean = (runAt(z + 0.5).x - runAt(z - 0.5).x), l = Math.hypot(lean, 1);
  return [v * lean / l, v / l];
}
/** For the picture: points across the river at z, from bank to bank. */
export const acrossAt = z => { const { x, wide } = runAt(z); return [x - wide - 1.5, x + wide + 1.5]; };
export const RIVER = { from: MIDDLE - UP, to: MIDDLE + DOWN };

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

/** The road's middle: a point on the map in metres, s from where a run begins. */
function loopAt(s) {
  const half = Math.PI * BEND, all = 2 * (LONG + half), q = (s + START) % all, turn = a => [Math.sin(a) * BEND, -Math.cos(a) * BEND];
  if (q < LONG) return [X0 + q, Z0];
  if (q < LONG + half) { const [x, z] = turn((q - LONG) / BEND); return [X0 + LONG + x, MIDDLE + z]; }
  if (q < 2 * LONG + half) return [X0 + LONG - (q - LONG - half), Z0 + 2 * BEND];
  const [x, z] = turn(Math.PI + (q - 2 * LONG - half) / BEND); return [X0 + x, MIDDLE + z];
}
const ROUND = 2 * (LONG + Math.PI * BEND);
/** For park.js: the road as in its file, [x, z, ...] in centimetres, a point every 2 m. */
export const loopPath = () => Array.from({ length: Math.round(ROUND / 2) }, (_, k, n = Math.round(ROUND / 2)) => loopAt(ROUND * k / n)).flat().map(v => v * 100);
/** Where the middle of a ford lies along the road. */
export const fordOn = ({ back }) => (back ? 2 * LONG + Math.PI * BEND - 66 : 66) - START;

/** Quickly: may the river or its road shape the ground here? */
export const nearRiver = (x, z) => x > X0 - BEND - 30 && x < X0 + LONG + BEND + 30 && z > RIVER.from - 5 && z < RIVER.to + 5;
/** 0 to 1: how much of the ground at a point is the river's and its road's, and not the park's. */
export function riverShare(x, z) {
  if (!nearRiver(x, z)) return 0;
  const { x: middle, wide, end } = runAt(z), mx = x - X0, road = Math.abs(Math.hypot(mx - clamp(mx, 0, LONG), z - MIDDLE) - BEND) - HALF - 1.5;
  return Math.max(1 - ease(road / OUT), (1 - ease((Math.abs(x - middle) - wide - SHORE) / OUT)) * ease(end * 1.6));
}
/** In the river or on its banks. */
export const inRiver = (x, z) => { if (!nearRiver(x, z)) return false; const { x: middle, wide, end } = runAt(z); return end > 0 && Math.abs(x - middle) < wide + SHORE; };
