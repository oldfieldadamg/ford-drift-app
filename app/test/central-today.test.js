// Michigan Central as it is today: the loop around Roosevelt Park, the restored station with its lights, and what a car can knock over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, weatherFor } from '../src/core/choose.js';
import { createSim } from '../src/physics/sim.js';
import { edgeAt } from '../src/physics/survey.js';
import { elevAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import { SHOWS } from '../src/render/floodlit.js';
import { createGlare } from '../src/render/glare.js';
import * as countryside from '../src/world/build/countryside.js';
import { buildWorld } from '../src/world/build/scene.js';
import { lampPools } from '../src/world/lamp-light.js';
import { THEMES } from '../src/world/themes.js';
import { skyFor } from '../src/world/weather.js';
import { solidOf } from '../src/world/solid.js';
import { createDrifter } from './drifter.js';
import { data } from './load.js';

const M = 10.17, sim = createSim(data); sim.start({ car: 'nissan_silvia_s13_1992', track: 'mctoday', mode: 'drift' });
const T = sim.track, off = (x, y) => roadQuery(null, T, x, y, 900).d;
const world = buildWorld({ key: 'mctoday', track: T, pad: sim.pad, zones: true, groves: 'michigan', dressed: { country: 'corktown' }, countryside });

test('the loop is as long as the real streets and stays between the curbs', () => {
  assert.ok(Math.abs(T.len / M - 835) < 5, `${T.len / M} m`);
  for (const p of T.pts) assert.ok(edgeAt(T, ...p) < -3 * M, `${(edgeAt(T, ...p) / M).toFixed(1)} m from the curb`);
});

test('nothing solid stands on the course, and the collider file is what is drawn', () => {
  const { b, c, trunks, props } = data.colliders.mctoday, now = solidOf(world);
  for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 8) assert.ok(off(x + u * Math.cos(a), z - u * Math.sin(a)) > 36, `a wall at ${x} ${z}`);
  for (const [x, z] of [...c, ...trunks]) assert.ok(off(x, z) > 45, `something at ${x} ${z}`);
  for (const p of props) assert.ok(off(p.x, p.y) > 40, `${p.kind} at ${p.x} ${p.y}`);
  for (const p of world.people) assert.ok(off(p.x, p.z) > 45, `somebody at ${p.x} ${p.z}`);
  assert.deepEqual([now.b.length, now.c.length, now.trunks.length, now.props.length], [b.length, c.length, trunks.length, props.length]);
});

test('lamps, benches, trash cans, bollards, barriers, drums, signs and tents are things a car can knock over', () => {
  const kinds = {}; for (const o of world.objects) kinds[o.kind] = (kinds[o.kind] || 0) + 1;
  for (const [kind, least] of [['light', 60], ['table', 30], ['bin', 15], ['stake', 10], ['barrier', 40], ['board', 10]]) assert.ok(kinds[kind] >= least, `${kinds[kind]} of ${kind}`);
});

test('every corner of the station knows its lamp, and each window its room', () => {
  const { vertices: a, base } = world.lit; let panes = 0, lit = 0;
  assert.equal(a.length % 36, 0); assert.ok(a.length / 36 < 100000, `${a.length / 36} triangles`);
  for (let i = 0; i < a.length; i += 36) {
    const m = a[i + 11]; for (let k = i; k < i + 36; k++) assert.ok(Number.isFinite(a[k]), `number ${k % 12}`);
    if (m === 19) { panes++; continue; }
    const id = [a[i + 10], a[i + 22], a[i + 34]]; assert.ok(id.every(v => v === id[0] && v >= 0 && v % 10 <= 8 && v < 50 && v === Math.round(v)), `lamps ${id}`); // one lamp for a triangle, or it would show the light of those between
    if (id[0]) lit++;
  }
  assert.ok(panes > 1500, `${panes} panes`); assert.ok(lit > 40000, `${lit} lit`); assert.ok(Math.abs(base - elevAt(T, a[0], a[2])) < 30);
  for (const show of Object.values(SHOWS)) assert.equal(show.flat().length, 12);
});

