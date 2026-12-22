// Camera maths without three.js. Distances are game units (10 = 1 m); points are [x, height, z].
import { clamp, wrapPi } from '../physics/util.js';

const RAD = Math.PI / 180;
// id is the number the live game stores in the player's save.
export const CAMERAS = [
  { id: 0, name: 'CHASE', dist: 142, h: 106, look: 44, fov: 60, pull: 0.06 },
  { id: 4, name: 'CLOSE CHASE', dist: 58, h: 22, look: 38, fov: 64, pull: 0.03, close: true },
];

/**
 * Moves the camera one frame on.
 * cam   { yaw, shake, fov }: kept between frames. The physics sets yaw on a reset and shake on a hit
 * car   pose from pose.js, plus len and h (car size), maxSpeed and boosting
 * view  { camera: one of CAMERAS, zoom, time (seconds), random }
 */
export function moveCamera(cam, car, view, dt) {
  const { camera, time = 0, random = Math.random } = view, close = !!camera.close;
  const zoom = (view.zoom || 1) / clamp((car.len || 52) / 52, 0.8, 2.2);
  let want = car.a; // look partly where the car is going, not only where it points
  if (car.sp > 70) want += wrapPi(Math.atan2(car.vy, car.vx) - car.a) * 0.55;
  cam.yaw += wrapPi(want - cam.yaw) * Math.min(1, 3.4 * dt);
  const fov = (camera.fov + clamp(car.sp / car.maxSpeed, 0, 1.2) * 9 + (car.boosting ? 6 : 0)) * RAD;
  if (!cam.fov) cam.fov = camera.fov * RAD;
  cam.fov += (fov - cam.fov) * Math.min(1, 4 * dt);

  const cos = Math.cos(cam.yaw), sin = Math.sin(cam.yaw), roof = close ? car.h || 14 : 0;
  const dist = (camera.dist + car.sp * camera.pull) / zoom;
  const height = (close ? Math.max(camera.h, roof * 1.45) : camera.h) / Math.sqrt(zoom); // close: just above the roof
  const ground = car.gh + (car.z - car.gh) * 0.75;
  const eye = [car.x - cos * dist, height + ground, car.y - sin * dist];
  const target = [car.x + cos * camera.look, (close ? Math.max(7, roof * 0.75) : 7) + ground, car.y + sin * camera.look];
  if (cam.shake > 0.01) { eye[1] -= cam.shake * 6 * Math.sin(time * 50); cam.shake *= Math.exp(-dt * 7); }
  if (car.boosting) { eye[0] += (random() - 0.5) * 1.6; eye[1] += (random() - 0.5) * 1.2; }
  return { eye, target, fov: cam.fov / RAD };
}
