// What a surface is made of is a number at each point of it, and the shaders round it instead of taking it `flat` (shader-numbers.test.js says why). So it has to be the same at all three points of a triangle, or a strip of something else shines through between two materials.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { CLOTH_FROM } from '../src/core/cloth-kinds.js';
import { farther, pieceGeometry, smallGeometry } from '../src/render/car-mesh.js';
import { GLASS, METAL, PAINT, PLAIN } from '../src/render/materials.js';

const DATA = new URL('../data/', import.meta.url);
const read = file => { const b = readFileSync(new URL(file, DATA)), all = b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b; return all.buffer.slice(all.byteOffset, all.byteOffset + all.length); };
const cars = folder => readdirSync(new URL(folder, DATA)).filter(f => f.endsWith('.json')).map(f => ({ name: f, meta: JSON.parse(readFileSync(new URL(folder + f, DATA))), buffer: read(folder + f.replace('.json', '.bin')) })).filter(c => c.meta.parts);
/** The triangles whose points differ: how often which kinds meet. */
const meets = (index, kind) => { const out = {}; for (let i = 0; i < index.length; i += 3) { const s = new Set([kind[index[i]], kind[index[i + 1]], kind[index[i + 2]]]); if (s.size > 1) { const k = [...s].sort((a, b) => a - b).join(); out[k] = (out[k] || 0) + 1; } } return out; };

test('leather, carpet and metal of a cabin never share a triangle', () => {
  let fine = 0;
  for (const folder of ['cabins/', 'models/']) for (const { name, meta, buffer } of cars(folder)) for (const p of meta.parts) {
    const kind = new Uint8Array(buffer, p.mat, p.v), index = new Uint32Array(buffer, p.idx, p.t * 3);
    if (!kind.some(k => k >= CLOTH_FROM)) continue;
    fine++;
    const both = Object.keys(meets(index, kind)).filter(k => k.split(',').some(n => n >= CLOTH_FROM));
    assert.deepEqual(both, [], `${name} ${p.name}`);
  }
  assert.ok(fine > 8, `${fine} parts with fine surfaces`);
});

test('nor do the parts of the driver', () => {
  const meta = JSON.parse(readFileSync(new URL('driver/driver.json', DATA))), files = [read('driver/driver.bin'), read('driver/driver-near.bin')];
  let sorted = 0;
  const look = o => { if (!o || typeof o !== 'object') return; if (Number.isInteger(o.kind) && Number.isInteger(o.idx)) { const b = files[o.near ? 1 : 0]; sorted++; assert.deepEqual(meets(new Uint16Array(b, o.idx, o.t * 3), new Uint8Array(b, o.kind, o.v)), {}); } else Object.values(o).forEach(look); };
  look(meta);
  assert.ok(sorted > 0);
});

test('in the shapes of other cars only surfaces meet that have a share of their own in others.js', () => {
  const alone = new Set([PLAIN, PAINT, GLASS, METAL, 11, 12, 16]); // from METAL to the lamps all count as PLAIN there
  for (const [folder, shape] of [['models-small/', smallGeometry], ['traffic/', smallGeometry], ['parked/', pieceGeometry]]) for (const car of cars(folder)) {
    const parts = shape(car); if (parts.far) parts.farther = farther(parts.far);
    for (const [part, g] of Object.entries(parts)) for (const k of Object.keys(meets(g.getIndex().array, g.getAttribute('kind').array))) assert.ok(k.split(',').every(n => alone.has(+n)), `${folder}${car.name} ${part}: ${k}`);
  }
});
