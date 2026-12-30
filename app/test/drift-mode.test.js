// Drift is one switch: tires, steering, 65 degrees, welded differential and launch come and go together (physics/drift-mode.js, docs/drift-mode.md).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSim } from '../src/physics/sim.js';
import { data, seeded } from './load.js';

const DEG = 180 / Math.PI, DT = 1 / 120, MPH = 0.22, CAR = 'nissan_silvia_s13_1992';
/** A run of this game type that starts on this drive mode, or on a tune of the player's own. */
function run({ mode, key = 's:Stock', own, angle, car = CAR, track = 'fair', save = {}, more = {} }) {
  const tune = own ? { presets: { [car]: [{ n: 'Mine', t: angle === undefined ? {} : { angle }, ty: 'sport', from: own }] } } : angle === undefined ? {} : { edits: { [car]: { [key]: { t: { angle } } } } };
  const start = own ? 'u:Mine' : key, sim = createSim({ ...data, save: { opts: { time: 0, csHelp: 0.85 }, gmTuneV: 53, gmTune: { drift: start, ta: start, race: start, drag: start, offroad: start, dirt: start }, ...tune, ...save }, random: seeded(3), ...more });
  sim.start({ car, track, mode });
  sim.state.cd = 0;
  return sim;
}
/** Everything that belongs together, after a moment of driving: which model has the tires, the lock, the differential. */
function seen(sim) {
  const c = sim.state;
  Object.assign(c, { vx: 30 / MPH * Math.cos(c.a), vy: 30 / MPH * Math.sin(c.a) });
  for (let i = 0; i < 5; i++) sim.step(DT, { throttle: 0.5, brake: 0, steer: 0 });
  const drift = sim.drifts;
  assert.equal(!!c.feel, !drift, 'road.js keeps what each tire feels, the drift model does not');
  assert.equal(c.chassis.diff[1].power === 1, drift, 'welded only in drift');
  return { drift, lock: Math.round(sim.lock * DEG) };
}
/** The share of three seconds that it slides after a handbrake turn, with the gas down. */
function slides(sim) {
  const c = sim.state, at = [c.x, c.y];
  Object.assign(c, { vx: 40 / MPH * Math.cos(c.a), vy: 40 / MPH * Math.sin(c.a) });
  let held = 0, n = 0;
  for (let t = 0; t < 5; t += DT) {
    Object.assign(c, { x: at[0], y: at[1] });
    sim.step(DT, t < 0.7 ? { throttle: t < 0.5 ? 0 : 1, brake: 0, steer: 1, hand: t < 0.5 } : { throttle: 1, brake: 0, steer: 0.6 });
    const b = Math.abs(Math.atan2(-c.vx * Math.sin(c.a) + c.vy * Math.cos(c.a), c.vx * Math.cos(c.a) + c.vy * Math.sin(c.a)) * DEG);
    if (t > 2) { n++; if (b > 15 && b < 70) held++; }
  }
  return held / n;
}

test('the Drift game type is drift with every drive mode and tune', () => {
  for (const key of ['s:Drift', 's:Stock', 's:Sport / Track', 'mine']) assert.deepEqual(seen(run({ mode: 'drift', key })), { drift: true, lock: 65 }, key);
  assert.deepEqual(seen(run({ mode: 'drift', own: 's:Stock' })), { drift: true, lock: 65 });
});

test('a formula car has no Drift drive mode: in Drift it keeps its own lock until the player turns the kit on', () => {
  const f1 = { car: 'redbull_rb22_2026', key: 's:Sport / Track' };
  const own = seen(run({ mode: 'drift', ...f1 }));
  assert.ok(own.drift && own.lock < 30, `${own.lock}`);
  assert.deepEqual(seen(run({ mode: 'drift', ...f1, angle: 1 })), { drift: true, lock: 65 });
});

test('elsewhere the Drift drive mode and a tune made from it are, the others are not', () => {
  for (const mode of ['ta', 'race']) {
    assert.deepEqual(seen(run({ mode, key: 's:Drift' })), { drift: true, lock: 65 }, mode);
    assert.deepEqual(seen(run({ mode, own: 's:Drift' })), { drift: true, lock: 65 }, mode);
    for (const key of ['s:Stock', 's:Sport / Track', 'mine']) assert.deepEqual(seen(run({ mode, key })), { drift: false, lock: 35 }, `${mode} ${key}`);
    assert.deepEqual(seen(run({ mode, own: 's:Stock' })), { drift: false, lock: 35 }, mode);
  }
});

