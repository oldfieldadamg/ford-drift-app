// The real circuits, made by tools/circuits/ from map and height data: size, slopes, an even road, and nothing on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/physics/sim.js';
import { elevAt, terrainAt } from '../src/physics/terrain.js';
import { roadQuery } from '../src/physics/track.js';
import { follow } from './line-driver.js';
import { data } from './load.js';

const METRE = 10.17, sim = createSim(data), start = (track, mode = 'ta') => { sim.start({ car: 'mustang', track, mode }); return sim.track; };
const LAPS = { // published length of the lap in m, and how much it climbs where the organisers say so
  suzuka: [5807, 40.4], spa: [7004, 102.2], nurb: [5148], brands: [3916], zandvoort: [4259], rbring: [4318, 63.5], laguna: [3602], roadatlanta: [4088], tsukuba: [2045], m1concourse: [2289, 7], // published as 1.5 miles, 2,289 m on the map and in the laser scan
};
const circuits = Object.keys(data.tracks.real).filter(k => data.tracks.real[k].circuit && !data.tracks.real[k].cruise && !data.tracks.real[k].circuit.core && data.tracks.real[k].circuit.site?.kind !== 'raceway'); // the streets have woodward.test.js and central.test.js, the raceways usair.test.js
const heights = T => T.pts.map((p, i) => terrainAt(T, ...p, i).h / METRE);

test('all fourteen are there, as long and as hilly as in reality', () => {
  assert.equal(circuits.length, 14);
  for (const [key, [length, climb]] of Object.entries(LAPS)) {
    const T = start(key), h = heights(T), high = Math.max(...h) - Math.min(...h);
    assert.ok(Math.abs(T.len / METRE / length - 1) < 0.025, `${key}: ${(T.len / METRE).toFixed()} m, not ${length}`);
    if (climb) assert.ok(Math.abs(high - climb) < 1, `${key}: ${high.toFixed(1)} m of height, not ${climb}`);
  }
});

test('the road is even: no steps, and no waves that would make a car bounce', () => {
  for (const key of circuits) {
    const T = start(key), h = heights(T), n = h.length, way = [0];
    for (let i = 1; i < n; i++) way.push(way[i - 1] + Math.hypot(T.pts[i][0] - T.pts[i - 1][0], T.pts[i][1] - T.pts[i - 1][1]) / METRE);
    let shake = 0;
    for (let i = 1; i < n - 1; i++) {
      assert.ok(Math.abs(h[i] - h[i - 1]) < 0.25, `${key} ${i}: a step of ${(h[i] - h[i - 1]).toFixed(2)} m`);
      const a = way[i] - way[i - 1], b = way[i + 1] - way[i]; shake += (((h[i + 1] - h[i]) / b - (h[i] - h[i - 1]) / a) * 2 / (a + b) * 45 ** 2 / 9.81) ** 2;
    }
    shake = Math.sqrt(shake / n); // up and down at 100 mph, in g. 0.36 on the Red Bull Ring, in waves of 13 m, when heights were taken metre by metre
    assert.ok(shake < (['spa', 'rbring', 'nurb', 'laguna', 'roadatlanta', 'tsukuba', 'zandvoort'].includes(key) ? 0.25 : 0.6), `${key}: ${shake.toFixed(2)} g`);
  }
});

test('nothing to hit stands on the track, neither from the map nor from the scenery', () => {
  for (const key of circuits) {
    const T = start(key), { b, trunks = [] } = data.colliders[key], half = T.width / 2, d = (x, z) => roadQuery(null, T, x, z, 300).d - half;
    for (const [x, z, hx, , a] of b) for (let u = -hx; u <= hx; u += 10) assert.ok(d(x + u * Math.cos(a), z - u * Math.sin(a)) > 4, `${key}: a wall on the road at ${x} ${z}`);
    for (const [x, z] of trunks) assert.ok(d(x, z) > 8, `${key}: a tree on the road at ${x} ${z}`);
  }
});

test('Suzuka crosses itself on a bridge: which road a car is on depends on where it came from', () => {
  const T = start('suzuka'), n = T.pts.length, { at, h } = T.circuit.deck, each = n / T.ctrl.length;
  let up = 0, low = 0, best = Infinity;
  for (let i = Math.round((at + 4) * each); i < (at + h.length - 5) * each; i++) T.pts.forEach((q, k) => { const d = Math.hypot(q[0] - T.pts[i][0], q[1] - T.pts[i][1]); if (Math.abs(k - i) > 200 && d < best) { best = d; [up, low] = [i, k]; } });
  const p = T.pts[up];
  assert.ok(best < 10);
  const over = terrainAt(T, ...p, up).h - terrainAt(T, ...p, low).h;
  assert.ok(over > 5 * METRE && over < 9 * METRE, `${over / METRE} m`);
  assert.ok(Math.abs(terrainAt(T, ...p, low).h - elevAt(T, ...p)) < 1);
});

test('a driver who brakes on red gets round every one of them', () => {
  for (const key of circuits.filter(k => k !== 'ebisukita')) { // its hairpin is 6 m tight, made for the handbrake
    const lap = follow('mustang', key);
    assert.ok(!lap.lost && lap.off < 0.05, `${key}: ${lap.time.toFixed()} s, ${lap.off.toFixed(2)} s off the road`);
  }
});

test('red starts early enough where bumps make the wheels light on the brakes', () => { // before the slowest corner of the Nürburgring. Three cars went straight on there up to 7.1
  for (const car of ['ford_gt_2017', 'chevrolet_corvette_c8']) { const lap = follow(car, 'nurb'); assert.ok(!lap.lost && lap.off < 0.05, `${car}: ${lap.off.toFixed(2)} s off the road`); }
});
