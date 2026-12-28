import test from 'node:test';
import assert from 'node:assert/strict';
import { createKeyboard } from '../src/input/keyboard.js';

function setup() {
  const page = new EventTarget(), did = [];
  const keys = createKeyboard(page, name => did.push(name));
  const send = (type, code, more) => { const e = Object.assign(new Event(type, { cancelable: true }), { code, ...more }); page.dispatchEvent(e); return e; };
  send.page = page;
  return { keys, did, send };
}

test('arrows and WASD drive the car', () => {
  const { keys, send } = setup();
  assert.deepEqual(keys.read(), { steer: 0, throttle: 0, brake: 0, hand: false, boost: false, clutch: false });
  for (const c of ['ArrowUp', 'KeyD', 'Space', 'ShiftLeft', 'KeyQ']) send('keydown', c);
  assert.deepEqual(keys.read(), { steer: 1, throttle: 1, brake: 0, hand: true, boost: true, clutch: true });
  send('keydown', 'ArrowLeft');
  assert.equal(keys.read().steer, 0);
  send('keyup', 'KeyD');
  assert.equal(keys.read().steer, -1);
});

test('all keys are let go when the window loses focus', () => {
  const { keys, send } = setup();
  send('keydown', 'KeyW');
  send('blur');
  assert.equal(keys.read().throttle, 0);
});

test('one press is one action, and browser shortcuts are left alone', () => {
  const { did, send } = setup();
  for (const c of ['Escape', 'KeyF', 'KeyC', 'KeyE', 'KeyX']) send('keydown', c);
  send('keydown', 'KeyC', { repeat: true });
  send('keydown', 'KeyF', { ctrlKey: true });
  assert.deepEqual(did, ['pause', 'reset', 'camera', 'up', 'down']);
  assert.ok(send('keydown', 'Space').defaultPrevented, 'the page must not scroll');
});

test('R restarts only when it is held, so that a slip beside E and F does not throw a run away', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { did, send } = setup();
  send('keydown', 'KeyR');
  t.mock.timers.tick(200);
  send('keyup', 'KeyR');
  t.mock.timers.tick(1000);
  assert.deepEqual(did, ['restarthint']);
  send('keydown', 'KeyR');
  t.mock.timers.tick(499);
  assert.equal(did.length, 1);
  t.mock.timers.tick(1);
  send('keydown', 'KeyR', { repeat: true });
  send('keyup', 'KeyR');
  assert.deepEqual(did, ['restarthint', 'restart']);
  send('keydown', 'KeyR');
  send('blur');
  t.mock.timers.tick(1000);
  assert.equal(did.length, 2, 'another window is in front');
});

test('R held long enough restarts also on a slow device, where a picture takes so long that letting go is heard before the clock', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { did, send } = setup(), at = (type, when) => { const e = Object.defineProperty(new Event(type), 'timeStamp', { value: when }); return Object.assign(e, { code: 'KeyR' }); };
  send.page.dispatchEvent(at('keydown', 1000));
  send.page.dispatchEvent(at('keyup', 1700));
  send.page.dispatchEvent(at('keydown', 3000));
  send.page.dispatchEvent(at('keyup', 3100));
  t.mock.timers.tick(1000);
  assert.deepEqual(did, ['restart', 'restarthint']);
});

test('typing in the menu does not drive, and Escape still works', () => {
  const page = new EventTarget(), did = [], keys = createKeyboard(page, n => did.push(n));
  const type = (code, target) => { const e = Object.assign(new Event('keydown', { cancelable: true }), { code }); Object.defineProperty(e, 'target', { value: target }); page.dispatchEvent(e); };
  type('KeyR', { tagName: 'INPUT', type: 'search', value: 'spa' });
  type('KeyW', { tagName: 'TEXTAREA' });
  type('Escape', { tagName: 'INPUT', type: 'search', value: 'spa' }); // empties the box
  assert.deepEqual([did, keys.read().throttle], [[], 0]);
  type('Escape', { tagName: 'SELECT' });
  assert.deepEqual(did, ['pause']);
});
