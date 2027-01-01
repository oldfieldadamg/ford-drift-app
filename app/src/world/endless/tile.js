// One square tile of endless ground as points: heights, directions and colours worked out from the formulas of the place. By itself, without three.js, because the helper beside the game (helper.js) makes them too.
export const METRE = 10.17, UP = 0.3; // UP: this much above the ground of the physics, as measured.js draws it
export const N = 32, SIDE = N + 1, EDGE = 4 * N, POINTS = SIDE * SIDE + EDGE; // squares along a tile; points around it, which hang down as a skirt and close the gaps between large and small tiles
export const SMALLEST = 8; // metres: the smallest tile
export const ABOUT = 8; // bytes of a point in about: its direction (3), nothing, its place across a trail (trail-marks.js), nothing (3). An iPhone's graphics card only reads what starts at a multiple of four bytes, anything else it writes anew for every point there is

/** Number of the point k around a tile, starting at its corner and going so that the skirt faces outwards. */
export function rim(k) { const e = Math.floor(k / N), t = k % N; return e === 0 ? t : e === 1 ? t * SIDE + N : e === 2 ? N * SIDE + N - t : (N - t) * SIDE; }

/** height, look, hem: as in ground.js. Returns (level, i, j, out?) => { position, about, tint, low, high }: out is written over if it is given; low and high in metres. */
export function createTiles({ height, look, hem = () => 0 }) {
  const heights = new Float64Array((N + 3) ** 2), W = N + 3;
  return (level, i, j, out) => {
    const { position, about, tint } = out || { position: new Float32Array(POINTS * 3), about: new Int8Array(POINTS * ABOUT), tint: new Uint8Array(POINTS * 4) };
    const size = SMALLEST * 2 ** level, step = size / N, x0 = i * size, z0 = j * size; let low = Infinity, high = -Infinity;
    for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) heights[b * W + a] = height(x0 + (a - 1) * step, z0 + (b - 1) * step, level);
    for (let b = 0; b < SIDE; b++) for (let a = 0; a < SIDE; a++) {
      const q = (b + 1) * W + a + 1, h = heights[q], sx = (heights[q - 1] - heights[q + 1]) / step / 2, sz = (heights[q - W] - heights[q + W]) / step / 2, l = 1 / Math.sqrt(sx * sx + sz * sz + 1), p = b * SIDE + a, x = x0 + a * step, z = z0 + b * step, c = look(x, z, h, l, level);
      low = Math.min(low, h); high = Math.max(high, h);
      position[p * 3] = x * METRE; position[p * 3 + 1] = h * METRE + UP; position[p * 3 + 2] = z * METRE;
      about[p * ABOUT] = sx * l * 127; about[p * ABOUT + 1] = l * 127; about[p * ABOUT + 2] = sz * l * 127; about[p * ABOUT + 4] = c.mark || 0;
      for (let k = 0; k < 3; k++) tint[p * 4 + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255))); tint[p * 4 + 3] = 11;
    }
    for (let e = 0; e < EDGE; e++) {
      const a = rim(e), p = SIDE * SIDE + e; position.copyWithin(p * 3, a * 3, a * 3 + 3); position[p * 3 + 1] -= Math.max(0.4 * step, hem(level)) * METRE;
      about.copyWithin(p * ABOUT, a * ABOUT, (a + 1) * ABOUT); tint.copyWithin(p * 4, a * 4, (a + 1) * 4);
    }
    return { position, about, tint, low, high };
  };
}
