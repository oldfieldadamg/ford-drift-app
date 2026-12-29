// The working dials in the cars' own interiors, and pictures on car models. Without a graphics card: numbers and geometry only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { angleOf, createGauges, discs, reading, screen } from '../src/cockpit/gauges.js';
import { FACES, faceOf } from '../src/cockpit/gauge-faces.js';
import { gaugePlaces, hasScreen, screenPlace } from '../src/cockpit/gauge-places.js';
import { findInterior } from '../src/cockpit/interior.js';
import { ownMirrors } from '../src/cockpit/own-mirrors.js';
import { seatFor, sideOf } from '../src/cockpit/seat.js';
import { packParts } from '../src/core/model.js';
import { carFromPkg } from '../src/physics/cars.js';
import { createCar } from '../src/render/car.js';
import { materialsFor, rehearsal } from '../src/render/car-pictures.js';
import { GLASS, PICTURE, PLAIN, carMaterials } from '../src/render/materials.js';
import { data } from './load.js';

const OWN = ['ford_gt_2017', 'porsche_911_gt3rs_992_2023', 'cartoon_sports_car_orig', 'toyota_ae86_trueno', 'ford_shelby_gt500_2020']; // the GTD, the Mach 1, the Bronco, the 911 Turbo S and the BMW have a cabin of their own: detailed-cabins.test.js
const model = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }; };

test('the dials show revs, speed and gear', () => {
  const now = reading({ rpm: 4000, red: 7000 }, 61.6, '3');
  assert.deepEqual(now, { rpm: 0.5, max: 8, red: 7000, mph: 62, gear: '3', late: false });
  assert.equal(reading({ rpm: 6900, red: 7000 }, 0, 'N').late, true);
  assert.equal(reading({ rpm: 4500, red: 7500 }, 0, '1', 9).max, 9, 'as on the real car');
  assert.equal(reading({ rpm: 4500, red: 9500 }, 0, '1', 9).max, 11, 'another engine needs a longer scale');
  assert.ok(Math.abs(angleOf(0.5)) < 1e-9, 'half way is straight up');
  assert.ok(angleOf(0) < 0 && angleOf(1) > 0 && angleOf(9) === angleOf(1));
});

test('they are drawn again only when something changed, and not at every picture', () => {
  let drawn = 0;
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'drawImage' ? () => { drawn++; } : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const g = createGauges(() => ({ getContext: () => ctx })), at = rpm => reading({ rpm, red: 7000 }, 50, '2');
  assert.equal(g.show(at(3000), 1 / 60), true);
  assert.equal(g.show(at(3000), 1), false, 'nothing new');
  for (let i = 1; i <= 60; i++) g.show(at(3000 + i * 50), 1 / 60);
  assert.ok(drawn > 15 && drawn <= 32, `${drawn} pictures in a second`);
});

for (const id of OWN) test(`${id}: both dials can be seen from the driver's seat`, () => {
  const car = carFromPkg(data.cars[id]), m = model(id), inside = findInterior(m, seatFor(car), sideOf(car) === 'right'), { eye, wheel } = inside;
  for (const places of [!faceOf(id) && gaugePlaces(id, m, inside), gaugePlaces('a copy', m, inside)].filter(Boolean)) for (const [x, y, z, r] of [places.rpm, places.mph]) {
    assert.ok(x > wheel.at[0] && x - eye[0] < 12, 'behind the wheel, on the dash');
    assert.ok(Math.abs(z - eye[2]) < 2.5 && y < eye[1], 'in front of the driver, below the eyes');
    assert.ok(r / (x - eye[0]) > 0.035 && r < 0.9, 'large enough to read');
  }
  if (faceOf(id)) {
    const { at: [x, y, z], w, h } = screenPlace(id);
    assert.ok(x > wheel.at[0] && x - eye[0] < 12 && Math.abs(z - eye[2]) < 0.2 && y < eye[1], 'behind the wheel');
    assert.ok(w / (x - eye[0]) > 0.25 && h > 0.7, 'large enough to read');
    return;
  }
  const { rpm, mph } = gaugePlaces(id, m, inside);
  assert.ok(Math.hypot(rpm[1] - mph[1], rpm[2] - mph[2]) > rpm[3] + mph[3], 'side by side');
});

