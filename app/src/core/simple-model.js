// Small copies of a car model, for the other cars in a race and for ghosts: `near` parts with turning wheels, and `far`, the whole car in one piece.
// The body is made simpler look by look (paint, glass, trim of one colour): what meets along an edge keeps that edge in common, so that no window runs into the roof and no gap opens beside it. Wheels get a round tyre of their own, and only the rim comes from the model.
import { withPoints } from './lighter.js';
import { packParts, readPart } from './model.js';
import { calm, less, plainer, turned } from './fewer-looks.js';
import { seenFrom } from './seen.js';
import { simpleWheel } from './simple-wheel.js';

const NEAR = 9000, FAR = 2900, TRIM = { near: 0.45, far: 0.36 }, LOW = 0.3, MOVE = { near: 1.2, far: 1.6 }; // triangles of a body, LOW: how far up one sees it from below, a share of its height, and how far its surface may move, game units (11 to a metre)
export const isWheel = p => /^wheel\d$/.test(p.name);

/** model: { id, meta, buffer }; with an id, the wheels' tyres are known from render/tyre-fit.js. simplifier: three's MeshoptSimplifier, ready. near: triangles of the near body, for a car with more to it than a closed one. points: how fine the pictures are that find what is seen. Returns the same form, with parts named body, wheel0... and far. */
export function simpleModel({ id, meta, buffer }, simplifier, { near: most = NEAR, points = 720 } = {}) {
  const whole = calm(plainer(once(readPart(buffer, meta.parts.find(p => p.name === 'body'))))), seen = seenFrom(whole, { points, low: meta.dims.h * LOW });
  const body = less(seen, most, simplifier, MOVE.near, TRIM.near), simple = less(body, FAR, simplifier, MOVE.far, TRIM.far);
  const wheels = meta.parts.filter(isWheel).map(p => simpleWheel({ id, meta, buffer }, p, simplifier, points));
  const packed = packParts([turned(body, seen), ...wheels.map(w => w.near), far([turned(simple, seen), ...wheels.map(w => w.far)], meta.wheels)]);
  return { meta: { dims: meta.dims, wheels: meta.wheels, parts: packed.parts }, buffer: packed.buffer };
}

/** The part without doubles: some models have every panel twice, once for each side. */
function once(part) {
  const { pos, idx } = part, known = new Set(), at = i => pos.subarray(i * 3, i * 3 + 3).join(), out = [];
  for (let k = 0; k < idx.length; k += 3) {
    const id = [at(idx[k]), at(idx[k + 1]), at(idx[k + 2])].sort().join(' ');
    if (!known.has(id)) { known.add(id); out.push(idx[k], idx[k + 1], idx[k + 2]); }
  }
  return { ...part, idx: Uint32Array.from(out) };
}

/** At most about this many triangles, whatever it takes. part: from readPart() in model.js. */
export function fewer(part, triangles, simplifier) {
  if (part.idx.length / 3 <= triangles) return part;
  const n = part.mat.length, place = Float32Array.from(part.pos, v => v * part.sc), looks = new Float32Array(n * 7);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) { looks[i * 7 + j] = part.nor[i * 3 + j] / 127; looks[i * 7 + 3 + j] = part.col[i * 3 + j] / 255; }
    looks[i * 7 + 6] = part.mat[i];
  }
  const want = triangles * 3;
  let [idx] = simplifier.simplifyWithAttributes(part.idx, place, 3, looks, 7, [0.3, 0.3, 0.3, 1, 1, 1, 1], null, want, 1, ['Permissive']);
  if (idx.length > want * 1.3) idx = merged(idx, place, want); // loose parts do not simplify any further
  return withPoints(part, Uint32Array.from(idx));
}

/** Points in the same small cube become one. The smallest cubes that give few enough triangles. */
function merged(idx, place, want) {
  let out = idx;
  for (let cube = 0.4; out.length > want && cube < 20; cube *= 1.15) {
    const first = new Map(), seen = new Set(), list = [];
    const at = i => { const key = [0, 1, 2].map(j => Math.round(place[i * 3 + j] / cube)).join(); if (!first.has(key)) first.set(key, i); return first.get(key); };
    for (let k = 0; k < idx.length; k += 3) {
      const [a, b, c] = [at(idx[k]), at(idx[k + 1]), at(idx[k + 2])], id = [a, b, c].sort((x, y) => x - y).join();
      if (a !== b && b !== c && a !== c && !seen.has(id)) { seen.add(id); list.push(a, b, c); }
    }
    out = list;
  }
  return out;
}

/** Everything as one part, with the wheels in their places. */
export function far(parts, wheels) {
  const total = parts.reduce((n, p) => n + p.mat.length, 0), at = new Float32Array(total * 3), nor = new Int8Array(total * 3), col = new Uint8Array(total * 3), mat = new Uint8Array(total), idx = [];
  let from = 0, most = 0;
  for (const p of parts) {
    const w = isWheel(p) ? wheels[+p.name.slice(5)] : { x: 0, y: 0, z: 0 }, move = [w.x, w.y, w.z];
    p.pos.forEach((v, i) => { const x = v * p.sc + p.c[i % 3] + move[i % 3]; at[from * 3 + i] = x; most = Math.max(most, Math.abs(x)); });
    nor.set(p.nor, from * 3);
    col.set(p.col, from * 3);
    mat.set(p.mat, from);
    for (const i of p.idx) idx.push(i + from);
    from += p.mat.length;
  }
  const sc = most / 32767;
  return { name: 'far', c: [0, 0, 0], sc, pos: Int16Array.from(at, v => Math.round(v / sc)), nor, col, mat, idx: Uint32Array.from(idx) };
}
