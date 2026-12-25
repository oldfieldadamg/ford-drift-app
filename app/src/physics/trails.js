// The trails of the off-road park (T.park, see park.js) in a run: what the player is told on the way in, and how long it took when a trail was driven from end to end.
// The Meadow Loop is the track's own lap, so its time comes from score.js. A round (closed) counts from its start, in either direction.
import { toast, v26Sub } from './events.js';

const METRE = 10.17, GATES = 8; // a trail counts when the truck came past each of so many places on it
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

/** The Surface Lab: says what the truck stands on, and the grip that the real ground has. */
function lab(sim, c, T, now) {
  const strip = T.park.strip(c.x, c.y);
  if (strip?.id === now.strip) return;
  now.strip = strip?.id;
  if (!strip) return;
  toast(sim, strip.name.toUpperCase(), '#ffc83d');
  v26Sub(sim, strip.sign ? strip.real : `Grip ${strip.grip.toFixed(2)}. ${strip.real}`, '#cfe3ff', 5);
}

export function trailStep(sim, c, T, dt) {
  const now = c.trail ||= { id: null, seen: null, t: 0, gates: 0, share: 0 }, { trail, s, d } = T.park.near(c.x / METRE, c.y / METRE);
  now.t += dt;
  lab(sim, c, T, now);
  if (!trail || d > trail.half + 1) return;
  if (now.id !== trail.id) {
    if (now.id || !trail.lap) { // not at the start of a run, on the loop
      toast(sim, trail.name.toUpperCase(), trail.colour);
      v26Sub(sim, `Rated ${trail.rated} of 10. ${trail.hint}`, '#cfe3ff', 4);
    }
    now.id = trail.id; now.gates = 0;
    if (!trail.lap) now.t = 0;
  }
  now.share = s / trail.length;
  if (trail.lap) return;
  now.gates |= 1 << Math.min(GATES - 1, Math.floor(s / trail.length * GATES));
  if (now.gates === (1 << GATES) - 1 && (s < 8 || s > trail.length - 8)) {
    toast(sim, `${trail.name.toUpperCase()} DONE`, '#7fe08a');
    v26Sub(sim, `${clock(now.t)} from end to end`, '#7fe08a', 5);
    now.gates = 0; now.t = 0;
  }
}
