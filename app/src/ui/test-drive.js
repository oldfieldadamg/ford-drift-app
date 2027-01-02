// What a silent test drive says about the car: the strip under the sliders of GARAGE, Tuning, with how far that is from the drive mode it started on, and the figures of a part under Parts.
import { testDrive } from '../physics/test-drive.js';
import { rowsIn } from '../physics/units.js';
import { el } from './dom.js';

const CELLS = [
  { k: 'side', name: 'CORNER', text: v => (v ? `${v.toFixed(2)} g` : 'SPINS'), step: 0.01, by: v => v.toFixed(2), more: 1 },
  { k: 'spare', name: 'BALANCE', text: v => `${v >= 0 ? 'Nose' : 'Tail'} ${Math.abs(v).toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
  { k: 'exit', name: 'EXIT', text: v => (v ? `${v.toFixed(1)} mph` : 'SPINS'), step: 0.1, by: v => v.toFixed(1), more: 1 },
  { k: 'lift', name: 'LIFT-OFF', text: v => `${v >= 0 ? '+' : ''}${v.toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
  { k: 'stop', name: 'STOP', unit: 'stop', more: -1 },
  { k: 'turn', name: 'TURN-IN', text: v => `+${v.toFixed(0)}%`, step: 1, by: v => `${v.toFixed(0)}%` },
];
const secs = v => (v ? `${v.toFixed(2)} s` : '-'), SLIDES = [
  { k: 'goes', name: 'BREAKS IN', text: secs, step: 0.01, by: v => v.toFixed(2) },
  { k: 'angle', name: 'ANGLE', text: v => `${v.toFixed(0)}\u00b0`, step: 1, by: v => v.toFixed(0) },
  { k: 'kept', name: 'SPEED', text: v => `${v.toFixed(1)} mph`, step: 0.1, by: v => v.toFixed(1), more: 1 },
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
const known = new Map(); // results, by car, tune and parts
let last = 0, open, before; // open: the group of sliders whose "?" is open; before: the last result shown, which stays until the next one is there

/** What a test found, if it is done. */
export const found = test => known.get(test.key);
/** Drives tests, [{ key, start(testDrive) }], one small part at a time with a breath between them, so that a finger on a slider goes first. show() after each. What was asked before is dropped. */
export function measure(tests, show) {
  const turn = ++last, todo = tests.filter((t, i) => !known.has(t.key) && tests.findIndex(o => o.key === t.key) === i);
  let drive;
  function work() {
    if (turn !== last || !todo.length) return;
    const out = (drive ||= todo[0].start(testDrive))();
    if (out) { if (known.size > 80) known.clear(); known.set(todo.shift().key, out); drive = null; show(); }
    setTimeout(work, 8);
  }
  setTimeout(work, 120);
}
/** The rows of a test there, for a list of names: [{ k, name, text(value), step, by(difference), or unit: a name from rowsIn() (units.js), more: 1 if more is better, -1 if less is }]. */
export const cellsOf = (on, names) => (on === 'drift' ? SLIDES : CELLS).filter(c => names.includes(c.k) && (c.k !== 'spare' || on === 'road'));
/** How far b is from a, in words and arrows: '=' if the player could not tell. */
export function apart({ k, step, by }, a, b) {
  const d = Math.round((b[k] - a[k]) / step) * step, spins = !a[k] !== !b[k] && k !== 'spare' && k !== 'lift';
  return { d: spins ? 0 : d, text: spins || !d ? '=' : `${d > 0 ? '\u25B2' : '\u25BC'} ${by(Math.abs(d))}` };
}

/** tuning: from physics/tuning.js; group: the sliders above. opts: the settings. Returns the strip, or null where the set-up counts for nothing. */
export function readout(tuning, group, opts) {
  const now = tuning.test(), was = tuning.test(true);
  if (!now) return null;
  const { on } = now, units = rowsIn(opts), list = shown(group, on).map(c => (c.unit ? { ...c, ...units[c.unit] } : c)), cells = list.map(({ k, name }) => ({ value: el('b', {}, '\u2026'), by: el('small', {}, ''), k, name })), about = el('p', { hidden: open !== group }, [ABOUT[on], LAST[list.at(-1).k]?.[on], `Arrows: against ${tuning.reference}. Hold the figures to see that one\u2019s.`].filter(Boolean).join(' '));
  const why = el('button.why', { key: 'why-test', 'aria-label': 'About the test drive', 'aria-expanded': String(open === group), onclick: () => { open = open === group ? null : group; about.hidden = !open; why.setAttribute('aria-expanded', String(!!open)); } });
  let held = false;
  const hold = down => () => { if (held !== down) { held = down; show(); } }, press = { onpointerdown: hold(true), onpointerup: hold(false), onpointercancel: hold(false), onpointerleave: hold(false), oncontextmenu: e => e.preventDefault() }, back = el('button.hold', { ...press, key: 'before', 'aria-label': `Hold to see ${tuning.reference}`, onblur: hold(false), onkeydown: e => { if (e.key === ' ' || e.key === 'Enter') hold(true)(); }, onkeyup: hold(false) }, 'BEFORE');
  const box = el('div.tested.told', {}, el('div.cells', { ...press, style: `--n:${list.length}` }, cells.map(c => el('div', { key: `test-${c.k}` }, el('span', {}, c.name), c.value, c.by))), el('div.keys', {}, back, why), about);
  function show() {
    const done = found(now), a = done || (before?.car === now.car && before.on === on && before.out), b = found(was);
    if (done) before = { car: now.car, on, out: done };
    box.classList.toggle('busy', !done);
    box.classList.toggle('held', held);
    back.disabled = !b;
    list.forEach((c, i) => {
      if (!a) return;
      cells[i].value.textContent = c.text((held && b ? b : a)[c.k]);
      cells[i].by.textContent = held ? 'before' : b ? apart(c, b, a).text : '=';
    });
  }
  show();
  measure([now, was], show);
  return box;
}
