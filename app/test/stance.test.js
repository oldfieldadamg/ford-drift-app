// Cars on hills and ramps: every wheel of the drawn car is on the ground, whichever way the car points.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { createSim } from '../src/physics/sim.js';
import { terrainAt } from '../src/physics/terrain.js';
import { createCar } from '../src/render/car.js';
import { carMaterials } from '../src/render/materials.js';
import { readPose, rivalPose } from '../src/render/pose.js';
import { createStance, feetOf } from '../src/render/stance.js';
import { data, seeded } from './load.js';

const slope = (along, across) => ({ elev: { f: (x, y) => 500 + x * along + y * across }, pts: [], feat: [] });
const load = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const STILL = { lock: 0.6, hand: false, boosting: false, braking: false, cgHeight: 5 };

/** How far each wheel of the drawn car is above the ground. */
function gaps(car, wheels, pose, track, hint) {
  car.update(pose, STILL);
  car.group.updateMatrixWorld(true);
  const hubs = car.group.children[0].children.filter(g => g.isGroup).slice(1); // the first one is the body
  return wheels.map((w, i) => { const p = new Vector3(0, -w.r, 0).applyMatrix4(hubs[i].matrixWorld); return p.y - terrainAt(track, p.x, p.z, hint).h; });
}
function dressed(id) {
  const model = load(id), car = createCar(model, carMaterials(null));
  car.dress({ look: { ...LOOK_DEF }, builtin: id === 'mustang' });
  return { car, wheels: model.meta.wheels, feet: feetOf(model.meta.wheels) };
}

test('on a slope all four wheels touch it, in every direction', () => {
  const { car, wheels, feet } = dressed('mustang');
  for (const track of [slope(0.3, 0), slope(0, 0.3), slope(-0.2, 0.25)]) for (let a = 0; a < 6.3; a += 0.4) {
    const state = { x: 300, y: 200, a, z: 0, gh: 0 }, pose = readPose(state);
    createStance().settle(pose, { ...state, z: null }, track, feet, 1);
    for (const gap of gaps(car, wheels, pose, track)) assert.ok(Math.abs(gap) < 0.45, `heading ${a.toFixed(1)}: a wheel is ${gap.toFixed(2)} off the ground`);
  }
});

test('the lean the physics works out goes up on the uphill side', () => {
  const up = readPose({ gr: 0.2 }), rival = rivalPose({ x: 0, y: 0, a: 0, i: 0 }, {}, slope(0, 0.2)); // the right side is uphill
  assert.ok(up.gr < 0); // three.js: a positive turn takes the right side down
  assert.ok(Math.abs(rival.gr + Math.atan(0.2)) < 1e-6);
});

for (const [id, key] of [['mustang', 'haruna'], ['f150_raptor_r', 'offroad']]) test(`${id} sliding about on ${key}: no wheel in the ground`, () => {
  const { car, wheels, feet } = dressed(id), sim = createSim({ ...data, random: seeded(3) }), stance = createStance(), all = [];
  sim.start({ car: id, track: key, mode: 'ta' });
  const T = sim.track, c = sim.state;
  for (let i = 20; i < T.pts.length - 20; i += Math.floor(T.pts.length / 40)) for (const turn of [0, 0.8, -1.4]) {
    const [tx, ty] = T.tan[i];
    Object.assign(c, { x: T.pts[i][0], y: T.pts[i][1], a: Math.atan2(ty, tx) + turn, z: null, vx: tx * 250, vy: ty * 250, av: 0, gi: i, air: false, cd: 0, ro: null });
    for (let k = 0; k < 20 && sim.mode === 'play'; k++) { sim.step(1 / 120, { steer: 0, throttle: 0, brake: 0 }); stance.settle(readPose(c), c, T, feet, 1 / 120); }
    if (sim.mode !== 'play' || c.air || c.ro?.phi) continue;
    const pose = readPose(c);
    stance.settle(pose, c, T, feet, 1);
    all.push(...gaps(car, wheels, pose, T, c.gi));
  }
  assert.ok(all.length > 200, `only ${all.length} looked at`);
  assert.ok(Math.min(...all) > -0.9 && Math.max(...all) < 1.5, `from ${Math.min(...all).toFixed(2)} to ${Math.max(...all).toFixed(2)}`);
});

test('in the air the physics decides, and the change is not sudden', () => {
  const track = slope(0.3, 0), stance = createStance(), feet = feetOf(), state = { x: 0, y: 0, a: 0, z: 560, gh: 500, gp: -0.1, air: true };
  let last = 500, pose;
  for (let k = 0; k < 40; k++) { pose = readPose(state); stance.settle(pose, state, track, feet, 1 / 120); assert.ok(Math.abs(pose.z - last) < 5); last = pose.z; }
  assert.deepEqual([pose.z, pose.gp, pose.twist], [560, -0.1, 0]);
});

test('a parked car without a height stands on the hill, and flat tracks are left alone', () => {
  const pose = readPose({ x: 100, y: 0, a: 0, z: null });
  createStance().settle(pose, { x: 100, y: 0, a: 0, z: null }, slope(0.1, 0), feetOf(), 1);
  assert.ok(Math.abs(pose.z - 510) < 1e-6 && Math.abs(pose.gh - 510) < 1e-6);
  const flat = readPose({ x: 1, z: 0 }), was = { ...flat };
  createStance().settle(flat, { x: 1 }, { pts: [] }, feetOf(), 1);
  assert.deepEqual(flat, was);
});
