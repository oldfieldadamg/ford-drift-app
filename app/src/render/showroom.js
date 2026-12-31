// The car behind the menu: the camera goes round it, slowly by itself or with a finger. No three.js here.
import { clamp } from '../physics/util.js';

const SPIN = 0.12, REST = 4, FOV = 34, RAD = Math.PI / 180; // radians per second; seconds before it turns by itself again
/** For each part of the driver's outfit: the height of its middle above the floor, and how much of the driver is seen. */
const CLOSE = { helmet: { y: 16.3, h: 6.6 }, suit: { y: 9.8, h: 23 }, gloves: { y: 12, h: 8 }, shoes: { y: 1.7, h: 6 } };

/**
 * area: the element where the car is to be seen; dragging there turns it, a wheel or two fingers bring it closer.
 * With .strip around it (the garage on a phone) the car fills the area as far as it can.
 * still(): the player has switched moving cameras off in the menus.
 */
export function createShowroom(area, still = () => false) {
  let turn = 0.65, up = 0.2, near = 1, idle = REST, pinch = 0;
  const held = new Map(), spread = () => { const [a, b] = [...held.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  area.addEventListener('pointerdown', e => { held.set(e.pointerId, [e.clientX, e.clientY]); area.setPointerCapture?.(e.pointerId); if (held.size === 2) pinch = spread(); });
  area.addEventListener('pointermove', e => {
    const p = held.get(e.pointerId);
    if (!p) return;
    idle = 0;
    if (held.size === 1) { turn += (e.clientX - p[0]) * 0.01; up = clamp(up + (e.clientY - p[1]) * 0.005, 0.05, 1.2); }
    held.set(e.pointerId, [e.clientX, e.clientY]);
    if (held.size === 2) { const now = spread(); near = clamp(near * now / (pinch || now), 0.7, 2.2); pinch = now; }
  });
  for (const t of ['pointerup', 'pointercancel']) area.addEventListener(t, e => held.delete(e.pointerId));
  area.addEventListener('wheel', e => { e.preventDefault(); near = clamp(near * Math.exp(-e.deltaY * 0.001), 0.7, 2.2); }, { passive: false });
  let look, since = 0; // look: what of the driver is shown, { y, h }; since: the turn when the driver came
  return {
    /**
     * The driver in the garage: the camera stays where the car is behind, and it is the driver who turns. at: [x, z] on the floor, from: the direction from there to the camera, wears: the part of the outfit that is looked at.
     * Returns { view, turn }.
     */
    person(at, from, wears, screen, dt) {
      idle += dt;
      if (!still() && idle > REST && !held.size) turn += SPIN * 1.6 * dt;
      if (!look) { since = turn; idle = 0; }
      const want = CLOSE[wears] || CLOSE.suit, k = look ? 1 - Math.exp(-7 * dt) : 1;
      look = look ? { y: look.y + (want.y - look.y) * k, h: look.h + (want.h - look.h) * k } : { ...want };
      const box = area.getBoundingClientRect(), perPixel = Math.max(look.h / Math.max(60, box.height), look.h * 0.5 / Math.max(60, box.width)) / Math.max(0.7, near), half = perPixel * screen.height / 2;
      const dist = 52, y = Math.max(3, look.y + Math.sin(clamp(up - 0.12, -0.3, 0.5)) * dist), out = Math.sqrt(Math.max(1, dist * dist - (y - look.y) ** 2));
      const view = { eye: [at[0] + Math.cos(from) * out, y, at[1] + Math.sin(from) * out], target: [at[0], look.y, at[1]], fov: clamp(2 * Math.atan(half / dist) / RAD, 5, 90), near: 4, aside: [box.left + box.width / 2 - screen.width / 2, box.top + box.height / 2 - screen.height / 2] };
      return { view, turn: from + 0.5 - (turn - since) };
    },
    /** What renderer.draw() takes. pose: from pose.js. size: { len, h } of the car. screen: { width, height }. room: { reach, low, top, up }, units: how far the camera may go from the car, and its heights, between walls; up: how high the car is on the lift. */
    view(pose, size, screen, dt, room) {
      look = undefined;
      idle += dt;
      const high = room?.up || 0;
      if (!still() && idle > REST && !held.size) turn += SPIN * dt;
      const box = area.getBoundingClientRect(), full = !!area.closest('.strip'), len = size.len || 52, h = size.h || 14;
      const long = full ? Math.abs(Math.sin(turn)) * len + Math.abs(Math.cos(turn)) * len * 0.45 : len; // as wide as it is seen, so from the front it comes closer
      const perPixel = Math.max(long * (full ? 1 : 1.12) / Math.max(60, box.width), h * (full ? 1.7 : 2.1) / Math.max(60, box.height)); // the whole car fits into the area
      const half = perPixel * screen.height / 2, a = pose.a + turn, target = [pose.x, pose.z + h * 0.42 + high, pose.y];
      const aside = [box.left + box.width / 2 - screen.width / 2, box.top + box.height / 2 - screen.height / 2];
      if (room) { // no further than the walls allow: a wider lens then shows the whole car. On the lift the car goes up and the eye stays, but never looks under it, where most models are empty
        const dist = clamp(half / Math.tan(FOV / 2 * RAD) + len * 0.3, Math.min(len * 0.9, room.reach), room.reach), y = clamp(target[1] - high + Math.sin(up) * dist, Math.max(room.low, Math.min(target[1], room.low + 3 * high)), room.top), out = Math.sqrt(dist ** 2 - (y - target[1]) ** 2);
        return { eye: [target[0] + Math.cos(a) * out, y, target[2] + Math.sin(a) * out], target, fov: clamp(2 * Math.atan(half / (dist - len * 0.3) / near) / RAD, 12, 100), near: 2, aside };
      }
      const dist = clamp(half / Math.tan(FOV / 2 * RAD) + len * 0.3, len * 0.9, 1200) / near;
      return {
        eye: [target[0] + Math.cos(a) * Math.cos(up) * dist, target[1] + Math.sin(up) * dist, target[2] + Math.sin(a) * Math.cos(up) * dist], target, fov: FOV,
        aside,
      };
    },
  };
}
