// The shade that the forest of a mountain road throws: on the road, the ground, the trees themselves and the cars. Worked out in squares around the car from the height of the trees and hills towards the sun, so it costs one look at a small picture per pixel.
import { DataTexture, LinearFilter, RedFormat, RepeatWrapping, Vector3 } from 'three';

const SIDE = 192, GAP = 14, CELL = 24; // squares along a side, their size in units, and that of the squares that know how high the trees are
const STEPS = [26, 62, 110, 175, 260, 380, 560]; // how far towards the sun it looks, in units
const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export const CANOPY_WIDE = SIDE * GAP; // units until the picture of the shade repeats
/** For all materials that lie in the forest: the same objects for every one of them. */
export const CANOPY = { uCanopy: { value: null }, uWoods: { value: 0 }, uShaded: { value: 0 }, uBeyond: { value: 0.45 }, uSunWay: { value: new Vector3(0, 1, 0) } };
/** For the cars: how much of the sun reaches the player's, 0 to 1. */
export const CAR_SUN = { value: 1 };

export const CANOPY_HEAD = `
uniform sampler2D uCanopy; uniform float uWoods, uShaded, uBeyond; uniform vec3 uSunWay; float deepShade = 0.0;
/** How much of the sun gets through the leaves. high: 0 on the ground to 1 at the top of a tree. single: whether single gaps show, or only how dense it is. */
float sunThrough(vec3 place, float high, bool single) {
 if (uShaded < 0.5) return 1.0;
 vec2 off = abs(place.xz - uCar.xz); float known = 1.0 - smoothstep(${(SIDE * GAP * 0.36).toFixed(1)}, ${(SIDE * GAP * 0.47).toFixed(1)}, max(off.x, off.y));
 deepShade = mix(uBeyond, texture2D(uCanopy, place.xz * ${(1 / (SIDE * GAP)).toFixed(8)}).r, known) * (1.0 - high);
 if (!single || deepShade < 0.02) return 1.0 - 0.62 * deepShade;
 vec2 at = (place.xz - uSunWay.xz / max(uSunWay.y, 0.35) * place.y) / 210.0 + 0.004 * vec2(sin(uTime * 0.9), cos(uTime * 0.7)); // the gaps between the leaves stand in the sun's way, and sway
 float gaps = texture2D(uGrain, at).r * 0.5 + texture2D(uGrain, at.yx * 2.7).r * 0.32 + texture2D(uGrain, at * 7.0 + 0.4).r * 0.18, dense = deepShade * 0.26 + 0.32;
 return 1.0 - deepShade * (0.8 - 0.8 * smoothstep(dense, dense + 0.1, gaps));
}
`;
/** For the light of three.js in a fragment shader: the sun times what comes through. */
export const throughCanopy = (shader, chunk, factor) => { shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'float directSun = 1.0;\nvoid main() {').replace('#include <lights_fragment_begin>', chunk.replace(/getDirectionalLightInfo\(.*\);/, call => `${call}\n{ directSun = ${factor}; } directLight.color *= directSun;`)); };

