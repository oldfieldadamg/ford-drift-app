// The dummy in whole crashes: do belt and airbag hold it, does it stay in its seat, are the readings beside real ones. How it works and where the figures come from: docs/dummy.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readCar } from '../src/crash/car-file.js';
import { CABINS } from '../src/crash/dummy/cabins.js';
import { measure } from '../src/crash/dummy/injury.js';
import { WEBS, ride } from '../src/crash/dummy/ride.js';
import { crash } from '../src/crash/run.js';
import { atHome } from '../../tools/crash-lab/src/fitout.js';
import { readings } from '../../tools/crash-lab/src/injuries.js';

const within = (v, least, most, what) => assert.ok(v >= least && v <= most, `${what}: ${v.toFixed(2)}, should be ${least} to ${most}`);
const FORDS = ['mustang', 'ford_gt_2017', 'f150_raptor_r'], CARS = ['coupe', ...FORDS], cars = {}, films = {}, rides = {};
const load = id => cars[id] ??= { ...readCar(gunzipSync(readFileSync(new URL(`../../tools/crash-lab/public/${id}.bin`, import.meta.url)))), id };
const filmOf = (id, what, long) => films[`${id} ${what} ${long}`] ??= crash(load(id), what, { long }), rideOf = (id, what, long, belt = true, bag = true) => rides[[id, what, long, belt, bag]] ??= ride(filmOf(id, what, long), { belt, bag });
/** Where a part of the dummy, or any place, is in the car as it now stands: m to the left, up, forward. */
const inCar = (B, p) => { const d = [0, 1, 2].map(a => p[a] - B[a]); return [3, 6, 9].map(k => d[0] * B[k] + d[1] * B[k + 1] + d[2] * B[k + 2]); };
const partAt = (r, k, name) => inCar(r.body[k], [...r.poses[k].subarray(r.parts.indexOf(name) * 7, r.parts.indexOf(name) * 7 + 3)]);
const moved = (r, name) => { const from = partAt(r, 0, name); return Math.max(...r.poses.map((_, k) => Math.hypot(...partAt(r, k, name).map((v, a) => v - from[a])))); }; // m, in the car
/** How far the nearest piece of the belt is from the middle of a part, at the worst moment. first, n: which points of the drawn belt. */
const beltFrom = (r, name, first, n) => Math.max(...r.web.map((W, k) => { const p = r.poses[k].subarray(r.parts.indexOf(name) * 7), d = i => Math.hypot(W[i * 3] - p[0], W[i * 3 + 1] - p[1], W[i * 3 + 2] - p[2]); return Math.min(...Array.from({ length: n }, (_, i) => d(first + i))); }));

test('it sits still before the crash and moves with the car', () => {
  for (const id of CARS) { const r = rideOf(id, 'wall', 0.2), k = r.times.findIndex(t => t >= 0.005); for (const name of ['head', 'pelvis', 'footL']) { const a = partAt(r, 0, name), b = partAt(r, k, name); assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < 0.01, `${id}: ${name} moves by itself`); } assert.ok(r.cells.head.slice(0, 50).every(g => g < 4), `${id}: something pushes the head`); }
});

test('wall, belt on: the hips stay in the seat; without belt and airbag they slide into the dash and more is injured', () => {
  for (const id of CARS) {
    const on = rideOf(id, 'wall', 0.2), off = rideOf(id, 'wall', 0.2, false, false), a = measure(on), b = measure(off); within(moved(on, 'pelvis'), 0.05, 0.36, `${id}, hips, m`);
    assert.ok(moved(off, 'pelvis') > 1.3 * moved(on, 'pelvis') || Math.max(b.femurL.value, b.femurR.value) > 2 * Math.max(a.femurL.value, a.femurR.value), `${id}: the belt holds nothing`); assert.ok(b.risk.joint > 0.9 && a.risk.joint < (id === 'coupe' ? 0.45 : 0.35), `${id}: ${a.risk.joint} with, ${b.risk.joint} without`);
    assert.ok(off.hits.some(h => /wheel|dash|knee panel|windshield/.test(h.on) && h.most > 2000), `${id}: without a belt it hits nothing`);
  }
});

test('the lap belt stays on the hips and the shoulder belt on the chest, from the front and from the side', () => {
  for (const id of CARS) for (const what of ['wall', 'side']) { const r = rideOf(id, what, 0.2); within(beltFrom(r, 'pelvis', WEBS[0], WEBS[1]), 0.08, 0.2, `${id} ${what}, lap belt, m from the middle of the hips`); within(beltFrom(r, 'thorax', 0, WEBS[0]), 0.08, 0.22, `${id} ${what}, shoulder belt, m from the middle of the chest`); }
});

