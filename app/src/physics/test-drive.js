// A silent test drive for the tuning page: what the set-up of a car does in a bend, out of it, off the gas and on the brakes. The same driving models as in a run, on an endless flat road or on flat, firm earth, in dry weather, without anything of the player's run.
import { balance, chassisOf, placeOf } from './chassis.js';
import { curCar, effParams, setTune, tuneOf } from './cars.js';
import { V4PU, v4pEnv, v4pModelOf, v4pReal, v4pState } from './drivetrain.js';
import { looseGround } from './dirt.js';
import { skidpad } from './grip.js';
import { jumpStep } from './jumps.js';
import { ROAD, roadStep } from './road.js';
import { v46Geo, v46Step } from './tyres-sim.js';
import { clamp, lerp } from './util.js';

const DT = 1 / 120, MPH = 0.22, FAST = { road: 60, dirt: 40 }, AROUND = { road: 45, dirt: 30 }, SLIDE = 50, SLID = 20, SPUN = { road: 40, dirt: 70 }; // mph: of the steady bend and the stop, of the bend it pulls out of and lifts off in, and of a slide in Drift, which begins at so many degrees. Past SPUN degrees a car spins
const flat = { on: true, off: 0, dirt: false, ofr: 0, boosting: false, press: false };

/** A car of its own at this speed, straight ahead. sim: only read. */
function newCar(sim, mph) {
  const car = curCar(sim), { drift, dirt } = placeOf(sim), v = mph / MPH, c = { car, gm: drift ? 'drift' : 'ta', track: 'fair', x: 0, y: 0, a: 0, vx: v, vy: 0, av: 0, steer: 0, sp: v, gear: 1, cd: 0, on: true, boost: 0, parts: [] };
  const own = { ...sim, G: c, mode: 'play', P: { ...sim.P }, V37: { held: false, charge: 0, kick: 0, kickS: 0, thr: 0 }, V4P: { ...sim.V4P, dragOn: false }, save: { ...sim.save, wx: { sky: 'clear', tod: 'day' } }, env: { ...sim.env, emit() {}, random: () => 0.5, now: () => 0 }, TRACK_DEFS: { fair: dirt ? { surf: 'dirt', firm: true } : {} } };
  c.v4p = v4pReal(own, c);
  if (c.v4p) { c.v4pM = v4pModelOf(own, car); c.v4pS = v4pState(); c.v4pS.v = v * V4PU; c.v4pE = v4pEnv(own, car, c); while (c.v4pS.g < c.v4pM.N - 1 && c.v4pS.v > c.v4pM.vr[c.v4pS.g] * 0.9) c.v4pS.g++; }
  return { sim: own, c, drift, dirt };
}
function go({ sim, c, drift, dirt }, secs, input, see) {
  const { P } = sim, gS = P.grip * (dirt ? lerp(0.62, 0.92, P.dirtK) : 1), T = sim.TRACK_DEFS.fair, g = v46Geo(sim, c);
  for (let t = 0; t < secs; t += DT) {
    const inp = { steer: 0, throttle: 0, brake: 0, hand: false, boost: false, ...input(t, c) }, ca = Math.cos(c.a), sa = Math.sin(c.a);
    c.steer += clamp((inp.steer - c.steer), -12 * DT, 12 * DT);
    const along = c.vx * ca + c.vy * sa, across = -c.vx * sa + c.vy * ca, X = { ...flat, mx: P.maxSpeed, dirt, ofr: dirt ? P.dirtK : 0 };
    const [vf, vl] = drift || dirt ? v46Step(sim, c, inp, along, across, gS, DT, { ...X, loose: drift ? null : looseGround(sim, c, gS) }) : roadStep(sim, c, inp, along, across, gS, DT, X);
    c.vx = vf * ca - vl * sa; c.vy = vf * sa + vl * ca; c.a += c.av * DT; c.sp = Math.hypot(vf, vl);
    if (dirt) jumpStep(sim, c, T, DT, { len: c.car.len || 48, wid: c.car.wid || 22 }, ca, sa, vf, 0, { ax: c.w46.ax, ay: c.w46.ay, h: g.h, mass: clamp(+P.mass || 1500, 500, 4500), front: g.b / g.L, turn: c.w46.each, lock: c.d46 }); // the load on each wheel
    if (see?.(t, c) === false) break;
  }
  return c;
}
const hold = (c, mph) => clamp((mph - c.sp * MPH) * 0.4 + 0.25, 0, 1), slide = c => { const b = Math.atan2(c.vy, c.vx) - c.a; return Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) * 57.3; };

