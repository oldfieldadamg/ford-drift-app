// The Drag Strip's ground and its tires: the prepped lanes hold more than a road, and how much of it a tire gets depends on how warm it is, so a burnout pays.
// Measured figures, sources, equations and what is our own choice: docs/drag-strip.md. No three.js and nothing of the page here.
import { HEAT } from './smoke.js';
import { clamp } from './util.js';

export const STRIP = {
  prep: 1.27,              // grip of a warm tire on sprayed and rubbered lanes, against the same tire on plain asphalt
  half: 62,                // units from the middle of the strip: so far to each side it is prepped, both lanes
  best: 88, wide: 50, top: 1.1, // °C at which a road tire holds best, and the shape of the measured curve around it: grip = top + 1 - cosh((T - best) / wide)
  cold: 0.67,              // of its best grip a cold tire keeps
  ready: [74, 108],        // °C between which a tire holds almost all it can: what the readout calls good
  back: 8, creep: 0.7, room: 2.4, // m: the water box is so far behind the starting line; m/s: a car with its line lock on creeps forward while the wheels spin, by at most so many metres
  wet: 0.55, dries: 0.6,   // share of its grip a tire has in the water, and s of spinning until it has thrown it off
  rolls: 4, pulls: 3,      // m/s and m/s2: up to the line after the burnout
  let: 0.15, skip: 0.25,   // s that the pedals are let go for the burnout to be over; s of gas alone that skip it
};

/** Share of its best grip that a tire has at this temperature. Up to the best one and just past it the friction test, further up the falling line of the tire that the smoke is worked out with. */
export function holdsAt(T) {
  const S = STRIP, test = (S.top + 1 - Math.cosh((T - S.best) / S.wide)) / S.top;
  if (T <= S.best) return Math.max(S.cold, test);
  const falls = t => HEAT.grip - HEAT.fades * t;
  return Math.max(0.5, test, falls(T) / falls(S.best));
}

/** °C of each tread, front right, front left, back right, back left. */
export const treads = c => [0, 1, 2, 3].map(i => c.smoke?.tread?.[i]?.at ?? HEAT.first);
/** Which wheels a burnout turns: the back ones, or the front ones of a car with front-wheel drive. The brakes hold the others, also with all-wheel drive. */
export const spun = drive => (drive === 'fwd' ? [0, 1] : [2, 3]);
/** What to say of it: cold, good or hot. */
export const ripe = at => (at < STRIP.ready[0] ? 'cold' : at > STRIP.ready[1] ? 'hot' : 'good');
/** The temperature of the tires that a burnout warms, °C. */
export const warmth = c => { const all = treads(c), [a, b] = spun(c.dg?.drive); return (all[a] + all[b]) / 2; };

/** What the strip and their temperature do to the grip of the four tires, for road.js. Nothing off the strip, and in the rain nobody preps one. */
export function strip(sim, c) {
  const d = c.dg;
  if (!d || Math.abs(c.y - 800) > STRIP.half) return null;
  const prep = sim.save.wx.sky === 'rain' ? 1 : STRIP.prep, box = d.line && spun(sim.P.drive), wet = box ? 1 - (1 - STRIP.wet) * clamp(1 - (d.burnt || 0) / STRIP.dries, 0, 1) : 1;
  return treads(c).map((at, i) => holdsAt(at) * (box ? (box.includes(i) ? wet : 1) : prep)); // the water box itself is plain concrete
}

/** How quickly a tread cools, as a share of what it does at speed. The air takes 5 + 7 v watts from a square metre for each degree, v in m/s; standing, a little goes into the road as well. */
export const cooling = (v, roll) => clamp((5 + 7 * Math.max(Math.abs(v), Math.abs(roll) / 2)) / 110, 0.1, 1);

/**
 * The hardest pull, in g, of a car that is only a formula: the one in the other lane. go: grip of its tires on a road, holds: [front, back], what strip and warmth make of it.
 * g: { b, h, L }, front: share of the drive in front, move: how much of the drive can change axles. The weight moves back with the pull, and the axle that gives up first sets it, as in road.js.
 */
export function pullOf(go, holds, g, front, move) {
  let low = 0, high = 4;
  for (let k = 0; k < 40; k++) {
    const p = (low + high) / 2, ahead = Math.max(0.05, g.b / g.L - p * g.h / g.L), can = [go * holds[0] * ahead, go * holds[1] * (1 - ahead)];
    const ok = p * Math.max(0, front - move) <= can[0] && p * Math.max(0, 1 - front - move) <= can[1] && p <= (front > 0 ? can[0] : 0) + (front < 1 ? can[1] : 0);
    if (ok) low = p; else high = p;
  }
  return low;
}

/** What the driver asks for in the water box: what the car gets instead of the pedals, or nothing. Brake and gas together are a burnout. */
const asks = inp => inp.brake > 0 && inp.throttle > 0.1;

/** The way to the starting line. d: c.dg, with d.phase: box, roll or stage. Says what the car's own feet do meanwhile: { throttle, brake, ... } in place of the player's, or null. */
export function warmUp(d, inp, dt) {
  d.line = false;
  if (d.phase === 'box') {
    if (asks(inp)) { d.line = true; d.burnt = (d.burnt || 0) + dt; d.off = d.only = 0; return { throttle: inp.throttle, brake: 0, hand: false, steer: 0 }; }
    d.off = (d.off || 0) + dt;
    d.only = inp.throttle > 0.1 && !(inp.brake > 0) ? (d.only || 0) + dt : 0;
    if (d.burnt > 0.3 ? d.off > STRIP.let : d.only > STRIP.skip) d.phase = 'roll'; else if (!(d.burnt > 0.3)) d.burnt = 0;
  }
  return d.phase === 'stage' ? null : { throttle: 0, brake: 0, hand: false, clutch: false, steer: 0 };
}

/** Where the car is then, in metres before its place at the line. d.to: that distance, d.v: m/s. */
export function moves(d, spins, dt) {
  const S = STRIP;
  if (d.phase === 'box') {
    const v = d.line && spins && S.back - d.to < S.room ? S.creep : 0;
    d.v += (v - d.v) * Math.min(1, dt / 0.2); d.to -= d.v * dt;
  } else {
    d.v = Math.min(d.v + S.pulls * dt, S.rolls, Math.sqrt(2 * S.pulls * Math.max(d.to, 0)) + 0.05); d.to -= d.v * dt;
    if (d.to <= 0.005) { d.to = d.v = 0; d.phase = 'stage'; }
  }
}
