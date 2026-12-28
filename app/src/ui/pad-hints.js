// The line that names the buttons of a gamepad, seen only while one is used in the menu (body.padded). It knows the names on PlayStation and Nintendo pads.
import { el } from './dom.js';

const NAMES = {
  xbox: { ok: 'A', back: 'B', pages: 'LB RB', go: 'START' },
  play: { ok: '\u2715', back: '\u25cb', pages: 'L1 R1', go: 'OPTIONS' },
  switch: { ok: 'B', back: 'A', pages: 'L R', go: '+' }, // the lower button says B there
};
const all = new Set();
let kind = 'xbox';

/** id: what the browser calls the gamepad. */
export const kindOf = id => (/xbox|xinput|045e/i.test(id) ? 'xbox' : /054c|dual ?shock|dual ?sense|playstation|^wireless controller/i.test(id) ? 'play' : /057e|pro controller|joy-?con|nintendo/i.test(id) ? 'switch' : 'xbox');

export function namePad(id = '') {
  const now = kindOf(id);
  if (now === kind) return;
  kind = now;
  for (const b of all) b.textContent = NAMES[kind][b.dataset.pad];
}

/** what: { ok, back, pages, go }: what each button does here. Returns { box, say(what) }. */
export function padHints(what) {
  const box = el('p.padhints', { 'aria-hidden': 'true' }), made = {};
  for (const name of Object.keys(NAMES.xbox)) {
    const b = el('b', {}, NAMES[kind][name]), does = el('span');
    b.dataset.pad = name;
    all.add(b);
    made[name] = el('span', { hidden: true }, b, does);
    box.append(made[name]);
  }
  const say = now => { for (const [name, e] of Object.entries(made)) { e.hidden = !now[name]; e.lastChild.textContent = now[name] || ''; } };
  say(what);
  return { box, say };
}
