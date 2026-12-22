// What the game does when a gamepad is picked up or put down: the phone controls make room, the screen stays on, crashes are felt.

/**
 * page: window. running(): the car is being driven. pause(): stops the run. relay(): lays out the phone controls again. opts(): the settings.
 * hud: for short messages. wake(): lets the sound start.
 */
export function createController({ page = window, running, pause, relay, opts, hud, wake }) {
  let on = false, met = false, lock, wanted = false;
  function use(now) {
    if (now === on) return;
    on = now;
    page.document.body.classList.toggle('padon', on);
    if (running()) relay();
  }
  page.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') use(false); }, true); // the thumbs are back on the screen
  page.addEventListener('keydown', () => use(false), true);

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
    /** The player drives with the gamepad, not with the screen or the keys. */
    get on() { return on; },
    used() {
      if (page.navigator.userActivation?.hasBeenActive !== false) { if (!met) wake(); met = true; }
      use(true);
    },
    lost() {
      if (!on) return;
      use(false);
      if (running()) { pause(); hud.note({ text: 'Controller disconnected', color: '#ffb84a', secs: 4 }); }
    },
    /** Call when a run starts, stops or goes on. */
    driving(now) { wanted = now; if (now) awake(); else lock?.release().catch(() => {}); },
    /** pad: from createGamepad(). hit: an event of the driving model. */
    hit(pad, { impact, player }) { if (on && player && impact > 40 && opts().rumble !== false) pad.shake(Math.min(1, impact / 350), 90 + Math.min(200, impact * 0.6)); },
  };
}
