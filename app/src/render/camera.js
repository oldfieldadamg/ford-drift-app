// Camera maths without three.js. Distances are game units (10 = 1 m); points are [x, height, z].
import { clamp, wrapPi } from '../physics/util.js';
import { FROM } from './around.js';
import { zoomed } from './driver-view.js';

const RAD = Math.PI / 180, FOLLOW = 0.4; // how much of a jump the camera goes along with: with v4.8's 0.75 the car hardly rose in the picture
// id is the number in the player's save. 1 and 2 were HIGH and TOP-DOWN, up to 7.1.
export const CAMERAS = [
  { id: 0, name: 'CHASE', dist: 142, h: 106, look: 44, fov: 60, pull: 0.06 },
  { id: 3, name: 'COCKPIT', fov: 70, cockpit: true },
  { id: 4, name: 'CLOSE CHASE', dist: 58, h: 22, look: 38, fov: 64, pull: 0.03, close: true },
  { id: 5, name: 'PAN-AROUND', dist: 118, fov: 46, around: true }, // only for trucks with a low range, where they can use it
];
const TOWED = 45, ASIDE = 1.2; // radians: during a burnout the camera stands beside the car, on the side that the smoke blows away from. Behind it there would be nothing but smoke
const UPRIGHT = 1.6; // an upright picture is narrow: the close camera stands this much further back, so that a sliding car fits. Always the same: going back with the car's angle looked like zooming with every tilt of the phone
const DEFAULTS = { camDr: 0, camGr: 4 };
/** Drift and the other modes each remember their own camera, under the live game's names. */
export const cameraKey = mode => (mode === 'drift' ? 'camDr' : 'camGr');
const SLIDE = { slow: 30, fast: 120, share: 0.55, from: 22 * RAD, more: 8 * RAD }, LATE = { from: 20 * RAD, by: 12 * RAD };
/** 0 to 1: how much of a slide a view follows at this speed. It comes in between 7 and 26 mph. Up to 7.1 it was there from 15.4 mph on, all at once: tight drifts are just that fast, and the camera swung from behind the car to its side and back. */
export const glance = sp => { const f = clamp((sp - SLIDE.slow) / (SLIDE.fast - SLIDE.slow), 0, 1); return f * f * (3 - 2 * f); };
/**
 * How far the camera turns from where the car points to where it goes, rad. slip: the angle between the two, rad. sp: units a second.
 * In a slide of up to 40 degrees it is 55% of it, and never more than 30 degrees, or a deep slide is seen from the side. LATE: a car that turns quickly leaves the camera behind, so beyond 20 degrees that one hurries.
 */
export function towards(slip, sp) {
  const x = Math.abs(slip) * SLIDE.share;
  const far = x < SLIDE.from ? x : SLIDE.from + SLIDE.more * (1 - Math.exp((SLIDE.from - x) / SLIDE.more));
  return Math.sign(slip) * far * Math.min(1, (Math.PI - Math.abs(slip)) / 1.05) * glance(sp); // backwards there is no side to look to
}
/** The saved camera. */
export function savedCamera(opts, mode) {
  const key = cameraKey(mode), byId = id => CAMERAS.find(c => c.id === id && !c.around);
  return byId(opts[key]) || byId(DEFAULTS[key]);
}
/** low: the truck has a low range here. */
export function nextCamera(camera, low) { const all = CAMERAS.filter(c => low || !c.around); return all[(all.indexOf(camera) + 1) % all.length]; }

/**
 * Moves the camera one frame on.
 * cam   { yaw, shake, fov, fast }: kept between frames. The physics sets yaw on a reset and shake on a hit
 * car   pose from pose.js, plus len and h (car size), and maxSpeed. With tow, a trailer, the camera stands further back and higher, so that both fit
 * view  { camera: one of CAMERAS, zoom, burnout: the car stands on the Drag Strip with spinning wheels, time (seconds), random, hills, upright: the picture is higher than wide }
 * around { turn, up, near }: where PAN-AROUND looks from. From around.js
 * driver { zoom, up }: how the player set up COCKPIT in this car. From driver-view.js
 * seat  (cam, car, dt) => { eye, target, up }: the driver's eyes, for COCKPIT. From cockpit/cockpit.js
 * hills { height(x, y), wall(x, height, y): is this point inside a wall }, only on tracks with hills. cave(x, y): the cave around the car, { low, keep(eye) } from endless-caves.js
 */
