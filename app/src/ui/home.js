// The start screen: on-road or off-road. START repeats what was picked last on that side with one press, CARS & TRACKS opens its page. Behind it the player's two cars are filmed (filming.js).
import { SIDES, pickOf, typeName } from '../core/sides.js';
import { VERSION } from '../core/version.js';
import { button, el } from './dom.js';
import { trackName } from './drive.js';
import { padHints } from './pad-hints.js';

const ABOUT = { on: 'Drift, circuits, mountain roads, drag', off: 'Trails, dunes, rocks, mud and water' };

/** game: see menu.js. pages: { id: name } of the menu's pages; the first one is what the two panels open. */
export function createHome(game, pages) {
  const credits = el('div.credits'), area = el('div.shot'), fade = el('div.fade', { 'aria-hidden': 'true' }), made = {};
  const panels = Object.entries(SIDES).map(([side, name]) => {
    const what = el('p'), start = button('START', { key: `start-${side}`, onclick: () => game.take(side, true) }, 'main'), open = button('CARS & TRACKS', { key: `open-${side}`, 'aria-label': `${name}: cars and tracks`, onclick: () => { game.show('drive'); game.take(side); } });
    made[side] = { what, start, open };
    return el(`section.${side}`, { 'aria-label': name }, el('h2', {}, name), el('p.about', {}, ABOUT[side]), what, el('div.buttons', {}, open, start));
  });
  const box = el('div.start', {}, fade, el('header', {}, el('h1', {}, el('small', {}, `FAN MADE \u00b7 V${VERSION.toUpperCase()}`), 'Drift App'), credits), area, el('div.panels', {}, panels),
    el('nav', { 'aria-label': 'Pages' }, Object.entries(pages).slice(1).map(([id, name]) => el('button', { key: `home-${id}`, onclick: () => game.show(id) }, name))), padHints({ ok: 'Select', pages: 'Pages', go: 'Drive' }).box);
  return {
    box,
    /** The free part of the screen, where the car is filmed. */
    area,
    /** Between two shots the picture goes dark for a moment. */
    set dark(on) { fade.classList.toggle('on', on); },
    draw(busy) {
      const { sim, choice } = game, cars = sim.garage.cars();
      credits.textContent = `\u2605 ${sim.garage.credits.toLocaleString('en-US')}`;
      credits.setAttribute('aria-label', `${sim.garage.credits} credits`);
      for (const [side, { what, start, open }] of Object.entries(made)) {
        const pick = pickOf(sim, choice, side);
        what.replaceChildren(el('b', {}, cars.find(c => c.id === pick.car)?.name), el('span', {}, `${trackName(pick.track, sim)} \u00b7 ${typeName(pick)}`));
        start.disabled = open.disabled = busy;
      }
    },
    /** START on a gamepad: the side where the focus is, or the one that was driven last. */
    go() { (Object.values(made).find(m => m.start.closest('section').contains(document.activeElement)) || made[box.closest('.off') ? 'off' : 'on']).start.click(); },
    /** On START of the side that was driven last. */
    focus() { made[box.closest('.off') ? 'off' : 'on'].start.focus({ preventScroll: true }); },
  };
}
