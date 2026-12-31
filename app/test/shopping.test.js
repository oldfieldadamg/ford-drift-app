// The tuner shop behind GARAGE, SHOP and SETUP: its file is whole, the camera stays between its walls, and the car goes in and out with the pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createShowroom } from '../src/render/showroom.js';
import { createShopping, ROOM } from '../src/shopping.js';

const read = f => fs.readFileSync(new URL(`../data/${f}`, import.meta.url)), about = JSON.parse(read('shop.json')), METRE = 10.17; // as in shop/room.js, which needs a browser
const corners = (() => { const b = read('shop.bin'), out = []; for (let i = 0; i < about.corners; i++) out.push([0, 1, 2].map(k => b.readInt16LE(i * 24 + k * 2) / 1000)); return out; })();

/** A place for the car on a screen of w x h: over all of it, or beside a menu. */
const area = (w, h, left = 0) => ({ on: {}, addEventListener(t, f) { this.on[t] = f; }, closest: () => null, getBoundingClientRect: () => ({ left, top: 0, width: w - left, height: h }) });

test('the files of the shop fit each other and stay small', () => {
  const b = read('shop.bin'), at = about.corners * 24, wide = about.wide ? 4 : 2;
  assert.equal(b.length, at + about.index * wide);
  for (let i = 0; i < about.index; i++) assert.ok((wide === 4 ? b.readUInt32LE(at + i * 4) : b.readUInt16LE(at + i * 2)) < about.corners);
  for (const [x, y, z] of corners) assert.ok(Math.abs(x) <= about.half[0] + 0.3 && Math.abs(z) <= about.half[1] + 0.3 && y >= -0.01 && y <= about.high + 0.3, `${x} ${y} ${z}`);
  assert.ok(['shop.bin', 'shop-light.webp', 'shop-signs.webp'].reduce((n, f) => n + read(f).length, 0) < 1.6e6);
});

test('nothing stands where the camera goes', () => {
  for (const [x, y, z] of corners) if (y > ROOM.low / METRE && y < ROOM.top / METRE) assert.ok(Math.hypot(x, z) > ROOM.reach / METRE, `${x} ${y} ${z}`);
});

test('from every side and on every screen the camera stays between the walls and sees the whole car', () => {
  for (const [w, h, left] of [[1440, 900, 640], [390, 500, 0], [844, 390, 400], [320, 250, 0]]) for (const size of [{ len: 32, h: 13 }, { len: 60, h: 22 }]) for (const up of [0, 6, 16]) { // up: on the lift
    const a = area(w, h, left), show = createShowroom(a, () => true);
    a.setPointerCapture = () => {};
    a.on.pointerdown({ pointerId: 1, clientX: 0, clientY: 0 });
    for (let i = 0; i < 40; i++) {
      a.on.pointermove({ pointerId: 1, clientX: i * 17, clientY: (i % 5) * 90 - 90 });
      const v = show.view({ x: 0, y: 0, z: 0, a: 0 }, size, { width: w, height: h }, 0.02, { ...ROOM, up }), [x, y, z] = v.eye;
      assert.ok(Math.hypot(x, z) <= ROOM.reach + 1e-6 && y >= ROOM.low && (up < 6 || y >= v.target[1] - 1e-6) && y <= ROOM.top && Math.hypot(x, z) > size.len / 2, `${v.eye}`);
      assert.ok(v.fov >= 12 && v.fov <= 100);
      const far = Math.hypot(x - v.target[0], y - v.target[1], z - v.target[2]), seen = (far - size.len * 0.3) * Math.tan(v.fov / 360 * Math.PI) * 2 * (w - left) / h;
      if (v.fov < 100) assert.ok(seen > size.len, `${w} x ${h}: ${seen}`);
    }
  }
});

test('the car goes into the shop with its pages and comes back out', async () => {
  const lift = { up: false, step() { return 0; } }, room = { lift, scene: {} }, beside = [], button = { shown: [], show(up) { this.shown.push(up); } }, stood = [], m = { page: 'drive', button, screen: { clientWidth: 800, clientHeight: 600, animate() {}, addEventListener() {} }, showroom: { view: () => ({}), person: () => ({ view: {}, turn: 0 }) }, stage: { renderer: { gl: {} }, stand: r => stood.push(r), standing: { enter: scene => beside.push(!!scene), update() {} }, drawIn() {} } }, s = createShopping(m, true, async () => room);
  assert.equal(s.draw({}, 0.02), false);
  m.page = 'shop';
  assert.equal(s.draw({}, 0.02), false); // still loading: the car stays on its track
  await new Promise(r => { setTimeout(r); });
  assert.equal(s.draw({}, 0.02), true);
  m.page = 'garage'; m.wears = 'helmet'; // the driver stands beside the car while the outfit is chosen, and only then
  assert.equal(s.draw({ len: 47, wid: 19 }, 0.02), true);
  m.page = 'tuning'; m.wears = undefined;
  assert.equal(s.draw({}, 0.02), true);
  assert.deepEqual(beside.slice(-3), [false, true, false]);
  s.leave();
  assert.equal(s.here, false);
  assert.equal(s.draw({}, 0.02), true);
  m.page = 'drive';
  assert.equal(s.draw({}, 0.02), false);
  assert.deepEqual(stood, [room, undefined, room, undefined]);
  assert.deepEqual(button.shown, [false, undefined, false, undefined, false, undefined]); // the lift's button is only there with the shop
  button.press();
  assert.equal(lift.up, true);
});

test('while Ackermann is set, the front wheels of the car in the shop turn, each to its own angle, and back when the page is left', async () => {
  const lift = { up: false, step() { return 0; } }, room = { lift, scene: {} }, poses = [], sim = { lock: 35 / 57.2958 }, m = { page: 'tuning', sim, button: { show() {} }, screen: { animate() {}, addEventListener() {} }, showroom: { view: () => ({}) }, stage: { renderer: { gl: {} }, stand() {}, standing: { enter() {} }, drawIn: (_, pose) => poses.push([pose.vsteer * sim.lock * 57.2958 + pose.ack0 * 57.2958, pose.vsteer * sim.lock * 57.2958 + pose.ack1 * 57.2958]) } };
  const s = createShopping(m, true, async () => room), draw = n => { for (let i = 0; i < n; i++) s.draw({ len: 47 }, 0.05); return poses.at(-1).map(v => Math.round(-v * 10) / 10 + 0); };
  s.draw({}, 0.05); await new Promise(r => { setTimeout(r); });
  assert.deepEqual(draw(2), [0, 0]);
  s.steers(6.5); assert.deepEqual(draw(20), [58.5, 65]); // right, left: they are turned to the left
  s.steers(-4); assert.deepEqual(draw(1), [65, 61]);
  m.page = 'garage'; assert.deepEqual(draw(20), [0, 0]);
});
