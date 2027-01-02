// What the graphics card gets of the ground's shape: always the window around the car as physics/earth-map.js has it, wherever the car goes.
import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3, Vector4 } from 'three';
import { CELL, SIDE, createEarthMap } from '../src/physics/earth-map.js';
import { createHollows } from '../src/render/hollows.js';

/** Hollows with a graphics card that only takes notes. */
function drawn() {
  const card = new Float32Array(SIDE * SIDE), value = v => ({ value: v }); // what it has: not 0 where the ground was changed
  const surfaces = { hollow: { uSoft: value(null), uTopShape: value(null), uTopLook: value(null), uSoftAt: value(new Vector3()), uTopAt: value(new Vector3()), uTopPlane: value(new Vector3()), uEarths: value([0, 1, 2, 3].map(() => new Vector4())) } };
  const all = t => { for (let k = 0; k < card.length; k++) card[k] = t.image.data[k * 4]; };
  const gl = {
    extensions: { has: () => true }, shadowMap: {}, setRenderTarget() {}, setClearColor() {}, clear() {}, render() {}, initTexture: all,
    copyTextureToTexture(from, to, box, at) { const { data, width, height } = from.image; assert.equal(data.length, width * height * 4, 'only the piece itself is handed over'); for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) card[(at.y + j) * SIDE + at.x + i] = data[(j * width + i) * 4]; },
  };
  const hollows = createHollows(surfaces, [[1, 1, 1, 1]], n => n - 1), camera = new PerspectiveCamera(60, 2, 1, 5000);
  hollows.ground({ soft: true, above: () => undefined });
  return { card, hollows, draw(map, x, y, height) {
    camera.position.set(x, height(x, y) + 40, y + 60);
    camera.lookAt(x, height(x, y), y);
    camera.updateMatrixWorld();
    hollows.follow(map, { x, y }, height);
    hollows.prepare(gl, camera);
  } };
}
const dig = (map, x, y) => map.stamp(x, y, 1, 0, 1.6, new Float64Array(9).fill(1), 0.7, 0, 1, 0, 0, () => 0.5);

test('ruts stay where they are: none turn up again a window further on, whichever way the car goes', () => {
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [-1, -1], [1, 1]]) {
    const map = createEarthMap(), d = drawn(), flat = () => 0;
    for (let k = 0; k <= 160; k++) { // 8 units a picture; ruts on the first stretch only
      const x = 5000 + dx * k * 8, y = 5000 + dy * k * 8;
      map.follow(x, y);
      if (k < 40) dig(map, x, y);
      d.draw(map, x, y, flat);
      if (k % 20 === 0) for (let c = 0; c < SIDE * SIDE; c++) if ((d.card[c] !== 0) !== (map.h[c] !== 0)) assert.fail(`going ${dx}, ${dy}: after ${k} pictures the card and the ground differ`);
    }
    assert.equal(d.hollows.count, 0, 'no net where nobody was');
  }
});

test('a rut on a hill is drawn at its own height, also where another one was before', () => {
  const map = createEarthMap(), d = drawn(), hill = x => (5000 - x) * 0.7, at = x => { map.follow(x, 5000); dig(map, x, 5000); d.draw(map, x, 5000, hill); };
  for (let k = 0; k < 160; k++) { at(5000 - k * 8); assert.ok(d.hollows.count > 0, `nothing to see after ${k} pictures`); }
});

test('ruts dug before, or while the setting was off, are there when it is switched on', () => {
  const map = createEarthMap(), d = drawn(), flat = () => 0, same = when => { for (let c = 0; c < SIDE * SIDE; c++) if ((d.card[c] !== 0) !== (map.h[c] !== 0)) assert.fail(`${when}: the card and the ground differ`); };
  const show = soft => { d.hollows.ground({ soft, above: () => undefined }); d.draw(map, 5000, 5000, flat); };
  map.follow(5000, 5000);
  dig(map, 5000, 5000);
  show(true);
  show(false);
  dig(map, 5000, 5100);
  d.draw(map, 5000, 5000, flat);
  show(true);
  assert.ok(d.hollows.count > 0, 'drawn at once, without a new rut');
  same('switched on again');
  dig(map, 5100, 5000);
  d.draw(map, 5000, 5000, flat);
  same('after one more rut');
});

test('walls that slide after the wheel has gone are in the picture too', () => {
  const map = createEarthMap(), d = drawn(), flat = () => 0;
  map.follow(5000, 5000);
  dig(map, 5000, 5000);
  d.draw(map, 5000, 5000, flat);
  for (let i = 0; i < 60; i++) map.slide(5000, 5000, 12, 0.6, 1);
  d.draw(map, 5000, 5000, flat);
  for (let c = 0; c < SIDE * SIDE; c++) if ((d.card[c] !== 0) !== (map.h[c] !== 0)) assert.fail('the card and the ground differ');
  map.slide(5100, 5100, 12, 0.6, 1);
  assert.equal(map.changes().length, 0, 'nothing slid, nothing to send');
});
