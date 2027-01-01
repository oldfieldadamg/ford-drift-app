// Collects finished scenery into square blocks of the map, so only the blocks in view are drawn.
import { elevAt } from '../../physics/terrain.js';

export const FAR = 'far'; // pieces too big for a block: the horizon, the plain around the track
export const TREES = 'trees ', FAR_TREES = 'far trees '; // start of the names of forest blocks
export const STEP = 20; // a tree's material number says how high above the ground a point is: 40 is the ground, 41 is one step up
export const CLOSE = 'close ', ROUGH = 'rough '; // the same ground twice, for a block that has small squares: as it is, and with large ones for when it is far away
export const DISTANT = 'distant '; // the park has it a third time, in even larger squares, for beyond 300 m
export const PLAIN = 'plain '; // ground whose squares are large already: drawn as it is from everywhere
export const HORIZON = 'horizon '; // and a fourth time, for beyond 900 m
export const TINY = 'tiny '; // blocks of leaves and flowers in beds, only near the car
export const LOW = 'low '; // more of them, up to a medium distance
export const MARKS = 'marks '; // cracks and rubber on a large flat place: ground to the tyres, not drawn far away
export const SMALL = 'small '; // blocks of guard rails and posts, too thin to see from afar
export const NEAR = 'near ', MID = 'mid '; // of a town: what is drawn only up to 400 and 700 m

class Bytes {
  constructor(Type, per) { this.Type = Type; this.per = per; this.data = new Type(per * 384); this.length = 0; }
  room(n) {
    if (this.length + n <= this.data.length) return;
    const bigger = new this.Type(Math.max(this.data.length * 2, this.length + n));
    bigger.set(this.data.subarray(0, this.length));
    this.data = bigger;
  }
  done() { return this.data.slice(0, this.length); }
}

/** size: width of a block in game units. wide: from which size on a piece is too big for a block. */
export function createChunks(size, wide = size) {
  const blocks = new Map();
  const block = key => {
    let b = blocks.get(key);
    if (!b) blocks.set(key, b = { position: new Bytes(Float32Array, 3), normal: new Bytes(Int8Array, 4), tint: new Bytes(Uint8Array, 4) });
    return b;
  };
  let was = {};
  return {
    /** Starts again with nothing. */
    clear() { blocks.clear(); was = {}; },
    /** Takes 12-number vertices from MeshB. T: lift them onto this track's hills. layer(material, x, z): start of the block's name, to keep some pieces in blocks of their own; null leaves a piece out. snap(x, z): the place that says which block a piece belongs to. */
    add(a, T, layer = () => '', snap) {
      for (let i = 0; i < a.length; i += 36) {
        let x = (a[i] + a[i + 12] + a[i + 24]) / 3, z = (a[i + 2] + a[i + 14] + a[i + 26]) / 3;
        const huge = Math.max(Math.abs(a[i] - x), Math.abs(a[i + 2] - z), Math.abs(a[i + 24] - x), Math.abs(a[i + 26] - z)) > wide;
        if (snap) [x, z] = snap(x, z);
        const group = huge ? FAR : layer(a[i + 11], x, z), across = Math.floor(x / size), down = Math.floor(z / size);
        if (group === null) continue;
        if (group !== was.group || group !== FAR && (across !== was.across || down !== was.down)) was = { group, across, down, block: block(group === FAR ? FAR : `${group}${across},${down}`) }; // most triangles go where the one before went
        const { position: p, normal: n, tint: c } = was.block;
        p.room(9); n.room(12); c.room(12);
        for (let q = i; q < i + 36; q += 12) {
          const px = a[q], pz = a[q + 2];
          p.data[p.length++] = px; p.data[p.length++] = T ? a[q + 1] + elevAt(T, px, pz) : a[q + 1]; p.data[p.length++] = pz;
          const kind = a[q + 11], tree = kind >= 40 && kind < 60, moves = kind >= 20 && kind < 60;
          n.data[n.length++] = a[q + 3] * 127; n.data[n.length++] = a[q + 4] * 127; n.data[n.length++] = a[q + 5] * 127; n.data[n.length++] = moves ? a[q + 9] / (tree ? 6.28 : 1) * 127 : kind === 11 && a[q + 9] > 1 ? a[q + 9] : 0; // of the ground: where on a trail it is, trail-marks.js; 1 is only the corner of a square
          for (let k = 6; k < 9; k++) c.data[c.length++] = Math.max(0, Math.min(255, Math.round(a[q + k] * 255)));
          c.data[c.length++] = tree ? 40 + Math.max(0, Math.min(19, Math.round((a[q + 1] - a[q + 10]) / STEP))) : kind;
        }
      }
    },
    /** { [key]: { position: Float32Array, normal: Int8Array (x, y, z, phase of what moves, or place across a trail: 0 to 127), tint: Uint8Array (red, green, blue, material) } } */
    done: () => Object.fromEntries([...blocks].map(([k, b]) => [k, { position: b.position.done(), normal: b.normal.done(), tint: b.tint.done() }])),
  };
}
