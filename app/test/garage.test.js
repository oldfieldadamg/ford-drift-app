// The garage and the Tuning Bay against what v4.8's menu says and does (app/test/live/menu.json, written by tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { PARAM_DEFS, TRACK_PACK } from '../src/physics/car-data.js';
import { MADE_UP } from '../src/physics/parts.js';

const make = save => createSim({ ...data, save, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
/** v4.8's words with the names of 5.1: Rally is Dirt now, and the park and dirt tracks have a choice each. */
const renamed = v => JSON.parse(JSON.stringify(v ?? null).replaceAll('s:Rally', 's:Dirt').replace(/s:(Sport \/ Track|Drag|Stock)/g, 's:Grip').replace('runs on Rally', 'runs on Dirt').replace('Off-road runs on', 'Off-road park runs on')) ?? undefined;
/** Upgrades in five levels are gone since the SHOP came: v4.8's numbers without them. Nitrous is a part now. */
const UP = { engine: { power: 0.08, maxSpeed: 0.04 }, tires: { grip: 0.06 }, susp: { stability: 0.12, yawResp: 0.05 }, steer: { steerRate: 0.05 }, kit: { scoreMul: 0.1 } };
const NITROUS = ['air', 'boostMul', 'boostRegen'];
function plain(P, up = {}) {
  if (!P) return P;
  const out = Object.fromEntries(Object.entries(P).filter(([k]) => !NITROUS.includes(k)));
  for (const [name, level] of Object.entries(up)) for (const [k, share] of Object.entries(UP[name] || {})) out[k] = +(out[k] / (1 + share * level)).toFixed(6);
  for (const k of Object.values(UP).flatMap(Object.keys)) out[k] = +(+out[k]).toPrecision(4);
  return out;
}
const numbers = b => Object.fromEntries(Object.entries(b).filter(([k, v]) => !['usual', 'shod'].includes(k) && ['number', 'string', 'boolean'].includes(typeof v)).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(6) : v]));

/** On asphalt outside Drift ride height and softness no longer take a share off these two numbers: springs and the height of the weight do it (chassis.js). */
const spare = (P, { gm, track }) => { if (gm.mode === 'drift' || track === 'offroad' || !P) return P; const { grip: _, yawResp: __, ...rest } = P; return rest; };
/** Of v4.8's three modes for asphalt only the car as it comes is left, on its own tires, so their made-up numbers are gone. */
const oneGrip = (P, { gm, track }) => { if (gm.mode === 'drift' || track === 'offroad' || !P) return P; const { hbGrip: _, smoke: __, maxSpeed: ___, ...rest } = real(P); return rest; };
/** A truck on the tires it comes on reaches its published top speed, v4.8 took 2% off; and the AE86 stands on ordinary tires, no longer on ones for sliding. */
const SOLD = { f150_raptor_r: ['maxSpeed'], ford_bronco_4dr_2022: ['maxSpeed'], toyota_ae86_trueno: [...MADE_UP, 'dirtK', 'hbGrip', 'smoke'] };
const NEWER = ['mustang', 'f150_raptor_r'], REWORDED = [...NEWER, 'ford_gt_2017', 'toyota_ae86_trueno']; // braking tests found since v4.8; and cars whose sources are told more exactly
const REAL = ['mustang', 'ford_mustang_mach1_2021', 'ford_gt_2017', 'chevrolet_corvette_c8', 'f150_raptor_r']; // real gears since v4.8, and the Raptor R is the truck of 2024: its times may move a little, the published ones beside them may not
/** These drive with their published weight now (realWeight() in drivetrain.js), and what goes with it. */
const WEIGHED = ['mustang', 'ford_gt_2017', 'f150_raptor_r', 'toyota_ae86_trueno', 'redbull_rb22_2026'], light = (id, P) => { if (!P || !WEIGHED.includes(id)) return P; return Object.fromEntries(Object.entries(P).filter(([k]) => !['mass', 'power', 'brake', 'grip', 'yawResp'].includes(k))); };
const noAids = (id, P) => (P && id === 'toyota_ae86_trueno' ? { ...P, stability: 0 } : P); // an old car has no stability control
/** The sliders that no real car has are gone: a tune's own numbers for them no longer count. */
const real = P => (P ? Object.fromEntries(Object.entries(P).filter(([k]) => ![...MADE_UP, 'dirtK'].includes(k))) : P);
test('a save from v4.8 gives the same numbers, tunes and words for every car', t => {
  const { mustang } = TRACK_PACK;
  TRACK_PACK.mustang = 1900; // v4.8's weight of the Dark Horse SC
  t.after(() => { TRACK_PACK.mustang = mustang; });
  for (const want of live.menu.filter(m => m.save.car !== 'cartoon_sports_car_orig')) { // it left the game
    for (const k of ['perf', 'about']) if (want[k]) want[k] = JSON.parse(JSON.stringify(want[k]).replace(/tyre/g, 'tire')); // American spelling since 7.2
    const sim = make(want.save), { garage, tuning } = sim;
    Object.assign(sim.save.gmTune, want.save.gmTune); // 5.1 starts every race type on its own mode once
    const own = Object.keys(want.save.tune || {}).length || Object.keys(want.save.presets || {}).length ? real : P => P;
    const sold = SOLD[want.save.car], top = P => (P && sold ? Object.fromEntries(Object.entries(P).filter(([k]) => !sold.includes(k))) : P);
    assert.deepEqual(top(own(light(want.save.car, spare(plain(numbers(sim.params)), want.save)))), top(own(light(want.save.car, spare(noAids(want.save.car, plain(want.P, want.save.up)), want.save)))), `${want.name}: physics numbers`);
    if (!want.save.up) assert.equal(garage.cars().find(c => c.id === want.save.car).line, want.line.replace('700 hp · AWD · Off-roader', '720 hp · AWD · Off-roader'), want.name);
    if (!want.save.up && !sold?.includes('maxSpeed')) assert.equal(garage.figures()[1][0], want.figures[1], want.name); // the first is the real power now, the third the real grip
    if (want.save.car === 'redbull_rb22_2026' && want.save.track !== 'offroad' && /Drift|Drag/.test(want.next)) continue; // the F1 car only has Grip now
    if (want.perf) {
      const p = garage.performance();
      const newer = NEWER.includes(want.save.car), same = rows => rows.filter(([what]) => !newer || !/^(70|60)-0/.test(what));
      if (REAL.includes(want.save.car)) for (const [i, [what, real, ours]] of same(p.rows).entries()) {
        const [name, published, before] = same(want.perf)[i];
        assert.deepEqual([what, real], [name, published], want.name);
        assert.ok(ours === before || Math.abs(parseFloat(ours) / parseFloat(before) - 1) < 0.03, `${want.name}, ${what}: ${ours}, in v4.8 ${before}`);
      } else assert.deepEqual(same(p.rows), same(want.perf), want.name);
      if (!REWORDED.includes(want.save.car)) assert.ok(want.about.startsWith(p.about), `${want.name}: ${p.about}`);
    }
    if (want.save.car === 'redbull_rb22_2026' && want.save.track === 'offroad') continue; // it cannot go there, and v4.8 left its tune alone
    tuning.use(tuning.starts().find(s => s.id === (want.save.track === 'offroad' ? 'offroad' : want.save.gm.mode)).chosen);
    assert.deepEqual(oneGrip(own(light(want.save.car, spare(plain(numbers(sim.params)), want.save))), want.save), oneGrip(own(light(want.save.car, spare(noAids(want.save.car, plain(want.used, want.save.up)), want.save))), want.save), `${want.name}: on its drive mode`);
    assert.deepEqual(sim.save.tuneTag, renamed(want.tags), want.name);
    const kept = want.save.car === 'toyota_ae86_trueno' ? JSON.parse(JSON.stringify(want.kept).replace('"ty":"drift"', '"ty":"sport"')) : want.kept; // it stands on ordinary tires now
    assert.deepEqual(sim.save.myTune, kept, want.name);
  }
});

