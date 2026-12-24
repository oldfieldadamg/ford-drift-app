// The driving model on its own: every track and mode, a new player, two runs side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, recordings, replay, seeded } from './load.js';
import { createSim } from '../src/physics/sim.js';

const raise = (type, d) => { if (type === 'error') throw d.error; };
const make = (more = {}) => createSim({ ...data, random: seeded(1), onEvent: raise, ...more });
const drive = (sim, seconds) => { for (let i = 0; i < seconds * 60; i++) sim.step(1 / 60, { throttle: 1, steer: Math.sin(i / 40) * 0.3 }); };

test('every built-in track starts and drives in every mode', () => {
  const tracks = Object.keys(data.colliders);
  assert.equal(tracks.length, 29);
  const sim = make();
  for (const track of tracks) for (const mode of track === 'drag' ? ['drag'] : ['rocktrail', 'river', 'park'].includes(track) ? ['ta'] : ['drift', 'ta', 'race']) {
    sim.start({ car: 'f150_raptor_r', track, mode });
    const from = { x: sim.state.x, y: sim.state.y };
    drive(sim, 5);
    const { x, y, vx, vy, a } = sim.state;
    assert.ok([x, y, vx, vy, a].every(Number.isFinite), `${track} ${mode}: ${[x, y, vx, vy, a]}`);
    assert.ok(Math.hypot(x - from.x, y - from.y) > 50, `${track} ${mode}: the car did not move`);
    assert.equal(sim.state.track, track);
  }
});

test('a new player with no save drives like the live game does for a new player', () => {
  const rec = recordings['mustang-fair-ta'];
  assert.deepEqual(replay(rec, { save: undefined }).samples, replay(rec).samples);
});

test('the player\'s save is not changed', () => {
  const save = structuredClone(recordings['ae86-depot-drift'].save), before = JSON.stringify(save);
  const sim = make({ save });
  sim.start({ car: 'toyota_ae86_trueno', track: 'depot', mode: 'drift' });
  drive(sim, 1);
  assert.equal(JSON.stringify(save), before);
  assert.equal(sim.save.tuneTag.toyota_ae86_trueno, 's:Drift');
});

test('two runs at the same time do not disturb each other', () => {
  const alone = make(), a = make(), b = make();
  for (const s of [alone, a]) s.start({ car: 'mustang', track: 'depot', mode: 'drift' });
  b.start({ car: 'mustang', track: 'haruna', mode: 'ta' });
  drive(alone, 4);
  for (let i = 0; i < 4; i++) { b.step(1 / 60, { throttle: 1 }); }
  drive(a, 4);
  assert.deepEqual([a.state.x, a.state.y, a.state.a], [alone.state.x, alone.state.y, alone.state.a]);
});

test('a car that may not go off-road is refused, and unknown names are errors', () => {
  const sim = make();
  assert.throws(() => sim.start({ car: 'redbull_rb22_2026', track: 'offroad', mode: 'ta' }), /not allowed/);
  for (const car of ['mustang', 'cartoon_sports_car_orig', 'toyota_ae86_trueno']) assert.throws(() => sim.start({ car, track: 'proving', mode: 'ta' }), /not allowed/);
  for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022']) sim.start({ car, track: 'proving', mode: 'ta' });
  assert.throws(() => sim.start({ car: 'nope', track: 'depot', mode: 'ta' }), /Unknown car/);
  assert.throws(() => sim.start({ car: 'mustang', track: 'nope', mode: 'ta' }), /Unknown track/);
  sim.step(1 / 60, {}); // no run yet: nothing to do, no crash
});
