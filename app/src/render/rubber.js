// Black lines on asphalt outside Drift, one for each wheel, as dark as the work its sliding rubber does on every metre of road (feel.rub in physics/road.js). With ABS that rises and falls with the brake pressure, so the lines come and go. No three.js here.
import { elevAt } from '../physics/terrain.js';

const CLEAN = 0.12, FULL = 0.35, DARK = 0.5; // work that leaves nothing you can see, how much more makes a line nearly black, and how black that is. By eye: a locked wheel does about 1, ABS 0.05 to 0.4
const STEP = 3, FAR = 40; // game units: length of a piece

export const darkness = work => (work > CLEAN ? DARK * (1 - Math.exp((CLEAN - work) / FULL)) : 0);

export function createRubber(add) {
  let last = [];
  return {
    clear() { last = []; },
    /** After each step of the physics. feet: from createCar(), [{ x, z, half, of }]. */
    lay(pose, state, track, feet) {
      const rub = state.feel?.rub;
      if (!rub || !feet || state.air || state.ro) { last = []; return; }
      const c = Math.cos(pose.a), s = Math.sin(pose.a);
      for (const w of feet) {
        const i = w.of, x = pose.x + w.x * c - w.z * s, y = pose.y + w.x * s + w.z * c, dark = darkness(rub[i]), was = last[i];
        const far = was ? Math.hypot(x - was.x, y - was.y) : Infinity;
        if (was && far < STEP) { was.next = Math.max(was.next, dark); continue; }
        const now = Math.max(dark, was && far < FAR ? was.next : 0), z = track.elev ? elevAt(track, x, y) : 0;
        if (far < FAR && (now > 0.004 || was.dark > 0.004)) add({ x0: was.x, y0: was.y, z0: was.z, x1: x, y1: y, z1: z, from: was.dark, alpha: now, half: w.half });
        last[i] = { x, y, z, dark: now, next: 0 };
      }
    },
  };
}
