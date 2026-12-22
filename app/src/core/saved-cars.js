// The cars a player made or imported in v4.8. Its database is only ever read here, so the live game keeps working.
import { carFileModel, readCarFile } from './car-file.js';

const wait = r => new Promise((done, fail) => { r.onsuccess = () => done(r.result); r.onerror = () => fail(r.error || new Error('Storage unavailable')); });

/** Undefined for a player who has none. */
async function open(indexedDB) {
  const r = indexedDB.open('ford_racing_drift', 1); // a higher version would lock the live game out
  r.onupgradeneeded = () => r.transaction.abort(); // it does not exist yet: leave that to the live game
  const db = await wait(r).catch(() => undefined);
  if (db && !db.objectStoreNames.contains('cars')) { db.close(); return undefined; }
  if (db) db.onversionchange = () => db.close();
  return db;
}

async function read(indexedDB, use) {
  const db = await open(indexedDB);
  try { return db && await use(db.transaction('cars', 'readonly').objectStore('cars')); } finally { db?.close(); }
}

/** { cars: { [id]: settings }, broken: [name] }. shipped: ids that come with the game; the live game's own downloads of those are left out, a player's own copy is not. */
export async function listSavedCars(shipped, indexedDB = globalThis.indexedDB) {
  const found = {}, broken = [];
  try {
    await read(indexedDB, store => new Promise((done, fail) => {
      const r = store.openCursor(); // one at a time: each car can be 10 MB
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        const at = r.result;
        if (!at) return done();
        const { uid, name, pack } = at.value || {}, own = typeof uid === 'string' && uid !== 'mustang' && !(pack?.id === 'online' && shipped.includes(uid));
        if (own) try { found[uid] = readCarFile(at.value).settings; } catch { broken.push(String(name || uid).slice(0, 40)); }
        at.continue();
      };
    }));
  } catch (e) { console.info('Saved cars are not available', e); } // blocked storage: the game's own cars still work
  return { cars: found, broken };
}

/** { settings, model }. Throws an Error with a message for the player when the car is broken. */
export async function loadSavedCar(id, indexedDB = globalThis.indexedDB) {
  const file = await read(indexedDB, store => wait(store.get(id)));
  if (!file) throw new Error('That car is no longer stored in this browser.');
  const car = readCarFile(file);
  let bytes;
  try { bytes = Uint8Array.from(atob(file.bin), c => c.charCodeAt(0)); } catch { throw new Error('Corrupt mesh data'); }
  return { settings: car.settings, model: carFileModel(car, bytes.buffer) };
}
