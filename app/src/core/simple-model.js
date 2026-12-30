// Small copies of a car model, for the other cars in a race and for ghosts: `near` parts with turning wheels, and `far`, the whole car in one piece.
import { withPoints } from './lighter.js';
import { packParts, readPart } from './model.js';

const NEAR = { body: 9000, wheel: 450 }, FAR = { body: 1700, wheel: 60 };
const PEEP = 0.4;
const isWheel = p => /^wheel\d$/.test(p.name);

/** model: { meta, buffer }. simplifier: three's MeshoptSimplifier, ready. body: triangles of the near body, for a car with more to it than a closed one. Returns the same form, with parts named body, wheel0... and far. */
export function simpleModel({ meta, buffer }, simplifier, body = NEAR.body) {
  const parts = meta.parts.filter(p => p.name === 'body' || isWheel(p)).map(p => outside(readPart(buffer, p)));
  const near = parts.map(p => fewer(p, isWheel(p) ? NEAR.wheel : body, simplifier));
  const packed = packParts([...near, far(parts.map(p => fewer(p, isWheel(p) ? FAR.wheel : FAR.body, simplifier)), meta.wheels)]);
  return { meta: { dims: meta.dims, wheels: meta.wheels, parts: packed.parts }, buffer: packed.buffer };
}

/** Without the triangles nobody can see from outside, such as the seats: looks at the part from 26 sides and keeps what is in front.
 * A triangle that only peeps out at an edge, such as the lining under a panel, goes too: it would come through once there are fewer triangles. */
export function outside(whole) {
  const part = { ...whole, idx: once(whole) }, { pos, idx } = part, size = 300, seen = new Uint8Array(idx.length / 3), tried = new Uint8Array(idx.length / 3), depth = new Float32Array(size * size), front = new Int32Array(size * size), covers = new Uint32Array(idx.length / 3), wins = new Uint32Array(idx.length / 3), n = pos.length / 3;
  let most = 1;
  for (const v of pos) most = Math.max(most, Math.abs(v));
  const k = size / 2 / (most * 1.75), px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n);
  for (let side = 0; side < 27; side++) {
    if (side === 13) continue; // the middle is no direction
    const d = [side % 3 - 1, Math.floor(side / 3) % 3 - 1, Math.floor(side / 9) - 1], l = Math.hypot(...d), [a, b, c] = d.map(v => v / l);
    const flat = Math.hypot(a, c), [ux, uz] = flat > 0.01 ? [-c / flat, a / flat] : [1, 0], [vx, vy, vz] = [-b * uz, uz * a - ux * c, b * ux]; // two directions across the view
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      px[i] = (x * ux + z * uz) * k + size / 2;
      py[i] = (x * vx + y * vy + z * vz) * k + size / 2;
      pz[i] = x * a + y * b + z * c;
    }
    depth.fill(-Infinity);
    front.fill(-1);
    covers.fill(0);
    wins.fill(0);
    for (let t = 0; t < seen.length; t++) {
      const [i, j, m] = [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]], area = (px[j] - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (py[j] - py[i]);
      if (Math.abs(area) < 1e-6) continue;
      const x1 = Math.min(size - 1, Math.floor(Math.max(px[i], px[j], px[m]))), y1 = Math.min(size - 1, Math.floor(Math.max(py[i], py[j], py[m])));
      for (let y = Math.max(0, Math.ceil(Math.min(py[i], py[j], py[m]))); y <= y1; y++) for (let x = Math.max(0, Math.ceil(Math.min(px[i], px[j], px[m]))); x <= x1; x++) {
        const wj = ((x - px[i]) * (py[m] - py[i]) - (px[m] - px[i]) * (y - py[i])) / area, wm = ((px[j] - px[i]) * (y - py[i]) - (x - px[i]) * (py[j] - py[i])) / area;
        if (wj < 0 || wm < 0 || wj + wm > 1) continue;
        covers[t]++;
        const z = pz[i] + (pz[j] - pz[i]) * wj + (pz[m] - pz[i]) * wm, at = y * size + x;
        if (z > depth[at]) { depth[at] = z; front[at] = t; }
      }
    }
    for (const t of front) if (t >= 0) wins[t]++;
    for (let t = 0; t < seen.length; t++) { if (wins[t] > covers[t] * PEEP) seen[t] = 1; if (covers[t]) tried[t] = 1; }
  }
  for (let turn = 0; turn < 3; turn++) { // too small to be met by any point of the picture: they go with their neighbours, or a dense patch would become a hole
    const shown = new Set();
    for (let t = 0; t < seen.length; t++) if (seen[t]) for (let j = 0; j < 3; j++) shown.add(idx[t * 3 + j]);
    for (let t = 0; t < seen.length; t++) if (!tried[t] && [0, 1, 2].some(j => shown.has(idx[t * 3 + j]))) seen[t] = 1;
  }
  return { ...part, idx: part.idx.filter((_, i) => seen[Math.floor(i / 3)]) };
}

/** The triangles without doubles: some models have every panel twice, once for each side. */
function once({ pos, idx }) {
  const known = new Set(), at = i => pos.subarray(i * 3, i * 3 + 3).join(), out = [];
  for (let k = 0; k < idx.length; k += 3) {
    const id = [at(idx[k]), at(idx[k + 1]), at(idx[k + 2])].sort().join(' ');
    if (!known.has(id)) { known.add(id); out.push(idx[k], idx[k + 1], idx[k + 2]); }
  }
  return Uint32Array.from(out);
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
