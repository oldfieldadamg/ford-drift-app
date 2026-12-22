// The picture behind the look of roads, ground, walls and trees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZE, grainPixels } from '../src/world/grain.js';

const pixels = grainPixels(), at = (x, y, k) => pixels[((y & (SIZE - 1)) * SIZE + (x & (SIZE - 1))) * 4 + k];

test('every layer is middle grey on average, so far away surfaces keep their colour', () => {
  for (let k = 0; k < 4; k++) {
    let sum = 0;
    for (let i = k; i < pixels.length; i += 4) sum += pixels[i];
    assert.ok(Math.abs(sum / SIZE / SIZE - 127.5) < 3, `layer ${k}: ${sum / SIZE / SIZE}`);
  }
});

test('it repeats without a seam', () => {
  for (let k = 0; k < 4; k++) {
    const step = x => { let sum = 0; for (let i = 0; i < SIZE; i++) sum += Math.abs(at(x, i, k) - at(x - 1, i, k)) + Math.abs(at(i, x, k) - at(i, x - 1, k)); return sum; };
    let inside = 0;
    for (let x = 1; x < SIZE; x++) inside += step(x) / (SIZE - 1);
    assert.ok(step(0) < inside * 1.25, `layer ${k}: ${step(0)} at the edge, ${inside} inside`);
  }
});
