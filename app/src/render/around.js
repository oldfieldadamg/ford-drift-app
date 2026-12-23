// The camera that turns around the truck: with a finger, the mouse or the right stick. This keeps where it looks from; camera.js puts it there. No three.js here.
import { clamp } from '../physics/util.js';

/** turn: around the truck, from the way it points, in radians. up: over the ground, in radians. near: 2 is half as far away. */
export const FROM = Object.freeze({ turn: Math.PI + 0.55, up: 0.3, near: 1 }); // behind it, on the driver's side
const LOW = -0.05, HIGH = 1.35, CLOSE = 2.6, FAR = 0.55, STICK = 2.4; // STICK: radians per second

/** area: the picture. on(): is this camera in use? */
export function createAround(area, on) {
  const at = { ...FROM }, held = new Map();
  let pinch = 0;
  const spread = () => { const [a, b] = [...held.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  const move = (turn, up) => { at.turn += turn; at.up = clamp(at.up + up, LOW, HIGH); }, bring = by => { at.near = clamp(at.near * by, FAR, CLOSE); };
  area.addEventListener('pointerdown', e => {
    if (!on() || held.size === 2) return;
    held.set(e.pointerId, [e.clientX, e.clientY]);
    try { area.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    if (held.size === 2) pinch = spread();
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
    begin() { Object.assign(at, FROM); },
  };
}
