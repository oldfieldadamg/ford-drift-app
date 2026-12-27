// The camera shots behind the start screen: slow and steady, as from a gimbal walked round the car. No three.js here.
import { clamp } from '../physics/util.js';

const RAD = Math.PI / 180;
/** Seconds of one shot. */
export const SHOT = 8;
/**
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
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/**
 * What renderer.draw() takes. shot: one of SHOTS, share: how far it is, 0 to 1. pose: from pose.js. size: { len, h } of the car.
 * box: the free part of the screen, { left, top, width, height }, where the car is to be seen; screen: { width, height }.
 */
export function filmed(shot, share, pose, { len, h }, box, screen) {
  const t = clamp(share, 0, 1), k = 0.75 * t + 0.25 * ease(t); // hardly any change of speed: the cut comes while it moves
  const c = Math.cos(pose.a), s = Math.sin(pose.a), place = ([x, y, z]) => [pose.x + (c * x - s * z) * len, pose.z + y * h, pose.y + (s * x + c * z) * len];
  const perPixel = Math.max(2 * Math.tan(shot.wide / 2 * RAD) / Math.max(60, box.width), 2 * Math.tan(shot.tall / 2 * RAD) / Math.max(60, box.height));
  return {
    eye: place(mix(...shot.eye, k)), target: place(mix(...shot.at, k)), fov: clamp(2 * Math.atan(perPixel * screen.height / 2) / RAD, 12, 100),
    near: 2, // from so low the ground begins close by
    aside: [box.left + box.width / 2 - screen.width / 2, box.top + box.height / 2 - screen.height / 2],
  };
}
