// The engine on its own: how it revs while the clutch is in, and what it does to the wheels when the clutch bites again. Not for v4.8's recordings (as48).
// c.eng: revs as a share of the redline while the engine turns at another speed than the gears ask for, else null.
import { V4P_G, v4pShape } from './drivetrain.js';
import { clamp } from './util.js';

const HP = 745.7;
const ENGINE = {
  idle: 0.12, // share of the redline
  // Rotating parts with flywheel and clutch, kg m². Measured on a VW Golf 1.4: 0.197 (Linköping University, LiTH-ISY-EX-14/4808); a small petrol car in a published model: 0.13 (core.ac.uk 357567602).
  // Our estimate between cars: heavier parts for more torque, 0.12 for the AE86 and 0.21 for the Dark Horse.
  inertia: 0.11, perNm: 0.00013,
  peak: 1.17,  // most torque over the torque at the power peak: 1.16 to 1.17 for the Corvette C8, Raptor R and AE86 by their makers' figures
  clutch: 1.5, // torque a clutch holds over the engine's most: 1.2 to 1.5 is the usual margin; not looked up for each car
};

const SLIPS = 0.1; // slip of a tyre that pushes as hard as it can, `spx` in tyres-sim.js

/** Does the car have real gears and an engine of its own? */
export const hasEngine = (sim, c) => !sim.as48 && !!(c.v4p && c.v4pM && c.v4pS && c.v4pE);

/** Everything as seen at the tread of the driven tyres, in this gear: speed at the redline (m/s), engine as kilograms, most force of the clutch (N). */
function geared(c) {
  const M = c.v4pM, E = c.v4pE, top = M.vr[c.v4pS.g] * (E.vk || 1), redline = M.rpm * Math.PI / 30, watts = M.hp * HP * (E.p || 1);
  return { top, watts, mass: (ENGINE.inertia + ENGINE.perNm * watts / redline) * (redline / top) ** 2, holds: ENGINE.clutch * ENGINE.peak * M.kp * watts / top };
}
/** Engine and flywheel as kilograms at the tread of the driven tyres, in this gear. */
export const engineMass = c => geared(c).mass;
/** What the engine turns itself with at these revs, in newtons at the tread: gas, limiter and engine braking. All of its power: the losses (M.kp) come after the clutch. */
function push(c, k, gas, revs) {
  const M = c.v4pM, x = Math.max(revs, 0.2), drive = revs >= 1 ? 0 : gas * k.watts * v4pShape(x, M.turbo) / (x * k.top);
  return drive - (1 - gas) * (0.03 + 0.07 * Math.min(1, revs)) * V4P_G * M.kg * (c.v4pE.m || 1);
}
const turn = (c, k, gas, load, dt, most) => clamp(c.eng + (push(c, k, gas, c.eng) - load) / k.mass / k.top * dt, ENGINE.idle, most);

/** Clutch in: the engine only turns itself. */
export function revFree(c, gas, dt) {
  const k = geared(c);
  if (c.eng == null) c.eng = clamp(c.v4px || 0, ENGINE.idle, 1);
  for (let n = Math.ceil(dt * 360), i = 0; i < n; i++) c.eng = turn(c, k, gas, 0, dt / n, 1);
}
/** The clutch slips until engine and wheels turn together. wheels: tread speed of the driven tyres in m/s. Returns the force on them in newtons, for a car of its real mass. */
export function bite(c, gas, wheels, h) {
  const k = geared(c), before = c.eng * k.top - wheels, force = Math.sign(before) * k.holds;
  c.eng = turn(c, k, gas, force / c.v4pM.kp, h, 2); // fast wheels turn the engine past its limiter
  if ((c.eng * k.top - wheels) * before <= 0) c.eng = null;
  return force;
}
/** After every step: the revs for the dial and the sound. Known exactly on the four-tyre model and with the clutch in; elsewhere audio/revs.js guesses the wheelspin. */
export function tellRevs(sim, c) {
  if (!hasEngine(sim, c)) { c.revs = null; return; }
  if (c.eng != null) { c.v4px = c.eng; c.v4plim = false; }
  c.revs = c.eng != null || c.s46 ? c.v4px : null;
}
/** Speed of the driven tyres at the tread. share: of the drive, front and rear. */
export const wheelSpeed = (S, share) => S.w[0] * share[0] + S.w[1] * share[1];
/**
 * What the automatic gearbox may do now, for v4pTick. wheels, road: m/s of the driven tyres and of the car. grip: newtons the driven tyres push with, for a car of its real mass.
 * Down: not while the wheels spin, not where pushing tyres would have the lower gear close to its redline (it would go up again at the next slip), and only if the lower gear is still the stronger one with the tyres pushing. Pushing tyres turn faster than the road (SLIPS);
 * while a shift takes the drive away they do not, so by their speed alone the lower gear seems right, runs into the redline, and the gearbox goes up and down all the time. Up with spinning wheels: once the car itself is fast enough, or when the engine is about to hit its limiter and can keep the wheels spinning in the next gear.
 * Nor back into a gear that would spin them again (held: what they pushed with when they last did) once the car is fast enough to go up from it, or while this gear gives them nearly all they can hold: they would be at the limiter again at once.
 */
export function holdGear(c, gas, wheels, road, grip) {
  const M = c.v4pM, E = c.v4pE, g = c.v4pS.g, vk = E.vk || 1, top = M.vr[g] * vk, spins = wheels - road > 3;
  const pushing = Math.max(wheels, road + Math.max(3, road * SLIPS));
  if (spins) E.held = grip;
  E.noDown = spins || (g > 0 && (pushing > M.vr[g - 1] * vk * 0.92 || pull(c, g - 1, 1, pushing) <= pull(c, g, 1, pushing) || (pull(c, g - 1, gas, pushing) > E.held && (road > M.vr[g - 1] * vk * 0.8 || pull(c, g, gas, wheels) > E.held * 0.9))));
  E.noUp = spins && road < top * 0.8 && !(wheels > top * 0.95 && g < M.N - 1 && pull(c, g + 1, gas, wheels) > grip * 1.1);
}
/** The engine's push with the wheels this fast, in newtons at the tread. */
export function pull(c, gear, gas, wheels) {
  const M = c.v4pM, x = wheels / (M.vr[gear] * (c.v4pE.vk || 1));
  return x >= 1 ? 0 : gas * M.kp * M.hp * HP * (c.v4pE.p || 1) * v4pShape(x, M.turbo) / wheels;
}
