// The look of the River Crossing's ground: a stony bed, mud at the water's edge, stakes along the fords, boards, reeds and stones. Its heights: physics/river.js. The water itself: render/water.js.
import { loose } from './capture.js';
import { FORDS, LEVEL, RIVER, acrossAt, depthAt, fordAt, riverBed } from '../../physics/river.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp } from '../../physics/util.js';
import { board } from './proving-ground.js';

const METRE = 10.17, STAKES = 6.6;
const STONES = [0.5, 0.46, 0.38], DARK = [0.27, 0.24, 0.19], MUD = [0.36, 0.28, 0.19], GRASS = [0.36, 0.42, 0.2], ROCK = [0.46, 0.44, 0.41];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k);

/** For measured.js: { colour, m } of the ground. */
export function shoreLook(E, x, z, onRoad, away) {
  const mx = x / METRE, mz = z / METRE, over = riverBed(mx, mz) - LEVEL, id = Math.sin(mx * 12.9 + mz * 78.2) * 43758.5453, spot = id - Math.floor(id);
  const rut = onRoad ? 1.04 - 0.16 * Math.exp(-(((away(x, z) - 9.5) / 5) ** 2)) : 1, earth = onRoad ? E.asphalt.map(v => v * rut) : E.ground;
  if (over >= -LEVEL - 0.01) return { colour: earth, m: 11 };
  const damp = clamp(1 - over / 0.35, 0, 1), green = onRoad ? 0 : clamp((over - 0.12) / 0.15, 0, 1) * clamp((0.5 - over) / 0.12, 0, 1) * 0.7;
  if (over > 0) return { colour: mix(mix(earth, MUD, damp), GRASS, green), m: 11 };
  return { colour: mix(mix(DARK, STONES, 0.25 + 0.6 * spot), MUD, clamp(1 + over / 0.08, 0, 1)), m: 11 };
}

export function buildRiver(X) {
  const { T, main, rec, rnd } = X, boards = [];
  const { farFromTrack } = X;
  X.farFromTrack = (x, z, m) => farFromTrack(x, z, m) && !riverBed(x / METRE, z / METRE); // no tree of nature.js stands in the river
  rec.off++;
  for (const o of FORDS) for (let s = -17; s <= 17; s += 4.25) for (const side of [-1, 1]) {
    const [x, z] = fordAt(o, s, side * STAKES), h = elevAt(T, x, z);
    loose(X, 'stake', 0, () => { X.flat.box(x, h + 5, z, 0.9, 14, 0.9, [0.93, 0.93, 0.9], 0); X.flat.box(x, h + 11, z, 1.1, 2.6, 1.1, [1, 0.42, 0.05], 0); });
  }
  for (let k = 0; k < 420; k++) { // reeds and stones on the banks, away from the road
    const z = RIVER.from + 60 + rnd() * (RIVER.to - RIVER.from - 120), [a, b] = acrossAt(z), left = rnd() < 0.5, out = rnd() * 3.4 - 0.8, x = left ? a + 1.5 - out : b - 1.5 + out, px = x * METRE, pz = z * METRE;
    if (X.onRoad(px, pz, 22)) continue;
    const h = elevAt(T, px, pz);
    if (rnd() < 0.72) for (let q = 0; q < 5; q++) X.flat.cone(px + (rnd() - 0.5) * 9, h - 1, pz + (rnd() - 0.5) * 9, 0.7 + rnd() * 0.7, 7 + rnd() * 9, 3, times(GRASS, 0.75 + rnd() * 0.6), 0);
    else { const r = 2.5 + rnd() * 5; X.flat.blob(px, h + r * 0.15, pz, r * 1.2, r * 0.7, r, 6, times(ROCK, 0.75 + rnd() * 0.45), 9, rnd); }
  }
  for (let k = 0; k < 60; k++) { // some stand in the water
    const z = RIVER.from + 80 + rnd() * (RIVER.to - RIVER.from - 160), [a, b] = acrossAt(z), x = a + 3 + rnd() * (b - a - 6), r = 3 + rnd() * 5, px = x * METRE, pz = z * METRE;
    if (X.onRoad(px, pz, 45) || depthAt(x, z) > 0.8) continue;
    X.flat.blob(px, LEVEL * METRE - r * 0.2, pz, r * 1.3, r * 0.8, r, 7, times(ROCK, 0.6 + rnd() * 0.4), 9, rnd);
  }
  rec.off--;
  for (const o of FORDS) boards.push(board(X, ...fordAt(o, -24, 8.4), o.sign));
  X.boards = boards;
}
