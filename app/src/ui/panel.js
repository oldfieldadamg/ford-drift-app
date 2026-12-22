// The one panel over the game: loading, tap to start, paused, results and errors. The menu replaces most of it in slice 7.
const BUTTONS = {
  start: 'START', resume: 'RESUME', retry: 'RETRY', next: 'NEXT TRACK', restart: 'RESTART', reset: 'RECOVER CAR', camera: 'CAMERA', centre: 'RECENTRE TILT', finish: 'FINISH & BANK',
};

/** root: #shade in index.html. onPress(name) gets the name of a button above. */
export function createPanel(root, onPress) {
  const [title, detail, rows, buttons, more] = ['title', 'detail', 'rows', 'buttons', 'more'].map(n => root.querySelector(`[data-panel="${n}"]`));
  let main;
  return {
    get open() { return !root.hidden; },
    get main() { return main; },
    /** names: buttons, the first one is the main one. options: show the pickers. facts: [[name, value]]. labels: { button: other words }. */
    show({ title: words, detail: text = '', facts = [], names = [], options = false, labels = {} }) {
      root.hidden = false;
      title.textContent = words;
      detail.textContent = text;
      rows.replaceChildren(...facts.map(([name, value]) => {
        const row = document.createElement('div'), b = document.createElement('b');
        b.textContent = value;
        row.append(name, b);
        return row;
      }));
      buttons.replaceChildren(...names.map((name, i) => {
        const b = document.createElement('button');
        Object.assign(b, { type: 'button', textContent: labels[name] || BUTTONS[name], className: i ? '' : 'main' });
        b.dataset.do = name;
        b.addEventListener('click', () => onPress(name));
        return b;
      }));
      more.hidden = !options;
      main = names[0];
      root.scrollTop = 0;
      buttons.firstChild?.focus({ preventScroll: true });
    },
    label(name, words) { const b = buttons.querySelector(`[data-do="${name}"]`); if (b) b.textContent = words; },
    hide() { root.hidden = true; main = undefined; },
  };
}