test('the switch turns it on for an own tune, and off again', () => {
  assert.deepEqual(seen(run({ mode: 'ta', own: 's:Stock', angle: 1 })), { drift: true, lock: 65 });
  assert.deepEqual(seen(run({ mode: 'race', own: 's:Drift', angle: 0 })), { drift: false, lock: 35 });
});

test('off in Drift: the lock the car left the factory with, everything else stays drift', () => {
  for (const [car, lock] of [[CAR, 37], ['mustang', 34], ['toyota_ae86_trueno', 34]]) {
    const now = seen(run({ mode: 'drift', own: 's:Stock', angle: 0, car }));
    assert.equal(now.drift, true);
    assert.ok(Math.abs(now.lock - lock) <= 2, `${car}: ${now.lock}`);
  }
});

test('a time trial with the angle kit slides as in Drift, and without it does not', () => {
  assert.ok(slides(run({ mode: 'drift' })) > 0.9);
  assert.ok(slides(run({ mode: 'ta', own: 's:Stock', angle: 1 })) > 0.9);
  assert.ok(slides(run({ mode: 'ta' })) < 0.3); // it spins, past 160 degrees: this is only the time it takes to turn through the angles of a slide, 0.24 with its factory Ackermann and 0.16 without
});

test('it counts for nothing on the Drag Strip, where trucks crawl, on v4.8\u2019s older tires and in its recordings', () => {
  assert.equal(run({ mode: 'drag', track: 'drag', key: 's:Drift' }).drifts, false);
  assert.equal(run({ mode: 'ta', track: 'park', car: 'ford_bronco_4dr_2022', key: 's:Drift' }).drifts, false);
  assert.equal(run({ mode: 'ta', key: 's:Drift', save: { opts: { time: 0, tyreModel: 'classic' } } }).drifts, false);
  assert.equal(run({ mode: 'ta', key: 's:Drift', more: { as48: true } }).drifts, false);
});

test('the switch in SETUP: kept with the tune, forgotten where it says what is usual, and it changes a run at once', () => {
  const sim = run({ mode: 'ta' }), { tuning } = sim, tune = () => sim.save.tuneBy[CAR];
  assert.deepEqual(tuning.angle(), { on: false, changed: false, counts: true, drift: false });
  tuning.setAngle(true);
  assert.deepEqual(tuning.angle(), { on: true, changed: true, counts: true, drift: false });
  assert.deepEqual(seen(sim), { drift: true, lock: 65 });
  assert.equal(tuning.save('Sideways'), undefined);
  tuning.use('s:Stock');
  assert.equal(sim.drifts, false, 'the drive mode itself is as it came');
  tuning.setAngle(true);
  tuning.use('s:Drag');
  assert.equal(sim.drifts, false);
  tuning.use('s:Stock');
  assert.equal(sim.drifts, true, 'an edit of a drive mode stays with it, as with every slider');
  tuning.setAngle(false);
  assert.equal(tune().angle, undefined);
  assert.equal(sim.drifts, false);
  tuning.use('u:Sideways');
  assert.equal(sim.drifts, true);
  const text = tuning.toText();
  tuning.use('s:Stock');
  assert.ok(tuning.fromText(text));
  assert.equal(sim.drifts, true, 'and it travels with the tune as text');
  tuning.revertAll();
  assert.equal(sim.drifts, false);
});

test('changing it in the middle of a run, also in a slide, gives no broken numbers', () => {
  const sim = run({ mode: 'ta' }), c = sim.state, at = [c.x, c.y];
  Object.assign(c, { vx: 50 / MPH * Math.cos(c.a), vy: 50 / MPH * Math.sin(c.a) });
  for (let i = 0; i < 1200; i++) {
    if (i % 150 === 149) sim.tuning.setAngle(i % 300 === 149);
    Object.assign(c, { x: at[0], y: at[1] });
    sim.step(DT, { throttle: 0.8, brake: 0, steer: Math.sin(i / 90), hand: i % 200 < 20 });
    assert.ok([c.vx, c.vy, c.a, c.av, c.steer].every(Number.isFinite), `step ${i}`);
    assert.ok(Math.abs(c.av) < 8 && c.sp * MPH < 200, `step ${i}: ${c.av} rad/s, ${c.sp * MPH} mph`);
  }
});
