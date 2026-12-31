// Ackermann: how much further the inner front wheel turns than the outer one. In a bend both roll round the same point, and the inner one is nearer to it, so with 100% its axle and the outer one's meet on the line of the rear axle and nothing scrubs at walking pace. 0%: both turn alike. Less: the outer one turns further.
//   true Ackermann: cot(outer) = cot(inner) + track / wheelbase        share = (inner - outer) / (inner - true outer)
// The player reads and sets it in degrees between the two wheels with the angle kit's steering all the way over, 65 degrees (AT), as makers of such kits give it (Adam, Dec 30): gapOf() and shareFor() go from one to the other, for each car by its own track and wheelbase.
// The share is as Veneri and Massaro count it (The effect of Ackermann steering on the performance of race cars, 2020). Inner and outer: of the way that the wheels are turned. In a drift they are turned out of the bend, so the "inner" wheel is the leading one, which carries the load.
// Sources, what is published and what is an estimate: "Ackermann" in docs/suspension.md.
import { clamp } from './util.js';

/**
 * What each car leaves the factory with, as a share. Makers seldom publish it.
 * lock: published angles of the inner and the outer wheel with the steering all the way over, degrees: the share follows from them (shareOf()).
 * share: an estimate, and why.
 */
export const FACTORY = {
  nissan_silvia_s13_1992: { lock: [41, 33] }, // Nissan's service manual: 39 to 43 inside, 33 outside
  bmw_525i_e34_1990: { share: 0.9 },          // the 840i of the same years, 42.5 and 32.2 degrees, and the 7 Series after it, 43 and 33
  toyota_ae86_trueno: { share: 0.7 },         // like Nissan's small cars with rear-wheel drive
  toyota_ae86_trueno_coupe_beams: { share: 0.7 },
  ford_gt40_1968: { share: 0.4 },             // like the Ferrari F40 and the McLaren F1
  ford_gt_2017: { share: 0.4 },
  redbull_rb22_2026: { share: -0.2 },         // Formula 1 cars turn the outer wheel further
};
const USUAL = 0.5; // the middle of the 20 to 80% that road cars have
export const AT = 65; // the kit's lock, LOCK.drift in tyres.js
const cot = a => 1 / Math.tan(a);
/** The angle of the outer wheel with true Ackermann, rad, for an inner one of a > 0. apart: track over wheelbase. */
const trueOuter = (a, apart) => Math.atan2(1, cot(a) + apart);
/** The share of two angles in degrees. */
export const shareOf = ([inner, outer], apart) => { const a = inner / 57.2958; return (inner - outer) / (inner - trueOuter(a, apart) * 57.2958); };
/** The share a car leaves the factory with. g: from v46Geo(). */
export function factoryShare(car, g) { const own = FACTORY[car.id]; return own?.lock ? shareOf(own.lock, g.tw / g.L) : own?.share ?? USUAL; }

const outerOf = (inner, share, apart) => inner - share * (inner - trueOuter(inner, apart));
/** [inner, outer] for front wheels that stand at mean on average, rad, mean > 0. */
function split(mean, share, apart) {
  let inner = mean;
  for (let k = 0; k < 4; k++) { // Newton
    const o = trueOuter(inner, apart), slope = (Math.sin(o) / Math.sin(inner)) ** 2;
    inner -= (inner - share * (inner - o) / 2 - mean) / (1 - share * (1 - slope) / 2);
  }
  return [inner, 2 * mean - inner];
}
/** Angles of the right and the left front wheel, rad, for a mean angle: as in tyres-sim.js, more than 0 is to the right. */
export function each(mean, share, apart) {
  if (!share || Math.abs(mean) < 1e-4) return [mean, mean];
  const [inner, outer] = split(Math.abs(mean), share, apart);
  return mean > 0 ? [inner, outer] : [-outer, -inner];
}
/** The largest mean angle, rad, when no wheel may turn further than lock. */
export function meanLock(lock, share, apart) {
  if (!share) return lock;
  let inner = lock;
  if (share < 0) for (let k = 0; k < 12; k++) inner = clamp(inner + lock - outerOf(inner, share, apart), 0, lock); // the outer wheel is the one that reaches it
  return (inner + outerOf(inner, share, apart)) / 2;
}
/** Degrees between the front wheels when the one that turns further stands at AT; below 0 that is the outer one. */
export const gapOf = (share, apart) => Math.sign(share) * 2 * (AT - meanLock(AT / 57.2958, share, apart) * 57.2958);
/** The share that gives so many degrees there. */
export const shareFor = (gap, apart) => (gap ? shareOf(gap > 0 ? [AT, AT - gap] : [AT + gap, AT], apart) : 0);
