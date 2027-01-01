// The look of the park's River Crossing: a stony bed, mud at the water's edge, stakes along the fords, reeds and stones. Its heights: physics/river.js. The water itself: render/water.js.
import { loose } from './capture.js';
import { FORDS, HALF, LEVEL, PLAIN, RIVER, acrossAt, depthAt, fordAt, riverBed } from '../../physics/river.js';
import { clamp } from '../../physics/util.js';

const METRE = 10.17, STAKES = 6.6;
const STONES = [0.5, 0.46, 0.38], DARK = [0.27, 0.24, 0.19], MUD = [0.36, 0.28, 0.19], GRASS = [0.36, 0.42, 0.2], ROCK = [0.46, 0.44, 0.41];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k);

/** The colour of the bed and the banks at a point, metres. colour: what the ground beside the river has. onRoad: is it on the trail? */
export function shoreLook(colour, x, z, onRoad) {
  const over = riverBed(x, z) - LEVEL, id = Math.sin(x * 12.9 + z * 78.2) * 43758.5453, spot = id - Math.floor(id);
  if (over >= -LEVEL - 0.01) return colour;
  const damp = clamp(1 - over / 0.35, 0, 1), green = onRoad ? 0 : clamp((over - 0.12) / 0.15, 0, 1) * clamp((0.5 - over) / 0.12, 0, 1) * 0.7;
  if (over > 0) return mix(mix(colour, MUD, damp), GRASS, green);
  return mix(mix(DARK, STONES, 0.25 + 0.6 * spot), MUD, clamp(1 + over / 0.08, 0, 1));
}

/** ground(x, z): height of the ground at a point, all in game units. far(x, z): how far a point is from the edge of the nearest trail, metres. */
export function buildRiver(X, ground, far) {
  const { flat, rnd } = X, unit = p => p.map(v => v * METRE);
  for (const o of FORDS) for (let s = -17; s <= 17; s += 4.25) for (const side of [-1, 1]) {
    const [x, z] = unit(fordAt(o, s, side * STAKES)), h = ground(x, z);
    loose(X, 'stake', 0, () => { flat.box(x, h + 5, z, 0.9, 14, 0.9, [0.93, 0.93, 0.9], 0); flat.box(x, h + 11, z, 1.1, 2.6, 1.1, [1, 0.42, 0.05], 0); });
  }
  for (let k = 0; k < 420; k++) { // reeds and stones on the banks, away from the road
    const z = RIVER.from + 50 + rnd() * (RIVER.to - RIVER.from - 80), [a, b] = acrossAt(z), left = rnd() < 0.5, out = rnd() * 3.4 - 0.8, x = left ? a + 1.5 - out : b - 1.5 + out, [px, pz] = unit([x, z]);
    if (far(x, z) < 2.4) continue;
    const h = ground(px, pz);
    if (rnd() < 0.72) for (let q = 0; q < 5; q++) flat.cone(px + (rnd() - 0.5) * 9, h - 1, pz + (rnd() - 0.5) * 9, 0.7 + rnd() * 0.7, 7 + rnd() * 9, 3, times(GRASS, 0.75 + rnd() * 0.6), 0);
    else { const r = 2.5 + rnd() * 5; flat.blob(px, h + r * 0.15, pz, r * 1.2, r * 0.7, r, 6, times(ROCK, 0.75 + rnd() * 0.45), 9, rnd); }
  }
  for (let k = 0; k < 60; k++) { // some stand in the water
    const z = RIVER.from + 60 + rnd() * (RIVER.to - RIVER.from - 110), [a, b] = acrossAt(z), x = a + 3 + rnd() * (b - a - 6), r = 3 + rnd() * 5, [px, pz] = unit([x, z]);
    if (far(x, z) < 4.5 || depthAt(x, z) > 0.8) continue;
    flat.blob(px, (PLAIN + LEVEL) * METRE - r * 0.2, pz, r * 1.3, r * 0.8, r, 7, times(ROCK, 0.6 + rnd() * 0.4), 9, rnd);
  }
}
