// The car over hills, ramps and jumps: each axle has its own height and leaves the ground by itself, the front one first. v4.8 lifted the whole car at once, later and with an extra kick (still in step.js, for the recordings).
import { v26Land, v26TakeOff } from './score.js';
import { jumpG, terrainAt } from './terrain.js';
import { clamp } from './util.js';
import { toast } from './events.js';

const AXLE = 0.32; // of the car's length, from its middle to each axle
const FLYING = 0.3; // both axles this far off the ground: the car is in the air
const NOSE = { pull: 9, calm: 6, share: 0.6 }; // in the air the nose follows part of the flight path, softly
const ONE_G = 99.6;

const swing = bodyK => (bodyK > 1.5 ? 8.5 : 13); // of the body on its springs, per second: the same as in step.js

/** One step. ca, sa: which way the car points, vf: its speed forwards, beta: its slide. Sets z, gh, vz, gp, air and axles. */
export function jumpStep(sim, c, T, dt, len, ca, sa, vf, beta) {
  const hl = len * AXLE, under = f => terrainAt(T, c.x + ca * f, c.y + sa * f, c.gi).h, opts = sim.save.opts, soft = sim.P.bodyK || 1;
  const ground = [under(hl), under(-hl)], middle = (ground[0] + ground[1]) / 2;
  if (c.z == null) { c.z = c.gh = middle; c.vz = 0; c.axles = null; }
  const axles = c.axles ||= ground.map(h => ({ z: h, v: 0, h, off: null })), [front, back] = axles;
  if (middle - c.z > 6 && middle - c.gh > 3) { c.x -= c.vx * dt; c.y -= c.vy * dt; c.vx *= -0.25; c.vy *= -0.25; return; } // drove into the side of a ramp

  if (c.air) {
    const mean = (front.v + back.v) / 2, turn = (front.v - back.v) / 2 / hl, path = Math.atan2(mean, Math.max(Math.abs(vf), 80)) * (vf < 0 ? -1 : 1) * NOSE.share;
    const next = turn + ((path - Math.atan2(front.z - back.z, 2 * hl)) * NOSE.pull - turn * NOSE.calm) * dt;
    front.v = mean + next * hl;
    back.v = mean - next * hl;
  }
  const G = jumpG(sim), wn = swing(soft), push = clamp(+(opts.jPush ?? 1), 0, 3) * ONE_G, fastest = Math.hypot(c.vx, c.vy) + 20; // no ramp is steeper than 45 degrees: more than that is a car that was put somewhere else
  let hit = 0;
  axles.forEach((a, i) => {
    const rise = clamp((ground[i] - a.h) / Math.max(dt, 1e-4), -fastest, fastest);
    a.h = ground[i];
    a.v -= G * dt;
    if (a.off != null) { // the springs let go of the weight they carried, within a quarter of a swing
      if (a.off * wn < Math.PI / 2) a.v += push * Math.cos(a.off * wn) * dt;
      a.off += dt;
    }
    a.z += a.v * dt;
    if (a.z > a.h) { a.off ??= 0; return; }
    hit = Math.max(hit, rise - a.v);
    Object.assign(a, { z: a.h, v: rise, off: null });
  });
  c.z = (front.z + back.z) / 2;
  c.vz = (front.v + back.v) / 2;
  c.gh = middle;
  c.gp = Math.atan2(front.z - back.z, 2 * hl);
  if (c.air && axles.some(a => a.off == null)) land(sim, c, hit * clamp(+opts.jLand || 1, 0.2, 3), soft, beta);
  else if (!c.air && axles.every(a => a.z - a.h > FLYING)) { c.air = true; c.airT = 0; v26TakeOff(c, beta); }
  if (c.air) { c.airT += dt; c.maxAir = Math.max(c.maxAir || 0, c.airT); }
}

function land(sim, c, hit, soft, beta) {
  const loss = clamp((hit - 140) / 900, 0, 0.35) / soft, some = () => sim.env.random() - 0.5;
  c.air = false;
  c.heaveV -= hit * 0.045 * soft;
  c.pitchV -= hit * 0.0009;
  sim.cam.shake = Math.min(1, hit / 500);
  c.vx *= 1 - loss;
  c.vy *= 1 - loss;
  if (c.airT > 0.35 && c.cd <= 0) v26Land(sim, c, loss, beta);
  else if (loss > 0.1) toast(sim, 'HARD LANDING', '#ff8a3d');
  for (let k = 0; k < 14 && c.parts.length < 400; k++) c.parts.push({ x: c.x + some() * 40, y: c.y + some() * 30, h: c.gh + 2, vx: c.vx * 0.1 + some() * 80, vy: c.vy * 0.1 + some() * 80, vh: 10 + sim.env.random() * 14, l: 0, m: 0.9 + sim.env.random() * 0.8, r: 8 + sim.env.random() * 8, c: [0.66, 0.55, 0.4], a: 1 });
}
