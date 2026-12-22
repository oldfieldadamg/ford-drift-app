// Full screen on phones, and no accidental zooming while driving.
import { isIOS } from './device.js';

const installed = page => !!(page.navigator.standalone || page.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);

/** Call straight from a tap. */
export function goFull(page, opts) {
  const { document: d } = page, root = d.documentElement;
  if (opts.fs === false || d.fullscreenElement || d.webkitFullscreenElement) return;
  try {
    if (d.fullscreenEnabled) root.requestFullscreen({ navigationUI: 'hide' }).then(() => page.screen.orientation?.lock?.('landscape').catch(() => {}), () => {});
    else if (d.webkitFullscreenEnabled) root.webkitRequestFullscreen(); // older iPads
  } catch { /* stays as it is */ }
}

/** iPhones cannot go full screen from a page, but the game can be put on the Home Screen. */
export const wantsHomeScreenTip = (page, opts) => !opts.a2hs && isIOS(page) && !installed(page) && !page.document.fullscreenEnabled && !page.document.webkitFullscreenEnabled;

/** driving(): the player is driving with thumbs. */
export function blockZoom(page, driving) {
  const stop = e => { if (driving() && e.cancelable) e.preventDefault(); };
  for (const t of ['gesturestart', 'gesturechange', 'dblclick']) page.document.addEventListener(t, stop, { passive: false });
  page.document.addEventListener('contextmenu', stop); // a long press
}
