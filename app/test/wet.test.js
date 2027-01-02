// Reflections on wet roads (world/wet.js). What they look like can only be judged in pictures; this keeps the parts together.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, ShaderChunk, Vector3 } from 'three';
import { pictureOf } from '../src/core/quality.js';
import { mirrorCar, WET, WET_HEAD, WET_LOOK } from '../src/world/wet.js';

const read = name => fs.readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');

test('wet roads: every value that the shader reads is there, and nothing is mirrored until a picture is kept', () => {
  for (const [, names] of WET_HEAD.matchAll(/uniform \w+ ([\w, ]+);/g)) for (const name of names.split(', ')) assert.ok(name in WET, name);
  assert.equal(WET.uMirror.value, 0);
  assert.match(WET_LOOK, /mirrored\(/);
  assert.ok(ShaderChunk.fog_fragment); // surface.js puts the reflections in its place, before the haze
});

test('wet roads: the driver\'s cabin does not mirror, and Low leaves the puddles out', () => {
  assert.match(read('world/surface.js'), /uMirror: \{ value: 0 \}/);
  assert.ok(pictureOf({}, true).puddles && !pictureOf({ quality: 'low' }).puddles);
});

test('wet roads: the car is looked up where it was in the picture before, not where it is now', () => {
  const before = new Matrix4().makeTranslation(100, 0, 40), now = new Matrix4().makeRotationY(0.2).setPosition(112, 1, 43), part = new Vector3(-20, 8, 5), on = m => part.clone().applyMatrix4(m).toArray();
  WET.uSeenBy.value.identity(); // the picture before is not moved here, so that places can be compared
  mirrorCar(before);
  mirrorCar(now);
  new Vector3(...on(now)).applyMatrix4(WET.uSeenCar.value).toArray().forEach((v, i) => assert.ok(Math.abs(v - on(before)[i]) < 1e-9, `${v}`));
});
