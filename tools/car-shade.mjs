// How much light from all around reaches each point of a car: dark in gaps, arches, grilles, under bumpers and inside. Worked out once here, with rays, and drawn by app/src/render/materials.js and others.js.
//   node tools/car-shade.mjs [id ...]      all cars take about three minutes; --cabin: only the cabins that are files of their own
// Writes app/data/models-shade/<id>.shade (gzipped): one byte for each point of each part, in the order of the model's file. After a car's model has changed, run it again.
// The small copies for the other cars in a race (models-small/) get theirs at the end of their own file, where `shade` in their parts says.
// Upper five bits: the side the point faces, 0 (closed in) to 31 (open). Lower three: its other side, 0 to 7, because imported models are not careful about which side is the front.
import fs from 'node:fs';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { isLamps } from '../app/src/core/lamp-jobs.js';
import { readPart } from '../app/src/core/model.js';
import { addLamps } from './lamps.mjs';
import { rayTree } from './ray-tree.mjs';

const RAYS = 128, REACH = 20, OFF = 0.04, GLASS = 4; // directions; how far something still takes light away, in game units (9 cm each); how far in front of the surface a ray starts
const LARGE = 0.1, INTO = 1.2, SHUT = 0.05; // which triangles count as large (8 cm²), how far into them to look, and what is so dark that something lies on it
const SIDES = Array.from({ length: RAYS }, (_, k) => { const y = 1 - 2 * (k + 0.5) / RAYS, r = Math.sqrt(1 - y * y), a = k * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; }); // evenly around
const at = f => new URL(`../app/data/${f}`, import.meta.url);

/** Triangles of parts as one list of corners. Windows let light in. */
function corners(parts, move = () => [0, 0, 0]) {
  const out = [];
  for (const p of parts) {
    const by = move(p);
    for (let k = 0; k < p.idx.length; k += 3) {
      if (p.mat[p.idx[k]] === GLASS) continue;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) out.push(p.pos[p.idx[k + j] * 3 + i] * p.sc + p.c[i] + by[i]);
    }
  }
  return Float32Array.from(out);
}

/**
 * Light on every point of a part, both sides in one byte. ground: { len, wid }, the shaded road under the car; without it the part is on its own.
 * Between the corners of a triangle the light changes evenly. So on a large one a corner that lies under a badge or a wing's foot would darken half a panel:
 * there it counts how light it is a little way into the triangle, and where something lies on it does not count at all: nobody sees that.
 */
function lightOn(part, tree, ground) {
  const { pos, nor, idx, sc, c } = part, n = part.mat.length, out = new Uint8Array(n).fill(255), sum = new Float32Array(n * 2), weight = new Float32Array(n), at = i => [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]);
  const light = ([x, y, z], i) => {
    let [nx, ny, nz] = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
    const l = Math.hypot(nx, ny, nz) || 1, open = [0, 0], all = [0, 0];
    nx /= l; ny /= l; nz /= l;
    for (const [dx, dy, dz] of SIDES) {
      const dot = dx * nx + dy * ny + dz * nz, side = dot > 0 ? 0 : 1, w = Math.abs(dot), s = dot > 0 ? OFF : -OFF;
      if (w < 0.02) continue;
      const ox = x + nx * s, oy = y + ny * s, oz = z + nz * s;
      let far = tree.hit(ox, oy, oz, dx, dy, dz, REACH);
      if (ground && dy < 0) { const t = Math.max(0, -oy / dy); if (t < far && Math.abs(ox + dx * t) < ground.len / 2 && Math.abs(oz + dz * t) < ground.wid / 2) far = t; }
      open[side] += w * Math.min(1, far / REACH);
      all[side] += w;
    }
    return [open[0] / all[0], open[1] / all[1]];
  };
  const count = (i, [a, b], size) => { if (a < SHUT) size *= 1e-4; sum[i * 2] += a * size; sum[i * 2 + 1] += b * size; weight[i] += size; };
  const small = new Float32Array(n); // the area of the small triangles around each point
  for (let k = 0; k < idx.length; k += 3) {
    const v = [idx[k], idx[k + 1], idx[k + 2]], p = v.map(at), edge = (a, b) => Math.hypot(...p[a].map((x, j) => x - p[b][j])), [e, f, g] = [edge(0, 1), edge(1, 2), edge(2, 0)], h = (e + f + g) / 2;
    const size = Math.sqrt(Math.max(0, h * (h - e) * (h - f) * (h - g))) + 1e-6, mid = [0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j]) / 3);
    v.forEach((i, j) => {
      const way = Math.hypot(...mid.map((x, q) => x - p[j][q]));
      if (size < LARGE) small[i] += size;
      else count(i, light(p[j].map((x, q) => x + (mid[q] - x) * Math.min(0.4, INTO / way)), i), size);
    });
  }
  for (let i = 0; i < n; i++) {
    if (small[i]) count(i, light(at(i), i), small[i]);
    if (weight[i]) out[i] = Math.round(sum[i * 2] / weight[i] * 31) << 3 | Math.round(sum[i * 2 + 1] / weight[i] * 7);
  }
  return out;
}

