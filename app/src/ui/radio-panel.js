// The panel to pick a station or a song.
import { STATIONS } from '../audio/stations.js';
import { button, check, choice, el, slider } from './dom.js';
import { cover, heading, line } from './radio.js';
import { SETTINGS } from './settings-list.js';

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
