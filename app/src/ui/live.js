// The tray with the tuning controls during a run (T, or LIVE TUNING in the pause menu). The run waits while it is open.
import { button, el } from './dom.js';
import { seatPage } from './seat-page.js';
import { GROUPS, groupsOf, tuningPage } from './tuning-door.js';

/**
 * root: #live in index.html. run: { hud, seat: from src/seating.js, waits(): the run waits only for this tray, go(): drive on, thumbs(): #touch, if the phone controls are on }.
 */
export function createLiveTuning(root, game, run) {
  const body = el('div.page.tuning'), close = button('DRIVE', { key: 'live-close', onclick: () => toggle(false) }, 'main');
  const all = { ...GROUPS, view: 'View' }, tabs = Object.entries(all).map(([id, name]) => el('button', { key: `live-${id}`, onclick: () => { group = id; redraw(true); } }, name));
  const tunes = button('TUNING', { key: 'live-back', onclick: () => { group = 'mode'; redraw(true); } }); // from the bar of the cockpit camera back to all of the tray
  let group = 'mode', asked = false; // asked: the note about the controls is on the screen
  close.dataset.first = '';
  root.append(el('header', {}, el('b', {}, 'LIVE TUNING'), el('span', {}, 'The run is paused')), el('nav', { 'aria-label': 'What to tune' }, tabs), body, el('footer', {}, tunes, close));
  /** fresh: another group, so from the top. */
  function redraw(fresh = false) {
    const y = body.scrollTop, focus = root.contains(document.activeElement) && document.activeElement.dataset.key;
    const here = groupsOf(game); // an old car has no driver aids
    if (GROUPS[group] && !here[group]) group = 'mode';
    tabs.forEach((t, i) => { const id = Object.keys(all)[i]; t.hidden = !!GROUPS[id] && !here[id]; t.setAttribute('aria-current', id === group ? 'true' : 'false'); });
    root.classList.toggle('viewing', group === 'view' && run.seat.cockpit); // then it is a thin bar, and the rest makes room for the picture (menu.css)
    body.replaceChildren(...(group === 'view' ? seatPage(run.seat, () => redraw()) : tuningPage(game, () => redraw(), group)));
    body.scrollTop = fresh === true ? 0 : y;
    if (focus) root.querySelector(`[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  }
  function answered() { if (asked) { asked = false; run.hud.note({ text: '', secs: 0 }); } }
  /** at: the group to open with. */
  function toggle(on = root.hidden, at = group) {
    answered(); // a key or a gamepad can go on too
    if (on === !root.hidden) return;
    root.hidden = !on;
    if (on) { group = at; redraw(true); return; }
    document.activeElement?.blur(); // the arrow keys drive again
    if (!run.waits()) return;
    const thumbs = run.thumbs();
    if (!thumbs) { run.go(); return; }
    asked = true;
    run.hud.note({ text: 'Touch the controls to drive on.', secs: 3600 }); // nobody has their thumbs on the pedals yet
    thumbs.addEventListener('pointerdown', () => { answered(); if (root.hidden && run.waits()) run.go(); }, { capture: true, once: true }); // before the pedal under the thumb hears of it
  }
  return { toggle, redraw: () => { if (!root.hidden) redraw(); }, get open() { return !root.hidden; } };
}
