// Talking to each other over the connections that already carry the cars (link.js). The microphone is off until the player switches it on, and off means let go: the browser's sign for it disappears, and an iPhone leaves its call mode.
// Friends are heard either way. What an iPhone does to the other sound while the microphone is in use: docs/friends.md.
const ASKS = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
const WORDS = { NotAllowedError: 'The browser does not let this page use the microphone. You can allow it in the settings for this website.', NotFoundError: 'No microphone was found.', NotReadableError: 'Another app is using the microphone.' };

/** page: window. changed(): it went on or off. failed(text): why it cannot. */
export function createVoice({ page = window, changed, failed }) {
  const media = page.navigator.mediaDevices, heard = new Map(); // heard: { track, audio }, by the number of the player
  let mic = null, asked = false, turn = 0, blocked = false;
  /** A phone may not let sound begin before a tap. */
  const play = audio => audio.play().catch(() => { blocked = true; });
  const again = () => { if (!blocked) return; blocked = false; for (const { audio } of heard.values()) play(audio); };
  for (const type of ['pointerup', 'keydown']) page.addEventListener(type, again, { capture: true, passive: true });
  const quiet = audio => { audio.pause(); audio.srcObject = null; };
  const voice = {
    can: !!media?.getUserMedia,
    /** Is our microphone on? asking: the browser shows its question. */
    get on() { return !!mic; }, get asking() { return asked; },
    /** Does the page need to record? An iPhone has to know before it does, see session() in sounds.js. */
    get records() { return asked || !!mic; },
    get track() { return mic; },
    async toggle() {
      if (voice.records) { voice.off(); return; }
      const mine = ++turn;
      asked = true;
      changed();
      if (page.navigator.audioSession) page.navigator.audioSession.type = 'play-and-record'; // or Safari records nothing
      try {
        const [track] = (await media.getUserMedia(ASKS)).getAudioTracks();
        if (mine !== turn) { track.stop(); return; } // switched off again, or out of the room, before the answer
        mic = track;
        mic.addEventListener('ended', () => { if (mic === track) voice.off(); }); // a call came in, or it was unplugged
      } catch (e) { if (mine !== turn) return; console.info('No microphone', e); failed(WORDS[e.name] || 'The microphone could not be switched on.'); }
      asked = false;
      changed();
    },
    off() { turn++; const was = voice.records; mic?.stop(); mic = null; asked = false; if (was) changed(); },
    /** list: [[number of a player, their track]], all that there are now. */
    hear(list) {
      for (const [n, h] of heard) if (!list.some(([k, track]) => k === n && track === h.track)) { quiet(h.audio); heard.delete(n); }
      for (const [n, track] of list) if (!heard.has(n)) { const audio = new page.Audio(); audio.srcObject = new page.MediaStream([track]); heard.set(n, { track, audio }); play(audio); }
    },
    close() { voice.off(); voice.hear([]); },
  };
  return voice;
}
