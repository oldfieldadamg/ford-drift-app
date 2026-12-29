// The off-road park: both trucks get round both trails, the ground under the wheels is what it looks like, and RECOVER and the trail messages work.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4 } from 'three';
import { standing } from '../src/render/contact.js';
import { createOthers } from '../src/render/others.js';
import { CRAWLERS } from '../src/physics/crawler.js';
import { LEDGES, MUD, SIGNS, TUB } from '../src/physics/park.js';
import { createSim } from '../src/physics/sim.js';
import { LONG, STRIPS } from '../src/physics/surface-lab.js';
import { parkGrass, parkLook } from '../src/world/build/park.js';
import { MeshB } from '../src/world/build/mesh.js';
import { miles, waymarks } from '../src/world/build/waymarks.js';
import { trailMark } from '../src/world/trail-marks.js';
import { buildWorld } from '../src/world/build/scene.js';
import cascades from '../data/trees-cascades.json' with { type: 'json' };
import rockies from '../data/trees-rockies.json' with { type: 'json' };
import trees from '../data/trees.json' with { type: 'json' };
import { SQUEEZE } from '../src/physics/east.js';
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
  assert.equal(ground('fins', 230).grip, 0.95);
  assert.ok(ground('fins', 70).deep > 0.03);
  assert.equal(ground('meadow', (MUD[0] + MUD[1]) / 2).soil, 'bog');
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

test('Surface Lab: every strip has the grip on its board, says so, and soft ground is slower than firm', () => {
  const time = {};
  for (const { id, name, x, z, grip } of STRIPS.filter(s => !s.sign)) {
    const run = begin('ford_bronco_4dr_2022', 'meadow', 400), { sim, c, park } = run;
    Object.assign(c, { x: (x + 4) * M, y: z * M, a: 0, z: null });
    assert.equal(park.ground((x + LONG / 2) * M, z * M).grip, grip, name);
    let t = 0; for (; c.x < (x + LONG - 8) * M && t < 20; t += DT) sim.step(DT, { steer: 0, throttle: 1, brake: 0, hand: false });
    time[id] = t;
    assert.ok(Math.abs(c.y / M - z) < (id === 'mud' ? 6 : 3), // hands off the wheel at full gas; in mud one side packs up and pulls less
       `${name}: ${(c.y / M - z).toFixed(1)} m off line`);
    assert.ok(run.said.some(s => s.toUpperCase().includes(name.toUpperCase())), `${name}: ${run.said.join(' | ')}`);
  }
  for (const [quick, slow] of [['rock', 'dirt'], ['rock', 'wetRock'], ['dirt', 'gravel'], ['firm', 'sugar'], ['gravel', 'sugar'], ['dirt', 'mud'], ['dirt', 'water']]) assert.ok(time[quick] < time[slow], `${quick} ${time[quick].toFixed(2)} s, ${slow} ${time[slow].toFixed(2)} s`);
  assert.ok(time.sugar > time.dirt * 1.25, `sugar sand ${time.sugar.toFixed(1)} s, dirt ${time.dirt.toFixed(1)} s`);
});

test('Surface Lab: a foot of water stands in its basin, one can drive in and out, and RECOVER stays there', () => {
  const { sim, c, park } = begin('f150_raptor_r', 'meadow', 400), strip = STRIPS.find(s => s.id === 'water');
  assert.ok(Math.abs(park.depth(strip.x + LONG / 2, strip.z) - 0.305) < 0.03, `${park.depth(strip.x + LONG / 2, strip.z).toFixed(2)} m`);
  assert.equal(park.depth(strip.x - 6, strip.z), 0);
  Object.assign(c, { x: (strip.x + 20) * M, y: 700 * M, z: null });
  Object.assign(c, { y: strip.z * M, resetT: -1e9 });
  sim.reset();
  assert.ok(Math.abs(c.x / M - 917) < 1 && Math.abs(c.y / M - strip.z) < 14, `${(c.x / M).toFixed(0)}, ${(c.y / M).toFixed(0)}`);
});

test('Surface Lab: every basin is as deep as its board says; trucks wade up to 33 inches, float in the pool and paddle out of it', () => {
  for (const car of ['ford_bronco_4dr_2022', 'f150_raptor_r']) for (const { name, x, z, long, wet, ramp } of STRIPS.filter(s => s.wet && s.sign)) {
    const { sim, c, park } = begin(car, 'meadow', 400), inches = wet / 0.0254;
    assert.ok(name.includes(`${Math.round(inches)} Inches`) && Math.abs(park.depth(x + long / 2, z) - wet) < 0.02, `${name}: ${park.depth(x + long / 2, z).toFixed(2)} m`);
    Object.assign(c, { x: (x - 6) * M, y: z * M, a: 0, z: null });
    let t = 0, least = Infinity, afloat = 0;
    for (; c.x < (x + long + 4) * M && t < 60; t += DT) {
      sim.step(DT, { steer: 0, throttle: 1, brake: 0, hand: false });
      if (c.x > (x + ramp + 2) * M && c.x < (x + long - ramp - 2) * M) least = Math.min(least, c.crawl.hubs.reduce((sum, h) => sum + h.load, 0));
      if (c.water?.floats > 0) afloat += DT;
    }
    assert.ok(t < 60, `${car} does not get through ${name}`);
    assert.equal(afloat > 1, inches > 40, `${car} in ${name} floats ${afloat.toFixed(1)} s`);
    if (inches > 60) assert.equal(least, 0, `${car} in ${name} still stands`);
  }
});

