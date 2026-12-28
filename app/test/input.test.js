// Gamepad, pedal bars, tilt, and how they add up with the keyboard.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STILL, mergeInput, stagingInput } from '../src/input/input.js';
import { createGamepad, stickSteer } from '../src/input/gamepad.js';
import { secondFinger } from '../src/input/second-finger.js';
import { barShape, pedalAt, pedalLayout, stickAt } from '../src/input/pedals.js';
import { createTilt, gravityOf, readGravity, tiltSteer } from '../src/input/tilt.js';
import { firstDefaults, wantsTouch } from '../src/core/device.js';

const near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('keys give full pedal, the gamepad stick wins, pedals take the larger value', () => {
  const keys = { ...STILL, steer: -1, throttle: 1 }, touch = { ...STILL, steer: 0.4, throttle: 0.3, brake: 0.2, hand: true };
  assert.deepEqual(mergeInput(keys, null, touch), { steer: -1, throttle: 1, brake: 0.2, hand: true, boost: false, clutch: false });
  const pad = { steer: null, throttle: 0.5, brake: 0.6, hand: false, boost: true, clutch: false };
  assert.deepEqual(mergeInput(keys, pad, touch), { steer: -1, throttle: 1, brake: 0.6, hand: true, boost: true, clutch: false });
  assert.equal(mergeInput(keys, { ...pad, steer: 0.5 }).steer, 0.5);
  assert.deepEqual(mergeInput(), { ...STILL });
});

