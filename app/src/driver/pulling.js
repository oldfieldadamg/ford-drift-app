// When the driver pulls the handbrake: the hand goes to the lever, pulls it for as long as the player does, and comes back to the wheel. No pictures here.
import { clamp } from '../physics/util.js';

const REACH = 0.2, BACK = 0.26, THERE = 0.94; // seconds from the wheel to the lever and back, and the share of the way at which the hand has it
const STAY = 0.12, SOON = 1; // seconds the hand stays after letting the lever down, and for which a pull waits for the other hand

/** Returns { update(d, dt, free), now: { share: of the hand's way to the lever, pull: how far that is pulled, 0 to 1 } }. d: { hand: whether the handbrake is on }. free: whether the other hand holds the wheel. */
export function createPulling() {
  const now = { share: 0, pull: 0 };
  let since = Infinity, owed = false;
  return {
    now,
    update(d, dt, free = true) {
      const hand = !!d.hand;
      if (!dt) { now.share = now.pull = hand ? 1 : 0; since = Infinity; owed = false; return now; }
      if (hand) { since = 0; owed ||= now.pull < 0.5; } else since += dt;
      if (owed && !hand && since > SOON) owed = false; // the other hand never let it go
      const called = hand || owed || now.pull > 0 || since < STAY;
      if (called && (free || now.share > 0)) now.share = Math.min(1, now.share + dt / REACH); else if (!called) now.share = Math.max(0, now.share - dt / BACK);
      now.pull = clamp(now.pull + ((hand || owed) && now.share >= THERE ? 11 : -8) * dt, 0, 1);
      if (now.pull > 0.9) owed = false; // a short tap is pulled in full as well, as soon as the hand is there
      return now;
    },
  };
}
