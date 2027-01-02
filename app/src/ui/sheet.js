// The garage's menu on an upright phone: a sheet along the bottom edge, as high as what is in it, at most 40% of the screen, less on a short one, where the car's figures need the room. The bar on its upper edge pulls it higher, or down again; a tap on the bar does the same.
import { el } from './dom.js';

const usual = screen => (screen < 600 ? 0.36 : 0.4), MOST = 0.68, LEAST = 92, MS = 340; // shares of the screen's height; px: a row of cars

/** How high the list is, in px. content: all of it. pulled: the height the player pulled it to, or 0. */
export const lane = ({ screen, content, pulled, row }) => (row ? LEAST : Math.round(Math.min(Math.max(content, LEAST), pulled ? Math.min(pulled, screen * MOST) : screen * usual(screen))));

/** root: #menu, page: the page in it. on(): the sheet is there. redraw(): after it was pulled, because cars then stand in a grid. */
export function createSheet(root, page, on, redraw) {
  let pulled = 0, high = 0, held, dragged = false;
  const row = () => !root.classList.contains('list'), set = px => root.style.setProperty('--lane', `${high = px}px`);
  const bar = el('button.grab', { key: 'sheet', 'aria-label': 'Make the menu taller or smaller', onclick: () => { if (dragged) { dragged = false; return; } pulled = pulled ? 0 : Math.round(innerHeight * MOST); redraw(); } });
  /** Fits it to what is in it now. */
  function fit(slowly = true) {
    const list = page.querySelector('.lane:not(.gone)');
    if (!on() || !list) { root.style.removeProperty('--lane'); high = 0; return; }
    const was = high;
    set(0);
    set(lane({ screen: innerHeight, content: row() ? 0 : list.scrollHeight, pulled, row: row() }));
    if (slowly && was && was !== high) list.animate?.([{ height: `${was}px` }, { height: `${high}px` }], { duration: MS, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }
  bar.addEventListener('pointerdown', e => { if (e.button) return; held = { y: e.clientY, high }; dragged = false; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', e => {
    if (!held) return;
    const by = held.y - e.clientY;
    if (!dragged && Math.abs(by) < 6) return;
    if (!dragged) { dragged = true; root.classList.add('pulling'); }
    set(Math.round(Math.min(innerHeight * MOST, Math.max(LEAST, held.high + by))));
  });
  for (const t of ['pointerup', 'pointercancel']) bar.addEventListener(t, () => {
    if (!held) return;
    const from = held.high;
    held = undefined;
    root.classList.remove('pulling');
    if (!dragged) return;
    pulled = Math.abs(high - from) < 6 ? pulled : high > from || high > innerHeight * usual(innerHeight) ? high : 0; // pulled down to less than usual: as at first
    redraw();
    setTimeout(() => { dragged = false; }); // the click that ends a pull presses nothing
  });
  page.addEventListener('click', () => requestAnimationFrame(() => { if (on()) fit(); })); // a "?" makes the list longer
  return { bar, fit, get tall() { return pulled > 0; }, reset() { pulled = 0; } };
}
