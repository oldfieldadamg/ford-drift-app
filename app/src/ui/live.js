// The tray with the tuning controls during a run (T, or LIVE TUNING in the pause menu), and with the settings in a run with friends. The run waits while it is open.
import { button, el } from './dom.js';
import { seatPage } from './seat-page.js';
import { settingsNow } from './settings-door.js';
import { DURING } from './settings-list.js';
import { GROUPS, groupsOf, tuningPage } from './tuning-door.js';

const SET = 'set-'; // before the names of the tabs with settings

/**
 * root: #live in index.html. run: { hud, seat: from src/seating.js, waits(): the run waits only for this tray, go(): drive on, says(): a line beside the title, changed(): the tray is being closed, thumbs(): #touch, if the phone controls are on }.
 */
export function createLiveTuning(root, game, run) {
  const body = el('div.page.tuning'), close = button('DRIVE', { key: 'live-close', onclick: () => toggle(false) }, 'main');
  const go = id => () => { group = id; redraw(true); }, tabs = Object.entries(GROUPS).map(([id, name]) => el('button', { key: `live-${id}`, onclick: go(id) }, name)), view = button('VIEW', { key: 'live-view', title: 'The view from the driver\u2019s seat', onclick: () => go(group === 'view' ? 'simple' : 'view')() });
  const tunes = button('SETUP', { key: 'live-back', onclick: go('simple') }); // from the bar of the cockpit camera back to all of the tray
  const sets = Object.entries(DURING).map(([id, name]) => el('button', { key: `live-${SET}${id}`, onclick: go(SET + id) }, name)), title = el('b'), said = el('span');
  let group = 'simple', asked = false; // asked: the note about the controls is on the screen
  close.dataset.first = '';
  root.append(el('header', {}, title, said, view), el('nav', { 'aria-label': 'What to change' }, tabs, sets), body, el('footer', {}, tunes, close));
  /** fresh: another group, so from the top. */
  function redraw(fresh = false) {
    const y = body.scrollTop, focus = root.contains(document.activeElement) && document.activeElement.dataset.key;
    const here = groupsOf(game); // an old car has no driver aids
    if (GROUPS[group] && !here[group]) group = 'simple';
    const setting = group.startsWith(SET) && group.slice(SET.length);
    title.textContent = setting ? 'SETTINGS' : 'LIVE TUNING'; said.textContent = run.says?.() || 'The run is paused'; view.hidden = !!setting;
    sets.forEach((t, i) => { t.hidden = !setting; t.setAttribute('aria-current', String(Object.keys(DURING)[i] === setting)); });
    tabs.forEach((t, i) => { const id = Object.keys(GROUPS)[i]; t.hidden = !!setting || !here[id]; t.setAttribute('aria-current', id === group ? 'true' : 'false'); });
    view.setAttribute('aria-pressed', String(group === 'view'));
    root.classList.toggle('viewing', group === 'view' && run.seat.cockpit); // then it is a thin bar, and the rest makes room for the picture (menu.css)
    body.replaceChildren(...(setting ? settingsNow(game, () => redraw(), setting) : group === 'view' ? seatPage(run.seat, () => redraw()) : tuningPage(game, () => redraw(), group)));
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
    run.changed?.();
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
