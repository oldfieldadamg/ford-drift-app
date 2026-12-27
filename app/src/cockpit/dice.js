// The dice on the mirror: two pendulums that feel the car pull. The live game's v32Dice. Moves with every step of the physics, so that a slow frame never jolts them.
import { clamp } from '../physics/util.js';

export function createDice() {
  let dice, run, before, pullX, pullZ;
  return {
    /** Two of { L: length of the string, f, s: angles forward and sideways, sp: turn }. */
    get dice() { return dice; },
    /** c: sim.state. ahead, across: the car's axes [x, height, y]. shake: of the camera, after a hit. */
    step(dt, c, ahead, across, shake = 0) {
      if (run !== c) { run = c; dice = [{ L: 1, f: 0, s: 0, vf: 0, vs: 0, sp: 0 }, { L: 1.35, f: 0, s: 0, vf: 0, vs: 0, sp: 1.3 }]; before = [c.vx, c.vy]; pullX = pullZ = 0; }
      const h = Math.max(dt, 1 / 240), dx = c.vx - before[0], dy = c.vy - before[1], soft = v => clamp(v / h * 0.4, -900, 900); // the cars pull 3 to 5 g; the dice feel a share of it
      before = [c.vx, c.vy];
      pullX += (soft(dx * ahead[0] + dy * ahead[2]) - pullX) * Math.min(1, 18 * dt);
      pullZ += (soft(dx * across[0] + dy * across[2]) - pullZ) * Math.min(1, 18 * dt);
      const g = 98 + (c.air ? -60 : 0) + (shake > 0.15 ? shake * 80 : 0), n = Math.max(1, Math.ceil(dt / 0.004)), t = dt / n;
      for (const d of dice) for (let k = 0; k < n; k++) {
        d.vf += (-(g / d.L) * Math.sin(d.f) - (pullX / d.L) * Math.cos(d.f) - 0.9 * d.vf) * t;
        d.vs += (-(g / d.L) * Math.sin(d.s) - (pullZ / d.L) * Math.cos(d.s) - 0.9 * d.vs) * t;
        d.f = clamp(d.f + d.vf * t, -1.25, 1.25);
        d.s = clamp(d.s + d.vs * t, -1.25, 1.25);
        if (Math.abs(d.f) >= 1.25) d.vf *= -0.3;
        if (Math.abs(d.s) >= 1.25) d.vs *= -0.3;
        d.sp += (d.vs * 0.6 + d.vf * 0.25) * t;
      }
    },
  };
}
