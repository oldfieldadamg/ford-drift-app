// Rows that go on sideways follow the mouse: they move with it, a click still presses, and the click at the end of a pull does not.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grabRows } from '../src/input/grab.js';

function make({ wide = 900, scale = 1, calm = false } = {}) {
  const on = {}, frames = [], marks = new Set(), side = { scrollWidth: 300, clientWidth: 300 };
  const row = { scrollWidth: wide, clientWidth: 300, offsetWidth: 300, clientHeight: 100, scrollLeft: 100, isConnected: true, parentElement: side, getBoundingClientRect: () => ({ top: 0, width: 300 * scale }) };
  const card = { parentElement: row, scrollWidth: 100, clientWidth: 100, closest: () => null }, field = { parentElement: row, scrollWidth: 50, clientWidth: 50, closest: () => field };
  const page = { document: { addEventListener(type, f) { on[type] = f; }, documentElement: { classList: { toggle: (c, yes) => (yes ? marks.add(c) : marks.delete(c)) } } },
    getComputedStyle: e => ({ overflowX: e === row ? 'auto' : 'visible' }), matchMedia: () => ({ matches: calm }), requestAnimationFrame: f => frames.push(f) };
  grabRows(page);
  const fire = (type, x, more = {}) => { const e = { type, pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, target: card, clientX: x, clientY: 50, timeStamp: 0, detail: 1, stopped: false, preventDefault() { e.stopped = true; }, stopPropagation() {}, ...more }; on[type]?.(e); return e.stopped; };
  return { row, field, marks, fire, glide(ms = 16, most = 500) { let t = 0, n = 0; while (frames.length && n++ < most) frames.shift()(t += ms); return n; } };
}

test('a row follows the mouse, and the click at the end of the pull presses nothing', () => {
  const { row, marks, fire, glide } = make();
  fire('pointerdown', 200);
  fire('pointermove', 197, { timeStamp: 10 });
  assert.deepEqual([row.scrollLeft, marks.size], [100, 0], 'a hand that shakes is no pull');
  fire('pointermove', 150, { timeStamp: 100 });
  assert.deepEqual([row.scrollLeft, marks.has('grabbing')], [150, true]);
  fire('pointermove', 260, { timeStamp: 300 });
  assert.equal(row.scrollLeft, 40, 'and back');
  fire('pointerup', 260, { timeStamp: 900, buttons: 0 });
  assert.deepEqual([glide(), row.scrollLeft, marks.size], [0, 40, 0], 'held still before: it stays there');
  assert.equal(fire('click', 260), true);
  assert.equal(fire('click', 260, { detail: 0 }), false, 'keys press');
  fire('pointerdown', 200);
  fire('pointerup', 201, { buttons: 0 });
  assert.equal(fire('click', 201), false, 'the next click counts');
});

test('a row that is thrown rolls on and comes to rest, and stops under the next press', () => {
  const throwIt = o => { const t = make({ wide: 9000, ...o }); t.fire('pointerdown', 200); for (let k = 1; k <= 5; k++) t.fire('pointermove', 200 - 20 * k, { timeStamp: 16 * k }); t.fire('pointerup', 100, { timeStamp: 84, buttons: 0 }); return t; };
  const a = throwIt(), steps = a.glide();
  assert.ok(a.row.scrollLeft > 400 && a.row.scrollLeft < 900 && steps < 200, `${a.row.scrollLeft} after ${steps}`);
  const b = throwIt();
  b.glide(16, 5);
  const at = b.row.scrollLeft;
  assert.ok(at > 200);
  b.fire('pointerdown', 100);
  b.glide();
  assert.equal(b.row.scrollLeft, at);
  const c = throwIt({ calm: true });
  c.glide();
  assert.equal(c.row.scrollLeft, 200, 'not where the device asks for less motion');
});

test('fingers, other buttons, fields, the scroll bar and rows that fit are left to the browser', () => {
  const pull = (o, more) => { const t = make(o); t.fire('pointerdown', 200, more?.(t)); t.fire('pointermove', 100, more?.(t)); return t.row.scrollLeft; };
  assert.equal(pull(), 200);
  assert.equal(pull({}, () => ({ pointerType: 'touch' })), 100);
  assert.equal(pull({}, () => ({ button: 2 })), 100);
  assert.equal(pull({}, t => ({ target: t.field })), 100);
  assert.equal(pull({}, () => ({ clientY: 106 })), 100, 'the scroll bar');
  assert.equal(pull({ wide: 300 }), 100);
  assert.equal(pull({ scale: 2 }), 150, 'a menu drawn twice as large');
  const lost = make();
  lost.fire('pointerdown', 200);
  lost.fire('pointermove', 100, { buttons: 0 });
  assert.equal(lost.row.scrollLeft, 100, 'let go outside the window');
});
