// Stands in for the animals of the off-road tracks (index.js), which are only fetched there, after the first picture.
import { isDirt } from '../core/choose.js';

/** surfaces: from createSurfaces(). after: resolves when the first picture is there. */
export function createWildDoor(surfaces, after) {
  let made, asked, now;
  const start = () => { if (made && now) made.start(...now); };
  return {
    get made() { return made; }, // for the checks
    get here() { return !!now; }, // on a track with animals
    /** With a new track on the stage. */
    enter(track, T, key, own) {
      made?.stop();
      now = isDirt(key, own) && [track, T, key];
      if (made) start(); else if (now && !asked) { asked = true; after.then(() => import('./index.js')).then(m => m.createWild(surfaces)).then(w => { made = w; start(); }).catch(e => { asked = false; console.info('No animals', e); }); }
    },
    update(...a) { made?.update(...a); },
  };
}
