// What a player drives with, and how the menu fits its screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createController } from '../src/controller.js';
import { kindOf } from '../src/ui/pad-hints.js';
import { menuScale } from '../src/ui/scale.js';

function setup({ phone = false, fine = false, opts = {} } = {}) {
  const page = new EventTarget(), classes = new Set();
  let laid = 0, running = true;
  Object.assign(page, { matchMedia: () => ({ matches: fine }), navigator: {}, document: Object.assign(new EventTarget(), { hidden: false, body: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } } }) });
  const controller = createController({ page, phone, running: () => running, pause() {}, relay() { laid++; }, opts: () => opts, hud: { note() {} }, wake() {} });
  const send = (type, more) => page.dispatchEvent(Object.assign(new Event(type), more));
  return { controller, classes, key: code => send('keydown', { code }), point: pointerType => send('pointerdown', { pointerType }), stop: () => { running = false; }, go: () => { running = true; controller.driving(true); }, get laid() { return laid; } };
}

test('a laptop with a touchscreen is a laptop until a finger is on the screen', () => {
  const d = setup({ fine: true });
  assert.ok(d.controller.desk && d.controller.aside);
  d.point('touch');
  assert.ok(!d.controller.desk && !d.controller.aside);
  assert.equal(d.laid, 1);
  d.key('KeyW');
  assert.ok(d.controller.desk);
  d.point('touch');
  d.point('mouse');
  assert.ok(d.controller.desk);
  assert.equal(d.laid, 4);
});

test('a tablet has its touch controls until keys are used, and the volume keys are none', () => {
  const d = setup();
  assert.ok(!d.controller.aside);
  d.key('AudioVolumeUp');
  assert.ok(!d.controller.aside);
  d.key('ArrowUp');
  assert.ok(d.controller.aside && d.controller.desk && !d.controller.on);
});

test('a phone keeps its own readouts with keys, only the controls go', () => {
  const d = setup({ phone: true });
  d.key('ArrowUp');
  assert.ok(d.controller.aside && !d.controller.desk && d.classes.has('padon'));
  d.point('touch');
  assert.ok(!d.controller.aside && !d.classes.has('padon'));
});

test('controls that are set to show always stay for keys and mouse, not for a gamepad', () => {
  const d = setup({ fine: true, opts: { touchMode: 'on' } });
  assert.ok(!d.controller.aside && !d.controller.desk);
  d.controller.used();
  assert.ok(d.controller.aside && d.controller.on);
});

test('a change in the menu lays the controls out when the run goes on, once', () => {
  const d = setup();
  d.stop();
  d.key('ArrowUp');
  assert.equal(d.laid, 0);
  d.go();
  d.go();
  assert.equal(d.laid, 1);
});

test('the buttons of a gamepad are named as they are on it', () => {
  assert.equal(kindOf('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'), 'xbox');
  assert.equal(kindOf('Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'), 'play');
  assert.equal(kindOf('DualSense Wireless Controller Extended Gamepad'), 'play');
  assert.equal(kindOf('Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'), 'switch');
  assert.equal(kindOf(''), 'xbox');
});

test('menus grow with the screen, never on phones and never past the room there is', () => {
  const at = (width, height, more) => +menuScale({ width, height, ...more }).toFixed(2);
  assert.deepEqual([at(393, 852, { touch: true, size: 1.5 }), at(852, 393, { touch: true, size: 1.5 })], [1, 1]);
  assert.deepEqual([at(1280, 720), at(1366, 768), at(1920, 1080), at(2560, 1440), at(3440, 1440), at(3840, 2160)], [1, 1, 1.26, 1.67, 1.67, 1.8]);
  assert.deepEqual([at(1180, 820, { touch: true }), at(820, 1180, { touch: true })], [1.21, 1.21]);
  for (const [w, h] of [[1280, 720], [1366, 600], [900, 560], [1920, 1080], [820, 1180]]) {
    const by = at(w, h, { size: 1.5 });
    assert.ok(by >= 1 && (by === 1 || (w / by >= (w > h ? 890 : 590) && h / by >= 554)), `${w} x ${h}: ${by}`);
  }
});