const read = (folder, id) => {
  const meta = JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`), 'utf8')), raw = zlib.gunzipSync(fs.readFileSync(at(`${folder}/${id}.bin`)));
  meta.parts = meta.parts.filter(p => !isLamps(p.name)); // what shines has no shade
  return { meta, buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) };
};
/** The light on each part of a car, in their order. */
function lightOf({ meta, buffer }) {
  const parts = meta.parts.map(p => readPart(buffer, p)), one = parts.filter(p => p.name !== 'far'); // far: all of a small copy in one piece
  const car = rayTree(corners(one, p => { const w = p.name === 'body' ? null : meta.wheels[+p.name.at(-1)]; return w ? [w.x, w.y, w.z] : [0, 0, 0]; }));
  return parts.map(p => (p.name === 'body' ? lightOn(p, car, meta.dims) : p.name === 'far' ? lightOn(p, rayTree(corners([p])), meta.dims) : lightOn(p, rayTree(corners([p]))))); // a wheel turns, so only what turns with it counts
}

/** A cabin that is a file of its own (app/data/cabins/): all its parts stand in one another's light. */
function cabin(id) {
  const model = read('cabins', id), parts = model.meta.parts.map(p => readPart(model.buffer, p)), hidden = p => /^(shade|lens)/.test(p.name), all = rayTree(corners(parts.filter(p => !hidden(p)))), even = v => { const f = x => 0.16 + 0.84 * x ** 0.75; return Math.round(f((v >> 3) / 31) * 31) << 3 | Math.round(f((v & 7) / 7) * 7); }, bytes = Buffer.concat(parts.map(p => (hidden(p) ? Buffer.alloc(p.mat.length, 255) : Buffer.from(lightOn(p, all).map(even))))); // light also comes back from seats and lining
  fs.writeFileSync(at(`cabins/${id}.shade`), zlib.gzipSync(bytes, { level: 9 }));
  console.log(`${id}, cabin: ${bytes.length} points`);
}

async function shade({ id, onlyCabin }) {
  if (fs.existsSync(at(`cabins/${id}.json`))) cabin(id);
  if (onlyCabin) return;
  const model = read('models', id), all = lightOf(model), bytes = Buffer.concat(all), file = at(`models-shade/${id}.shade`);
  fs.mkdirSync(at('models-shade/'), { recursive: true });
  fs.writeFileSync(file, zlib.gzipSync(bytes, { level: 9 }));
  const seen = [...all[model.meta.parts.findIndex(p => p.name === 'body')]].map(v => v >> 3), share = f => Math.round(seen.filter(f).length / seen.length * 100);
  console.log(`${id}: ${bytes.length} points, ${(fs.statSync(file).size / 1000).toFixed(0)} KB, body ${share(v => v < 10)}% dark, ${share(v => v > 24)}% open`);
  const small = read('models-small', id), light = lightOf(small);
  let end = small.meta.parts[0].shade ?? small.buffer.byteLength; // from the run before
  const packed = Buffer.concat([Buffer.from(small.buffer, 0, end), ...light]);
  small.meta.parts.forEach((p, i) => { p.shade = end; end += light[i].length; });
  fs.writeFileSync(at(`models-small/${id}.bin`), zlib.gzipSync(packed, { level: 9 }));
  fs.writeFileSync(at(`models-small/${id}.json`), JSON.stringify(small.meta) + '\n');
  await addLamps(id); // they stand behind the shade
}

if (isMainThread) {
  const only = process.argv.slice(2).filter(a => a !== '--cabin'), ids = fs.readdirSync(at('models/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(id => !only.length || only.includes(id));
  const next = () => { const id = ids.shift(); if (id) new Worker(fileURLToPath(import.meta.url), { workerData: { id, onlyCabin: process.argv.includes('--cabin') } }).on('exit', next); };
  for (let i = 0; i < Math.min(4, os.cpus().length); i++) next();
} else shade(workerData);
