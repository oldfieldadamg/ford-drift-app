// What the wheels throw does not fly through the car: earth and stones that would come up under the floor hit it and drop. Only for the eye.
import { ONE_G } from './terrain.js';
import { clamp, lerp } from './util.js';

const FLOOR = [2.2, 5.4], HIGH = 19; // units above the ground: the floor of a car and of a truck, and the roof of a truck
const LOOKS = 8; // so many places on its way are looked at

/** lump: a "clod" event with its slope, up: how far above the ground it starts. Returns the same lump, slower on its way up if the car is in the way. c: the run (sim.G), truck: 0 for a car to 1, as in tyreOf() of soil.js. */
export function underBody(c, lump, up, truck) {
  const { slope: [toX, toY] } = lump, rise = lump.vh - toX * lump.vx - toY * lump.vy, over = lerp(...FLOOR, truck) - up;
  if (!(over > 0) || rise <= 0 || rise * rise <= 2 * ONE_G * over) return lump; // it does not come that high
  const ca = Math.cos(c.a), sa = Math.sin(c.a), dx = lump.x - c.x, dy = lump.y - c.y, vx = lump.vx - c.vx, vy = lump.vy - c.vy, root = Math.sqrt(rise * rise - 2 * ONE_G * over);
  const from = (rise - root) / ONE_G, to = (rise + root) / ONE_G, half = ((c.car?.len) || 52) / 2, side = ((c.car?.wid) || 22) / 2;
  for (let k = 0; k <= LOOKS; k++) { // while it is above the height of the floor
    const t = from + (to - from) * k / LOOKS, x = dx + vx * t, y = dy + vy * t;
    if (Math.abs(ca * x + sa * y) > half || Math.abs(ca * y - sa * x) > side || rise * t - ONE_G / 2 * t * t > HIGH - up) continue;
    const less = Math.sqrt(2 * ONE_G * over), vh = less + toX * lump.vx + toY * lump.vy;
    return { ...lump, vh, land: clamp((less + Math.sqrt(less * less + 2 * ONE_G * up)) / ONE_G, 0.05, 4) };
  }
  return lump;
}
