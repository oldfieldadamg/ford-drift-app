// When a driver changes gear by hand: the hand goes to the lever, takes it through the gate with the clutch down, and comes back to the wheel. No pictures here.
import { clamp } from '../physics/util.js';

const REACH = 0.2, BACK = 0.3, ALONG = 0.17, ACROSS = 0.24; // seconds from the wheel to the lever and back, and through the gate within a lane or into another one
const THERE = 0.93, STAY = 0.1, START = 0.5; // the share of the way at which the hand has the knob, and how long it keeps it after a gear and after the start
const SOON = 0.28, LATEST = 1.5, FULL = 0.97; // a gearbox that shifts by itself does it at FULL revs: the hand goes there this much earlier, and gives up when nothing comes
const ease = t => t * t * (3 - 2 * t);

/**
 * gate: from levers.js. Returns { update(d, dt, free), now: { share: of the hand's way to the lever, lane, row: where the lever is, clutch: 0 to 1 } }.
 * d: { gear: 0 is reverse, revs: as a share of the redline, gas, steady: driving straight ahead, waiting: before the start, clutch: whether it is held down for another reason }. free: whether the other hand holds the wheel.
 */
export function createShifting(gate) {
  const now = { share: 0, lane: 0, row: 0, clutch: 0 };
  let gear, from = [0, 0], to = [0, 0], u = 1, stay = 0, revs, rate = 0, early = 0, tired = false;
  const through = () => (from[0] === to[0] ? ALONG : ACROSS);
  function place() {
    if (u >= 1) { [now.lane, now.row] = to; return; }
    if (from[0] === to[0]) { now.lane = to[0]; now.row = from[1] + (to[1] - from[1]) * ease(u); return; }
    now.row = u < 0.4 ? from[1] * (1 - ease(u / 0.4)) : u > 0.6 ? to[1] * ease((u - 0.6) / 0.4) : 0;
    now.lane = from[0] + (to[0] - from[0]) * ease(clamp((u - 0.25) / 0.5, 0, 1));
  }
  return {
    now,
    update(d, dt, free = true) {
      const want = gate[d.gear] ? d.gear : gear ?? 1;
      if (gear === undefined || !dt) { gear = want; from = to = gate[gear]; u = 1; now.share = d.waiting ? 1 : 0; now.clutch = d.waiting ? 1 : 0; revs = d.revs; place(); return now; }
      rate += ((d.revs - (revs ?? d.revs)) / dt - rate) * Math.min(1, 10 * dt); revs = d.revs;
      const near = d.steady && d.gas > 0.6 && !!gate[want + 1] && want > 0 && (revs > FULL || revs > 0.6 && rate > 0 && (FULL - revs) / rate < SOON);
      early = near ? early + dt : 0;
      if (early > LATEST) tired = true; else if (revs < 0.85) tired = false;
      const work = want !== gear || u < 1, called = work || d.waiting || near && !tired || stay > 0;
      if (called && (free || now.share > 0)) now.share = Math.min(1, now.share + dt / REACH); else if (!called) now.share = Math.max(0, now.share - dt / BACK);
      if (u < 1) { u = Math.min(1, u + dt / through()); if (u === 1) stay = STAY; } else stay = d.waiting ? START : Math.max(0, stay - dt);
      if (want !== gear && u >= 1 && now.share >= THERE) { gear = want; from = [now.lane, now.row]; to = gate[gear]; u = 0; tired = false; }
      place();
      const down = d.clutch || d.waiting || work && now.share > 0.45;
      now.clutch += clamp((down ? 1 : 0) - now.clutch, -dt * 7, dt * 11);
      return now;
    },
  };
}
