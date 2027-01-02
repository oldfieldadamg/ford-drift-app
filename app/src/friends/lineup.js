// Everybody behind each other at the start of the drift line, as a tandem train, and off together at the same moment.
import { driveLine, lineAt, startOf } from '../modes/drift-plan.js';
import { standAt } from '../physics/session.js';

export const APART = 130; // units between the middles of two cars, as modes/partner.js has them

/** Where car number k of the train stands: { x, y, a, i }. */
export function placeIn(T, k) {
  const line = driveLine(T), p = lineAt(line, startOf(T, line) + (1 - k) * APART);
  return { x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), i: Math.floor(line.at[p.i]) };
}
/** Puts the player's car there. go: s until GO. */
export function lineUp(sim, k, go) {
  const c = sim.G, p = placeIn(sim.TRACK_DEFS[c.track], k);
  standAt(sim, c, [p.x, p.y, p.a], p.i);
  Object.assign(c, { prog: p.i, cd: go, cdN: Math.ceil(go), resetT: sim.env.now() });
}
