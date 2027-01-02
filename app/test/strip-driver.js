// The way to the starting line of the Drag Strip for tests that are about something else: without a burnout, or with one until the tires are this warm.
import { warmth } from '../src/physics/burnout.js';

/** What to press now, or nothing once the car stands at the line. to: °C. */
export function toTheLine(c, to = 0) {
  const { phase } = c.dg;
  if (phase === 'stage') return null;
  const hot = warmth(c) >= to;
  return { throttle: phase === 'box' && (!to || !hot) ? 1 : 0, brake: phase === 'box' && !hot ? 1 : 0, steer: 0 };
}
