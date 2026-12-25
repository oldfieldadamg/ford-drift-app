// Tyres stand on the ground as it is drawn, which lies a little above the one the driving works with.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELDS, readPose } from '../src/render/pose.js';
import { createContact, DRAWN, onRoad } from '../src/render/contact.js';
import { createStance, feetOf } from '../src/render/stance.js';
import { terrainAt } from '../src/physics/terrain.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

/** A car that stands on a track, and a picture of the ground that lies over(x, y) above the physics. */
function standing(track, over, land = {}) {
  const sim = createSim({ ...data, random: seeded(3), onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car: 'mustang', track, mode: 'ta' });
  sim.state.cd = 0;
  for (let k = 0; k < 60; k++) sim.step(1 / 120, { brake: 0 });
  const { state: c, track: T } = sim, wheels = data.models.mustang.wheels, feet = wheels.map(w => ({ x: w.x, z: w.z, of: (w.front ? 0 : 2) + (w.z > 0 ? 0 : 1) })), stance = createStance(), contact = createContact(), pose = readPose(c);
  stance.settle(pose, c, T, feetOf(wheels), 1 / 60);
  contact.settle(pose, c, T, feet, { under: (x, y) => terrainAt(T, x, y, c.gi).h + over(x, y), ...land }, 1 / 60);
  return { pose, c, T, feet };
}
const bottoms = ({ pose, feet }) => feet.map(({ x, z, of }) => pose.z + x * Math.sin(pose.gp) - z * Math.cos(pose.gp) * Math.sin(pose.gr) + (x > 0 === z < 0 ? pose.twist : -pose.twist) + pose[`lift${of}`]);

test('each tyre goes to the height of the picture under it, on level ground and on a mountain', () => {
  for (const track of ['skid', 'haruna']) {
    const over = (x, y) => 0.3 + 0.1 * Math.sin(x / 9) * Math.cos(y / 7), at = standing(track, over), { pose, c, T, feet } = at, cos = Math.cos(pose.a), sin = Math.sin(pose.a);
    bottoms(at).forEach((h, i) => {
      const { x, z } = feet[i], px = pose.x + x * cos - z * sin, py = pose.y + x * sin + z * cos;
      assert.ok(Math.abs(h - terrainAt(T, px, py, c.gi).h - over(px, py)) < 0.02, `${track} wheel ${i}: ${h}`);
    });
    assert.ok(Math.abs(pose.rise - DRAWN) < 0.15, `${track}: the body goes up with them, ${pose.rise}`);
  }
});

test('where the picture has no ground the usual height of a road counts', () => {
  const { pose } = standing('skid', () => NaN, { under: () => undefined });
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(pose[`lift${i}`] - DRAWN) < 0.02);
  const other = onRoad({});
  assert.deepEqual([other.rise, other.lift0, other.lift3], [DRAWN, DRAWN, DRAWN]);
  for (const name of ['rise', 'lift0', 'lift1', 'lift2', 'lift3']) assert.ok(FIELDS.includes(name), `${name} is kept for the replay`);
});
