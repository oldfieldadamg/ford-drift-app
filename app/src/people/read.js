// Reads the people that tools/people/make.py wrote into data/people/: shapes, pictures, and their movements as a table for the graphics card. docs/people.md
import { BufferAttribute, BufferGeometry, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Sphere, Vector3 } from 'three';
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

// Turns as x y z w
const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const turned = (q, [x, y, z]) => { const a = 2 * (q[1] * z - q[2] * y), b = 2 * (q[2] * x - q[0] * z), c = 2 * (q[0] * y - q[1] * x); return [x + q[3] * a + q[1] * c - q[2] * b, y + q[3] * b + q[2] * a - q[0] * c, z + q[3] * c + q[0] * b - q[1] * a]; };

const TALL = 1040; // rows of the table: 20 quiet movements or 13 excited ones above each other
/**
 * The movements for each skeleton. In a row: for each bone its turn and its way as a dual quaternion, two texels, so that everything between two pictures, two movements and two bones can be mixed in a straight line; then the places of the joints below the chest and the head, for looking around.
 * Returns { width, height, data (half floats), at: { [skeleton]: [[x, y] of each movement] } }.
 */
export function readMoves(bytes) {
  const { bones, parents, rows, moves, skeletons } = meta, B = bones.length, W = B * 2 + 2, list = Object.values(moves), sexes = {};
  let from = 0;
  for (const sex of 'mf') {
    const turn = new Float32Array(rows * B * 4), hips = new Float32Array(rows * 3);
    for (let b = 0; b < B; b++) for (let k = 0; k < 3; k++) from = numbers(bytes, from, rows, turn, 1 / 4096, B * 4, b * 4 + k);
    for (let k = 0; k < 3; k++) from = numbers(bytes, from, rows, hips, 1 / 4000, 3, k);
    for (let i = 0; i < turn.length; i += 4) turn[i + 3] = Math.sqrt(Math.max(0, 1 - turn[i] ** 2 - turn[i + 1] ** 2 - turn[i + 2] ** 2));
    sexes[sex] = { turn, hips };
  }
  const columns = [], at = {}; // each movement stands in one column
  for (const id of Object.keys(skeletons)) at[id] = list.map(([, n]) => { let c = columns.findIndex(used => used + n <= TALL); if (c < 0) c = columns.push(0) - 1; const y = columns[c]; columns[c] += n; return [c * W, y]; });
  const width = columns.length * W, data = new Uint16Array(width * TALL * 4), half = DataUtils.toHalfFloat, spine = bones.indexOf('chest'), neck = bones.indexOf('neck');
  for (const [id, { moves: sex, joints }] of Object.entries(skeletons)) {
    const { turn, hips } = sexes[sex], size = joints[0][1] / skeletons[sex].joints[0][1], place = joints.map(() => [0, 0, 0]);
    list.forEach(([first, n], m) => {
      const [x0, y0] = at[id][m], before = joints.map(() => null);
      for (let i = 0; i < n; i++) {
        const to = ((y0 + i) * width + x0) * 4, put = (k, v) => { for (let c = 0; c < 4; c++) data[to + k * 4 + c] = half(v[c]); };
        for (let b = 0; b < B; b++) {
          const o = ((first + i) * B + b) * 4, p = parents[b]; let q = [turn[o], turn[o + 1], turn[o + 2], turn[o + 3]];
          if (before[b] && q[0] * before[b][0] + q[1] * before[b][1] + q[2] * before[b][2] + q[3] * before[b][3] < 0) q = q.map(v => -v);
          if (p < 0) place[b] = [0, 1, 2].map(k => hips[(first + i) * 3 + k] * size);
          else { const way = turned(before[p], joints[b].map((v, k) => v - joints[p][k])); place[b] = way.map((v, k) => v + place[p][k]); }
          before[b] = q;
          const back = turned(q, joints[b]), t = [0, 1, 2].map(k => (place[b][k] - back[k]) / 2);
          put(b * 2, q); put(b * 2 + 1, times([...t, 0], q));
        }
        put(B * 2, [...place[spine], 0]); put(B * 2 + 1, [...place[neck], 0]);
      }
    });
  }
  return { width, height: TALL, data, at };
}

export function moveTable({ data, width, height }) {
  const t = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  return Object.assign(t, { minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false, needsUpdate: true });
}