/** The parts of the test, each some 20 ms of work on a computer, so that a phone can do them one by one. Each adds its results to out. */
const PARTS = [
  (sim, out, on) => { // a steady bend, steered as far as the tyres hold the most: on asphalt the last tenth turns the front ones past that (road.js)
    const fast = FAST[on], full = on === 'dirt' ? 0.3 : 0.9; // on dirt more than that has all four tyres sliding, and then nothing on the car changes how hard it corners
    let n = 0, g = 0, spun = false;
    const c = go(newCar(sim, fast), 4, (t, s) => ({ steer: Math.min(full, t * 2), throttle: hold(s, fast) }), (t, s) => { if (t >= 2.5) { n++; g += Math.abs(s.w46.ay) / 9.81; } return !(spun = slide(s) > SPUN[on]); });
    out.side = spun ? 0 : g / n;
    if (on === 'dirt') return; // which end goes first depends on the gas there, not on a limit
    const [front, rear] = balance(chassisOf(sim, c, c.car, v46Geo(sim, c)), skidpad(c.car));
    out.spare = (rear * (ROAD.rear - ROAD.loose * clamp(sim.P.oversteer, 0, 1)) / front - 1) * 100;
  },
  (sim, out, on) => { // out of a bend with full gas
    const around = AROUND[on];
    let spun = false;
    const c = go(newCar(sim, around), 3.5, (t, s) => (t < 1.5 ? { steer: 0.8, throttle: hold(s, around) } : { steer: 0.8, throttle: 1 }), (t, s) => !(spun = slide(s) > SPUN[on]));
    out.exit = spun ? 0 : c.sp * MPH;
  },
  (sim, out, on) => { // off the gas in a bend: how much quicker it turns for a moment
    const around = AROUND[on];
    let before = 0, most = 0;
    go(newCar(sim, around), 2.5, (t, s) => ({ steer: 0.7, throttle: t < 1.8 ? hold(s, around) : 0 }), (t, s) => { if (t < 1.75) before = Math.abs(s.av); else most = Math.max(most, Math.abs(s.av)); return slide(s) < SPUN[on]; });
    out.lift = (most / Math.max(before, 0.05) - 1) * 100;
  },
  (sim, out, on) => { // a stop
    let feet = 0;
    const c = go(newCar(sim, FAST[on]), 6, t => ({ brake: t > 0 ? 1 : 0 }), (t, s) => { feet += s.sp * V4PU * DT * 3.281; return s.sp > 5; });
    out.stop = c.sp > 5 ? 0 : feet;
  },
  (sim, out, on) => { // full steering at once: how far the nose swings past the turn that the bend then needs
    const fast = FAST[on];
    let most = 0;
    const c = go(newCar(sim, fast), 1.5, (t, s) => ({ steer: 1, throttle: hold(s, fast) }), (t, s) => { most = Math.max(most, Math.abs(s.av)); return slide(s) < SPUN[on]; });
    out.turn = (most / Math.max(Math.abs(c.av), 0.05) - 1) * 100;
  },
];

/** In Drift. Beside a slide's angle and speed, how soon it begins and how soon it goes over to the other side. */
const DRIFTS = [
  (sim, out) => { // into a slide with full steering and gas, then held with less of both
    let n = 0, angle = 0;
    out.goes = 0;
    const c = go(newCar(sim, SLIDE), 4, t => (t < 0.8 ? { steer: 1, throttle: 1 } : { steer: 0.45, throttle: 0.8 }), (t, s) => { const now = slide(s); if (!out.goes && now > SLID) out.goes = t; if (t > 2) { n++; angle += now; } });
    out.angle = angle / n;
    out.kept = c.sp * MPH;
  },
  (sim, out) => { // from one side to the other
    const side = c => { const b = Math.atan2(c.vy, c.vx) - c.a; return Math.atan2(Math.sin(b), Math.cos(b)) * 57.3; };
    out.swing = 0;
    go(newCar(sim, SLIDE), 5, t => ({ steer: t < 1.6 ? 1 : -1, throttle: 0.9 }), (t, s) => { if (t > 1.6 && side(s) > SLID) { out.swing = t - 1.6; return false; } return true; });
  },
];

/**
 * Drives all parts for the car in use with this tune where it drives now (placeOf in chassis.js), one for each call of the returned function, which gives the results when done, and until then undefined.
 * Outside Drift { side: g, or 0 for a spin, spare: how much more grip the rear end has than the front one, %, not on dirt, exit: mph or 0 for a spin, lift: %, stop: feet, turn: % }.
 * In Drift { goes: s until it slides, angle: degrees, kept: mph after 4 s, swing: s, 0 if it never gets there }.
 */
export function testDrive(sim, tune) {
  const car = curCar(sim), kept = tuneOf(sim, car.id), { drift, dirt } = placeOf(sim);
  let P;
  setTune(sim, car.id, tune);
  try { P = effParams(sim, car); } finally { setTune(sim, car.id, kept); }
  const own = { ...sim, P }, out = {}, todo = drift ? [...DRIFTS] : [...PARTS];
  return () => { todo.shift()?.(own, out, dirt ? 'dirt' : 'road'); return todo.length ? undefined : out; };
}
