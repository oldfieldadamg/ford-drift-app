// The grown forest of the mountain roads: the same trees at the same places as the simple ones, nothing in the way of a car, and shade that follows the sun.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import woods from '../data/woods.json' with { type: 'json' };
import { createSim } from '../src/physics/sim.js';
import { elevAt } from '../src/physics/terrain.js';
import { trackQuery } from '../src/physics/track.js';
import { CANOPY, CAR_SUN, createCanopy } from '../src/world/canopy.js';
import { createTrees, readTrees } from '../src/render/trees.js';
import { TREE_MOVE } from '../src/world/tree-shader.js';
import { buildWorld } from '../src/world/build/scene.js';
import { underwood } from '../src/world/build/woods.js';

const sim = createSim(data), start = track => { sim.start({ car: 'mustang', track, mode: 'drift' }); return sim.track; };
const reach = Object.fromEntries(woods.kinds.map(k => [k.id, k.reach]));

for (const key of ['haruna', 'irohaup', 'irohadown']) test(`${key}: the full forest changes nothing that a car can hit`, () => {
  const T = start(key), plain = buildWorld({ key, track: T, pad: sim.pad, zones: true }), world = buildWorld({ key, track: T, pad: sim.pad, zones: true, woods: true });
  for (const k of ['solid', 'cones', 'walls', 'trunks']) assert.deepEqual(world[k], plain[k], k);
  assert.equal(plain.trees, undefined);
  const at = new Set(world.trees.filter(t => !t.bush).map(t => `${t.x} ${t.z}`)), half = T.width / 2;
  for (const [x, z] of world.trunks) assert.ok(at.has(`${x} ${z}`), `no tree at the trunk ${x} ${z}`);
  for (const t of world.trees) {
    assert.ok(t.kind in reach && Number.isFinite(t.y) && t.tall > 3 && t.tint.length === 4, JSON.stringify(t));
    const off = trackQuery(sim, T, t.x, t.z, half + 200).d - half;
    assert.ok(off > (t.bush ? 9 : 30), `${t.kind} ${off} from the road`);
    if (!t.bush && off < 190) assert.ok(reach[t.kind] * t.tall < off + 30, `the crown of a ${t.kind} hangs ${reach[t.kind] * t.tall - off} over the road`);
  }
});

test('ferns and grass keep off the road and the foot of the rails', () => {
  const T = start('haruna'), grows = underwood(T, sim.pad), half = T.width / 2;
  let some = 0;
  for (let i = 100; i < 3000; i += 37) for (let off = -half; off < 90; off += 6) {
    const p = T.pts[i], n = T.nrm[i], x = p[0] + n[0] * (half + off), z = p[1] + n[1] * (half + off), it = grows(x, z, 0.4);
    if (!it) continue;
    some++;
    assert.ok(trackQuery(sim, T, x, z, half + 100).d >= half + 15 && it.kind >= 0 && it.kind < 4 && it.high > 0);
  }
  assert.ok(some > 200, `${some}`);
});

test('there is sun and shade on the road, more shade when the sun is low, and none on other tracks', () => {
  const T = start('haruna'), world = buildWorld({ key: 'haruna', track: T, pad: sim.pad, woods: true }), canopy = createCanopy(T, world.trees, (x, y) => elevAt(T, x, y));
  const mean = sun => {
    canopy.sun({ sun });
    let sum = 0, light = 0, dark = 0, n = 0;
    for (let i = 400; i < T.pts.length - 400; i += 900) { const [x, y] = T.pts[i]; for (let k = 0; k < 60; k++) canopy.update({ x, y }, true); for (const v of CANOPY.uCanopy.value.image.data) { sum += v / 255; n++; light += v < 50; dark += v > 200; } assert.ok(CAR_SUN.value >= 0.19 && CAR_SUN.value <= 1); }
    assert.ok(light / n > 0.05 && dark / n > 0.1, `${light / n} in the sun, ${dark / n} in the shade`);
    return sum / n;
  };
  const noon = mean([-0.42, 0.66, -0.6]), low = mean([-0.42, 0.2, -0.6]);
  assert.ok(low > noon + 0.02, `${noon} and ${low}`);
  canopy.dispose();
  assert.equal(CANOPY.uCanopy.value, null, 'or the next track loads the picture again and keeps it');
  createCanopy(start('fair'), undefined).update({ x: 0, y: 0 }, true);
  assert.equal(CANOPY.uWoods.value, 0); assert.equal(CAR_SUN.value, 1);
});

