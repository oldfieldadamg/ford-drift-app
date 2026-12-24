// How a car stands on hills and ramps: each wheel on the ground under it. Only for drawing; the driving has its own, simpler height. No three.js here.
import { lifted } from '../physics/jumps.js';
import { terrainAt } from '../physics/terrain.js';

const TRAVEL = 2; // how far a wheel moves in its arch, up or down
const HANGS = 0.15; // a wheel this far off the ground hangs in the air: on moguls one often does while the others stand
const LET_GO = 8; // per second: how fast a car goes over from flying to standing, and back
const DRAWN = 0.3; // the picture of the ground lies this much higher than the ground itself
export const onHills = track => !!(track.elev || track.feat?.length || track.surf === 'dirt'); // level dirt gives way under the wheels

/** Where the wheels of a car model touch the ground: { front, back, half }, along the car and to each side of its middle. */
export function feetOf(wheels, len = 48, wid = 22) {
  const mean = (list, of) => list.reduce((sum, w) => sum + of(w), 0) / list.length;
  const front = (wheels || []).filter(w => w.x > 0), back = (wheels || []).filter(w => w.x <= 0);
  if (!front.length || !back.length) return { front: len * 0.3, back: -len * 0.3, half: wid * 0.4 };
  return { front: mean(front, w => w.x), back: mean(back, w => w.x), half: mean(wheels, w => Math.abs(w.z)) || wid * 0.4 };
}

/** The plane under four wheels. Returns { z: height under the car's middle, gp: nose up, gr: right side up, twist: how much higher than the plane the ground is at front left and back right, and lower at the other two, at: hint for the next call }. wheels: of the physics, for those that hang in the air. */
export function standOn(track, x, y, a, { front, back, half }, hint, wheels) {
  const ca = Math.cos(a), sa = Math.sin(a), at = terrainAt(track, x, y, hint).i, h = (f, s, i) => terrainAt(track, x + ca * f - sa * s, y + sa * f + ca * s, at).h + (wheels?.[i].gap > HANGS ? wheels[i].gap : 0) - (wheels?.[i].deep || 0);
  const fl = h(front, -half, 1), fr = h(front, half, 0), bl = h(back, -half, 3), br = h(back, half, 2), rise = (fl + fr - bl - br) / 2 / (front - back);
  return { z: (fl + fr + bl + br) / 4 - rise * (front + back) / 2, gp: Math.atan(rise), gr: Math.atan((fr + br - fl - bl) / 4 / half), twist: Math.max(-TRAVEL, Math.min(TRAVEL, (fl + br - fr - bl) / 4)), at };
}

/** For the player's car: puts a pose from readPose() on the ground, after each step. As soon as one axle is up the physics decides, or the nose would dip when a car leaves a ramp. */
export function createStance() {
  let down = 1, off = { z: 0, gp: 0 }; // down: 1 on its wheels, 0 flying, for the tilt to the side. off: how far the drawn car was from the physics when it last stood
  return {
    settle(pose, state, track, feet, dt) {
      if (state.crawl) { down = 1; off = { z: 0, gp: 0 }; pose.z += DRAWN; pose.twist = 0; return; } // crawler.js knows where the body and every wheel are
      if (!onHills(track)) return;
      const up = state.air || lifted(state);
      down = state.z == null ? 1 : Math.max(0, Math.min(1, down + (up ? -1 : 1) * LET_GO * dt)); // no height yet: a car that was only put there
      const on = standOn(track, state.x, state.y, state.a, feet, state.gi, state.wheels), fade = Math.exp(-LET_GO * dt);
      if (state.z == null) pose.gh = on.z;
      off = up ? { z: off.z * fade, gp: off.gp * fade } : { z: on.z - pose.z, gp: on.gp - pose.gp };
      pose.z += off.z;
      pose.gp += off.gp;
      pose.gr -= (on.gr + pose.gr) * down;
      pose.twist = on.twist * down;
    },
  };
}