test('only trucks may go on the dirt', () => {
  const sim = make({}), g = sim.garage;
  assert.equal(g.allowed('offroad'), 'trucks');
  sim.choose({ car: 'redbull_rb22_2026' });
  assert.deepEqual([g.allowed('offroad'), g.allowed('fair'), g.allowed('proving')], ['never', 'yes', 'never']);
  sim.choose({ car: 'f150_raptor_r' });
  assert.equal(g.allowed('offroad'), 'yes');
});

test('own tunes: save, rename, start a race type on one, delete', () => {
  const sim = make({}), t = sim.tuning, slider = k => t.sliders().find(s => s.def.k === k);
  assert.equal(slider('awdF'), undefined); // rear-wheel drive
  t.set('hbGrip', 1.4);
  assert.ok(slider('hbGrip').changed);
  assert.equal(t.suggestName(), 'Custom (Drift 1)');
  assert.equal(t.save('  Mine  '), undefined);
  assert.equal(t.reference, 'Mine');
  assert.equal(slider('hbGrip').changed, false);
  t.setStart('race', 'u:Mine');
  assert.equal(t.rename('u:Mine', 'Better'), undefined);
  assert.equal(sim.save.gmTune.race, 'u:Better');
  t.use('s:Drift');
  assert.equal(slider('hbGrip').value, 1);
  t.set('hbGrip', 0.7);
  t.revert('hbGrip');
  assert.equal(slider('hbGrip').changed, false);
  t.use('u:Better');
  assert.equal(slider('hbGrip').value, 1.4);
  assert.ok(t.save('') && t.save('BETTER') === undefined);
  t.save('Other');
  assert.match(t.rename('u:Other', 'better'), /already/);
  t.remove('u:Better');
  assert.equal(sim.save.gmTune.race, 's:Grip');
  assert.deepEqual(t.presets().filter(p => p.own).map(p => p.name), ['Other']);
  for (let i = 0; i < 7; i++) assert.equal(t.save(`T${i}`), undefined);
  assert.match(t.save('one more'), /Up to 8/);
});

