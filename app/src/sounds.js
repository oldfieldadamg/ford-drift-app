// Everything that is heard, put together: engine and tyres (audio/sound.js), music and radio, their keys and what they show on screen.
import { createMusic } from './audio/music.js';
import { loadOwnSong, saveOwnSong } from './audio/own-song.js';
import { createRadio, listSongs, musicFolder } from './audio/radio.js';
import { createSound } from './audio/sound.js';
import { songList } from './audio/stations.js';
import { createSongCard, radioDoor } from './ui/radio.js';

/**
 * sim(): the sim in use. place(): menu, play, pause or over. shipped: { all, here }, the songs the build found in music/. here: only in a test version, those that the website does not have yet; they lie beside its page.
 * hud: for short messages. changed(): the save has to be written. redraw(): the menu shows a setting that changed.
 */
export function createSounds({ page = window, sim, place, shipped, hud, changed, redraw }) {
  const opts = () => sim()?.save.opts || {}, element = () => Object.assign(new page.Audio(), { preload: 'auto' });
  const file = { audio: Object.assign(element(), { loop: true }), name: '' }, folder = musicFolder(page.location);
  const run = () => { const s = sim(); return s?.state && place() !== 'menu' ? { mode: s.state.gm, dirt: s.track.surf === 'dirt' || s.state.track === 'offroad' } : undefined; };
  const store = { read: () => page.localStorage.getItem('frd_next_heard'), write: text => page.localStorage.setItem('frd_next_heard', text) }, { document, navigator } = page;
  let card, panel, joined;
  const sound = createSound(opts, page, () => hud.note({ text: 'Your device is busy, so the engine sound is now the light one.', secs: 5 }));
  const onSong = () => { card.show(); panel.redraw(); };
  const radio = createRadio({ audio: element(), folder, here: shipped.here, store, opts, where: run, onSong });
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
  panel = radioDoor({ music, radio, file, opts, set, onOpen: () => { music.trial = true; }, onClose: () => { music.trial = false; redraw(); } });

  function wake() { // a browser allows sound only from a tap or a key
    if (!sim()) return;
    if (folder && !radio.songs.length) radio.songs = songList(shipped.all); // or the built-in eurobeat would start until GitHub has answered
    sound.unlock();
    if (!sound.ctx) return;
    sound.level();
    if (joined && joined !== sound.ctx) { // a new one, because the old one did not come back: an <audio> element belongs to its first for ever
      radio.audio = element();
      file.audio.pause();
      file.audio = Object.assign(element(), { loop: true }, file.audio.src && { src: file.audio.src });
    }
    joined = sound.ctx;
    music.connect(sound.ctx, sound.master);
    music.touch();
  }
  /** With its silent switch on, an iPhone mutes the engine unless a song plays. While music is wanted, the whole game counts as music; without music, songs of other apps go on beside it. */
  function session() {
    const type = music.wanted && !opts().mute ? 'playback' : 'auto';
    if (navigator?.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type;
  }
  for (const type of ['pointerup', 'click', 'keydown', 'touchend']) page.addEventListener(type, wake, { capture: true, passive: true });
  setInterval(() => { if (document.hidden || !sound.ctx) return; session(); sound.tick(); music.tick(); }, 30); // never while hidden: it would start the song again that was just paused
  document.addEventListener('visibilitychange', () => { sound.hide(document.hidden); if (document.hidden) for (const a of [radio.audio, file.audio]) a.pause(); else radio.forgive(); });
  const find = () => listSongs(shipped.here.length ? {} : folder, shipped.all).then(songs => { radio.songs = songs; });
  const ready = Promise.all([folder && find(), readFile()]);
  page.addEventListener('online', () => radio.forgive());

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
