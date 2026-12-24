// Stones that bounce, chips and sparks where a truck's steel hits rock, and dust in the wind: where they come up, and where they must not.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CRAWLERS, createCrawler } from '../src/physics/crawler.js';
import { ROCKY, scrape } from '../src/physics/scrape.js';
import { createSim } from '../src/physics/sim.js';
import { SOILS, groundAt } from '../src/physics/soil.js';
import { terrainAt } from '../src/physics/terrain.js';
import { createBlowingDust } from '../src/render/blowing-dust.js';
import { createEarth } from '../src/render/earth.js';
import { createSmoke } from '../src/render/effects.js';
import { data } from './load.js';

const DT = 1 / 120, M = 1 / (0.22 * 0.44704), RAPTOR = 'f150_raptor_r';
function start(track, more = {}) {
  const clods = [], sim = createSim({ ...data, random: () => 0.5, ...more, onEvent: (type, d) => { if (type === 'error') throw d.error; if (type === 'clod') clods.push(d); } });
  sim.start({ car: RAPTOR, track, mode: 'ta' });
  sim.state.cd = 0;
  return { sim, c: sim.state, clods };
}
/** Steel slides over the ground where the truck stands, for a second. */
function rubbing(r, ms, { power = 3000, knock = 0 } = {}) {
  const { c, clods } = r, sim = { G: c, env: { emit: (type, d) => clods.push(d) } }, T = r.sim.track, s = { knock, rub: {} };
  clods.length = 0;
  for (let k = 0; k < 120; k++) {
    Object.assign(s.rub, { power, x: c.x / M, y: -c.y / M, z: terrainAt(T, c.x, c.y, c.gi).h / M, vx: ms, vy: 0, vz: 0 });
    scrape(sim, c, T, s, DT);
    s.knock = 0;
  }
  return { sparks: clods.filter(d => d.hot).length, chips: clods.filter(d => !d.hot).length };
}

test('steel on bare rock throws chips, and sparks only when it slides faster than 1 m/s', () => {
  const r = start('rocktrail'), slow = rubbing(r, 0.6), fast = rubbing(r, 3);
  assert.ok(slow.chips > 2 && !slow.sparks, JSON.stringify(slow));
  assert.ok(fast.chips > 2 && fast.sparks > 20 && fast.sparks < 80, JSON.stringify(fast));
  for (const d of r.clods) assert.ok(d.bounce === ROCKY && d.land > 0 && d.land <= 2 && [d.x, d.y, d.h, d.vx, d.vy, d.vh, ...d.slope].every(Number.isFinite), JSON.stringify(d));
  assert.ok(rubbing(r, 0.6, { knock: 2 }).chips > slow.chips + 4, 'a hard knock breaks more off');
});

test('steel on earth, or on nothing, throws neither', () => {
  const r = start('offroad');
  assert.ok(groundAt(r.sim, r.sim.track, r.c.x, r.c.y, terrainAt(r.sim.track, r.c.x, r.c.y, r.c.gi)).deep > 0);
  assert.deepEqual(rubbing(r, 3), { sparks: 0, chips: 0 });
  assert.deepEqual(rubbing(start('rocktrail'), 3, { power: 0, knock: 3 }), { sparks: 0, chips: 0 });
});

test('the crawling model knows when its steel grates: hung up on a ridge, not on its wheels', () => {
  const grates = ground => {
    const s = createCrawler(CRAWLERS[RAPTOR], M, ground);
    s.grip = 0.68;
    s.place(0, 0, 0);
    s.vx = 3;
    for (let i = 0; i < 960; i++) s.step(1 / 960, 0.5, 0, 0);
    return s.rub.power;
  };
  assert.equal(grates(() => 0), 0);
  assert.ok(grates(x => (Math.abs(x) < 0.3 ? 0.8 : 0)) > 100);
});

test('some of what a spinning wheel throws is stones, and they bounce; mud has none', () => {
  const { sim, c, clods } = start('offroad');
  Object.assign(sim.track, { feat: [], elev: { f: () => 1e4 }, width: 10, ww: 1e6, wh: 1e6 });
  Object.assign(c, { x: 5e5, y: 5e5, a: 0, z: null, wheels: null, soil: null, colliders: [], cones: [] });
  for (let k = 0; k < 4 / DT; k++) { sim.step(DT, { throttle: 1 }); c.vx = c.vy = c.av = 0; c.x = c.y = 5e5; }
  const stones = clods.filter(d => d.bounce > 0).length;
  assert.ok(stones > clods.length * 0.04 && stones < clods.length * 0.4, `${stones} of ${clods.length}`);
  assert.ok(clods.every(d => !d.hot));
  assert.equal(SOILS.mud.stony, 0);
});

test('dust blows over dry dirt, not over rock, and not when it is told to stop', () => {
  const puffs = track => {
    const { sim } = start(track), dust = createBlowingDust();
    let most = 0;
    for (let k = 0; k < 20 * 30; k++) {
      const now = dust.update(sim, 1 / 30, true);
      most = Math.max(most, now.length);
      for (const p of now) assert.ok(p.a > 0 && p.a <= 2 && [p.x, p.y, p.h, p.r].every(Number.isFinite));
    }
    assert.equal(dust.update(sim, 1 / 30, false).length, 0);
    return most;
  };
  const dirt = puffs('offroad');
  assert.ok(dirt > 5 && dirt <= 36, `${dirt} puffs`);
  assert.equal(puffs('rocktrail'), 0);
});

test('the picture: stones and sparks keep what they are, and smoke is not drawn out by wind that has gone', () => {
  const earth = createEarth(undefined), lumps = earth.meshes[1], clod = { x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 1, t: 0, land: 1, size: 1, turn: 0, tint: [0, 0, 0] };
  earth.clod(clod);
  earth.clod({ ...clod, bounce: 0.25, slope: [0.5, -0.5], hot: 0.75 });
  const { more } = lumps.geometry.attributes, row = k => [more.getX(k), more.getY(k), more.getZ(k), more.getW(k)];
  assert.deepEqual([row(0), row(1)], [[0, 0, 0, 0], [0.25, 0.5, -0.5, 0.75]]);
  const smoke = createSmoke(), puff = { x: 0, y: 0, h: 0, r: 1, l: 0, m: 1, c: [1, 1, 1] }, { wind } = smoke.mesh.geometry.attributes, blown = () => [0, 1, 2].map(k => wind.getX(k));
  smoke.update([puff], [{ ...puff, long: [2, 0] }, { ...puff, long: [2, 0] }]);
  assert.deepEqual([blown(), smoke.mesh.geometry.instanceCount], [[2, 2, 0], 3]);
  smoke.update([puff]);
  smoke.update([puff, puff, puff], []);
  assert.deepEqual(blown(), [0, 0, 0]);
  smoke.update(Array(700).fill(puff), [{ ...puff, long: [2, 0] }]);
  assert.equal(smoke.mesh.geometry.instanceCount, 640);
});
