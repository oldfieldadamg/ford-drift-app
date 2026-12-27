// What kind of screen the player has, and the settings a phone starts with.
export const isTouch = page => 'ontouchstart' in page || page.navigator.maxTouchPoints > 0;
export const isIOS = page => /iPhone|iPad|iPod/.test(page.navigator.userAgent) || (page.navigator.platform === 'MacIntel' && page.navigator.maxTouchPoints > 1);
export const isPhone = page => isTouch(page) && Math.min(page.screen.width, page.screen.height) <= 600 && (page.matchMedia('(pointer:coarse)').matches || !page.matchMedia('(pointer:fine)').matches);

/** opts.touchMode: on, off or auto (the default). */
export const wantsTouch = (opts, page) => opts.touchMode === 'on' || (opts.touchMode !== 'off' && isTouch(page));

/** The defaults v4.8 gives once: tilt steering on phones, the pedal bar, automatic gears, a camera each for Drift and the rest. Ours: the sharp picture from fewer pixels on phones. */
export function firstDefaults(opts, phone) {
  const o = { ...opts };
  if (!o.v37) { o.v37 = 1; o.tiltInv = false; if (phone) o.steerMode = 'tilt'; }
  if (!o.vtc2) {
    Object.assign(o, { vtc2: 1, pedals: 'slider', gears: 'auto', footTwo: true, camDr: 0, camGr: 4 });
    if (phone) o.steerMode = 'tilt';
  }
  if (phone && o.rebuild === undefined) o.rebuild = true; // draw fewer pixels: render/rebuild.js. A player who turns it off keeps it off
  return o;
}
