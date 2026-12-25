// What trips a truck in soft ground: a tyre that slides sideways ploughs, and the earth it shoves along pushes back, on its side and low down. On hard ground a sliding tyre never pulls harder than its grip,
// too little to tip a truck; in deep sand it does from about 25 mph on. The same earth is the wave of sand that is seen in front of the tyres. Only for crawler.js.
// Formulas, sources and what is our own choice: docs/soft-ground.md. Lengths in metres, forces in N, unless a name says units.
import { clamp } from './util.js';

const UNIT = 10.17, G = 9.81;
const FAST = 2; // McKyes' factor for the earth that has to be got moving, for a smooth upright wall
const MOVES = 0.5; // m/s sideways: slower than this nothing piles up
const SLIPS = [0.3, 0.9]; // metres: how far the earth goes along with a tyre before it has slipped around its ends, with no force on it and what is added at the most
const TIPS = 0.5; // of the truck's weight, on one tyre: two of them and the grip tip it over
const STANDS = 0.6; // rise over run of the front of the wave: 31 degrees, as all heaps

/** How wide the ground meets a wheel of this radius that stands so deep in it. */
const wide = (r, deep) => 2 * Math.sqrt(Math.max(0, 2 * r * deep - deep * deep));

/**
 * The push of the earth on the side of a tyre: { still: N as soon as it moves, fast: N for each (m/s)^2, deep }, or null.
 * deep: how far the tyre stands under the ground beside it. heap: how high the wave stands on that. Earth stands against a wall with its own weight and what holds it together (Rankine's passive pressure),
 * and what is not on its way yet has to be got moving (the speed term of Reece's and McKyes' formula for blades). The wave is on its way already.
 */
export function wallOf(soil, r, deep, heap = 0) {
  if (!(deep > 0.005)) return null;
  const k = Math.tan(Math.PI / 4 + soil.phi / 114.6), all = deep + heap;
  return { deep, still: wide(r, deep) * (soil.dense * G * k * k * all * all / 2 + 2000 * soil.holds * deep * k), fast: FAST * soil.dense * wide(r, deep) * deep };
}

/** The wave of one tyre: { cells: of wave() in earth-map.js, amount: m3, high: m, way }. own: what soil.js keeps for the wheel. It lies on the map only between two steps: lift() takes it off, before the tyre presses, lay() puts it where the tyre is now. */
export function lift(map, own) { if (own.wave?.cells.length) map.lift(own.wave.cells); }

/** w: the wheel, as in soilStep(). across: m/s it slides, to its left on the map. Returns how the tyre's own earth is to be shared out: { side, share }, or undefined. */
export function sideways(own, w, across, v) {
  const way = Math.sign(across), wave = own.wave ||= { cells: [], amount: 0, way: 0, high: 0 };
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
