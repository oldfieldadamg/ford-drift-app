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
import { corners, lightOf, lightOn } from './car-light.mjs';
import { rayTree } from './ray-tree.mjs';

const at = f => new URL(`../app/data/${f}`, import.meta.url);

const read = (folder, id) => {
  const meta = JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`), 'utf8')), raw = zlib.gunzipSync(fs.readFileSync(at(`${folder}/${id}.bin`)));
  meta.parts = meta.parts.filter(p => !isLamps(p.name)); // what shines has no shade
  return { meta, buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) };
};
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
  await shadeSmall(id);
}

/** The same for its small copy, and its lamps. */
export async function shadeSmall(id) {
  const small = read('models-small', id), light = lightOf(small);
  let end = small.meta.parts[0].shade ?? small.buffer.byteLength; // from the run before
  const packed = Buffer.concat([Buffer.from(small.buffer, 0, end), ...light]);
  small.meta.parts.forEach((p, i) => { p.shade = end; end += light[i].length; });
  fs.writeFileSync(at(`models-small/${id}.bin`), zlib.gzipSync(packed, { level: 9 }));
  fs.writeFileSync(at(`models-small/${id}.json`), JSON.stringify(small.meta) + '\n');
  await addLamps(id); // they stand behind the shade
}

const called = process.argv[1] === fileURLToPath(import.meta.url);
if (called && isMainThread) {
  const only = process.argv.slice(2).filter(a => a !== '--cabin'), ids = fs.readdirSync(at('models/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(id => !only.length || only.includes(id));
  const next = () => { const id = ids.shift(); if (id) new Worker(fileURLToPath(import.meta.url), { workerData: { shade: true, id, onlyCabin: process.argv.includes('--cabin') } }).on('exit', next); };
  for (let i = 0; i < Math.min(4, os.cpus().length); i++) next();
} else if (!isMainThread && workerData?.shade) shade(workerData);
