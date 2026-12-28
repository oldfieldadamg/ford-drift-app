// The look of the Sandstone Trail: rock in layers, painted dashes that show the way, boards, bushes and stones. Its heights: physics/rock-trail.js.
import { PARTS, earthAt, longest, onTrail, placeAt, trailLook } from '../../physics/rock-trail.js';
import { elevAt } from '../../physics/terrain.js';
import { clamp } from '../../physics/util.js';
import { board } from './proving-ground.js';

const METRE = 10.17;
const RED = [0.63, 0.41, 0.3], PALE = [0.79, 0.61, 0.48], DARK = [0.42, 0.28, 0.22], SAND = [0.74, 0.57, 0.43], GREEN = [0.33, 0.38, 0.22], WOOD = [0.36, 0.27, 0.19], EARTH = [0.56, 0.36, 0.25];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), wave = (h, long, at = 0) => 0.5 + 0.5 * Math.sin(h / long * 2 * Math.PI + at);

/** Sandstone in layers, for the park too. */
export function sandstone(x, z, high, flat) {
  const h = high / METRE + 0.25 * Math.sin(x / 90) + 0.2 * Math.sin(z / 70); // the layers are not quite level
  const colour = mix(RED, PALE, 0.55 * wave(h, 1.9) * wave(h, 0.53, 1) + 0.25 * wave(h, 5.3, 2));
  return mix(colour, DARK, clamp((0.86 - flat) * 2.4, 0, 0.7) * wave(h, 0.8, 0.5)); // walls: dark layers
}

/** For measured.js: { colour, m } of the ground. high: its height in game units. flat: 1 on the level, 0 on a wall. */
export function stoneLook(E, x, z, high, flat) {
  const { s, d, rock, id } = trailLook(x, z);
  let colour = sandstone(x, z, high, flat);
  colour = mix(colour, mix(DARK, PALE, 0.2 + 0.5 * id), rock * 0.7);
  if (d > 9) colour = mix(colour, d > 60 ? E.ground : SAND, clamp((flat - 0.93) * 14, 0, 1) * clamp((d - 9) / 12, 0, 1)); // sand lies where it is level
  else if (s > 0) colour = colour.map(v => v * (1 - 0.2 * Math.exp(-(((d - 0.88) / 0.3) ** 2)) * (1 - rock * 0.5))); // rubber, where the wheels go
  const earth = earthAt(s) * clamp((6.5 - d) / 2, 0, 1) * (1 - rock);
  return { colour: mix(colour, EARTH, earth * 0.85), m: 11 };
}

export function buildRockTrail(X) {
  const { T, main, rec, rnd } = X, boards = [], up = 0.42, ground = (x, z) => elevAt(T, x, z) + up;
  rec.off++;
  for (let s = 14; s < longest() - 4; s += 4) { // painted dashes, as on the real slickrock trails
    const wide = 0.07, long = 0.9, n = 4;
    for (let k = 0; k < n; k++) {
      const p = [[k, -1], [k + 1, -1], [k + 1, 1], [k, 1]].map(([i, e]) => { const [x, z] = placeAt(s + long * i / n, e * wide); return [x, ground(x, z), z]; });
      X.flat.quad(...p, [0.93, 0.92, 0.88], 8, [0, 1, 0]);
    }
  }
  const spot = () => { const x = -300 + rnd() * (T.ww + 600), z = -300 + rnd() * (T.wh + 600); return [x, z, onTrail(x, z).d]; };
  if (!X.dressed) for (let k = 0, placed = 0; placed < 210 && k < 2500; k++) { // sage and juniper
    const [x, z, d] = spot(), tall = rnd() < 0.3, r = tall ? 9 + rnd() * 9 : 3 + rnd() * 4, g = 0.8 + rnd() * 0.4;
    if (d < 9 || d < 24 && rnd() < 0.55) continue;
    placed++;
    const colour = GREEN.map(v => v * g * (tall ? 0.8 : 1.25)), h = elevAt(T, x, z);
    if (tall) { X.flat.cyl(x, h - 2, z, 1.4, r * 0.7, 5, WOOD, 0); X.flat.blob(x, h + r * 1.05, z, r * 0.8, r * 0.85, r * 0.8, 7, colour, 0, rnd); } else X.flat.blob(x, h + r * 0.35, z, r, r * 0.55, r, 6, colour, 0, rnd);
  }
  if (!X.dressed) for (let k = 0, placed = 0; placed < 120 && k < 1500; k++) {
    const [x, z, d] = spot(), r = 4 + rnd() * rnd() * 26;
    if (d < 12 || d < 20 && r > 12) continue;
    placed++;
    X.flat.blob(x, elevAt(T, x, z) + r * 0.25, z, r * 1.2, r * 0.75, r, 7, mix(RED, rnd() < 0.5 ? DARK : PALE, rnd() * 0.5), 9, rnd);
  }
  for (const p of PARTS) {
    const s = p.from - 5, side = 4.6, [x, z, way] = placeAt(s, side);
    boards.push(board(X, x, z, way, p.sign, 0.55));
  }
  const [x, z, way] = placeAt(16, -4.6);
  boards.push(board(X, x, z, way, ['SANDSTONE TRAIL', 'LOW RANGE. FOLLOW THE WHITE DASHES'], 0.7));
  X.boards = boards;
  rec.off--;
}
