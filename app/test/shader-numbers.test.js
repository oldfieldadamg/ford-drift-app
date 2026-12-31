// Powers of negative numbers in the shaders. The result is no number: here in the software renderer that shows nothing, on an iPhone it blackened every car in the tuner shop, because one such point spreads through all blurred reflections.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const SRC = new URL('../src/', import.meta.url);
/** What cannot be negative although its own words do not say so. */
const KNOWN = {
  'render/materials.js': ['bright', 'pow(bright, 2.2) + through'], // at least 0.001; a power and what comes through
  'render/probe.js': ['(c + 0.055) / 1.055'], // at least 0.0005
  'render/renderer.js': ['s', 'd.y'], // the greater of a product and 0; only above the horizon
  'render/water.js': ['1.0 - up', 'r.y'], // up ends at 1; an absolute value
  'shop/room.js': ['paint.rgb'], // of a corner, not in between
  'world/surface.js': ['sunwards', 'd / 650.0'], // the greater of a product and 0; a distance
};
const SAFE = /^(max|clamp|abs)\(|^1\.0 - clamp\(/;

/** The first value in the brackets that open at this place. */
function first(text, from) {
  let deep = 0, i = from;
  for (; i < text.length; i++) {
    if (text[i] === '(') deep++;
    else if (text[i] === ')') deep--;
    else if (text[i] === ',' && !deep) break;
  }
  return text.slice(from, i).trim();
}

test('no shader takes the power of what could be below 0', () => {
  let seen = 0;
  for (const file of readdirSync(SRC, { recursive: true }).filter(f => f.endsWith('.js'))) {
    const text = readFileSync(new URL(file, SRC), 'utf8');
    for (const hit of text.matchAll(/(?<![.\w])pow\(/g)) {
      const base = first(text, hit.index + 4);
      seen++;
      assert.ok(SAFE.test(base) || KNOWN[file]?.includes(base), `${file}: pow(${base}, ...): put it in max(..., 0.0)`);
    }
  }
  assert.ok(seen > 15, `${seen} powers found`);
});

// A `flat` value comes from a triangle's last point in WebGL and from its first in Apple's Metal. Safari therefore writes a new list of points for every piece that is drawn with one, into memory that counts for the page, and an iPhone ends the page at 2 GB: the parked cars of MotorLand SP did that 500 times a picture (docs/reloads.md).
test('no shader has a flat value', () => {
  for (const file of readdirSync(SRC, { recursive: true }).filter(f => f.endsWith('.js'))) assert.doesNotMatch(readFileSync(new URL(file, SRC), 'utf8'), /\bflat\s+(varying|(in|out)\s+(\w+p\s+)?(float|u?int|[iu]?vec\d))\b/, `${file}: the same number at all three points of a triangle needs no flat, only rounding`);
});
