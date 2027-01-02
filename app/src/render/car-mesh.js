// Turns the packed car files in app/data/models/ into three.js geometry. The layout is described in core/model.js.
import { BufferAttribute, BufferGeometry } from 'three';
import { readPart } from '../core/model.js';
import { CLOTH_FROM } from '../core/cloth-kinds.js';
import { isLamps } from '../core/lamp-jobs.js';
import { COAT, LIGHT, LINEAR, PAINT, PLAIN, TAIL } from './materials.js';

const LACQUERED = new Set([PAINT, COAT]);

/**
 * The files hold directions in steps of half a degree, which lacquer mirrors as jagged edges. Of all directions that round to the ones in the file, this takes the smoothest: each moves towards those beside it, by half a step at most. Only for paint.
 * nor: Int8Array, idx: the points of the triangles, kind: the material of each point. Returns an Int16Array.
 */
export function finer(nor, idx, kind, rounds = 6) {
  const list = []; for (let i = 0; i < idx.length; i += 3) if (LACQUERED.has(kind[idx[i]])) list.push(idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3);
  if (!list.length) return nor;
  const now = Float32Array.from(nor), sum = new Float32Array(nor.length), count = new Uint8Array(nor.length / 3), beside = Uint32Array.from(list), CREASE = 14; // steps: 6 degrees or more between two points is a bend that is meant
  for (let round = 0; round < rounds; round++) {
    sum.fill(0); count.fill(0);
    for (let i = 0; i < beside.length; i += 3) for (let k = 0; k < 3; k++) {
      const a = beside[i + k], b = beside[i + (k + 1) % 3];
      if (Math.abs(nor[a] - nor[b]) + Math.abs(nor[a + 1] - nor[b + 1]) + Math.abs(nor[a + 2] - nor[b + 2]) > CREASE) continue;
      for (let j = 0; j < 3; j++) { sum[a + j] += now[b + j]; sum[b + j] += now[a + j]; }
      count[a / 3]++; count[b / 3]++;
    }
    for (let i = 0; i < nor.length; i++) { const n = count[i / 3 | 0]; if (n > 2) now[i] = Math.max(nor[i] - 0.5, Math.min(nor[i] + 0.5, now[i] * 0.3 + sum[i] / n * 0.7)); }
  }
  return Int16Array.from(now, v => Math.max(-32767, Math.min(32767, Math.round(v * 258))));
}

/** One part as indexed geometry with the packed number types kept: one group per material. Place it with place(). keep(triangle): only some of it. */
export function partGeometry(buffer, part, keep) {
  const { v, t } = part, position = new Int16Array(buffer, part.pos, v * 3);
  const source = new Uint32Array(buffer, part.idx, t * 3), kind = new Uint8Array(buffer, part.mat, v);
  if (source.some(i => i >= v)) throw new Error(`Corrupt mesh: ${part.name}`);
  const lists = new Map();
  for (let i = 0; i < t; i++) {
    if (keep && !keep(i)) continue;
    const m = Math.min(kind[source[i * 3]], CLOTH_FROM); // fine surfaces are one material, see cloth.js, and so are lamps, see core/lamp-jobs.js
    if (!lists.has(m)) lists.set(m, []);
    lists.get(m).push(i);
  }
  const size = [...lists.values()].reduce((n, l) => n + l.length * 3, 0), index = v > 65535 ? new Uint32Array(size) : new Uint16Array(size);
  const geometry = new BufferGeometry(), materials = [];
  let at = 0;
  for (const [m, tris] of lists) {
    geometry.addGroup(at, tris.length * 3, materials.length);
    materials.push(m);
    for (const i of tris) { index.set(source.subarray(i * 3, i * 3 + 3), at); at += 3; }
  }
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(finer(new Int8Array(buffer, part.nor, v * 3), source, kind), 3, true));
  geometry.setAttribute('color', new BufferAttribute(Uint16Array.from(new Uint8Array(buffer, part.col, v * 3), c => LINEAR[c]), 3, true));
  if (Number.isInteger(part.uv)) geometry.setAttribute('uv', new BufferAttribute(new Uint16Array(buffer, part.uv, v * 2), 2, true));
  if (lists.has(CLOTH_FROM)) geometry.setAttribute('kind', new BufferAttribute(kind, 1));
  geometry.setIndex(new BufferAttribute(index, 1));
  return { geometry, materials };
}

/** Gives the parts the shade in their gaps, once it has been loaded. geometries: { [part's name]: from partGeometry() }, light: a byte for each point of all parts, see tools/car-shade.mjs. */
export function closeParts(geometries, parts, light) {
  parts = parts.filter(p => !isLamps(p.name)); // they shine by themselves
  if (light.length !== parts.reduce((n, p) => n + p.v, 0)) return; // of another version of the model
  let at = 0;
  for (const { name, v } of parts) { geometries[name]?.setAttribute('shut', new BufferAttribute(light.subarray(at, at + v).map(b => 255 - b), 1)); at += v; }
}

/** The packed positions are whole numbers; the mesh's own scale and position make them game units. */
export function place(mesh, part) {
  mesh.scale.setScalar(part.sc);
  mesh.position.set(...part.c);
  return mesh;
}

