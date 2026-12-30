// The people beside the track: where they are, what they do, and the file that Blender made of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { data } from './load.js';
import { roadQuery, trackQuery } from '../src/physics/track.js';
import { createSim } from '../src/physics/sim.js';
import { createSpectators, readPeople } from '../src/render/spectators.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';

const file = name => fs.readFileSync(new URL(`../data/spectators.${name}`, import.meta.url)), bin = gunzipSync(file('bin'));
const people = { meta: JSON.parse(file('json')), buffer: bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) }, { meta } = people;
const sim = createSim(data), build = key => { sim.start({ car: 'mustang', track: key, mode: 'ta' }); return buildWorld({ key, track: sim.track, pad: sim.pad, ...(sim.track.circuit && { dressed: {}, countryside }) }); };
const seated = p => p.calm.startsWith('sit');

test('six people in three levels of detail, each lighter than the one before', () => {
  const { shapes } = readPeople(people);
  assert.equal(Object.keys(shapes).length, 6);
  for (const [who, levels] of Object.entries(shapes)) {
    const [near, middle, far] = levels.map(g => g.getIndex().count / 3);
    assert.ok(near < 1000 && middle < near / 2 && far < 130, `${who}: ${near}, ${middle}, ${far} triangles`);
    for (const g of levels) {
      assert.ok(Math.max(...g.getIndex().array) < g.getAttribute('position').count);
      g.computeBoundingBox();
      assert.ok(Math.abs(g.boundingBox.min.y) < 0.12 && g.boundingBox.max.y > 1.6 && g.boundingBox.max.y < 2, `${who} is ${g.boundingBox.max.y} m tall`);
    }
  }
});

test('every movement is a loop of whole pictures, and the shader knows the bones', () => {
  const { motion } = readPeople(people), bone = name => meta.bones.indexOf(name), at = (row, b) => motion.data.subarray((row * motion.width + b * 2) * 4, (row * motion.width + b * 2 + 2) * 4);
  assert.deepEqual(meta.bones.slice(0, 7), ['hips', 'spine', 'head', 'arm.L', 'arm.R', 'fore.L', 'fore.R']); // person-shader.js counts on this order
  assert.deepEqual(meta.bones.slice(13), ['phone', 'flag']);
  assert.equal(Object.values(meta.clips).reduce((n, [, rows]) => n + rows, 0), meta.frames);
  for (const [name, [first, rows]] of Object.entries(meta.clips)) for (let i = 0; i < rows; i++) {
    for (let b = 0; b < meta.bones.length; b++) {
      const now = at(first + i, b), next = at(first + (i + 1) % rows, b);
      assert.ok(Math.abs(Math.hypot(...now.slice(0, 4)) - 1) < 1e-3, `${name}: turn of ${meta.bones[b]}`);
      assert.ok(Math.hypot(...[4, 5, 6].map(k => now[k] - next[k])) < 0.3, `${name}: ${meta.bones[b]} jumps after picture ${i}`);
    }
    assert.equal(at(first + i, bone('phone'))[7], name.endsWith('film') ? 1 : 0, `${name}: the phone`);
    assert.equal(at(first + i, bone('flag'))[7], name === 'flag' ? 1 : 0, `${name}: the flag`);
  }
});

test('the stands are full, people look at the road, and nobody stands on it', () => {
  for (const [key, least] of [['fair', 150], ['suzuka', 230], ['haruna', 50]]) {
    const { people: all, crowd } = build(key), T = sim.track;
    assert.ok(all.length >= least && all.length < (T.circuit ? 3000 : 450), `${key}: ${all.length} people`);
    assert.ok(crowd.length > 1);
    for (const p of all) {
      const road = (x, z) => (T.circuit ? roadQuery(null, T, x, z, Infinity) : trackQuery({ SKID: sim.pad }, T, x, z)), q = road(p.x, p.z), ahead = road(p.x + 25 * Math.cos(p.yaw), p.z - 25 * Math.sin(p.yaw)); // on a real circuit trackQuery also finds the asphalt behind a stand
      assert.ok(q.d > T.width / 2 + 20, `${key}: ${q.d} from the middle of the road`);
      assert.ok(ahead.d < q.d, `${key}: looks away from the road`);
      for (const name of [p.who in meta.people, p.calm in meta.clips, p.excited in meta.clips]) assert.ok(name);
    }
    if (key === 'fair') {
      const sit = all.filter(seated);
      assert.ok(sit.length > 80, `${sit.length} sit`);
      assert.ok(new Set(all.map(p => p.calm)).size >= 8 && new Set(all.map(p => p.who)).size === 6);
    }
  }
  assert.deepEqual(build('fair').people, build('fair').people, 'the same people every time');
});

test('only a few people near the car are drawn in detail, and a track without people or a missing file is no problem', () => {
  const surfaces = { people: () => ({}) }, makes = createSpectators(surfaces, people), { people: all, crowd: [[x, y]] } = build('fair'), placed = makes.place(all), [mesh] = placed.meshes;
  const cost = () => { let n = 0; for (let i = 0; i < all.length; i++) if (mesh.getVisibleAt(i)) n += mesh.getGeometryRangeAt(mesh.getGeometryIdAt(i)).count / 3; return n; };
  placed.update({ x, y });
  assert.ok(cost() > 20000 && cost() < 70000, `${cost()} triangles in front of the stand`);
  placed.update({ x: x + 60000, y });
  assert.equal(cost(), 0);
  placed.dispose();
  assert.deepEqual(makes.place([]).meshes, []);
  assert.deepEqual(createSpectators(surfaces, undefined).place(all).meshes, []);
});