const NARROW = new Set(['cedar', 'young', 'pine', 'spruce', 'aspen', 'snag', 'sugi', 'darkspruce', 'larch', 'birch', 'bamboo', 'loblolly', 'youngpine', 'tuliptree', 'sweetgum', 'eucalyptus', 'scotspine', 'whitepine', 'bluespruce', 'douglasfir', 'hemlock', 'ponderosa', 'youngfir', 'oldfir']);
const NONE = { sun() {}, update() { CAR_SUN.value = 1; CANOPY.uWoods.value = CANOPY.uShaded.value = 0; }, dispose() {} };
/** T: sim.track, trees: from buildWorld(), height: (x, y) => units. window: where the ground has no end, the width in units of the square around the car whose trees count, which replant() moves along. woods: on a mountain road, where the forest goes on for ever, with ivy, fallen leaves and haze; otherwise single trees and groves. */
export function createCanopy(T, trees, height, woods = true, window = 0) {
  if (!trees?.length && !window) return NONE;
  const wide = Math.ceil((window || T.ww) / CELL), deep = Math.ceil((window || T.wh) / CELL), crowns = new Uint8Array(wide * deep); // in steps of 2 units above the ground
  let left = 0, top = 0; // the first square
  const plant = list => { for (const t of list) {
    if (t.bush) continue;
    const r = t.tall * (NARROW.has(t.kind) ? 0.17 : 0.33), n = Math.ceil(r / CELL), ci = Math.floor(t.x / CELL) - left, cj = Math.floor(t.z / CELL) - top;
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
      const d = Math.hypot((i + left + 0.5) * CELL - t.x, (j + top + 0.5) * CELL - t.z) / (r + CELL * 0.4);
      if (d < 1 && i >= 0 && j >= 0 && i < wide && j < deep) { const at = j * wide + i; crowns[at] = Math.max(crowns[at], Math.min(255, t.tall * (1 - 0.6 * d * d) / 2)); }
    }
  } };
  plant(trees);
  const pixels = new Uint8Array(SIDE * SIDE), who = new Int32Array(SIDE * SIDE * 2).fill(1 << 30), picture = new DataTexture(pixels, SIDE, SIDE, RedFormat);
  Object.assign(picture, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearFilter, unpackAlignment: 1 });
  let dx = 0, dz = 0, slope = 1, ci, cj, sunny = 1;
  function shadeAt(x, z) {
    const from = height(x, z);
    let light = 1;
    for (const d of STEPS) {
      const px = x + dx * d, pz = z + dz * d, ray = from + slope * d, ground = height(px, pz), i = Math.floor(px / CELL) - left, j = Math.floor(pz / CELL) - top;
      light *= 1 - soft(0, 30, ground - ray);
      const crown = i >= 0 && j >= 0 && i < wide && j < deep ? crowns[j * wide + i] * 2 : 0;
      if (crown) light *= 1 - 0.62 * soft(-12, 40, ground + crown - ray) * soft(0.12, 0.4, (ray - ground) / crown);
      if (light < 0.06) return 1;
    }
    return 1 - light;
  }
  function look(x, z) {
    const i = Math.floor(x / GAP), j = Math.floor(z / GAP), half = SIDE / 2;
    if (ci !== undefined && Math.max(Math.abs(i - ci), Math.abs(j - cj)) < 4) return;
    ci = i; cj = j;
    for (let b = j - half; b < j + half; b++) for (let a = i - half; a < i + half; a++) {
      const at = ((b % SIDE + SIDE) % SIDE) * SIDE + (a % SIDE + SIDE) % SIDE;
      if (who[at * 2] === a && who[at * 2 + 1] === b) continue;
      who[at * 2] = a; who[at * 2 + 1] = b;
      pixels[at] = 255 * shadeAt((a + 0.5) * GAP, (b + 0.5) * GAP);
    }
    picture.needsUpdate = true;
  }
  return {
    /** Other trees, around x, z. */
    replant(list, x, z) { left = Math.floor((x - window / 2) / CELL); top = Math.floor((z - window / 2) / CELL); crowns.fill(0); plant(list); },
    /** sky: from skyFor(). */
    sun({ sun: [x, y, z] }) {
      const l = Math.hypot(x, z) || 1;
      dx = x / l; dz = z / l; slope = Math.max(0.42, y / l); // a sun that is almost down would leave no light at all
      CANOPY.uSunWay.value.set(x, y, z).normalize();
      who.fill(1 << 30); ci = undefined;
    },
    /** state: sim.state. on: the setting. */
    update({ x, y }, on) {
      CANOPY.uShaded.value = on ? 1 : 0;
      if (on) look(x, y);
      CANOPY.uCanopy.value = picture; CANOPY.uWoods.value = !woods ? 0 : T.survey ? 0.7 : 1; CANOPY.uBeyond.value = woods ? 0.45 : 0;
      const at = (Math.floor(y / GAP) % SIDE + SIDE) % SIDE * SIDE + (Math.floor(x / GAP) % SIDE + SIDE) % SIDE;
      sunny += (1 - (on ? 0.8 : 0) * pixels[at] / 255 - sunny) * 0.15;
      CAR_SUN.value = sunny;
    },
    dispose() { picture.dispose(); CANOPY.uCanopy.value = null; /* or the next track would load it again */ CANOPY.uWoods.value = CANOPY.uShaded.value = 0; CAR_SUN.value = 1; },
  };
}
