// Stands in for debris.js, which draws what has come loose or broken, and physics/wreck.js, which moves it: both are fetched when the car first moves, because the start download is full.
import { loadWreck } from '../physics/smash.js';

let made;
/** The same as createDebris(). */
export function createBreaking(how) {
  let debris, over = false, asked = false;
  return {
    update(state) {
      if (!debris && !made && !asked && Math.abs(state.vx) + Math.abs(state.vy) > 5) { asked = true; Promise.all([import('./debris.js'), loadWreck()]).then(([m]) => { made = m.createDebris; }, () => { asked = false; }); }
      if (!debris && made && !over) debris = made(how);
      debris?.update(state);
    },
    dispose() { over = true; debris?.dispose(); },
  };
}
