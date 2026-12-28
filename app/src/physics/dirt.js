// Tyres on dirt, gravel and grass of the dirt tracks: the four tyres of tyres-sim.js with loose ground under them. Each gets its grip from the load its wheel carries on the suspension (jumps.js).
import { curCar } from './cars.js';
import { DIRT, DIRT_SLIDES } from './friction.js';
import { dirtGrip } from './grip.js';
import { clamp } from './util.js';

/** What differs from the Drift tyres (V51 in tyres-sim.js, which says what each number is). */
export const LOOSE = {
  muX: 1, xA: 30,         // pulls and brakes as well as it corners
  front: 1,               // no extra grip in front: weight, gas and anti-roll bars decide which end goes first
  spx: 0.16, spy: 0.24,   // loose ground gives way: the most grip comes at about 13 degrees of slip, on tarmac at 10
  slide: DIRT_SLIDES / DIRT, fall: 4, // and past that there is hardly any less
  help: 0.7,              // the front wheels follow a slide this far by themselves, times the setting Counter-steer help.
  dHi: 28, dFloor: 0,     // no push from nowhere: the engine makes the slides
  // The driver's hands, with the setting Counter-steer help (all of it from 30% on), alike for every car and truck. Nothing else holds a slide: the car is only turned by its tyres, and the gas is the player's (Adam, Dec 27: "Counter steer assist shouldn't touch gas").
  from: 12, band: 20, look: 0.4, most: 1.15, // from 12 degrees of slide, where the rear tyres are nearly at their best, they turn from the corner to full counter-steer over 20 more, and see it coming 0.4 s ahead
  donutTo: 34,            // mph: below this, full steering and full gas are a donut, and the hands let it happen. 30 when dirt held with 1 g: with less grip a truck is faster by the time its tail comes round
  uneven: 0.15,           // a tyre with twice the load grips less than twice as hard: x load ^ -uneven
};
const DRIFT_MOST = 1.2; // most sideways grip in Drift on dirt: trucks held on to dirt with 3 g

/** 0 to 1: the driver asks for a donut, with (nearly) full steering and gas at low speed. v in m/s. */
export const donut = (K, steer, gas, v) => clamp((Math.abs(steer) - 0.6) / 0.3, 0, 1) * clamp((gas - 0.5) / 0.3, 0, 1) * clamp((K.donutTo - v / 0.447) / 8, 0, 1);

/** For v46Step, outside Drift: the grip number and the numbers above. */
export const looseGround = (sim, c, gS) => ({ K: LOOSE, mu: dirtGrip(sim, c.car || curCar(sim), sim.P, gS) });
/** In Drift: the Drift tyres, but not with more grip than this. Not real dirt, which has 0.68: with that the Raptor R cannot hold a drift with the gas (6 degrees after 4 s, against 37), because these tyres have made-up numbers of their own. */
export const driftOnDirt = mu => Math.min(mu, DRIFT_MOST);
/** The earth that a tyre shoves along sideways pushes back, on top of its grip: N, against the way it slides. own: what soil.js keeps for the wheel, across: m/s to its side. How hard is worked out in plough.js. */
export const shoved = (own, across) => (own?.wall ? -Math.sign(across) * (own.wall.still * Math.min(1, Math.abs(across) / 0.3) + own.wall.fast * across * across) : 0);
/** How much of its standing load each wheel carries and how much grip it gets for that. */
export const loadsOf = c => (c.wheels && !c.wheels.some(w => !(w.load >= 0)) ? c.wheels.map(w => w.load * Math.max(w.load, 0.25) ** -LOOSE.uneven) : null);
