// From the heights of a pattern (tools/cloth.py) to what cloth.js reads.
/** Heights to slopes: red and green the direction of the surface, blue its brightness. grey: a pixel a byte, height on the left, brightness on the right. steep: of each pattern. */
export function slopes(grey, steep, size) {
  const count = steep.length, out = new Uint8Array(size * size * count * 4);
  for (let n = 0; n < count; n++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const from = n * size, row = (from + y) * size * 2, at = ((from + y) * size + x) * 4, h = (dx, dy) => grey[(from + (y + dy + size) % size) * size * 2 + (x + dx + size) % size] / 255;
    const u = (h(-1, 0) - h(1, 0)) * steep[n], v = (h(0, -1) - h(0, 1)) * steep[n], l = Math.hypot(u, v, 1);
    out[at] = Math.round((u / l * 0.5 + 0.5) * 255);
    out[at + 1] = Math.round((v / l * 0.5 + 0.5) * 255);
    out[at + 2] = grey[row + size + x];
    out[at + 3] = 255;
  }
  return out;
}

/** The same for a pattern of race.webp (tools/cloth-race.py), n-th from the top, whose third square says how rough it is: that goes into the alpha. soft: pixels to smooth its heights by, for large soft shapes, whose heights would come in steps. */
export function raceSlopes(grey, n, steep, soft, size) {
  let high = Float32Array.from({ length: size * size }, (_, i) => grey[(n * size + (i / size | 0)) * size * 3 + i % size] / 255);
  const out = new Uint8Array(size * size * 4), smooth = down => { // the mean of a row or column of 2 soft + 1 pixels, over the edges
    const to = new Float32Array(size * size), at = (line, i) => (down ? ((i + size) % size) * size + line : line * size + (i + size) % size);
    for (let line = 0; line < size; line++) {
      let sum = 0;
      for (let i = -soft; i <= soft; i++) sum += high[at(line, i)];
      for (let i = 0; i < size; i++) { to[at(line, i)] = sum / (2 * soft + 1); sum += high[at(line, i + soft + 1)] - high[at(line, i - soft)]; }
    }
    high = to;
  };
  if (soft) for (const down of [0, 1, 0, 1]) smooth(down);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const at = y * size + x, row = (n * size + y) * size * 3 + x, h = (i, j) => high[((j + size) % size) * size + (i + size) % size];
    const u = (h(x - 1, y) - h(x + 1, y)) * steep, v = (h(x, y - 1) - h(x, y + 1)) * steep, l = Math.hypot(u, v, 1);
    out.set([(u / l * 0.5 + 0.5) * 255 + 0.5, (v / l * 0.5 + 0.5) * 255 + 0.5, grey[row + size], grey[row + size * 2]], at * 4);
  }
  return out;
}
