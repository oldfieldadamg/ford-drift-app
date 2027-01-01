// Every car of the game against the published figures of the real one: app/data/real-cars.json, written out in docs/vehicle-specs.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { faceOf } from '../src/cockpit/gauge-faces.js';
import { reading } from '../src/cockpit/gauges.js';
import { SIZE, sizeOf } from '../src/physics/car-size.js';
import { V4P_MPH, v4pShape } from '../src/physics/drivetrain.js';
import { STOCK } from '../src/physics/tyre-size.js';
import { FIGURES, compare, inGame, real, tests } from './real-cars.js';

const cars = Object.keys(real.cars);

test('every car has its real figures listed, with sources', () => {
  for (const id of Object.keys(STOCK)) assert.ok(real.cars[id], `${id}: add it to app/data/real-cars.json`);
  for (const id of cars) {
    const { from, real: r } = real.cars[id];
    assert.ok(from.length && from.every(s => real.sources[s]), `${id}: a source is missing`);
    for (const key of Object.keys(r)) assert.ok(FIGURES[key], `${id}: nobody reads "${key}"`);
  }
});

test('the game keeps to the real figures, or says why not', () => {
  for (const id of cars) for (const r of compare(id)) assert.notEqual(r.state, 'off', `${id}, ${r.name}: the real one has ${r.real}, the game ${r.game}`);
});

test('no excuse is left for a figure that is right by now', () => {
  for (const id of cars) { const rows = compare(id); for (const key of Object.keys(real.cars[id].known || {})) assert.equal(rows.find(r => r.key === key)?.state, 'known', `${id}: take "${key}" out of known`); }
});

test('times, top speed and stops are those of the published tests', () => {
  for (const id of cars) for (const r of tests(id).rows) assert.ok(Math.abs(r.game - r.published) <= 0.06 * r.published, `${id}, ${r.what}: ${r.published} published, ${r.game} in the game`);
});

test('the list in docs is the one of today', () => {
  const page = fs.readFileSync(new URL('../../docs/vehicle-specs.md', import.meta.url), 'utf8');
  for (const id of cars) assert.ok(page.includes(`## ${real.cars[id].name}`), `${id}: run node tools/vehicle-specs.mjs --write`);
  const differ = cars.flatMap(id => compare(id).filter(r => r.state === 'known')).length;
  assert.equal(page.split('## What differs')[1].split('\n## ')[0].split('\n').filter(l => l.startsWith('| ')).length - 1, differ, 'run node tools/vehicle-specs.mjs --write');
});

test('every car drives with its published wheelbase and track, not with the outline of its 3D model', () => {
  for (const id of Object.keys(STOCK)) assert.ok(SIZE[id], `${id}: add it to physics/car-size.js`);
  for (const id of cars) {
    const { wheelbase, trackFront, trackBack } = real.cars[id].real, { L, tw } = sizeOf({ id, len: 99, wid: 99 });
    assert.equal(Math.round(L * 1000), wheelbase, id);
    if (trackFront) assert.equal(tw * 2000, trackFront + trackBack, id);
  }
});

test('the two AE86s, the same car underneath, are as wide as each other but for their rims', () => {
  const [hatch, coupe] = ['toyota_ae86_trueno', 'toyota_ae86_trueno_coupe_beams'].map(id => sizeOf({ id }));
  assert.equal(hatch.L, coupe.L);
  assert.ok(Math.abs(coupe.tw / hatch.tw - 1) < 0.05);
});

test('the BEAMS coupe revs to 8,200, and below the old limit of 7,700 it pulls as it did', () => { // Adam, Jan 1, 2027: "Raise beams ae86 redline to 8200rpm"
  const { M } = inGame('toyota_ae86_trueno_coupe_beams'), pull = mph => M.kp * v4pShape(mph * V4P_MPH / M.vr[1], M.peak) / mph * 1e5;
  assert.equal(M.rpm, 8200);
  for (const [mph, was] of [[20, 2280], [30, 1985], [40, 1689], [50, 1387]]) assert.ok(Math.abs(pull(mph) / was - 1) < 0.01, `${mph} mph in 2nd: ${pull(mph)}`);
  assert.ok(M.vr[1] / V4P_MPH > 58 && pull(57) > 1000, 'and on to 59 mph');
  assert.ok(reading({ rpm: 8200, red: 8200 }, 50, '2', faceOf('toyota_ae86_trueno_coupe_beams').top).rpm < 0.95, 'the dial has room for it');
});
