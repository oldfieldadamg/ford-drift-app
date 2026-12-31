// Sandstone in layers, for the off-road park and the endless runs.
import { clamp } from '../../physics/util.js';

const METRE = 10.17, RED = [0.63, 0.41, 0.3], PALE = [0.79, 0.61, 0.48], DARK = [0.42, 0.28, 0.22];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), wave = (h, long, at = 0) => 0.5 + 0.5 * Math.sin(h / long * 2 * Math.PI + at);

/** Its colour at a point. high: its height in game units. flat: 1 on the level, 0 on a wall. */
export function sandstone(x, z, high, flat) {
  const h = high / METRE + 0.25 * Math.sin(x / 90) + 0.2 * Math.sin(z / 70); // the layers are not quite level
  const colour = mix(RED, PALE, 0.55 * wave(h, 1.9) * wave(h, 0.53, 1) + 0.25 * wave(h, 5.3, 2));
  return mix(colour, DARK, clamp((0.86 - flat) * 2.4, 0, 0.7) * wave(h, 0.8, 0.5)); // walls: dark layers
}
