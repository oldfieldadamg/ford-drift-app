// Squat and dive: the body on a front and a rear axle spring. Speeding up presses the rear down and lifts the nose, braking does the opposite.
// The Simulation tyres take their front and rear loads from the same springs, so what you see is what the tyres feel.
import { clamp } from './util.js';

const G = 9.81;
export const SQUAT = {
  hz: 1.6,    // how fast the body rocks on its springs
  damp: 0.35, // share of critical damping: one small swing back
  anti: 0.4,  // share of the load that goes through the suspension arms at once, without moving the body
  show: 1.6,  // the body moves this much more than on road car springs, so it shows from the chase camera
  most: 0.06, // rad: bump stops
};

const USUAL = { hz: SQUAT.hz, rate: 4 * Math.PI * SQUAT.hz * SQUAT.damp };
/** Moves the springs on by dt. ax: the car's own acceleration along its nose, m/s2. how: springs and shocks of this car (chassis.js), hz and how fast they calm it, per second. */
export function squatStep(c, ax, dt, how = USUAL) {
  const s = c.sq || (c.sq = { a: 0, v: 0, now: 0 }), w = 2 * Math.PI * how.hz;
  s.now = clamp(ax, -2 * G, 2 * G);
  s.v += ((s.now - s.a) * w * w - how.rate * s.v) * dt;
  s.a += s.v * dt;
  return s;
}
/** The acceleration the tyre loads follow, m/s2. */
export const squatLoad = c => (c.sq ? c.sq.a * (1 - SQUAT.anti) + c.sq.now * SQUAT.anti : 0);
/** The same with what the shocks pass on while the body moves: as firmly as they hold it, they press the wheels on the road. */
export const squatPress = (c, how) => (c.sq ? squatLoad(c) + (1 - SQUAT.anti) * how.rate * c.sq.v / (2 * Math.PI * how.hz) ** 2 : 0);
/** How far the nose is up, rad. geo: { a, b, h } in metres, centre of mass to front axle, to rear axle and to the ground. soft: 1 for a car, more for a truck. how: as in squatStep(). */
export function squatLean(c, { a, b, h }, soft = 1, how = USUAL) {
  if (!c.sq) return 0;
  const w = 2 * Math.PI * how.hz, lean = c.sq.a * (1 - SQUAT.anti) * h / (w * w * a * b) * SQUAT.show * soft;
  return SQUAT.most * Math.tanh(lean / SQUAT.most);
}
