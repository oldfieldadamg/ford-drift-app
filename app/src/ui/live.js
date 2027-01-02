// The tray with the tuning controls during a run (T, or LIVE TUNING in the pause menu). The run waits while it is open.
import { button, el } from './dom.js';
import { seatPage } from './seat-page.js';
import { hush } from './say.js';
import { tuningPage, tuningView } from './tuning-door.js';

/**
 * root: #live in index.html. run: { hud, seat: from src/seating.js, waits(): the run waits only for this tray, go(): drive on, thumbs(): #touch, if the phone controls are on }.
 */
export function createLiveTuning(root, game, run) {
  const body = el('div.page.tuning'), close = button('DRIVE', { key: 'live-close', onclick: () => toggle(false) }, 'main');
  const go = id => () => { group = id; redraw(true); }, list = tuningView(), view = button('VIEW', { key: 'live-view', title: 'The view from the driver\u2019s seat', onclick: () => go(group === 'view' ? 'tuning' : 'view')() });
  const tunes = button('TUNING', { key: 'live-back', onclick: go('tuning') }); // from the bar of the cockpit camera back to all of the tray
  let group = 'tuning', asked = false; // asked: the note about the controls is on the screen
  close.dataset.first = '';
  root.append(el('header', {}, el('b', {}, 'LIVE TUNING'), el('span', {}, 'The run is paused'), view), body, el('footer', {}, tunes, close));
  /** fresh: another page, so from the top. */
  function redraw(fresh = false) {
    const y = body.scrollTop, focus = root.contains(document.activeElement) && document.activeElement.dataset.key;
    view.setAttribute('aria-pressed', String(group === 'view'));
    root.classList.toggle('viewing', group === 'view' && run.seat.cockpit); // then it is a thin bar, and the rest makes room for the picture (menu.css)
    body.replaceChildren(...(group === 'view' ? seatPage(run.seat, () => redraw()) : tuningPage(game, redraw, list, true)));
    body.scrollTop = fresh === true ? 0 : y;
    if (focus) root.querySelector(`[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  }
  function answered() { if (asked) { asked = false; run.hud.note({ text: '', secs: 0 }); } }
  /** at: 'tuning' or 'view', the seat. */
  function toggle(on = root.hidden, at = group) {
    answered(); // a key or a gamepad can go on too
    if (on === !root.hidden) return;
    root.hidden = !on;
    hush();
    if (on) { group = at; redraw(true); return; }
    document.activeElement?.blur(); // the arrow keys drive again
    if (run.waits()) hold();
  }
  /** The run stands still until a thumb is on the phone controls. Without them it goes on at once. */
  function hold() {
    const thumbs = run.thumbs();
    if (!thumbs) { run.go(); return; }
    asked = true;
    run.hud.note({ text: 'Touch the controls to drive on.', secs: 3600 }); // nobody has their thumbs on the pedals yet
    thumbs.addEventListener('pointerdown', () => { answered(); if (root.hidden && run.waits()) run.go(); }, { capture: true, once: true }); // before the pedal under the thumb hears of it
  }
  return { toggle, hold, redraw: () => { if (!root.hidden) redraw(); }, get open() { return !root.hidden; } };
}
