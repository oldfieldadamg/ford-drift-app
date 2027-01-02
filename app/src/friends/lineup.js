// Everybody behind each other at the start of the drift line, as a tandem train, and off together at the same moment. Nobody is ever put down where another car stands.
import { driveLine, lineAt, nearest, startOf } from '../modes/drift-plan.js';
import { standAt } from '../physics/session.js';

export const APART = 130; // units between the middles of two cars, as modes/partner.js has them
export const CLEAR = 90; // units, 9 m: whoever is put down closer than this to another car goes further back

const onLine = (line, s) => { const p = lineAt(line, s); return { x: p.x, y: p.y, a: Math.atan2(p.ty, p.tx), i: Math.floor(line.at[p.i]) }; };
/** Where car number k of the train stands: { x, y, a, i }. */
export function placeIn(T, k) {
  const line = driveLine(T);
  return onLine(line, startOf(T, line) + (1 - k) * APART);
}
/** The same, or the next place behind it where none of the others stands. others: [{ x, y }]. s: on the line, in place of k. */
export function freePlace(T, others, { k = 0, s }) {
  const line = driveLine(T), from = s ?? startOf(T, line) + (1 - k) * APART;
  for (let i = 0; i < 40; i++) { const p = onLine(line, from - i * APART / 2); if (others.every(o => Math.hypot(o.x - p.x, o.y - p.y) >= CLEAR)) return p; }
  return onLine(line, from);
}
function put(sim, p) { standAt(sim, sim.G, [p.x, p.y, p.a], p.i); sim.G.prog = p.i; }

/** Puts the player's car at its place in the train. go: s until GO. */
export function lineUp(sim, k, go) {
  const c = sim.G;
  put(sim, placeIn(sim.TRACK_DEFS[c.track], k));
  Object.assign(c, { cd: Math.max(0.01, go), cdN: Math.ceil(go), resetT: sim.env.now() });
}
/** For somebody who comes in without a line-up: behind those who are there. */
export function comeIn(sim, k, others) { put(sim, freePlace(sim.TRACK_DEFS[sim.G.track], others, { k })); }
/** After RECOVER: further back on the line, if the car was put down on top of another one. */
export function stepBack(sim, others) {
  const c = sim.G, T = sim.TRACK_DEFS[c.track];
  if (others.some(o => Math.hypot(o.x - c.x, o.y - c.y) < CLEAR)) put(sim, freePlace(T, others, { s: nearest(driveLine(T), c.x, c.y) }));
}
