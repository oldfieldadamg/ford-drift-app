// The SHOP: cars without parts are the cars they were, every part does what it says, and what a part does not open stays shut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { find, GROUPS } from '../src/physics/catalog.js';
import { boardsOf } from '../src/online/boards.js';
import { DIFFS } from '../src/physics/chassis.js';
import { openShelves } from '../src/physics/parts.js';
import { createSim } from '../src/physics/sim.js';
import { testDrive } from '../src/physics/test-drive.js';

openShelves(find);
const shop = { ...data, anyPart: false }, CARS = ['mustang', ...Object.keys(data.cars)], ROAD = { track: 'fair', mode: 'ta' };
const make = (save = {}, want = {}) => { const sim = createSim({ ...shop, save: { credits: 1e6, shop: 1, ...save }, onEvent: (type, d) => { if (type === 'error') throw d.error; } }); sim.choose({ car: 'mustang', ...ROAD, ...want }); return sim; };
const drive = (sim, parts) => { const next = sim.tuning.test(false, parts).start(testDrive); for (;;) { const out = next(); if (out) return out; } };
const slider = (sim, k) => sim.tuning.sliders().find(s => s.def.k === k), keys = sim => sim.tuning.sliders().map(s => s.def.k);

test('every part says what it is, what it costs, and where its figures come from', () => {
  let n = 0;
  for (const car of CARS) {
    const sim = make({}, { car }), own = {};
    for (const p of sim.garage.parts()) {
      n++;
      assert.ok(p.n.length <= 26 && Object.hasOwn(GROUPS, p.g) && p.d && p.src && p.price >= 20, `${car} ${p.id}`);
      assert.ok(!p.diff || DIFFS[p.diff], p.id);
      assert.ok((p.d + p.n).length < 220, `${car} ${p.id}: ${(p.d + p.n).length} letters`);
      (own[p.slot || p.id] ||= []).push(p);
      if (p.slot) for (const other of own[p.slot]) assert.equal(p.g, other.g, `${car}: parts of one slot stand together`);
    }
  }
  assert.ok(n > 90, `${n} parts`);
  assert.equal(Object.keys(find(make({}, { car: 'redbull_rb22_2026' }).garage.raw)).length, 0, 'there is no shop for a formula car');
});

test('every part changes something on the car it is made for', () => {
  for (const car of CARS) {
    const sim = make({}, { car }), was = JSON.stringify([sim.garage.sprint(), drive(sim)]), open = keys(sim).join();
    for (const p of sim.garage.parts()) {
      if (p.acc === 'trailer') continue; // it rolls behind the truck: trailer.test.js
      const now = JSON.stringify([sim.garage.sprint(sim.garage.with(p.id)), drive(sim, sim.garage.with(p.id))]);
      if (now !== was) continue;
      sim.garage.buy(p.id);
      assert.notEqual(keys(sim).join(), open, `${car}: ${p.id} does nothing`);
      sim.garage.fit(p.id, false);
    }
  }
});

test('power, weight, final drive and tyres act as physics says', () => {
  const g = make({}, { car: 'ford_mustang_mach1_2021' }).garage, run = id => g.sprint(g.with(id)), was = g.sprint();
  assert.equal(Math.round(run('whipple').hp), 765);
  assert.ok(Math.abs(run('whipple').kg - was.kg - 68) < 0.5);
  // a quarter mile ends at a speed that grows with the cube root of power per kg (Hale's formula, 234 mph for hp and lb)
  for (const id of ['whipple', 'exhaust', 'battery']) { const now = run(id), want = Math.cbrt((now.hp / now.kg) / (was.hp / was.kg)); assert.ok(Math.abs(now.trap / was.trap / want - 1) < 0.04, `${id}: ${(now.trap / was.trap).toFixed(3)}, ${want.toFixed(3)}`); }
  assert.ok(run('a055').t60 < was.t60 && run('gears').t60 < was.t60);
  const sim = make({}, { car: 'chevrolet_corvette_c8' }), [own, a055] = [undefined, sim.garage.with('a055')].map(p => drive(sim, p));
  assert.ok(Math.abs(a055.side / own.side - 1.06) < 0.015, `${a055.side} for ${own.side} g`);
});

test('published results of the finished cars are met', () => {
  // [car, parts, what, published, how close]. Sources: docs/parts.md
  const g = car => make({}, { car }).garage;
  const at = (car, ...ids) => { const garage = g(car); for (const id of ids) garage.buy(id); return garage.sprint(); };
  assert.equal(Math.round(at('ford_gt_2017', 'mk2eng').hp), 700);
  assert.equal(Math.round(at('ford_bronco_4dr_2022', 'calib').hp), 355);
  assert.equal(Math.round(at('f150_raptor_r', 'whipple38').hp), 1043);
  assert.equal(Math.round(at('toyota_ae86_trueno', 'blacktop').hp), 163);
});

