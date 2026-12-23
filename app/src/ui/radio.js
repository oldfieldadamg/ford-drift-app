// The radio on screen: the card that names a new song, and the panel to pick a station or a song.
import { STATIONS } from '../audio/stations.js';
import { button, check, choice, el, slider } from './dom.js';
import { SETTINGS } from './settings-list.js';

const line = ({ artist, album }) => [artist, album].filter(Boolean).join(' \u00b7 ');
const cover = art => el(`div.cover${art ? '' : '.none'}`, art ? { style: `background-image:url("${art}")` } : {});
const heading = (music, radio) => ({ radio: STATIONS[radio.station]?.name, file: 'YOUR MUSIC', synth: 'BUILT-IN EUROBEAT' }[music.source]);

/** Slides in for six seconds with every new song. */
export function createSongCard(music, radio) {
  const card = el('div.songcard', { 'aria-live': 'polite' });
  let shown = '', timer, waiting;
  /** An upright phone has room for one thing to read: a message or the tip to turn the phone goes first. */
  const taken = () => { const tip = document.querySelector('.rotate'); return !!document.querySelector('#note.show') || (!!tip && getComputedStyle(tip).display !== 'none' && getComputedStyle(tip).visibility !== 'hidden'); };
  /** In a drag run the card would cover the hint under the tree, which stands there until the launch. */
  const staging = () => !!document.querySelector('#hTree [data-hud=hint]')?.getClientRects().length;
  const portrait = window.matchMedia('(orientation: portrait)');
  document.body.append(card);
  return {
    show() {
      clearTimeout(waiting);
      if (staging() || portrait.matches && taken()) { waiting = setTimeout(() => this.show(), 400); return; }
      const now = music.about, title = now?.title, key = title && `${heading(music, radio)} ${title}`;
      if (!music.wanted || !key) return;
      card.replaceChildren(cover(now.art), el('div', {}, el('small', {}, heading(music, radio), el('i', {}, ' \u00b7 NOW PLAYING')), el('b', {}, title), el('span', {}, line(now))));
      if (key === shown && card.classList.contains('on')) return; // only its cover came later
      shown = key;
      card.classList.remove('on');
      void card.offsetWidth; // starts again
      card.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => card.classList.remove('on'), 6000);
    },
  };
}

/** opts(): save.opts. set(key, value) saves a setting. onOpen(), onClose(): the panel. */
export function createRadioPanel({ music, radio, file, opts, set, onOpen, onClose }) {
  let box;
  function draw() {
    const now = music.about, from = music.source, o = opts(), setting = key => SETTINGS.find(s => s.key === key), focus = box.contains(document.activeElement) && document.activeElement.dataset.key, y = box.querySelector('.songs')?.scrollTop || 0;
    const stations = [['auto', 'Auto: follows the race type'], ...setting('radioStation').choices.slice(1), ['synth', 'Built-in eurobeat (no files)'], ...(file.name ? [['file', `Your music: ${file.name}`]] : [])];
    box.replaceChildren(...[
      el('strong', {}, 'Radio'),
      el('div.nowplaying', {}, cover(now?.art), el('div', {}, el('small', {}, from === 'radio' ? `${heading(music, radio)} \u00b7 ${STATIONS[radio.station].about}` : heading(music, radio)), el('b', {}, now?.title || '\u2014'), el('span', {}, now ? line(now) : ''))),
      el('div.buttons', {}, button(o.musicOn === false ? 'MUSIC: OFF' : 'MUSIC: ON', { key: 'r-on', 'aria-pressed': o.musicOn !== false, onclick: () => set('musicOn', o.musicOn === false) }), button('NEXT SONG', { key: 'r-next', disabled: !music.wanted, onclick: () => music.next() })),
      choice({ label: 'Station', key: 'r-station', options: stations, value: o.musicSrc === 'synth' || (o.musicSrc === 'file' && file.name) ? o.musicSrc : o.radioStation || 'auto', onchange: v => { const other = ['synth', 'file'].includes(v); if (!other) set('radioStation', v); set('musicSrc', other ? v : 'radio'); } }),
      slider({ label: 'Music volume', key: 'r-volume', ...pick(setting('music')), value: o.music ?? 0.6, oninput: v => set('music', v) }),
      check({ label: 'Shuffle', key: 'r-shuffle', value: o.radioShuffle !== false, onchange: v => set('radioShuffle', v) }),
      from === 'radio' && el('div.songs', { role: 'group', 'aria-label': 'Songs' }, radio.list.map(s => el('button', { key: `song-${s.song.file}`, 'aria-pressed': s.on, disabled: !!s.song.bad, onclick: () => { if (o.musicOn === false) set('musicOn', true); radio.pick(s.song); } }, el('b', {}, s.title), s.artist && el('small', {}, s.artist)))),
      el('div.buttons', {}, button('DONE', { key: 'r-done', onclick: () => box.close() }, 'main')),
    ].filter(Boolean));
    const songs = box.querySelector('.songs');
    if (songs) songs.scrollTop = y;
    if (focus) box.querySelector(`[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  }
  return {
    get open() { return !!box; },
    redraw() { if (box) draw(); },
    show() {
      if (box) return;
      box = el('dialog.ask.radio', { 'aria-label': 'Radio' });
      onOpen();
      draw();
      box.onclose = () => { box.remove(); box = undefined; onClose(); };
      document.body.append(box);
      box.showModal();
      box.querySelector('[data-key="r-done"]').focus();
      box.scrollTop = 0;
    },
  };
}
const pick = ({ min, max, step, show }) => ({ min, max, step, show });
