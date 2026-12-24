// Tyres on dirt, gravel and grass of the dirt tracks: the four tyres of tyres-sim.js with loose ground under them. Each gets its grip from the load its wheel carries on the suspension (jumps.js).
import { curCar } from './cars.js';
import { V4PU } from './drivetrain.js';
import { dirtGrip, latLimit } from './grip.js';
import { clamp } from './util.js';

/** What differs from the Drift tyres (V51 in tyres-sim.js, which says what each number is). */
export const LOOSE = {
  muX: 1, xA: 30,         // pulls and brakes as well as it corners
  front: 1,               // no extra grip in front: weight, gas and anti-roll bars decide which end goes first
  spx: 0.16, spy: 0.24,   // loose ground gives way: the most grip comes at about 13 degrees of slip, on tarmac at 10
  slide: 0.92, fall: 4,   // and past that there is hardly any less
  help: 0.7,              // the front wheels follow a slide this far by themselves, times the setting Counter-steer help.
  dHi: 28, dFloor: 0,     // no push from nowhere: the engine makes the slides
  // The driver's hands and foot, with the setting Counter-steer help (all of it from 30% on). Nothing else holds a slide: the car is only turned by its tyres.
  from: 12, band: 20, look: 0.4, most: 1.15, // hands: from 12 degrees of slide they turn from the corner to full counter-steer over 20 more, and see it coming 0.4 s ahead
  lift: 0.6, liftFrom: 0, liftOver: 20, fore: 0, // foot: off the gas by up to 60% as the back comes round. Not with the handbrake. fore: how much a growing slide counts, times what it grows in 0.4 s
  donutTo: 30,            // mph: below this, full steering and full gas are a donut, and hands and foot let it happen
  uneven: 0.15,           // a tyre with twice the load grips less than twice as hard: x load ^ -uneven
};
/** Trucks and SUVs: the driver keeps the wheels turned into the corner and holds the slide with the gas: off it as soon as the slide grows, back on as it shrinks. Lifting without coming back lets the tail snap straight and the nose stall. Only a slide past 14 degrees is steered against. */
export const TRUCK = { ...LOOSE, from: 14, lift: 0.9, liftOver: 15, fore: 3 };
const DRIFT_MOST = 1.2; // most sideways grip in Drift on dirt: trucks held on to dirt with 3 g

/** 0 to 1: the driver asks for a donut, with (nearly) full steering and gas at low speed. v in m/s. */
export const donut = (K, steer, gas, v) => clamp((Math.abs(steer) - 0.6) / 0.3, 0, 1) * clamp((gas - 0.5) / 0.3, 0, 1) * clamp((K.donutTo - v / 0.447) / 8, 0, 1);

/** For v46Step, outside Drift: the grip number, so that a car corners as hard as on the published figures (grip.js), and the numbers above. */
export const looseGround = (sim, c, gS, v) => ({ K: sim.P.bodyK >= 2 ? TRUCK : LOOSE, mu: dirtGrip(sim) * latLimit(c.car || curCar(sim), sim.P, gS, v * V4PU) / 9.81 / 0.97 });
/** In Drift: the Drift tyres, but not with more grip than dirt has. */
export const driftOnDirt = mu => Math.min(mu, DRIFT_MOST);
/** How much of its standing load each wheel carries and how much grip it gets for that. */
export const loadsOf = c => (c.wheels && !c.wheels.some(w => !(w.load >= 0)) ? c.wheels.map(w => w.load * Math.max(w.load, 0.25) ** -LOOSE.uneven) : null);
