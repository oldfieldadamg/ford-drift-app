// Tyres on dirt, gravel and grass of the dirt tracks: the four tyres of tyres-sim.js with loose ground under them. Each gets its grip from the load its wheel carries on the suspension (jumps.js).
import { curCar } from './cars.js';
import { V4PU } from './drivetrain.js';
import { dirtGrip, latLimit } from './grip.js';

/** What differs from the Drift tyres (V51 in tyres-sim.js, which says what each number is). */
export const LOOSE = {
  muX: 1, xA: 30,         // pulls and brakes as well as it corners
  front: 1,               // no extra grip in front: weight, gas and anti-roll bars decide which end goes first
  spx: 0.16, spy: 0.24,   // loose ground gives way: the most grip comes at about 13 degrees of slip, on tarmac at 10
  slide: 0.92, fall: 4,   // and past that there is hardly any less
  help: 0.7,              // the front wheels follow a slide this far by themselves, times the setting Counter-steer help. More, and with full steering they point straight ahead or away from the corner
  dHi: 28, inSl: 0.8, dFloor: 0, // no push from nowhere: the engine makes the slides
  bHi: 14, bBand: 7, bDon: 14, bD: 3.2, yawCap: 0.7, // slides past 14 degrees are eased back, but not while the handbrake is on
  tc: 0.7, tcFrom: 4, tcBand: 10, // the engine gives way as the back comes round: from 4 degrees of slide, and by 70% at 14. Not with the handbrake
  turn: 0.75,             // how hard the car is to turn, 1 = by its real mass; less for a quick turn-in. Weight feel in the settings does not count here
  uneven: 0.15,           // a tyre with twice the load grips less than twice as hard: x load ^ -uneven
};
const DRIFT_MOST = 1.2; // most sideways grip in Drift on dirt: trucks held on to dirt with 3 g

/** For v46Step, outside Drift: the grip number, so that a car corners as hard as on the published figures (grip.js), and the numbers above. */
export const looseGround = (sim, c, gS, v) => ({ K: LOOSE, mu: dirtGrip(sim) * latLimit(c.car || curCar(sim), sim.P, gS, v * V4PU) / 9.81 / 0.97 });
/** In Drift: the Drift tyres, but not with more grip than dirt has. */
export const driftOnDirt = mu => Math.min(mu, DRIFT_MOST);
/** How much of its standing load each wheel carries and how much grip it gets for that. */
export const loadsOf = c => (c.wheels && !c.wheels.some(w => !(w.load >= 0)) ? c.wheels.map(w => w.load * Math.max(w.load, 0.25) ** -LOOSE.uneven) : null);
