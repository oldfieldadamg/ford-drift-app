// The sharp picture from fewer pixels (render/rebuild.js): the small moves inside a pixel, and that a place in the world is found again in the picture before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CustomBlending, OneFactor, PerspectiveCamera, Vector3, ZeroFactor } from 'three';
import { firstDefaults } from '../src/core/device.js';
import { createSmoke } from '../src/render/effects.js';
import { LEAST, nudge, placeInPixel, SHARE } from '../src/render/rebuild.js';

test('the places inside a pixel fill it evenly and stay inside', () => {
  const all = Array.from({ length: 16 }, (_, i) => placeInPixel(i)), sum = k => all.reduce((n, p) => n + p[k], 0) / all.length;
  for (const p of all) for (const v of p) assert.ok(Math.abs(v) <= 0.5, `${v}`);
  assert.ok(Math.abs(sum(0)) < 0.05 && Math.abs(sum(1)) < 0.05, `${sum(0)} ${sum(1)}`); // no drift to one side
  assert.equal(new Set(all.map(String)).size, 16);
  assert.deepEqual(placeInPixel(16), placeInPixel(0));
  assert.ok(LEAST < SHARE && SHARE < 1);
});

test('the picture moves by exactly the part of a pixel that the shader takes back', () => {
  const camera = new PerspectiveCamera(50, 16 / 9, 5, 30000), [w, h] = [640, 360], at = p => { const v = p.clone().project(camera); return [(v.x * 0.5 + 0.5) * w, (v.y * 0.5 + 0.5) * h]; };
  camera.position.set(3, 40, 100); camera.lookAt(0, 0, -50); camera.updateMatrixWorld();
  for (const p of [new Vector3(0, 0, 0), new Vector3(400, 30, -4000)]) {
    camera.updateProjectionMatrix();
    const before = at(p);
    nudge(camera.projectionMatrix, [0.25, -0.4], w, h);
    const after = at(p);
    assert.ok(Math.abs(after[0] - before[0] - 0.25) < 1e-6 && Math.abs(after[1] - before[1] + 0.4) < 1e-6, `${before} ${after}`);
  }
});

test('smoke leaves the alpha of the canvas alone; only renderer.js lets it mark the small picture', () => {
  const { mesh } = createSmoke();
  assert.ok(mesh.userData.airy);
  assert.deepEqual([mesh.material.blending, mesh.material.blendSrcAlpha, mesh.material.blendDstAlpha], [CustomBlending, ZeroFactor, OneFactor]);
});

test('phones start with it, and a player who turned it off keeps it off', () => {
  assert.equal(firstDefaults({}, true).rebuild, true);
  assert.equal(firstDefaults({}, false).rebuild, undefined);
  assert.equal(firstDefaults({ rebuild: false, v37: 1, vtc2: 1 }, true).rebuild, false);
});