/** A coarse copy that only casts the shadow: points in the same small cube become one. without: a material to leave out. */
export function shadowGeometry({ geometry, materials }, part, cube = 1, without) {
  const p = geometry.getAttribute('position').array, index = geometry.getIndex().array, cell = cube / part.sc;
  const first = new Map(), key = i => (Math.round(p[i * 3] / cell) + 512) * 1048576 + (Math.round(p[i * 3 + 1] / cell) + 512) * 1024 + Math.round(p[i * 3 + 2] / cell) + 512;
  const merged = Array.from({ length: p.length / 3 }, (_, i) => { const k = key(i); if (!first.has(k)) first.set(k, i); return first.get(k); });
  const out = [], seen = new Set();
  for (const { start, count, materialIndex } of geometry.groups) if (materials[materialIndex] !== without) for (let i = start; i < start + count; i += 3) {
    const [a, b, c] = [merged[index[i]], merged[index[i + 1]], merged[index[i + 2]]];
    if (a === b || b === c || a === c) continue;
    const id = [a, b, c].sort((x, y) => x - y).join();
    if (!seen.has(id)) { seen.add(id); out.push(a, b, c); }
  }
  const coarse = new BufferGeometry();
  coarse.setAttribute('position', geometry.getAttribute('position'));
  coarse.setIndex(out);
  return coarse;
}

/** Geometry for others.js, in game units and with what each point is made of. parts: from readPart(), move: where each one goes, bare: only the shade, for cars with a skin (skins.js). */
function solid(parts, move = () => [0, 0, 0], bare = false) {
  const total = parts.reduce((n, p) => n + p.mat.length, 0), position = new Float32Array(total * 3), normal = new Int8Array(total * 3), color = new Uint16Array(total * 3), kind = new Uint8Array(total), index = [];
  let from = 0;
  for (const p of parts) {
    const by = move(p);
    p.pos.forEach((v, i) => { position[from * 3 + i] = v * p.sc + p.c[i % 3] + by[i % 3]; });
    const sides = i => { const [front, back] = [(p.light[i] >> 3) / 28, (p.light[i] & 7) / 6.3]; return p.mat[i] === PAINT && back > front + 0.2 ? back : front; }; // some panels face inwards in their files (the GT500's fenders): then the lighter side is the one people see
    const open = i => (p.light ? 0.12 + 0.88 * Math.min(1, sides(i)) : 1); // the shade in gaps and arches, see tools/car-shade.mjs
    p.col.forEach((v, i) => { const k = i / 3 | 0; color[from * 3 + i] = (bare || p.mat[k] === PAINT ? 65535 : LINEAR[v]) * open(k); }); // paint has the colour of the car, here is only its shade
    normal.set(p.nor, from * 3);
    kind.set(p.mat, from);
    for (const i of p.idx) index.push(from + i);
    from += p.mat.length;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3, true));
  g.setAttribute('color', new BufferAttribute(color, 3, true));
  g.setAttribute('kind', new BufferAttribute(kind, 1));
  g.setIndex(index);
  return g;
}

const lit = (buffer, p) => ({ ...readPart(buffer, p), light: Number.isInteger(p.shade) && new Uint8Array(buffer, p.shade, p.v) });
/** A small copy (core/simple-model.js) as geometry: { body, wheel0..., far }. */
export const smallGeometry = ({ meta, buffer, skin }) => {
  const of = name => meta.parts.filter(p => p.name === name).map(p => lit(buffer, p)), lamps = { body: of('lamps'), far: of('lampsfar') };
  return Object.fromEntries(meta.parts.filter(p => !isLamps(p.name)).map(p => {
    const g = solid([...of(p.name).map(q => (lamps[p.name]?.length ? unlit(q) : q)), ...lamps[p.name] || []], undefined, !!skin);
    skin?.dress(g, p.name, meta);
    return [p.name, g];
  }));
};
/** The pieces of a car for a full parking lot (tools/parked/make.mjs) as geometry: { body0, hood0, wheel0 ... }. Its skin goes over body and hood, the rest has colours of its own, and so has a cover (`cloth`). */
export const pieceGeometry = ({ meta, buffer, skin }) => Object.fromEntries(meta.parts.map(p => {
  const worn = skin && !meta.cloth && /^(body|hood)/.test(p.name), g = solid([lit(buffer, p)], undefined, !!worn);
  if (worn) skin.dress(g, p.name, meta); else skin?.none(g);
  return [p.name, g];
}));
/** What shines is a part of its own: these are only lenses. */
const unlit = p => ({ ...p, mat: p.mat.map(m => (m === LIGHT || m === TAIL ? PLAIN : m)) });

/** An even simpler shape for far away, from a small copy's 'far': points of the same material in the same cube become one, in their middle. */
export function farther(geometry, cube = 2.6) {
  const p = geometry.getAttribute('position').array, kind = geometry.getAttribute('kind').array, index = geometry.getIndex().array, first = new Map(), seen = new Set(), out = [], into = new Int32Array(kind.length), sum = new Float32Array(kind.length * 4);
  for (let i = 0; i < kind.length; i++) {
    const [x, y, z] = [0, 1, 2].map(k => p[i * 3 + k]), key = `${[x, y, z].map(v => Math.round(v / cube))} ${kind[i]}`, f = first.get(key) ?? i;
    first.set(key, into[i] = f); [x, y, z, 1].forEach((v, k) => { sum[f * 4 + k] += v; });
  }
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map(k => into[index[i + k]]), id = [...t].sort((a, b) => a - b).join();
    if (new Set(t).size === 3 && !seen.has(id)) { seen.add(id); out.push(...t); }
  }
  const g = geometry.clone().setIndex(out), at = g.getAttribute('position').array;
  for (const f of first.values()) for (let k = 0; k < 3; k++) at[f * 3 + k] = sum[f * 4 + k] / sum[f * 4 + 3];
  return g;
}

/** Its body and wheels in one piece. */
export const mergedGeometry = ({ meta, buffer }) => solid(meta.parts.filter(p => p.name !== 'far' && p.name !== 'tiny' && p.name !== 'lampsfar').map(p => lit(buffer, p)), p => {
  const w = p.name === 'body' || isLamps(p.name) ? undefined : meta.wheels[+p.name.slice(5)];
  return w ? [w.x, w.y, w.z] : [0, 0, 0];
});
