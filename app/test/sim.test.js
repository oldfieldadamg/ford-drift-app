// The copied driving model must do exactly what the live game did (see tools/golden.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { recordings, replay, spread } from './load.js';

const FIELDS = ['x', 'y', 'z', 'a', 'vx', 'vy', 'av'];

function matches(name) {
  const rec = recordings[name];
  const run = replay(rec, {
    onSample(got, i) {
      const s = rec.samples[i];
      assert.equal(got.t, s.t);
      for (const f of FIELDS) {
        if (s[f] === null) assert.equal(got[f], null, `${name} t=${s.t} ${f}`);
        else assert.ok(Math.abs(got[f] - s[f]) <= 1e-6, `${name} t=${s.t} ${f}: ${got[f]}, live game ${s[f]}`);
      }
    },
  });
  assert.equal(run.samples.length, rec.samples.length);
  assert.deepEqual(run.events, rec.events, `${name}: messages and hits`);
  assert.equal(run.marks, rec.marks, `${name}: tyre marks`);
  assert.ok(Math.abs(run.sim.state.score - rec.score) <= 1e-6, `${name}: score`);
  assert.ok(Math.abs(run.sim.state.maxAngle - rec.maxAngle) <= 1e-6, `${name}: angle`);
  return run;
}

for (const name of Object.keys(recordings).filter(n => recordings[n].inputs)) {
  test(`${name} matches the live game`, () => { matches(name); });
}

test('60 Hz and 120 Hz screens: the copy is no further apart than the live game', () => {
  const live = spread(recordings['mustang-depot-drift-120'].samples, recordings['mustang-depot-drift-240'].samples);
  const copy = spread(matches('mustang-depot-drift-120').samples, matches('mustang-depot-drift-240').samples);
  assert.ok(copy <= live + 1e-5, `copy ${copy}, live game ${live}`);
});
