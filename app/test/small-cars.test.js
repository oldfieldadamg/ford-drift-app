// What the other cars look like (data/models-small/): up to 7.2 their paint ran into the trim, their tires were torn and bars of light lay across them. Pictures: node tools/rivals/look.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { isLamps } from '../src/core/lamp-jobs.js';
import { readPart } from '../src/core/model.js';
import { simpleModel } from '../src/core/simple-model.js';

const GLASS = 4, at = f => new URL(`../data/${f}`, import.meta.url), ids = fs.readdirSync(at('models-small/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), OPEN = ['redbull_rb22_2026']; // without windows, and with its own tires
const read = (folder, id) => { const meta = JSON.parse(fs.readFileSync(at(`${folder}/${id}.json`))), raw = Uint8Array.from(gunzipSync(fs.readFileSync(at(`${folder}/${id}.bin`)))); return { id, meta, buffer: raw.buffer }; };
const parts = ({ meta, buffer }) => Object.fromEntries(meta.parts.map(p => [p.name, readPart(buffer, p)]));
const point = (p, i) => [0, 1, 2].map(k => p.pos[i * 3 + k] * p.sc + p.c[k]);
const triangles = p => Array.from({ length: p.idx.length / 3 }, (_, t) => [0, 1, 2].map(j => p.idx[t * 3 + j]));
const size = (p, t) => { const [a, b, c] = t.map(i => point(p, i)), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]); return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; };
const glass = p => triangles(p).filter(t => p.mat[t[0]] === GLASS).reduce((sum, t) => sum + size(p, t), 0);
/** How far a tire reaches in the direction where it reaches least, against its radius: 24 directions. */
function round(p, r) {
  const far = new Float32Array(24);
  for (const t of triangles(p)) for (let j = 0; j < 3; j++) { const [a, b] = [point(p, t[j]), point(p, t[(j + 1) % 3])]; for (let k = 0; k <= 4; k++) { const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4, s = Math.floor((Math.atan2(y, x) / Math.PI / 2 + 1) * 24) % 24; far[s] = Math.max(far[s], Math.hypot(x, y)); } }
  return Math.min(...far) / r;
}
function check(id, model) {
  const all = parts(model), long = model.meta.dims.len;
  for (const [name, p] of Object.entries(all)) {
    for (const t of triangles(p)) assert.ok(t.every(i => p.mat[i] === p.mat[t[0]] && [0, 1, 2].every(k => p.col[i * 3 + k] === p.col[t[0] * 3 + k])) || isLamps(name), `${id}, ${name}: a triangle between two materials or colors`);
    if (!/^wheel/.test(name)) for (const i of p.idx) assert.ok(Math.abs(point(p, i)[0]) < long * 0.56, `${id}, ${name}: a point far outside the car`);
  }
  return all;
}

test('paint, glass and trim keep to themselves, tires are round and windows are there', () => {
  for (const id of ids) {
    const small = read('models-small', id), all = check(id, small);
    if (OPEN.includes(id)) continue;
    small.meta.wheels.forEach((w, i) => { const r = round(all[`wheel${i}`], w.r); assert.ok(r > 0.93 && r < 1.05, `${id}, wheel ${i}: ${r.toFixed(2)} of its radius`); });
    const [near, far] = [glass(all.body), glass(all.far)];
    assert.ok(near > 150 && far > near * 0.8 && far < near * 1.25, `${id}: ${near.toFixed(0)} and ${far.toFixed(0)} of glass`);
  }
});

test('a lamp is where it belongs: no bar of light across the car', () => {
  for (const id of ids) for (const p of Object.values(parts(read('models-small', id))).filter(p => isLamps(p.name))) for (const t of triangles(p)) {
    const q = t.map(i => point(p, i)), most = Math.max(...[0, 1, 2].map(j => Math.hypot(...q[j].map((v, k) => v - q[(j + 1) % 3][k]))));
    assert.ok(most < 8, `${id}, ${p.name}: ${most.toFixed(1)} units long`);
  }
});

test('a car the player made gets its small copy in the browser the same way', async () => {
  await MeshoptSimplifier.ready;
  const { meta, buffer } = read('models', 'nissan_silvia_s13_1992'), all = check('own car', simpleModel({ meta, buffer }, MeshoptSimplifier, { points: 320 })); // without an id: nobody knows its tires
  assert.ok(all.body.idx.length / 3 < 9500 && all.far.idx.length / 3 < 3500 && glass(all.far) > 150);
});