test('gamepad: dead zone, triggers, and one press is one action', () => {
  const did = [], pad = { connected: true, axes: [0.12], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
  const nav = { getGamepads: () => [null, pad] }, g = createGamepad(nav, name => did.push(name));
  assert.equal(g.read(), null);
  g.poll();
  assert.equal(g.read().steer, null);
  pad.axes[0] = -0.7;
  pad.buttons[7].value = 0.55;
  pad.buttons[6].value = 0.1; // at rest
  for (const i of [0, 3, 5, 9, 13]) pad.buttons[i].pressed = true;
  g.poll();
  g.poll();
  near(g.read().steer, -0.659, 0.001);
  assert.deepEqual({ ...g.read(), steer: -0.7 }, { steer: -0.7, throttle: 0.55, brake: 0, hand: true, boost: true, clutch: false });
  assert.deepEqual(did, ['up', 'pause', 'tune']);
  pad.buttons[3].pressed = false;
  g.poll();
  pad.buttons[3].pressed = true;
  g.poll();
  assert.equal(did.filter(n => n === 'up').length, 2);
  nav.getGamepads = () => { throw new Error('blocked'); };
  g.poll();
  assert.equal(g.read(), null);
});

test('gamepad: RB boosts in a car and changes the air in the tyres of a truck off-road', () => {
  const did = [], pad = { connected: true, axes: [0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
  let truck = false;
  const g = createGamepad({ getGamepads: () => [pad] }, n => did.push(n), { truck: () => truck });
  const press = () => { pad.buttons[5].pressed = true; g.poll(); const { boost } = g.read(); pad.buttons[5].pressed = false; g.poll(); return boost; };
  assert.equal(press(), true);
  assert.deepEqual(did, []);
  truck = true;
  assert.equal(press(), false);
  assert.deepEqual(did, ['pressure']);
});

test('gamepad in a menu: A, B and the pages, and a held direction repeats', () => {
  const did = [], drove = [], pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
  let time = 0;
  const g = createGamepad({ getGamepads: () => [pad] }, n => drove.push(n), { inMenu: () => true, onMenu: n => did.push(n), clock: () => time });
  for (const i of [0, 1, 5, 9]) pad.buttons[i].pressed = true;
  g.poll();
  g.poll();
  assert.deepEqual(did.splice(0), ['ok', 'back', 'after']);
  assert.deepEqual(drove, ['pause']);
  pad.buttons[13].pressed = true;
  for (; time < 0.65; time += 0.05) g.poll();
  assert.deepEqual(did.splice(0), ['down', 'down', 'down']);
  pad.buttons[13].pressed = false;
  pad.axes = [0.2, -0.9];
  g.poll();
  assert.deepEqual(did, ['up']);
});

test('gamepad: the stick starts from nothing at the edge of the dead zone, and is gentler with a curve', () => {
  assert.equal(stickSteer(0.12), null);
  assert.ok(stickSteer(0.13) < 0.02);
  assert.deepEqual([stickSteer(1), stickSteer(-1), stickSteer(1, 2)], [1, -1, 1]);
  assert.ok(stickSteer(0.5, 1.5) < stickSteer(0.5));
});

test('gamepad: the one that is touched drives, and losing it is noticed once', () => {
  const make = mapping => ({ connected: true, mapping, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
  const odd = make(''), known = make('standard'), list = [odd, known], done = [];
  const g = createGamepad({ getGamepads: () => list }, () => {}, { onUse: () => done.push('use'), onLost: () => done.push('lost') });
  g.poll();
  known.buttons[7].value = 0.8;
  g.poll();
  assert.equal(g.read().throttle, 0.8);
  known.buttons[7].value = 0;
  g.poll();
  list[1] = null;
  g.poll();
  g.poll();
  assert.deepEqual(done, ['use', 'lost']);
  odd.buttons[7] = { pressed: true, value: 1 };
  g.poll();
  assert.equal(g.read().throttle, 1);
  g.shake(1, 100); // this one cannot
});

test('the combined pedal bar: 60% gas, a gap, then brake', () => {
  assert.deepEqual(barShape({}), { line: 0.6, gasFrom: 0.54, brakeFrom: 0.6599999999999999 });
  const at = (v, opts = {}) => pedalAt(v, 'both', opts);
  assert.deepEqual(at(0.6), { gas: 0, brake: 0 });
  assert.deepEqual(at(0), { gas: 1, brake: 0 });
  assert.deepEqual(at(1), { gas: 0, brake: 1 });
  near(at(0.3).gas, 0.5);
  near(at(0.8).brake, 0.5);
  near(at(0.3, { gCurve: 2 }).gas, 0.25);
  assert.equal(at(0.6, { sSplit: 0.8, sDead: 0 }).gas > 0.2, true);
});

test('separate bars, and which modes have them', () => {
  assert.deepEqual(pedalAt(0.06, 'gas', {}), { gas: 1, brake: 0 });
  assert.deepEqual(pedalAt(0.95, 'gas', {}), { gas: 0, brake: 0 });
  near(pedalAt(0.49, 'brake', {}).brake, 0.5);
  assert.deepEqual(['drift', 'ta', 'drag'].map(m => pedalLayout({}, m)), ['one', 'one', 'one']);
  assert.deepEqual(['drift', 'ta', 'drag'].map(m => pedalLayout({ footTwo: true }, m)), ['one', 'two', 'two']);
  assert.equal(pedalLayout({ pedals: 'buttons' }, 'ta'), 'buttons');
});

test('thumb steering is gentle around the middle and reaches full lock', () => {
  assert.equal(stickAt(0.05), 0);
  assert.equal(stickAt(1), 1);
  assert.equal(stickAt(-1), -1);
  assert.ok(stickAt(0.5) < 0.5);
});

test('turning the phone 23 degrees is full lock, the same way round on both kinds of phone', () => {
  // Held sideways with the screen at 90 degrees, the phone's right edge is up. Turned clockwise by t, like a wheel to the right.
  const held = t => ({ x: 9.81 * Math.cos(t), y: 9.81 * Math.sin(t) });
  const steer = (t, g = held, flip = false) => tiltSteer(readGravity(g(t), Math.PI / 2, flip).across, readGravity(g(0), Math.PI / 2, flip).across, {});
  assert.equal(steer(0), 0);
  near(steer(0.4), 1);
  near(steer(0.2), -steer(-0.2));
  const iphone = t => { const g = held(t); return { x: -g.x, y: -g.y }; }; // iPhones report gravity the other way round
  near(steer(0.2, iphone, true), steer(0.2));
  assert.equal(steer(0.01), 0);
});

test('the same turn of the phone steers the same however far it leans back', () => {
  const held = (t, lean) => ({ x: 9.81 * Math.cos(lean) * Math.cos(t), y: 9.81 * Math.cos(lean) * Math.sin(t) }), across = (t, lean) => readGravity(held(t, lean), Math.PI / 2, false).across;
  for (const lean of [0, 30, 45, 60, 69]) near(tiltSteer(across(0.2, lean / 57.3), across(0, lean / 57.3), {}), tiltSteer(across(0.2, 0), across(0, 0), {}), 1e-6);
  const flat = tiltSteer(across(0.2, 1.5), across(0, 1.5), {});
  assert.ok(flat < 0.15, `nearly flat on a table there is no angle to read: ${flat}`);
});

test('a push of the hand is not taken for a turn, where the phone can tell them apart', () => {
  const gravity = { x: 9.8, y: 0.4 }, push = { x: 1, y: -3 }, all = { x: gravity.x + push.x, y: gravity.y + push.y };
  const g = gravityOf({ accelerationIncludingGravity: all, acceleration: push });
  near(g.x, gravity.x); near(g.y, gravity.y);
  assert.equal(gravityOf({ accelerationIncludingGravity: all, acceleration: { x: null, y: null } }), all);
  assert.equal(gravityOf({ accelerationIncludingGravity: { x: null } }), null);
});

test('only tilting is marked as turned by both hands, and a key or a stick takes over', () => {
  const tilting = { ...STILL, steer: 0.4, hands: true };
  assert.equal(mergeInput(STILL, null, tilting).hands, true);
  assert.equal(mergeInput({ ...STILL, steer: 1 }, null, tilting).hands, undefined);
  assert.equal(mergeInput(STILL, { ...STILL, steer: 0.2 }, tilting).hands, undefined);
  assert.deepEqual(mergeInput(STILL, null, STILL), { ...STILL });
});

test('tilt: how the phone is held at the start is straight ahead, and the horizon turns with the phone', () => {
  const page = Object.assign(new EventTarget(), { screen: { orientation: { angle: 90 } } }), tilt = createTilt(page, false);
  let now = 0;
  const hold = t => { for (let i = 0; i < 60; i++) { const e = Object.assign(new Event('devicemotion'), { accelerationIncludingGravity: { x: 9.81 * Math.cos(t), y: 9.81 * Math.sin(t) } }); Object.defineProperty(e, 'timeStamp', { value: now += 16 }); page.dispatchEvent(e); } };
  assert.equal(tilt.works, false);
  assert.equal(tilt.steer({}), 0);
  hold(0.1);
  assert.equal(tilt.works, true);
  assert.equal(tilt.steer({}), 0);
  hold(0.3);
  const s = tilt.steer({});
  assert.ok(s > 0.4 && s < 0.6, `${s}`);
  near(tilt.steer({ tiltInv: true }), -s);
  let roll;
  for (let i = 0; i < 60; i++) roll = tilt.horizon(true, {}, 1 / 60);
  near(roll, 0.2, 0.01);
  for (let i = 0; i < 60; i++) roll = tilt.horizon(true, { tiltLevel: false }, 1 / 60);
  assert.equal(roll, 0);
  tilt.centre();
  assert.equal(tilt.steer({}), 0);
});

test('staging on the drag strip with one bar: HAND BRAKE is the brake', () => {
  assert.deepEqual(stagingInput({ ...STILL, throttle: 0.8, hand: true }), { ...STILL, throttle: 0.8, brake: 1 });
  assert.deepEqual(stagingInput({ ...STILL, throttle: 0.8 }), { ...STILL, throttle: 0.8 });
});

test('phone defaults are given once, and a choice made in v4.8 stays', () => {
  assert.equal(firstDefaults({}, true).steerMode, 'tilt');
  assert.equal(firstDefaults({}, false).steerMode, undefined);
  const chosen = { v37: 1, vtc2: 1, v510: 1, v511: 1, footTwo: true, steerMode: 'buttons', pedals: 'buttons', camGr: 1 };
  assert.deepEqual(firstDefaults(chosen, true), { ...chosen, rebuild: true }); // the sharp picture from fewer pixels is newer than v4.8
  assert.equal(firstDefaults({ rebuild: false }, true).rebuild, false);
  assert.equal(firstDefaults({ v37: 1, vtc2: 1, footTwo: true }, true).footTwo, false); // two bars came as the default: everybody gets one bar once
  assert.deepEqual([firstDefaults({}, true).camDr, firstDefaults({}, false).camDr, firstDefaults({ vtc2: 1, camDr: 2 }, true).camDr], [4, 0, 2]); // Close Chase in Drift, on phones, unless another one was picked
  const page = { navigator: { maxTouchPoints: 0 } };
  assert.deepEqual([wantsTouch({}, page), wantsTouch({ touchMode: 'on' }, page), wantsTouch({ touchMode: 'off' }, { navigator: { maxTouchPoints: 5 } })], [false, true, false]);
});

test('a second finger presses buttons, a finger that is alone leaves that to the browser', () => {
  const on = {}, page = { document: { addEventListener(type, f) { on[type] = f; } } }, bar = { closest: () => null };
  let clicks = 0, stopped = 0;
  const camera = { closest: () => camera, click() { clicks++; } };
  const at = (identifier, target, x = 100) => ({ identifier, target, clientX: x, clientY: 20 }), fire = (type, touches, ...changedTouches) => on[type]({ touches, changedTouches, cancelable: true, preventDefault() { stopped++; } });
  secondFinger(page);
  const brake = at(1, bar), finger = at(2, camera);
  fire('touchstart', [finger], finger);
  fire('touchend', [], finger);
  assert.deepEqual([clicks, stopped], [0, 0]);
  fire('touchstart', [brake], brake);
  fire('touchstart', [brake, finger], finger);
  fire('touchend', [brake], finger);
  assert.deepEqual([clicks, stopped], [1, 1]);
  fire('touchstart', [brake, finger], finger); // slides off the button
  fire('touchend', [brake], at(2, camera, 180));
  fire('touchstart', [brake, finger], finger); // the phone takes the finger away, for a gesture of its own
  fire('touchcancel', [brake], finger);
  fire('touchend', [brake], finger);
  fire('touchend', [], brake);
  assert.equal(clicks, 1);
});
