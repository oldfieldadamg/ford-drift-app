// Grip on asphalt is the car's own in every drive mode: only tires and parts change it. The three modes Sport / Track, Stock and Drag are one, and saves come along (Adam, Dec 31).
import assert from 'node:assert/strict';
import test from 'node:test';
import { soldOn, TYRES } from '../src/physics/car-data.js';
import { V4P_G } from '../src/physics/drivetrain.js';
import { driftGrip, latLimit, skidpad } from '../src/physics/grip.js';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const make = (save, more) => createSim({ ...data, save, random: seeded(5), onEvent(type, d) { if (type === 'error') throw d.error; }, ...more });
const CARS = ['mustang', ...Object.keys(data.cars)], near = (a, b, what) => assert.ok(Math.abs(a / b - 1) < 1e-9, `${what}: ${a} and not ${b}`);
/** Sideways, g, slowly enough that no wing helps, and what the brakes have of their published grip. */
const holds = sim => { const { car } = sim.state, P = sim.params; return { side: latLimit(car, P, P.grip, 0) / V4P_G, slide: driftGrip(car, P, P.grip, 0), brakes: sim.state.v4pE.mu }; };

test('every car has its measured grip in every drive mode, sideways and in braking', () => {
  for (const id of CARS) for (const key of ['s:Drift', 's:Grip', 'mine']) {
    const sim = make({});
    sim.choose({ car: id, track: 'fair', mode: 'ta' });
    sim.tuning.use(key);
    sim.start({ car: id, track: 'fair', mode: 'ta' });
    const now = holds(sim), g = skidpad(sim.state.car);
    near(now.side, g, `${id} ${key}, corners`);
    near(now.slide, g, `${id} ${key}, drift`);
    near(now.brakes, 1, `${id} ${key}, brakes`);
  }
});

test('the garage shows that grip, in g, whatever the drive mode', () => {
  const sim = make({}), shown = () => sim.garage.figures()[2][0];
  for (const mode of ['drift', 'ta', 'race', 'drag']) { sim.choose({ track: mode === 'drag' ? 'drag' : 'fair', mode }); assert.equal(shown(), 'Grip 1.11 g', mode); }
  sim.choose({ car: 'f150_raptor_r', track: 'offroad', mode: 'race' });
  assert.equal(shown(), 'Grip 0.70 g');
});

test('tires that the player picks in Free build do change it', () => {
  const at = tyre => { const sim = make({ free: { mustang: 1 }, track: 'fair', gm: { mode: 'ta' } }, { anyPart: false }); sim.tuning.use('s:Grip'); sim.garage.setTyre(tyre); sim.start({ car: 'mustang', track: 'fair', mode: 'ta' }); return holds(sim); };
  const own = at('sport'), semi = at('semi'), street = at('street');
  assert.ok(semi.side > own.side * 1.05 && semi.brakes > 1.1 && street.side < own.side * 0.97 && street.brakes < 0.95, JSON.stringify([own, semi, street]));
});

test('an opponent corners and brakes alike, whatever drive mode the player last had on that car', () => {
  const at = key => {
    const sim = make({});
    sim.choose({ car: 'ford_gt_2017', track: 'fair', mode: 'ta' });
    sim.tuning.use(key);
    sim.choose({ car: 'mustang', track: 'suzuka', mode: 'race' });
    sim.save.gm.botCars = 'mixed';
    sim.start({ car: 'mustang', track: 'suzuka', mode: 'race' });
    const { P } = sim.state.bots.find(b => b.car.id === 'ford_gt_2017');
    return P.grip / P.usual;
  };
  near(at('s:Drift'), at('s:Grip'), 'grip against usual');
});

test('each car comes on tires of its own; those for sliding are not what it was tested on', () => {
  assert.equal(soldOn({ look: { tyre: 'drift' } }), 'sport');
  assert.equal(soldOn({ look: { tyre: 'nonsense' } }), 'sport');
  assert.equal(soldOn(undefined), 'sport');
  for (const id of CARS) assert.ok(TYRES[soldOn({ look: data.cars[id]?.look })], id);
});

const OLD = { shop: 1, gmTuneV: 53, gmTune: { drift: 's:Drift', offroad: 's:Off-road', dirt: 's:Dirt', ta: 's:Sport / Track', race: 's:Sport / Track', drag: 's:Drag' }, track: 'fair', gm: { mode: 'ta' } };
const SPORT = { grip: 2.52, oversteer: 0.58, stability: 1.44, yawResp: 5.25 }; // what the old mode put into the tune
const open = more => make(structuredClone({ ...OLD, ...more }), { anyPart: false });

