// Reads the people that tools/people/make.py wrote into data/people/: shapes, pictures, and their movements as a table for the graphics card. docs/people.md
import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Sphere, Vector3 } from 'three';
import { atOnce } from '../core/pieces.js';
import meta from '../../data/people/people.json' with { type: 'json' };

export const WIDE = 1024, HIGH = 512; // of the picture of one person
export { meta };

/** Numbers that make.py's small() wrote: the difference to the one before, all low bytes first. into: where they go, times a factor. */
function numbers(bytes, at, n, into, factor = 1, step = 1, from = 0) {
  for (let i = 0, v = 0; i < n; i++) { const z = bytes[at + i] | bytes[at + n + i] << 8; v += z & 1 ? -(z + 1 >> 1) : z >> 1; into[from + i * step] = v * factor; }
  return at + n * 2;
}

/** One shape: [points, corners, corners, ...] from a byte on. Returns the geometry of each level; they share their points. */
export function readShape(bytes, points, levels, at = 0) {
  const position = new Float32Array(points * 3), uv = new Uint16Array(points * 2), normal = new Int8Array(points * 4), made = new Uint8Array(points * 4), share = new Uint8Array(points * 4), fine = new Float32Array(points * 2);
  for (let k = 0; k < 3; k++) at = numbers(bytes, at, points, position, 1e-4, 3, k);
  for (let k = 0; k < 2; k++) at = numbers(bytes, at, points, fine, 65535 / ((k ? HIGH : WIDE) * 32), 2, k);
  for (let i = 0; i < points * 2; i++) uv[i] = Math.round(fine[i]);
  const column = (to, k) => { for (let i = 0; i < points; i++) to[i * 4 + k] = bytes[at + i]; at += points; };
  for (let k = 0; k < 3; k++) column(normal, k);
  for (let k = 0; k < 3; k++) column(made, k);
  column(share, 0); column(share, 1); column(made, 3); column(share, 2);
  const points4 = { position: new BufferAttribute(position, 3), normal: new BufferAttribute(normal, 4, true), uv: new BufferAttribute(uv, 2, true), made: new BufferAttribute(made, 4), share: new BufferAttribute(share, 4) };
  return levels.map(corners => {
    const index = new Uint16Array(corners), g = new BufferGeometry();
    at = numbers(bytes, at, corners, index);
    for (const [name, a] of Object.entries(points4)) g.setAttribute(name, a);
    return g.setIndex(new BufferAttribute(index, 1));
  });
}

/** Only the points that a level uses, so that each level can be stored by itself: { geometry, sphere }. reach: how far they get when they move. */
export function own(g, reach = new Sphere(new Vector3(0, 0.95, 0), 1.5)) {
  const from = g.getIndex().array, now = new Map(), index = new Uint16Array(from.length);
  from.forEach((p, i) => { if (!now.has(p)) now.set(p, now.size); index[i] = now.get(p); });
  const out = new BufferGeometry().setIndex(new BufferAttribute(index, 1));
  for (const [name, a] of Object.entries(g.attributes)) {
    const n = a.itemSize, array = new a.array.constructor(now.size * n);
    for (const [p, i] of now) for (let k = 0; k < n; k++) array[i * n + k] = a.array[p * n + k];
    out.setAttribute(name, new BufferAttribute(array, n, a.normalized));
  }
  out.boundingSphere = reach;
  return out;
}

const TALL = 1040; // rows of the table: 20 quiet movements or 13 excited ones above each other
/**
 * The movements for each skeleton. In a row: for each bone its turn and its way as a dual quaternion, two texels, so that everything between two pictures, two movements and two bones can be mixed in a straight line; then the places of the joints below the chest and the head, for looking around.
 * Returns { width, height, data (half floats), at: { [skeleton]: [[x, y] of each movement] } }.
 */
