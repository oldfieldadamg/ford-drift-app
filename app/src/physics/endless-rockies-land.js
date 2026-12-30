// The mountains of the Endless Rockies before anybody built a trail there. The trails: endless-network.js. How it is joined to the game: endless-rockies.js.
// Layers of noise with ridges, each half as wide as the one before and turned against it. A layer counts less where those before it are steep, as water and ice smooth the sides of a mountain and leave spurs and gullies (the idea is Inigo Quilez's, iquilezles.org/articles/morenoise).
// Metres. Heights count from FOOT metres above the sea.
import { ease } from './endless-kit.js';

export const FOOT = 2850, TREELINE = 700; // 9,350 ft; the trees end at about 11,650 ft, as in the San Juan Mountains
/** Feet above the sea, for signs. */
export const elevation = h => (FOOT + h) * 3.28084;

const RIDGE = 1.25, DAMP = 0.5;
const COS = 0.8, SIN = 0.6; // turns each layer by 37 degrees
const WIDE = 1900, HIGH = 500, LAYERS = 8; // metres: how wide the first layer's hills are, half a wave, and how high
const DIRS = 256, GX = Float64Array.from({ length: DIRS }, (_, k) => Math.cos(k / DIRS * 6.283185)), GZ = Float64Array.from({ length: DIRS }, (_, k) => Math.sin(k / DIRS * 6.283185));

/** seed: a whole number. */
export function createMountains(seed) {
  const from = Math.imul(seed | 0, 1540483477) ^ 668265263, out = [0, 0, 0];
  const corner = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 1103515245) ^ Math.imul(k, 1274126177) ^ from; h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return (h ^ h >>> 16) & 255; };
  /** Noise that has a slope of its own at every corner of its net instead of a height, so that the net does not show: out = its value, about -1 to 1, and how it rises along x and z. */
  function noise(x, z, k) {
    const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), du = 30 * a * a * (a * (a - 2) + 1), dv = 30 * b * b * (b * (b - 2) + 1);
    const p = corner(i, j, k), q = corner(i + 1, j, k), r = corner(i, j + 1, k), s = corner(i + 1, j + 1, k), px = GX[p], pz = GZ[p], qx = GX[q], qz = GZ[q], rx = GX[r], rz = GZ[r], sx = GX[s], sz = GZ[s];
    const A = px * a + pz * b, B = qx * (a - 1) + qz * b, C = rx * a + rz * (b - 1), D = sx * (a - 1) + sz * (b - 1), e = A - B - C + D;
    out[0] = 1.5 * (A + u * (B - A) + v * (C - A) + u * v * e);
    out[1] = 1.5 * (px + u * (qx - px) + v * (rx - px) + u * v * (px - qx - rx + sx) + du * (B - A + v * e));
    out[2] = 1.5 * (pz + u * (qz - pz) + v * (rz - pz) + u * v * (pz - qz - rz + sz) + dv * (C - A + u * e));
  }
  function height(x, z) {
    noise(x / 5200, z / 5200, 201); const lift = ease(0.5 + 0.75 * out[0]); // the high country and the low
    let h = 60 + 380 * lift, px = x / WIDE, pz = z / WIDE, high = HIGH * (0.8 + 0.4 * lift), dx = 0, dz = 0;
    for (let l = 0; l < LAYERS; l++) {
      noise(px, pz, 202 + l); let v = out[0], f = 1;
      if (!l) { const round = Math.sqrt(v * v + 0.03); f = -RIDGE * v / round; v = 1 - RIDGE * round; h += high * v; } // a ridge wherever the first layer crosses nought, and wide valleys between
      dx += out[1] * f; dz += out[2] * f;
      if (l) h += high * v / (1 + DAMP * (dx * dx + dz * dz));
      high *= l ? 0.5 : 0.4;
      const t = 2.03 * (COS * px - SIN * pz); pz = 2.03 * (SIN * px + COS * pz) + 17.3; px = t; const w = COS * dx - SIN * dz; dz = SIN * dx + COS * dz; dx = w;
    }
    return h;
  }
  return { height };
}
