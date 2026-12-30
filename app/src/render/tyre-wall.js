// What stands on the sidewall of the player's tyres: name, size and small print, raised by half a millimetre, bands of fine ribs, and how the rubber wears. One picture for each size of tyre, drawn when a car wears it.
// Our own names; how it is laid out follows photos of a sports tyre and of an all-terrain tyre, see docs/tyres.md. Loaded after the car is shown.
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { atOnce, inPieces } from '../core/pieces.js';
import { sizeName, tall } from '../physics/tyre-size.js';
import { patternOf } from './tread.js';
import { word } from './wheels/strokes.js';

const LONG = 2048, HIGH = 256, HALVES = 2; // the picture goes from the shoulder (top) to the rim, and twice around the tyre
const RAISED = 0.9, STEP = 1.6; // mm: height of the letters; the steepest slope that the picture can hold, as in tread.js
const KEEP = 4; // sizes kept, while somebody tries them out
const NAME = { road: ['DEARBORN', 'RS-R'], dirt: ['DEARBORN', 'ALL-TERRAIN'], mud: ['DEARBORN', 'MUD-TERRAIN'], re71rs: ['DEARBORN', 'RS-X'], a055: ['DEARBORN', 'TRACK'] };
const PRINT = ['TUBELESS  STEEL BELTED RADIAL', 'TREAD 2 STEEL + 2 POLYESTER + 1 NYLON  SIDEWALL 2 POLYESTER'];

/** Heights as shades of grey: 128 is the plain sidewall, 255 the top of the letters. mm: length and height of the piece shown. */
function draw(g, kind, name, [long, high]) {
  const x = LONG / long, y = HIGH / high, s = Math.min(1, high / 90), at = (mm, share) => [mm * x, share * HIGH];
  // letters: height and thickness in mm; from: where they start, as a share of the length; middle: as a share of the sidewall
  const write = (text, from, middle, size, line, { stretch = 1, slant = 0.25, gap = 1.6, shade = 255 } = {}) => {
    g.save();
    g.translate(...at(from * long, middle));
    g.scale(x, y);
    Object.assign(g, { strokeStyle: `rgb(${shade},${shade},${shade})`, lineWidth: line, lineCap: 'butt', lineJoin: 'miter' });
    g.beginPath();
    const wide = word(g, text, 0, -size / 2, { size, stretch, slant, gap });
    g.stroke();
    g.restore();
    return wide / long;
  };
  g.fillStyle = 'rgb(128,128,128)';
  g.fillRect(0, 0, LONG, HIGH);
  // fine ribs in a band behind the small print, like on the real ones
  const band = (from, to, top, low, step) => { g.fillStyle = 'rgb(168,168,168)'; for (let mm = from * long; mm < to * long; mm += step) g.fillRect(mm * x, top * HIGH, step * 0.45 * x, (low - top) * HIGH); };
  const { bites } = patternOf(kind), big = high * (bites ? 0.2 : 0.3), broad = bites ? 1.25 : 1.35, low = bites ? bites.ends[1] - 1.28 : 0; // low: how far everything moves towards the rim, to be clear of the shoulder blocks
  const end = 0.03 + write(NAME[kind][0], 0.03, 0.46 + low, big, big * 0.2, { stretch: broad, gap: 2.1 });
  const second = end + 0.025 + write(NAME[kind][1], end + 0.025, 0.5 + low, big * 0.55, big * 0.1, { stretch: 1.2, gap: 1.9 });
  band(second + 0.02, 0.985, 0.2 + low, 0.33 + low, 2.4);
  write(name, second + 0.03, 0.5 + low, 11 * s, 1.9 * s, { stretch: 0.95, slant: 0, gap: 1.8 });
  write(PRINT[0], second + 0.03, 0.66 + low / 2, 4.4 * s, 0.8, { slant: 0, gap: 2 });
  write(PRINT[1], 0.05, 0.75 + low / 2, 3.6 * s, 0.7, { slant: 0, gap: 2, shade: 220 });
  write('OUTSIDE', 0.88, 0.76 + low / 2, 5 * s, 1, { slant: 0, gap: 2 });
}

const mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The picture for the shader of tyre.js: slope down the sidewall and around it, how light (128: as it is), and how rough. */
export const wallPicture = (shades, size) => atOnce(wallRows(shades, size));
function* wallRows(shades, [long, high]) {
  const data = new Uint8Array(LONG * HIGH * 4), h = new Float32Array(LONG * HIGH), across = 2 * long / LONG * STEP, down = 2 * high / HIGH * STEP;
  let seed = 7;
  const dice = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), wave = Array.from({ length: 5 }, () => [1 + Math.floor(dice() * 9), dice() * 6.3]);
  const light = Float64Array.from({ length: LONG }, (_, col) => wave.reduce((sum, [n, from]) => sum + Math.sin(col / LONG * 6.2832 * n + from), 0) * 0.012);
  const slope = d => Math.round((d > 1 ? 1 : d < -1 ? 0 : d * 0.5 + 0.5) * 255);
  for (let i = 0; i < h.length; i++) { if (!(i % 16384)) yield; h[i] = (shades[i * 4] / 255 - 0.5) * 2 * RAISED + (dice() - 0.5) * 0.05; } // a mould leaves the rubber a little rough
  for (let row = 0; row < HIGH; row++) {
    if (!(row % 4)) yield;
    const v = (row + 0.5) / HIGH, rim = mix(1, 0.42, step(0.84, 0.99, v)), dusty = 1 + 0.3 * step(0.3, 0, v), dull = 0.3 * step(0.35, 0, v), first = row * LONG, up = Math.max(0, row - 1) * LONG, low = Math.min(HIGH - 1, row + 1) * LONG; // dark where it goes behind the rim, worn towards the tread
    for (let col = 0; col < LONG; col++) {
      const i = first + col, left = first + (col + LONG - 1) % LONG, right = first + (col + 1) % LONG, high2 = Math.max(0, h[i] / RAISED), streak = light[col] + (dice() - 0.5) * 0.09;
      data[i * 4] = slope((h[low + col] - h[up + col]) / down);
      data[i * 4 + 1] = slope((h[right] - h[left]) / across);
      data[i * 4 + 2] = Math.min(255, 128 * rim * dusty * (1 + streak) * mix(1, 0.62, high2)); // the letters are smooth and look darker
      data[i * 4 + 3] = 255 * (mix(0.58, 0.44, high2) + dull + streak * 0.5);
    }
  }
  return data;
}

const made = new Map();
/** Resolves to { map, turns }: the picture for a tyre of this size and how often it goes around. It is worked out beside the game. kind: a tread of tread.js. size: as in tyre-size.js. high: length of the sidewall from shoulder to rim, mm. */
export async function wallOf(kind, size, high) {
  const name = sizeName(size), key = `${kind} ${name} ${Math.round(high)}`;
  if (!made.has(key)) {
    made.set(key, (async () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: LONG, height: HIGH }), g = canvas.getContext('2d', { willReadFrequently: true }), mm = [Math.PI * (tall(size) - high) / HALVES, high];
      draw(g, kind, name, mm);
      const map = new DataTexture(await inPieces(wallRows(g.getImageData(0, 0, LONG, HIGH).data, mm)), LONG, HIGH);
      return Object.assign(map, { wrapS: RepeatWrapping, wrapT: ClampToEdgeWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
    })());
    if (made.size > KEEP) { const [old] = made.keys(); made.get(old).then(map => map.dispose()); made.delete(old); }
  }
  return { map: await made.get(key), turns: HALVES };
}