/** Writes down what is drawn: words and numbers that are no numbers. */
function pen() {
  const said = [], bad = [], check = (k, a) => { if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) bad.push(k); };
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { check(k, a); if (k === 'fillText') said.push(a[0]); return { addColorStop() {} }; }), set: (o, k, v) => { o[k] = v; return true; } });
  return { ctx, said, bad };
}

const FIGURES = ['ford_gt_2017', 'toyota_ae86_trueno', 'bmw_525i_e34_1990', 'nissan_silvia_s13_1992', 'toyota_ae86_trueno_coupe_beams']; // theirs are lines, not words, and the BMW, the Nissan and the AE86 BEAMS have hands and show no gear
const HANDS = ['ford_gt40_1968']; // no speedometer, and hundreds on its rev counter
test('the list of cars with a screen of their own fits the drawings', () => {
  for (const id of ['mustang', ...Object.keys(data.cars)]) assert.equal(hasScreen(id), !!faceOf(id), id);
});

for (const [id, face] of Object.entries(FACES)) test(`${id}: its screen shows speed, gear and revs at any speed and with any engine`, () => {
  assert.ok(data.cars[id] || id === 'mustang', 'a car of the game');
  for (const red of [5800, 7000, 7500, 9000, 12000]) for (const [rpm, mph, gear] of [[0, 0, 'N'], [3210, 47, '3'], [red, 199, '10'], [red * 1.2, 1234, 'R']]) {
    const { ctx, said, bad } = pen(), now = reading({ rpm, red }, mph, gear, face.top);
    face.back(ctx, now);
    face.front(ctx, now);
    assert.deepEqual(bad, [], `${red} ${rpm}`);
    if (!FIGURES.includes(id) && !HANDS.includes(id)) assert.ok(said.includes(String(mph)) && said.includes(gear), 'speed and gear'); 
    if (!['ford_gt_2017', 'ford_bronco_4dr_2022', 'nissan_silvia_s13_1992'].includes(id)) assert.ok(said.includes(HANDS.includes(id) ? String(now.max * 10) : String(now.max)), 'the end of the scale'); // the Nissan's figures are drawn as lines
  }
});

test('going from a screen to round dials changes the size of the picture, and draws it again', () => {
  const made = [], g = createGauges(() => { const c = { getContext: () => pen().ctx }; made.push(c); return c; }), now = reading({ rpm: 2000, red: 7000 }, 50, '2');
  g.face(faceOf('mustang'));
  assert.ok(g.show(now, 1) && made.every(c => c.width === 768 && c.height === 288));
  g.face();
  assert.ok(g.show(now, 1) && made.every(c => c.width === 512 && c.height === 256));
});

for (const [name, g] of [['dials', discs({ rpm: [5, 1, -1, 0.5], mph: [5, 1, 1, 0.5] })], ['screen', screen({ at: [5, 1, 0], w: 3, h: 1, lean: 0.2, turn: 0.2 })]]) test(`the ${name} look back at the driver`, () => {
  const p = g.getAttribute('position'), [a, b, c] = [0, 1, 2].map(i => g.getIndex().getX(i)), at = i => [p.getX(i), p.getY(i), p.getZ(i)];
  const u = at(b).map((v, i) => v - at(a)[i]), w = at(c).map((v, i) => v - at(a)[i]);
  assert.ok(u[1] * w[2] - u[2] * w[1] < 0);
});

