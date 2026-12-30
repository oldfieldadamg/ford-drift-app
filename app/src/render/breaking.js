// Stands in for debris.js, which draws what has come loose or broken: it is fetched when the car first moves, because the start download is full.
let made;
/** The same as createDebris(). */
export function createBreaking(how) {
  let debris, over = false, asked = false;
  return {
    update(state) {
      if (!debris && !made && !asked && Math.abs(state.vx) + Math.abs(state.vy) > 5) { asked = true; import('./debris.js').then(m => { made = m.createDebris; }, () => { asked = false; }); }
      if (!debris && made && !over) debris = made(how);
      debris?.update(state);
    },
    dispose() { over = true; debris?.dispose(); },
  };
}