test('a save on one of the three old modes is on Grip, on its own tires, without their numbers', () => {
  for (const key of ['s:Sport / Track', 's:Stock', 's:Drag']) {
    const { save, tuning } = open({ tuneTag: { mustang: key, ford_gt_2017: key }, tune: { ...SPORT, psiF: 30 }, tuneBy: { ford_gt_2017: { ...SPORT } }, lookBy: { mustang: { tyre: 'semi', wFin: 'gold' } }, gmPick: { key, for: 'mustang|fair|ta|0' } });
    assert.deepEqual([save.tuneTag, save.tune, save.tuneBy.ford_gt_2017, save.lookBy.mustang], [{ mustang: 's:Grip', ford_gt_2017: 's:Grip' }, { psiF: 30 }, {}, { tyre: 'sport', wFin: 'gold' }], key);
    assert.deepEqual([save.gmTune.ta, save.gmTune.race, save.gmTune.drag, save.gmTune.drift, save.gmPick.key], ['s:Grip', 's:Grip', 's:Grip', 's:Drift', 's:Grip'], key);
    assert.equal(tuning.sliders().find(s => s.def.k === 'psiF').value, 30, key);
    assert.equal(save.presets?.mustang?.length || 0, 0, key);
    assert.equal(save.free?.mustang, undefined, `${key}: no Free build because of the old mode's tires`);
  }
});

test('what was set in each of them is kept: the first goes on in Grip, the others are tunes of the player\'s own', () => {
  const edits = { mustang: { 's:Drift': { t: { angle: 0 }, ty: 'drift' }, 's:Sport / Track': { t: { psiF: 31 }, ty: 'semi' }, 's:Stock': { t: { psiF: 31 }, ty: 'sport' }, 's:Drag': { t: { psiR: 18, grip: 5 }, ty: 'semi' } } };
  const { save, tuning } = open({ tuneTag: { mustang: 's:Drift' }, tune: { grip: 1.4 }, edits });
  assert.deepEqual(save.edits.mustang, { 's:Drift': edits.mustang['s:Drift'], 's:Grip': { t: { psiF: 31 }, ty: 'sport' } });
  assert.deepEqual(save.presets.mustang, [{ n: 'Drag setup', t: { psiR: 18 }, ty: 'sport', from: 's:Grip' }]);
  tuning.use('s:Grip');
  const psi = k => tuning.sliders().find(s => s.def.k === k).value;
  assert.equal(psi('psiF'), 31);
  tuning.use('u:Drag setup');
  assert.equal(psi('psiR'), 18);
  const once = JSON.stringify(save), again = make(JSON.parse(once), { anyPart: false });
  assert.equal(JSON.stringify(again.save), once, 'nothing more happens at the next start');
});

test('the car stands on the old Drag mode with changes, and Sport / Track had others', () => {
  const { save } = open({ tuneTag: { mustang: 's:Drag' }, tune: { ...SPORT, psiR: 18 }, edits: { mustang: { 's:Sport / Track': { t: { psiF: 31 }, ty: 'semi' } } } });
  assert.deepEqual([save.tune, save.presets.mustang.map(p => [p.n, p.t]), save.edits.mustang], [{ psiF: 31 }, [['Drag setup', { psiR: 18 }]], {}]);
});

test('a set-up for the drag strip does not get into races by itself: it is a tune, unless the car stands on it', () => {
  const edits = { mustang: { 's:Drag': { t: { psiR: 18 }, ty: 'semi' } } };
  for (const key of ['s:Stock', 's:Sport / Track', 's:Drift']) {
    const { save } = open({ tuneTag: { mustang: key }, tune: {}, edits });
    assert.deepEqual([save.tune.psiR, save.edits.mustang['s:Grip'], save.presets.mustang.map(p => [p.n, p.t])], [undefined, undefined, [['Drag setup', { psiR: 18 }]]], key);
  }
});

test('own tunes made from an old mode are made from Grip, and in Free build tires that the player chose stay', () => {
  const presets = { mustang: [{ n: 'A', t: { psiF: 30 }, ty: 'semi', from: 's:Sport / Track' }, { n: 'B', t: {}, ty: 'rally', from: 's:Stock' }, { n: 'C', t: {}, ty: 'drift', from: 's:Drift' }] };
  const free = open({ free: { mustang: 1 }, tuneTag: { mustang: 's:Drag' }, lookBy: { mustang: { tyre: 'street' } }, presets }).save, shut = open({ tuneTag: { mustang: 'u:A' }, presets }).save;
  assert.deepEqual(free.presets.mustang.map(p => [p.ty, p.from]), [['sport', 's:Grip'], ['rally', 's:Grip'], ['drift', 's:Drift']]);
  assert.equal(free.lookBy.mustang.tyre, 'street');
  assert.deepEqual(shut.presets.mustang.map(p => p.ty), ['sport', 'sport', 'drift']);
  assert.equal(shut.tuneTag.mustang, 'u:A');
});

test('progress from v4.8 that comes later, and an old name anywhere else, does no harm', () => {
  const sim = open({ tuneTag: { mustang: 's:Grip' } });
  sim.save.tuneTag.ford_gt_2017 = 's:Sport / Track';
  sim.choose({ car: 'ford_gt_2017', mode: 'race' });
  assert.equal(sim.tuning.driveModes().find(m => m.on).key, 's:Grip');
  sim.tuning.use('s:Drag');
  assert.equal(sim.save.tuneTag.ford_gt_2017, 's:Grip');
  for (const save of [{ tuneTag: 5 }, { edits: 'x', presets: 7, gmTune: null }, { edits: { mustang: { 's:Drag': 3 } }, tuneTag: { mustang: 's:Drag' } }]) assert.doesNotThrow(() => make(save));
});
