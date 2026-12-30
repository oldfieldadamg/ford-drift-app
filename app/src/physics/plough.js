// What trips a truck in soft ground: a tyre that slides sideways ploughs, and the earth it shoves along pushes back, on its side and low down. On hard ground a sliding tyre never pulls harder than its grip,
// too little to tip a truck; in deep sand it does from a bit over 20 mph on. The same earth is the wave of sand that is seen in front of the tyres. For crawler.js, and for the tyres of high range on dirt (shoved() in dirt.js).
// Formulas, sources and what is our own choice: docs/soft-ground.md. Lengths in metres, forces in N, unless a name says units.
import { clamp } from './util.js';

const UNIT = 10.17, G = 9.81;
const STEEPEST = 0.8, PLANES = 32; // radians: the planes along which the earth may break
const FACE = 2 / 3, SQUARE = 8 / 15; // a round tyre is only so deep in the middle: the part of its side that is in the ground has two thirds of the box around it, and depth x depth is 8/15 of the deepest on average
const MOVES = 0.5; // m/s sideways: slower than this nothing piles up
const SLIPS = [0.3, 0.9]; // metres: how far the earth goes along with a tyre before it has slipped around its ends, with no force on it and what is added at the most
const HOP = 0.2; // seconds: the earth of the wave is as fast as the tyre and slides on by itself when the tyre hops: slowed by its friction (tan 28 degrees x g) it is 10 cm behind after this long. Then it lies still
const TIPS = 0.5; // of the truck's weight, on one tyre: two of them and the grip tip it over
const STANDS = 0.6; // rise over run of the front of the wave: 31 degrees, as all heaps

/** How wide the ground meets a wheel of this radius that stands so deep in it. */
const wide = (r, deep) => 2 * Math.sqrt(Math.max(0, 2 * r * deep - deep * deep));

/**
 * The push of the earth on the side of a tyre: { still: N as soon as it moves, fast: N for each (m/s)^2, deep }, or null.
 * deep: how far the tyre stands under the ground beside it. heap: how high the wave stands on that. v: m/s sideways. falls: how steeply the ground falls away in front of it, rise over run, less than 0 uphill.
 * A wedge of earth is shoved up along a plane that rises at some angle. It resists with its weight, the friction on the plane, what holds it together, and because it has to be got moving (the formula for blades of Reece and McKyes).
 * It breaks along the plane that takes the least force: on level ground and slowly that is Rankine's passive pressure, at speed a flatter one, and down a dune, where the wedge wants to go anyway, one with hardly any force.
 */
export function wallOf(soil, r, deep, heap = 0, v = 0, falls = 0) {
  if (!(deep > 0.005)) return null;
  const all = deep + heap, w = wide(r, deep), phi = soil.phi / 57.3, down = Math.atan(falls), weight = SQUARE * soil.dense * G * all * all / 2, sticks = FACE * 1000 * soil.holds * deep * Math.cos(phi), moves = FACE * soil.dense * deep;
  let least = Infinity, still = 0, fast = 0;
  for (let k = 1; k <= PLANES; k++) {
    const a = k * STEEPEST / PLANES, t = Math.tan(a), up = Math.tan(a + phi);
    const holds = Math.max(0, weight * (Math.cos(down) * up - Math.sin(down)) / t + sticks / Math.sin(a) / Math.cos(a + phi)), throws = moves * (1 + t * up), total = holds + throws * v * v;
    if (total < least) { least = total; still = holds; fast = throws; }
  }
  return { deep, still: w * still, fast: w * fast };
}

/** The wave of one tyre: { cells: of wave() in earth-map.js, amount: m3, high: m, way }. own: what soil.js keeps for the wheel. It lies on the map only between two steps: lift() takes it off, before the tyre presses, lay() puts it where the tyre is now. */
export function lift(map, own) { if (own.wave?.cells.length) map.lift(own.wave.cells); }

/** w: the wheel, as in soilStep(). across: m/s it slides, to its left on the map. Returns how the tyre's own earth is to be shared out: { side, share }, or undefined. */
export function sideways(own, w, across, v, dt = 0) {
  const way = Math.sign(across), wave = own.wave ||= { cells: [], amount: 0, way: 0, high: 0 };
  wave.air = w.touches ? 0 : (wave.air || 0) + dt;
  if (!w.touches && wave.amount && wave.air < HOP && way === wave.way && Math.abs(across) >= MOVES) return { way, share: 1, amount: 0 };
  if (!w.touches || Math.abs(across) < MOVES || way !== wave.way && wave.amount) { wave.left = true; if (!w.touches || Math.abs(across) < MOVES) return undefined; }
  wave.next = way;
  return { way, share: Math.min(1, Math.abs(across) / v), amount: 0 };
}

/** Puts the wave where the tyre is now. More earth came on (got.amount), some slips around its ends and stays behind as a ridge. */
export function lay(map, own, w, got, soil, number, tyre, v, dt, random) {
  const { wave } = own;
  if (!wave) return;
  if (wave.left) { map.lay(wave.cells, number); Object.assign(wave, { cells: [], amount: 0, high: 0, left: false }); } // it stays where it was
  if (!got) return;
  wave.way = wave.next;
  wave.amount += got.amount / UNIT ** 3;
  const slips = wave.amount * Math.min(1, v * dt / (SLIPS[0] + SLIPS[1] * clamp((w.push || 0) / TIPS, 0, 1))), sx = -w.cy * wave.way, sy = w.cx * wave.way, half = 0.5 * wide(tyre.r, Math.max(own.deep, 0.03)) + 0.05;
  wave.amount -= slips;
  if (slips > 1e-6) for (const end of [-1, 1]) {
    const far = end * (half + 0.05 + 0.2 * random()), back = -tyre.b * random();
    map.drop(w.x + (w.cx * far + sx * back) * UNIT, w.y + (w.cy * far + sy * back) * UNIT, slips / 2 * UNIT ** 3, number);
  }
  wave.high = Math.sqrt(2 * STANDS * wave.amount / (2 * half));
  wave.cells = wave.high > 0.004 ? map.wave(w.x + sx * tyre.b / 2 * UNIT, w.y + sy * tyre.b / 2 * UNIT, sx, sy, half * UNIT, wave.high * UNIT, STANDS, wave.amount * UNIT ** 3, number) : [];
}
