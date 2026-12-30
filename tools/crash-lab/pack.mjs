// Shared by the cars of the crash lab: cuts long edges, so that sheet metal can fold, and writes the file that app/src/crash/car-file.js reads.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';

/** Cuts edges longer than this in half, the same way on both sides of an edge, so no gaps open. b.ext: b.wide more numbers for each point, halved like the directions. */
export function fine(b, long) {
  let { pos, nor, idx } = { pos: Array.from(b.pos), nor: Array.from(b.nor), idx: Array.from(b.idx) }; const { ext, wide = 0 } = b;
  for (let round = 0; round < 7; round++) {
    const mids = new Map(), length = (a, c) => Math.hypot(pos[a * 3] - pos[c * 3], pos[a * 3 + 1] - pos[c * 3 + 1], pos[a * 3 + 2] - pos[c * 3 + 2]), next = [];
    const mid = (a, c) => { if (length(a, c) <= long) return -1; const k = a < c ? a * 1e7 + c : c * 1e7 + a; if (!mids.has(k)) { mids.set(k, pos.length / 3); for (let j = 0; j < 3; j++) { pos.push((pos[a * 3 + j] + pos[c * 3 + j]) / 2); nor.push((nor[a * 3 + j] + nor[c * 3 + j]) / 2); } for (let j = 0; j < wide; j++) ext.push((ext[a * wide + j] + ext[c * wide + j]) / 2); } return mids.get(k); };
    for (let t = 0; t < idx.length; t += 3) {
      const v = [idx[t], idx[t + 1], idx[t + 2]], m = [mid(v[0], v[1]), mid(v[1], v[2]), mid(v[2], v[0])], n = m.filter(k => k >= 0).length;
      if (!n) next.push(...v);
      else if (n === 3) next.push(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2]);
      else if (n === 1) { const k = m.findIndex(q => q >= 0), a = v[k], c = v[(k + 1) % 3], d = v[(k + 2) % 3]; next.push(a, m[k], d, m[k], c, d); }
      else { const k = m.findIndex(q => q < 0), a = v[k], c = v[(k + 1) % 3], d = v[(k + 2) % 3], cd = m[(k + 1) % 3], da = m[(k + 2) % 3]; next.push(a, c, cd, a, cd, da, da, cd, d); }
    }
    idx = next;
    if (!mids.size) break;
  }
  return { ...b, pos, nor, idx };
}
/** out: { pos: metres, nor: -127 to 127, col, kind, part, idx }, plain lists; mat and shut as well for the damage in the game (damage.mjs). more: what else the car's file says about it. Returns its size in MB. */
export function writeCar(path, out, parts, more = {}) {
  // For packing: numbers that differ little from the one before become small.
  const n = out.kind.length, SCALE = 14000, pos = Int16Array.from(out.pos, v => Math.round(v * (more.scale || SCALE))), buffers = [pos, Int8Array.from(out.nor), Uint8Array.from(out.col), Uint8Array.from(out.kind), Uint8Array.from(out.part), ...(out.mat ? [Uint8Array.from(out.mat), Uint8Array.from(out.shut)] : [])];
  if (parts.length > 255) throw new Error('too many parts');
  const planes = buffers.map((b, k) => { const w = [3, 3, 3, 1, 1, 1, 1][k], o = new b.constructor(b.length); for (let j = 0; j < w; j++) for (let i = 0, was = 0; i < n; i++) { o[j * n + i] = b[i * w + j] - was; was = b[i * w + j]; } return o; });
  const idx = new Uint32Array(out.idx.length); let was = 0; out.idx.forEach((v, i) => { const d = v - was; idx[i] = d < 0 ? -d * 2 - 1 : d * 2; was = v; });
  const split = new Uint8Array(idx.length * 3); idx.forEach((v, i) => { split[i] = v; split[idx.length + i] = v >> 8; split[idx.length * 2 + i] = v >> 16; });
  const posBytes = new Uint8Array(planes[0].buffer), low = new Uint8Array(posBytes.length); for (let i = 0; i < posBytes.length / 2; i++) { low[i] = posBytes[i * 2]; low[posBytes.length / 2 + i] = posBytes[i * 2 + 1]; }
  const head = Buffer.from(JSON.stringify({ points: n, corners: idx.length, scale: SCALE, ...more, parts })), size = Buffer.alloc(4); size.writeUInt32LE(head.length);
  const zip = gzipSync(Buffer.concat([size, head, low, ...planes.slice(1).map(p => Buffer.from(p.buffer)), split]), { level: 9 });
  fs.mkdirSync(new URL('.', path), { recursive: true }); fs.writeFileSync(path, zip);
  return zip.length / 1e6;
}
