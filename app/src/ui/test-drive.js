// The strip under the tuning sliders: what a silent test drive says about the car, and how far that is from the drive mode it started on.
import { testDrive } from '../physics/test-drive.js';
import { el } from './dom.js';

const CELLS = [
  { k: 'side', name: 'CORNER', text: v => (v ? `${v.toFixed(2)} g` : 'SPINS'), step: 0.01, by: v => v.toFixed(2) },
  { k: 'spare', name: 'BALANCE', text: v => `${v >= 0 ? 'Nose' : 'Tail'} ${Math.abs(v).toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
  { k: 'exit', name: 'EXIT', text: v => (v ? `${v.toFixed(1)} mph` : 'SPINS'), step: 0.1, by: v => v.toFixed(1) },
  { k: 'lift', name: 'LIFT-OFF', text: v => `${v >= 0 ? '+' : ''}${v.toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
  { k: 'stop', name: 'STOP', text: v => (v ? `${v.toFixed(0)} ft` : '-'), step: 1, by: v => v.toFixed(0) },
  { k: 'turn', name: 'TURN-IN', text: v => `+${v.toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
];
const secs = v => (v ? `${v.toFixed(2)} s` : '-'), SLIDES = [
  { k: 'goes', name: 'BREAKS IN', text: secs, step: 0.01, by: v => v.toFixed(2) },
  { k: 'angle', name: 'ANGLE', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0) },
  { k: 'kept', name: 'SPEED', text: v => `${v.toFixed(1)} mph`, step: 0.1, by: v => v.toFixed(1) },
  { k: 'swing', name: 'SWITCH', text: secs, step: 0.01, by: v => v.toFixed(2) },
];
const shown = (group, on) => (on === 'drift' ? SLIDES : CELLS.filter(c => c.k !== (group === 'body' ? 'stop' : 'turn') && (c.k !== 'spare' || on === 'road'))); // springs and shocks change the turn-in, and hardly a stop: five fit on a phone
const ABOUT = {
  road: 'A quick test by computer on dry asphalt. Corner: the hardest it can turn at 60 mph. Balance: which end lets go first, and how early. Nose runs wide, Tail comes round. Exit: speed after 2 seconds of full gas out of a 45 mph bend. Lift-off: how much more it turns in when you let go of the gas.',
  dirt: 'A quick test by computer on firm, level dirt. Corner: the hardest it can turn at 40 mph. Exit: speed after 2 seconds of full gas out of a 30 mph bend. Lift-off: how much more it turns in when you let go of the gas.',
  drift: 'A quick test by computer that throws the car into a slide at 50 mph. Breaks in: until it slides. Angle and speed: of the slide held on the gas. Switch: from one side to the other.',
};
const LAST = { stop: { road: 'Stop: from 60 mph.', dirt: 'Stop: from 40 mph.' }, turn: { road: 'Turn-in: how far the nose swings past the bend when you turn the wheel all at once. More is livelier, less is calmer.' } };
LAST.turn.dirt = LAST.turn.road;
const known = new Map(); // results, by car and tune
let last = 0, open, before; // open: the group of sliders whose "?" is open; before: the last result shown, which stays until the next one is there

/** tuning: from physics/tuning.js; group: the sliders above. Returns the strip, or null where the set-up counts for nothing. */
export function readout(tuning, group) {
  const now = tuning.test(), was = tuning.test(true);
  if (!now) return null;
  const { on } = now, list = shown(group, on), cells = list.map(({ k, name }) => ({ value: el('b', {}, '\u2026'), by: el('small', {}, ''), k, name })), about = el('p', { hidden: open !== group }, [ABOUT[on], LAST[list.at(-1).k]?.[on], `Arrows: against ${tuning.reference}.`].filter(Boolean).join(' '));
  const why = el('button.why', { key: 'why-test', 'aria-label': 'About the test drive', 'aria-expanded': String(open === group), onclick: () => { open = open === group ? null : group; about.hidden = !open; why.setAttribute('aria-expanded', String(!!open)); } });
  const box = el('div.tested', {}, el('div.cells', {}, cells.map(c => el('div', { key: `test-${c.k}` }, el('span', {}, c.name), c.value, c.by)), why), about);
  function show() {
    const done = known.get(now.key), a = done || (before?.car === now.car && before.on === on && before.out), b = known.get(was.key);
    if (done) before = { car: now.car, on, out: done };
    box.classList.toggle('busy', !done);
    list.forEach(({ k, text, step, by }, i) => {
      if (!a) return;
      cells[i].value.textContent = text(a[k]);
      const d = b ? Math.round((a[k] - b[k]) / step) * step : 0, spins = b && !a[k] !== !b[k] && k !== 'spare' && k !== 'lift';
      cells[i].by.textContent = !b || spins || !d ? '=' : `${d > 0 ? '\u25B2' : '\u25BC'} ${by(Math.abs(d))}`;
    });
  }
  // One part of the test at a time, with a breath between them: a finger on a slider goes first.
  const turn = ++last, todo = [now, was].filter((t, i, l) => !known.has(t.key) && l.findIndex(o => o.key === t.key) === i);
  let drive;
  function work() {
    if (turn !== last || !todo.length) return;
    const out = (drive ||= todo[0].start(testDrive))();
    if (out) { if (known.size > 60) known.clear(); known.set(todo.shift().key, out); drive = null; show(); }
    setTimeout(work, 8);
  }
  show();
  setTimeout(work, 120);
  return box;
}
