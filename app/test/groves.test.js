// Grown trees on the tracks in the plain (world/build/groves.js): what a car can hit stays the same, and nothing grows on the road or through a building.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import fs from 'node:fs';
import { filesFor, isDirt, TRACKS } from '../src/core/choose.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { roadQuery, trackQuery } from '../src/physics/track.js';
import * as countryside from '../src/world/build/countryside.js';
import { hasGroves, meadow, sortOf } from '../src/world/build/groves.js';
import { buildWorld } from '../src/world/build/scene.js';
import { createCanopy, CANOPY } from '../src/world/canopy.js';
import { setFor } from '../src/world/grown.js';
import { REGION } from '../src/world/region.js';
import { THEMES } from '../src/world/themes.js';

const sim = createSim(data), start = track => { sim.start({ car: isDirt(track) ? 'f150_raptor_r' : 'mustang', track, mode: 'drift' }); return sim.track; };
const json = name => JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const kindsOf = set => new Set(json(set === 'trees' ? set : `trees-${set}`).kinds.map(k => k.id)), dressing = key => (REGION[key] || TRACKS[key] && filesFor(key).survey && key !== 'ebisuminami' ? { dressed: { country: json(`venues/${key}`).country }, countryside } : {}), same = ['solid', 'cones', 'walls', 'trunks', 'objects'];