test('a phone gets fewer trees with every leaf', () => {
  const buffer = Uint8Array.from(fs.readFileSync(new URL('../data/woods.bin', import.meta.url))).buffer, trees = createTrees({ trees: () => ({}) }, () => ({ meta: woods, buffer }));
  const list = Array.from({ length: 200 }, (_, i) => ({ x: (i % 20) * 30, y: 0, z: Math.floor(i / 20) * 30, kind: 'cedar', tall: 100, turn: 0, tint: [1, 1, 1, 0] }));
  const real = (set, phone) => { const t = trees.place(list, set, phone), [, close] = t.meshes; t.update({ x: 300, y: 150 }); return Array.from({ length: close.instanceCount }, (_, i) => close.getVisibleAt(i)).filter(Boolean).length; };
  assert.deepEqual([real('woods', false), real('woods', true), real('trees', true)], [56, 26, 52]); // in the park 14 of them whole and the others with a third of the leaves
});

const grown = set => { const meta = JSON.parse(fs.readFileSync(new URL(`../data/${set}.json`, import.meta.url))), { buffer } = Uint8Array.from(fs.readFileSync(new URL(`../data/${set}.bin`, import.meta.url))); return { meta, buffer }; };
test('trees nearby have a trunk: wood has its own colour and never goes through the picture of the leaves', () => {
  for (const file of fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => /^(trees|woods).*\.bin$/.test(f))) {
    const files = grown(file.slice(0, -4));
    readTrees(files).forEach(({ geometry }, k) => {
      const leaf = geometry.getAttribute('leaf'), bunch = geometry.getAttribute('bunch'), { id, bark } = files.meta.kinds[k]; let wood = 0;
      for (let i = 0; i < leaf.count; i++) if (leaf.getW(i) > 0.5) { wood++; assert.ok(bunch.getW(i) === 0 && [bunch.getX(i), bunch.getY(i), bunch.getZ(i)].every((v, q) => Math.abs(v - bark[q]) < 1e-6), `${file} ${id}`); }
      assert.ok(wood > 20 || files.meta.kinds[k].bush || wood === 0, `${file} ${id}: ${wood} points of wood`);
    });
  }
  assert.match(TREE_MOVE, /vLeaf = leaf\.w > 0\.5 \? vec2\(-1\.0\)/); // the test for holes only asks where vLeaf.x >= 0
});
test('two sets of trees on one track each know how far their real shapes reach, and trees behind the camera stay pictures', () => {
  const own = {}, trees = createTrees({ trees: (_, uniforms, what) => { if (what === 'NEAR') own[uniforms.uTreesTo && Object.keys(own).length ? 'cascades' : 'trees'] = uniforms; return {}; } }, set => grown(set === 'trees' ? 'trees' : `trees-${set}`)), crowd = (kind, gap) => Array.from({ length: 900 }, (_, i) => ({ x: (i % 30 - 15) * gap, y: 0, z: (Math.floor(i / 30) - 15) * gap, kind, tall: 100, turn: 0, tint: [1, 1, 1, 0] }));
  const thin = trees.place(crowd('pine', 160), 'trees'), thick = trees.place(crowd('douglasfir', 40), 'cascades'), at = { x: 0, y: 0 }, view = { eye: [0, 40, 0], target: [100, 20, 0] };
  for (const t of [thin, thick]) t.update(at, view);
  const reach = { trees: own.trees.uTreesTo.value.x, cascades: own.cascades.uTreesTo.value.x };
  assert.ok(reach.trees > reach.cascades + 50, JSON.stringify(reach));
  thick.update(at); const round = own.cascades.uTreesTo.value.x;
  assert.ok(reach.cascades > round * 1.25, `${reach.cascades} ahead, ${round} all around`);
});
