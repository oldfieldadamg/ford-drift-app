// The interiors drawn by hand (cockpit/interiors/): the driver sees the road, the gauges and the mirrors, and nothing is missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Scene } from 'three';
import { createCockpit } from '../src/cockpit/cockpit.js';
import { screen } from '../src/cockpit/gauges.js';
import { HIGH, WIDE } from '../src/cockpit/gauge-places.js';
import { furnish, interiorOf, planOf } from '../src/cockpit/interiors/index.js';
import { trianglesOf } from '../src/cockpit/interior.js';
import { seatFor } from '../src/cockpit/seat.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { carFromPkg } from '../src/physics/cars.js';
import { data } from './load.js';

await furnish('f150_raptor_r'); // as when the game loads the car
const MUSTANG = { id: 'mustang', name: 'Mustang', builtin: true, len: 52, wid: 22, h: 14 };
const carOf = id => (id === 'mustang' ? MUSTANG : carFromPkg(data.cars[id]));
const model = id => { const b = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url))); return { meta: data.models[id], buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const cut = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Corners of 12-number shapes as triangles; move: where they are in the car. */
const loose = (a, move = p => p) => Array.from({ length: a.length / 36 }, (_, t) => [0, 1, 2].map(i => move(a.slice(t * 36 + i * 12, t * 36 + i * 12 + 3))));
/** Is anything between these two points? */
function blocked(tris, from, to) {
  const d = cut(to, from);
  return tris.some(([a, b, c]) => {
    const e = cut(b, a), f = cut(c, a), h = cross(d, f), k = dot(e, h);
    if (Math.abs(k) < 1e-9) return false;
    const s = cut(from, a), u = dot(s, h) / k, q = cross(s, e), v = dot(d, q) / k, t = dot(f, q) / k;
    return u >= 0 && v >= 0 && u + v <= 1 && t > 0.02 && t < 0.99;
  });
}

for (const id of ['mustang', 'f150_raptor_r'].filter(planOf)) test(`${id}: the driver sees the road, the gauges and the mirrors`, () => {
  const plan = planOf(id), car = model(id), made = interiorOf(plan, car, seatFor(carOf(id))), { q } = made, eye = [q.ex, q.ey, q.ez];
  for (const a of [made.cab, made.wheel, made.shell.lining, ...Object.values(made.glass)]) assert.ok(a.length && a.every(Number.isFinite), 'numbers only');
  assert.ok((made.cab.length + made.wheel.length + made.shell.lining.length) / 36 < 60000, 'triangles');

  const { at, kind } = trianglesOf(car), outside = [];
  for (let t = 0; t < kind.length; t++) if (made.shell.outside(t)) outside.push([0, 3, 6].map(i => [...at.subarray(t * 9 + i, t * 9 + i + 3)]));
  const cs = Math.cos(q.tilt), sn = Math.sin(q.tilt), wheel = loose(made.wheel, ([x, y, z]) => [q.wheel[0] + x * cs - y * sn, q.wheel[1] + x * sn + y * cs, q.wheel[2] + z]);
  const inside = loose(made.cab).concat(loose(made.shell.lining)), all = inside.concat(wheel, outside);
  for (const [up, side] of [[0, 0], [-0.06, 0], [0.08, 0], [0, -0.25], [0, 0.35], [-0.03, 0.6], [0, -1.6]]) assert.ok(!blocked(all, eye, [eye[0] + 60, eye[1] + up * 60, eye[2] + side * 60]), `the road, ${up} up and ${side} to the side`);

  const g = screen({ ...made.gauges, h: made.gauges.w * HIGH / WIDE }).attributes.position.array, corner = i => [...g.slice(i * 3, i * 3 + 3)], [a, b, , d] = [0, 1, 2, 3].map(corner);
  let seen = 0;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) seen += !blocked(inside.concat(wheel), eye, a.map((v, k) => v + (b[k] - v) * (i + 0.5) / 10 + (d[k] - v) * (j + 0.5) / 6));
  assert.ok(seen >= 54, `${seen} of 60 points of the gauges`);
  for (const m of made.mirrors) for (const [r, u] of [[0, 0], [-0.4, -0.4], [0.4, 0.4]]) assert.ok(!blocked(all, eye, [m.p[0] + m.R[0] * r * m.w, m.p[1] + u * m.h, m.p[2] + m.R[2] * r * m.w]), `mirror ${m.id} at ${r}, ${u}`);
});

test('a drawn interior takes the place of the plain cockpit, unless the setting asks for the plain one', async () => {
  const paper = () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }), cockpit = createCockpit(new Scene(), paper), id = 'f150_raptor_r', car = carOf(id), truck = model(id);
  cockpit.dress({ look: LOOK_DEF, paint: '#1a4f9c' });
  const now = cockpit.use(car, truck);
  await now.soon;
  assert.ok(now.centre && now.gauges && now.mirrors.length === 3 && !now.own);
  assert.deepEqual(now.eye, [planOf(id).seat.ex, planOf(id).seat.ey, planOf(id).seat.ez]);
  assert.ok(!cockpit.use(car, truck, true).centre);
  assert.ok(!cockpit.use(carOf('chevrolet_corvette_c8'), model('chevrolet_corvette_c8')).centre);
});
