// The Rocky Mountains behind the off-road park: Black Bear Pass and its neighbours. Do both trucks get along the trails, is the ground as high as the real one, and does everything stand where it should?
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { ROCKIES, ROCKIES_FROM, ROCKY_SIGNS, SEA, STAIRS } from '../src/physics/rockies.js';
import { buildWorld } from '../src/world/build/scene.js';
import { besideCreek } from '../src/world/build/rockies.js';
import { drive } from './rockies-driver.js';
import { data } from './load.js';

const M = 10.17, BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', sim = createSim({ ...data, random: () => 0.5, onEvent() {} });
sim.start({ car: BRONCO, track: 'park', mode: 'ta' });
const { park } = sim.track, high = (id, s, y = 0) => park.height(...park.placeAt(id, s, y).slice(0, 2)) / M, trail = id => park.trails.find(t => t.id === id);
const world = buildWorld({ key: 'park', track: sim.track, pad: sim.pad });

for (const [car, id, from, to, mph, range] of [[BRONCO, 'steps', 500, 1080, 5], [RAPTOR, 'steps', 540, 900, 4], [BRONCO, 'falls', 440, 1000, 5], [RAPTOR, 'falls', 780, 1010, 5], [BRONCO, 'veil', 1600, 2300, 14, 'high'], [RAPTOR, 'canyon', 60, 500, 14, 'high']])
  test(`${car === BRONCO ? 'the Bronco' : 'the Raptor R'} gets along ${trail(id).name}, ${from} to ${to} m`, () => {
    const r = drive(car, id, from, to, mph, { range: range || 'low', lockers: range ? 0 : 2 });
    assert.ok(!r.over, `tips over at ${r.s} m`);
    assert.ok(r.s >= to - 1, `stops at ${r.s} m of ${to}`);
    assert.ok(r.wide < trail(id).half + 1.2, `${r.wide.toFixed(1)} m off its line`); // the drop is close
  });

test('The Steps are as high and as steep as the real ones', () => {
  const from = high('steps', 420), to = high('steps', trail('steps').length - 5);
  assert.ok(Math.abs((high('steps', 10) + SEA) / 0.3048 - 11400) < 150, `starts at ${((high('steps', 10) + SEA) / 0.3048).toFixed(0)} ft`);
  assert.ok(from - to > 200, `${(from - to).toFixed(0)} m down`);
  let most = 0; for (let s = 430; s < trail('steps').length - 31; s++) most = Math.max(most, (high('steps', s) - high('steps', s + 30.5)) / 30.5);
  assert.ok(most > 0.26 && most < 0.42, `${(most * 100).toFixed(0)}% over 100 feet`); // 34% in the laser heights of the real road
});

test('each ledge is as high as it should be, and signs name real places', () => {
  for (const [id, list] of Object.entries(STAIRS)) for (const { s, high: step, down } of list) {
    const fall = (high(id, s + 0.5) - high(id, s - 0.5)) * (down ? -1 : 1), slope = (high(id, s + 14) - high(id, s - 14)) / 28 * (down ? -1 : 1);
    assert.ok(fall > step * 0.6 && fall < step + Math.max(0.35, slope * 1.5), `${id} ${s}: ${fall.toFixed(2)} m for ${step}`);
  }
  for (const { trail: id, s, text } of ROCKY_SIGNS) { assert.ok(trail(id) && s < trail(id).length, text[0]); assert.ok(text.every(t => t.length <= 38), text.join(' ')); }
});

test('water runs downhill and falls where the real falls are', () => {
  assert.equal(world.streams.length, park.creeks.length);
  let falls = 0;
  for (const line of world.streams) {
    for (let i = 1; i < line.length; i++) assert.ok(line[i][1] <= line[i - 1][1] + 0.01, `uphill at ${line[i].slice(0, 3)}`);
    let top; for (const p of line) { if (p[4] === 1) top ??= p[1]; else if (top !== undefined) { if (top - p[1] > 30) falls++; top = undefined; } }
  }
  assert.ok(falls >= 2, `${falls} falls of more than 30 m`); // Bridal Veil Falls and Ingram Falls
});

test('trees, boulders and buildings stay off the trails and out of the creeks', () => {
  const mine = new Set(ROCKIES.map(t => t.id));
  for (const t of world.trees) if (t.set === 'rockies') assert.ok(t.bush || besideCreek(park, t.x / M, t.z / M) > 3, `${t.kind} in a creek`);
  for (const [x, z, r] of [...world.solid.c, ...data.colliders.park.c]) {
    if (x < ROCKIES_FROM * M) continue;
    const p = park.near(x / M, z / M); if (mine.has(p.trail?.id)) assert.ok(p.d - r / M > p.trail.half - 0.5, `${p.trail.id} ${p.s.toFixed(0)}: ${(p.d - r / M).toFixed(1)} m`);
  }
});
