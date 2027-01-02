// The differential under SETUP: one type and two sliders (physics/diff-type.js), what each game type starts with, and older tunes that keep their numbers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { find } from '../src/physics/catalog.js';
import { openShelves } from '../src/physics/parts.js';
import { createSim } from '../src/physics/sim.js';
import { simple } from '../src/physics/simple.js';
import { WR } from '../src/physics/car-data.js';
import { V4PU } from '../src/physics/drivetrain.js';

openShelves(find);
const GRIP = { track: 'fair', mode: 'ta' }, DRIFT = { track: 'depot', mode: 'drift' }, GT3 = 'porsche_911_gt3rs_992_2023', F1 = 'redbull_rb22_2026', TRUCK = 'f150_raptor_r';
const make = ({ save, ...want } = {}) => { const sim = createSim({ ...data, anyPart: false, save: { shop: 1, parts: { mustang: { lsd: 1 } }, ...save }, onEvent: (type, d) => { if (type === 'error') throw d.error; } }); sim.choose({ car: 'mustang', ...GRIP, ...want }); sim.tuning.ready(); return sim; }; // on the drive mode of the next run, as the menu does it
const slider = (sim, k) => sim.tuning.sliders().find(s => s.def.k === k), shown = sim => ['lockP', 'lockC', 'preload'].filter(k => slider(sim, k)).join();
/** What the driving model has in a run: lock on and off the gas in %, preload in Nm. */
function drives(sim, want = {}) {
  sim.start({ car: sim.car.id, track: sim.save.track, mode: sim.save.gm.mode, ...want });
  sim.step(1 / 60, {});
  const d = sim.state.chassis.diff[1];
  sim.leave();
  return [d.power * 100, d.coast * 100, d.preload * WR * V4PU].map(Math.round);
}

test('the part starts as a 1.5-way in Grip and locked in Drift', () => {
  const grip = make(), drift = make(DRIFT);
  assert.deepEqual(drives(grip), [50, 25, 50]);
  assert.deepEqual([grip.tuning.diff.value, grip.tuning.diff.text, grip.tuning.diff.changed], ['1.5-way', '1.5-way, 50%', false]);
  assert.deepEqual(drives(drift), [100, 100, 0]);
  assert.deepEqual([drift.tuning.diff.value, drift.tuning.diff.text, shown(drift)], ['locked', 'Locked', '']);
  assert.deepEqual(Object.values(grip.tuning.diff.kinds), ['1-way', '1.5-way', '2-way', 'Locked']);
});

test('two sliders within what real ones have', () => {
  const sim = make(), lock = slider(sim, 'lockP').def, pre = slider(sim, 'preload').def;
  assert.equal(shown(sim), 'lockP,preload');
  assert.deepEqual([lock.min, lock.max, pre.min, pre.max], [0.2, 0.9, 0, 150]);
  sim.tuning.set('lockP', 1);
  sim.tuning.set('preload', 999);
  assert.deepEqual(drives(sim), [90, 45, 150]);
});

test('the type says how much of the lock stays off the gas', () => {
  const sim = make(), t = sim.tuning;
  t.set('lockP', 0.6);
  for (const [type, off] of [['1-way', 0], ['1.5-way', 30], ['2-way', 60]]) { t.setDiff(type); assert.deepEqual([t.diff.value, ...drives(sim)], [type, 60, off, 50]); }
  t.set('lockP', 0.4);
  assert.deepEqual([t.diff.text, ...drives(sim)], ['2-way, 40%', 40, 40, 50]);
  t.set('preload', 90);
  assert.deepEqual(drives(sim), [40, 40, 90]);
  t.setDiff('locked');
  assert.deepEqual([t.diff.text, shown(sim), ...drives(sim)], ['Locked', '', 100, 100, 0]);
  t.setDiff('nonsense');
  assert.equal(t.diff.value, 'locked');
});

test('a locked one that is opened in Drift starts firm, in Grip as usual', () => {
  const drift = make(DRIFT), grip = make();
  drift.tuning.setDiff('2-way');
  assert.deepEqual(drives(drift), [80, 80, 60]);
  grip.tuning.setDiff('locked');
  grip.tuning.setDiff('1-way');
  assert.deepEqual(drives(grip), [50, 0, 50]);
});

test('tunes from before drive as they did until the differential is touched', () => {
  for (const place of [GRIP, DRIFT]) {
    const old = tune => { const sim = make({ ...place, save: { tune } }); sim.tuning.use('mine'); return sim; };
    assert.deepEqual(drives(old({ lockP: 0.7 })), [70, 40, 75], 'what it did not say was 55, 40 and 75 with the part');
    assert.deepEqual(drives(old({ preload: 120 })), [55, 40, 120]);
    const sim = old({ lockP: 0.1, lockC: 0.3, preload: 200 }), t = sim.tuning;
    assert.deepEqual(drives(sim), [10, 30, 200]);
    assert.equal(t.diff.value, '');
    assert.match(t.diff.text, /10%.*30%/);
    assert.ok(Object.hasOwn(t.diff.kinds, '') && shown(sim) === 'lockP,preload');
    assert.deepEqual([slider(sim, 'lockP').text, slider(sim, 'preload').text], ['10%', '200 Nm'], 'the sliders tell the truth');
    t.set('preload', 100);
    assert.deepEqual(drives(sim), [10, 30, 100]);
    t.setDiff('1.5-way');
    assert.deepEqual(drives(sim), [20, 10, 100]);
    assert.ok(!Object.hasOwn(t.diff.kinds, ''));
  }
});

