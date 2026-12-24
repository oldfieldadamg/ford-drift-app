// The off-road park: both trucks get round both trails, the ground under the wheels is what it looks like, and RECOVER and the trail messages work.
import assert from 'node:assert/strict';
import test from 'node:test';
import { CRAWLERS } from '../src/physics/crawler.js';
import { LEDGES, MUD, TUB } from '../src/physics/park.js';
import { createSim } from '../src/physics/sim.js';
import { trackQuery } from '../src/physics/track.js';
import { data } from './load.js';

const M = 10.17, DT = 1 / 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));

/** A truck on a trail at s, y metres. */
function begin(car, id, s, y = 0, { range = 'high', lockers = 0 } = {}) {
  const said = [], sim = createSim({ ...data, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; if (d?.text) said.push(d.text); } });
  sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state, { park } = sim.track, [x, z, a] = park.placeAt(id, s, y);
  Object.assign(c, { cd: 0, x, y: z, a, z: null, vx: 0, vy: 0, wheels: null });
  Object.assign(c.low, { range, lockers });
  return { sim, c, park, said, trail: park.trails.find(t => t.id === id) };
}
/** Follows a trail from one place to another, as a driver who looks a few metres ahead and goes around the Big Step. Returns how far it got, the seconds and the steepest lean. */
function follow(run, from, to, mph) {
  const { sim, c, park, trail } = run;
  let s = from, best = from, since = 0, time = 0, lean = 0;
  while (s < to && time < 900 && since < 12) {
    const p = park.near(c.x / M, c.y / M); if (p.trail === trail) s = p.s;
    const v = c.crawl ? c.crawl.speed() * 2.237 : 0, [x, y] = park.placeAt(trail.id, Math.min(s + 3.5 + Math.abs(v) * 0.35, trail.length - 1), trail.id === 'fins' && Math.abs(s - 733) < 14 ? -2 : 0), off = turnTo(Math.atan2(y - c.y, x - c.x) - c.a), slow = mph - v;
    sim.step(DT, { steer: clamp(off * 2.2, -1, 1), throttle: slow > -0.3 ? clamp(slow * 0.35 + 0.3, 0, 1) : 0, brake: slow < -1 ? clamp(-slow * 0.25, 0, 1) : 0, hand: false });
    time += DT; since += DT; lean = Math.max(lean, Math.abs(c.gr));
    if (s > best + 0.5) { best = s; since = 0; }
  }
  return { s: best, time, lean: lean * 57.3 };
}

for (const car of Object.keys(CRAWLERS)) {
  test(`${car} climbs over Red Fins in low range with the back locked, and is told how long it took`, () => {
    const run = begin(car, 'fins', 3, 0, { range: 'low', lockers: 1 }), { length } = run.trail, end = follow(run, 3, length - 4, 6);
    assert.ok(end.s >= length - 5, `it gets to ${end.s.toFixed(0)} of ${length.toFixed(0)} m`);
    assert.ok(end.lean < 32, `leans ${end.lean.toFixed(0)} degrees`);
    assert.ok(run.said.includes('RED FINS') && run.said.includes('RED FINS DONE'), run.said.join(' | '));
  });
  test(`${car} drives the Meadow Loop in high range, through the mud and the ford`, () => {
    const run = begin(car, 'meadow', 2440), { length } = run.trail, end = follow(run, 2440, length - 10, 22);
    assert.ok(end.s > length - 12, `it gets to ${end.s.toFixed(0)} of ${length.toFixed(0)} m`);
    assert.ok(run.said.some(t => t.startsWith('Through ')), run.said.join(' | '));
  });
}

test('with open differentials the first fin is too much', () => {
  const run = begin('ford_bronco_4dr_2022', 'fins', 140, 0, { range: 'low' }), end = follow(run, 140, 200, 5);
  assert.ok(end.s < 195, `it gets to ${end.s.toFixed(0)} m`);
});

test('ledges are as high as their signs say, and the ground is what it looks like', () => {
  const { sim, park } = begin('ford_bronco_4dr_2022', 'fins', 3), high = (id, s, y = 0) => { const [x, z] = park.placeAt(id, s, y); return sim.track.elev.f(x, z) / M; }, ground = (id, s, y = 0) => park.ground(...park.placeAt(id, s, y).slice(0, 2));
  for (const { at, high: h, down } of LEDGES) {
    const p = park.near(...park.placeAt('fins', at, 1).slice(0, 2).map(v => v / M)), above = s => park.lies({ ...p, s, y: 1 }).h, step = above(at + 0.6) - above(at - 0.6);
    assert.ok(Math.abs(Math.abs(step) - h) < 0.12 && step * (down ? -1 : 1) > 0, `${step.toFixed(2)} m at ${at}, not ${h}`);
  }
  assert.ok(high('fins', TUB.s) - high('fins', TUB.s, TUB.y) > 1, 'the bathtub is a hole');
  assert.equal(ground('fins', 230).deep, 0);
  assert.equal(ground('fins', 230).grip, 0.85);
  assert.ok(ground('fins', 70).deep > 0.03);
  assert.equal(ground('meadow', (MUD[0] + MUD[1]) / 2).soil, 'mud');
  const deepest = Math.max(...Array.from({ length: 60 }, (_, k) => park.depth(...park.placeAt('meadow', 3080 + k).slice(0, 2).map(v => v / M))));
  assert.ok(Math.abs(deepest - 0.36) < 0.06, `${deepest.toFixed(2)} m of water in the ford`);
});

test('RECOVER puts a truck back on the nearest trail, and no other car may come', () => {
  const { sim, c, park } = begin('f150_raptor_r', 'fins', 400, 14);
  c.resetT = -1e9;
  sim.reset();
  for (let k = 0; k < 60; k++) sim.step(DT, { steer: 0, throttle: 0, brake: 0, hand: false });
  const p = park.near(c.x / M, c.y / M);
  assert.ok(p.trail.id === 'fins' && p.d < 1.5 && Math.abs(p.s - 400) < 12, JSON.stringify([p.s, p.d]));
  assert.ok(trackQuery(sim, sim.track, c.x, c.y).d < sim.track.width / 2);
  assert.throws(() => sim.start({ car: 'mustang', track: 'park', mode: 'ta' }), /not allowed/);
});
