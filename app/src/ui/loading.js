// The loading screen, #boot in index.html. It is there before any script runs, and its movement is plain CSS, so it goes on while the page is busy.
const TIPS = [
  'Lift off the gas to tighten a slide, add gas to widen it.', 'The handbrake starts a slide. The gas keeps it going.', 'Look where you want to go and steer into the slide.',
  'Link one drift into the next: the multiplier only drops when you straighten up for too long.', 'Every game type starts on its own drive mode. Pick another under GARAGE, Tuning.', 'A gamepad works too. Press any button on it.',
];

const nextFrame = () => new Promise(done => requestAnimationFrame(() => setTimeout(done))); // the screen has changed before the busy part begins

/** root: #boot. show() and step() can be waited for before something that keeps the page busy. */
export function createLoading(root, random = Math.random) {
  const part = name => root.querySelector(`[data-boot="${name}"]`), [title, what, bar, tip, note] = ['title', 'what', 'bar', 'tip', 'note'].map(part);
  let share = 0, slow;
  const wait = () => { clearTimeout(slow); note.textContent = ''; slow = setTimeout(() => { note.textContent = 'Still loading. This connection is slow.'; }, 12000); };
  function put(to) { share = to; bar.style.transform = `scaleX(${to})`; }
  return {
    get open() { return !root.classList.contains('gone'); },
    /** The page has its scripts: from here on the bar shows what is really there. It goes on from where the page's own animation is. */
    take() {
      const now = new DOMMatrixReadOnly(getComputedStyle(bar).transform).a;
      bar.style.animation = 'none';
      put(now);
      void bar.offsetWidth; // so that the next step moves
      put(Math.max(now, 0.4)); // the scripts are the first big part
      window.bootDone?.();
      wait();
    },
    /** Before a run. */
    show(name, words) {
      title.textContent = name;
      what.textContent = words;
      tip.textContent = TIPS[Math.floor(random() * TIPS.length)];
      bar.style.transition = 'none';
      put(0.04);
      void bar.offsetWidth;
      bar.style.transition = '';
      root.classList.remove('gone');
      wait();
      return nextFrame();
    },
    /** to: 0 to 1, it never goes back. words: what is happening now. */
    step(to, words) { if (this.open && to > share) put(Math.min(1, to)); if (words) what.textContent = words; return words && nextFrame(); },
    /** Once the first picture is drawn. Costs nothing when it is closed. */
    done() { if (!this.open) return; clearTimeout(slow); put(1); root.classList.add('gone'); },
  };
}
