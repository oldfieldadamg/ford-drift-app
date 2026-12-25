// Soft ground against the side of a sliding tyre, the wave of earth in front of it, and the marks of a truck's body. Figures: docs/soft-ground.md.
import assert from 'node:assert/strict';
import test from 'node:test';
import { gives } from '../src/physics/body-marks.js';
import { CELL, createEarthMap } from '../src/physics/earth-map.js';
import { wallOf } from '../src/physics/plough.js';
import { createSim } from '../src/physics/sim.js';
import { SOILS } from '../src/physics/soil.js';
import { STRIPS } from '../src/physics/surface-lab.js';
import { data } from './load.js';

const M = 10.168, DT = 1 / 120, BRONCO = 'ford_bronco_4dr_2022', RAPTOR = 'f150_raptor_r', IDLE = { steer: 0, throttle: 0, brake: 0, hand: false };
/** A truck that stands on a strip of the Surface Lab, or at a place in the dunes, across the way +x. */
function stand(car, place) {
  const sim = createSim({ ...data, save: { ...data.save }, random: () => 0.5, onEvent: (type, d) => { if (type === 'error') throw d.error; } });
  sim.start({ car, track: 'park', mode: 'ta' });
  const c = sim.state, strip = STRIPS.find(s => s.id === place), [x, z] = strip ? [strip.x + 4, strip.z] : place;
  Object.assign(c, { cd: 0, x: x * M, y: z * M, a: Math.PI / 2, z: null, vx: 0, vy: 0, wheels: null });
  for (let i = 0; i < 60; i++) sim.step(DT, { ...IDLE, brake: 1 });
  return { sim, c, s: c.crawl };
}
/** Pushed sideways at this speed. Returns whether it goes over, how far it leans, and the push and the height of the wave step by step. */
function slide(car, place, mph) {
  const { sim, c, s } = stand(car, place), seen = [];
  let lean = 0, over = false;
  s.vx += mph / 2.237;
  for (let t = 0; t < 4 && !over; t += DT) {
    sim.step(DT, IDLE);
    lean = Math.max(lean, Math.abs(Math.atan2(s.Y[2], s.Z[2])) * 57.3);
    over = s.Z[2] < 0.2;
    seen.push({ push: Math.max(...s.hubs.map(h => Math.abs(h.ploughs))), wave: Math.max(...c.soil.wheels.map(w => w.wave?.high || 0)) });
  }
  return { over, lean, push: Math.max(...seen.map(q => q.push)), wave: Math.max(...seen.map(q => q.wave)), end: c.soil.map };
}
const sum = map => map.h.reduce((a, b) => a + b, 0) * CELL * CELL;

test('the push on a tyre in sand is what the formulas say, and nothing where it does not stand in it', () => {
  const { still, fast } = wallOf(SOILS.sand, 0.46, 0.2), wide = 2 * Math.sqrt(2 * 0.46 * 0.2 - 0.04), Kp = (1 + Math.sin(28 / 57.2958)) / (1 - Math.sin(28 / 57.2958));
  // Rankine, for the round part of the tyre's side that is in the ground: 8/15 and 2/3 of the box around it
  const real = wide * (1550 * 9.81 * Kp * 0.02 * 8 / 15 + 2 * 1040 * 0.2 * Math.sqrt(Kp) * 2 / 3);
  assert.ok(Math.abs(still / real - 1) < 0.01, `${still.toFixed(0)} N, not ${real.toFixed(0)}`);
  const Na = fast / (1550 * wide * 0.2 * 2 / 3);
  assert.ok(Math.abs(Na - 2) < 0.06, `McKyes has 2 for a smooth wall, here ${Na.toFixed(2)}`);
  assert.equal(wallOf(SOILS.sand, 0.46, 0), null);
  assert.ok(wallOf(SOILS.sand, 0.46, 0.2, 0.1).still > still, 'a wave on top pushes too');
});

