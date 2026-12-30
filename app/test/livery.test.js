// The F1 car's livery: a picture under the lacquer (render/livery.js), made by tools/rb22.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { Texture } from 'three';
import { isLamps } from '../src/core/lamp-jobs.js';
import { readPart } from '../src/core/model.js';
import { LIVERIES } from '../src/physics/car-data.js';
import { sanitizeLook } from '../src/physics/cars.js';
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
  assert.ok(model.meta.parts.every(p => Number.isInteger(p.uv) || isLamps(p.name)));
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

/** Width and height of a WebP file with lossy pictures (VP8X or VP8). */
const sizeOf = file => {
  const b = fs.readFileSync(file);
  return b.toString('latin1', 12, 16) === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};

test('every livery has its own picture, as large as the first one, and is remembered with the look', () => {
  for (const [id, names] of Object.entries(LIVERIES)) {
    assert.equal(Object.keys(names)[0], 'original');
    for (const livery of Object.keys(names)) {
      const file = at(`models/${id}${livery === 'original' ? '' : `.${livery}`}.webp`);
      assert.ok(fs.statSync(file).size < 1.2e6, livery);
      assert.deepEqual(sizeOf(file), [4096, 2048], livery);
      assert.equal(sanitizeLook({ livery }).livery, livery);
    }
  }
  assert.equal(sanitizeLook({ livery: 'constructor' }).livery, undefined);
  assert.equal(sanitizeLook({ livery: 7 }).livery, undefined);
});

test('another livery takes the place of the first, and the last one chosen stays', async () => {
  const wait = {}, model = { ...read('models'), picture: { width: 4, height: 2, name: 'original', close() {} }, livery: 'original', liveryOf, pictureIn: name => new Promise(done => { wait[name] = () => done({ width: 4, height: 2, name, close() {} }); }) };
  const drawn = materialsFor(model, carMaterials(new Texture(), true)), map = drawn.of(LIVERY).map, now = () => map.image.name;
  const back = drawn.wear('redcow');
  drawn.wear('original');
  wait.redcow(); wait.original?.();
  await back;
  assert.equal(now(), 'original', 'a picture that comes late is not put on');
  const on = drawn.wear('redcow');
  wait.redcow();
  await on;
  assert.equal(now(), 'redcow');
});
