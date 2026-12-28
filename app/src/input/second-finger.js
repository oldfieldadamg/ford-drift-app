// Buttons for a second finger. Phones turn only the first finger into a click, so while a thumb holds a pedal or steers, the camera button and all others would do nothing.
const PRESSED = 'button, a[href], label, summary', FAR = 24; // pixels a finger may move and still have tapped

/** page: window. Works for every button of the page, also those made later. A finger that is alone keeps the browser's own click. */
export function secondFinger(page) {
  const { document } = page, taps = new Map(); // finger: { button, x, y }
  const gone = e => { for (const t of e.changedTouches) taps.delete(t.identifier); };
  document.addEventListener('touchstart', e => {
    if (e.touches.length < 2) { taps.clear(); return; }
    for (const { identifier, target, clientX: x, clientY: y } of e.changedTouches) {
      const button = target.closest?.(PRESSED);
      if (button) taps.set(identifier, { button, x, y });
    }
  }, { capture: true, passive: true });
  document.addEventListener('touchend', e => {
    for (const { identifier, clientX, clientY } of e.changedTouches) {
      const tap = taps.get(identifier);
      if (!tap || Math.hypot(clientX - tap.x, clientY - tap.y) > FAR) continue;
      if (e.cancelable) e.preventDefault(); // should a browser want to click after all, once is enough
      tap.button.click();
    }
    gone(e);
  }, { capture: true, passive: false });
  document.addEventListener('touchcancel', gone, { capture: true, passive: true });
}
