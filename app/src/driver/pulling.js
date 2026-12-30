// When a driver who drifts pulls the handbrake: the hand goes to its lever, pulls it, and stays there while the wheel still flies, as in the films in docs/driver.md. No pictures here.
import { clamp } from '../physics/util.js';

const REACH = 0.17, BACK = 0.3, THERE = 0.94; // seconds from the wheel to the lever and back, and the share of the way at which the hand has it
const STAY = 0.7, LONGEST = 2.4, BUSY = 3; // seconds the hand stays after a pull, and at most as long as the wheel turns faster than BUSY (radians a second)

/** Returns { update(d, dt, free), now: { share: of the hand's way to the lever, pull: how far that is pulled, 0 to 1 } }. d: { drift, hand: whether the handbrake is on, wheel: how far the steering wheel is turned, in radians }. free: whether the other hand holds the wheel. */
export function createPulling() {
  const now = { share: 0, pull: 0 };
  let since = Infinity, busy = 0, was, owed = false;
  return {
    now,
    update(d, dt, free = true) {
      const hand = !!d.drift && !!d.hand;
      if (!dt || !d.drift) { now.share = hand ? 1 : 0; now.pull = now.share; since = Infinity; busy = 0; was = d.wheel; owed = false; return now; }
      busy += (Math.abs(d.wheel - (was ?? d.wheel)) / dt - busy) * Math.min(1, 6 * dt); was = d.wheel;
      if (hand) { since = 0; owed ||= now.pull < 0.5; } else since += dt;
      const called = hand || owed || since < STAY || since < LONGEST && busy > BUSY;
      if (called && (free || now.share > 0)) now.share = Math.min(1, now.share + dt / REACH); else if (!called) now.share = Math.max(0, now.share - dt / BACK);
      if (owed && !hand && since > 1) owed = false; // the other hand never let it go
      const pulls = (hand || owed) && now.share >= THERE;
      now.pull = clamp(now.pull + (pulls ? 11 : -7) * dt, 0, 1);
      if (now.pull > 0.9) owed = false; // a short tap is pulled in full as well, as soon as the hand is there
      return now;
    },
  };
}
