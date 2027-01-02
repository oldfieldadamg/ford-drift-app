// Car files: the ones that come with the game, and whatever a player may have imported.
import test from 'node:test';
import assert from 'node:assert/strict';
import { americanCar } from '../../tools/american.mjs';
import fs from 'node:fs';
import { data, seeded } from './load.js';
import { carFileModel, readCarFile } from '../src/core/car-file.js';
import { CARS, GONE_CARS, choose } from '../src/core/choose.js';
import { packParts, readPart } from '../src/core/model.js';
import { createSim } from '../src/physics/sim.js';

const raise = (type, d) => { if (type === 'error') throw d.error; };
const run = (settings, track = 'fair', mode = 'ta') => {
  const sim = createSim({ ...data, cars: { x: settings }, random: seeded(1), onEvent: raise });
  sim.start({ car: settings.uid, track, mode });
  return sim;
};

test('every car file is read as the live game reads it', () => {
  const dir = new URL('../../cars/', import.meta.url), files = fs.readdirSync(dir).filter(f => f.endsWith('.drcar.json'));
  assert.equal(files.length, 10); // one of them only v4.8 has
  for (const f of files) {
    const { sound, ...got } = readCarFile(JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))).settings; // sound is checked in slice 8
    if (GONE_CARS.includes(got.uid)) continue;
    const { sound: _, ...want } = data.cars[got.uid];
    assert.deepEqual(americanCar(got), want);
    assert.ok(Object.hasOwn(CARS, got.uid), `${got.uid} is not in the car list`);
  }
});

test('a car without performance data, or with nonsense in it, still reaches 60 mph', () => {
  const { perf, ...bronco } = data.cars.ford_bronco_4dr_2022;
  const top = perf => {
    const sim = run({ ...bronco, uid: 'odd', perf }, 'skid'), { x, y } = sim.state;
    let best = 0;
    for (let i = 0; i < 60 * 18; i++) { Object.assign(sim.state, { x, y }); sim.step(1 / 60, { throttle: 1 }); best = Math.max(best, sim.state.sp * 0.22); }
    return Number.isFinite(sim.state.x) ? best : NaN;
  };
  for (const odd of [undefined, null, 'fast', {}, { hp: 'many', kg: -5 }, { hp: 330, kg: 2255, t60: 'x', q: null, gears: 'six', gr: [0, 'a'] }, { hp: 1e12, kg: 1e-9, t60: 6 }]) assert.ok(top(odd) > 60, `${JSON.stringify(odd)}: ${top(odd)} mph`);
  assert.ok(top({ hp: 330, kg: 2255, t60: 1e9, vmax: -1, gears: 1e6 }) > 30); // says it is very slow, and is, but it drives
});

// The smallest car there can be: a one-triangle body.
function tiny(more = {}) {
  const part = { name: 'body', c: [0, 5, 0], sc: 0.01, pos: Int16Array.of(-900, 0, 0, 900, 0, 0, 0, 300, 0), nor: Int8Array.of(0, 0, 127, 0, 0, 127, 0, 0, 127), col: new Uint8Array(9).fill(200), mat: Uint8Array.of(0, 0, 0), idx: Uint32Array.of(0, 1, 2) };
  return packed(part, more);
}
function packed(part, more) {
  const { parts, buffer } = packParts([part]);
  return { file: { format: 'ford-racing-drift-car', version: 1, uid: 'tiny', mesh: { parts, mats: [{ role: 'paint' }] }, bin: Buffer.from(buffer).toString('base64'), ...more }, buffer };
}

test('a car file with almost nothing in it gets safe values and drives', () => {
  const { file, buffer } = tiny({ base: { power: 'x', mass: 1e9 }, look: 7, color: 'red', kind: '__proto__', dims: null });
  const car = readCarFile(file), { settings } = car;
  assert.deepEqual([settings.name, settings.color, settings.kind, settings.drive, settings.dims.len, settings.base.mass], ['Imported car', '#b3090b', 'car', 'rwd', 52, 4000]);
  assert.equal(readPart(carFileModel(car, buffer).buffer, carFileModel(car, buffer).meta.parts[0]).mat[0], 1);
  const sim = run(settings);
  for (let i = 0; i < 600; i++) sim.step(1 / 60, { throttle: 1 });
  assert.ok(sim.state.sp > 50);
});

