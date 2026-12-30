// Somebody in the player's seat, for the tests of the car that chases them: drives the track's line within the limits of a real car, at a chosen pace and with chosen mistakes. drive() puts the player's car there after each step of the game.
import { createDriftCar, gripHere, moveDriftCar } from '../src/modes/drift-car.js';
import { drift, driveLine, lineAt, nearest, onRoad, speedAt, speeds, steer } from '../src/modes/drift-plan.js';
import { pushShare, slideGrip } from '../src/physics/tyres-sim.js';

const G = 99.6, M = 10.17, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * pace: share of the speed the tires allow. late: s after GO. wander: m beside the line. twitch: radians the angle swings on top. grippy: does not slide.
 * brakes: [every so many s, g, for so many s]: unforeseen braking. spins: every so many s it spins to a stop, stands for 2 s and drives on along the road.
 */
export function createStandIn(sim, { pace = 0.9, late = 0.4, launch = 0.95, wander = 0.6, twitch = 0.04, grippy = false, brakes = null, spins = 0, random = Math.random } = {}) {
  const c = sim.state, T = sim.track, line = driveLine(T), shim = { get P() { return sim.params; }, get G() { return sim.state; }, save: sim.save, as48: false, CARS: { [c.car.id]: c.car }, V4P: { cache: {}, dragOn: false }, env: { now: () => 0 } };
  const b = createDriftCar(shim, c, c.car, { x: c.x, y: c.y, a: c.a, i: c.gi }), mu = slideGrip(shim, c, sim.params.grip, 300), plan = (b.pushes = pushShare(shim, c), speeds)(line, b, { mu, share: 0.95, brake: 0.55, pull: () => 45, top: sim.params.maxSpeed * 0.75 });
  b.s = nearest(line, c.x, c.y);
  const p0 = lineAt(line, b.s), phase = [random() * 6, random() * 6, random() * 6];
  let t = -late, next = brakes ? brakes[0] : Infinity, until = -1, spin = spins || Infinity, down = 0;
  Object.assign(b, { side: (c.y - p0.y) * p0.tx - (c.x - p0.x) * p0.ty, sideV: 0, sideA: 0 });
  return {
    car: b, line, get spinning() { return down > 0; }, get braking() { return t < until; },
    drive(dt) {
      if (c.cd <= 0) t += dt;
      if (t > next) { until = t + brakes[2]; next = t + brakes[0] * (0.6 + 0.8 * random()); }
      if (t > spin && b.v > 90) { down = 4; spin = t + spins; }
      const here = gripHere(shim, c, T, b), sway = Math.sin(t * 0.9 + phase[0]) + 0.5 * Math.sin(t * 2.1 + phase[1]);
      let want = { along: 0, across: 0, beta: 0, betaV: 0 };
      if (t > 0) {
        drift(b, onRoad(line, b.s, wander * M * sway, 16), 1.8, b.v, dt);
        const across = steer(line, b, b), f = pace * (1 + 0.03 * Math.sin(t * 0.6 + phase[2])), n = speedAt(line, plan, b.s + b.v * 0.12), set = clamp((b.v - 70) / 90, 0, 1) * (grippy ? 0 : 1), soon = lineAt(line, b.s + b.v * 0.1).angle;
        want = { along: Math.min(n.a * f * f + (n.v * f - b.v) / 0.45, b.straight * launch), across, beta: soon * set + twitch * Math.sin(t * 5 + phase[1]) * set, betaV: (soon - b.p.angle) / 0.1 * set };
        if (t < until) want.along = -brakes[1] * G;
        if (down > 0) { if ((down -= dt) <= 0) b.a = Math.atan2(b.p.ty, b.p.tx); want = { along: -0.7 * G, across: across * 0.3, beta: Math.sign(b.beta || 1) * 2.2, betaV: 0 }; }
      }
      moveDriftCar(shim, b, here, want, dt);
      Object.assign(c, { x: b.x, y: b.y, a: b.a, vx: b.vx, vy: b.vy, av: b.av, sp: b.v, slip: Math.abs(b.beta) * 57.3, on: b.on });
    },
    /** After a hit the car goes on from where it was pushed. */
    sync() { b.x = c.x; b.y = c.y; b.vx = c.vx; b.vy = c.vy; b.av = c.av; b.a = c.a; if (c.sp === 0) b.bite = b.along = 0; },
  };
}