test('trail markers: every trail that is long enough has them, they stand beside it, and the ground knows its trails', () => {
  const { sim, park } = begin('ford_bronco_4dr_2022', 'meadow', 3), marks = waymarks({ T: sim.track, main: new MeshB(), flat: new MeshB() }, SIGNS, () => true), M = 10.17;
  for (const t of park.trails) assert.equal(marks.some(m => m.text[0] === t.name.toUpperCase()), t.length - 60 > 402.3, t.name);
  for (const { corners, text } of marks) { const p = park.near((corners[0][0] + corners[1][0]) / 2 / M, (corners[0][2] + corners[1][2]) / 2 / M); assert.ok(p.d > p.trail.half + 0.4, `${text}: ${p.d - p.trail.half} m beside ${p.trail.name}`); }
  assert.deepEqual([1, 2, 4, 5, 7].map(miles), ['1/4', '1/2', '1', '1 1/4', '1 3/4']);
  const at = (id, s, y) => { const [x, z] = park.placeAt(id, s, y); return parkLook(park, x, z, park.height(x, z), 1).trail; };
  for (const [id, s] of [['wagon', 284], ['wagon', 890], ['meadow', 400], ['timber', 200], ['snowline', 380]]) { assert.ok(Math.abs(at(id, s, 0).mark - 64) < 2); assert.ok(at(id, s, 1).mark > 73 && at(id, s, -1).mark < 55, id); assert.equal(at(id, s, 20), undefined); }
  const edge = half => trailMark(half, half); assert.equal(edge(2.4), edge(4.6)); // the edge has one number, however wide the trail is
});
test('trees and trucks stand on the ground, off the trails and off the Surface Lab', () => {
  const { sim, park } = begin('ford_bronco_4dr_2022', 'meadow', 3), world = buildWorld({ key: 'park', track: sim.track, pad: sim.pad }), kinds = new Set([...trees.kinds, ...cascades.kinds, ...rockies.kinds].map(k => k.id));
  for (const set of [undefined, 'cascades', 'rockies']) { const n = world.trees.filter(t => t.set === set).length; assert.ok(n > 4000 && n < 24000, `${n} trees and bushes`); } // each set is drawn by itself
  for (const t of world.trees) {
    assert.ok(kinds.has(t.kind), t.kind);
    const p = park.near(t.x / M, t.z / M), h = sim.track.elev.f(t.x, t.z);
    assert.ok(h - t.y >= 0 && h - t.y < (t.bush ? Math.max(2, 0.08 * t.tall) : 2), `${t.kind} ${(h - t.y).toFixed(1)} in the ground`);
    assert.ok(!p.trail || p.d > p.trail.half + (t.bush ? 0.6 : 2.5) || SQUEEZE.some(q => q.trail === p.trail.id && Math.abs(q.s - p.s) < 1.5), `${t.kind} ${p.d.toFixed(1)} m from the middle of a trail`);
    assert.ok(!park.strip(t.x, t.z), 'nothing grows on a strip');
  }
  for (const t of world.parked) assert.ok(!park.strip(t.x, t.y) && park.edge(t.x, t.y) > 30, `${t.id} is in the way`);
  const file = (id, ext) => fs.readFileSync(new URL(`../data/models-small/${id}.${ext}`, import.meta.url)), small = Object.fromEntries([...new Set(world.parked.map(t => t.id))].map(id => { const b = gunzipSync(file(id, 'bin')); return [id, { meta: JSON.parse(file(id, 'json')), buffer: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }]; }));
  const others = createOthers(), place = new Matrix4(); others.build(small, world.parked.length);
  for (const [i, t] of world.parked.entries()) { // up to 6.7 their height was no number, so they were solid and could not be seen
    others.update(world.parked.map(p => ({ id: p.id, colour: p.colour, cgHeight: 5, pose: standing(p) })), t, 0.5, 2);
    const cars = others.group.children[0]; assert.ok(cars.getVisibleAt(i * 5), t.id);
    for (let k = 0; k < 5; k++) { cars.getMatrixAt(i * 5 + k, place); assert.ok(place.elements.every(Number.isFinite), `${t.id}, part ${k}: ${place.elements}`); }
    for (const [l, r] of [[16, 9], [16, -9], [-16, 9], [-16, -9]]) { const h = sim.track.elev.f(t.x + l * Math.cos(t.a) - r * Math.sin(t.a), t.y + l * Math.sin(t.a) + r * Math.cos(t.a)) - t.z; assert.ok(Math.abs(h) < 0.1 * M, `${t.id} parks on a slope: ${(h / M).toFixed(2)} m under a wheel`); }
  }
  const grows = parkGrass(park), strip = STRIPS[0];
  for (let k = 0; k < 40; k++) assert.equal(grows((strip.x + k) * M, strip.z * M, k / 40), undefined);
});
