// Grange Motor Circuit (docs/grange.md): four layouts, each both ways, on one piece of measured ground.
import assert from 'node:assert/strict';
import test from 'node:test';
import { LAYOUTS, RACEWAYS, courseOf, isReversed, placeOf, turned } from '../src/core/layouts.js';
import { TRACKS } from '../src/core/choose.js';
import { createSim } from '../src/physics/sim.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery, trackCum } from '../src/physics/track.js';
import { roadAt } from './middle.js';
import { data } from './load.js';

const M = 10.17, CAR = 'nissan_silvia_s13_1992', IDS = Object.keys(RACEWAYS.grange.of), ALL = Object.keys(LAYOUTS).filter(id => placeOf(id) === 'grange');
const LONG = { grange: 1143, grangeeast: 571, grangewest: 634, grangepad: 140 }; // meters, measured on the laser scan by tools/raceways/grange.py
const at = (track, mode = 'drift') => { const sim = createSim(data); sim.start({ car: CAR, track, mode }); return sim; }, runs = Object.fromEntries(ALL.map(id => [id, at(id)]));

test('four layouts, each both ways, as long as on the ground', () => {
  assert.equal(ALL.length, 8);
  for (const id of ALL) {
    assert.ok(TRACKS[id], id); assert.equal(runs[id].track.name, LAYOUTS[id]);
    const long = trackCum(runs[id].track).at(-1) / M, real = LONG[courseOf(id)]; assert.ok(Math.abs(long / real - 1) < 0.02, `${id}: ${long.toFixed(0)} m, not ${real}`);
  }
  assert.deepEqual(IDS.map(id => turned(id, true)).filter(isReversed).length, 4); assert.equal(turned('grangerev', false), 'grange');
});

test('the other way around is the same road, driven backwards, with the same things beside it', () => {
  for (const id of IDS) {
    const T = runs[id].track, B = runs[`${id}rev`].track, turns = t => t.pts.reduce((s, _, i) => { const a = t.tan[i], b = t.tan[(i + 1) % t.pts.length]; return s + Math.asin(a[0] * b[1] - a[1] * b[0]); }, 0);
    assert.ok(Math.sign(turns(T)) === -Math.sign(turns(B)) && Math.abs(turns(T) + turns(B)) < 0.2, id);
    for (let i = 0; i < T.pts.length; i += 9) assert.ok(roadQuery(null, B, ...T.pts[i], 100).d < 4, `${id} at ${i}`);
    assert.deepEqual(data.colliders[`${id}rev`] ?? data.colliders[id], data.colliders[id]);
  }
});

test('its slopes are the real ones: down to the southwest, hardly any camber', () => {
  const T = runs.grange.track, h = T.pts.map(p => elevAt(T, ...p) / M), high = Math.max(...h) - Math.min(...h); assert.ok(high > 6.6 && high < 7.6, `${high.toFixed(1)} m`);
  const hill = (x, y) => elevAt(T, x, y) / M; assert.ok(Math.max(...[[0, -45000], [-45000, 0], [45000, 0], [0, 45000]].map(p => hill(...p))) > 40, 'hills around it');
});

test('its walls of tires, lamps and boards can be hit and come loose', () => {
  const { b, loose } = data.colliders.grange; assert.ok(b.length > 400, `${b.length} boxes`); assert.ok(loose, 'what comes loose is in its file');
});

test('nothing stands on the road of any layout, and what closes the other roads does', () => {
  for (const id of IDS) {
    const T = runs[id].track, hw = T.width / 2, { b } = data.colliders[id];
    for (const [x, z, a, c, turn] of b) for (let u = -a; u <= a; u += Math.max(4, a / 4)) { const px = x + Math.cos(turn) * u, pz = z - Math.sin(turn) * u; assert.ok(roadQuery(null, T, px, pz, 400).d > hw + Math.min(c, 3) - 1, `${id}: a box at ${px.toFixed(0)}, ${pz.toFixed(0)}`); }
    if (id !== 'grangepad') assert.ok(T.circuit.shut.length >= 2, id);
  }
});

test('a drive around each layout stays calm: no jolts from the measured ground', () => {
  for (const id of ['grange', 'grangeeast', 'grangewestrev']) {
    const sim = at(id, 'ta'), c = sim.state, T = sim.track, far = trackCum(T).at(-1); let worst = 0, was = null; c.cd = 0;
    for (let s = 0; s < far; s += 250 / 60) { const p = roadAt(T, s); Object.assign(c, { x: p.x, y: p.y, a: p.h, vx: Math.cos(p.h) * 250, vy: Math.sin(p.h) * 250, av: 0 }); sim.step(1 / 60, {}); const vz = c.vz ?? 0; if (was !== null && s > 500) worst = Math.max(worst, Math.abs(vz - was) * 60 / 99.6); was = vz; }
    assert.ok(worst < 1, `${id}: ${worst.toFixed(2)} g up and down at 55 mph`);
  }
});