export function moveCamera(cam, car, view, dt) {
  const { time = 0, random = Math.random } = view, cave = view.hills?.cave?.(car.x, car.y), low = cave ? cave.low : 0, { camera } = view, close = !!camera.close, under = (open, inside) => open + (inside - open) * low; // under a roof every camera stays low and close
  const zoom = (view.zoom || 1) / clamp((car.len || 52) / 52, 0.8, 2.2);
  const want = car.a + towards(wrapPi(Math.atan2(car.vy, car.vx) - car.a), car.sp), late = wrapPi(want - cam.yaw);
  cam.yaw += late * Math.min(1, 3.4 * (1 + Math.max(0, Math.abs(late) - LATE.from) / LATE.by) * dt);
  const fov = (camera.fov + clamp(car.sp / car.maxSpeed, 0, 1.2) * 9) * RAD;
  if (!cam.fov) cam.fov = camera.fov * RAD;
  cam.fov += (fov - cam.fov) * Math.min(1, 4 * dt);
  cam.fast = (cam.fast ?? car.sp) + (car.sp - (cam.fast ?? car.sp)) * Math.min(1, 4 * dt); // a hit takes speed at once, and the camera would jump forwards

  if (camera.cockpit) {
    const { eye, target, up } = view.seat(cam, car, dt);
    shake(cam, eye, car, time, random, dt, 0.25);
    return { eye, target, up, fov: zoomed(cam.fov / RAD, view.driver?.zoom), head: cam.head, inside: true };
  }

  const back = car.tow ? TOWED : 0; // how far behind the truck's middle the trailer's is
  if (camera.around) { // it turns with the truck but does not lean with it, so that slopes look like slopes
    const { turn, up, near } = view.around || FROM, dist = under((camera.dist + back * 1.2) / zoom / near, 58), a = cam.yaw + turn, h = car.h || 18, half = back / 2, target = [car.x - Math.cos(car.a) * half, car.z + h * 0.42, car.y - Math.sin(car.a) * half];
    const eye = [target[0] + Math.cos(a) * Math.cos(up) * dist, target[1] + Math.sin(up) * dist, target[2] + Math.sin(a) * Math.cos(up) * dist];
    if (view.hills) pullIn(cam, car, eye, target[1], view.hills, dt, 2, 7);
    cave?.keep(eye);
    shake(cam, eye, car, time, random, dt, 0.25);
    return { eye, target, fov: cam.fov / RAD, near: view.hills && nearOf(eye, view.hills) };
  }

  cam.aside = (cam.aside || 0) + ((view.burnout ? 1 : 0) - (cam.aside || 0)) * Math.min(1, 3 * dt); if (cam.aside < 0.002) cam.aside = 0;
  const way = cam.yaw - ASIDE * cam.aside, cos = Math.cos(way), sin = Math.sin(way), roof = close ? car.h || 14 : 0;
  const dist = under((camera.dist + back * (close ? 1.15 : 0.7) + cam.fast * camera.pull) * (close && view.upright ? UPRIGHT : 1) / zoom, 58 + back * 0.7) + 24 * cam.aside;
  const height = under((close ? Math.max(camera.h, roof * 1.45) + back * 0.35 : camera.h) / Math.sqrt(zoom), 27 + back * 0.1); // close: just above the roof
  const ground = car.gh + (car.z - car.gh) * FOLLOW;
  const eye = [car.x - cos * dist, height + ground, car.y - sin * dist];
  const target = [car.x + cos * camera.look, (close ? Math.max(7, roof * 0.75) : 7) + ground, car.y + sin * camera.look];
  if (view.hills) { if (close && !view.upright) rise(cam, car, eye, ground + 12, view.hills, dt); else pullIn(cam, car, eye, ground + 12, view.hills, dt); }
  cave?.keep(eye);
  if (close && !view.upright) showTail(cam, car, eye, target, back, view.hills, dt);
  shake(cam, eye, car, time, random, dt);
  return { eye, target, fov: cam.fov / RAD, near: view.hills && nearOf(eye, view.hills) };
}

const BESIDE = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
/** What is closer to the camera than this is cut away, or undefined for the usual distance. That distance is as long as a truck is high, so a steep wall beside the camera lost its nearest part, and sky showed there. */
function nearOf(eye, { height, cave }) {
  if (cave?.(eye[0], eye[2])?.low) return 3;
  if (BESIDE.some(([x, y]) => height(eye[0] + x * 16, eye[2] + y * 16) > eye[1] - 16)) return 3;
}

function shake(cam, eye, car, time, random, dt, share = 1) {
  if (cam.shake > 0.01) { eye[1] -= cam.shake * 6 * share * Math.sin(time * 50); cam.shake *= Math.exp(-dt * 7); }
}