export const readMoves = bytes => atOnce(movesIn(bytes));
/** The same, for inPieces(). */
export function* movesIn(bytes) {
  const { bones, parents, rows, moves, skeletons } = meta, B = bones.length, W = B * 2 + 2, list = Object.values(moves), sexes = {};
  let from = 0;
  for (const sex of 'mf') {
    const turn = new Float32Array(rows * B * 4), hips = new Float32Array(rows * 3);
    for (let b = 0; b < B; b++) { yield; for (let k = 0; k < 3; k++) from = numbers(bytes, from, rows, turn, 1 / 4096, B * 4, b * 4 + k); }
    for (let k = 0; k < 3; k++) from = numbers(bytes, from, rows, hips, 1 / 4000, 3, k);
    for (let i = 0; i < turn.length; i += 4) { if (!(i % 65536)) yield; turn[i + 3] = Math.sqrt(Math.max(0, 1 - turn[i] ** 2 - turn[i + 1] ** 2 - turn[i + 2] ** 2)); }
    sexes[sex] = { turn, hips };
  }
  const columns = [], at = {}; // each movement stands in one column
  for (const id of Object.keys(skeletons)) at[id] = list.map(([, n]) => { let c = columns.findIndex(used => used + n <= TALL); if (c < 0) c = columns.push(0) - 1; const y = columns[c]; columns[c] += n; return [c * W, y]; });
  const width = columns.length * W, data = new Uint16Array(width * TALL * 4), half = DataUtils.toHalfFloat, spine = bones.indexOf('chest') * 3, neck = bones.indexOf('neck') * 3;
  // Plain numbers instead of lists: this is done for 27 bones in some 20,000 pictures. A turn is x y z w; to turn a way: way + 2 * cross(xyz, cross(xyz, way) + w * way).
  const place = new Float64Array(B * 3), last = new Float64Array(B * 4);
  for (const [id, { moves: sex, joints }] of Object.entries(skeletons)) {
    const { turn, hips } = sexes[sex], size = joints[0][1] / skeletons[sex].joints[0][1], joint = Float64Array.from(joints.flat());
    for (let m = 0; m < list.length; m++) {
      const [first, n] = list[m], [x0, y0] = at[id][m];
      for (let i = 0; i < n; i++) {
        if (!(i % 16)) yield;
        const to = ((y0 + i) * width + x0) * 4;
        for (let b = 0; b < B; b++) {
          const o = ((first + i) * B + b) * 4, p = parents[b], j = b * 3, l = b * 4, d = to + b * 8; let q0 = turn[o], q1 = turn[o + 1], q2 = turn[o + 2], q3 = turn[o + 3];
          if (i && q0 * last[l] + q1 * last[l + 1] + q2 * last[l + 2] + q3 * last[l + 3] < 0) { q0 = -q0; q1 = -q1; q2 = -q2; q3 = -q3; }
          if (p < 0) for (let k = 0; k < 3; k++) place[j + k] = hips[(first + i) * 3 + k] * size;
          else {
            const u = p * 4, h = p * 3, r0 = last[u], r1 = last[u + 1], r2 = last[u + 2], r3 = last[u + 3], x = joint[j] - joint[h], y = joint[j + 1] - joint[h + 1], z = joint[j + 2] - joint[h + 2], a = 2 * (r1 * z - r2 * y), e = 2 * (r2 * x - r0 * z), c = 2 * (r0 * y - r1 * x);
            place[j] = x + r3 * a + r1 * c - r2 * e + place[h]; place[j + 1] = y + r3 * e + r2 * a - r0 * c + place[h + 1]; place[j + 2] = z + r3 * c + r0 * e - r1 * a + place[h + 2];
          }
          last[l] = q0; last[l + 1] = q1; last[l + 2] = q2; last[l + 3] = q3;
          const x = joint[j], y = joint[j + 1], z = joint[j + 2], a = 2 * (q1 * z - q2 * y), e = 2 * (q2 * x - q0 * z), c = 2 * (q0 * y - q1 * x);
          const t0 = (place[j] - (x + q3 * a + q1 * c - q2 * e)) / 2, t1 = (place[j + 1] - (y + q3 * e + q2 * a - q0 * c)) / 2, t2 = (place[j + 2] - (z + q3 * c + q0 * e - q1 * a)) / 2;
          data[d] = half(q0); data[d + 1] = half(q1); data[d + 2] = half(q2); data[d + 3] = half(q3);
          data[d + 4] = half(t0 * q3 + t1 * q2 - t2 * q1); data[d + 5] = half(t1 * q3 - t0 * q2 + t2 * q0); data[d + 6] = half(t2 * q3 + t0 * q1 - t1 * q0); data[d + 7] = half(-t0 * q0 - t1 * q1 - t2 * q2);
        }
        const d = to + B * 8; for (let k = 0; k < 3; k++) { data[d + k] = half(place[spine + k]); data[d + 4 + k] = half(place[neck + k]); }
      }
    }
  }
  return { width, height: TALL, data, at };
}

export function moveTable({ data, width, height }) {
  const t = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  return Object.assign(t, { minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false, needsUpdate: true });
}
