// The parts of the picture that are plain numbers: camera, blending between steps, and where the wheels end up.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { CARS } from '../src/core/choose.js';
import { CAMERAS, moveCamera, nextCamera, savedCamera } from '../src/render/camera.js';
import { LOOK_DEF } from '../src/physics/car-data.js';
import { createCar } from '../src/render/car.js';
import { carMaterials } from '../src/render/materials.js';
import { data } from './load.js';
import { blendPose, readPose } from '../src/render/pose.js';
import { wrapPi } from '../src/physics/util.js';

const close = (a, b, by = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= by, `${a} is not ${b}`));
const CLOSE = CAMERAS.find(c => c.id === 4);
const at = more => ({ x: 1000, y: 500, a: 0, z: 0, gh: 0, vx: 0, vy: 0, sp: 0, len: 52, maxSpeed: 800, ...more });

test('the chase camera sits behind the car, further back at speed', () => {
  const cam = { yaw: 0, shake: 0 };
  let v = moveCamera(cam, at(), { camera: CAMERAS[0] }, 1 / 60);
  close(v.eye, [858, 106, 500]);
  close(v.target, [1044, 7, 500]);
  close([v.fov], [60]);
  v = moveCamera(cam, at({ sp: 400, vx: 400 }), { camera: CAMERAS[0] }, 1 / 60);
  close(v.eye, [1000 - 142 - 24 * 4 / 60, 106, 500]);
  close([v.fov], [60 + 4.5 * 4 / 60]);
  for (let i = 0; i < 300; i++) v = moveCamera(cam, at({ sp: 400, vx: 400 }), { camera: CAMERAS[0] }, 1 / 60);
  close(v.eye, [1000 - 142 - 24, 106, 500], 1e-3);
});

test('with the phone upright the close camera stands further back, and just as far however the car is turned', () => {
  const far = (a, upright) => { const cam = { yaw: 0, shake: 0, fov: 1 }, v = moveCamera(cam, at({ a }), { camera: CLOSE, upright }, 0); return Math.hypot(v.eye[0] - 1000, v.eye[2] - 500); };
  for (const a of [0, 0.1, -0.3, 0.6, -0.9]) close([far(a, true)], [far(0, false) * 1.6], 1e-3);
  close([far(0.9, false)], [far(0, false)], 1e-3);
});

test('with the phone upright a car that slides by 60 degrees is in the picture from end to end', () => {
  for (const [len, wid, h] of [[52, 22, 14], [45, 17, 13], [60, 22, 20]]) for (const slip of [0, 0.5, -1.05]) {
    const v = moveCamera({ yaw: slip * 0.55, shake: 0 }, at({ len, h, a: slip, sp: 200, vx: 200 }), { camera: CLOSE, upright: true }, 0), eye = new PerspectiveCamera(v.fov, 402 / 874, 1, 5000); // an iPhone 17 Pro; the camera follows a slide by 55%
    eye.position.set(...v.eye); eye.lookAt(...v.target); eye.updateMatrixWorld();
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [2, h * 0.7]) {
      const p = new Vector3(1000 + Math.cos(slip) * x * len - Math.sin(slip) * y * wid, z, 500 + Math.sin(slip) * x * len + Math.cos(slip) * y * wid).project(eye);
      assert.ok(Math.abs(p.x) < 1, `${len} long, slide ${slip}: ${p.x.toFixed(2)}`);
    }
  }
});

// Adam, Jan 2, on a computer: "the close chase cuts off the car starting at the trunk". On every track with hills the camera was lifted to 3 m, and beside a bank pushed in over the trunk.
test('the close camera shows the tail of every car on level ground, slopes and beside a bank, and stays low', () => {
  const ground = { level: () => 0, down: x => (1000 - x) * 0.15, up: x => (x - 1000) * 0.15, across: (x, y) => (y - 500) * 0.15, bank: x => Math.max(0, 975 - x) * 0.9 };
  for (const [name, height] of Object.entries(ground)) for (const [len, h] of [[42, 10.4], [43, 13.6], [52, 14], [48, 19.7], [64, 23.7]]) for (const slip of [0, 0.6, -0.6]) for (const sp of [0, 200]) {
    const cam = { yaw: 0, shake: 0 }, car = at({ a: 0, len, h, sp, vx: Math.cos(slip) * sp, vy: Math.sin(slip) * sp }); let v;
    for (let i = 0; i < 200; i++) v = moveCamera(cam, car, { camera: CLOSE, hills: { height, wall: () => false } }, 1 / 60);
    const eye = new PerspectiveCamera(v.fov, 16 / 9, 1, 5000); eye.position.set(...v.eye); eye.lookAt(...v.target); eye.updateMatrixWorld();
    for (const y of [-8, 8]) { const x = 1000 - len / 2, p = new Vector3(x, Math.min(height(x, 500 + y), 0) + 3, 500 + y).project(eye); assert.ok(p.z < 1 && p.y > -1, `${name}, ${len} long, slide ${slip}, ${sp}: ${p.y.toFixed(2)}`); }
    assert.ok(v.eye[1] > height(v.eye[0], v.eye[2]) + 8, `${name}: above the ground`);
    if (name === 'level') assert.ok(v.eye[1] < Math.max(22, h * 1.45) * Math.sqrt(len / 52) + 2, `${len} long: ${v.eye[1].toFixed(0)} high`);
  }
});

