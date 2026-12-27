// The three mud tests of the Surface Lab: Shallow Mud, the Medium Bog (which is the Mud Bog from before) and the Deep Bog. What the mud looks like from above, how deep it is, and what it lies on. Joined to the lab in surface-lab.js.
// Metres. on: from the western end of a strip. aside: from its middle, to the south. The Deep Bog is like a basin for a water test: a ramp down at both ends, deepest in the middle, shallow along its sides. Sizes, sources and own choices: docs/mud.md.
import { noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const TRACK = 0.92; // from the middle of a rutted path to each of its ruts: between the Bronco (0.85) and the Raptor R (1)
const PIT = 1.5, LEVEL = 0.3, RAMP = 18; // depth where there is no bottom to reach, how far the mud lies below the ground around it, and how long the ways down are
/** What a tyre finds under the mud, for pulls() in mud.js: grip with a clean and with a full tread, and strength of the clay in kPa. */
const GRAVEL = { open: 0.5, full: 0.35 }, FIRM = { open: 0.39, full: 0.24, holds: 25 }, SOFT = { open: 0.39, full: 0.24, holds: 12 };
/** Rutted paths of the Deep Bog. at: how far from its middle. rut: depth of the mud in the ruts, ridge: on the ground between them, both where it is deepest. up: how high that ground stands out, down: how low the ruts lie. */
export const PATHS = [
  { at: -8.5, rut: 0.42, ridge: 0.22, up: 0.03, down: 0.09, base: FIRM },
  { at: 8, rut: 0.6, ridge: 0.34, up: 0.03, down: 0.1, base: SOFT },
  { at: 0, rut: 0.95, ridge: 0.02, up: 0.16, down: 0.2, base: SOFT }, // the one to stay out of: the ridge is higher than the trucks' bottoms, and beside it there is no ground
];
/** Mud of the Deep Bog here: { up: its surface against the ground around the bog, deep, soil, base }. edge: from the nearest edge of the strip, long: of the strip. */
export function deepBog(on, aside, edge, long) {
  const end = Math.min(on, long - on), way = clamp((end - 1) / RAMP, 0, 1), middle = Math.abs(aside), pit = 1 - ease((middle - 4) / 2);
  let up = -LEVEL * ease(end / 6) * ease(edge / 1.6) + 0.02 * noise(on * 0.9, aside * 0.9, 39), deep = mix(0.5, PIT, pit) * way, base = SOFT, soil = pit > 0 ? 'mire' : 'bog';
  for (const p of PATHS) {
    const off = Math.abs(aside - p.at), rut = 1 - ease((Math.abs(off - TRACK) - 0.24) / 0.22), beside = 1 - ease((off - 1.75) / 0.5);
    if (beside <= 0) continue;
    const ground = mix(p.ridge, p.rut, rut) * way;
    deep = mix(deep, ground, beside); up += (p.up - (p.up + p.down) * rut) * beside * ease(end / 5);
    if (off < 1.6) base = p.base;
  }
  return { up, deep: Math.max(deep, 0.03) * ease(edge / 0.8), soil, base };
}
/** Shallow Mud: 2 to 4 inches on packed gravel. */
export const shallowMud = (on, aside, edge) => ({ up: -0.05 * ease(edge / 1.2) + 0.012 * noise(on * 0.8, aside * 0.8, 40), deep: (0.075 + 0.025 * noise(on * 0.25, aside * 0.25, 41)) * ease(edge / 0.8), soil: 'bog', base: GRAVEL });
/** Is this one of the rutted paths, whose ruts want small squares? aside: from the middle of the Deep Bog, reach: how far around. */
export const rutted = (aside, reach) => PATHS.some(p => Math.abs(aside - p.at) < 1.6 + reach);