const SIDES = [-12, 0, 12], TAIL = { edge: 0.94, over: 14, free: 10, most: 80 }; // edge: the nearest end of the car is never lower in the picture than this share of the way from its middle to its bottom edge. over, free: how far the close camera and its line of sight, also 1.2 m to its sides, stay above the ground (world/surface.js dissolves what is less than 7 under that line). most: how far it rises over a bank
/** For the close camera: what pullIn() does for the others would push it in over the trunk, and lift it to 3 m on every track with hills. It rises over a bank instead, and only a wall still brings it nearer. */
function rise(cam, car, eye, from, { height, wall }, dt) {
  const dx = eye[0] - car.x, dy = eye[2] - car.y, far = Math.hypot(dx, dy) || 1, cos = dx / far, sin = dy / far;
  let want = 1, top = eye[1];
  for (let k = 1; k <= 8; k++) {
    const f = k / 8, x = car.x + (eye[0] - car.x) * f, y = car.y + (eye[2] - car.y) * f;
    if (wall(x, from + (eye[1] - from) * f, y)) { want = Math.max(0.3, (k - 1) / 8); break; }
    if (k > 2) for (const o of SIDES) top = Math.max(top, from + (height(x + o * sin, y - o * cos) + TAIL.free - from) / f); // nearer than that is the car itself
  }
  const pull = cam.pull || 1, up = Math.min(TAIL.most, top - eye[1]), was = cam.up || 0;
  cam.pull = pull + (want - pull) * Math.min(1, (want < pull ? 10 : 2.5) * dt);
  cam.up = was + (up - was) * Math.min(1, (up > was ? 10 : 2.5) * dt);
  eye[0] = car.x + (eye[0] - car.x) * cam.pull;
  eye[1] = from + (eye[1] - from) * cam.pull + (1 - cam.pull) * 40 + cam.up;
  eye[2] = car.y + (eye[2] - car.y) * cam.pull;
  eye[1] = Math.max(eye[1], height(eye[0], eye[2]) + TAIL.over, ...BESIDE.map(([x, y]) => height(eye[0] + x * 6, eye[2] + y * 6) + 4));
}
/** Tilts the camera down as far as it takes to have the end of the car that is nearest in the picture. back: how far behind the truck the middle of its trailer is. */
function showTail(cam, car, eye, target, back, hills, dt) {
  const dx = eye[0] - car.x, dy = eye[2] - car.y, far = Math.hypot(dx, dy) || 1, turn = (dx * Math.cos(car.a) + dy * Math.sin(car.a)) / far, end = Math.abs(turn) * (car.len || 52) / 2 + Math.sqrt(Math.max(0, 1 - turn * turn)) * 10 + (back && back + 20) * Math.max(0, -turn);
  const hangs = hills ? Math.min(end * 0.6, Math.max(0, car.z - hills.height(car.x + dx / far * end, car.y + dy / far * end))) : 0; // on a slope that end is lower than the middle
  cam.hangs = (cam.hangs || 0) + (hangs - (cam.hangs || 0)) * Math.min(1, 6 * dt);
  const down = Math.atan2(eye[1] - car.z + cam.hangs - 1.5, Math.max(4, far - end)) - Math.atan(TAIL.edge * Math.tan(cam.fov / 2)), flat = Math.hypot(target[0] - eye[0], target[2] - eye[2]);
  target[1] = Math.min(target[1], eye[1] - Math.tan(Math.min(down, 1.3)) * flat);
}

/** Keeps the car in view: if a hillside or wall is between the car and the camera, the camera moves closer. free, over: how far the line of sight and the camera stay above the ground, here and close beside it. */
function pullIn(cam, car, eye, from, { height, wall }, dt, free = 10, over = 30) {
  let want = 1;
  for (let k = 1; k <= 8; k++) {
    const f = k / 8, x = car.x + (eye[0] - car.x) * f, y = car.y + (eye[2] - car.y) * f, h = from + (eye[1] - from) * f;
    if (height(x, y) + free > h || wall(x, h, y)) { want = Math.max(0.3, (k - 1) / 8); break; }
  }
  const pull = cam.pull || 1;
  cam.pull = pull + (want - pull) * Math.min(1, (want < pull ? 10 : 2.5) * dt);
  eye[0] = car.x + (eye[0] - car.x) * cam.pull;
  eye[1] = from + (eye[1] - from) * cam.pull + (1 - cam.pull) * 40;
  eye[2] = car.y + (eye[2] - car.y) * cam.pull;
  eye[1] = Math.max(eye[1], height(eye[0], eye[2]) + over, ...BESIDE.map(([x, y]) => height(eye[0] + x * 6, eye[2] + y * 6) + 4));
}