test('each thing goes back, and nothing is left in the tune', () => {
  const sim = make(), t = sim.tuning, left = () => Object.keys(sim.save.tune).filter(k => /lock|preload/.test(k));
  t.setDiff('2-way');
  t.set('lockP', 0.8);
  t.set('preload', 20);
  assert.ok(t.diff.changed && slider(sim, 'lockP').changed && t.changed);
  t.revert('lockP');
  assert.deepEqual(drives(sim), [50, 50, 20]);
  t.revert('preload');
  t.setDiff('1.5-way');
  assert.deepEqual([left(), t.diff.changed, t.changed], [[], false, false]);
  t.setDiff('locked');
  assert.ok(t.changed, 'also with no slider to show it');
  t.revertAll();
  assert.deepEqual([left(), t.diff.value], [[], '1.5-way']);
  const drift = make(DRIFT).tuning;
  drift.setDiff('2-way');
  const lock = drift.sliders().find(s => s.def.k === 'lockP');
  assert.deepEqual([lock.changed, lock.backText], [true, 'Locked']);
  drift.revert('lockP');
  assert.equal(drift.diff.value, 'locked');
});

test('an own tune keeps type and sliders', () => {
  const sim = make(), t = sim.tuning;
  t.setDiff('1-way');
  t.set('lockP', 0.7);
  assert.equal(t.save('Mine'), undefined);
  t.setDiff('locked');
  t.revertAll();
  assert.deepEqual([t.reference, t.diff.changed, ...drives(sim)], ['Mine', false, 70, 0, 50]);
});

test('without the part there is nothing to set; Free build can go back to the car\u2019s own', () => {
  const sim = make({ save: { parts: {} } }), t = sim.tuning;
  assert.deepEqual([t.diff, shown(sim)], [null, '']);
  assert.ok(t.shut().some(p => p.id === 'lsd' && p.opens.includes('lockP')));
  sim.garage.setFree(true);
  assert.deepEqual([t.diff.value, t.diff.text, shown(sim), ...drives(sim)], ['stock', 'Torsen, as it came', '', 40, 40, 10]);
  t.setDiff('2-way');
  assert.deepEqual(drives(sim), [50, 50, 50]);
  t.setDiff('stock');
  assert.deepEqual([t.diff.value, t.changed, ...drives(sim)], ['stock', false, 40, 40, 10]);
  sim.choose({ car: TRUCK, track: 'offroad', mode: 'ta' });
  sim.garage.setFree(true);
  assert.equal(t.diff.value, 'locked', 'trucks lock theirs on dirt');
  sim.garage.setFree(false);
  assert.equal(t.diff, null);
});

test('cars that are built with more to set keep it', () => {
  const sim = make({ car: GT3 }), t = sim.tuning;
  assert.deepEqual([t.diff, shown(sim)], [null, 'lockP,lockC']);
  t.set('lockP', 1);
  t.set('lockC', 0.1);
  assert.deepEqual(drives(sim), [100, 10, 20]);
  t.revert('lockC');
  assert.deepEqual(drives(sim), [100, 30, 20]);
  sim.choose({ car: F1 });
  assert.deepEqual([t.diff, shown(sim)], [null, 'lockP,lockC,preload']);
});

test('the simple set-up moves the lock and keeps the type, and says why it cannot move a locked one', () => {
  const sim = make(), power = s => simple(s.tuning).find(x => x.id === 'power');
  sim.tuning.setDiff('2-way');
  power(sim).set(5);
  assert.deepEqual(drives(sim), [90, 90, 150]);
  power(sim).set(-5);
  assert.deepEqual(drives(sim), [20, 20, 0]);
  const note = power(make(DRIFT));
  assert.ok(!note.needs && /locked/.test(note.note));
});

test('the shop says what the part does', () => {
  const lsd = sim => sim.garage.parts().find(p => p.id === 'lsd');
  assert.match(lsd(make(DRIFT)).idle, /^In Drift the differential is locked/);
  assert.equal(lsd(make()).idle, '');
  for (const car of ['mustang', ...Object.keys(data.cars)]) { const p = lsd(make({ car })); if (p) assert.ok(!/2-way/.test(p.n) && /lock and preload/.test(p.d), `${car}: ${p.n}, ${p.d}`); }
});
