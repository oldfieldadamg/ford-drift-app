// Sliders under a thumb (ui/slide.js): a pull moves them from where they stand, a swipe or a tap leaves them alone.
import assert from 'node:assert/strict';
import test from 'node:test';
import { byThumb, pulled } from '../src/ui/slide.js';

test('a pull moves a slider from where it stands, in its steps and within its ends', () => {
  const at = { min: 20, max: 40, step: 0.5, value: 33 };
  assert.equal(pulled(at, 0, 216), 33);
  assert.equal(pulled(at, 20, 216), 35);
  assert.equal(pulled(at, -21, 216), 31);
  assert.equal(pulled(at, 900, 216), 40);
  assert.equal(pulled(at, -900, 216), 20);
  assert.equal(pulled({ min: -5, max: 5, step: 1, value: 0 }, 14, 40), 1); // a very short one is not touchier than one of 140 px
});

test('only a pull sideways counts', () => {
  const made = () => {
    const on = {}, sent = [], input = { kept: '5', get value() { return this.kept; }, set value(v) { this.kept = String(v); }, min: '0', max: '10', step: '1', focus() {}, oninput() { sent.push(`in ${this.value}`); }, onchange() { sent.push(`done ${this.value}`); } };
    globalThis.document = { createElement: () => ({ append() {}, addEventListener(t, f) { on[t] = f; }, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0 }), clientWidth: 216 }) };
    const box = byThumb(input);
    delete globalThis.document;
    return { sent, go: (t, x, y = 0, pointerType = 'touch') => on[t]({ target: box, pointerId: 1, pointerType, button: 0, clientX: x, clientY: y }) };
  };
  const tap = made(); tap.go('pointerdown', 10); tap.go('pointermove', 13, 2); tap.go('pointerup', 13, 2);
  assert.deepEqual(tap.sent, []);
  const swipe = made(); swipe.go('pointerdown', 100); swipe.go('pointermove', 108, 30); swipe.go('pointermove', 110, 90); swipe.go('pointercancel', 110, 90);
  assert.deepEqual(swipe.sent, []);
  const pull = made(); pull.go('pointerdown', 100); pull.go('pointermove', 110); pull.go('pointermove', 150, 60); pull.go('pointerup', 150, 60);
  assert.deepEqual(pull.sent, ['in 7', 'done 7']);
  const mouse = made(); mouse.go('pointerdown', 188, 0, 'mouse'); mouse.go('pointerup', 188, 0, 'mouse');
  assert.deepEqual(mouse.sent, ['in 9', 'done 9']);
});
