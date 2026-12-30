// Caster, wide camber and wide tire pressures, and the units they are read in. docs/suspension.md has the figures.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { AIR, balance, camberFor, CASTER, chassisOf, follows, leaning, pressFor } from '../src/physics/chassis.js';
import { skidpad } from '../src/physics/grip.js';
import { find } from '../src/physics/catalog.js';
import { openShelves } from '../src/physics/parts.js';
import { simple } from '../src/physics/simple.js';
import { createSim } from '../src/physics/sim.js';
import { reads, rowsIn, texts } from '../src/physics/units.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { readPose } from '../src/render/pose.js';
import { createCar } from '../src/render/car.js';
import { carMaterials } from '../src/render/materials.js';
import { createFlex } from '../src/render/flex.js';
import { data } from './load.js';

const RAD = 57.2958, CARS = ['mustang', ...Object.keys(data.cars)];
const game = (car, { tune = {}, opts = {}, parts, free = true } = {}) => { const sim = createSim({ ...data, anyPart: free, save: { opts, ...(parts && { parts: { [car]: parts } }) } }); sim.choose({ car, track: 'fair', mode: 'ta' }); sim.start({ car, track: 'fair', mode: 'ta' }); for (const k in tune) sim.tuning.set(k, tune[k]); sim.step(1 / 120, {}); return sim; };
const springs = (car, tune) => game(car, { tune }).state.chassis, slider = (sim, k) => sim.tuning.sliders().find(s => s.def.k === k);
/** Grip of a front wheel of 4,500 N turned by deg, pushed to the right: 1 the outer one, 0 the inner one. */
const front = (ch, i, deg) => camberFor(ch, i, 4500, 1, 0, 1, Math.sin(deg / RAD), Math.cos(deg / RAD));

test('caster, camber and pressure change nothing on a car as it comes, however far the wheels are turned', () => {
  for (const car of CARS) {
    const ch = springs(car, {});
    for (const i of [0, 1]) for (const deg of [-50, -20, 0, 10, 35]) assert.equal(front(ch, i, deg), front(ch, i, 0), `${car}, wheel ${i}, ${deg} degrees`);
    assert.equal(follows(ch, 0.6), 0.6, car);
    assert.deepEqual([...ch.along, ...ch.firm], [1, 1, 1, 1], car);
  }
});

test('more caster grips better in a bend and less against a slide, and a drift set-up stands flat at three quarters of the lock', () => {
  const [none, much] = [0, 12].map(cast => springs('mustang', { cast }));
  for (const i of [0, 1]) assert.ok(front(much, i, 12) > front(none, i, 12) && front(much, i, -40) < front(none, i, -40), `wheel ${i}`);
  // The leading wheel in a slide: camber less what caster and the tip of the axis take away, 6 and 7 degrees at three quarters of 55 (Suspension Secrets, MotoIQ)
  const d = 41 / RAD, left = 6 - 7 * Math.sin(d) - CASTER.king * RAD * (1 - Math.cos(d));
  assert.ok(Math.abs(left) < 2, `${left} degrees`);
});

test('more caster lets the wheels follow a slide further by themselves, but never past it', () => {
  const [low, high] = [0, 12].map(cast => springs('mustang', { cast }));
  assert.ok(follows(low, 0.6) < 0.45 && follows(high, 0.6) > 0.68 && follows(high, 0.6) < 1, [low, high].map(ch => follows(ch, 0.6)).join());
  for (const ch of [low, high]) assert.ok(follows(ch, 0) === 0 && Math.abs(follows(ch, 1) - 1) < 1e-9, 'off stays off, and all stays all');
});

test('camber: leaning out costs what leaning in wins, and past twice the best angle it goes on down in a straight line', () => {
  const x = 1.5, a = 0.001, best = 4 / RAD;
  assert.ok(Math.abs(1 - leaning(-a, x) - (leaning(a, x) - 1)) < 1e-5);
  assert.ok(Math.abs(leaning(2 * best, x) - 1) < 1e-9);
  const down = [2.5, 3, 3.5].map(k => leaning(k * best, x)); assert.ok(down[0] < 1 && Math.abs(down[0] - 2 * down[1] + down[2]) < 1e-9);
  const at = camF => balance(springs('mustang', { camF }), skidpad(game('mustang').state.car))[0];
  assert.ok(at(-4) > at(0) && at(-4) > at(-10) && at(-10) > 0.9 && at(5) < at(0), [-10, -4, 0, 5].map(at).join());
});

test('tire pressure: from 6 to 60 psi it gets steadily worse in bends to both sides, and never absurd', () => {
  const at = v => pressFor({ wheel: [4000, 4000], air: [v / 33, 1] }, 0, 6500, 1), list = [6, 12, 20, 28, 33, 40, 50, 60].map(at), top = list.indexOf(Math.max(...list));
  assert.ok(list.every((v, i) => !i || (i <= top ? v >= list[i - 1] : v <= list[i - 1])) && top > 1 && top < 6, list.join());
  assert.ok(list[0] > 0.75 && list[0] < 0.95 && list.at(-1) > 0.65 && list.at(-1) < 0.9, list.join());
  const [soft, hard] = [6, 60].map(psi => springs('mustang', { psiF: psi, psiR: psi }));
  assert.ok(soft.along[1] > 1.08 && soft.along[1] < 1.2 && hard.along[1] < 1 && hard.along[1] > 0.95 && soft.firm[0] < 0.5 && soft.rolls > 1.5 && AIR.far > 0);
});

