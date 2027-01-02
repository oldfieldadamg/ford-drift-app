// The lead car of a tandem run as a recording: a lap that the player drove and kept (tape-lap.js). docs/tandem.md, "Your own lap as the lead car".
// It is a whole car on the player's physics, with the steering and pedals of that lap, so wheels, smoke, springs and lamps do what they did. After every step it is put where it was on that lap: no hit, no other tire and no later version of the game moves it off its way.
import { engineOf, gripHere, traction } from './drift-limits.js';
import { createSecondCar, putDown, still, stepSecondCar } from './second-car.js';
import { poseAt, saveWith, timeAt, unpack } from './tape-lap.js';
import { colorOf } from '../physics/cars.js';
import { v26Sub } from '../physics/events.js';
import { trackQuery } from '../physics/track.js';
import { TICK } from '../physics/tape.js';
import { v45Lock } from '../physics/tyres.js';
import { clamp, hex3, wrapPi } from '../physics/util.js';

const M = 10.17, APART = 130; // units between the middles of both cars at the start, as in partner.js
const LEAVES = 0.85;    // of the grip for pulling away: as quick as a good start, which the player's own car can do too
const LOST = 60 * M;    // further ahead than this for some seconds: the player is told about RECOVER
const CREEP = 40;       // units/s: below this the way the car points says more than the way it moves

/** The way the lap goes at t seconds, whatever the car points at. */
const wayAt = (L, t) => { for (let k = 0; k < 40; k++) { const p = poseAt(L, t + k * TICK); if (Math.hypot(p.vx, p.vy) > CREEP) return Math.atan2(p.vy, p.vx); } return poseAt(L, t).a; };
/** So many units further back on the lap than t: seconds. */
function back(L, t, far) {
  for (let gone = 0, p = poseAt(L, t), k = 0; k < L.n && gone < far; k++) { t -= TICK; const q = poseAt(L, t); gone += Math.hypot(q.x - p.x, q.y - p.y); p = q; }
  return t;
}
const ahead = (L, t, far) => { for (let gone = 0, p = poseAt(L, t), k = 0; k < L.n && gone < far; k++) { t += TICK; const q = poseAt(L, t); gone += Math.hypot(q.x - p.x, q.y - p.y); p = q; } return t; };

/** kept: { car, set, tape } as core/laps.js has it. Both cars stand on the lap, near the place where runs begin on this course. */
export function meetTaped(sim, c, T, start, kept) {
  const L = unpack(kept.tape);
  if (!L) return undefined;
  const same = Object.hasOwn(sim.CARS, kept.car), car = same ? sim.CARS[kept.car] : c.car, save = saveWith(sim.save, car.id, same ? kept.set : undefined); // a car of their own that they have deleted since: then the one they drive now
  const t = timeAt(L, start.x, start.y, Math.atan2(start.ty, start.tx)), mine = back(L, t, APART), p = poseAt(L, mine), i = trackQuery(sim, T, p.x, p.y).mi;
  Object.assign(c, { x: p.x, y: p.y, a: wayAt(L, mine), gi: i, prog: i });
  const b = createSecondCar(sim, c, T, car, { ...standing(sim, T, L, t), save });
  Object.assign(b, { taped: { L, t, v: 0, joined: false, far: 0 }, col: hex3(colorOf(b.twin, car)), pull: engineOf(b) });
  return b;
}
function standing(sim, T, L, t) { const p = poseAt(L, t); return { x: p.x, y: p.y, a: wayAt(L, t), i: trackQuery(sim, T, p.x, p.y).mi }; }

/** The player pressed RECOVER: it stands in front of them again, and leaves when they do. */
export function lineUpTaped(sim, c, T, b) {
  const { L } = b.taped, t = ahead(L, timeAt(L, c.x, c.y, c.a), APART);
  putDown(b, standing(sim, T, L, t));
  Object.assign(b.taped, { t, v: 0, joined: false, holds: true, far: 0 });
  Object.assign(b, { s: null, last: null });
}

/** me: the player, as partner.js sees them. */
export function driveTaped(sim, c, T, b, me, dt) {
  const tape = b.taped, { L } = tape, waits = c.cd > 0 || (tape.holds && !me.moved);
  if (waits) {
    const { x, y, a } = b;
    b.pedals = still();
    stepSecondCar(sim, c, b, dt);
    Object.assign(b, { x, y, a, vx: 0, vy: 0, av: 0, ro: null });
    return;
  }
  tape.holds = false;
  const now = poseAt(L, tape.t), was = Math.hypot(now.vx, now.vy);
  if (!tape.joined) { // from a standstill up to the speed of the lap, on the way of the lap
    tape.v += Math.min(b.pull(tape.v), traction(b, gripHere(sim, c, T, b)) * LEAVES) * dt;
    if (tape.v >= was) tape.joined = true;
  }
  const k = tape.joined ? 1 : tape.v / was;
  tape.t = (tape.t + dt * k) % (L.n * TICK);
  const to = poseAt(L, tape.t), v = Math.hypot(to.vx, to.vy), way = v > CREEP ? Math.atan2(to.vy, to.vx) : to.a, a = way + wrapPi(to.a - way) * k * k, d = to.d * k * k, from = b.a;
  b.pedals = { steer: to.steer * k, throttle: tape.joined ? to.gas : 1, brake: tape.joined ? to.brake : 0, hand: tape.joined && to.hand, clutch: tape.joined && to.clutch };
  stepSecondCar(sim, c, b, dt);
  const turned = wrapPi(a - from);
  Object.assign(b, { x: to.x, y: to.y, a: from + turned, vx: to.vx * k, vy: to.vy * k, av: tape.joined ? to.av : clamp(turned / dt, -3, 3), sp: v * k, ro: null });
  if (b.fronts) b.fronts = b.fronts.map(f => f - b.d46 + d); // the front wheels as they stood
  if (b.w46) b.w46.front = d;
  b.d46 = d;
  b.vsteer = d / v45Lock(b.twin);
  tape.far = tape.joined && c.v39.gap > LOST ? tape.far + dt : 0;
  if (tape.far > 4 && !tape.told) { tape.told = true; v26Sub(sim, 'RECOVER lines both cars up again where you are', '#9fd0ff', 4); }
}