test('the lamps of the park light the ground around them, above its curbs', () => {
  const height = (x, y) => elevAt(T, x, y), lamps = world.objects.filter(o => o.kind === 'light' && o.pool), { place, at } = lampPools(lamps, T.pts, height), each = place.length / lamps.length;
  lamps.forEach((o, i) => { let x = 0, y = 0; for (let k = i * each; k < (i + 1) * each; k += 3) { x += place[k] * 3 / each; y += place[k + 2] * 3 / each; } assert.ok(Math.hypot(x - o.x, y - o.y) < 16, `pool ${Math.hypot(x - o.x, y - o.y)} from its lamp`); assert.equal(at[i * each + 2], Math.fround(o.pool[1])); });
  for (let k = 0; k < place.length; k += 3) assert.ok(place[k + 1] > height(place[k], place[k + 2]) + 2);
});

test('it starts at night, when the station is lit, and leaves a time of day alone that the player picked', () => {
  assert.equal(choose('?track=mctoday&mode=drift', { wx: { tod: 'day' } }).weather.tod, 'night'); assert.equal(choose('?track=mctoday&mode=drift&tod=dusk', {}).weather.tod, 'dusk');
  const go = (track, tod, there, mode = 'drift') => weatherFor({ mode: 'drift', track, weather: { sky: 'clear', tod } }, mode, there).tod;
  assert.deepEqual([go('fair', 'day', 'mctoday'), go('mctoday', 'night', 'fair'), go('mctoday', 'dusk', 'fair'), go('fair', 'dusk', 'mctoday'), go('mctoday', 'night', 'mctoday', 'race'), go('mctoday', 'night', 'fair', 'race')], ['night', 'day', 'dusk', 'dusk', 'night', 'golden']);
});

test('a driver drifts it for a lap without a spin', () => {
  sim.start({ car: 'nissan_silvia_s13_1992', track: 'mctoday', mode: 'drift' });
  const c = sim.state, driver = createDrifter(sim); let slid = 0, was = driver.s, way = 0; c.cd = 0;
  for (let t = 0; t < 62; t += 1 / 60) { sim.step(1 / 60, driver.input(1 / 60)); if (c.drifting) slid += 1 / 60; assert.ok(Math.abs(driver.slip()) < 110, `spun at ${t.toFixed(1)} s`); const s = driver.s; way += ((s - was + T.len * 1.5) % T.len) - T.len / 2; was = s; }
  assert.ok(way > T.len, `${(way / T.len).toFixed(2)} laps`); assert.ok(slid > 8, `${slid.toFixed(0)} s of drifting`);
});

test('street lamps dazzle, and one that is knocked over goes out', () => {
  const glare = createGlare(world.objects, () => 0), at = glare.mesh.geometry.getAttribute('at'), lit = () => { let n = 0; for (let i = 0; i < at.count; i++) n += at.getZ(i); return n / 6; }, all = lit();
  assert.ok(all > 60, `${all} lanterns`);
  const lamp = world.objects.findIndex(o => o.glare?.length === 2), props = world.objects.map(() => ({ t: 'cap', tilt: 0 })), state = { cones: [{ t: 'cone' }], props };
  glare.set(1); glare.update(state); assert.equal(lit(), all);
  props[lamp].tilt = 1.5; glare.update(state); assert.equal(lit(), all - 2);
  assert.equal(createGlare([{ kind: 'light', x: 0, y: 0 }], () => 0), null, 'nothing to draw where no lamp dazzles');
});

test('the sky of a city is lit from below, and only after dark', () => {
  const sky = (city, tod) => skyFor({ ...THEMES.ddc, ...(city && { city }) }, { sky: 'clear', tod });
  assert.deepEqual({ ...sky(1, 'day'), city: 0 }, { ...sky(0, 'day'), city: 0 });
  assert.ok(sky(1, 'night').skyTop[0] > 4 * sky(0, 'night').skyTop[0], 'the haze is lit');
});