test('at speed the earth breaks along a flatter plane, and down a dune it gives way more easily', () => {
  const push = (v, falls) => { const { still, fast } = wallOf(SOILS.sand, 0.46, 0.1, 0, v, falls); return still + fast * v * v; }, { fast } = wallOf(SOILS.sand, 0.46, 0.1);
  assert.ok(wallOf(SOILS.sand, 0.46, 0.1, 0, 15).fast < 0.7 * fast);
  for (const v of [0, 3]) assert.ok(push(v, 0.5) < push(v, 0) && push(v, 0) < push(v, -0.5), `${v} m/s`);
  for (let v = 1; v < 20; v++) assert.ok(push(v, 0) > push(v - 1, 0), 'more speed, more push');
});

test('a tyre that slides through sand takes its furrow along and does not hit the edge of it like a wall', () => {
  const { sim, s } = stand(BRONCO, 'sugar'), weight = s.truck.mass * 9.81;
  s.vx += 25 / 2.237;
  let most = 0;
  for (let t = 0; t < 0.4; t += DT) { sim.step(DT, IDLE); most = Math.max(most, ...s.hubs.map(h => h.load)); }
  assert.ok(most < 2.2 * weight, `${(most / weight).toFixed(1)} times its weight on one tyre`);
});

test('a wave comes off the map as it went on, and holds as much as it was given', () => {
  const map = createEarthMap();
  map.follow(0, 0);
  const cells = map.wave(3, 4, 0.6, 0.8, 3, 2, 0.6, 12, 1);
  assert.ok(Math.abs(sum(map) - 12) < 0.01, `${sum(map)}`);
  map.lift(cells);
  assert.ok(Math.abs(sum(map)) < 0.01, `${sum(map)}`);
});

test('the Bronco slides on hard ground at any speed, and the looser the sand the sooner it goes over', () => {
  for (const place of ['dirt', 'rock']) { const r = slide(BRONCO, place, 35); assert.ok(!r.over && r.lean < 25, `${place}: leans ${r.lean.toFixed(0)}`); }
  assert.ok(slide(BRONCO, 'sugar', 28).over);
  assert.ok(!slide(BRONCO, 'firm', 30).over && slide(BRONCO, 'firm', 46).over);
  assert.ok(!slide(BRONCO, 'gravel', 40).over);
  const slow = slide(BRONCO, 'sugar', 15);
  assert.ok(!slow.over && slow.lean < 30, `at 15 mph: ${slow.lean.toFixed(0)}`);
});

test('the wave of sand is higher where the push is stronger, and stays behind as a ridge', () => {
  const [a, b, c] = [6, 14, 24].map(mph => slide(BRONCO, 'sugar', mph)), show = [a, b, c].map(r => `${(r.push / 1000).toFixed(1)} kN ${(r.wave * 100).toFixed(0)} cm`).join(', ');
  assert.ok(a.push < b.push && b.push < c.push && a.wave < b.wave && b.wave < c.wave, show);
  assert.ok(c.wave > 0.08 && c.wave < 0.35, show);
  const ridge = c.end.h.reduce((most, h) => Math.max(most, h), 0) / M;
  assert.ok(ridge > 0.05, `${ridge.toFixed(2)} m`);
});

for (const car of [BRONCO, RAPTOR]) test(`the roof of ${car} leaves its shape in sand and nothing on rock`, () => {
  const mark = place => {
    const { sim, c, s } = stand(car, place), before = c.soil.map.h.slice(), [w, x, y, z] = s.q;
    s.q = [-x, w, z, -y]; // half a turn around its length
    s.z += 0.5;
    for (let i = 0; i < 300; i++) sim.step(DT, IDLE);
    assert.ok(s.Z[2] < -0.9, 'it lies on its roof');
    let area = 0, deep = 0;
    c.soil.map.h.forEach((h, i) => { const by = (before[i] - h) / M; if (by > 0.004) { area += (CELL / M) ** 2; deep = Math.max(deep, by); } });
    return { area, deep };
  };
  const sand = mark('sugar'), rock = mark('rock');
  assert.ok(sand.area > 1.5 && sand.area < 8, `${sand.area.toFixed(1)} m2`);
  assert.ok(sand.deep > 0.01 && sand.deep < 0.15, `${sand.deep.toFixed(3)} m`);
  assert.equal(rock.area, 0);
});

test('a flat roof sinks less than a centimetre in dry sand and an edge several', () => {
  assert.ok(gives(SOILS.sand, 6) < 0.01);
  assert.ok(gives(SOILS.sand, 90) > 0.05 && gives(SOILS.sand, 90) < 0.1);
});
