// Records how the player drives in Drift, so that they can keep a lap and follow it later as the lead car of a tandem run. Only the recording is here: modes/tape-lap.js cuts laps out of it, modes/taped.js drives them. docs/tandem.md, "Your own lap as the lead car".
import { wrapPi } from './util.js';
import { trackCum, trackQuery } from './track.js';

export const HZ = 20, TICK = 1 / HZ;
/** What a sample holds. u: how far along the road since the start of the run, units, laps added up. d: front wheels, rad. f: 1 handbrake, 2 clutch. */
export const PARTS = ['x', 'y', 'a', 'd', 'steer', 'gas', 'brake', 'f', 'u'];
const MOST = 20 * 60 * HZ; // samples: the last 20 minutes of a run

/** starts: where each lap began, as a sample with its fraction; breaks: samples before which the car was put somewhere else, so nothing may go across them. lost: samples that were dropped at the front. */
export const createTape = () => ({ at: Object.fromEntries(PARTS.map(k => [k, []])), n: 0, lost: 0, starts: [], breaks: [0], t: 0, next: 0, last: null, far: 0, jumps: 0 });

/** After each step of the player's car. */
export function tapeStep(sim, c, T, dt) {
  const tape = c.tape;
  if (c.cd > 0) return;
  if (tape.resetT !== c.resetT) { tape.resetT = c.resetT; if (tape.last) { tape.breaks.push(tape.lost + tape.n); tape.last = null; } }
  const inp = sim.env.input(), now = { x: c.x, y: c.y, a: c.a, d: c.d46 || 0, steer: inp.steer, gas: inp.throttle, brake: inp.brake, f: (inp.hand ? 1 : 0) + (inp.clutch ? 2 : 0) }, was = tape.last || now;
  tape.t += dt;
  for (; tape.t >= tape.next - 1e-9; tape.next += TICK) {
    const k = 1 - Math.min(1, (tape.t - tape.next) / dt), s = { f: now.f, a: was.a + wrapPi(now.a - was.a) * k };
    for (const p of ['x', 'y', 'd', 'steer', 'gas', 'brake']) s[p] = was[p] + (now[p] - was[p]) * k;
    add(sim, tape, T, s);
  }
  tape.last = now;
}

function add(sim, tape, T, s) {
  const { at } = tape, len = T.len, i = trackQuery(sim, T, s.x, s.y).mi, p = T.pts[i], t = T.tan[i], cum = trackCum(T), road = cum[i] - cum[4] + (s.x - p[0]) * t[0] + (s.y - p[1]) * t[1];
  const before = tape.n ? at.u[tape.n - 1] : 0, on = road - before, moved = on - Math.round(on / len) * len; // the shorter way round
  s.u = before + moved;
  if (Math.abs(moved) > len / 12) tape.jumps += moved; // across the grass or an open yard: as much of a lap as physics/score.js lets go
  const lap = Math.floor(s.u / len);
  if (tape.n && lap > tape.far) { tape.far = lap; tape.starts.push({ at: tape.lost + tape.n - 1 + Math.min(1, Math.max(0, (lap * len - before) / Math.max(1e-6, moved))), lap, jumps: tape.jumps }); }
  if (!tape.n) { tape.far = s.u < 0 ? -1 : lap; if (s.u >= 0 && s.u < len / 20) tape.starts.push({ at: 0, lap, jumps: 0 }); } // a run begins at the line
  for (const k of PARTS) at[k].push(s[k]);
  tape.n++;
  if (tape.n > MOST * 1.1) { const less = tape.n - MOST; for (const k of PARTS) at[k].splice(0, less); tape.n -= less; tape.lost += less; }
}