test('the close camera stays above the roof, and follows the slide by 55%', () => {
  const cam = { yaw: 0, shake: 0 };
  const v = moveCamera(cam, at({ h: 20 }), { camera: CLOSE }, 1 / 60);
  close(v.eye, [942, 29, 500]);
  assert.ok(v.target[1] < 15 && v.target[1] > 11, 'a little lower than usual for a car this short and high, so that its tail is in the picture');
  for (let i = 0; i < 600; i++) moveCamera(cam, sliding(35, 200), { camera: CLOSE }, 1 / 60);
  close([cam.yaw], [35 * RAD * 0.55]);
});

const RAD = Math.PI / 180, sliding = (slip, sp, a = 0) => at({ a, sp, vx: Math.cos(a + slip * RAD) * sp, vy: Math.sin(a + slip * RAD) * sp });

// Up to 7.2's first test version the camera followed the slide only above 15.4 mph, all at once. A tight drift is just that fast, so it kept swinging from behind the car to its side and back (Adam, Jan 1).
test('in a tight drift the camera stays behind the car, however the speed goes up and down', () => {
  for (const [slip, turn] of [[-35, 60], [-45, 60], [40, -75]]) {
    const cam = { yaw: 0, shake: 0 }, off = []; let a = 0;
    for (let t = 0; t < 12; t += 1 / 60) { a += turn * RAD / 60; moveCamera(cam, sliding(slip, 70 + 10 * Math.sin(t * 2.5), a), { camera: CLOSE }, 1 / 60); if (t > 4) off.push(Math.abs(wrapPi(a - cam.yaw)) / RAD); }
    assert.ok(Math.max(...off) - Math.min(...off) < 8, `slide ${slip}: ${Math.min(...off).toFixed(0)} to ${Math.max(...off).toFixed(0)} degrees off the tail`);
    assert.ok(Math.max(...off) < 34, `slide ${slip}: ${Math.max(...off).toFixed(0)} degrees off the tail`);
  }
  const jumps = (way, list) => { let last, most = 0; for (const x of list) { const cam = { yaw: 0, shake: 0 }; moveCamera(cam, way(x), { camera: CLOSE }, 1 / 60); if (last != null) most = Math.max(most, Math.abs(cam.yaw - last) / RAD); last = cam.yaw; } return most; };
  assert.ok(jumps(sp => sliding(45, sp), Array.from({ length: 300 }, (_, i) => i)) < 0.05, 'no speed at which it changes its mind');
  assert.ok(jumps(slip => sliding(slip, 200), Array.from({ length: 361 }, (_, i) => i - 180)) < 0.2, 'nor an angle, also when the car goes backwards');
});

test('a car that spins does not leave the camera at its side, and one that slides deeply is still seen from behind', () => {
  const cam = { yaw: 0, shake: 0 }; let a = 0; for (let t = 0; t < 4; t += 1 / 60) { a += 150 * RAD / 60; moveCamera(cam, at({ a, sp: 20, vx: 20 }), { camera: CLOSE }, 1 / 60); }
  assert.ok(wrapPi(a - cam.yaw) / RAD < 32, `${(wrapPi(a - cam.yaw) / RAD).toFixed(0)} degrees behind a spin of 150 a second`);
  const deep = { yaw: 0, shake: 0 }; for (let i = 0; i < 600; i++) moveCamera(deep, sliding(80, 200), { camera: CLOSE }, 1 / 60); assert.ok(deep.yaw / RAD < 31, `${(deep.yaw / RAD).toFixed(0)} degrees`);
});

test('Drift and the other modes remember their own camera', () => {
  assert.deepEqual([savedCamera({}, 'drift').id, savedCamera({}, 'ta').id], [0, 4]);
  assert.deepEqual([savedCamera({ camDr: 4, camGr: 3 }, 'drift').id, savedCamera({ camDr: 4, camGr: 3 }, 'race').id], [4, 3]);
  assert.deepEqual([savedCamera({ camDr: 1 }, 'drift').id, savedCamera({ camGr: 2 }, 'race').id], [0, 4]); // HIGH and TOP-DOWN are gone
  assert.equal(savedCamera({ camDr: 5 }, 'drift').id, 0); // 5.0's DRONE
  const visits = low => { const seen = new Set(); for (let c = CAMERAS[0]; !seen.has(c); c = nextCamera(c, low)) seen.add(c); return seen; };
  assert.equal(visits(true).size, CAMERAS.length);
  assert.deepEqual(CAMERAS.filter(c => !visits(false).has(c)).map(c => c.name), ['PAN-AROUND']); // only with a low range
});

