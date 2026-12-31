// Tracks from v4.8's Track Builder drive the same, and a broken one harms nothing. The driving itself is in sim.test.js (own-*).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { buildOwn } from '../src/world/solid.js';

const drawn = live.tracks.tracks, spec = id => structuredClone(drawn[id].spec);
function same(a, b, what) {
  if (typeof b === 'number') assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a}, v4.8 ${b}`);
  else if (b && typeof b === 'object') { assert.equal(Object.keys(a).length, Object.keys(b).length, `${what}: size`); for (const k in b) same(a[k], b[k], `${what} ${k}`); } else assert.equal(a, b, what);
}

for (const id of Object.keys(drawn)) test(`${id}: what the car can hit stands where v4.8 put it`, () => {
  const { solid } = drawn[id], { colliders } = buildOwn(id, spec(id), true);
  for (const k of ['b', 'c', 'cones', 'trunks']) same(colliders[k] || [], solid[k] || [], k);
  same((colliders.walls || []).map(w => [w.x, w.z, w.hx, w.hz, w.top]), (solid.walls || []).map(w => [w.x, w.z, w.hx, w.hz, w.top]), 'walls');
  same(colliders.props, solid.props.map(({ m, ...p }) => p), 'props');
});

test('a broken track is named, and the others still work', () => {
  const custom = { good: spec('owncircuit'), empty: {}, none: null, dot: { name: 'Dot', raw: [[1, 1], [1, 1]], opts: {} }, fair: spec('ownstage') };
  const sim = createSim({ ...data, save: { custom, track: 'dot' } });
  assert.deepEqual(Object.keys(sim.tracks.good), ['good']);
  assert.deepEqual(Object.keys(sim.tracks.broken).sort(), ['dot', 'empty', 'fair', 'none']);
  assert.equal(sim.save.track, 'motorland');
  assert.deepEqual(Object.keys(sim.save.custom), Object.keys(custom), 'nothing is thrown away');
  assert.throws(() => buildOwn('dot', custom.dot, false), /Dot.*cannot be driven/);
});

test('keeping, changing and deleting a track', () => {
  const sim = createSim({ ...data });
  assert.equal(sim.tracks.put('c1', spec('owncircuit')), undefined);
  assert.match(sim.tracks.put('c1', { raw: [[0, 0]], opts: {} }), /at least 4 points/);
  assert.equal(sim.save.custom.c1.name, 'Two ways round');
  assert.ok(sim.tracks.def('c1').ctrl.length > 20);
  sim.choose({ track: 'c1' });
  sim.tracks.remove('c1');
  assert.deepEqual([sim.save.track, sim.save.custom], ['motorland', {}]);
});

test('a test drive is not in the save', () => {
  const sim = createSim({ ...data, drafts: { __test: spec('owncircuit') }, colliders: { __test: buildOwn('__test', spec('owncircuit'), true).colliders } });
  sim.start({ car: 'mustang', track: '__test', mode: 'drift' });
  assert.ok(sim.state.unl && sim.state.test);
  assert.deepEqual([sim.save.custom, sim.save.recentT], [{}, []]);
});