test('the sliders: 6 to 60 psi on every car, camber from -10 to 5 and caster from 0 to 12 degrees', () => {
  for (const car of CARS) {
    const sim = game(car), at = k => { const s = slider(sim, k); return s && [s.def.min, s.def.max]; };
    for (const k of ['psiF', 'psiR']) assert.deepEqual(at(k), [6, 60], car);
    assert.deepEqual([at('camF'), at('cast')], [[-10, 5], [0, 12]], car);
  }
});

test('the arms from the shop open caster and more camber, also beside camber plates, which keep their own way', () => {
  openShelves(find);
  const with_ = parts => game('mustang', { parts, free: false }), at = (sim, k) => { const s = slider(sim, k); return s && [s.def.min, s.def.max].map(v => +v.toFixed(2)); };
  assert.equal(at(with_({}), 'cast'), undefined);
  assert.deepEqual([at(with_({ plates: 1 }), 'camF'), at(with_({ plates: 1 }), 'cast')], [[-2.8, -0.3], undefined]);
  for (const parts of [{ arms: 1 }, { plates: 1, arms: 1 }, { arms: 1, plates: 1 }]) assert.deepEqual([at(with_(parts), 'camF'), at(with_(parts), 'camR'), at(with_(parts), 'cast')], [[-8, 1], [-5, 2], [0, 12]]);
  for (const car of ['toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams']) assert.deepEqual(find({ id: car }).arms.opens, ['camF', 'cast'], 'a beam axle has no camber to set');
  // the simple set-up does not go as far
  const sim = with_({ arms: 1 }), balance5 = simple(sim.tuning).find(s => s.id === 'balance');
  balance5.set(5);
  assert.ok(slider(sim, 'camF').value >= -4 - 1e-9 && slider(sim, 'camR').value <= 1 + 1e-9);
});

test('units: metric unless the player wants US ones, tire pressure in psi either way, and the stored numbers stay', () => {
  const sim = game('mustang', { tune: { sprF: 400, arbF: 700, preload: 50 } }), { opts } = sim.save, all = () => Object.fromEntries(['sprF', 'arbF', 'preload', 'psiF', 'mass', 'ride'].map(k => [k, slider(sim, k)])), was = all();
  assert.deepEqual([was.sprF.text, was.arbF.text, was.preload.text, was.psiF.text, was.ride.text], ['70 N/mm', '949 Nm/\u00b0', '50 Nm', '33.0 psi', '0 mm']);
  opts.units = 'us';
  const us = all();
  assert.deepEqual([us.sprF.text, us.arbF.text, us.preload.text, us.psiF.text, us.ride.text], ['400 lb/in', '700 lb-ft/\u00b0', '37 lb-ft', '33.0 psi', '0.00 in']);
  assert.ok(us.mass.def.label.includes('lb') && +us.mass.text === Math.round(us.mass.value * 2.20462));
  opts.air = 'bar';
  assert.equal(all().psiF.text, '2.28 bar');
  for (const k in was) assert.equal(all()[k].value, was[k].value, k);
  assert.deepEqual([rowsIn({}).stop.text(100), rowsIn(opts).stop.text(100), rowsIn({}).weight.text(1000), rowsIn(opts).weight.text(1000)], ['30.5 m', '100 ft', '1000 kg', '2205 lb']);
  assert.deepEqual([texts('100 ft', {}), texts('1800 kg', opts), texts('4.2 s', {})], ['30.5 m', '3,968 lb', '4.2 s']);
  assert.equal(reads({ k: 'grip', step: 1 }, {}).unit, undefined);
});

test('the picture: wheels lean and turn as they are set, and soft tires give way further', () => {
  const id = 'toyota_ae86_trueno', bin = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url)));
  const sim = game(id, { tune: { camF: -8, cast: 10, psiR: 8 } }), s = sim.car.stands;
  assert.deepEqual([s.camber, s.caster, s.psi], [[-8, 0], 10, [27.5, 8]]);
  const sizes = Array(4).fill({ width: 0.195, side: 0.117, rim: 0.356 }), flex = createFlex(), give = psi => { flex.fill(psi); return flex.settle(sim, readPose(sim.state), sizes).give2; };
  assert.ok(give([27.5, 8]) > give([27.5, 27.5]) * 1.6);
  const car = createCar({ id, meta: data.models[id], buffer: bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) }, carMaterials(null, true)), pose = { ...readPose(sim.state), x: 0, y: 0, a: 0, z: 0 }, state = { lock: 0.9, hand: false, boosting: false, braking: false, cgHeight: 5 };
  const tops = vsteer => { car.update({ ...pose, vsteer }, state); return car.wheels.map(w => ({ x: w.x, z: w.z, up: new Vector3(0, 1, 0).applyQuaternion(w.hub.quaternion) })); };
  car.dress({ look: LOOK_DEF, paint: '#ffffff', id, stands: s });
  for (const { x, z, up } of tops(0)) assert.ok(x > 0 ? Math.abs(-up.z * Math.sign(z) - Math.sin(8 / RAD)) < 0.003 : Math.abs(up.z) < 1e-6);
  for (const { x, up } of tops(0.7)) if (x > 0) assert.ok(up.z > -0.2, 'turned to the right the wheels lean to the right');
});
