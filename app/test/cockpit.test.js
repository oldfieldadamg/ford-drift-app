// The driver's seat, compared with v4.8 (test/live/cockpit.json, from: node tools/golden.mjs cockpit).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Scene } from 'three';
import { cabinMatrix, createCockpit, driverView } from '../src/cockpit/cockpit.js';
import { createDice } from '../src/cockpit/dice.js';
import { findInterior } from '../src/cockpit/interior.js';
import { LOWER, mirrorsOf, seatFor, sideOf } from '../src/cockpit/seat.js';
import { cockpitShapes, dialShapes } from '../src/cockpit/shapes.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { carFromPkg } from '../src/physics/cars.js';
import { CAMERAS, glance, moveCamera } from '../src/render/camera.js';
import { readPose } from '../src/render/pose.js';
import { DRIVE } from './cockpit-drive.js';
import { data, live } from './load.js';

const near = (a, b, by, what) => { const x = [a].flat(9), y = [b].flat(9); assert.equal(x.length, y.length, what); x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) <= by, `${what}: ${v} is not ${y[i]}`)); };
const total = a => { const t = Array(12).fill(0); Float32Array.from(a).forEach((v, i) => { t[i % 12] += v * (1 + (i % 7)); }); return [a.length / 12, ...t]; };
const model = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const MUSTANG = { id: 'mustang', name: 'Mustang', builtin: true, len: 52, wid: 22, h: 14 };
const carOf = id => (id === 'mustang' ? MUSTANG : carFromPkg(data.cars[id]));

for (const [id, was] of Object.entries(live.cockpit.cars).filter(([id]) => id === 'mustang' || data.cars[id])) test(`${id}: the same cockpit as in v4.8`, () => {
  const car = carOf(id), q = seatFor(car), shapes = cockpitShapes(q);
  assert.equal(sideOf(car), was.seat);
  for (const [k, v] of Object.entries(was.q)) {
    if (typeof v === 'boolean') assert.equal(q[k], v, k);
    else near(k === 'wheel' && !q.open ? [q.wheel[0], q.wheel[1] + LOWER, q.wheel[2]] : q[k], v, 1e-3, k);
  }
  mirrorsOf(q).forEach((m, i) => { for (const k of ['p', 'w', 'h', 'dir', 'fov', 'res', 'cam', 'F', 'R']) near(m[k], was.mirrors[i][k], 1e-3, `mirror ${m.id} ${k}`); });
  for (const k of ['cab', 'bonnet', 'wheel', 'string']) near(total(shapes[k]), was.shapes[k], 0.05, k);
  shapes.dice.forEach((d, i) => near(total(d), was.shapes.dice[i], 0.05, 'dice'));
  for (const [k, v] of Object.entries(was.shapes.glass)) near(total(shapes.glass[k]), v, 0.05, k);
  const d = dialShapes(q, was.red);
  assert.equal(d.max, was.max);
  near(total(d.mesh), was.shapes.dials, 0.05, 'dials');
  near(total(d.needle), was.shapes.needle, 0.05, 'needle');

  const inside = findInterior(model(id), q, was.seat === 'right');
  if (id === 'toyota_ae86_trueno') { assert.ok(inside.wheel && Math.abs(inside.eye[2] - inside.wheel.at[2]) < 0.1, 'a newer model than v4.8\u2019s, with an interior'); return; }
  assert.equal(!!inside, was.own.why === 'ok', was.own.why);
  if (!inside) return;
  near([inside.eye, inside.anchor], [was.own.eye, was.own.anchor], 0.05, 'eye and dice'); // the models have fewer triangles than v4.8's
  assert.equal(!!inside.wheel, !!was.own.wheel);
  near(inside.wheel.at, was.own.wheel.at, 0.05, 'steering wheel');
  near(inside.wheel.axis, was.own.wheel.axis, 0.12, 'its axis');
});