test('buying takes the price once, parts stay the player\u2019s, and one part of a kind is on the car', () => {
  const sim = make({ credits: 700 }), g = sim.garage, { power } = sim.params, own = () => Object.fromEntries(g.parts().filter(p => p.have).map(p => [p.id, p.on]));
  assert.ok(g.buy('pulley'));
  assert.equal(g.credits, 200);
  assert.ok(sim.params.power > power);
  assert.equal(g.buy('pulley'), false);
  assert.equal(g.buy('lsd'), false);
  assert.equal(g.buy('nothing'), false);
  g.fit('pulley', false);
  assert.equal(sim.params.power, power);
  g.fit('lsd', true); // not paid
  assert.deepEqual([g.credits, own()], [200, { pulley: false }]);
  sim.save.credits = 1e5;
  g.buy('springs');
  g.buy('coilovers');
  assert.deepEqual(own(), { pulley: false, springs: false, coilovers: true });
  assert.deepEqual(g.parts().find(p => p.id === 'springs').off, ['Coilovers']);
  g.fit('springs', true);
  assert.deepEqual(own(), { pulley: false, springs: true, coilovers: false });
  const again = make(JSON.parse(JSON.stringify(sim.save)));
  assert.deepEqual(again.params, sim.params, 'also after the game was closed');
});

test('a setting needs its part, comes back with it, and keeps to its limits', () => {
  const sim = make(), g = sim.garage, t = sim.tuning;
  assert.deepEqual(keys(sim), ['hbGrip', 'steerRate', 'yawResp', 'psiF', 'psiR'], 'a Dark Horse as it comes');
  t.set('sprF', 1e6);
  t.set('grip', 14);
  t.set('mass', 600);
  assert.deepEqual(sim.save.tune, {}, 'what is shut stays as it is');
  assert.deepEqual(t.shut().map(p => p.id).sort(), ['arms', 'bars', 'bias', 'coilovers', 'lsd', 'plates']);
  g.buy('coilovers');
  g.buy('bars');
  assert.ok(slider(sim, 'sprF') && slider(sim, 'ride') && slider(sim, 'arbR'));
  assert.equal(t.diff, null, 'the kind of differential is a part');
  const { min, max } = slider(sim, 'ride').def;
  assert.deepEqual([min, max], [-15, 10]);
  t.set('ride', 99);
  assert.equal(sim.save.tune.ride, 10);
  const bar = slider(sim, 'arbR');
  assert.ok(Math.abs(bar.def.max / bar.def.min - 3.08 / 1.63) < 0.05, `as far as the maker says: ${bar.def.min} to ${bar.def.max}`);
  t.set('arbR', bar.def.max);
  const set = JSON.stringify(sim.params.kit) + drive(sim).spare;
  g.fit('bars', false);
  assert.equal(slider(sim, 'arbR'), undefined);
  assert.notEqual(JSON.stringify(sim.params.kit) + drive(sim).spare, set);
  g.fit('bars', true);
  assert.equal(JSON.stringify(sim.params.kit) + drive(sim).spare, set, 'the setting was kept');
});

test('Free build opens every slider, keeps the parts, and stays off the online boards', () => {
  const sim = make(), g = sim.garage;
  g.setFree(true);
  assert.ok(g.free && slider(sim, 'grip') && slider(sim, 'mass') && sim.tuning.diff && Object.keys(g.drives).length === 3);
  sim.tuning.ready();
  sim.tuning.set('grip', 9);
  const run = sim => { sim.start({ car: 'mustang', track: 'fair', mode: 'ta' }); return sim.state; };
  const grip = sim.params.grip, c = run(sim);
  assert.ok(c.free);
  assert.deepEqual(boardsOf({ state: c, track: sim.track, done: true }), []);
  sim.leave();
  g.setFree(false);
  assert.ok(!slider(sim, 'grip') && sim.params.grip < grip);
  assert.ok(c.free, 'the run that is going on stays one of a free build');
  g.setFree(true);
  assert.equal(sim.params.grip, grip, 'the sliders were kept');
});

test('nitrous: only with the bottle fitted, empty after its ten pounds, and no refill in the run', () => {
  const run = (id, secs) => { const sim = make(); if (id) sim.garage.buy(id); sim.start({ car: 'mustang', track: 'drag', mode: 'drag' }); for (let i = 0; i < 360; i++) sim.step(1 / 120, {}); const from = sim.state.sp; for (let i = 0; i < secs * 120; i++) sim.step(1 / 120, { throttle: 1, boost: true }); return { gained: sim.state.sp - from, left: sim.state.boost }; };
  assert.ok(run('nitrous', 6).gained > run('', 6).gained * 1.01);
  const { left } = run('nitrous', 6);
  assert.ok(left > 85 && left < 99, `${left}% left`);
});

test('a save from before the shop: upgrades are paid back, moved sliders turn on Free build, stock cars stay stock', () => {
  const old = up => make({ shop: 0, credits: 100, up, tuneBy: { ford_gt_2017: { grip: 3 } } });
  const sim = old({ engine: 2, tires: 1 });
  assert.deepEqual([sim.save.credits, sim.save.up, sim.save.free], [100 + 150 + 520 + 150, undefined, { ford_gt_2017: 1 }]);
  assert.equal(old().save.credits, 100);
  const twice = make(JSON.parse(JSON.stringify(sim.save)));
  assert.equal(twice.save.credits, sim.save.credits, 'once');
});
