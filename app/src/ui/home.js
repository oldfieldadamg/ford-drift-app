// The start screen: one picture cut in two, on-road above and off-road below (side by side on a phone held sideways). The half that is picked is larger and in colour. A press on it opens its page; a press on the other one picks that first.
// The cars are filmed in the game itself (tools/hero), so that both can be seen at once on any phone. The films are fetched after the first picture and never by a run that starts from an address.
import { SIDES, sideOf } from '../core/sides.js';
import { NAME, VERSION } from '../core/version.js';
import { button, el } from './dom.js';
import { padHints } from './pad-hints.js';
import { FILMS } from './hero-films.js';

const ABOUT = { on: 'Circuits, mountain roads, drifting and drag racing', off: 'Trails, dunes, rocks, mud and water' };
const SAID = { friends: 'Drive with friends', help: 'Help', settings: 'Settings' };
const icon = inside => { const i = el('i', { 'aria-hidden': 'true' }); i.innerHTML = `<svg viewBox="0 0 24 24">${inside}</svg>`; return i; };
const ICONS = {
  friends: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.3-3.6 2.7-5.6 6-5.6s5.7 2 6 5.6M15.5 5.7a3 3 0 0 1 .6 5.7M17.7 13.9c2 .7 3.1 2.5 3.3 5.1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.4a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2M12 16.8v.2"/>',
  settings: '<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/>',
};

/** game: see menu.js. still(): the player has switched moving cameras off in the menus. */
export function createHome(game, still) {
  let side, wasOn = true, playing = false; // wasOn: this half was picked before the finger or the key came down on it
  const made = {}, halves = Object.entries(SIDES).map(([id, name]) => {
    const film = el('div.film', { 'aria-hidden': 'true' }), choose = el('button', { key: `open-${id}`, onpointerdown: () => { wasOn = side === id; }, onpointermove: e => { if (e.pointerType === 'mouse' && side !== id && (e.movementX || e.movementY)) pick(id); }, onfocus: () => pick(id),
      onclick(e) { const enter = e.detail === 0 || wasOn; pick(id); if (enter) { game.show('drive'); game.take(id); } } },
    el('b', {}, name), el('span.about', {}, ABOUT[id]), el('span.go', { 'aria-hidden': 'true' }, 'Enter'));
    made[id] = { choose, film };
    return el(`section.${id}`, {}, film, choose);
  });
  const box = el('div.start', {}, el('div.halves', {}, halves), el('header', {}, el('h1', {}, NAME, el('small', {}, `FAN MADE \u00b7 V${VERSION.toUpperCase()}`)),
    el('nav', { 'aria-label': 'More' }, Object.keys(ICONS).map(id => { const b = button('', { key: `home-${id}`, 'aria-label': SAID[id], title: SAID[id], onclick: () => (id === 'friends' ? game.friends() : game.show(id)) }); b.append(icon(ICONS[id])); return b; }))),
    padHints({ ok: 'Enter', go: 'Drive' }).box);

  function pick(id) {
    side = id;
    box.dataset.side = id;
    for (const [k, { choose }] of Object.entries(made)) choose.setAttribute('aria-pressed', String(k === id));
  }
  const videos = () => [...box.querySelectorAll('video')];
  /** Which shape of film suits the halves of this screen. */
  const shape = () => { const { clientWidth: w, clientHeight: h } = box; return w > h * 0.95 ? 'wide' : 'tall'; };
  function fetchFilms() {
    const now = shape(), saving = globalThis.navigator?.connection?.saveData;
    if (box.dataset.shape === now) return;
    box.dataset.shape = now;
    for (const [id, { film }] of Object.entries(made)) {
      const { picture, video } = FILMS[id][now], img = el('img', { src: picture, alt: '', decoding: 'async', onload() { film.classList.add('there'); } });
      film.replaceChildren(img);
      if (saving || still()) continue;
      const v = el('video', { muted: true, loop: true, playsInline: true, preload: 'auto', src: video, onplaying() { film.classList.add('moves'); } });
      v.muted = true; // iPhones only start a film by themselves that is silent and inside the page
      film.append(v);
    }
    play();
  }
  /** Without a film (a phone that saves power, a browser that cannot play it) the picture itself moves slowly, by home.css. */
  function play() { for (const v of videos()) if (playing) v.play().catch(() => {}); else v.pause(); }
  document.addEventListener('visibilitychange', () => { if (playing) for (const v of videos()) if (document.hidden) v.pause(); else v.play().catch(() => {}); });
  window.addEventListener('resize', () => { if (playing) fetchFilms(); });

  return {
    box,
    draw(busy) {
      if (!side) pick(sideOf(game.choice.track, game.sim.tracks.good));
      box.classList.toggle('still', still());
      for (const { choose } of Object.values(made)) choose.disabled = busy;
    },
    /** The films run while the start screen is shown, from the first picture on. */
    set playing(on) { if (playing === on) return; playing = on; if (on) { fetchFilms(); play(); } else { play(); side = undefined; } },
    get playing() { return playing; },
    /** START on a gamepad: drives what was picked last on the half that is picked. */
    go() { game.take(side, true); },
    focus() { made[side ?? 'on'].choose.focus({ preventScroll: true }); },
  };
}
