// What may shake the picture: big hits and real jumps, a little. Not the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import { v27HitFx } from '../src/physics/collide.js';
import { elevAt } from '../src/physics/terrain.js';
import { trackQuery } from '../src/physics/track.js';
import { CAMERAS, moveCamera } from '../src/render/camera.js';
import { createDrifter } from './drifter.js';
import { startOn } from './line-driver.js';

const DT = 1 / 120, MOUNTAINS = ['haruna', 'irohadown', 'irohaup'], CM = 0.1017; // CM: game units

test('mountain roads are smooth: as high as their middle line, without steps', () => {
  for (const key of MOUNTAINS) {
    const sim = startOn('mustang', key), T = sim.track, { pts, nrm, elev: { eh } } = T;
    let sum = 0, count = 0;
    for (let i = 2; i < pts.length - 2; i++) for (const o of [-0.4, -0.2, 0, 0.2, 0.4]) {
      const x = pts[i][0] + nrm[i][0] * o * T.width, y = pts[i][1] + nrm[i][1] * o * T.width;
      if (trackQuery(sim, T, x, y).mi !== i) continue; // inside of a hairpin: beside another point, and between points the road falls by up to 25 cm
      const off = elevAt(T, x, y) - eh[i];
      assert.ok(Math.abs(off) < 25 * CM, `${key} ${i}, ${o * T.width} from the middle: ${(off / CM).toFixed(1)} cm off`); // the inside of a hairpin is steep; it was 1 m and more where another arm ran close by
      sum += off * off;
      count++;
    }
    const rough = Math.sqrt(sum / count) / CM;
    assert.ok(rough < 0.7, `${key}: ${rough.toFixed(2)} cm`); // 1.2 to 1.8 cm with v4.8's steps
  }
});

test('a drive on a mountain road: the wheels stay down, and the road shakes nothing', () => {
  for (const key of ['haruna', 'irohadown']) {
    const sim = startOn('mustang', key, { mode: 'drift' }), c = sim.state, driver = createDrifter(sim);
    let up = 0, wheels = 0;
    for (let t = 0, hit = -9; t < 40; t += DT) {
      const hits = c.lastHitT, before = sim.cam.shake;
      sim.step(DT, driver.input(DT));
      if (c.lastHitT !== hits) hit = t;
      if (t - hit > 1) assert.ok(sim.cam.shake <= before, `${key} after ${t.toFixed(1)} s: ${sim.cam.shake}`); // for a second after the rail the car still tips back onto its wheels
      if (c.wheels && c.sp > 150) for (const w of c.wheels) { wheels++; if (w.gap > 0.15) up++; }
    }
    assert.ok(up / wheels < 0.03, `${key}: ${(100 * up / wheels).toFixed(1)}% of the time a wheel is in the air`);
  }
});

test('hops over bumps on dirt shake nothing, a real jump does a little', () => {
  const sim = startOn('f150_raptor_r', 'dirttest', { mode: 'ta' }), c = sim.state, driver = createDrifter(sim);
  sim.save.opts.dirtGrip = 1.5; // with real grip this driver is too slow for hops
  let hops = 0, jumps = 0, flown = 0, was = false;
  for (let t = 0; t < 60; t += DT) {
    const hits = c.lastHitT;
    sim.cam.shake = 0;
    sim.step(DT, driver.input(DT));
    if (was && !c.air && c.lastHitT === hits) {
      if (flown > 0.5) { jumps++; assert.ok(sim.cam.shake > 0 && sim.cam.shake <= 0.5, `${sim.cam.shake}`); }
      else { hops++; assert.equal(sim.cam.shake, 0, `after ${flown.toFixed(2)} s in the air`); }
    }
    was = c.air;
    flown = c.airT;
  }
  assert.ok(hops > 5 && jumps > 0, `${hops} hops, ${jumps} jumps`);
});

test('touching a rail does not shake the picture, a crash does, a little', () => {
  const sim = { cam: {}, lastHit: 0, env: { emit() {}, now: () => 0, random: () => 0.5 } }, shake = mph => { sim.cam.shake = 0; v27HitFx(sim, { chain: 0 }, mph / 0.22, true); return sim.cam.shake; };
  assert.equal(shake(20), 0);
  assert.ok(shake(40) > 0.05 && shake(40) < 0.2, `${shake(40)}`);
  assert.ok(shake(100) > shake(40) && shake(300) <= 0.5);
});

test('losing speed at once, as in a hit, does not throw the camera forwards', () => {
  const cam = { yaw: 0, shake: 0 }, car = sp => ({ x: 0, y: 0, z: 0, gh: 0, a: 0, vx: sp, vy: 0, sp, maxSpeed: 800, len: 52, h: 14 }), camera = CAMERAS.find(c => c.id === 4);
  const back = sp => -moveCamera(cam, car(sp), { camera }, 1 / 60).eye[0], fast = back(400), next = back(200);
  assert.ok(fast - next > 0 && fast - next < 1.5, `${fast - next}`); // 6 before
  for (let i = 0; i < 120; i++) back(200);
  assert.ok(Math.abs(fast - back(200) - 6) < 0.1);
});
