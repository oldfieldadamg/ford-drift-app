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
