// The list of a run's laps, to keep one: see keeping.js.
import { lapTime } from '../core/format.js';
import { HERE, aboutLap, dayOf } from '../core/laps.js';
import { button, el } from './dom.js';

/** found: lapsOf() of modes/tape-lap.js. Resolves when the box is closed. */
export function keepPage({ found, best, laps, track, keep, chase }) {
  return new Promise(done => {
    const box = el('dialog.ask.pick-list.laps', { 'aria-label': 'Keep a lap' }), shut = text => button(text, { onclick: () => box.close() });
    let pick = best(found);
    const say = (title, ...rest) => box.replaceChildren(el('strong', {}, title), ...rest.filter(Boolean));
    function choose() {
      const old = laps.leaves(track), here = old?.track === track;
      say('Which lap should lead?',
        el('p', {}, 'The car in front will drive exactly this lap, round after round. You chase it.'),
        el('div.list', {}, found.slice(-12).reverse().map(l => el('button', { type: 'button', disabled: !l.ok, 'aria-pressed': l === pick, onclick: () => { pick = l; choose(); } }, `Lap ${l.nr} · ${lapTime(l.t)}`, el('small', {}, l.ok ? `${aboutLap(l)}${l.spun ? ', with a spin' : ''}` : `${l.why}.`)))),
        old && el('p', {}, here ? `${HERE} laps are kept here already. The one of ${dayOf(old)}, ${lapTime(old.t)}, makes room.` : `The storage for laps is full. The oldest one, ${lapTime(old.t)} of ${dayOf(old)} on another track, makes room.`),
        el('div.buttons', {}, shut('CANCEL'), button('KEEP THIS LAP', { disabled: !pick, onclick: store }, 'main')));
      box.querySelector(pick ? '.main' : 'button')?.focus();
    }
    function store() {
      if (!keep(pick)) { say('There is no room for this lap', el('p', {}, 'This browser gives the game no more storage. Delete a lap that you no longer chase on the DRIVE page, or clear the ghosts in the settings, and try again.'), el('div.buttons', {}, shut('OK'))); return; }
      say('The lap is kept', el('p', {}, 'Find it on the DRIVE page: Drift, Opponents, \u201cYour kept lap\u201d.'), el('div.buttons', {}, shut('NOT NOW'), button('CHASE IT', { onclick() { box.close(); chase(); } }, 'main')));
      box.querySelector('.main').focus();
    }
    box.onclose = () => { box.remove(); done(); };
    document.body.append(box);
    box.showModal();
    if (found.length) choose();
    else say('No whole lap yet', el('p', {}, 'Drive a lap from the line to the line, and a few seconds past it. Then come back here to keep it.'), el('div.buttons', {}, button('OK', { onclick: () => box.close() }, 'main')));
  });
}
