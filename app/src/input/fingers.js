// Fingers and the mouse on the picture itself, for cameras that the player can move: a drag, a pinch or the mouse wheel. No three.js here.
const TOGETHER = 150, HAND = 260; // two fingers that land within so many ms and pixels of each other are a pinch, not a thumb on a pedal

/**
 * area: the picture. on(): is this camera in use? give(fits): the phone controls hand over a finger that landed on them just now.
 * act: { begin(), the first finger lands; drag(right, down, event), with one finger or the mouse; pair(right, down, by), two fingers: how far their middle went and by how much they spread; wheel(by) }.
 */
export function createFingers(area, on, give, act) {
  const held = new Map();
  let last = null;
  const spread = () => { const [a, b] = [...held.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  const near = (a, b) => Math.abs(a.timeStamp - b.timeStamp) < TOGETHER && Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) < HAND;
  const hold = e => {
    if (!held.size) act.begin?.();
    held.set(e.pointerId, [e.clientX, e.clientY]);
    try { area.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    last = e;
  };
  area.addEventListener('pointerdown', e => {
    if (!on() || held.size === 2) return;
    hold(e);
    const other = held.size === 1 && give(o => near(o, e));
    if (other) hold(other);
  });
  area.addEventListener('pointermove', e => {
    const p = held.get(e.pointerId);
    if (!p) return;
    const two = held.size === 2, was = two && spread(), right = e.clientX - p[0], down = e.clientY - p[1];
    held.set(e.pointerId, [e.clientX, e.clientY]);
    if (two) act.pair(right / 2, down / 2, spread() / was); else act.drag(right, down, e);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(t, e => held.delete(e.pointerId));
  area.addEventListener('wheel', e => { if (!on()) return; e.preventDefault(); act.wheel(Math.exp(-e.deltaY * 0.001)); }, { passive: false });
  /** A finger lands on the phone controls. true: it is the second one of a pinch, so it is for the camera. */
  return e => { const mine = on() && held.size === 1 && near(last, e); if (mine) hold(e); return mine; };
}