test('the player\'s sliders come back after a drive mode', () => {
  const t = make({ tune: { hbGrip: 1.3 } }).tuning;
  t.use('s:Drift');
  assert.ok(!t.mine);
  t.use('mine');
  assert.equal(t.sliders().find(s => s.def.k === 'hbGrip').value, 1.3);
});

test('a tune as text goes out and in again, and nonsense is refused', () => {
  const a = make({ tune: { power: 700, ride: 20 } }), b = make({});
  assert.ok(b.tuning.fromText(a.tuning.toText()));
  assert.deepEqual(numbers(b.params), numbers(a.params));
  const before = JSON.stringify(b.save.tune);
  for (const text of ['', '{', '{}', 'null', '{"tune":5}', '{"tune":{"power":"a"}}', '{"tune":{"grip":6}}']) assert.equal(b.tuning.fromText(text), false, text);
  assert.equal(JSON.stringify(b.save.tune), before);
  assert.ok(b.tuning.fromText('{"tune":{"hbGrip":9999}}'));
  assert.equal(b.save.tune.hbGrip, PARAM_DEFS.find(d => d.k === 'hbGrip').max);
});

test('the menu can leave a run and go back to it, tuned', () => {
  const sim = make({});
  sim.start({ car: 'mustang', track: 'fair', mode: 'ta' });
  for (let i = 0; i < 600; i++) sim.step(1 / 120, { throttle: 1 });
  const { x } = sim.state, { power } = sim.params;
  sim.leave();
  sim.step(1 / 120, { throttle: 1 });
  assert.equal(sim.state.x, x);
  sim.tuning.set('power', 900);
  sim.back();
  sim.step(1 / 120, { throttle: 1 });
  assert.notEqual(sim.state.x, x);
  assert.ok(sim.params.power > power);
});

test('a parked car for the menu changes nothing in the save', () => {
  const sim = make({ tune: { grip: 6 }, track: 'haruna', gm: { mode: 'ta' } }), before = JSON.stringify(sim.save);
  sim.park({ car: 'mustang', track: 'skid' });
  assert.equal(JSON.stringify(sim.save), before);
  assert.equal(sim.track.pad, true);
  sim.back(); // there is no run to go back to
  assert.equal(sim.mode, 'menu');
});

test('the set-up of a car: springs, bars, pressures and differential are kept, go into tunes and text, and go back', () => {
  const sim = make({}), t = sim.tuning, slider = k => t.sliders().find(s => s.def.k === k);
  assert.ok(slider('sprF') && !slider('soft') && slider('psiF') && t.diff.value === 'welded' && t.test().on === 'drift', 'Drift starts with a welded differential');
  sim.choose({ track: 'offroad', mode: 'ta', car: 'f150_raptor_r' });
  assert.ok(slider('sprF') && !slider('psiF') && !slider('camF') && t.diff.value === 'welded' && t.test().on === 'dirt', 'trucks lock theirs on dirt, where pressure and camber have no known effect');
  sim.choose({ car: 'mustang' });
  assert.equal(t.diff.value, 'torsen');
  sim.choose({ track: 'fair', mode: 'ta' });
  t.use('s:Grip');
  assert.ok(slider('sprF') && !slider('soft') && t.test());
  const usual = slider('sprF').value;
  assert.equal(slider('psiF').text, '33.0 psi');
  assert.deepEqual([t.diff.value, slider('lockP').text], ['torsen', '40%']);
  t.set('sprF', usual * 1.5);
  t.set('arbR', 0);
  t.setDiff('welded');
  assert.ok(slider('sprF').changed && slider('lockC').changed);
  assert.equal(t.diff.value, 'welded');
  t.set('preload', 50);
  assert.equal(t.diff.value, '');
  assert.equal(t.save('Mine'), undefined);
  t.use('s:Drift');
  assert.ok(!slider('sprF').changed && slider('arbR').value > 0);
  t.use('u:Mine');
  assert.ok(Math.abs(slider('sprF').value - usual * 1.5) < 1e-9 && slider('arbR').value === 0 && t.reference === 'Mine' && !slider('sprF').changed);
  const other = make({});
  other.choose({ track: 'fair', mode: 'ta' });
  assert.ok(other.tuning.fromText(t.toText()));
  assert.equal(other.save.tune.arbR, 0);
  t.use('s:Grip');
  t.set('sprF', 1e9);
  assert.equal(slider('sprF').value, slider('sprF').def.max);
  t.revert('sprF');
  assert.ok(!('sprF' in sim.save.tune) && !slider('sprF').changed);
});

test('a tune from before, with softer suspension, has softer springs and bars now', () => {
  const at = soft => { const sim = make({ tune: { soft }, gm: { mode: 'ta' } }), t = sim.tuning; t.use('mine'); return Object.fromEntries(t.sliders().map(s => [s.def.k, s.value])); }, a = at(0.3), b = at(0.7);
  assert.ok(Math.abs(b.sprF / a.sprF - 0.81) < 1e-6 && Math.abs(b.arbR / a.arbR - 0.76) < 1e-6, JSON.stringify([a, b]));
});
