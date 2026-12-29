// What plays now: the radio, the player's own file or the built-in eurobeat, and how loud.
import { createBand } from './band.js';
import { SONGS, advance, play, sixteenth, songStart } from './melody.js';

const AHEAD = 0.15; // seconds of notes handed to the browser in advance

/** What an existing save gets once, as in v4.8: the radio instead of the built-in songs, and music in the menu. */
export function soundDefaults(opts) {
  const o = { musicOn: true, music: 0.6, musicTrack: 'auto', menuMusic: false, ...opts };
  if (!o.radioAuto) { o.radioAuto = 1; if (o.musicSrc !== 'file') o.musicSrc = 'radio'; }
  if (!o.lobbyAuto) { o.lobbyAuto = 1; o.menuMusic = true; }
  return o;
}

/**
 * opts(): save.opts. place(): menu, play, pause or over. radio: from createRadio(). file: { audio, name } of the player's own song; name is empty without one.
 * onSong(): another song. Nothing is heard before connect(ctx, out).
 */
export function createMusic({ opts, place, radio, file, onSong }) {
  let ctx, gain, band, volume, playing, at = songStart(), next = 0, trial = false;
  const only = () => (SONGS[+opts().musicTrack] && opts().musicTrack !== 'auto' ? +opts().musicTrack : undefined);
  const wanted = () => opts().musicOn !== false && (place() !== 'menu' || !!opts().menuMusic || trial);
  /** radio, file or synth. The built-in songs stand in for whatever is missing. */
  const source = () => { const s = opts().musicSrc; return s === 'file' && file.name ? 'file' : s === 'synth' || s === 'file' || !radio.works ? 'synth' : 'radio'; };
  function restart(song = only() ?? at.song) { at = songStart(song); next = ctx ? ctx.currentTime + 0.1 : 0; }

  const ownFile = () => { if (file.audio.paused) file.audio.play().catch(() => {}); };
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const on = wanted(), from = source(), loud = on ? Math.min(1, Math.max(0, +(opts().music ?? 0.6))) * 0.6 * (['pause', 'over'].includes(place()) ? 0.45 : 1) : 0;
    if (loud !== volume) { volume = loud; gain.gain.setTargetAtTime(loud, ctx.currentTime, 0.25); }
    const now = on ? from : undefined;
    if (now !== playing) {
      playing = now;
      if (now === 'synth') { restart(); onSong(); }
      if (now === 'file') onSong();
    }
    radio.tick(now === 'radio');
    if (now === 'file') ownFile(); else if (!file.audio.paused) file.audio.pause();
    if (now !== 'synth') return;
    if (next < ctx.currentTime - 0.25) next = ctx.currentTime + 0.05; // the page was asleep
    while (next < ctx.currentTime + AHEAD) {
      play(at, next, band);
      next += sixteenth(at);
      if (advance(at, only())) onSong();
    }
  }
  return {
    tick,
    connect(context, out) {
      if (ctx === context) return;
      ctx = context;
      volume = undefined;
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(out);
      band = createBand(ctx, gain);
      for (const audio of [radio.audio, file.audio]) ctx.createMediaElementSource(audio).connect(gain);
      tick();
    },
    /** From a tap or a key: an iPhone may let a song go on only then, and tick() is too late for that. */
    touch() { const now = wanted() ? source() : undefined; if (now === 'radio') radio.tick(true); else if (now === 'file') ownFile(); },
    get wanted() { return wanted(); },
    /** While the radio panel is open in the menu, it can be heard there. */
    set trial(on) { trial = on; tick(); },
    get source() { return source(); },
    /** { title, artist, album, art } of what is on, for the card and the panel. */
    get about() {
      const from = source();
      return from === 'radio' ? radio.about() : from === 'file' ? { title: file.name, artist: '', album: '' } : { title: SONGS[playing === 'synth' ? at.song : only() ?? at.song].name, artist: '', album: '' };
    },
    /** N. In v4.8's menu it only works while music plays there. */
    next() {
      const from = source();
      if (from === 'radio') radio.next();
      else if (from === 'file') { file.audio.currentTime = 0; onSong(); } else { restart((at.song + 1) % SONGS.length); onSong(); }
      tick();
    },
    /** After the player picked another song or source in the settings. */
    changed() { if (playing === 'synth' && only() !== undefined && only() !== at.song) { restart(); onSong(); } tick(); },
    /** A new run starts with a fresh song. */
    fresh() { radio.fresh(); if (playing === 'synth' && place() !== 'menu' && !opts().menuMusic) restart(); tick(); },
  };
}