test('a hit shakes the camera and the shake dies away', () => {
  const cam = { yaw: 0, shake: 1 };
  const v = moveCamera(cam, at(), { camera: CAMERAS[0], time: Math.PI / 100 }, 1 / 60);
  close([v.eye[1]], [100]);
  for (let i = 0; i < 60; i++) moveCamera(cam, at(), { camera: CAMERAS[0] }, 1 / 60);
  assert.ok(cam.shake <= 0.01);
});

test('drawing blends two steps, but not across a reset', () => {
  const a = readPose({ x: 0, y: 0, a: 0, spin: 1 }), b = readPose({ x: 4, y: 2, a: 0.2, spin: 2 });
  const p = blendPose(a, b, 0.25);
  close([p.x, p.y, p.a, p.spin], [1, 0.5, 0.05, 1.25]);
  assert.equal(blendPose(a, readPose({ x: 900, y: 0 }), 0.25).x, 900);
});

const model = id => {
  const bin = gunzipSync(fs.readFileSync(new URL(`../data/models/${id}.bin`, import.meta.url)));
  return { meta: data.models[id], buffer: bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) };
};
const plain = { look: LOOK_DEF, paint: '#b3090b', builtin: true };

test('the car points where the physics says, and its front wheels steer', () => {
  const mustang = model('mustang'), car = createCar(mustang, carMaterials(null));
  car.dress(plain);
  const [tipped] = car.group.children, hubs = tipped.children.slice(1);
  const where = hub => { car.group.updateMatrixWorld(true); return hub.getWorldPosition(new Vector3()).toArray(); };
  const state = { lock: 1, hand: false, braking: false, cgHeight: 5 }, turn = Math.PI / 2;
  car.update(readPose({ x: 100, y: 200, a: turn, vsteer: 0.5 }), state);
  const front = mustang.meta.wheels[0]; // 15 ahead and 8 to the left (-Z); facing +y, left is +x
  close(where(hubs[0]), [100 - front.z, front.r, 200 + front.x], 1e-3); // as high as its tyre is tall, so that it touches the ground
  const ahead = hub => new Vector3(1, 0, 0).transformDirection(hub.matrixWorld);
  close([Math.atan2(ahead(hubs[0]).z, ahead(hubs[0]).x)], [turn + 0.5]);
  close([Math.atan2(ahead(hubs[2]).z, ahead(hubs[2]).x)], [turn]);
  // on its roof: the wheels are above the body's middle
  car.update(readPose({ x: 0, y: 0, a: 0, ro: { s: 1, phi: Math.PI, yc: 9, full: true } }), state);
  assert.ok(where(hubs[0])[1] > 9);
});

test('wheels from the garage stand where the model\'s own were, outer side out', async () => {
  globalThis.document ||= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) }; // the letters on it
  const car = createCar(model('mustang'), carMaterials(null)), state = { lock: 1, hand: false, braking: false, cgHeight: 5 };
  car.dress({ ...plain, look: { ...LOOK_DEF, wStyle: 'te37' } });
  for (let i = 0; i < 200 && !car.wheels[0].custom; i++) await new Promise(done => setTimeout(done, 20)); // what knows the room at the brake comes a moment later
  car.update(readPose({ x: 0, y: 0, a: 0 }), state);
  const [tipped] = car.group.children, styled = tipped.children.filter(m => m.isInstancedMesh), m = new Matrix4();
  assert.equal(styled.reduce((n, s) => n + s.count, 0), 8); // four rims, four tyres
  data.models.mustang.wheels.forEach((w, i) => {
    const rims = styled.find(s => s.userData.on?.includes(i)); // each axle has its own, for its brake
    rims.getMatrixAt(rims.userData.on.indexOf(i), m);
    close(new Vector3().setFromMatrixPosition(m).toArray(), [w.x, w.r, w.z], 1e-4);
    assert.equal(Math.sign(new Vector3(0, 0, 1).transformDirection(m).z), Math.sign(w.z));
  });
  car.dress(plain);
  assert.ok(!tipped.children.some(c => c.isInstancedMesh), 'back to the stock wheels');
});

test('every car has a body, paint, tail lamps, windows (but the F1 car) and four wheels, within its share of the budget', async () => {
  const { partGeometry } = await import('../src/render/car-mesh.js');
  assert.deepEqual(Object.keys(data.models).sort(), Object.keys(CARS).sort());
  for (const id of Object.keys(CARS)) {
    const { meta, buffer } = model(id), body = meta.parts.find(p => p.name === 'body'), { geometry, materials } = partGeometry(buffer, body);
    assert.ok(materials.includes(1) && materials.includes(3) && (materials.includes(4) || id === 'redbull_rb22_2026'), `${id}: materials ${materials}`);
    assert.equal(geometry.groups.reduce((n, g) => n + g.count, 0), body.t * 3);
    assert.equal(meta.wheels.length, 4, id);
    const total = meta.parts.reduce((n, p) => n + p.t, 0);
    assert.ok(total < 121300, `${id}: ${total} triangles`); // 120,000 and what shines, tools/lamps.mjs
  }
});