test('a model with a picture: its points find their place in it, other models are drawn as before', () => {
  const square = { name: 'body', c: [0, 0, 0], sc: 0.01, pos: Int16Array.from([0, 0, 0, 100, 0, 0, 100, 100, 0]), nor: Int8Array.from([0, 0, 127, 0, 0, 127, 0, 0, 127]), col: new Uint8Array(9).fill(200), mat: new Uint8Array(3).fill(PICTURE), idx: Uint32Array.from([0, 1, 2]) };
  const pack = p => { const { parts, buffer } = packParts([p]); return { meta: { dims: { len: 50, wid: 20, h: 14 }, wheels: [], parts }, buffer }; };
  const withOne = { ...pack({ ...square, uv: Uint16Array.from([0, 0, 65535, 0, 65535, 65535]) }), picture: { width: 4, height: 4 } }, kinds = carMaterials(null), car = createCar(withOne, kinds);
  car.dress({ look: { wStyle: 'stock', stripe: 'none', sW: 1, sCol: '#ffffff' }, paint: '#ff0000' });
  const shell = car.group.getObjectsByProperty('isMesh', true).find(m => m.geometry.getAttribute('uv'));
  assert.deepEqual([shell.geometry.getAttribute('uv').getX(1), shell.geometry.getAttribute('uv').getY(1)], [1, 0]);
  assert.ok(shell.material[0].map && !shell.material[0].vertexColors);
  kinds.setEnv('sky');
  assert.equal(shell.material[0].envMap, 'sky', 'it mirrors the sky of now');
  const used = shell.material[0];
  let thrown = false;
  used.addEventListener('dispose', () => { thrown = true; });
  car.dispose();
  assert.notEqual(used.map.image, withOne.picture, 'the picture is let go');
  const next = { ...withOne, picture: { width: 2, height: 2 } }, again = materialsFor(next, kinds).of(PICTURE);
  assert.ok(again === used && !thrown, 'the next car gets the same material, so that its shader is not made again');
  assert.equal(again.map.image, next.picture);
  assert.equal(again.envMap, 'sky');
  const { group, done } = rehearsal(undefined, kinds), [first] = group.children;
  assert.ok(first.material !== used && first.material.map, 'a car that comes while another stands there has its own');
  done();

  const without = materialsFor(pack(square), kinds);
  assert.equal(without.of(PICTURE), kinds[PLAIN], 'no picture: its own colours');
  assert.equal(without.of(GLASS), kinds[GLASS]);
  assert.equal('uv' in pack(square).meta.parts[0], false);
});

test('the AE86 has working mirrors in its own housings, clear windows and wheels of its own', () => {
  const id = 'toyota_ae86_trueno', m = model(id), { eye } = findInterior(m, seatFor(carFromPkg(data.cars[id])), true), { list, geometry } = ownMirrors(id, m, eye);
  assert.deepEqual(list.map(v => v.id), ['rear', 'l', 'r']);
  for (const v of list) {
    const uv = geometry[v.id].getAttribute('uv').array, at = geometry[v.id].getAttribute('position').array;
    assert.ok(uv.every(n => n >= 0 && n <= 1) && Math.min(...uv) === 0 && Math.max(...uv) === 1, 'the whole picture on the glass');
    assert.ok(at.every(Number.isFinite) && v.w > 0.8 && v.h > 0.4 && v.p[0] > eye[0], `${v.id} in front of the driver`);
  }
  assert.ok(list[1].p[2] < 0 && list[2].p[2] > 0, 'left and right');
  assert.equal(ownMirrors('ford_gt_2017', m, eye), undefined);
  assert.ok(m.meta.picture && fs.existsSync(new URL(`../data/models/${id}.webp`, import.meta.url)), 'its picture is there');
  const kinds = new Set(new Uint8Array(m.buffer, m.meta.parts[0].mat, m.meta.parts[0].v));
  for (const k of [GLASS, PICTURE, 2, 3]) assert.ok(kinds.has(k), `material ${k}: windows, picture, headlights, tail lamps`);
  assert.deepEqual(m.meta.parts.map(p => p.name), ['body', 'wheel0', 'wheel1', 'wheel2', 'wheel3', 'lamps']);
});
