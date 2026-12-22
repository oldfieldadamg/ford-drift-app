// The car over hills, ramps and jumps, seen from the side: a body on a front and a rear axle, each with a spring, a damper, end stops and a tyre.
// Every axle leaves the ground by itself, its spring stretches, and in the air the body keeps the turn it had. v4.8 lifted the whole car at once, later and with an extra kick (still in step.js, for the recordings).
// Forces and masses are per unit of the car's mass.
import { toast } from './events.js';
import { v26Land, v26TakeOff } from './score.js';
import { jumpG, terrainAt } from './terrain.js';
import { clamp, lerp } from './util.js';

const METRE = 10.17, ONE_G = 99.6, AXLE = 0.32; // AXLE: of the car's length, from its middle to each axle
const UP = 0.15, FLYING = 0.3; // a wheel this far off the ground has left it; with both axles this far the car is in the air
const SPIN = 0.85; // how hard the body is to tip: 1 if its weight sat over the axles
const UNSPRUNG = 0.08, TYRE = 9; // mass of wheels and axle, front or rear; tyre stiffness against the spring's
const STOP = 12; // end stops are this much stiffer than the spring
const REBOUND = 1.6, FOAM = 0.35; // dampers work harder when a spring stretches, and a rubber end stop gives back only this share: or a car would be thrown up by every bump
const BOUNCE = 12; // units per second
const CALM = 1.2; // per second: a driver steadies the car in the air with the gas pedal and the brake
/** bodyK: 1 for a car, 2 for an SUV, 2.7 for a truck. Travel in metres, from standing. */
const springsOf = bodyK => { const soft = clamp((bodyK - 1) / 1.7, 0, 1); return { hz: lerp(2, 1.4, soft), damp: 0.55, bump: lerp(0.08, 0.18, soft) * METRE, droop: lerp(0.08, 0.16, soft) * METRE }; };

/** One step. ca, sa: which way the car points, vf: its speed forwards, beta: its slide. Sets z, vz and gp (the wheels), bodyZ and bodyP (the body against them), gh, air and axles. */
export function jumpStep(sim, c, T, dt, len, ca, sa, vf, beta) {
  const hl = len * AXLE, under = f => terrainAt(T, c.x + ca * f, c.y + sa * f, c.gi).h, soft = sim.P.bodyK || 1;
  const ground = [under(hl), under(-hl)], middle = (ground[0] + ground[1]) / 2, lean = Math.atan2(ground[0] - ground[1], 2 * hl);
  if (c.z == null) { c.z = c.gh = middle; c.vz = 0; c.axles = null; }
  const axles = c.axles ||= ground.map(h => ({ z: h, v: 0, h, gap: 0 })), [front, back] = axles;
  const body = axles.body ||= { z: middle, v: 0, a: lean, w: 0 };
  if (middle - c.z > 6 && middle - c.gh > 3) { c.x -= c.vx * dt; c.y -= c.vy * dt; c.vx *= -0.25; c.vy *= -0.25; return; } // drove into the side of a ramp

  const G = jumpG(sim), { hz, damp, bump, droop } = springsOf(soft), w = 2 * Math.PI * hz * Math.sqrt(G / ONE_G); // stiffer with more gravity: the car stands as low as a real one
  const share = 0.5, k = share * w * w, d = 2 * damp * w * share, sag = G / w / w, kt = k * TYRE, dt2 = 0.2 * Math.sqrt(kt * UNSPRUNG), flat = (share + UNSPRUNG) * G / kt; // flat: how far a tyre gives under the standing car
  const fastest = Math.hypot(c.vx, c.vy) + 20, n = Math.max(1, Math.ceil(dt * 480)), h = dt / n; // no ramp is steeper than 45 degrees: more than that is a car that was put somewhere else
  const from = axles.map(a => a.h), rise = axles.map((a, i) => clamp((ground[i] - a.h) / Math.max(dt, 1e-4), -fastest, fastest)), fall = axles.map((a, i) => rise[i] - a.v);
  for (let s = 1; s <= n; s++) {
    let lift = 0, tip = 0;
    axles.forEach((a, i) => {
      const x = i ? -hl : hl, press = a.z - body.z - x * body.a, speed = a.v - body.v - x * body.w;
      let force = k * Math.max(0, press + sag) + d * speed * (speed > 0 ? 1 : REBOUND);
      if (press > bump) force += (STOP * k * (press - bump) + 2 * d * Math.max(0, speed)) * (speed > 0 ? 1 : FOAM);
      if (press < -droop) force += STOP * k * (press + droop) + 2 * d * speed;
      const into = from[i] + (ground[i] - from[i]) * s / n - (a.z - flat), soften = a.v > rise[i] && into > 2 * flat ? (2 * flat + (into - 2 * flat) * FOAM) : into, tyre = into > 0 ? Math.max(0, kt * soften + dt2 * (rise[i] - a.v)) : 0;
      a.v += ((tyre - force) / UNSPRUNG - G) * h;
      lift += force;
      tip += force * x;
    });
    body.v += (lift - G) * h;
    body.w += tip / (SPIN * hl * hl) * h;
    if (c.air) body.w *= Math.exp(-CALM * h);
    body.z += body.v * h;
    body.a += body.w * h;
    for (const a of axles) a.z += a.v * h;
  }
  axles.fling = Math.max((axles.fling || 0) - G * dt, ...rise, 0); // no faster up than a stone thrown by the steepest bit just driven over, but for a little spring
  body.v = Math.min(body.v, axles.fling + BOUNCE);
  axles.forEach((a, i) => { a.h = ground[i]; a.gap = a.z - ground[i]; });
  c.z = (front.z + back.z) / 2;
  c.vz = body.v;
  c.gh = middle;
  c.gp = Math.atan2(front.z - back.z, 2 * hl);
  c.bodyZ = body.z - c.z;
  c.bodyP = Math.atan(body.a) - c.gp;
  const down = axles.findIndex(a => a.gap <= UP);
  if (c.air && down >= 0) land(sim, c, Math.max(0, fall[down]) * clamp(+sim.save.opts.jLand || 1, 0.2, 3), soft, beta);
  else if (!c.air && axles.every(a => a.gap > FLYING)) { c.air = true; c.airT = 0; v26TakeOff(c, beta); }
  if (c.air) { c.airT += dt; c.maxAir = Math.max(c.maxAir || 0, c.airT); }
}

/** Is a wheel off the ground? */
export const lifted = c => !!c.axles?.some(a => a.gap > UP);

function land(sim, c, hit, soft, beta) {
  const loss = clamp((hit - 140) / 900, 0, 0.35) / soft, some = () => sim.env.random() - 0.5;
  c.air = false;
  sim.cam.shake = Math.min(1, hit / 500);
  c.vx *= 1 - loss;
  c.vy *= 1 - loss;
  if (c.airT > 0.35 && c.cd <= 0) v26Land(sim, c, loss, beta);
  else if (loss > 0.1) toast(sim, 'HARD LANDING', '#ff8a3d');
  for (let k = 0; k < 14 && c.parts.length < 400; k++) c.parts.push({ x: c.x + some() * 40, y: c.y + some() * 30, h: c.gh + 2, vx: c.vx * 0.1 + some() * 80, vy: c.vy * 0.1 + some() * 80, vh: 10 + sim.env.random() * 14, l: 0, m: 0.9 + sim.env.random() * 0.8, r: 8 + sim.env.random() * 8, c: [0.66, 0.55, 0.4], a: 1 });
}
