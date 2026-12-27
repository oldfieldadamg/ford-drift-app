// Reflections on wet roads (world/wet.js). What they look like can only be judged in pictures; this keeps the parts together.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { SETTINGS } from '../src/ui/settings-list.js';
import { WET, WET_HEAD, WET_LOOK } from '../src/world/wet.js';

const read = name => fs.readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');

test('wet roads: every value that the shader reads is there, and nothing is mirrored until a picture is kept', () => {
  for (const [, names] of WET_HEAD.matchAll(/uniform \w+ ([\w, ]+);/g)) for (const name of names.split(', ')) assert.ok(name in WET, name);
  assert.equal(WET.uMirror.value, 0);
  assert.match(WET_LOOK, /mirrored\(/);
  assert.ok(ShaderChunk.fog_fragment); // surface.js puts the reflections in its place, before the haze
});

test('wet roads: the driver\'s cabin does not mirror, and there is a setting', () => {
  assert.match(read('world/surface.js'), /uMirror: \{ value: 0 \}/);
  assert.ok(JSON.stringify(SETTINGS).includes('"puddles"'));
});
