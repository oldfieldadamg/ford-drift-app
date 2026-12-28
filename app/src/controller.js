// What the player drives with: the screen, the keys or a gamepad, whichever was used last. The phone controls make room for the others and come back at a touch. Also: the screen stays on, crashes are felt.
const KEYS = /^(Arrow|Key|Digit|Space|Enter|Tab|Escape|Shift)/; // not the volume keys of a phone

/**
 * page: window. phone: it is a phone, not a laptop or a tablet. running(): the car is being driven. pause(): stops the run. relay(): lays out the phone controls again. opts(): the settings.
 * hud: for short messages. wake(): lets the sound start.
 */
export function createController({ page = window, phone = false, running, pause, relay, opts, hud, wake }) {
  let by = !phone && page.matchMedia('(pointer: fine)').matches ? 'keys' : 'touch', laid = by, met = false, lock, wanted = false; // a laptop with a touchscreen starts as a laptop
  const forced = () => opts().touchMode === 'on'; // “Always show”: also for the mouse
  const lay = () => { laid = by; relay(); };
  function use(now) {
    if (now === by) return;
    by = now;
    page.document.body.classList.toggle('padon', now === 'pad' || (phone && now === 'keys'));
    if (running()) lay();
  }
  page.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') use('touch'); else if (e.pointerType === 'mouse' && !phone) use('keys'); }, true); // touch: the thumbs are back on the screen
  page.addEventListener('keydown', e => { if (KEYS.test(e.code) && !(/^(INPUT|TEXTAREA)$/.test(e.target?.tagName) && e.target.type !== 'range')) use('keys'); }, true); // typing a name is not driving

  /** Without a touch now and then, a phone would switch its screen off in the middle of a run. */
  async function awake() {
    if (!wanted || page.document.hidden || lock) return;
    try {
      lock = await page.navigator.wakeLock?.request('screen');
      lock?.addEventListener('release', () => { lock = undefined; });
      if (!wanted) lock?.release();
    } catch { lock = undefined; /* not allowed, or the battery is low */ }
  }
  page.document.addEventListener('visibilitychange', awake);

  return {
    /** The player drives with a gamepad, not with the screen or the keys. */
    get on() { return by === 'pad'; },
    /** The phone controls make room. */
    get aside() { return by === 'pad' || (by === 'keys' && !forced()); },
    /** A laptop or a tablet driven with keys: everything is as on a computer without a touchscreen. */
    get desk() { return !phone && by === 'keys' && !forced(); },
    used() {
      if (page.navigator.userActivation?.hasBeenActive !== false) { if (!met) wake(); met = true; }
      use('pad');
    },
    lost() {
      if (by !== 'pad') return;
      use(phone || !page.matchMedia('(pointer: fine)').matches ? 'touch' : 'keys');
      if (running()) { pause(); hud.note({ text: 'Controller disconnected', color: '#ffb84a', secs: 4 }); }
    },
    /** Call when a run starts, stops or goes on. */
    driving(now) { wanted = now; if (now && laid !== by) lay(); if (now) awake(); else lock?.release().catch(() => {}); },
    /** pad: from createGamepad(). hit: an event of the driving model. */
    hit(pad, { impact, player }) { if (by === 'pad' && player && impact > 40 && opts().rumble !== false) pad.shake(Math.min(1, impact / 350), 90 + Math.min(200, impact * 0.6)); },
  };
}
