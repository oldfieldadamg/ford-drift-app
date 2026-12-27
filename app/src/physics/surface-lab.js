// The Surface Lab of the off-road park: eleven strips side by side in the old gravel pit, each with another ground, so that one can feel and compare them, and behind them basins of still water from 6 inches deep to a pool in which a truck floats. Joined to the park in park.js.
// Metres: x to the right, z down the map. Grip is the most a tyre pulls, brakes or corners, as a share of the load on it. Where the numbers come from: docs/surfaces.md.
import { deepBog, rutted, shallowMud } from './bogs.js';
import { noise } from './rock-trail.js';
import { clamp } from './util.js';

const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** Grip of the grounds in the park. */
export const GRIP = { dirt: 0.68, gravel: 0.6, rock: 0.95, wetRock: 0.55, firm: 0.6, sugar: 0.45, mud: 0.4, bog: 0.25, water: 0.6 }; // water: of the gravel under it; wading.js takes a quarter off
export const HIGH = 5.3, AREA = [742, 716, 1036, 830]; // height of the level ground, and its corners; the water's surface is that of the lake, 5 m
export const LONG = 60, WIDE = 12;
const LEFT = 832, RIGHT = 942; // where the strips start
export const ROWS = [730, 747, 764, 781, 798, 815]; // and their middles
const INCH = 0.0254, HALF = 29;
export const BOG = [758, 747], DEEP = 775; // the Medium Bog: its western end and its middle; middle of the Deep Bog
const SHALLOW = 0.1; // metres of mud at both ends of it
/** soil: of soil.js. deep: how far down it is loose. real: published figures, for the player to read. wet: depth of the water in metres, ramp: metres from the end down to that depth, bank: the same from the sides, sign: second line of the board. */
export const STRIPS = [
  { id: 'dirt', name: 'Dry Dirt', x: LEFT, z: ROWS[0], soil: 'loam', deep: 0.015, real: 'Real dry earth roads: 0.65 to 0.68' },
  { id: 'gravel', name: 'Gravel', x: LEFT, z: ROWS[1], soil: 'gravel', deep: 0.03, real: 'Real gravel: 0.55 to 0.7' },
  { id: 'rock', name: 'Slickrock', x: LEFT, z: ROWS[2], soil: 'red', deep: 0, real: 'Rubber creeping on dry concrete: 0.95 to 1.07' },
  { id: 'wetRock', name: 'Wet Slickrock', x: LEFT, z: ROWS[3], soil: 'red', deep: 0, real: 'Real wet pavement: 0.5 to 0.8' },
  { id: 'firm', name: 'Light Sand', x: RIGHT, z: ROWS[0], soil: 'firm', deep: 0.25, real: 'Real firm sand takes about 7% of the weight at 20 psi' },
  { id: 'sugar', name: 'Sugar Sand', x: RIGHT, z: ROWS[1], soil: 'sand', deep: 0.5, real: 'Real loose sand: 0.3 to 0.5. Let air out of the tires here: I, RB or PSI' },
  { id: 'mud', name: 'Mud', x: RIGHT, z: ROWS[2], soil: 'mud', deep: 0.16, real: 'Real wet earth: 0.4 to 0.55' },
  { id: 'bog', name: 'Medium Bog', x: BOG[0], z: BOG[1], wide: 16, soil: 'bog', deep: 0.34, level: -0.08, sign: '4 TO 13 INCHES DEEP', real: 'Goopy, and deeper the further you get. Momentum and wheel speed get you through' },
  { id: 'shallow', name: 'Shallow Mud', x: BOG[0], z: ROWS[0], soil: 'bog', deep: 0.1, sign: '2 TO 4 INCHES DEEP', grip: 0.35, real: 'Thin mud on packed gravel. Slick, but the tires find the bottom' },
  { id: 'deepbog', name: 'Deep Bog', x: BOG[0], z: DEEP, wide: 26, soil: 'mire', deep: 1.5, sign: 'KEEP OUT OF THE MIDDLE RUT', real: 'Take the ruts along the side: clay under them. The middle rut hangs you up' },
  { id: 'water', name: 'Water, 12 Inches', x: RIGHT, z: ROWS[3], soil: 'loam', deep: 0, real: 'Real wet gravel: 0.3 to 0.5', wet: 12 * INCH, ramp: 6 },
  { id: 'wade6', name: 'Water, 6 Inches', x: LEFT + LONG - HALF, z: ROWS[4], long: HALF, wet: 6 * INCH, ramp: 5, sign: 'BELOW THE RIMS', real: 'Below the rims. Try it fast: the water piles up in front' },
  { id: 'wade20', name: 'Water, 20 Inches', x: LEFT, z: ROWS[4], long: HALF, wet: 20 * INCH, ramp: 7, sign: 'ABOVE THE HUBS', real: 'Above the hubs. Steady gas pushes a wave ahead of the truck' },
  { id: 'wade33', name: 'Water, 33 Inches', x: LEFT + LONG - HALF, z: ROWS[5], long: HALF, wet: 33 * INCH, ramp: 9, sign: "THE BRONCO'S LIMIT", real: 'Ford lets a Bronco on 35 inch tires wade 33.5 inches' },
  { id: 'wade42', name: 'Water, 42 Inches', x: LEFT, z: ROWS[5], long: HALF, wet: 42 * INCH, ramp: 10, sign: 'THE BACK GETS LIGHT', real: 'A real Nissan Patrol lost its grip in back at 37 inches' },
  { id: 'float', name: 'Float Pool, 66 Inches', x: RIGHT, z: (ROWS[4] + ROWS[5]) / 2, wide: 29, wet: 66 * INCH, ramp: 14, bank: 5, sign: 'THE TRUCK FLOATS', real: 'Afloat the spinning tires paddle, and the front wheels steer a little' },
].map(s => ({ long: LONG, wide: WIDE, soil: 'loam', deep: 0, bank: 1.5, ...s, grip: s.grip ?? (s.wet ? GRIP.water : s.soil === 'mire' ? GRIP.bog : GRIP[s.id]) }));
const WET = STRIPS.filter(s => s.wet), STILL = 5; // height of the water, the lake's
/** The way in from the Meadow Loop: straight down the map. half: of its width. */
export const ROAD = { x: 917, from: 655, to: AREA[1] + 4, half: 4.5 };

