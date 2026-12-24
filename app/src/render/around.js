// The camera that turns around the truck: with a finger, the mouse or the right stick. This keeps where it looks from; camera.js puts it there. No three.js here.
import { clamp } from '../physics/util.js';

/** turn: around the truck, from the way it points, in radians. up: over the ground, in radians. near: 2 is half as far away. */
export const FROM = Object.freeze({ turn: Math.PI + 0.55, up: 0.3, near: 1 }); // behind it, on the driver's side
const LOW = -0.05, HIGH = 1.35, CLOSE = 2.6, FAR = 0.55, STICK = 2.4; // STICK: radians per second
const TOGETHER = 150, HAND = 260; // two fingers that land within so many ms and pixels of each other are a pinch, not a thumb on a pedal

/** area: the picture. on(): is this camera in use? give(fits): the phone controls hand over a finger that landed on them just now. */
export function createAround(area, on, give = () => null) {
  const at = { ...FROM }, held = new Map();
  let pinch = 0, last = null;
  const spread = () => { const [a, b] = [...held.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  const move = (turn, up) => { at.turn += turn; at.up = clamp(at.up + up, LOW, HIGH); }, bring = by => { at.near = clamp(at.near * by, FAR, CLOSE); };
  const pair = (a, b) => Math.abs(a.timeStamp - b.timeStamp) < TOGETHER && Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) < HAND;
  const hold = e => {
    held.set(e.pointerId, [e.clientX, e.clientY]);
    try { area.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    if (held.size === 2) pinch = spread();
    last = e;
  };
  area.addEventListener('pointerdown', e => {
    if (!on() || held.size === 2) return;
    hold(e);
    const other = held.size === 1 && give(o => pair(o, e));
    if (other) hold(other);
  });
  area.addEventListener('pointermove', e => {
    const p = held.get(e.pointerId);
    if (!p) return;
    if (held.size === 1) move((e.clientX - p[0]) * 0.008, (e.clientY - p[1]) * 0.005);
    held.set(e.pointerId, [e.clientX, e.clientY]);
    if (held.size === 2) { const now = spread(); bring(now / pinch); pinch = now; }
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(t, e => held.delete(e.pointerId));
  area.addEventListener('wheel', e => { if (!on()) return; e.preventDefault(); bring(Math.exp(-e.deltaY * 0.001)); }, { passive: false });
  return {
    at,
    /** look: [right, down] of the right stick, -1 to 1. */
    stick([right, down], dt) { if (right || down) move(-right * STICK * dt, down * STICK * 0.6 * dt); },
    /** A finger lands on the phone controls. true: it is the second one of a pinch, so it is for the camera. */
    takes(e) { const mine = on() && held.size === 1 && pair(last, e); if (mine) hold(e); return mine; },
    begin() { Object.assign(at, FROM); },
  };
}
