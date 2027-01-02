// How the ground of each endless place is drawn: the same for the game and for its helper (helper.js), which makes the tiles.
import { bareOf, lookOf } from './look.js';

/** The Rockies: larger tiles, and seen from further. top, reach, slots, hem, split: see ground.js. */
const VISTA = { top: 7, reach: 3900, slots: 460, hem: level => (level > 4 ? 18 : 0), split: level => [1.5, 1.5, 1.3, 1.1, 1.1, 1.35, 1.1, 1.1][level] };
export const NEXT = 4600; // metres up to which the trails of the Rockies are laid while one drives: further than one sees
/** land: track.endless. */
export const viewOf = land => ({ ...(land.roam && VISTA), height: bareOf(land), look: lookOf(land) });
const PIECE = 24, BESIDE = 20; // points of a trail, and metres on either side of it that it changes
/** Where a trail has changed the ground: [[x0, x1, z0, z1], ...], metres. */
export function boxesOf(t) {
  const out = [];
  for (let k = 0; k < t.n - 1; k += PIECE) { const xs = t.x.subarray(k, k + PIECE + 1), zs = t.z.subarray(k, k + PIECE + 1); out.push([Math.min(...xs) - BESIDE, Math.max(...xs) + BESIDE, Math.min(...zs) - BESIDE, Math.max(...zs) + BESIDE]); }
  return out;
}
