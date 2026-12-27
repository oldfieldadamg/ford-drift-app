// What moves beside and above the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshStandardMaterial } from 'three';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { createLife } from '../src/render/life.js';
import { buildWorld } from '../src/world/build/scene.js';
import { STEP } from '../src/world/build/chunks.js';

test('trees and flags know how they move, and trees stand still at the ground', () => {
  const sim = createSim(data), seen = { trees: new Set(), flags: 0 };
  for (const [key, trees] of [['fair', 100], ['haruna', 340]]) {
    sim.start({ car: 'mustang', track: key, mode: 'ta' });
    const world = buildWorld({ key, track: sim.track, pad: sim.pad });
    let top = 0, foot = Infinity;
    for (const { normal, tint } of Object.values(world.chunks)) for (let i = 3; i < tint.length; i += 4) {
      if (tint[i] >= 40 && tint[i] < 60) { seen.trees.add(normal[i]); top = Math.max(top, tint[i] - 40); foot = Math.min(foot, tint[i] - 40); }
      else if (normal[i]) assert.fail(`material ${tint[i]} has a phase`);
    }
    assert.equal(foot, 0, key);
    assert.ok(top >= 3 && top <= Math.ceil(trees / STEP) + 1, `${key}: ${top} steps high`);
    for (const s of Object.values(world.shapes)) for (let i = 11; i < s.vertices.length; i += 12) if (s.vertices[i] >= 60) { assert.equal(s.texture, 'fr'); seen.flags++; } else assert.ok(s.vertices[i] < 20, 'a thing that can be knocked over does not jump or sway');
  }
  assert.ok(seen.trees.size > 50 && seen.flags > 0, `${seen.trees.size} phases, ${seen.flags} points of cloth`);
});

test('a drone films a slide from outside, the helicopter circles the other race types', () => {
  const life = createLife(new MeshStandardMaterial()), pose = { x: 0, y: 0, a: 0, vx: 300, vy: 0, z: 0, gh: 0 }, run = (state, p, n = 600) => { for (let i = 0; i < n; i++) life.update(state, p, 1 / 60, true); };
  const drift = { gm: 'drift' };
  run(drift, pose);
  assert.ok(life.drone.x > 90 && life.drone.x < 110 && !life.helicopter, 'ahead of the car');
  run(drift, { ...pose, vx: 200, vy: 200 }); // slides to its right
  const right = life.drone.y - life.drone.x;
  run(drift, { ...pose, vx: 200, vy: -200 });
  assert.ok(right * (life.drone.y + life.drone.x) < 0, 'changes sides with the slide');
  const [flies] = life.mesh.userData.movers; // render/rebuild.js has to know what flies
  assert.ok(flies);
  run({ gm: 'race' }, pose, 1);
  assert.ok(life.mesh.userData.movers.length === 1 && life.mesh.userData.movers[0] !== flies, 'now the helicopter');
  assert.ok(!life.drone && Math.abs(Math.hypot(life.helicopter.x, life.helicopter.y) - 1000) < 1);
  life.update(drift, pose, 1 / 60, false);
  assert.equal(life.mesh.visible, false);
});
