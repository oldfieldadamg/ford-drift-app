// The panel over a run: loading, tap to start, paused, results and errors.
import { padHints } from './pad-hints.js';

const BUTTONS = {
  start: 'START', resume: 'RESUME', retry: 'RETRY', next: 'NEXT TRACK', restart: 'RESTART', reset: 'RECOVER CAR', elsewhere: 'START ELSEWHERE', camp: 'MAKE CAMP', camera: 'CAMERA', ghost: 'GHOST', radio: 'RADIO', centre: 'RECENTER TILT', sets: 'SETTINGS', tune: 'LIVE TUNING', seat: 'ADJUST COCKPIT VIEW', settings: 'SETTINGS',
  finish: 'FINISH & BANK', garage: 'CHANGE CAR', menu: 'MENU', boards: 'ONLINE BOARD', replay: 'DRONE REPLAY', keep: 'KEEP A LAP', builder: 'BACK TO THE BUILDER', reload: 'RELOAD', report: 'REPORT A BUG',
};

/** root: #shade in index.html. onPress(name) gets the name of a button above. */
export function createPanel(root, onPress) {
  const [title, detail, rows, more, buttons, below] = ['title', 'detail', 'rows', 'more', 'buttons', 'below'].map(n => root.querySelector(`[data-panel="${n}"]`));
  const hints = padHints({ ok: 'Select' });
  below.after(hints.box);
  let main;
  return {
    get open() { return !root.hidden; },
    get main() { return main; },
    /** names: buttons, the first one is the main one. facts: [[name, value]]. labels: { button: other words }. leave: more buttons in a group of their own, which end the run or leave it. */
    show({ title: words, detail: text = '', facts = [], names = [], labels = {}, leave = [] }) {
      root.hidden = false;
      title.textContent = words;
      detail.textContent = text;
      more.replaceChildren();
      below.replaceChildren();
      rows.replaceChildren(...facts.map(([name, value]) => {
        const row = document.createElement('div'), b = document.createElement('b');
        b.textContent = value;
        row.append(name, b);
        return row;
      }));
      const make = (name, i) => {
        const b = document.createElement('button');
        Object.assign(b, { type: 'button', textContent: labels[name] || BUTTONS[name], className: i ? '' : 'main' });
        b.dataset.do = name;
        b.addEventListener('click', () => onPress(name));
        return b;
      };
      const group = (text, list) => {
        const box = document.createElement('div');
        box.className = 'group';
        box.append(Object.assign(document.createElement('h3'), { textContent: text }), ...list.map(n => make(n, 1)));
        return box;
      };
      if (leave.length) buttons.replaceChildren(make(names[0], 0), group('THIS RUN', names.slice(1)), group('LEAVE THE RUN', leave));
      else buttons.replaceChildren(...names.map(make));
      main = names[0];
      hints.say({ ok: main && 'Select', go: main === 'resume' && 'Drive on' });
      root.scrollTop = 0;
      buttons.firstChild?.focus({ preventScroll: true });
    },
    /** Two more elements: above the buttons and below them. They go with the next show(). */
    add(above, under) { more.replaceChildren(above); below.replaceChildren(under); },
    label(name, words) { const b = buttons.querySelector(`[data-do="${name}"]`); if (b) b.textContent = words; },
    /** Out of sight for a moment, with everything on it. */
    aside(on) { root.hidden = on; },
    focus(name) { buttons.querySelector(`[data-do="${name}"]`)?.focus({ preventScroll: true }); },
    hide() { root.hidden = true; main = undefined; },
  };
}