test('the driver looks where v4.8 looks, and the dice swing the same', () => {
  const dice = createDice(), cam = {}, state = {}; let same = Infinity, compared = 0;
  DRIVE.forEach((c, i) => {
    Object.assign(state, c);
    const pose = readPose({ ...state, gr: -state.gr }), cabin = cabinMatrix(pose, 5), e = cabin.elements;
    // -gr: v4.8 leaned the wrong way on side slopes
    dice.step(1 / 120, state, [e[0], e[1], e[2]], [e[8], e[9], e[10]]);
    const { ex, ey, ez } = seatFor(MUSTANG), v = driverView(cam, pose, [ex, ey, ez], cabin, 1 / 120);
    const sp = Math.hypot(c.vx, c.vy); same = [0, 1].includes(glance(sp)) && glance(sp) === +(sp > 60) ? same + 1 / 120 : 0; // since 7.2 the look into a slide comes in between 7 and 26 mph, v4.8 had all of it from 13 mph on
    if (i % 20 !== 19) return;
    const [hang, eye, target, up] = live.cockpit.drive[(i - 19) / 20];
    near(dice.dice.flatMap(d => [d.f, d.s, d.sp]), hang, 2e-3, `dice at step ${i}`);
    near(v.eye, eye, 2e-3, 'eye');
    if (same > 2.5) { near(v.target, target, 0.02, 'target'); compared++; }
    near(v.up, up, 1e-3, 'up');
  });
  assert.ok(compared > 5, `${compared} looks compared`);
});

test('a hit shakes the driver a quarter as much', () => {
  const seat = () => ({ eye: [0, 0, 0], target: [1, 0, 0], up: [0, 1, 0] }), car = { a: 0, sp: 0, vx: 0, vy: 0, maxSpeed: 800 }, time = Math.PI / 100;
  const view = moveCamera({ yaw: 0, shake: 1 }, car, { camera: CAMERAS.find(c => c.cockpit), seat, time }, 1 / 60);
  near(view.eye[1], -1.5, 1e-6, 'eye');
  assert.ok(view.inside);
});

test('the cockpit is built once for each car, turns its wheel, and draws one mirror a frame', async () => {
  const paper = () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }), scene = new Scene(), cockpit = createCockpit(scene, paper), engine = { rpm: 3000, red: 7000 }, mustang = model('mustang'), state = { sp: 100, gear: 2, slip: 0 }, pose = readPose({ x: 0, y: 0, vsteer: 0.5 });
  cockpit.dress({ look: LOOK_DEF, paint: '#b3090b' });
  const first = cockpit.use(MUSTANG, mustang);
  assert.equal(cockpit.use(MUSTANG, mustang), first);
  await first.soon;
  assert.ok(!first.own && first.mirrors.length === 3 && first.gauges, 'a Ford has its own screen, also in the standard dash');
  const draw = mirrors => { const cam = {}, v = moveCamera(cam, { ...pose, maxSpeed: 1 }, { camera: CAMERAS.find(c => c.cockpit), seat: (c, p, dt) => cockpit.look(c, p, 5, dt) }, 0.01); return cockpit.draw(state, v, { engine, wheel: 0, mirrors, aspect: 16 / 9 }, 0.01); };
  assert.ok(!cockpit.use(carOf('chevrolet_corvette_c8'), model('chevrolet_corvette_c8')).gauges, 'any other car has the dials');
  draw(false);
  assert.ok(cockpit.now.dials.needles);
  const again = cockpit.use(MUSTANG, mustang);
  const targets = [draw(true), draw(true), draw(true)].map(d => d.mirror.target);
  assert.equal(new Set(targets).size, 2, 'the two in view, in turn');
  assert.equal(draw(false).mirror, undefined);
  assert.ok(again.mirrors.every(m => !m.glass.visible));
  const gt = model('ford_gt_2017'), own = cockpit.use(carOf('ford_gt_2017'), gt);
  await own.soon;
  assert.ok(own.own && own.wheel.children.length === 2, 'its own wheel, with the missing rim');
  assert.equal(draw(true).mirror, undefined);
  assert.match(own.gauges.shown, /\|22\|/, '100 is 22 mph on its dial');
  const f1 = cockpit.use(carOf('redbull_rb22_2026'), model('redbull_rb22_2026'));
  assert.ok(f1.open && f1.mirrors.length === 2 && !f1.dice);
  draw(true);
});