test('the load limiter lets webbing out: 3 to 4 kN at the shoulder in the Fords, the AE86 has none and pulls much harder', () => {
  for (const id of FORDS) within(measure(rideOf(id, 'wall', 0.2)).shoulder.value / 1000, 3, 4, `${id}, kN`); assert.ok(measure(rideOf('coupe', 'wall', 0.2)).shoulder.value > 6000);
});

test('belts and airbags go off when they should: the wheel from the front, the curtain from the side, only the belt from behind, nothing in the AE86', () => {
  const at = (id, what, long = 0.2) => rideOf(id, what, long).fired;
  for (const id of FORDS) {
    const wall = at(id, 'wall'), side = at(id, 'side'), rear = rideOf(id, 'rear', 0.6).fired; within(wall.front, 0.008, 0.03, `${id}, wheel, s`); assert.equal(wall.side, 0, `${id}: curtain at the wall`);
    within(side.side, 0.002, 0.02, `${id}, curtain, s`); assert.equal(side.front, 0, `${id}: wheel from the side`); assert.ok(rear.belt > 0 && rear.front === 0 && rear.side === 0, `${id}, from behind: ${JSON.stringify(rear)}`);
  }
  for (const what of ['wall', 'side']) assert.deepEqual(at('coupe', what), { belt: 0, front: 0, side: 0 });
});

test('hit from behind, the headrest catches the head in Mustang and Raptor; over the low one of the AE86 it bends back, and in the GT it meets the roof', () => {
  for (const [id, most] of [['mustang', 0.7], ['f150_raptor_r', 0.7], ['coupe', 1], ['ford_gt_2017', 1.35]]) { const r = rideOf(id, 'rear', 0.6), m = measure(r); assert.ok(m.nij.value < most && m.tension.value < (id === 'coupe' ? 4170 : 2500), `${id}: Nij ${m.nij.value.toFixed(2)}, ${m.tension.value.toFixed(0)} N`); if (id === 'ford_gt_2017') assert.ok(r.hits.some(h => h.who === 'Head' && h.on === 'roof')); }
});

test('hit from behind, the feet stay inside: no foot slips out under the door', () => {
  for (const id of CARS) { const r = rideOf(id, 'rear', 0.6), { x } = CABINS[id].door; r.poses.forEach((_, k) => assert.ok(partAt(r, k, 'footL')[0] < x, `${id}: ${partAt(r, k, 'footL')[0].toFixed(2)} m to the left at ${r.times[k]} s, the door is at ${x}`)); }
});

test('rollover: belted it stays in its seat over all turns, all numbers stay numbers', () => {
  for (const id of ['coupe', 'mustang']) { const r = rideOf(id, 'flip', 3); assert.ok(r.poses.every(p => p.every(Number.isFinite)) && r.web.every(p => p.every(Number.isFinite)) && r.cells.head.every(Number.isFinite)); within(moved(r, 'pelvis'), 0.01, 0.35, `${id}, hips, m`); }
});

test('NHTSA\'s Mustang and F-150 at the wall: head reading within a third, neck and thighs below their limits like theirs', () => {
  for (const [id, real] of [['mustang', 138], ['f150_raptor_r', 189]]) { const m = measure(rideOf(id, 'wall', 0.2)); within(m.hic, real * 0.67, real * 1.34, `${id}, HIC`); assert.ok(m.nij.value < 0.5 && m.tension.value < 2500 && Math.max(m.femurL.value, m.femurR.value) < 5000 && m.sink.value < 32); }
});

test('the same crash gives the same readings', () => { const a = ride(filmOf('coupe', 'wall', 0.2)), b = ride(filmOf('coupe', 'wall', 0.2)); assert.deepEqual(measure(a), measure(b)); });

test('the readings say how close each came to its limit, the neck with the one that came closest', () => {
  const m = { hic: 350, nij: { value: 0.3 }, tension: { value: 417 }, compression: { value: 3000 }, sink: { value: 25.4 }, chest3: 60, femurL: { value: 1000 }, femurR: { value: 5000 } }, rows = readings(m);
  assert.deepEqual(rows.map(r => [r.name, r.is, r.of]), [['Head', '350', '700'], ['Neck, pressed', '670 lb', '900 lb'], ['Chest pressed in', '1.0 in', '2.5 in'], ['Chest slowed', '60 g', '60 g'], ['Thighs', '1,120 lb', '2,250 lb']]); assert.deepEqual(rows.map(r => +r.share.toFixed(2)), [0.5, 0.75, 0.4, 1, 0.5]);
});

test('pieces of floor and dash that a model counts to a door stay with the car when the door swings', () => {
  for (const id of ['mustang', 'ford_gt_2017']) { const raw = load(id), part = atHome(raw), shell = raw.parts.findIndex(p => p.group === 'shell' && !p.bit); let sent = 0; for (let i = 0; i < raw.count; i++) if (part[i] !== raw.part[i]) { sent++; assert.equal(part[i], shell); } within(sent / raw.count, 0.0005, 0.1, `${id}, share of the corners`); }
});
