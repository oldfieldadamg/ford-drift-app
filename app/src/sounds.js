// Everything that is heard, put together: engine and tyres (audio/sound.js), music and radio, their keys and what they show on screen.
import { createMusic } from './audio/music.js';
import { loadOwnSong, saveOwnSong } from './audio/own-song.js';
import { createRadio, listSongs, musicFolder } from './audio/radio.js';
import { createSound } from './audio/sound.js';
import { createRadioPanel, createSongCard } from './ui/radio.js';

/**
 * sim(): the sim in use. place(): menu, play, pause or over. shipped: the songs the build found in music/.
 * hud: for short messages. changed(): the save has to be written. redraw(): the menu shows a setting that changed.
 */
export function createSounds({ page = window, sim, place, shipped, hud, changed, redraw }) {
  const opts = () => sim()?.save.opts || {}, element = () => Object.assign(new page.Audio(), { preload: 'auto' });
  const file = { audio: Object.assign(element(), { loop: true }), name: '' }, folder = musicFolder(page.location);
  const run = () => { const s = sim(); return s?.state && place() !== 'menu' ? { mode: s.state.gm, dirt: s.track.surf === 'dirt' || s.state.track === 'offroad' } : undefined; };
  let card, panel;
  const sound = createSound(opts, page, () => hud.note({ text: 'Your device is busy, so the engine sound is now the light one.', secs: 5 }));
  const onSong = () => { card.show(); panel.redraw(); };
  const radio = createRadio({ audio: element(), folder, opts, where: run, onSong });
  const music = createMusic({ opts, place, radio, file, onSong });
  function set(key, value) {
    opts()[key] = value;
    changed();
    if (key === 'radioShuffle') radio.shuffled();
    if (key === 'motor') sound.changed();
    sound.level();
    music.changed();
    if (key !== 'music') panel.redraw(); // not while the volume is being moved
  }
  card = createSongCard(music, radio);
  panel = createRadioPanel({ music, radio, file, opts, set, onOpen: () => { music.trial = true; }, onClose: () => { music.trial = false; redraw(); } });

  function wake() { // a browser allows sound only from a tap or a key
    if (!sim()) return;
    sound.unlock();
    if (sound.ctx) { sound.level(); music.connect(sound.ctx, sound.master); }
  }
  for (const type of ['pointerup', 'click', 'keydown', 'touchend']) page.addEventListener(type, wake, { capture: true, passive: true });
  setInterval(() => { sound.level(); music.tick(); }, 30);
  page.document.addEventListener('visibilitychange', () => { sound.hide(page.document.hidden); if (page.document.hidden) for (const a of [radio.audio, file.audio]) a.pause(); });
  const find = () => listSongs(folder, shipped).then(songs => { radio.songs = songs; });
  const ready = Promise.all([folder && find(), readFile()]);
  page.addEventListener('online', () => { for (const s of radio.songs) delete s.bad; }); // they may only have been out of reach

  async function readFile() {
    const own = await loadOwnSong();
    if (!own) return;
    if (file.audio.src) URL.revokeObjectURL(file.audio.src);
    file.audio.src = URL.createObjectURL(own.blob);
    file.name = own.name;
  }
  const keys = {
    mute() { set('mute', !opts().mute); hud.toast({ text: opts().mute ? 'MUTED' : 'SOUND ON' }); redraw(); },
    music() { if (place() === 'menu') return; set('musicOn', opts().musicOn === false); hud.toast({ text: opts().musicOn ? 'MUSIC ON' : 'MUSIC OFF' }); },
    song() { if (music.wanted) music.next(); },
    radio: () => panel.show(),
  };
  return {
    sound, music, radio, file, set, keys, ready, wake, get card() { return card; },
    burst: d => sound.burst(d.freq, d.q, d.secs, d.gain),
    hit: d => { if (d.player) sound.hit(d.impact); },
    /** A run begins. crowds: from the stage. */
    begin(crowds) { sound.crowds = crowds; sound.use(sim().state.car, true); music.fresh(); },
    /** Lets the player hear the car in the garage, or one from the Workshop: { id, pkg: { sound } }. */
    preview(car = sim().garage.raw) { sound.preview(car); },
    async pickFile(song) { await saveOwnSong(song); await readFile(); set('musicSrc', 'file'); },
  };
}
