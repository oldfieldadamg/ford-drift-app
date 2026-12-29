// The cars to choose from, the game's and the player's own, and the one that stands on the screen.
import { fetchAhead, loadCar } from './core/load.js';

/** shipped: { [id]: settings } of the game's cars. saved: from listSavedCars(). livery(id): the one it wears, if it has several. */
export function createCars(stage, shipped, { cars: own, kept, broken }, livery) {
  const all = { ...shipped, ...own }, fetched = new Set(); // fetched: ids that were asked for before
  let shown, picked, coming; // shown: { id, model }. picked: stops the download of the car picked last. coming: { id, stop, done } of the one that is fetched ahead
  /** Resolves when the car can be shown without a stop: its files are here and its shaders are made. */
  async function load(id, signal) {
    if (coming?.id === id) await coming.done;
    coming?.stop.abort(); // the whole connection for the car that is wanted
    fetched.add(id);
    const car = await loadCar(id, Object.hasOwn(own, id), livery(id), signal);
    await stage.ready(car.model).catch(e => console.info(e)); // they are made with its first picture then
    return car;
  }
  return {
    all, own, kept, broken, load,
    mine: id => Object.hasOwn(own, id),
    get shown() { return shown; },
    /** load() for a car that was picked in a list: the one picked before is not wanted any more. */
    pick(id) {
      picked?.abort();
      picked = new AbortController();
      return load(id, picked.signal);
    },
    /** Fetches these cars of the game, one after the other, while the player looks at another. Not for players who save data. */
    async ahead(ids) {
      if (globalThis.navigator?.connection?.saveData || coming && ids.includes(coming.id)) return;
      coming?.stop.abort();
      const stop = new AbortController();
      for (const id of ids) {
        if (fetched.has(id) || Object.hasOwn(own, id) || stop.signal.aborted) continue;
        const mine = coming = { id, stop, done: fetchAhead(id, livery(id), stop.signal).then(() => { fetched.add(id); }, () => {}) };
        await mine.done;
        if (coming === mine) coming = undefined; else return;
      }
    },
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