for (const key of ['fair', 'spa', 'zandvoort', 'ddc', 'ebisukita', 'dirttest', 'offroad', 'motorlandsp', 'drag', 'river']) test(`${key}: groves change nothing that a car can hit`, () => {
  const T = start(key), groves = setFor(T.theme, key), kinds = kindsOf(groves), plain = buildWorld({ key, track: T, pad: sim.pad, zones: true, ...dressing(key) }), world = buildWorld({ key, track: T, pad: sim.pad, zones: true, groves, ...dressing(key) }), half = T.width / 2;
  for (const k of same) assert.deepEqual(world[k], plain[k], k);
  assert.deepEqual(world.woods, plain.woods);
  assert.equal(world.grown, groves);
  assert.ok(world.trees.length > 100, `${world.trees.length}`);
  const solid = new Set(world.solid.c.concat(world.woods || [], world.trunks).map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`));
  let soft = 0;
  for (const t of world.trees) {
    assert.ok(kinds.has(t.kind) && Number.isFinite(t.y) && t.tall > 3 && t.tall < 320 && t.tint.length === 4, JSON.stringify(t));
    if (t.bush || solid.has(`${t.x.toFixed(1)} ${t.z.toFixed(1)}`)) continue;
    soft++;
    assert.ok(T.circuit && roadQuery(null, T, t.x, t.z, 3400).d - half >= 2999 || trackQuery(sim, T, t.x, t.z, half + 400).d - half > 335, 'a tree that a car could drive through, near the road');
  }
  if (T.pad || T.course) assert.equal(soft, 0); // people drive everywhere there
  const city = world.city?.b || [0, 0]; // drawn nowhere, see leaveOutCity()
  for (const [x, z, hx, hz] of world.solid.b.filter((_, i) => i < city[0] || i >= city[1])) for (const t of world.trees) assert.ok(solid.has(`${t.x.toFixed(1)} ${t.z.toFixed(1)}`) || Math.hypot(t.x - x, t.z - z) > Math.min(hx, hz), 'a tree inside a building');
});

test('MotorLand SP: the same walls and trunks with grown trees, and none on the asphalt', () => {
  const T = start('motorland'), dressed = { dressed: json('venues/motorland'), countryside }, plain = buildWorld({ key: 'motorland', track: T, pad: sim.pad, ...dressed }), world = buildWorld({ key: 'motorland', track: T, pad: sim.pad, groves: 'japan', ...dressed }), kinds = kindsOf('japan');
  for (const k of same) assert.deepEqual(world[k], plain[k], k);
  assert.ok(world.trees.length > 1500, `${world.trees.length}`);
  for (const t of world.trees) assert.ok(kinds.has(t.kind) && (t.bush ? roadQuery(null, T, t.x, t.z, 900).d > 60 : edgeAt(T, t.x, t.z) > 30 || edgeAt(T, t.x, t.z) > -10 && roadQuery(null, T, t.x, t.z, 900).d > 200), `${t.kind} ${edgeAt(T, t.x, t.z)} at ${t.x} ${t.z}`);
});

test('grass keeps off the road, the run-off and the gravel', () => {
  const T = start('suzuka'), { free } = buildWorld({ key: 'suzuka', track: T, pad: sim.pad, groves: 'japan', ...dressing('suzuka') }), grows = meadow(T, sim.pad, free, THEMES.fair.ground), half = T.width / 2;
  let some = 0;
  for (let i = 0; i < T.pts.length; i += 41) for (let off = -half; off < 320; off += 9) {
    const p = T.pts[i], n = T.nrm[i], x = p[0] + n[0] * (half + off), z = p[1] + n[1] * (half + off);
    if (!grows(x, z, 0.2)) continue;
    some++;
    assert.ok(trackQuery(sim, T, x, z, half + 330).d >= half + 99);
  }
  assert.ok(some > 500, `${some}`);
});

test('Ebisu Minami: the same walls and trunks with grown trees, and none on the asphalt', () => {
  const T = start('ebisuminami'), plain = buildWorld({ key: 'ebisuminami', track: T, pad: sim.pad }), world = buildWorld({ key: 'ebisuminami', track: T, pad: sim.pad, woods: true });
  for (const k of same) assert.deepEqual(world[k], plain[k], k);
  for (const t of world.trees) assert.ok(edgeAt(T, t.x, t.z) > 30, `${t.kind} ${edgeAt(T, t.x, t.z)}`);
});

test('every track with trees loads the files of its country', () => {
  for (const key of Object.keys(TRACKS)) { const T = start(key), set = key === 'endlessrockies' ? 'rockies' : T.park || T.endless ? 'trees' : key === 'rocktrail' ? undefined : setFor(T.theme, key); assert.equal(filesFor(key).growth, set, key); }
  assert.ok(!hasGroves('city') && !hasGroves('touge'));
});

test('every region has the trees and bushes that its tracks ask for, and their shares add up to one', () => {
  const asks = [...Object.entries(REGION).map(([key, set]) => [set, countryside.GROVES[json(`venues/${key}`).country]]), ...['fair', 'ddc', 'ridge'].map(t => ['michigan', sortOf(t)]), ['trees', sortOf('dirt')]];
  for (const [set, sort] of asks) for (const list of [sort.kinds, sort.bushes]) {
    for (const [id] of list) assert.ok(kindsOf(set).has(id), `${set}: ${id}`);
    assert.ok(Math.abs(list.reduce((v, k) => v + k[1], 0) - 1) < 1e-9, `${set}: ${JSON.stringify(list)}`);
  }
});

test('single trees throw shade, but open land far away stays in the sun', () => {
  const T = start('fair'), { trees: list } = buildWorld({ key: 'fair', track: T, pad: sim.pad, groves: 'michigan' }), canopy = createCanopy(T, list, () => 0, false), [x, y] = T.pts[0];
  canopy.sun({ sun: [-0.45, 0.72, -0.52] });
  canopy.update({ x, y }, true);
  assert.deepEqual([CANOPY.uWoods.value, CANOPY.uShaded.value, CANOPY.uBeyond.value], [0, 1, 0]);
  const shade = CANOPY.uCanopy.value.image.data; let dark = 0;
  for (const v of shade) dark += v > 100;
  assert.ok(dark / shade.length > 0.005 && dark / shade.length < 0.5, `${dark / shade.length}`);
  canopy.dispose();
  assert.equal(CANOPY.uShaded.value, 0);
});
