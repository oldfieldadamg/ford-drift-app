// The photographed surfaces and the generated rocks: the files fit what the shader reads, and new rocks move nothing else.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { mulberry } from '../src/physics/util.js';
import { MeshB } from '../src/world/build/mesh.js';
import { LOOK } from '../src/world/build/regions.js';
import { rockShape } from '../src/world/build/rock.js';
import { PHOTO_HEAD, PHOTO_LOOK } from '../src/world/photo-shader.js';
import { LAYERS, SIDE } from '../src/world/photos.js';

const OWN = JSON.parse(fs.readFileSync(new URL('../data/surfaces.json', import.meta.url)));

/** Width and height of a lossy webp. */
function size(file) {
  const b = fs.readFileSync(new URL(`../data/${file}`, import.meta.url));
  assert.equal(b.toString('latin1', 12, 16), 'VP8 ');
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

test('both pictures have one square for every surface, and the download stays small', () => {
  for (const f of ['photos.webp', 'reliefs.webp']) {
    assert.deepEqual(size(f), [SIDE, SIDE * LAYERS.length]);
    assert.ok(fs.statSync(new URL(`../data/${f}`, import.meta.url)).size < 900e3);
  }
  for (const l of LAYERS) assert.ok(l.metres > 0.5 && l.metres < 30, l.name);
});

test('surfaces of single regions: colour above slopes, each in the place of one of the usual ones, and no region asks for two in one place', () => {
  for (const [name, { place, metres }] of Object.entries(OWN)) {
    assert.deepEqual(size(`surfaces/${name}.webp`), [SIDE, SIDE * 2]);
    assert.ok(LAYERS.some(l => l.name === place), name);
    assert.ok(metres > 0.5 && metres < 30, name);
  }
  for (const [region, { photos = [] }] of Object.entries(LOOK)) {
    const places = photos.map(name => OWN[name]?.place);
    assert.ok(!places.includes(undefined), region);
    assert.equal(new Set(places).size, places.length, region);
    assert.ok(photos.reduce((sum, name) => sum + fs.statSync(new URL(`../data/surfaces/${name}.webp`, import.meta.url)).size, 0) < 500e3, region);
  }
});

test('README.md names every photo that is used', () => {
  const read = f => fs.readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8'), used = [...read('tools/photos.py').matchAll(/dict\(name='\w+',(?: place='\w+',)? id='(\w+)'/g)].map(m => m[1]).filter(id => id !== 'own'), credits = read('README.md');
  assert.equal(used.length, LAYERS.length + Object.keys(OWN).length - 1); // the snow is our own
  for (const id of used) assert.ok(credits.includes(`polyhaven.com/a/${id})`), id);
});

test('the shader asks for no surface that is missing', () => assert.ok(!/undefined|NaN/.test(PHOTO_HEAD + PHOTO_LOOK)));

test('a rock takes as many random numbers as the ball it replaces, and is recorded alike', () => {
  for (const seg of [5, 6, 7]) {
    const count = { a: 0, b: 0 }, counted = k => { const r = mulberry(3); return () => { count[k]++; return r(); }; }, recs = [];
    for (const [k, material] of [['a', 9], ['b', 0]]) { const rec = { b: [], c: [] }, m = new MeshB(rec); m.blob(10, 1, 20, 6, 4, 5, seg, [0.5, 0.5, 0.5], material, counted(k)); recs.push(rec); assert.ok(m.a.length > 0 && m.a.every(Number.isFinite)); }
    assert.equal(count.a, count.b);
    assert.deepEqual(recs[0], recs[1]);
  }
});

test('rocks are about as wide as what cars bump into, and look outwards', () => {
  for (const layered of [false, true]) for (let k = 0; k < 5; k++) for (const fine of [1, 2]) {
    const { points, normals, faces } = rockShape(k, layered, fine), wide = Math.max(...points.map(p => Math.hypot(p[0], p[2])));
    assert.ok(wide > 0.9 && wide < 1.7, `${k} ${layered}: ${wide}`);
    assert.ok(faces.length < 330);
    const out = points.filter((p, i) => p[0] * normals[i][0] + p[1] * normals[i][1] + p[2] * normals[i][2] > 0).length;
    assert.ok(out / points.length > 0.97);
  }
});
