// Camera maths without three.js. Distances are game units (10 = 1 m); points are [x, height, z].
import { clamp, wrapPi } from '../physics/util.js';

const RAD = Math.PI / 180;
// id is the number the live game stores in the player's save.
export const CAMERAS = [
  { id: 0, name: 'CHASE', dist: 142, h: 106, look: 44, fov: 60, pull: 0.06 },
  { id: 1, name: 'HIGH', dist: 135, h: 270, look: 60, fov: 56, pull: 0.06 },
  { id: 2, name: 'TOP-DOWN', h: 560, fov: 50, top: true },
  { id: 5, name: 'DRONE', dist: 150, h: 58, look: 30, fov: 58, pull: 0.06, side: 62 }, // new: the live game has no such camera, only a drone you can see
  { id: 3, name: 'COCKPIT', fov: 70, cockpit: true },
  { id: 4, name: 'CLOSE CHASE', dist: 58, h: 22, look: 38, fov: 64, pull: 0.03, close: true },
];
const DEFAULTS = { camDr: 0, camGr: 4 };
/** Drift and the other modes each remember their own camera, under the live game's names. */
export const cameraKey = mode => (mode === 'drift' ? 'camDr' : 'camGr');
/** The saved camera. */
export function savedCamera(opts, mode) {
  const key = cameraKey(mode), byId = id => CAMERAS.find(c => c.id === id);
  return byId(opts[key]) || byId(DEFAULTS[key]);
}
export const nextCamera = camera => CAMERAS[(CAMERAS.indexOf(camera) + 1) % CAMERAS.length];

/**
 * Moves the camera one frame on.
 * cam   { yaw, shake, fov, drone }: kept between frames. The physics sets yaw on a reset and shake on a hit
 * car   pose from pose.js, plus len and h (car size), maxSpeed and boosting
 * view  { camera: one of CAMERAS, zoom, time (seconds), random, hills }
 * seat  (cam, car, dt) => { eye, target, up }: the driver's eyes, for COCKPIT. From cockpit/cockpit.js
 * hills { height(x, y), wall(x, height, y): is this point inside a wall }, only on tracks with hills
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

  if (camera.cockpit) {
    const { eye, target, up } = view.seat(cam, car, dt);
    shake(cam, eye, car, time, random, dt, 0.25);
    return { eye, target, up, fov: cam.fov / RAD, head: cam.head, inside: true };
  }
  if (camera.top) {
    const under = view.hills ? car.gh : 0, eye = [car.x, under + camera.h / zoom, car.y + 0.01];
    shake(cam, eye, car, time, random, dt);
    return { eye, target: [car.x + car.vx * 0.15, under, car.y + car.vy * 0.15], up: [0, 0, -1], fov: cam.fov / RAD };
  }

  const cos = Math.cos(cam.yaw), sin = Math.sin(cam.yaw), roof = close ? car.h || 14 : 0;
  const dist = (camera.dist + car.sp * camera.pull) / zoom;
  const height = (close ? Math.max(camera.h, roof * 1.45) : camera.h) / Math.sqrt(zoom); // close: just above the roof
  const ground = car.gh + (car.z - car.gh) * 0.75;
  const eye = [car.x - cos * dist, height + ground, car.y - sin * dist];
  const target = [car.x + cos * camera.look, (close ? Math.max(7, roof * 0.75) : 7) + ground, car.y + sin * camera.look];
  if (camera.side) fly(cam, car, eye, camera.side / zoom, time, dt);
  if (view.hills) pullIn(cam, car, eye, ground + 12, view.hills, dt);
  shake(cam, eye, car, time, random, dt);
  return { eye, target, fov: cam.fov / RAD };
}

function shake(cam, eye, car, time, random, dt, share = 1) {
  if (cam.shake > 0.01) { eye[1] -= cam.shake * 6 * share * Math.sin(time * 50); cam.shake *= Math.exp(-dt * 7); }
  if (car.boosting) { eye[0] += (random() - 0.5) * 1.6 * share; eye[1] += (random() - 0.5) * 1.2 * share; }
}

/** The drone: swings to the outside of a slide, drifts a little behind its own movements, and bobs. */
function fly(cam, car, eye, side, time, dt) {
  const slide = car.sp > 60 ? wrapPi(Math.atan2(car.vy, car.vx) - car.a) : 0, want = Math.abs(slide) > 0.12 ? clamp(slide * 2.5, -1, 1) : 0;
  cam.drone = (cam.drone || 0) + (want - (cam.drone || 0)) * Math.min(1, 1.6 * dt);
  eye[0] -= Math.sin(cam.yaw) * side * cam.drone;
  eye[1] += Math.sin(time * 0.9) * 3;
  eye[2] += Math.cos(cam.yaw) * side * cam.drone;
}

/** Keeps the car in view: if a hillside or wall is between the car and the camera, the camera moves closer. */
function pullIn(cam, car, eye, from, { height, wall }, dt) {
  let want = 1;
  for (let k = 1; k <= 8; k++) {
    const f = k / 8, x = car.x + (eye[0] - car.x) * f, y = car.y + (eye[2] - car.y) * f, h = from + (eye[1] - from) * f;
    if (height(x, y) + 10 > h || wall(x, h, y)) { want = Math.max(0.3, (k - 1) / 8); break; }
  }
  const pull = cam.pull || 1;
  cam.pull = pull + (want - pull) * Math.min(1, (want < pull ? 10 : 2.5) * dt);
  eye[0] = car.x + (eye[0] - car.x) * cam.pull;
  eye[1] = from + (eye[1] - from) * cam.pull + (1 - cam.pull) * 40;
  eye[2] = car.y + (eye[2] - car.y) * cam.pull;
  eye[1] = Math.max(eye[1], height(eye[0], eye[2]) + 30);
}
