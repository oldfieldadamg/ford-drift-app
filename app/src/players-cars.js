// The cars to choose from, the game's and the player's own, and the one that stands on the screen.
import { loadCar } from './core/load.js';

/** shipped: { [id]: settings } of the game's cars. saved: from listSavedCars(). livery(id): the one it wears, if it has several. */
export function createCars(stage, shipped, { cars: own, kept, broken }, livery) {
  const all = { ...shipped, ...own }, load = id => loadCar(id, Object.hasOwn(own, id), livery(id));
  let shown; // { id, model }
  return {
    all, own, kept, broken, load,
    mine: id => Object.hasOwn(own, id),
    get shown() { return shown; },
    /** loaded: { model }, if it is there already. */
    async show(id, loaded) {
      if (shown?.id === id) return;
      const { model } = loaded || await load(id);
      const before = shown;
      shown = { id, model };
      try { this.stand(); } catch (e) { shown = before; throw e; }
    },
    /** Puts the car in use on the screen again. */
    stand() { stage.setCar(shown.model, { id: Object.hasOwn(own, shown.id) ? undefined : shown.id }); },
    /** A car that has been made or changed, or with no settings one that is gone; the game's own car with that id comes back then. */
    set(id, settings) {
      if (settings) own[id] = all[id] = settings;
      else { delete own[id]; if (Object.hasOwn(shipped, id)) all[id] = shipped[id]; else delete all[id]; }
      if (shown?.id === id) shown = undefined;
    },
  };
}
