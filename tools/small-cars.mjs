// Makes the small copies of the cars again (app/data/models-small/: opponents, friends, ghosts) from the models as they are in app/data/models/, after a change to app/src/core/simple-model.js:
//   node tools/small-cars.mjs [id ...]     about 10 s a car, four at once; with their shade and lamps. Then tools/squeeze.py for them, and look at them: node tools/rivals/look.mjs
// The F1 car's small copy needs its maker's file (tools/rb22.mjs: without logos and in the player's paint). Here its near body stays as it is, and the rest is made from that, a little less each time: start from the one in git.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { simpleModel } from '../app/src/core/simple-model.js';
import { shadeSmall } from './car-shade.mjs';

const at = f => new URL(`../app/data/${f}`, import.meta.url), FROM_SMALL = ['redbull_rb22_2026'];

async function make(id) {
  const folder = FROM_SMALL.includes(id) ? 'models-small' : 'models', meta = JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`))), raw = Uint8Array.from(gunzipSync(fs.readFileSync(at(`${folder}/${id}.bin`)))), time = Date.now();
  await MeshoptSimplifier.ready;
  const small = simpleModel({ id, meta, buffer: raw.buffer }, MeshoptSimplifier, FROM_SMALL.includes(id) ? { near: Infinity } : {});
  fs.writeFileSync(at(`models-small/${id}.bin`), gzipSync(new Uint8Array(small.buffer), { level: 9 }));
  fs.writeFileSync(at(`models-small/${id}.json`), JSON.stringify(small.meta) + '\n');
  await shadeSmall(id);
  console.log(`${id}: ${small.meta.parts.map(p => `${p.name} ${p.t}`).join(', ')}, ${(fs.statSync(at(`models-small/${id}.bin`)).size / 1000).toFixed(0)} KB, ${((Date.now() - time) / 1000).toFixed(0)} s`);
}

if (isMainThread) {
  const only = process.argv.slice(2), ids = fs.readdirSync(at('models/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).filter(id => !only.length || only.includes(id));
  const next = () => { const id = ids.shift(); if (id) new Worker(fileURLToPath(import.meta.url), { workerData: { id } }).on('exit', next); };
  for (let i = 0; i < 4; i++) next();
} else if (workerData?.id) make(workerData.id);
