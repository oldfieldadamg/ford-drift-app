// The quick ways to find the road and to store the scenery give the same answers as the plain ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data } from './load.js';
import { createSim } from '../src/physics/sim.js';
import { trackQuery } from '../src/physics/track.js';
import { terrainAt } from '../src/physics/terrain.js';
import { mulberry } from '../src/physics/util.js';
import { buildWorld } from '../src/world/build/scene.js';
import { triangles } from '../src/world/build/touge.js';
import { joinPoints } from '../src/world/join.js';
import { createLand } from '../src/world/land.js';

const sim = createSim({ ...data, anyCar: true }), start = key => { sim.start({ car: ['proving', 'park'].includes(key) ? 'f150_raptor_r' : 'mustang', track: key, mode: 'ta' }); return sim.track; };

test('the nearest road is found on every track, near and far', () => {
  const rnd = mulberry(3);
  for (const key of Object.keys(data.colliders)) {
    if (key === 'drag') continue;
    const T = start(key);
    if (T.pad || T.area || T.survey) continue; // these also have asphalt that is no road
    for (let k = 0; k < 300; k++) {
      const p = T.pts[Math.floor(rnd() * T.pts.length)], by = k % 3 ? 900 : 30000, x = p[0] + (rnd() - 0.5) * by, y = p[1] + (rnd() - 0.5) * by, d = q => Math.sqrt((q[0] - x) ** 2 + (q[1] - y) ** 2);
      const main = T.pts.map(d), md = Math.min(...main), all = Math.min(md, ...(T.br || []).flatMap(b => b.pts.map(d)));
      const got = trackQuery({ SKID: sim.pad }, T, x, y);
      assert.ok(Math.abs(got.md - md) < 1e-9 && Math.abs(got.d - all) < 1e-9 && got.mi === main.indexOf(md), `${key} at ${x}, ${y}: ${JSON.stringify(got)}, not ${md}, ${all}`);
    }
  }
});

test('a polygon is filled whole, whichever way round it was drawn', () => {
  const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2, hook = [[0, 0], [10, 0], [10, 8], [6, 8], [6, 3], [4, 3], [4, 8], [0, 8]];
  for (const p of [hook, hook.toReversed()]) assert.equal(triangles(p).reduce((s, t) => s + area(t.map(i => p[i])), 0), area(p));
});

test('storing equal points once changes no triangle', () => {
  const { chunks } = buildWorld({ key: 'fair', track: start('fair'), pad: sim.pad }), land = joinPoints(chunks);
  let points = 0;
  for (const { name, start: from, count } of land.blocks) {
    const c = chunks[name];
    assert.equal(count, c.position.length / 3);
    points += count;
    for (let i = 0; i < count; i++) {
      const j = land.index[from + i];
      for (let k = 0; k < 3; k++) if (land.position[j * 3 + k] !== c.position[i * 3 + k]) assert.fail(`${name}: point ${i} has moved`);
      for (let k = 0; k < 4; k++) if (land.normal[j * 4 + k] !== c.normal[i * 4 + k] || land.tint[j * 4 + k] !== c.tint[i * 4 + k]) assert.fail(`${name}: point ${i} looks different`);
    }
  }
  assert.ok(land.position.length / 3 < points * 0.75, `${land.position.length / 3} of ${points} points are left`);
});

test('every forest block is drawn once: in full near the car, simple further away', () => {
  const T = start('haruna'), land = createLand(buildWorld({ key: 'haruna', track: T, pad: sim.pad }).chunks, {}, true), { blocks } = land;
  for (const i of [10, 2000]) {
    const [x, y] = T.pts[i];
    land.update({ x, y, z: 0 });
    const shown = start => blocks.filter(b => b.name.startsWith(start) && b.shown).map(b => b.name.slice(start.length));
    const full = shown('trees '), simple = shown('far trees ');
    assert.ok(full.length && simple.length);
    assert.deepEqual(full.filter(n => simple.includes(n)), []);
    const far = blocks.find(b => b.name === `trees ${Math.floor(x / 2000)},${Math.floor(y / 2000)}`);
    assert.ok(!far || far.shown, 'the forest beside the car is drawn in full');
  }
});

test('the height of the drawn ground is found on roads, ramps and grass', () => {
  const T = start('offroad'), land = createLand(buildWorld({ key: 'offroad', track: T, pad: sim.pad }).chunks, {}, false), ramps = [], road = [];
  for (let i = 5; i < T.pts.length - 5; i += 7) {
    const [x, y] = T.pts[i], { h, ty } = terrainAt(T, x, y, i), over = land.under(x, y, h + 0.3) - h;
    if (!ty) road.push(over); else if (ty === 'table' || ty === 'whoops') ramps.push(over);
  }
  assert.ok(road.length > 50 && road.every(v => v > -0.1 && v < 1.1), `road ${Math.min(...road)} to ${Math.max(...road)}`);
  assert.ok(ramps.length > 5 && ramps.every(v => v > 0.4 && v < 1.1), `ramps ${Math.min(...ramps)} to ${Math.max(...ramps)}`);
  assert.equal(land.under(1e6, 1e6, 0), undefined);
});
