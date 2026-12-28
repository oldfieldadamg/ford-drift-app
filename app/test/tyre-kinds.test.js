// Other tyres on a car: what their size does to gears and grip, and what each of the SHOP's treads is good for.
import assert from 'node:assert/strict';
import test from 'node:test';
import { find } from '../src/physics/catalog.js';
import { CRAWLERS, shod } from '../src/physics/crawler.js';
import { dirtGrip } from '../src/physics/grip.js';
import { enters, pulls } from '../src/physics/mud.js';
import { NONE, openShelves } from '../src/physics/parts.js';
import { createSim } from '../src/physics/sim.js';
import { SOILS, tyreOf } from '../src/physics/soil.js';
import { testDrive } from '../src/physics/test-drive.js';
import { AS_SOLD, KINDS } from '../src/physics/tyre-kinds.js';
import { STOCK, heft, tall } from '../src/physics/tyre-size.js';
import { data } from './load.js';

openShelves(find);
const near = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a.toFixed(3)}, wanted ${b} within ${by}`);
const make = (car, { fit, parts = {}, as48, mode = 'ta', track = 'fair' } = {}) => {
  const sim = createSim({ ...data, as48, save: { credits: 1e6, shop: 1, parts: { [car]: parts }, lookBy: fit && { [car]: { fit } } }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.choose({ car, track, mode });
  return sim;
};
const drive = sim => { const next = sim.tuning.test().start(testDrive); for (;;) { const out = next(); if (out) return out; } };
const wider = (car, by) => Object.fromEntries(['front', 'back'].map(a => [a, STOCK[car][a].with(0, STOCK[car][a][0] + by)]));

test('a car on the tyres it came with drives as published', () => {
  for (const car of Object.keys(STOCK)) {
    const { front, back } = STOCK[car], [plain, same] = [undefined, { front: [...front], back: [...back] }].map(fit => make(car, { fit }));
    assert.deepEqual(same.garage.sprint(), plain.garage.sprint(), car);
    assert.ok(same.params.size.tall[0] === 1 && same.params.size.wide[1] === 1 && same.params.size.kg === 0);
  }
});

test('taller tyres make every gear longer: less push, and more speed at the redline', () => {
  const car = 'bmw_525i_e34_1990', size = [205, 75, 15, 7], [was, now] = [undefined, { front: size, back: size }].map(fit => make(car, { fit })), f = tall(size) / tall(STOCK[car].back);
  assert.ok(f > 1.06);
  const [a, b] = [was, now].map(sim => { sim.start({ car, track: 'fair', mode: 'ta' }); return sim.state.v4pE.vk; });
  near(b / a, f, 0.001, 'speed in gear'); near(b, f, 0.001, 'speed in gear against the usual tyre');
});

test('large wheels weigh more, as on that Golf, and cost some of the pull', () => {
  for (const [size, lb] of [[[195, 65, 15, 6], 40], [[205, 55, 16, 7.5], 46], [[225, 45, 17, 8], 48], [[225, 40, 18, 8], 51], [[235, 35, 19, 8.5], 54]]) near(heft(size) * 2.2046, lb, 1.6, `${size} lb`);
  const car = 'bmw_525i_e34_1990', size = [235, 35, 19, 8.5], [a, b] = [undefined, { front: size, back: size }].map(fit => make(car, { fit }).garage.sprint());
  assert.ok(b.t60 > a.t60 + 0.05 && b.t60 < a.t60 * 1.04 && b.kg > a.kg + 15, `${a.t60.toFixed(2)} and ${b.t60.toFixed(2)} s, ${(b.kg - a.kg).toFixed(0)} kg`); // the Golf lost 4% from the smallest to the largest
});

test('wider tyres hold a car harder in bends, about as much as on the Golf that Car and Driver tried five sizes on', () => {
  const car = 'toyota_ae86_trueno', side = by => drive(make(car, { fit: by ? { front: [195 + by, 50, 15, 8], back: [195 + by, 50, 15, 8] } : undefined })).side;
  near(side(30) / side(0), (225 / 195) ** 0.2, 0.015, '225 for 195'); // measured: 0.89 g for 0.83 g, with a stiffer sidewall and a wider rim in it
});

test('only wider tyres in the back make a car push at the front, not corner harder', () => {
  const car = 'mustang', { front, back } = STOCK[car], one = drive(make(car)), two = drive(make(car, { fit: { front, back: [345, 30, 20, 12] } }));
  assert.ok(two.spare > one.spare + 1.5, `${one.spare.toFixed(1)} and ${two.spare.toFixed(1)}%`);
  near(two.side / one.side, 1, 0.015, 'side');
  assert.equal(back[0], 305);
});

test('sizes change nothing in the recordings of v4.8', () => {
  const sim = make('mustang', { as48: true, fit: wider('mustang', 40) });
  assert.equal(sim.params.size, AS_SOLD);
});

test('a truck on 40-inch tyres stands higher in low range, with its bumpers', () => {
  const T = CRAWLERS.ford_bronco_4dr_2022, f = 40 / 34.4, now = shod(T, { tall: [f, f], wide: [1, 1], rim: [1, 1] }, NONE), up = 2.8 * 0.0254;
  near(now.clear - T.clear, up, 0.005, 'm higher'); near(now.bumpers.front[1] - T.bumpers.front[1], up, 0.005, 'bumper');
  near(now.wheels.radius / T.wheels.radius, f, 1e-6, 'wheel');
  assert.equal(shod(T, { tall: [1, 1], wide: [1, 1], rim: [1, 1] }, NONE), T);
});

test('mud-terrain tyres pull harder in mud than all-terrains, and hold less on dirt and asphalt', () => {
  const pull = kit => { const t = tyreOf({ bodyK: 2, kit }), turn = 6, slip = 3; return t.bites * pulls(SOILS.bog, t, 0.2, 6, 1, 0.03, Math.min(1, enters(t.r, t.lug, turn, t.holds) / t.lug), turn, slip); };
  near(pull({ tread: 'mud' }) / pull({ tread: 'dirt' }), 1.34, 0.04, 'pull in mud, as in the test of Tyre Reviews');
  assert.equal(pull({ tread: 'dirt' }), pull({}));
  for (const car of ['f150_raptor_r', 'ford_bronco_4dr_2022']) {
    const [at, mt] = [{}, { mud: 1 }].map(parts => make(car, { parts, mode: 'ta', track: 'offroad' })), grip = s => dirtGrip(s, { id: car, kind: 'truck' }, s.params, s.params.grip);
    near(grip(mt) / grip(at), 0.93, 0.01, car); assert.equal(mt.car.tread, 'mud'); assert.equal(at.car.tread || '', '');
    const [a, b] = [{}, { mud: 1 }].map(parts => drive(make(car, { parts })));
    near(b.side / a.side, 0.975, 0.02, `${car} on asphalt`);
  }
  assert.ok(KINDS.mud.lug > KINDS.dirt.lug);
});
