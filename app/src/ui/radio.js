// The card that names a new song. The panel to pick a station or a song is in radio-panel.js, loaded when it is opened.
import { STATIONS } from '../audio/stations.js';
import { el } from './dom.js';
import { freeSpot, takenPlaces } from './free-spot.js';

export const line = ({ artist, album }) => [artist, album].filter(Boolean).join(' \u00b7 ');
export const cover = art => el(`div.cover${art ? '' : '.none'}`, art ? { style: `background-image:url("${art}")` } : {});
export const heading = (music, radio) => ({ radio: STATIONS[radio.station]?.name, file: 'YOUR MUSIC', synth: 'BUILT-IN EUROBEAT' }[music.source]);

/** Slides in for six seconds with every new song. */
export function createSongCard(music, radio) {
  const card = el('div.songcard', { 'aria-live': 'polite' });
  let shown = '', timer, waiting, spot, tries = 0;
  /** In a drag run the card would cover the hint under the tree, which stands there until the launch. */
  const staging = () => !!document.querySelector('#hTree [data-hud=hint]')?.getClientRects().length;
  /** Off the controls and readouts of a phone, wherever the player has them. False: there is no room. Elsewhere radio.css says where it is. */
  function place() {
    const area = document.getElementById('touch').getBoundingClientRect(); // the screen without its notch, 0 wide without phone controls
    const { classList } = document.body;
    if (classList.contains('inmenu') || !classList.contains('touchui')) return true;
    if (!area.width) return false; // paused: the controls it has to avoid come back later
    const edge = { left: Math.max(area.left, 12), top: Math.max(area.top, 8), right: Math.min(area.right, innerWidth - 12), bottom: Math.min(area.bottom, innerHeight - 8) };
    const find = () => freeSpot({ width: card.offsetWidth, height: card.offsetHeight }, edge, takenPlaces(), { x: edge.left, y: 104 }, spot);
    spot = find();
    if (!spot) { card.classList.add('slim'); spot = find(); } // only the title
    if (spot) { card.style.setProperty('--x', `${spot.x}px`); card.style.setProperty('--y', `${spot.y}px`); }
    return !!spot;
  }
  const hide = () => { clearInterval(timer); card.classList.remove('on'); };
  document.body.append(card);
  return {
    place,
    /** again: it is looking for room once more. After ten seconds without any the song goes unnamed: better than over the car. */
    show(again = false) {
      clearTimeout(waiting);
      if (!again) tries = 0;
      const now = music.about, title = now?.title, key = title && `${heading(music, radio)} ${title}`;
      if (!music.wanted || !key) return;
      const later = () => { waiting = setTimeout(() => this.show(true), 400); };
      if (staging()) { later(); return; }
      card.replaceChildren(cover(now.art), el('div', {}, el('small', {}, heading(music, radio), el('i', {}, ' \u00b7 NOW PLAYING')), el('b', {}, title), el('span', {}, line(now))));
      if (key === shown && card.classList.contains('on')) return; // only its cover came later
      hide();
      spot = undefined;
      card.classList.remove('slim');
      if (!place()) { if (document.getElementById('touch').clientWidth) tries++; if (tries < 25) later(); return; }
      shown = key;
      void card.offsetWidth; // starts again
      card.classList.add('on');
      const end = performance.now() + 6000;
      timer = setInterval(() => { if (performance.now() > end || !place()) hide(); }, 300); // controls can move while it is up: a turned phone, another layout
    },
  };
}

/** The panel, from createRadioPanel(what), which is only downloaded when it is opened. */
export function radioDoor(what) {
  let panel, asked = false;
  return {
    get open() { return asked || !!panel?.open; },
    redraw() { panel?.redraw(); },
    show() {
      if (panel) { panel.show(); return; }
      if (asked) return;
      asked = true;
      import('./radio-panel.js').then(m => { (panel = m.createRadioPanel(what)).show(); }, console.info).then(() => { asked = false; });
    },
  };
}
