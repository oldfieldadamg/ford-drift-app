// The points of a track's scenery in one piece, as land.js draws them. Without three.js, so that the helper (helper.js) can do it beside the game.
/** Points that are the same in everything are stored once. chunks: from buildWorld, or for each name a list of such pieces, one behind the other; a piece that was joined before has { index, start, count } too. Returns { position, normal, tint, index, blocks: [{ name, start, count, flat: [x0, z0, x1, z1], middle: [x, y, z], reach: of its farthest point from there }] }. most: points there can be, if that is known: less memory on the way. */
export function joinPoints(chunks, most) {
  const list = Object.entries(chunks).map(([name, c]) => [name, [c].flat()]), long = parts => parts.reduce((n, c) => n + (c.count ?? c.position.length / 3), 0), total = list.reduce((n, [, parts]) => n + long(parts), 0);
  most ??= total;
  const position = new Float32Array(most * 3), normal = new Int8Array(most * 4), tint = new Uint8Array(most * 4), index = new Uint32Array(total), blocks = [];
  const place = new Uint32Array(position.buffer), facing = new Uint32Array(normal.buffer), look = new Uint32Array(tint.buffer);
  let made = 0, at = 0, table = new Int32Array(0);
  for (const [name, parts] of list) {
    const count = long(parts), start = at, size = 2 ** Math.ceil(Math.log2(count * 2 + 2)), mask = size - 1;
    if (table.length < size) table = new Int32Array(size);
    table.fill(-1, 0, size);
    for (const c of parts) {
      const n = c.count ?? c.position.length / 3, points = c.position.length / 3, p = new Uint32Array(c.position.buffer, c.position.byteOffset, points * 3), f = new Uint32Array(c.normal.buffer, c.normal.byteOffset, points), t = new Uint32Array(c.tint.buffer, c.tint.byteOffset, points);
      for (let q = 0; q < n; q++) {
        const i = c.index ? c.index[c.start + q] : q, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = f[i], b = t[i];
        let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(a, 1540483477) ^ Math.imul(b, 668265263);
        h = Math.imul(h ^ (h >>> 15), 2246822519);
        h ^= h >>> 13;
        for (let k = h & mask; ; k = (k + 1) & mask) {
          const j = table[k];
          if (j < 0) {
            table[k] = made;
            place[made * 3] = x; place[made * 3 + 1] = y; place[made * 3 + 2] = z; facing[made] = a; look[made] = b;
            index[at++] = made++;
            break;
          }
          if (place[j * 3] === x && place[j * 3 + 1] === y && place[j * 3 + 2] === z && facing[j] === a && look[j] === b) { index[at++] = j; break; }
        }
      }
    }
    blocks.push({ name, start, count, ...outline(position, index, start, count) });
  }
  return { position: position.slice(0, made * 3), normal: normal.slice(0, made * 4), tint: tint.slice(0, made * 4), index, blocks };
}

/** Where a block lies: a box seen from above, its middle, and how far its points are from there. */
function outline(position, index, start, count) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, far = 0; // plain numbers: a park has five million corners
  for (let i = start, e = i + count; i < e; i++) { const p = index[i] * 3, x = position[p], y = position[p + 1], z = position[p + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, cz = (z0 + z1) * 0.5;
  for (let i = start, e = i + count; i < e; i++) { const p = index[i] * 3, dx = position[p] - cx, dy = position[p + 1] - cy, dz = position[p + 2] - cz, d = dx * dx + dy * dy + dz * dz; if (d > far) far = d; }
  return { flat: [x0, z0, x1, z1], middle: [cx, cy, cz], reach: Math.sqrt(far) };
}
