// Moves through a menu with the arrow keys or a gamepad: always to the nearest control in that direction. Left and right move a slider, but pass by a list: Enter or A opens that.
import { pickList } from './pick-list.js';

const CONTROLS = 'button, select, input, textarea, a[href], summary';
const TYPED = ['text', 'search'];

const seen = e => !e.disabled && e.getClientRects().length > 0;
const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);

/** from, list: { left, right, top, bottom }. Returns the index of the nearest one in the direction, or -1. */
export function nearest(from, list, dir) {
  let best = -1, least = Infinity;
  const across = dir === 'left' || dir === 'right';
  list.forEach((r, i) => {
    const ahead = { down: r.top - from.bottom, up: from.top - r.bottom, right: r.left - from.right, left: from.left - r.right }[dir];
    if (ahead < -4) return;
    const aside = across ? gap(from.top, from.bottom, r.top, r.bottom) : gap(from.left, from.right, r.left, r.right);
    if (across && aside > 0) return; // left and right stay on the line
    const middle = across ? Math.abs(from.top + from.bottom - r.top - r.bottom) : Math.abs(from.left + from.right - r.left - r.right), score = Math.max(0, ahead) + aside * 2 + middle * 0.05;
    if (score < least) { least = score; best = i; }
  });
  return best;
}

function nudge(e, dir) {
  const by = dir === 'right' ? 1 : -1;
  const before = e.value;
  if (by > 0) e.stepUp(); else e.stepDown();
  if (e.value === before) return;
  e.dispatchEvent(new Event('input', { bubbles: true }));
  e.dispatchEvent(new Event('change', { bubbles: true }));
}

/** From a slider left and right lead nowhere. So where sliders stand in two columns, up and down take them one after another, or the second column could not be reached. */
function neighbour(at, dir) {
  const rows = at.type === 'range' && (dir === 'up' || dir === 'down') && at.closest('.rows');
  if (!rows || getComputedStyle(rows).gridTemplateColumns.split(' ').length < 2) return undefined;
  const all = [...rows.querySelectorAll('input, select')].filter(seen);
  return all[all.indexOf(at) + (dir === 'down' ? 1 : -1)];
}

/** root(): the open menu or panel, or nothing. Listens to the arrow keys before the car does. */
export function createFocus(page, root) {
  const top = () => document.querySelector('dialog[open]') || root();
  function move(dir) {
    const box = top(), at = document.activeElement;
    if (!box) return;
    if (!box.contains(at)) { (box.querySelector('[data-first]') || [...box.querySelectorAll(CONTROLS)].find(seen))?.focus(); return; }
    if ((dir === 'left' || dir === 'right') && at.type === 'range') { nudge(at, dir); return; }
    const next = neighbour(at, dir);
    if (next) { next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    const area = at.closest('.page'), all = [...box.querySelectorAll(CONTROLS)].filter(e => e !== at && seen(e)), from = at.getBoundingClientRect();
    const clip = box.querySelector('.page')?.getBoundingClientRect(), inView = e => { if (!clip || !e.closest('.page')) return true; const r = e.getBoundingClientRect(); return r.bottom > clip.top && r.top < clip.bottom; };
    for (const list of area ? [all.filter(e => area.contains(e)), all.filter(e => !area.contains(e))] : [all.filter(inView)]) {
      const i = nearest(from, list.map(e => e.getBoundingClientRect()), dir);
      if (i >= 0) { list[i].focus({ preventScroll: true }); list[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    }
    if (dir === 'down') box.querySelector('[data-first]')?.focus(); // the end of the page: START may be beside it
  }
  page.addEventListener('keydown', e => {
    if (e.code === 'Enter' && e.repeat && top()) { e.preventDefault(); return; } // held a little too long: not also the first line of what has just opened
    if ((e.code === 'Enter' || e.code === 'Space') && e.target.tagName === 'SELECT' && top()) { e.preventDefault(); e.stopImmediatePropagation(); pickList(e.target); return; }
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.code], at = e.target;
    if (!dir || !top() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (at.tagName === 'TEXTAREA' || (TYPED.includes(at.type) && (dir === 'left' || dir === 'right'))) return; // moves the text cursor
    e.preventDefault();
    e.stopImmediatePropagation();
    move(dir);
  }, true);
  return {
    move,
    /** The gamepad's A button. Says whether there was something to press. */
    press() {
      const box = top(), at = document.activeElement;
      if (!box?.contains(at) || !at.matches(CONTROLS)) return false;
      if (at.tagName === 'SELECT') pickList(at); else at.click();
      return true;
    },
    /** The gamepad's right stick, once per frame: -1 up, 1 down. */
    scroll(by) { const box = top(), lane = box?.matches('.strip') && box.querySelector('.lane'), page = box?.querySelector('.page') || box; if (lane) lane.scrollLeft += by * 14; else if (page) page.scrollTop += by * 14; },
    /** The gamepad's B button: closes a question. */
    cancel() { const d = document.querySelector('dialog[open]'); d?.close(); return !!d; },
  };
}
