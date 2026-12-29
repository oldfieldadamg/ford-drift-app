// The shade in the gaps of the cars: made by tools/car-shade.mjs, drawn by render/materials.js and render/others.js.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { isLamps } from '../src/core/lamp-jobs.js';
import { closeParts, partGeometry, smallGeometry } from '../src/render/car-mesh.js';
import { rayTree } from '../../tools/ray-tree.mjs';

const at = f => new URL(`../data/${f}`, import.meta.url), json = f => JSON.parse(fs.readFileSync(at(f), 'utf8')), bin = f => new Uint8Array(gunzipSync(fs.readFileSync(at(f))));
const cars = fs.readdirSync(at('models/')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));

test('every car has shade for each of its points, and the outside of its body is light', () => {
  for (const id of cars) {
    const meta = json(`models/${id}.json`), light = bin(`models-shade/${id}.shade`), body = meta.parts.findIndex(p => p.name === 'body');
    assert.equal(light.length, meta.parts.filter(p => !isLamps(p.name)).reduce((n, p) => n + p.v, 0), `${id}: run node tools/car-shade.mjs ${id}`);
    const from = meta.parts.slice(0, body).reduce((n, p) => n + p.v, 0), own = light.subarray(from, from + meta.parts[body].v), share = f => own.filter(f).length / own.length;
    assert.ok(share(v => v >> 3 > 24) > 0.05 && share(v => v >> 3 < 10) > 0.05, id);
  }
});

test('the points of a part get their own shade, and a file of another version is left out', () => {
  const id = 'toyota_ae86_trueno', meta = json(`models/${id}.json`), light = bin(`models-shade/${id}.shade`), { buffer } = bin(`models/${id}.bin`).slice();
  const own = meta.parts.filter(p => !isLamps(p.name)), last = own.at(-1), { geometry } = partGeometry(buffer, last), before = own.slice(0, -1).reduce((n, p) => n + p.v, 0);
  closeParts({ [last.name]: geometry }, meta.parts, light.subarray(1));
  assert.equal(geometry.getAttribute('shut'), undefined);
  closeParts({ [last.name]: geometry }, meta.parts, light);
  const shut = geometry.getAttribute('shut');
  assert.equal(shut.count, last.v);
  for (const i of [0, 7, last.v - 1]) assert.equal(shut.getX(i), 255 - light[before + i]);
});

test('small copies carry their shade in their colours', () => {
  for (const id of cars) {
    const meta = json(`models-small/${id}.json`), { buffer } = bin(`models-small/${id}.bin`).slice();
    for (const p of meta.parts.filter(q => !isLamps(q.name))) assert.ok(p.shade >= p.idx + p.t * 12 && p.shade + p.v <= buffer.byteLength, `${id}: run node tools/car-shade.mjs ${id}`);
    const lit = smallGeometry({ meta, buffer }).body.getAttribute('color').array, plain = smallGeometry({ meta: { ...meta, parts: meta.parts.map(({ shade, ...p }) => p) }, buffer }).body.getAttribute('color').array;
    assert.ok(lit.length === plain.length && lit.every((v, i) => v <= plain[i]) && lit.some((v, i) => v < plain[i] / 2), id);
  }
});

test('a ray finds the first triangle, however many there are', () => {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, t = Float32Array.from({ length: 900 }, (_, i) => r() * 10 + (i % 9 > 2 ? 0 : 0.5)), tree = rayTree(t), alone = Array.from({ length: 100 }, (_, i) => rayTree(t.slice(i * 9, i * 9 + 9)));
  for (let k = 0; k < 200; k++) {
    const d = [r() - 0.5, r() - 0.5, r() - 0.5], l = Math.hypot(...d), ray = [r() * 10, r() * 10, r() * 10, ...d.map(v => v / l), 20];
    assert.ok(Math.abs(tree.hit(...ray) - Math.min(...alone.map(o => o.hit(...ray)))) < 1e-9);
  }
  assert.equal(rayTree(new Float32Array(0)).hit(0, 0, 0, 0, 1, 0, 5), 5);
});
