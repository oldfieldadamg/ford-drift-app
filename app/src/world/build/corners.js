// Which corners of the ground's squares there are, and what is known about each: two or three million questions while a large track is built. A Map takes several times as long with numbers of this size, and fills the memory of a phone.
/** The number of a corner: i and j from -32767 to 32768. */
export const corner = (i, j) => (i & 65535) << 16 | j & 65535;

/** A number for each corner. get() gives NaN where there is none yet. */
export class Corners {
  constructor(size = 1 << 14) { this.count = 0; this.make(size); }
  make(size) { this.size = size; this.keys = new Int32Array(size); this.values = new Float64Array(size).fill(NaN); this.shift = 32 - Math.log2(size); }
  find(k) { // its place, or the free one where it belongs
    const { keys, values, size } = this; let p = Math.imul(k ^ k >>> 15, 0x9e3779b1) >>> this.shift;
    while (values[p] === values[p] && keys[p] !== k) p = p + 1 & size - 1;
    return p;
  }
  get(k) { return this.values[this.find(k)]; }
  has(k) { const v = this.values[this.find(k)]; return v === v; }
  /** As set(), but what is there already stays. */
  first(k, value) { if (!this.has(k)) this.set(k, value); }
  /** value: any number, but not NaN. */
  set(k, value) {
    let p = this.find(k);
    if (this.values[p] !== this.values[p] && ++this.count * 2 > this.size) {
      const { keys, values } = this; this.make(this.size * 2);
      for (let q = 0; q < keys.length; q++) if (values[q] === values[q]) { const at = this.find(keys[q]); this.keys[at] = keys[q]; this.values[at] = values[q]; }
      p = this.find(k);
    }
    this.keys[p] = k; this.values[p] = value;
  }
}

/** Something made once for each corner and kind (0, 1, 2 ...), whatever it is: of(i, j, kind, make). */
export function createKept() {
  const places = [], list = [];
  return { of(i, j, kind, make) {
    const at = places[kind] ||= new Corners(), k = corner(i, j), p = at.get(k);
    if (p === p) return list[p];
    const v = make(); at.set(k, list.length); list.push(v); return v;
  } };
}
