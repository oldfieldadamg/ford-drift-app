// What plays now: the radio or the built-in eurobeat, and how loud.
import { createBand } from './band.js';
import { SONGS, advance, play, sixteenth, songStart } from './melody.js';

const AHEAD = 0.15; // seconds of notes handed to the browser in advance
/** How loud the eurobeat is beside the other music. At 1 it is as loud as an engine at full gas (both -26 LUFS at the usual volumes); this is 12 dB below it. */
export const BEHIND = 0.25;

/** What an existing save gets once, as in v4.8: the radio instead of the built-in songs, and music in the menu. */
export function soundDefaults(opts) {
  const o = { musicOn: true, music: 0.6, musicTrack: 'auto', menuMusic: false, ...opts };
  if (!o.radioAuto) { o.radioAuto = 1; o.musicSrc = 'radio'; }
  if (!o.lobbyAuto) { o.lobbyAuto = 1; o.menuMusic = true; }
  return o;
}

/**
 * opts(): save.opts. place(): menu, play, pause or over. radio: from createRadio().
 * friends(): is this a run with friends? It has a switch of its own, off until the player wants music there: one hears the other cars, and a call or songs of another app go on.
 * onSong(): another song. Nothing is heard before connect(ctx, out).
 */
export function createMusic({ opts, place, radio, friends = () => false, onSong }) {
  let ctx, gain, band, volume, playing, at = songStart(), next = 0, trial = false;
  const only = () => (SONGS[+opts().musicTrack] && opts().musicTrack !== 'auto' ? +opts().musicTrack : undefined);
  const key = () => (place() !== 'menu' && friends() ? 'friendsMusic' : 'musicOn'), isOn = () => opts()[key()] ?? key() === 'musicOn';
  const wanted = () => isOn() && (place() !== 'menu' || !!opts().menuMusic || trial);
  /** radio or synth. The built-in songs stand in for a radio that is missing. */
  const source = () => (opts().musicSrc === 'synth' || !radio.works ? 'synth' : 'radio');
  const behind = () => (opts().euroQuiet !== false && (source() === 'synth' || radio.now?.station === 'drift') ? BEHIND : 1);
  function restart(song = only() ?? at.song) { at = songStart(song); next = ctx ? ctx.currentTime + 0.1 : 0; }

  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const on = wanted(), from = source(), loud = on ? Math.min(1, Math.max(0, +(opts().music ?? 0.6))) * 0.6 * Math.min(['pause', 'over'].includes(place()) ? 0.45 : 1, behind()) : 0;
    if (loud !== volume) { volume = loud; gain.gain.setTargetAtTime(loud, ctx.currentTime, 0.25); }
    const now = on ? from : undefined;
    if (now !== playing) {
      playing = now;
      if (now === 'synth') { restart(); onSong(); }
    }
    radio.tick(now === 'radio');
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
      ctx.createMediaElementSource(radio.audio).connect(gain);
      tick();
    },
    /** From a tap or a key: an iPhone may let a song go on only then, and tick() is too late for that. */
    touch() { if (wanted() && source() === 'radio') radio.tick(true); },
    get wanted() { return wanted(); },
    /** The switch that counts now, and whether it is on. */
    get key() { return key(); },
    get on() { return isOn(); },
    /** While the radio panel is open in the menu, it can be heard there. */
    set trial(on) { trial = on; tick(); },
    get source() { return source(); },
    /** { title, artist, album, art } of what is on, for the card and the panel. */
    get about() {
      return source() === 'radio' ? radio.about() : { title: SONGS[playing === 'synth' ? at.song : only() ?? at.song].name, artist: '', album: '' };
    },
    /** N. In v4.8's menu it only works while music plays there. */
    next() {
      if (source() === 'radio') radio.next();
      else { restart((at.song + 1) % SONGS.length); onSong(); }
      tick();
    },
    /** After the player picked another song or source in the settings. */
    changed() { if (playing === 'synth' && only() !== undefined && only() !== at.song) { restart(); onSong(); } tick(); },
    /** A new run starts with a fresh song. */
    fresh() { radio.fresh(); if (playing === 'synth' && place() !== 'menu' && !opts().menuMusic) restart(); tick(); },
  };
}