/** The strip at a point, and how far it is to its nearest edge: { strip, in } or null. */
export function stripAt(x, z) {
  if (z < ROWS[0] - WIDE || z > ROWS[5] + WIDE) return null;
  for (const strip of STRIPS) { const inside = Math.min(x - strip.x, strip.x + strip.long - x, strip.wide / 2 - Math.abs(z - strip.z)); if (inside > 0) return { strip, in: inside }; }
  return null;
}
/** For the picture, which needs squares of 1 m where strips end and where they are rough: does a round of this size touch such a place? */
export const fineAt = (x, z, reach) => STRIPS.some(s => { const out = Math.max(s.x - x, x - s.x - s.long, Math.abs(z - s.z) - s.wide / 2); return out < reach && (out > -reach - (s.wet ? 1.5 : 0) || /rock|sugar|bog|shallow/i.test(s.id)); });
/** Squares of 25 cm, on the ruts of the Deep Bog. */
export const ruttedAt = (x, z, reach) => x > BOG[0] - reach && x < BOG[0] + LONG + reach && rutted(z - DEEP, reach);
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
  const { id, wet, ramp, bank, long } = at.strip, over = ease(at.in / 1.5), end = Math.min(x - at.strip.x, at.strip.x + long - x);
  if (id === 'gravel') return h + 0.012 * noise(x * 2.1, z * 2.1, 31) * over;
  if (id === 'rock' || id === 'wetRock') return h + (0.05 + 0.05 * noise(x * 0.35, z * 0.35, 32) + 0.012 * noise(x * 1.7, z * 1.7, 33)) * over;
  if (id === 'firm') return h + 0.02 * noise(x * 0.3, z * 0.3, 34) * over;
  if (id === 'sugar') return h + (0.05 * noise(x * 0.25, z * 0.25, 35) + 0.02 * noise(x * 0.9, z * 0.9, 36)) * over;
  if (id === 'bog') return h + (at.strip.level + 0.015 * noise(x * 0.8, z * 0.8, 38)) * ease(at.in / 1.2);
  const mud = mudAt(at, x, z);
  if (mud) return h + mud.up;
  if (id === 'mud') return h - (0.14 + 0.05 * noise(x * 0.5, z * 0.5, 37)) * over;
  if (wet) return h - (HIGH - STILL + wet) * ease(end / ramp) * ease((at.strip.wide / 2 - Math.abs(z - at.strip.z)) / bank);
  return h;
}
/** The mud of the strips that bogs.js has. */
function mudAt({ strip: { id, x: from, z: middle, long }, in: edge }, x, z) { return id === 'shallow' ? shallowMud(x - from, z - middle, edge) : id === 'deepbog' ? deepBog(x - from, z - middle, edge, long) : null; }
/** Is this point over water of the lab? */
export const overWater = (x, z) => nearLab(x, z) && WET.some(w => x > w.x - 1 && x < w.x + w.long + 1 && Math.abs(z - w.z) < w.wide / 2 + 1);
/** For render/water.js: the shapes of these waters. */
export const POOLS = WET.map(w => ({ from: w.z - w.wide / 2 - 1, to: w.z + w.wide / 2 + 1, across: () => [w.x - 1, w.x + w.long + 1], pieces: w.long > HALF ? 32 : 16 }));
/** For soil.js: what is under a point of the lab, or null. */
export function labGround(x, z) {
  if (!nearLab(x, z) || inLab(x, z) < 0.5) return null;
  const at = stripAt(x, z);
  if (!at || at.in < 0.3) return { soil: 'loam', deep: 0.01, grip: GRIP.dirt };
  const { soil, deep, grip } = at.strip;
  const mud = mudAt(at, x, z);
  if (mud) return { ...mud, grip };
  if (soil === 'bog') { const on = x - at.strip.x; return { soil, deep: (SHALLOW + (deep - SHALLOW) * clamp(Math.min((on - 4) / 40, (at.strip.long - on - 1) / 9), 0, 1)) * ease(at.in / 0.8), grip }; } // deeper and deeper from the west, and a slope out at the end
  return { soil, deep: deep * ease(at.in / 1), grip };
}
/** For the minimap: the way in as a line and the strips as [x, z, colour, long, wide], in metres. */
const COLOURS = ['#8a6a48', '#a09c94', '#c4805a', '#7a4c36', '#c9ab7c', '#eedfbd', '#4a3524', '#3a2517', '#6b4c33', '#24160d', '#5b9ccb', '#7ab8de', '#4886b4', '#33709f', '#285d88', '#1d4a70'];
export const PLAN = { road: [[ROAD.x, ROAD.from], [ROAD.x, AREA[3] - 8]], strips: STRIPS.map((s, i) => [s.x, s.z - s.wide / 2, COLOURS[i], s.long, s.wide]) };
