// How a car stands on hills and ramps: each wheel on the ground under it. Only for drawing; the driving has its own, simpler height. No three.js here.
import { terrainAt } from '../physics/terrain.js';

const TRAVEL = 2; // how far a wheel moves in its arch, up or down
const LET_GO = 8; // per second: how fast a car goes over from flying to standing, and back
export const onHills = track => !!(track.elev || track.feat?.length);

/** Where the wheels of a car model touch the ground: { front, back, half }, along the car and to each side of its middle. */
export function feetOf(wheels, len = 48, wid = 22) {
  const mean = (list, of) => list.reduce((sum, w) => sum + of(w), 0) / list.length;
  const front = (wheels || []).filter(w => w.x > 0), back = (wheels || []).filter(w => w.x <= 0);
  if (!front.length || !back.length) return { front: len * 0.3, back: -len * 0.3, half: wid * 0.4 };
  return { front: mean(front, w => w.x), back: mean(back, w => w.x), half: mean(wheels, w => Math.abs(w.z)) || wid * 0.4 };
}

/** The plane under four wheels. Returns { z: height under the car's middle, gp: nose up, gr: right side up, twist: how much higher than the plane the ground is at front left and back right, and lower at the other two, at: hint for the next call }. */
export function standOn(track, x, y, a, { front, back, half }, hint) {
  const ca = Math.cos(a), sa = Math.sin(a), at = terrainAt(track, x, y, hint).i, h = (f, s) => terrainAt(track, x + ca * f - sa * s, y + sa * f + ca * s, at).h;
  const fl = h(front, -half), fr = h(front, half), bl = h(back, -half), br = h(back, half), rise = (fl + fr - bl - br) / 2 / (front - back);
  return { z: (fl + fr + bl + br) / 4 - rise * (front + back) / 2, gp: Math.atan(rise), gr: Math.atan((fr + br - fl - bl) / 4 / half), twist: Math.max(-TRAVEL, Math.min(TRAVEL, (fl + br - fr - bl) / 4)), at };
}

/** For the player's car: puts a pose from readPose() on the ground, after each step. In the air the physics decides. */
export function createStance() {
  let down = 1; // 1: on its wheels, 0: flying
  return {
    settle(pose, state, track, feet, dt) {
      if (!onHills(track)) return;
      down = state.z == null ? 1 : Math.max(0, Math.min(1, down + (state.air ? -1 : 1) * LET_GO * dt)); // no height yet: a car that was only put there
      const on = standOn(track, state.x, state.y, state.a, feet, state.gi), mix = (from, to) => from + (to - from) * down;
      if (state.z == null) pose.gh = on.z;
      pose.z = mix(pose.z, on.z);
      pose.gp = mix(pose.gp, on.gp);
      pose.gr = mix(pose.gr, -on.gr);
      pose.twist = on.twist * down;
    },
  };
}
