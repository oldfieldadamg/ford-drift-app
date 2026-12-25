// Puts the readouts on the screen. The four layouts for phones are in hud.css.
import { createMinimap } from './minimap.js';
import { hasBoost, incline, lowRange, readouts, revs, tachScale } from './readouts.js';

const LAYOUTS = ['clean', 'top', 'min', 'classic'];
const HEAT = { cold: '#7fb7ff', good: '#7fe08a', hot: '#ff6b4a' };
export const layoutOf = opts => (LAYOUTS.includes(opts.hudStyle) ? opts.hudStyle : 'clean');

export function createHud(root) {
  const el = Object.fromEntries([...root.querySelectorAll('[data-hud]')].map(e => [e.dataset.hud, e]));
  const text = (name, value) => { if (el[name].textContent !== value) el[name].textContent = value; };
  const width = (name, share) => { el[name].style.width = `${(share * 100).toFixed(1)}%`; };
  const lights = Object.fromEntries([...el.tree.querySelectorAll('[data-light]')].map(e => [e.dataset.light, [...e.children]])), grips = [...el.grips.children], lamps = [...el.aids.children], map = createMinimap(el.map);
  let scale, fresh, redline = 7000, shown, noteEnds;
  return {
    toast({ text: words, color, big }) {
      const t = el.toast;
      t.textContent = words === 'RESET' || words === 'RESET TO TRACK' ? 'RECOVERED' : words;
      t.style.color = color || '#fff';
      t.classList.toggle('big', !!big);
      t.classList.remove('show');
      void t.offsetWidth; // starts the animation again
      t.classList.add('show');
    },
    note({ text: words, color, secs }) {
      el.note.textContent = words;
      el.note.style.color = color || '#fff';
      el.note.classList.add('show');
      clearTimeout(noteEnds);
      noteEnds = setTimeout(() => el.note.classList.remove('show'), (secs || 2) * 1000);
    },
    /** A new run, or new settings. red: the engine's redline. touch: phone controls are on. track: sim.track. */
    start({ red, opts, touch, track }) {
      fresh = true;
      map.start(track, { mode: layoutOf(opts) === 'min' && touch ? 'off' : opts.minimap, small: touch });
      redline = red;
      shown = undefined;
      scale = tachScale(red);
      el.redzone.style.width = `${(1 - red / scale.max) * 100}%`;
      el.marks.replaceChildren(...scale.marks.map(r => {
        const m = document.createElement('span');
        m.textContent = r / 1000;
        m.style.left = `${r / scale.max * 100}%`;
        m.classList.toggle('red', r >= red);
        return m;
      }));
      for (const l of LAYOUTS) root.classList.toggle(`hud-${l}`, l === layoutOf(opts));
      root.classList.toggle('touchui', touch);
      root.classList.toggle('nohelp', opts.help === false);
      root.classList.toggle('roam', !!track.park && !!touch);
    },
    /** others: { dots, ghost } for the minimap. view: the camera's heading. engine: its revs as a share of the redline. dials: the driver sees a rev counter in the car. aids: which driver aids are on. */
    update(state, { track, save, maxSpeed, others, view, engine, dials, aids }, dt) {
      root.classList.toggle('dials', !!dials);
      const r = readouts(state, track, aids), top = r.mode || { label: 'DRIFT SCORE', big: r.score.total };
      text('label', top.label);
      text('big', top.big);
      text('small', r.mode?.small || '');
      el.chainrow.hidden = el.gracebar.hidden = !r.score;
      if (r.score) { text('chain', r.score.chain); text('mult', r.score.mult); width('grace', r.score.grace); }
      el.time.hidden = r.clock == null;
      text('clocklabel', r.clockLabel);
      text('clock', r.clock || '');
      text('laps', r.laps);
      text('speed', r.speed);
      text('gear', r.gear);
      el.slip.hidden = !r.angle && !r.aids;
      el.sliplabel.hidden = el.angle.hidden = !r.angle;
      el.aids.hidden = !r.aids;
      r.aids?.forEach((a, i) => { if (lamps[i].className !== a.state) lamps[i].className = a.state; });
      if (r.angle) { text('angle', r.angle.text); el.angle.classList.toggle('drifting', r.angle.drifting); }
      el.tree.hidden = !r.tree;
      if (r.tree) {
        for (const [name, pair] of Object.entries(r.tree.lights)) pair.forEach((on, i) => lights[name][i].classList.toggle('on', on));
        text('hint', r.tree.hint);
        el.hint.hidden = !r.tree.hint;
      }
      el.tandem.hidden = !r.tandem;
      if (r.tandem) { text('tandemtitle', r.tandem.title); text('tandemdetail', r.tandem.detail); el.tandem.classList.toggle('on', r.tandem.on); }
      const hill = incline(state, track, fresh ? undefined : dt);
      fresh = false;
      el.incline.hidden = !hill;
      if (hill) { text('gradelabel', hill.label); text('grade', hill.big); text('percent', hill.percent); text('roll', hill.detail); el.incline.classList.toggle('warn', hill.warn); }
      const low = hill && lowRange(state);
      el.low.hidden = el.lowkeys.hidden = el.lowpad.hidden = !low;
      if (low) { text('range', low.range); text('diffs', low.diffs); text('psi', low.psi); el.grips.hidden = !low.wheels; low.wheels?.forEach((w, i) => { if (grips[i].className !== w) grips[i].className = w; }); }
      map.draw(state, { view, ...others });
      el.zone.hidden = !r.zone;
      text('zone', r.zone);
      el.tyres.hidden = !r.tyres;
      if (r.tyres) { text('tyres', r.tyres.text); el.tyres.style.color = HEAT[r.tyres.heat]; }
      el.boostrow.hidden = !hasBoost(state, save);
      width('boost', state.boost / 100);
      shown = revs(state, redline, maxSpeed, shown, dt, engine);
      width('revs', Math.min(1, shown / scale.max));
      el.revs.style.background = shown >= redline * 0.97 ? '#ff4a4a' : shown >= redline * 0.88 ? '#ffc83d' : '#4aa3ff';
    },
  };
}
