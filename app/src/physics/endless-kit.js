// Numbers that look like chance but are always the same at the same place, for the endless ground. As noise() and chance() in rock-trail.js, but with whole numbers: quicker, and as good 40 km from the corner of the map.
import { clamp } from './util.js';

export const METRE = 10.17, CELL = 59; // CELL: metres, squares of the map whose trees and rocks are worked out together
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const between = (s, a, b, over = 3) => ease((s - a) / over) * ease((b - s) / over);
export const mix = (a, b, k) => a + (b - a) * k;

/** Metres across the board of a sign with these lines. */
export const wideOf = lines => Math.max(...lines.map((t, i) => t.length * (i ? 0.115 : 0.152))) + 0.24;

/** seed: a whole number. Returns { luck(i, j, k): 0 to 1, bumps(x, z, k): smooth, -1 to 1, one bump about every 2 units; k: another picture }. */
export function createChance(seed) {
  const from = Math.imul(seed | 0, 1540483477) ^ 668265263;
  const luck = (i, j = 0, k = 0) => {
    let h = Math.imul(i, 374761393) ^ Math.imul(j, 1103515245) ^ Math.imul(k, 1274126177) ^ from;
    h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  const bumps = (x, z, k) => {
    const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10); // no edge in the slope and none in its bend: a truck would feel it
    const p = luck(i, j, k), q = luck(i, j + 1, k);
    return ((p + (luck(i + 1, j, k) - p) * u) * (1 - v) + (q + (luck(i + 1, j + 1, k) - q) * u) * v) * 2 - 1;
  };
  return { luck, bumps };
}
