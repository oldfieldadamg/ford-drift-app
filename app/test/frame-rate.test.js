import assert from 'node:assert/strict';
import test from 'node:test';
import { createFrameMeter } from '../src/ui/frame-rate.js';

const feed = (meter, fps, seconds) => { let last; for (let i = 0; i < fps * seconds; i++) last = meter.frame(1 / fps) || last; return last; };

test('the frame rate shows a short hang for ten seconds, although the average hides it', () => {
  const meter = createFrameMeter();
  assert.deepEqual(feed(meter, 60, 5), { fps: 60, low: 60 });
  meter.frame(0.1);
  const after = feed(meter, 60, 3);
  assert.equal(after.low, 10);
  assert.ok(after.fps >= 59);
  assert.equal(feed(meter, 60, 11).low, 60, 'and then forgets it');
});

test('steady slowness shows in both numbers, and a tab in the background does not count', () => {
  const meter = createFrameMeter();
  feed(meter, 60, 2);
  meter.frame(30);
  const { fps, low } = feed(meter, 25, 3);
  assert.ok(fps === 25 && low === 25);
});
