// Reads the car of the crash lab (tools/crash-lab/car.mjs writes it): points in metres, x to the left, y up, z forward, 0 between the axles on the ground.
export const LACQUER = 0, TRIM = 1, METAL = 2, GLASS = 3, LENS = 4, RUBBER = 5, CLOTH = 6;

/** bytes: the unpacked file. { id: of plans.js, single: whether glass and panels have one face only, count, pos, nor, col, kind, part: number of the part for each point, idx, parts: [{ group, bit }] } */
export function readCar(bytes) {
  const long = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), { points: n, corners, scale, parts, id = 'coupe', single = false, game = false, unit, mid } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + long)));
  let from = 4 + long;
  const take = k => bytes.subarray(from, from += k), low = take(n * 6), signed = k => { const s = take(k); return new Int8Array(s.buffer, s.byteOffset, k); };
  const undo = (get, Type, wide, times = 1) => { const o = new Type(n * wide); for (let j = 0; j < wide; j++) for (let i = 0, was = 0; i < n; i++) { was += get(j * n + i); o[i * wide + j] = times === 1 ? was : (was << 16 >> 16) * times; } return o; };
  const pos = undo(i => low[i] | low[n * 3 + i] << 8, Float32Array, 3, 1 / scale), nors = signed(n * 3), nor = undo(i => nors[i], Int8Array, 3), cols = take(n * 3), col = undo(i => cols[i], Uint8Array, 3), kinds = take(n), kind = undo(i => kinds[i], Uint8Array, 1), ids = take(n), part = undo(i => ids[i], Uint8Array, 1);
  const more = game && [0, 1].map(() => { const b = take(n); return undo(i => b[i], Uint8Array, 1); }); // mat: the game's own material, shut: the shade in gaps
  const split = take(corners * 3), idx = new Uint32Array(corners);
  for (let i = 0, was = 0; i < corners; i++) { const v = split[i] | split[corners + i] << 8 | split[corners * 2 + i] << 16; was += v & 1 ? -(v + 1) / 2 : v / 2; idx[i] = was; }
  return { id, single, ...(more && { mat: more[0], shut: more[1], unit, mid }), count: n, pos, nor, col, kind, part, idx, parts };
}
