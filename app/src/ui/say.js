// One line that says what has just been done, with UNDO, over the car in the menu or above the tray of a run. It goes by itself.
import { el } from './dom.js';

const STAYS = 6000;
let now, timer;

/** box: #menu or #live. undo(): takes it back. */
export function say(box, text, undo) {
  const host = box?.querySelector('.view') || box;
  hush();
  if (!host) return;
  now = el('div.say', { role: 'status', onpointerdown: e => e.stopPropagation() }, el('span', {}, text), el('button', { key: 'undo', onclick: () => { hush(); undo(); } }, 'UNDO')); // the picture of the car would take the finger to turn it
  host.append(now);
  timer = setTimeout(hush, STAYS);
}
/** Takes it away, for another page. */
export function hush() { clearTimeout(timer); now?.remove(); now = undefined; }
