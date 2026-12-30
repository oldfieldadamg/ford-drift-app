// Smoke of sliding tyres: how much, where it leaves the tyre, how it moves and where it is drawn. docs/smoke.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { SMOKE, puff, smokeAt, smokeOf, smokeSize } from '../src/physics/smoke.js';
import { CAR, WR } from '../src/physics/car-data.js';
import { mulberry } from '../src/physics/util.js';
import { billows, createSmoke } from '../src/render/smoke.js';

const MPS = 1 / (0.22 * 0.44704); // 1 m/s in game units
const world = sky => ({ env: { random: mulberry(5) }, P: {}, save: { wx: { sky } } });
/** One car that slides like this for so many seconds: its puffs. slide: m/s of the rear treads, forwards and to the right. */
function drive(slide, seconds = 1, { sky = 'clear', ...car } = {}) {
  const sim = world(sky), parts = [], own = {}, c = { x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, ...car }, dt = 1 / 120, s = slide.map(v => v * MPS);
  for (let t = 0; t < seconds; t += dt) {
    c.x += c.vx * dt; c.y += c.vy * dt;
    smokeOf(sim, parts, own, c, [undefined, undefined, s, s], dt);
    for (const p of parts) smokeAt(p, p.l + dt);
  }
  return parts;
}
const dense = parts => parts.reduce((all, p) => all + p.a, 0);

test('smoke begins where rubber slides fast enough, and more sliding makes more of it', () => {
  assert.equal(drive([-2, 0]).length, 0);
  const some = [4, 7, 13].map(v => dense(drive([-v, 0])));
  assert.ok(some[0] > 0 && some[0] < some[1] && some[1] < some[2], some.join(', '));
  assert.ok(dense(drive([-9, 0], 1, { sky: 'rain' })) < 0.6 * dense(drive([-9, 0])), 'a wet road cools the rubber');
  assert.ok(drive([-20, 0], 12).length <= SMOKE.most);
});

test('it leaves the tyre behind the patch that touches the road, close to the road', () => {
  const sim = world('clear'), parts = [];
  // the rear wheel spins: its tread runs backwards over the road
  for (let i = 0; i < 200; i++) parts.push(puff(sim.env.random, [0, 0], [-10 * MPS, 0], [15 * MPS, 0], 1, { h: 0, sx: 0, sy: 0 }));
  const mean = key => parts.reduce((all, p) => all + p[key], 0) / parts.length;
  assert.ok(mean('x0') < -0.5 * WR && mean('x0') > -WR, `${mean('x0')}`);
  assert.ok(parts.every(p => p.h0 < WR && p.h0 > 0 && smokeSize(p) < WR), 'lower than the middle of the wheel, and smaller than it');
});

test('it stays where it was made, while the car drives away from it', () => {
  const parts = drive([-10, 0], 2, { vx: 18 * MPS }), old = parts.filter(p => p.l > 1);
  assert.ok(old.length > 10);
  for (const p of old) assert.ok(p.x - p.x0 < 0.25 * 18 * MPS * p.l, `${p.x - p.x0} in ${p.l} s`);
  assert.ok(old.every(p => p.h > p.h0 && smokeSize(p) > 0.3 * p.r), 'it rises and swells');
});

test('a replay finds every puff at the same place, however long its steps are', () => {
  const p = puff(mulberry(3), [5, 7], [-80, 20], [150, 10], 0.8, { h: 2, sx: 0.05, sy: 0 }), at = ({ x, y, h }) => [x, y, h].map(v => +v.toFixed(6)), once = at(smokeAt(p, 1.5, {}));
  for (let k = 1; k <= 90; k++) smokeAt(p, k / 60);
  assert.deepEqual(at(p), once);
});

test('smoke is drawn on the road, not below it, also on a slope', () => {
  const smoke = createSmoke(), parts = drive([-10, 3], 2, { vx: 15 * MPS, gh: 20, gp: Math.atan(0.1), car: { ...CAR } });
  smoke.update(parts);
  const { centre, ground } = smoke.mesh.geometry.attributes, { dark } = smoke.shade.geometry.attributes;
  assert.equal(smoke.mesh.geometry.instanceCount, parts.length);
  for (let i = 0; i < parts.length; i++) {
    const road = ground.getX(i); // the height of the road under the puff: the shader lets nothing through below it
    assert.ok(centre.getY(i) > road, `${i}: ${centre.getY(i)} over ${road}`);
    assert.ok(Math.abs(ground.getY(i) - 0.1) < 1e-6);
    assert.ok(dark.getZ(i) <= centre.getW(i));
  }
  assert.match(smoke.mesh.material.fragmentShader, /to = min\(to, high/);
});

test('far smoke is drawn first, and none around the eye', () => {
  const p = (x, m) => ({ ...puff(mulberry(1), [x, 0], [-80, 0], [0, 0], 1, { h: 0, sx: 0, sy: 0 }), m }), smoke = createSmoke(), { centre, tint } = smoke.mesh.geometry.attributes;
  smoke.update([p(30, 3), p(90, 3), p(0, 3), p(-50, 3), p(60, 3)], [], { eye: [0, 5, 0], target: [80, 0, 0] });
  const x = [0, 1, 2].map(i => centre.getX(i));
  assert.equal(smoke.mesh.geometry.instanceCount, 3);
  assert.ok(x[0] > x[1] && x[1] > x[2], x.join(', '));
  assert.ok(tint.getW(2) < 0.5 * tint.getW(0), 'thinner between the camera and the car');
});

test('the billows repeat without a seam', () => {
  const size = 256, b = billows(), at = (x, y) => b[((y & 255) * size + (x & 255)) * 4];
  let inside = 0, seam = 0;
  for (let k = 0; k < size; k++) { inside = Math.max(inside, Math.abs(at(100, k) - at(101, k))); seam = Math.max(seam, Math.abs(at(255, k) - at(256, k)), Math.abs(at(k, 255) - at(k, 256))); }
  assert.ok(seam < 60 && inside > 0, `${seam}, ${inside}`);
});
