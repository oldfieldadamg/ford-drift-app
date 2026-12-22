// Hills of a sketch: heights on a grid over the drawing, painted with a brush.
import { HMB, hmSample, sanitizeHM } from '../physics/terrain.js';
import { clamp } from '../physics/util.js';

export const GRID = HMB; // W x H heights over CW x CH of drawing, at most MAX up or down
export const BRUSHES = { raise: 'RAISE', lower: 'LOWER', smooth: 'SMOOTH', flat: 'FLATTEN' };
const as = d => ({ w: GRID.W, h: GRID.H, x0: 0, y0: 0, x1: GRID.CW, y1: GRID.CH, d });

/** The height at a place in the drawing. d: heights, or nothing when it is all flat. */
export const heightAt = (d, [x, y]) => (d ? hmSample(as(d), x, y) : 0);

/** What goes into the track, or null when it is flat. */
export function hillsOut(d) {
  const all = d && Array.from(d, v => Math.round(v) || 0);
  return all?.some(v => v) ? as(all) : null;
}
/** Back from a track. Nothing for a flat or damaged one. */
export function hillsIn(hm) {
  const s = sanitizeHM(hm);
  if (!s) return null;
  return Float32Array.from({ length: GRID.W * GRID.H }, (_, k) => hmSample(s, (k % GRID.W) * GRID.CW / (GRID.W - 1), Math.floor(k / GRID.W) * GRID.CH / (GRID.H - 1)));
}

/** One dab of the brush. d is changed. brush: { tool, size, str }, level: the height to flatten to. */
export function dab(d, [px, py], { tool, size, str }, level) {
  const { W, H, MAX } = GRID, cell = GRID.CW / (W - 1), by = str * 0.2 * (tool === 'lower' ? -1 : 1);
  const i0 = Math.max(0, Math.floor((px - size) / cell)), i1 = Math.min(W - 1, Math.ceil((px + size) / cell)), j0 = Math.max(0, Math.floor((py - size) / cell)), j1 = Math.min(H - 1, Math.ceil((py + size) / cell));
  const mean = tool === 'smooth' && meanOf(d, clamp(Math.round(size / cell * 0.5), 2, 12));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const q = Math.hypot(i * cell - px, j * cell - py) / size, k = j * W + i;
    if (q >= 1) continue;
    const f = 0.5 + 0.5 * Math.cos(Math.PI * q); // softer towards the edge
    if (tool === 'raise' || tool === 'lower') d[k] = clamp(d[k] + by * f, -MAX, MAX);
    else if (tool === 'flat') d[k] += (level - d[k]) * Math.min(1, 0.25 * f * str / 6);
    else d[k] += (mean(i, j) - d[k]) * Math.min(1, 0.9 * f * Math.sqrt(str / 6));
  }
}
/** The average height R cells around a place, from sums, so that a wide brush is as quick as a narrow one. */
function meanOf(d, R) {
  const { W, H } = GRID, w = W + 1, sum = new Float64Array(w * (H + 1));
  for (let j = 0; j < H; j++) for (let i = 0, row = 0; i < W; i++) { row += d[j * W + i]; sum[(j + 1) * w + i + 1] = sum[j * w + i + 1] + row; }
  return (i, j) => {
    const a0 = Math.max(0, i - R), a1 = Math.min(W - 1, i + R) + 1, b0 = Math.max(0, j - R), b1 = Math.min(H - 1, j + R) + 1;
    return (sum[b1 * w + a1] - sum[b0 * w + a1] - sum[b1 * w + a0] + sum[b0 * w + a0]) / ((a1 - a0) * (b1 - b0));
  };
}
