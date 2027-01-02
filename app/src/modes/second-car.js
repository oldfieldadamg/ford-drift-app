// The other car of a tandem run: the player's car a second time, on the same physics (physics/step.js), moved by nothing but steering, gas, brake, handbrake and clutch.
import { effParams } from '../physics/cars.js';
import { v4pEnv, v4pModelOf, v4pReal, v4pState } from '../physics/drivetrain.js';
import { newRun } from '../physics/session.js';
import { step } from '../physics/step.js';
import { v46Geo } from '../physics/tyres-sim.js';

const OWN = { csHelp: 0.7, gears: 'auto', tyreModel: 'sim' }; // settings of its driver; everything else is the player's

/** car: one of sim.CARS. save: another save than the player's, for a car with a tune of its own (taped.js). It stands at { x, y, a }. What it returns is the state of a run, as sim.G is the player's; how it stands on the line of the course is added by place() in driver.js. */
export function createSecondCar(sim, c, T, car, { x, y, a, i = 0, save = sim.save }) {
  const env = { ...sim.env, input: () => ({ ...b.pedals }), emit: (what, data) => { if (what === 'hit') sim.env.emit(what, { ...data, player: false }); else if (what === 'error') sim.env.emit(what, data); } };
  const own = { env, mode: 'play', G: null, P: null, V37: { held: false, charge: 0, kick: 0, kickS: 0, thr: 0 }, cam: { yaw: 0, shake: 0 }, lastHit: 0, save: Object.create(save, { opts: { value: { ...sim.save.opts, ...OWN } } }) };
  const twin = Object.create(sim, Object.fromEntries(Object.entries(own).map(([k, value]) => [k, { value, writable: true }])));
  const b = twin.G = Object.assign(newRun(twin, T), { name: 'Tandem', car, tandem: true, second: true, stage: false, cd: 0, cdN: 0, gm: 'drift', unl: true, noScore: true, bots: [], props: [], cones: [], ty: c.ty });
  Object.defineProperty(b, 'twin', { value: twin }); // not to be copied with the rest
  if (save !== sim.save) b.fixed = true;
  fit(sim, b);
  b.v4p = v4pReal(twin, b);
  if (b.v4p) { b.v4pM = v4pModelOf(twin, car); b.v4pE = v4pEnv(twin, car, b); }
  putDown(b, { x, y, a, i });
  const geo = v46Geo(twin, b);
  return Object.assign(b, { geo, rear: geo.a / geo.L, M: b.v4pM, E: b.v4pE, state: 'go', dist: 0, lap: 0, brk: false, foot: 0 });
}
/** It stands at a place, as at the start of a run. */
export function putDown(b, { x, y, a, i }) {
  Object.assign(b, { x, y, a, i, gi: i, prog: i, vx: 0, vy: 0, av: 0, v: 0, beta: 0, sp: 0, slip: 0, steer: 0, vsteer: 0, z: null, vz: 0, wheels: null, air: false, w46: null, w46air: false, sq: null, lean: 0, eng: null, ro: null, gp: 0, gr: 0, roll: 0, pitch: 0, heave: 0, rollV: 0, pitchV: 0, heaveV: 0, bodyZ: 0, bodyP: 0, bodyR: 0, driver: null, pedals: still() });
  if (b.v4p) b.v4pS = v4pState();
}
export const still = () => ({ steer: 0, throttle: 0, brake: 0, hand: false, clutch: false });
/** The player's tune may change while the run waits. A car with its own keeps it. */
function fit(sim, b) {
  if (b.fixed) { if (!b.fits) { b.fits = b.P = effParams(b.twin, b.car); b.twin.P = { ...b.P }; } return; }
  if (b.fits === sim.P) return;
  b.fits = b.P = sim.P;
  b.twin.P = { ...sim.P };
}
const LAMP = 0.05; // s: a foot that only brushes the brake does not make the lamps flicker
export function stepSecondCar(sim, c, b, dt) {
  fit(sim, b);
  step(b.twin, dt);
  for (const p of b.parts) if (c.parts.length < 560) c.parts.push(p);
  b.parts.length = 0;
  b.foot = Math.min(LAMP * 2, Math.max(0, b.foot + (b.pedals.brake > (b.brk ? 0.03 : 0.12) ? dt : -dt)));
  if (b.foot >= LAMP) b.brk = true; else if (b.foot <= 0) b.brk = false;
}
