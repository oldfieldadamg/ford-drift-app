// What stands on the picture before a run and after it: thin type without boxes, the outline of the track, three figures, and a few buttons. src/bookend-shots.js says when.
import { placeOf } from '../core/layouts.js';
import { button, el } from './dom.js';
import './bookend.css';

/** Where the real tracks are. */
const PLACES = {
  suzuka: 'Mie, Japan', spa: 'Stavelot, Belgium', nurb: 'N\u00fcrburg, Germany', brands: 'Kent, England', zandvoort: 'North Holland, Netherlands', rbring: 'Styria, Austria', tsukuba: 'Ibaraki, Japan', laguna: 'California, USA', roadatlanta: 'Georgia, USA', lydden: 'Kent, England',
  mcentral: 'Detroit, Michigan', mctoday: 'Detroit, Michigan', burnyard: 'Irwindale, California', irwindale: 'Irwindale, California', m1concourse: 'Pontiac, Michigan', ebisukita: 'Fukushima, Japan', ebisunishi: 'Fukushima, Japan', ebisuminami: 'Fukushima, Japan', motorland: 'Aomori, Japan', haruna: 'Gunma, Japan', irohadown: 'Tochigi, Japan', irohaup: 'Tochigi, Japan', motorlandsp: 'Aomori, Japan', ddc: 'Dearborn, Michigan', usair: 'Shawano, Wisconsin', grange: 'Apple Valley, California', woodward: 'Royal Oak, Michigan',
};
const NAMES = { start: 'Start', tune: 'Tuning', next: 'Next track', retry: 'Again', more: 'More' };

/** onPress(name): start, tune, next, retry or more. */
export function createCard(body, onPress) {
  const top = el('div.top'), seen = el('div.seen'), foot = el('div.foot'), veil = el('div.veil'), box = el('div', { hidden: true }, top, seen, foot);
  let dark = 0, map;
  box.id = 'bookend';
  body.append(box, veil); // the dark also comes when the words are gone
  const buttons = names => el('div.buttons', {}, names.map((n, i) => { const b = button(NAMES[n], { onclick: e => { e.stopPropagation(); onPress(n); } }, i ? '' : 'main'); b.dataset.bookend = n; return b; }));
  function show(kind, above, below, names) {
    body.classList.add('bookended');
    box.className = kind;
    top.replaceChildren(...above);
    foot.replaceChildren(...below, buttons(names));
    box.hidden = false;
    foot.querySelector('button').focus({ preventScroll: true });
  }
  box.addEventListener('click', () => { if (box.className === 'before') onPress('start'); });
  return {
    box, placeOf: id => PLACES[placeOf(id)],
    /** The part of the screen where the car is to be seen. */
    free: () => seen.getBoundingClientRect(),
    /** card: from introOf(). track: its id, for the outline. */
    before({ place, name, facts }, track) {
      const lines = facts.map(f => el('p', {}, f)), outline = el('div.outline', { 'aria-hidden': 'true' });
      map = track;
      show('before', [el('small', {}, place), el('strong', {}, name), ...lines, outline], [], ['start', 'tune']);
      import('../../data/track-drawings.json').then(({ default: all }) => {
        const d = map === track && all[track];
        if (!d?.road) return;
        outline.innerHTML = `<svg><path d="${d.road}"/></svg>`;
        const { x, y, width, height } = outline.querySelector('path').getBBox();
        outline.firstChild.setAttribute('viewBox', `${x} ${y} ${width} ${height}`); // in line with the words
      }, e => console.info(e));
    },
    /** name: the track. head: [text, small letters behind it], said: a line below it, facts: [[name, value, praise]], all from endRun(). */
    after({ name, head: [text, unit], said, facts }, names) {
      show('after', [el('small', {}, name), el(`strong${`${text}${unit || ''}`.length > 6 ? '.long' : ''}`, {}, text, unit && el('i', {}, unit)), said && el('p', {}, said)].filter(Boolean),
        [el('dl', {}, facts.map(([what, value, praise]) => el('div', {}, el('dt', {}, what), el('dd', {}, praise && el('em', {}, praise), value))))], names);
    },
    /** How dark the picture is, 0 to 1. */
    dark(share) { if (share !== dark) { dark = share; veil.style.opacity = share; } },
    hide() { box.hidden = true; body.classList.remove('bookended'); },
  };
}
