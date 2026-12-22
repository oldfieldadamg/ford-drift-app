// The one small repeating picture behind the look of roads, ground, walls and trees. It is worked out when the game starts, so nothing is downloaded.
import { DataTexture, LinearFilter, LinearMipmapNearestFilter, RepeatWrapping } from 'three';
import { mulberry } from '../physics/util.js';

export const SIZE = 512;
const wrap = v => v & (SIZE - 1);

/** Stretches a layer so that its values are spread evenly from 0 to 255. Its average is then the middle, which is what it fades to far away. */
function even(layer) {
  const order = layer.filter((_, i) => i % 61 === 0).sort(), // a sample is enough
     out = new Uint8Array(layer.length), steps = 255, cuts = [];
  for (let k = 1; k <= steps; k++) cuts.push(order[Math.floor(k * (order.length - 1) / (steps + 1))]);
  for (let i = 0; i < layer.length; i++) {
    let lo = 0, hi = steps;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cuts[m] < layer[i]) lo = m + 1; else hi = m; }
    out[i] = lo;
  }
  return out;
}

/** Soft patches of several sizes. */
function clouds(rnd) {
  const out = new Float32Array(SIZE * SIZE);
  for (let cells = 4, weight = 1; cells <= 64; cells *= 2, weight *= 0.5) {
    const at = Float32Array.from({ length: cells * cells }, rnd), wide = SIZE / cells, ease = f => f * f * (3 - 2 * f);
    for (let y = 0; y < SIZE; y++) {
      const j = Math.floor(y / wide), v = ease(y / wide - j), a = j * cells, b = (j + 1) % cells * cells;
      for (let x = 0; x < SIZE; x++) {
        const i = Math.floor(x / wide), u = ease(x / wide - i), k = (i + 1) % cells;
        out[y * SIZE + x] += weight * ((at[a + i] * (1 - u) + at[a + k] * u) * (1 - v) + (at[b + i] * (1 - u) + at[b + k] * u) * v);
      }
    }
  }
  return out;
}

/** Paints count spots over each other, lit from one side. long: how much longer than wide, round: how flat their edge is. */
function spots(out, rnd, count, small, big, long, round) {
  for (let k = 0; k < count; k++) {
    const px = rnd() * SIZE, py = rnd() * SIZE, size = small + (big - small) * rnd() ** 3, turn = rnd() * 6.28, c = Math.cos(turn), s = Math.sin(turn), light = 0.3 + 0.7 * rnd(), reach = Math.ceil(size * long);
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const u = (dx * c + dy * s) / long, v = dy * c - dx * s, d = (u * u + v * v) / (size * size);
      if (d < 1) out[wrap(Math.floor(py) + dy) * SIZE + wrap(Math.floor(px) + dx)] = light * (1 - round * d) + 0.12 * (dx + dy) / reach;
    }
  }
  return out;
}

/** Sand and grit with pebbles of all sizes. */
const stones = rnd => spots(spots(Float32Array.from({ length: SIZE * SIZE }, () => 0.2 + 0.5 * rnd()), rnd, 26000, 1, 2.4, 1.2, 0.5), rnd, 1100, 2, 7, 1.3, 0.6);
/** Leaves in heaps, dark between them. */
const leaves = rnd => spots(new Float32Array(SIZE * SIZE), rnd, 5200, 5, 8, 1.8, 0.75);

/** Blades of grass in all directions, the later ones on top and lighter. */
function blades(rnd) {
  const out = Float32Array.from({ length: SIZE * SIZE }, () => 0.1 * rnd()), count = 9000;
  for (let k = 0; k < count; k++) {
    let x = rnd() * SIZE, y = rnd() * SIZE, turn = rnd() * 6.28;
    const length = 10 + rnd() * 16, bend = (rnd() - 0.5) * 0.12, light = 0.25 + 0.5 * k / count + 0.25 * rnd();
    for (let s = 0; s < length; s++, turn += bend) {
      x += Math.cos(turn); y += Math.sin(turn);
      const shade = light * (0.45 + 0.55 * s / length), i = wrap(Math.floor(y)) * SIZE;
      out[i + wrap(Math.floor(x))] = shade;
      if (s < length * 0.6) out[i + wrap(Math.floor(x) + 1)] = shade * 0.85;
    }
  }
  return out;
}

/** Red: patches, green: stones, blue: grass, alpha: leaves. All repeat without a seam. */
export function grainPixels() {
  const rnd = mulberry(5), layers = [clouds(rnd), stones(rnd), blades(rnd), leaves(rnd)].map(even), out = new Uint8Array(SIZE * SIZE * 4);
  layers.forEach((layer, k) => { for (let i = 0; i < layer.length; i++) out[i * 4 + k] = layer[i]; });
  return out;
}

let made;
/** One for the page. */
export function grain() {
  if (made) return made;
  made = new DataTexture(grainPixels(), SIZE, SIZE);
  made.wrapS = made.wrapT = RepeatWrapping;
  made.magFilter = LinearFilter;
  made.minFilter = LinearMipmapNearestFilter; // half the work of LinearMipmapLinear, and nobody sees the difference
  made.generateMipmaps = true;
  made.anisotropy = 2; // the road is seen at a flat angle; 4 looks hardly better and made a frame up to half as slow again on the software renderer
  made.needsUpdate = true;
  return made;
}