test('points without a direction get one, so nothing is drawn black', () => {
  const { file, buffer } = tiny(), part = file.mesh.parts[0];
  new Int8Array(buffer, part.nor, 9).fill(0);
  assert.deepEqual([...readPart(buffer, part).nor], [0, 0, 127, 0, 0, 127, 0, 0, 127]);
});

test('a surface that is in the file twice, back to back, is taken once and gets its own direction', () => {
  // A square standing up and one lying down, sharing an edge, each with a back on the same points.
  const quads = [[0, 1, 2], [0, 2, 3], [1, 4, 5], [1, 5, 2]], idx = Uint32Array.from([...quads, ...quads.map(([a, b, c]) => [a, c, b])].flat());
  const part = { name: 'body', c: [0, 0, 0], sc: 1, pos: Int16Array.of(0, 0, 0, 0, 0, 9, 9, 0, 9, 9, 0, 0, 0, 9, 9, 9, 9, 9), nor: new Int8Array(18), col: new Uint8Array(18), mat: new Uint8Array(6), idx };
  const { file, buffer } = packed(part), { meta, buffer: made } = carFileModel(readCarFile(file), buffer), p = readPart(made, meta.parts[0]);
  assert.equal(p.idx.length / 3, 4);
  p.idx.forEach((i, k) => assert.equal(Math.abs(p.nor[i * 3 + (k < 6 ? 1 : 2)]), 127, `corner ${k}`)); // no rounding over the edge between them
});

test('broken car files are refused with a message', () => {
  const { file, buffer } = tiny();
  for (const [bad, why] of [[null, /not a car package/], [{ ...file, format: 'x' }, /not a car package/], [{ ...file, bin: 5 }, /incomplete/], [{ ...file, mesh: { parts: [{ name: 'wheel0' }] } }, /no body/]]) assert.throws(() => readCarFile(bad), why);
  const [body] = file.mesh.parts;
  for (const more of [{ v: 1e6 }, { t: 0 }, { pos: 1 }, { pos: -2 }, { sc: 'x' }, { c: null }, { idx: 1e9 }]) {
    assert.throws(() => carFileModel(readCarFile({ ...file, mesh: { ...file.mesh, parts: [{ ...body, ...more }] } }), buffer), /Corrupt/, JSON.stringify(more));
  }
});

test('which car: the page address, then the save, then the Mustang', () => {
  const car = (search, save, saved) => choose(search, save, saved).car;
  assert.equal(car('', undefined), 'mustang');
  assert.equal(car('', { car: 'ford_gt_2017' }), 'ford_gt_2017');
  assert.equal(car('?car=toyota_ae86_trueno', { car: 'ford_gt_2017' }), 'toyota_ae86_trueno');
  assert.equal(car('?car=nope', { car: 'gone' }), 'mustang');
  assert.equal(car('', { car: 'mine' }, { mine: 'My car' }), 'mine');
  assert.equal(car('?car=toString', {}), 'mustang');
});

test('colours, looks and ride height come from the save', () => {
  const save = { colorBy: { ford_gt_2017: '#00ff00' }, lookBy: { ford_gt_2017: { stripe: 'lemans', rim: 99 } } };
  const sim = createSim({ ...data, save });
  sim.start({ car: 'ford_gt_2017', track: 'fair', mode: 'ta' });
  sim.save.tuneBy.ford_gt_2017.ride = 500; // after the start, which loads the drive mode's tune
  const { look, paint, ride, builtin } = sim.car;
  assert.deepEqual([look.stripe, look.rim, look.wStyle, paint, ride, builtin], ['lemans', 26, 'stock', '#00ff00', 100, false]);
});
