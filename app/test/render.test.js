// The parts of the picture that are plain numbers: camera, blending between steps, and where the wheels end up.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { createCar } from '../src/render/car.js';
import { blendPose, readPose } from '../src/render/pose.js';

const close = (a, b, by = 1e-6) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) <= by, `${a} is not ${b}`));
const at = more => ({ x: 1000, y: 500, a: 0, z: 0, gh: 0, vx: 0, vy: 0, sp: 0, len: 52, maxSpeed: 800, ...more });

test('the chase camera sits behind the car, further back at speed', () => {
  const cam = { yaw: 0, shake: 0 };
  let v = moveCamera(cam, at(), { camera: CAMERAS[0] }, 1 / 60);
  close(v.eye, [858, 106, 500]);
  close(v.target, [1044, 7, 500]);
  close([v.fov], [60]);
  v = moveCamera(cam, at({ sp: 400, vx: 400 }), { camera: CAMERAS[0] }, 1 / 60);
  close(v.eye, [1000 - 142 - 24, 106, 500]);
  close([v.fov], [60 + 4.5 * 4 / 60]);
});

test('the close camera stays above the roof, and follows the slide by 55%', () => {
  const cam = { yaw: 0, shake: 0 };
  const v = moveCamera(cam, at({ h: 20 }), { camera: CAMERAS[1] }, 1 / 60);
  close(v.eye, [942, 29, 500]);
  close([v.target[1]], [15]);
  for (let i = 0; i < 600; i++) moveCamera(cam, at({ sp: 200, vx: 0, vy: 200 }), { camera: CAMERAS[1] }, 1 / 60);
  close([cam.yaw], [Math.PI / 2 * 0.55]);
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

test('the car points where the physics says, and its front wheels steer', () => {
  const dir = new URL('../data/models/', import.meta.url), bin = gunzipSync(fs.readFileSync(new URL('mustang.bin', dir)));
  const meta = JSON.parse(fs.readFileSync(new URL('mustang.json', dir), 'utf8'));
  const car = createCar({ meta, buffer: bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) }, null);
  const [tipped] = car.group.children, hubs = tipped.children.slice(1);
  const where = hub => { car.group.updateMatrixWorld(true); return hub.getWorldPosition(new Vector3()).toArray(); };
  const state = { lock: 1, hand: false, braking: false, cgHeight: 5 }, turn = Math.PI / 2;
  car.update(readPose({ x: 100, y: 200, a: turn, vsteer: 0.5 }), state);
  const front = meta.wheels[0]; // 15 ahead and 8 to the left (-Z); facing +y, left is +x
  close(where(hubs[0]), [100 - front.z, front.y, 200 + front.x], 1e-3);
  const ahead = hub => new Vector3(1, 0, 0).transformDirection(hub.matrixWorld);
  close([Math.atan2(ahead(hubs[0]).z, ahead(hubs[0]).x)], [turn + 0.5]);
  close([Math.atan2(ahead(hubs[2]).z, ahead(hubs[2]).x)], [turn]);
  // on its roof: the wheels are above the body's middle
  car.update(readPose({ x: 0, y: 0, a: 0, ro: { s: 1, phi: Math.PI, yc: 9, full: true } }), state);
  assert.ok(where(hubs[0])[1] > 9);
});

test('the tail lamps are found and every triangle is kept', async () => {
  const { partGeometry } = await import('../src/render/car-mesh.js');
  const dir = new URL('../data/models/', import.meta.url), bin = gunzipSync(fs.readFileSync(new URL('mustang.bin', dir)));
  const meta = JSON.parse(fs.readFileSync(new URL('mustang.json', dir), 'utf8')), buffer = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
  const { geometry, materials } = partGeometry(buffer, meta.parts[0], meta.tail);
  assert.ok(materials.includes(3), 'no tail lamps');
  assert.equal(geometry.groups.reduce((n, g) => n + g.count, 0), meta.parts[0].t * 3);
});
