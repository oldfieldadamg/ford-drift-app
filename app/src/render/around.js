// The camera that turns around the truck: with a finger, the mouse or the right stick. This keeps where it looks from; camera.js puts it there. No three.js here.
import { createFingers } from '../input/fingers.js';
import { clamp } from '../physics/util.js';

/** turn: around the truck, from the way it points, in radians. up: over the ground, in radians. near: 2 is half as far away. */
export const FROM = Object.freeze({ turn: Math.PI + 0.55, up: 0.3, near: 1 }); // behind it, on the driver's side
const LOW = -0.05, HIGH = 1.35, CLOSE = 2.6, FAR = 0.55, STICK = 2.4; // STICK: radians per second

/** area: the picture. on(): is this camera in use? give(fits): the phone controls hand over a finger that landed on them just now. */
export function createAround(area, on, give = () => null) {
  const at = { ...FROM };
  const move = (turn, up) => { at.turn += turn; at.up = clamp(at.up + up, LOW, HIGH); }, bring = by => { at.near = clamp(at.near * by, FAR, CLOSE); };
  const takes = createFingers(area, on, give, { drag: (right, down) => move(right * 0.008, down * 0.005), pair: (right, down, by) => bring(by), wheel: bring });
  return {
    at,
    /** look: [right, down] of the right stick, -1 to 1. */
    stick([right, down], dt) { if (right || down) move(-right * STICK * dt, down * STICK * 0.6 * dt); },
    takes,
    begin() { Object.assign(at, FROM); },
  };
}
