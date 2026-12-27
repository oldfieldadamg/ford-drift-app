// A silent test drive for the tuning page: what the set-up of a car does in a bend, out of it, off the gas and on the brakes. The same driving model as in a run, on an endless flat road in dry weather, without anything of the player's run.
import { balance, chassisOf } from './chassis.js';
import { curCar, effParams, setTune, tuneOf } from './cars.js';
import { V4PU, v4pEnv, v4pModelOf, v4pReal, v4pState } from './drivetrain.js';
import { skidpad } from './grip.js';
import { ROAD, roadStep } from './road.js';
import { v46Geo } from './tyres-sim.js';
import { clamp } from './util.js';

const DT = 1 / 120, MPH = 0.22, SPEED = 60, AROUND = 45; // mph: of the steady bend and the stop, and of the bend it pulls out of and lifts off in
const flat = { on: true, off: 0, dirt: false, ofr: 0, boosting: false, press: false };

/** A car of its own at this speed, straight ahead. sim: only read. */
function newCar(sim, mph) {
  const car = curCar(sim), v = mph / MPH, c = { car, gm: 'ta', track: 'fair', x: 0, y: 0, a: 0, vx: v, vy: 0, av: 0, steer: 0, sp: v, gear: 1, cd: 0, on: true, boost: 0, parts: [] };
  const own = { ...sim, G: c, mode: 'play', P: { ...sim.P }, V37: { held: false, charge: 0, kick: 0, kickS: 0, thr: 0 }, V4P: { ...sim.V4P, dragOn: false }, save: { ...sim.save, wx: { sky: 'clear', tod: 'day' } }, env: { ...sim.env, emit() {}, random: () => 0.5, now: () => 0 }, TRACK_DEFS: { fair: {} } };
  c.v4p = v4pReal(own, c);
  if (c.v4p) { c.v4pM = v4pModelOf(own, car); c.v4pS = v4pState(); c.v4pS.v = v * V4PU; c.v4pE = v4pEnv(own, car, c); }
  return { sim: own, c };
}
function go({ sim, c }, secs, input, see) {
  for (let t = 0; t < secs; t += DT) {
    const inp = { steer: 0, throttle: 0, brake: 0, hand: false, boost: false, ...input(t, c) }, ca = Math.cos(c.a), sa = Math.sin(c.a);
    c.steer += clamp((inp.steer - c.steer), -12 * DT, 12 * DT);
    const [vf, vl] = roadStep(sim, c, inp, c.vx * ca + c.vy * sa, -c.vx * sa + c.vy * ca, sim.P.grip, DT, { ...flat, mx: sim.P.maxSpeed });
    c.vx = vf * ca - vl * sa; c.vy = vf * sa + vl * ca; c.a += c.av * DT; c.sp = Math.hypot(vf, vl);
    if (see?.(t, c) === false) break;
  }
  return c;
}
const hold = (c, mph) => clamp((mph - c.sp * MPH) * 0.4 + 0.25, 0, 1), slide = c => { const b = Math.atan2(c.vy, c.vx) - c.a; return Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) * 57.3; };

/** The parts of the test, each some 20 ms of work on a computer, so that a phone can do them one by one. Each adds its results to out. */
const PARTS = [
  (sim, out) => { // a steady bend with full steering
    let n = 0, g = 0, spun = false;
    const c = go(newCar(sim, SPEED), 4, (t, s) => ({ steer: Math.min(1, t * 2), throttle: hold(s, SPEED) }), (t, s) => { if (t >= 2.5) { n++; g += Math.abs(s.w46.ay) / 9.81; } return !(spun = slide(s) > 40); });
    const [front, rear] = balance(chassisOf(sim, c, c.car, v46Geo(sim, c)), skidpad(c.car));
    Object.assign(out, { side: spun ? 0 : g / n, spare: (rear * (ROAD.rear - ROAD.loose * clamp(sim.P.oversteer, 0, 1)) / front - 1) * 100 });
  },
  (sim, out) => { // out of a bend with full gas
    let spun = false;
    const c = go(newCar(sim, AROUND), 3.5, (t, s) => (t < 1.5 ? { steer: 0.8, throttle: hold(s, AROUND) } : { steer: 0.8, throttle: 1 }), (t, s) => !(spun = slide(s) > 40));
    out.exit = spun ? 0 : c.sp * MPH;
  },
  (sim, out) => { // off the gas in a bend: how much quicker it turns for a moment
    let before = 0, most = 0;
    go(newCar(sim, AROUND), 2.5, (t, s) => ({ steer: 0.7, throttle: t < 1.8 ? hold(s, AROUND) : 0 }), (t, s) => { if (t < 1.75) before = Math.abs(s.av); else most = Math.max(most, Math.abs(s.av)); return slide(s) < 40; });
    out.lift = (most / Math.max(before, 0.05) - 1) * 100;
  },
  (sim, out) => { // a stop
    let feet = 0;
    const c = go(newCar(sim, SPEED), 6, t => ({ brake: t > 0 ? 1 : 0 }), (t, s) => { feet += s.sp * V4PU * DT * 3.281; return s.sp > 5; });
    out.stop = c.sp > 5 ? 0 : feet;
  },
  (sim, out) => { // full steering at once: how far the nose swings past the turn that the bend then needs
    let most = 0;
    const c = go(newCar(sim, SPEED), 1.5, (t, s) => ({ steer: 1, throttle: hold(s, SPEED) }), (t, s) => { most = Math.max(most, Math.abs(s.av)); return slide(s) < 40; });
    out.turn = (most / Math.max(Math.abs(c.av), 0.05) - 1) * 100;
  },
];

/** Drives all parts for the car in use with this tune, one for each call of the returned function, which gives { side: g, or 0 for a spin, spare: how much more grip the rear end has than the front one, %, exit: mph or 0 for a spin, lift: %, stop: feet, turn: % } when done, and until then undefined. */
export function testDrive(sim, tune) {
  const car = curCar(sim), kept = tuneOf(sim, car.id);
  let P;
  setTune(sim, car.id, tune);
  try { P = effParams(sim, car); } finally { setTune(sim, car.id, kept); }
  const own = { ...sim, P }, out = {}, todo = [...PARTS];
  return () => { todo.shift()?.(own, out); return todo.length ? undefined : out; };
}
