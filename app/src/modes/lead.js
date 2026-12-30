// The other car drives ahead: a run the player can follow, as Formula Drift asks of the lead car. docs/tandem.md.
import { moveDriftCar } from './drift-car.js';
import { drift, lineAt, speedAt, steer } from './drift-plan.js';
import { toast } from '../physics/events.js';
import { ONE_G } from '../physics/terrain.js';
import { clamp, lerp } from '../physics/util.js';

const M = 10.17; // units in a meter
export const LEAD = {
  late: [0.25, 0.55], // s after GO: how quickly the driver leaves. Formula Drift gives them two counts
  launch: 0.88,       // share of the push the car has: the player can stay with it
  easy: 0.8, usual: 0.9, hard: 0.985, // pace, as a share of the speed its tires allow: for a player who lost touch, who follows, and who sits on its door
  near: 5 * M, far: 45 * M, // between these distances it goes from hard to easy
  lost: 150 * M,      // further back it waits at the start line
  go: 38 * M,         // and drives off again when the player is this close
};

export function startLead(sim, b) {
  const r = sim.env.random;
  Object.assign(b, { late: lerp(...LEAD.late, r()), pace: LEAD.usual, waves: [r() * 6, r() * 6, r() * 6], waitAt: 0, side: b.off, sideV: 0, sideA: 0 });
}

/** gap: how far the player is behind, units along the road. fast: the player's speed along it. */
export function driveLead(sim, c, line, b, plan, mu, dt, { gap, fast }) {
  if (c.cd > 0) return moveDriftCar(sim, b, mu, { along: 0, across: 0, beta: 0 }, dt);
  b.late -= dt;
  if (b.late > 0) return moveDriftCar(sim, b, mu, { along: 0, across: 0, beta: 0 }, dt);
  const { s } = b;
  if (b.state === 'go' && gap > LEAD.lost) { b.state = 'wait'; b.waitAt = line.start + Math.ceil((s - line.start + 0.5 * b.v * b.v / (0.4 * ONE_G)) / line.len) * line.len - 1.5 * M; }
  const run = Math.max(0, fast * fast - b.v * b.v) / (2 * 0.5 * ONE_G); // what the player needs to slow down behind a car that starts from a standstill
  if (b.state === 'wait' && gap < LEAD.go + run) { b.state = 'go'; b.late = 0; b.bite = 0; toast(sim, 'LEAD CAR: GO', '#9fd0ff'); }
  // Pace follows the player slowly, so nobody sees it.
  const close = clamp((gap - LEAD.near) / (LEAD.far - LEAD.near), 0, 1), pace = close < 0.25 ? lerp(LEAD.hard, LEAD.usual, close * 4) : lerp(LEAD.usual, LEAD.easy, (close - 0.25) / 0.75);
  b.pace += (pace - b.pace) * Math.min(1, dt / 2);
  const [u, w, z] = b.waves, t = b.t = (b.t || 0) + dt, sway = Math.sin(t * 0.7 + u) + 0.6 * Math.sin(t * 1.7 + w); // nobody drives two laps the same
  const waits = b.state === 'wait', room = line.half - 20, goal = waits && b.waitAt - s < 60 * M ? room * 0.7 : sway * 3;
  drift(b, goal, 1.4, b.v, dt);
  const across = steer(line, b, b), next = speedAt(line, plan, b.s + b.v * 0.12), v = next.v * b.pace;
  let along = next.a * b.pace * b.pace + (v - b.v) / 0.45;
  if (waits) along = Math.min(along, stopAt(b, b.waitAt - b.s));
  // Straight ahead it uses most of what its engine has, no more.
  along = Math.min(along, b.straight * LEAD.launch);
  const { angle } = b.p, on = waits ? clamp((b.waitAt - b.s) / (40 * M) - 0.5, 0, 1) : 1, soon = lineAt(line, b.s + b.v * 0.1).angle, set = clamp((b.v - 70) / 90, 0, 1) * on;
  b.want = { along, across, beta: soon * set * (1 + 0.04 * Math.sin(t * 1.3 + z)), betaV: (soon - angle) / 0.1 * set };
  moveDriftCar(sim, b, mu, b.want, dt);
}

/** Slows down evenly, to stand after `left` units. */
export function stopAt(b, left) {
  if (left < 3) return b.v > 0 ? -0.4 * ONE_G : 0;
  const need = b.v * b.v / (2 * left);
  return need > 0.3 * ONE_G ? -need : Infinity;
}
