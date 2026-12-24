// The cockpit camera as the player sets it up (render/driver-view.js): kept for each car, within limits, by finger and mouse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSave } from '../src/core/clean-save.js';
import { joinTabs } from '../src/core/two-tabs.js';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { UP, ZOOM, createDriverView, driverDrag, zoomed } from '../src/render/driver-view.js';

const start = () => { const save = {}, at = { id: 'mustang' }; return { save, at, view: createDriverView(() => save, () => at.id) }; };

test('zoom: twice as big is half the tangent, and the usual view stays exactly as it was', () => {
  assert.ok(Math.abs(Math.tan(zoomed(70, 2) * Math.PI / 360) - Math.tan(35 * Math.PI / 180) / 2) < 1e-12);
  assert.ok(Math.abs(zoomed(70) - 70) < 1e-9);
  const car = { a: 0, x: 0, y: 0, z: 0, gh: 0, vx: 0, vy: 0, sp: 0, maxSpeed: 800 }, seat = () => ({ eye: [0, 10, 0], target: [100, 4, 0], up: [0, 1, 0] }), look = (id, driver) => moveCamera({ yaw: 0, shake: 0 }, car, { camera: CAMERAS.find(c => c.id === id), seat, driver }, 0).fov;
  assert.ok(look(3, { zoom: 1.5, up: 0 }) < look(3) - 15);
  assert.equal(look(0, { zoom: 1.5, up: 0 }), look(0), 'only the cockpit');
});

test('every car keeps its own view, the usual one takes no room in the save', () => {
  const { save, at, view } = start();
  view.set({ zoom: 1.3 }); view.set({ up: -2 });
  at.id = 'ford_gt_2017';
  assert.deepEqual(view.now, { zoom: 1, up: 0 });
  view.set({ up: 99, zoom: 0 });
  assert.deepEqual(view.now, { zoom: ZOOM[0], up: UP[1] });
  view.reset();
  assert.deepEqual(save.seatBy, { mustang: { zoom: 1.3, up: -2 } });
  at.id = 'mustang';
  view.set({ zoom: 1, up: 0 });
  assert.deepEqual(save.seatBy, {});
});

test('two fingers zoom or raise, not both; one finger only while the run waits', () => {
  let still = false, told = 0;
  const { view } = start(), hand = driverDrag(view, () => still, () => told++);
  hand.begin();
  for (let i = 0; i < 10; i++) hand.pair(0, 0.5, 1.03);
  assert.ok(view.now.zoom > 1.25 && view.now.up === 0);
  hand.begin();
  for (let i = 0; i < 10; i++) hand.pair(0, -6, 1.002);
  assert.ok(view.now.up === 1.8 && view.now.zoom < 1.4);
  const before = view.now;
  hand.begin(); hand.drag(0, 50, { pointerType: 'touch' });
  assert.deepEqual(view.now, before);
  hand.drag(0, 50, { pointerType: 'mouse' });
  assert.ok(view.now.up < before.up);
  still = true; hand.begin(); hand.drag(0, -20, { pointerType: 'touch' });
  assert.ok(told > 10);
});

test('a damaged view is repaired, and two tabs keep both', () => {
  assert.deepEqual(cleanSave({ seatBy: { a: { zoom: 50, up: 'x' }, b: 3, c: { up: -1 } } }).seatBy, { a: { zoom: 2 }, c: { up: -1 } });
  assert.deepEqual(joinTabs({}, { seatBy: { a: { zoom: 1.2, up: 0 } } }, { seatBy: { b: { zoom: 1, up: 2 } } }).seatBy, { a: { zoom: 1.2, up: 0 }, b: { zoom: 1, up: 2 } });
});
