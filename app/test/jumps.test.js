// Jumps: a car leaves a ramp with its front wheels first, at once and without a kick, and comes down again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { trackCum } from '../src/physics/track.js';
import { terrainAt } from '../src/physics/terrain.js';
import { readPose } from '../src/render/pose.js';
import { createStance, feetOf } from '../src/render/stance.js';
import { data, seeded } from './load.js';

const DT = 1 / 120, METRE = 10.17, LIP = 130, AXLE = 18.6; // the top of a tabletop begins 130 units into it

/** Drives a car straight over the first tabletop or row of bumps of Badlands. Every row: what the physics and the drawn car do. */
function jump(car, mph, kind = 'table') {
  const sim = createSim({ ...data, anyCar: true, random: seeded(3), onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'offroad', mode: 'ta' });
  const T = sim.track, c = sim.state, ramp = T.feat.find(f => f.ty === kind), cum = trackCum(T), feet = feetOf(data.models[car].wheels), stance = createStance(), rows = [];
  const i = cum.findIndex(s => s >= ramp.s0 - 60), [tx, ty] = T.tan[i];
  Object.assign(c, { x: T.pts[i][0], y: T.pts[i][1], a: Math.atan2(ty, tx), z: null, vx: tx * mph / 0.22, vy: ty * mph / 0.22, gi: i, cd: 0 });
  for (let k = 0; k < 500 && !(rows.at(-1)?.u > ramp.len + 200); k++) {
    sim.step(DT, { throttle: 0.5 });
    const pose = readPose(c), p = T.pts[c.gi], t = T.tan[c.gi];
    stance.settle(pose, c, T, feet, DT);
    const gap = f => pose.z + Math.tan(pose.gp) * f - terrainAt(T, c.x + Math.cos(c.a) * f, c.y + Math.sin(c.a) * f, c.gi).h;
    const { body } = c.wheels, nose = (c.wheels[0].z + c.wheels[1].z) / 2;
    rows.push({ t: k * DT, bodyV: body.v, pitch: body.a, stretch: body.z + AXLE * body.a - nose, u: cum[c.gi] + (c.x - p[0]) * t[0] + (c.y - p[1]) * t[1] - ramp.s0, z: c.z, vz: c.vz, air: c.air, drawn: pose.z, nose: pose.gp, front: gap(feet.front), back: gap(feet.back) });
  }
  const lip = rows.findIndex(r => r.u + feet.front >= LIP), up = rows.findIndex(r => r.air), down = rows.findIndex((r, k) => k > up && !r.air), top = Math.max(...rows.slice(lip).map(r => r.z)) - rows[lip].z;
  return { rows, lip, up, down, top: top / METRE };
}

for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022', 'mustang']) test(`${car} lifts off at the edge of a ramp, without a kick or a nod`, () => {
  for (const mph of [45, 60, 75]) {
    const { rows, lip, up, down } = jump(car, mph), about = rows.slice(lip - 5, up + 20);
    const clear = rows.findIndex((r, k) => k >= lip && r.front > 1);
    assert.ok((clear - lip) * DT < 0.09, `${mph} mph: front wheels up after ${((clear - lip) * DT).toFixed(3)} s`);
    assert.ok(up > 0 && down > up, `${mph} mph: up and down again`);
    for (let k = lip; k < up + 20; k++) {
      assert.ok(rows[k].vz - rows[k - 1].vz < 5, `${mph} mph: a kick of ${(rows[k].vz - rows[k - 1].vz).toFixed(1)}`);
      assert.ok(Math.abs(rows[k].nose - rows[k - 1].nose) < 0.03, `${mph} mph: the nose jumps`);
      assert.ok(Math.abs(rows[k].drawn - rows[k - 1].drawn - rows[k].vz * DT) < 0.4, `${mph} mph: the drawn car leaves the physics`);
    }
    for (const r of about) assert.ok(r.front > -0.5 && r.back > -0.5, `${mph} mph: a wheel in the ground, ${r.front.toFixed(2)} ${r.back.toFixed(2)}`);
  }
});

test('a truck jumps higher with more speed, and about as high as chosen', () => {
  const [slow, mid, fast] = [30, 60, 90].map(mph => jump('f150_raptor_r', mph).top);
  assert.ok(slow < mid && mid < fast, [slow, mid, fast].join());
  const { rows } = jump('f150_raptor_r', 60), high = (Math.max(...rows.map(r => r.z)) - rows.find(r => r.u > LIP).z) / METRE;
  assert.ok(high > 0.7 && high < 1.5, `${high.toFixed(2)} m above the ramp`);
});

test('a jump at 60 mph lasts about as long as with real gravity', () => {
  const { up, down } = jump('f150_raptor_r', 60), air = (down - up) * DT;
  assert.ok(air > 0.6 && air < 1.1, `${air.toFixed(2)} s`);
});

test('from the side it moves like a body on two springs', () => {
  const { rows, lip, up, down } = jump('f150_raptor_r', 60), at = s => rows[lip + Math.round(s / DT)], still = rows[0];
  for (let k = up + 1; k < down - 1; k++) assert.ok(Math.abs((rows[k + 1].bodyV - rows[k - 1].bodyV) / 2 / DT + 99.6) < 34, 'in the air it falls freely'); // the wheels pull a little on their springs, most in the first step
  assert.ok(at(0).stretch < still.stretch - 0.3, 'the ramp presses the front springs together');
  assert.ok(at(0.25).stretch > still.stretch + 0.4, 'they stretch as soon as the wheels hang');
  assert.ok(at(0).pitch > 0.15 && rows[down].pitch < -0.05, `the nose goes from up to down: ${at(0).pitch.toFixed(2)} to ${rows[down].pitch.toFixed(2)}`);
  assert.ok(rows[down].front < rows[down].back, 'the front wheels land first');
});

test('a row of bumps does not throw a car into the sky', () => {
  for (const car of ['f150_raptor_r', 'mustang']) assert.ok(Math.max(...jump(car, 75, 'whoops').rows.map(r => r.front + r.back)) / 2 / METRE < 2.4, car);
});
