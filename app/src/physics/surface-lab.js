// The Surface Lab of the off-road park: eight strips side by side in the old gravel pit, each with another ground, so that one can feel and compare them. Joined to the park in park.js.
// Metres: x to the right, z down the map. Grip is the most a tyre pulls, brakes or corners, as a share of the load on it. Where the numbers come from: docs/surfaces.md.
import { noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** Grip of the grounds in the park. real: published figures, for the player to read. */
export const GRIP = { dirt: 0.68, gravel: 0.6, rock: 0.95, wetRock: 0.55, firm: 0.6, sugar: 0.45, mud: 0.4, water: 0.6 }; // water: of the gravel under it; wading.js takes a quarter off
export const HIGH = 5.3, AREA = [812, 716, 1036, 796]; // height of the level ground, and its corners; the water's surface is that of the lake, 5 m
export const LONG = 60, WIDE = 12;
const LEFT = 832, RIGHT = 942; // where the strips start
export const ROWS = [730, 747, 764, 781]; // and their middles
/** soil: of soil.js. deep: how far down it is loose. */
export const STRIPS = [
  { id: 'dirt', name: 'Dry Dirt', x: LEFT, z: ROWS[0], soil: 'loam', deep: 0.015, real: 'Real dry earth roads: 0.65 to 0.68' },
  { id: 'gravel', name: 'Gravel', x: LEFT, z: ROWS[1], soil: 'gravel', deep: 0.03, real: 'Real gravel: 0.55 to 0.7' },
  { id: 'rock', name: 'Slickrock', x: LEFT, z: ROWS[2], soil: 'red', deep: 0, real: 'Rubber creeping on dry concrete: 0.95 to 1.07' },
  { id: 'wetRock', name: 'Wet Slickrock', x: LEFT, z: ROWS[3], soil: 'red', deep: 0, real: 'Real wet pavement: 0.5 to 0.8' },
  { id: 'firm', name: 'Light Sand', x: RIGHT, z: ROWS[0], soil: 'firm', deep: 0.25, real: 'Real firm sand: 0.6, and it takes 7 to 10% of the weight' },
  { id: 'sugar', name: 'Sugar Sand', x: RIGHT, z: ROWS[1], soil: 'sand', deep: 0.5, real: 'Real loose sand: 0.3 to 0.5, and it takes 25 to 30% of the weight' },
  { id: 'mud', name: 'Mud', x: RIGHT, z: ROWS[2], soil: 'mud', deep: 0.16, real: 'Real wet earth: 0.4 to 0.55' },
  { id: 'water', name: 'Water, 12 Inches', x: RIGHT, z: ROWS[3], soil: 'loam', deep: 0, real: 'Real wet gravel: 0.3 to 0.5' },
].map(s => ({ ...s, grip: GRIP[s.id] }));
const [WATER] = STRIPS.slice(-1), DEEP = 0.305;
/** The way in from the Meadow Loop: straight down the map. half: of its width. */
export const ROAD = { x: 917, from: 655, to: AREA[1] + 4, half: 4.5 };

/** The strip at a point, and how far it is to its nearest edge: { strip, in } or null. */
export function stripAt(x, z) {
  if (z < ROWS[0] - WIDE || z > ROWS[3] + WIDE) return null;
  for (const strip of STRIPS) { const inside = Math.min(x - strip.x, strip.x + LONG - x, WIDE / 2 - Math.abs(z - strip.z)); if (inside > 0) return { strip, in: inside }; }
  return null;
}
/** 1 on the levelled ground, 0 from 16 m beside it. */
export function levelled(x, z) {
  const [x0, z0, x1, z1] = AREA, dx = Math.max(x0 - x, x - x1, 0), dz = Math.max(z0 - z, z - z1, 0);
  return dx > 16 || dz > 16 ? 0 : 1 - ease(Math.hypot(dx, dz) / 16);
}
const onRoad = (x, z) => (z < ROAD.from || z > ROAD.to + 10 ? 0 : 1 - ease((Math.abs(x - ROAD.x) - ROAD.half) / 9));
/** 0 to 1: gravel road or level ground of the lab. */
export const inLab = (x, z) => Math.max(levelled(x, z), onRoad(x, z) * ease((z - ROAD.from - 2) / 8));
export const nearLab = (x, z) => x > AREA[0] - 20 && x < AREA[2] + 20 && z > ROAD.from && z < AREA[3] + 20;

/** Height of the ground here, from the height that it would have without the lab. start: height of the Meadow Loop where the way in leaves it. */
export function labHeight(x, z, ground, start) {
  if (!nearLab(x, z)) return ground;
  const road = onRoad(x, z), down = start + (HIGH - start) * ease((z - ROAD.from - 6) / (ROAD.to - ROAD.from - 6));
  let h = ground + (down - ground) * road * ease((z - ROAD.from - 2) / 8);
  h += (HIGH - h) * levelled(x, z);
  const at = stripAt(x, z);
  if (!at) return h;
  const { id } = at.strip, over = ease(at.in / 1.5), end = Math.min(x - at.strip.x, at.strip.x + LONG - x);
  if (id === 'gravel') return h + 0.012 * noise(x * 2.1, z * 2.1, 31) * over;
  if (id === 'rock' || id === 'wetRock') return h + (0.05 + 0.05 * noise(x * 0.35, z * 0.35, 32) + 0.012 * noise(x * 1.7, z * 1.7, 33)) * over;
  if (id === 'firm') return h + 0.02 * noise(x * 0.3, z * 0.3, 34) * over;
  if (id === 'sugar') return h + (0.05 * noise(x * 0.25, z * 0.25, 35) + 0.02 * noise(x * 0.9, z * 0.9, 36)) * over;
  if (id === 'mud') return h - (0.14 + 0.05 * noise(x * 0.5, z * 0.5, 37)) * over;
  if (id === 'water') return h - (HIGH - 5 + DEEP) * ease(end / 6) * ease(at.in / 1.5);
  return h;
}
/** Is this point over the water strip? */
export const overWater = (x, z) => x > WATER.x - 2 && x < WATER.x + LONG + 2 && Math.abs(z - WATER.z) < WIDE / 2 + 1;
/** For render/water.js: the shape of the second water. */
export const POOL = { from: WATER.z - WIDE / 2 - 1, to: WATER.z + WIDE / 2 + 1, across: () => [WATER.x - 2, WATER.x + LONG + 2], pieces: 32 };
/** For soil.js: what is under a point of the lab, or null. */
export function labGround(x, z) {
  if (!nearLab(x, z) || inLab(x, z) < 0.5) return null;
  const at = stripAt(x, z);
  if (!at || at.in < 0.3) return { soil: 'loam', deep: 0.01, grip: GRIP.dirt };
  const { soil, deep, grip } = at.strip;
  return { soil, deep: deep * ease(at.in / 1), grip };
}
/** For the minimap: the way in as a line and the strips as [x, z, colour], in metres. */
export const PLAN = { road: [[ROAD.x, ROAD.from], [ROAD.x, AREA[3] - 8]], strips: STRIPS.map((s, i) => [s.x, s.z - WIDE / 2, ['#8a6a48', '#a09c94', '#c4805a', '#7a4c36', '#c9ab7c', '#eedfbd', '#4a3524', '#4c86b0'][i]]) };
