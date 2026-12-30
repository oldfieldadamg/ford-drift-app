// Rubber on the racing line, lamps on poles and shadows of the scenery: what they are worked out from.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, Mesh, Vector4 } from 'three';
import { createSim } from '../src/physics/sim.js';
import { nearest, polesOf } from '../src/world/pole-light.js';
import { createStillShade, STILL } from '../src/world/still-shade.js';
import { loadsOf, rubberOn, stripOf } from '../src/world/worn-road.js';
import { data } from './load.js';

const sim = createSim(data);
const start = key => { sim.start({ car: Object.keys(data.cars)[0], track: key, mode: 'ta', sky: 'clear', tod: 'day' }); return sim.track; };

test('rubber lies on asphalt with a racing line, not on dirt, and less of it on public roads', () => {
  const on = k => rubberOn(k);
  assert.equal(on({ surf: 'dirt', pts: Array(20) }), 0);
  assert.equal(on({ surf: 'asphalt', dragStrip: true, pts: Array(20) }), 0);
  assert.equal(on({ surf: 'asphalt', theme: 'depot', pts: Array(20) }), 1);
  assert.ok(on({ surf: 'asphalt', theme: 'touge', pts: Array(20) }) < 0.5);
});

test('tires work hardest in a corner and on the way into it, not on the straight behind it', () => {
  const pts = Array.from({ length: 200 }, (_, i) => [i * 40, 0]), kap = new Float32Array(200); kap.fill(0.004, 100, 110);
  const load = loadsOf({ pts, kap, open: true });
  assert.equal(load[105], 1);
  assert.ok(load[92] > 0.5 && load[92] < 1, `before: ${load[92]}`);
  assert.equal(load[120], 0);
  assert.equal(load[60], 0, 'far before the corner nobody brakes');
});

for (const key of ['depot', 'suzuka']) test(`the map of the road covers all of ${key}, with the line on the asphalt`, () => {
  const T = start(key), { position, across, index, reach } = stripOf(T), n = T.pts.length;
  assert.equal(position.length, n * 9);
  assert.equal(index.length, (T.open ? n - 1 : n) * 12);
  assert.ok(position.every(Number.isFinite) && across.every(Number.isFinite));
  for (let i = 1; i < across.length; i += 2) assert.ok(Math.abs(across[i]) < T.width / 2 && reach > T.width / 2);
});

test('the nearest lamps shine, a fallen one does not, and none is switched on or off at once', () => {
  const objects = [...Array.from({ length: 9 }, (_, i) => ({ kind: 'light', x: i * 300, y: 150 })), { kind: 'tyre', x: 0, y: 0 }], poles = polesOf(objects, [[0, 0], [1200, 0], [2400, 0]], () => 5);
  assert.equal(poles.length, 9);
  assert.equal(poles[0].z, 85);
  assert.ok(Math.abs(poles[0].y - 135) < 1e-9, 'its head hangs over towards the road');
  const out = () => Array.from({ length: 6 }, () => new Vector4()), a = nearest(poles, 0, 0, i => i === 1, out()) ?? null;
  assert.equal(a, null);
  const lit = out(); nearest(poles, 0, 0, i => i === 1, lit);
  assert.ok(!lit.some(v => v.x === 300 && v.w > 0));
  let before;
  for (let x = 0; x < 2400; x += 10) { // how bright each lamp is changes little by little on the way
    const now = out(); nearest(poles, x, 0, undefined, now);
    const by = new Map(now.map(v => [Math.round(v.x), v.w]));
    if (before) for (const [k, w] of by) assert.ok(Math.abs(w - (before.get(k) ?? 0)) < 0.15, `lamp ${k} at ${x}: ${before.get(k)} to ${w}`);
    before = by;
  }
});

test('materials only read a shadow picture that was drawn: one that never was makes track and car vanish', () => {
  const drawn = []; let target = null;
  const gl = { shadowMap: {}, initRenderTarget() {}, setRenderTarget(t) { target = t; }, getRenderTarget: () => target, clear() { drawn.push(target.depthTexture); }, render() { drawn.push(target.depthTexture); } };
  const shade = createStillShade(gl), T = { still: true, moved: 0, group: new Group(), land: { casting: () => new Mesh() } }, sky = { sun: [0.6, 0.5, 0.2] }, pose = { x: 0, y: 0, z: 0, a: 0 };
  const fine = name => assert.ok(drawn.includes(STILL.uStill.value), name);
  for (const [tod, on] of [['night', true], ['day', false], ['day', true], ['night', true]]) {
    shade.set(T, sky, { sky: 'clear', tod }); fine(`${tod}, before the first picture`);
    shade.update(0.02, on, pose); fine(`${tod}, setting ${on}`);
    assert.equal(STILL.uStillOn.value * STILL.uStillShown.value, tod === 'day' && on ? 1 : 0);
  }
  assert.equal(drawn.length, 2, 'the empty one and one by day');
});
