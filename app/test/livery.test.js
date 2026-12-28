// The F1 car's livery: a picture under the lacquer (render/livery.js), made by tools/rb22.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { Texture } from 'three';
import { readPart } from '../src/core/model.js';
import { materialsFor } from '../src/render/car-pictures.js';
import { LIVERY, LOGO, liveryOf } from '../src/render/livery.js';
import { PAINT, PICTURE, PLAIN, carMaterials } from '../src/render/materials.js';

const ID = 'redbull_rb22_2026', at = f => new URL(`../data/${f}`, import.meta.url);
const read = folder => { const meta = JSON.parse(fs.readFileSync(at(`${folder}/${ID}.json`), 'utf8')), raw = zlib.gunzipSync(fs.readFileSync(at(`${folder}/${ID}.bin`))); return { id: ID, meta, buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) }; };
const triangles = (p, m) => p.idx.reduce((n, i) => n + (p.mat[i] === m), 0) / 3;

test('the F1 car has its livery and logos as a picture, and its small copy does without', () => {
  const model = read('models'), body = readPart(model.buffer, model.meta.parts.find(p => p.name === 'body')), small = read('models-small');
  assert.ok(model.meta.picture && model.meta.livery);
  assert.ok(fs.statSync(at(`models/${ID}.webp`)).size < 1.2e6);
  assert.ok(triangles(body, LIVERY) > 20000 && triangles(body, LOGO) > 5000);
  assert.ok(model.meta.parts.every(p => Number.isInteger(p.uv)));
  assert.ok(model.meta.parts.reduce((n, p) => n + p.t, 0) < 125000);
  for (const p of small.meta.parts) {
    const part = readPart(small.buffer, p);
    for (const m of [PICTURE, LIVERY, LOGO]) assert.equal(triangles(part, m), 0, `${p.name} has material ${m}, which others.js does not know`);
  }
  assert.ok(triangles(readPart(small.buffer, small.meta.parts.find(p => p.name === 'body')), PAINT) > 2000, 'a rival has its own colour');
});

test('livery and logos are lacquered, follow the paint and need the picture', () => {
  const kinds = carMaterials(new Texture(), true), model = { ...read('models'), picture: { width: 4, height: 2 }, liveryOf }, drawn = materialsFor(model, kinds), livery = drawn.of(LIVERY), logo = drawn.of(LOGO);
  assert.equal(livery.clearcoat, 1);
  assert.ok(logo.transparent && !logo.depthWrite && !livery.transparent);
  assert.equal(livery.map, logo.map);
  assert.equal(drawn.of(LIVERY), livery, 'made once');
  kinds.dress({ paint: '#c81428', look: { stripe: 'none', sW: 1, sCol: '#ffffff' }, size: model.meta.dims, body: model.meta.parts[0] });
  assert.equal(livery.color.getHexString(), 'c81428');
  const env = new Texture();
  kinds.setEnv(env);
  assert.equal(livery.envMap, env);
  assert.equal(materialsFor({ ...model, picture: undefined }, kinds).of(LIVERY), kinds[PLAIN], 'without its picture the points have plain colours');
});
