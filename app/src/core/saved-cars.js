// The player's own cars. Those from v4.8 are in its database, which is only ever read here, so the live game keeps working.
// Cars made or changed in this game are in a database of its own, and come before a v4.8 car with the same id.
import { carFileModel, readCarFile } from './car-file.js';
import { fromBase64 } from './base64.js';

const LIVE = 'ford_racing_drift', OWN = 'ford_racing_drift_next';
const PATIENCE = 4000; // milliseconds. Some browsers now and then never answer, and the game must start all the same
const wait = r => new Promise((done, fail) => { r.onsuccess = () => done(r.result); r.onerror = () => fail(r.error || new Error('Storage unavailable')); });

/** make: create it if it is not there. Otherwise undefined for a player who has none: an empty one would break v4.8. */
async function open(indexedDB, name, make = false) {
  const r = indexedDB.open(name, 1); // a higher version would lock the live game out
  r.onupgradeneeded = () => { if (make) r.result.createObjectStore('cars', { keyPath: 'uid' }); else r.transaction.abort(); };
  let clock, late = false;
  const silence = new Promise((_, fail) => { clock = setTimeout(() => { late = true; fail(new Error('The storage of this browser does not answer. Close other tabs with the game, or restart the browser.')); }, PATIENCE); });
  const opened = wait(r).then(db => { if (late) db.close(); return db; }, e => { if (make) throw e; });
  const db = await Promise.race([opened, silence]).finally(() => clearTimeout(clock));
  if (db && !db.objectStoreNames.contains('cars')) { db.close(); return undefined; }
  if (db) db.onversionchange = () => db.close();
  return db;
}
async function read(indexedDB, name, use) {
  const db = await open(indexedDB, name);
  try { return db && await use(db.transaction('cars', 'readonly').objectStore('cars')); } finally { db?.close(); }
}
async function write(indexedDB, use) {
  const db = await open(indexedDB, OWN, true);
  try {
    const t = db.transaction('cars', 'readwrite');
    use(t.objectStore('cars'));
    await new Promise((done, fail) => { t.oncomplete = done; t.onabort = t.onerror = () => fail(t.error || new Error('Storage unavailable')); });
  } finally { db.close(); }
}

/** { cars: { [id]: settings }, kept: Set of the ids that are in this game's own storage, broken: [name] }. shipped: ids that come with the game; the live game's own downloads of those are left out, a player's own copy is not. */
export async function listSavedCars(shipped, indexedDB = globalThis.indexedDB) {
  const found = {}, broken = [], kept = new Set();
  for (const name of [LIVE, OWN]) try {
    await read(indexedDB, name, store => new Promise((done, fail) => {
      const r = store.openCursor(); // one at a time: each car can be 10 MB
      r.onerror = () => fail(r.error);
      r.onsuccess = () => {
        const at = r.result;
        if (!at) return done();
        const { uid, name: title, pack } = at.value || {}, own = typeof uid === 'string' && uid !== 'mustang' && !(name === LIVE && pack?.id === 'online' && shipped.includes(uid));
        if (own) try { found[uid] = readCarFile(at.value).settings; if (name === OWN) kept.add(uid); } catch { broken.push(String(title || uid).slice(0, 40)); }
        at.continue();
      };
    }));
  } catch (e) { console.info('Saved cars are not available', e); } // blocked storage: the game's own cars still work
  return { cars: found, kept, broken };
}

/** The car file as it is stored, or undefined. live: only from v4.8. */
export async function loadCarFile(id, indexedDB = globalThis.indexedDB, live = false) {
  for (const name of live ? [LIVE] : [OWN, LIVE]) { const file = await read(indexedDB, name, store => wait(store.get(id))); if (file) return file; }
  return undefined;
}
/** { settings, model }. Throws an Error with a message for the player when the car is broken. */
export async function loadSavedCar(id, indexedDB) {
  const file = await loadCarFile(id, indexedDB);
  if (!file) throw new Error('That car is no longer stored in this browser.');
  const car = readCarFile(file);
  let bytes;
  try { bytes = fromBase64(file.bin); } catch { throw new Error('Corrupt mesh data'); }
  return { settings: car.settings, model: carFileModel(car, bytes.buffer) };
}
/** Stores a finished car file. Rejects when there is no room. */
export const keepCar = (file, indexedDB = globalThis.indexedDB) => write(indexedDB, store => store.put(file));
/** v4.8's car with the same id, if there is one, comes back. */
export const dropCar = (id, indexedDB = globalThis.indexedDB) => write(indexedDB, store => store.delete(id));
