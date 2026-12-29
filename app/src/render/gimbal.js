// The camera shots behind the start screen: slow and steady, as from a gimbal walked round the car. No three.js here.
import { clamp } from '../physics/util.js';

const RAD = Math.PI / 180;
/** Seconds of one shot of ROUNDS. */
export const SHOT = 8;
/**
 * Short moves, for the three to five seconds before and after a run.
 * eye, at: where the camera goes from and to, and what it looks at: [ahead of the car's middle, up, to its right], in car lengths, up in car heights.
 * wide: how many degrees fill the width of the free part of the screen, tall: how many its height, whichever needs the longer way.
 */
export const SHOTS = [
  { eye: [[1.0, 0.5, 0.62], [0.72, 0.62, 0.95]], at: [[0.12, 0.42, 0], [0.02, 0.42, 0]], wide: 50, tall: 26 }, // past the nose, low
  { eye: [[0.42, 0.62, 0.72], [-0.5, 0.72, 0.8]], at: [[0.22, 0.45, 0.1], [-0.18, 0.48, 0.1]], wide: 54, tall: 31 }, // along the flank
  { eye: [[-1.02, 0.45, -0.42], [-0.9, 1.35, -0.72]], at: [[-0.1, 0.45, 0], [-0.04, 0.38, 0]], wide: 50, tall: 28 }, // up behind the tail
  { eye: [[0.86, 0.75, -0.18], [0.8, 0.55, -0.56]], at: [[0.3, 0.45, -0.04], [0.24, 0.42, -0.1]], wide: 42, tall: 24 }, // across the headlights
  { eye: [[-0.62, 1.9, 1.0], [0.3, 1.5, 1.14]], at: [[-0.02, 0.35, 0], [0.04, 0.4, 0]], wide: 50, tall: 28 }, // round it, from above
];
/**
 * Longer ones, for the start screen: about 70 degrees round the car in each. Nine degrees a second is calm; two and a half looked like a picture that stands still on a phone (Adam, Dec 28).
 * round: instead of eye, [degrees round the car from its nose to its right, how far from its middle in car lengths, up in car heights].
 */
export const ROUNDS = [
  { round: [[2, 1.32, 0.5], [74, 1.12, 0.75]], at: [[0.14, 0.42, 0], [0, 0.42, 0]], wide: 50, tall: 26 }, // past the nose, low
  { round: [[48, 1.14, 0.55], [124, 1.06, 0.95]], at: [[0.2, 0.45, 0.05], [-0.18, 0.46, 0.05]], wide: 54, tall: 31 }, // along the flank
  { round: [[214, 1.24, 0.45], [146, 1.12, 1.45]], at: [[-0.1, 0.45, 0], [-0.04, 0.38, 0]], wide: 52, tall: 28 }, // round the tail and up
  { round: [[12, 1.18, 0.85], [-58, 1.08, 0.5]], at: [[0.2, 0.45, 0], [0.06, 0.42, 0]], wide: 50, tall: 26 }, // across the headlights
  { round: [[142, 1.4, 2.3], [66, 1.2, 1.1]], at: [[-0.02, 0.35, 0], [0.04, 0.4, 0]], wide: 50, tall: 28 }, // round it and down, from above
];
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/**
 * What renderer.draw() takes. shot: one of SHOTS or ROUNDS, share: how far it is, 0 to 1. pose: from pose.js. size: { len, h } of the car.
 * box: the free part of the screen, { left, top, width, height }, where the car is to be seen; screen: { width, height }.
 */
export function filmed(shot, share, pose, { len, h }, box, screen) {
  const t = clamp(share, 0, 1), k = 0.75 * t + 0.25 * ease(t); // hardly any change of speed: the cut comes while it moves
  const c = Math.cos(pose.a), s = Math.sin(pose.a), place = ([x, y, z]) => [pose.x + (c * x - s * z) * len, pose.z + y * h, pose.y + (s * x + c * z) * len];
  const eye = shot.round ? (([turn, far, up]) => [Math.cos(turn * RAD) * far, up, Math.sin(turn * RAD) * far])(mix(...shot.round, k)) : mix(...shot.eye, k);
  const perPixel = Math.max(2 * Math.tan(shot.wide / 2 * RAD) / Math.max(60, box.width), 2 * Math.tan(shot.tall / 2 * RAD) / Math.max(60, box.height));
  return {
    eye: place(eye), target: place(mix(...shot.at, k)), fov: clamp(2 * Math.atan(perPixel * screen.height / 2) / RAD, 12, 100),
    near: 2, // from so low the ground begins close by
    aside: [box.left + box.width / 2 - screen.width / 2, box.top + box.height / 2 - screen.height / 2],
  };
}
