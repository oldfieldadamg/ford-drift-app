import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freeSpot } from '../src/ui/free-spot.js';

const card = { width: 200, height: 44 }, area = { left: 10, top: 10, right: 790, bottom: 350 }, near = { x: 10, y: 104 };
const box = (left, top, right, bottom) => ({ left, top, right, bottom });
const clear = (s, taken) => taken.every(t => s.x >= t.right || s.x + card.width <= t.left || s.y >= t.bottom || s.y + card.height <= t.top);

test('a card stands where it should while there is room', () => {
  assert.ok(Math.abs(freeSpot(card, area, [], near).y - 104) <= 4);
  assert.equal(freeSpot(card, area, [], near).x, 10);
});
test('a pedal on the left sends it elsewhere, and not onto the road', () => {
  const taken = [box(10, 60, 120, 350)], s = freeSpot(card, area, taken, near);
  assert.ok(clear(s, taken));
  assert.ok(s.x > 500 || s.y < 100, JSON.stringify(s));
});
test('it never stands on the road, where the car is, and gives up when nothing else is free', () => {
  const sides = [box(0, 0, 290, 400), box(510, 0, 800, 400)];
  assert.ok(clear(freeSpot(card, area, sides, near), sides));
  assert.equal(freeSpot(card, area, [...sides, box(290, 0, 510, 150)], near), undefined);
  assert.equal(freeSpot(card, area, [box(0, 0, 800, 400)], near), undefined);
});
test('it stays where it is while that is free', () => {
  assert.deepEqual(freeSpot(card, area, [], near, { x: 590, y: 200 }), { x: 590, y: 200 });
  assert.notDeepEqual(freeSpot(card, area, [box(600, 190, 700, 260)], near, { x: 590, y: 200 }), { x: 590, y: 200 });
});
