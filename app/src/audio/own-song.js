// The player's own music file, kept in this browser only. v4.8's file is read but never replaced: this game keeps its own beside it.
const STORE = 'f', wait = r => new Promise((done, fail) => { r.onsuccess = () => done(r.result); r.onerror = () => fail(r.error); });

/** make: create the storage if there is none yet, exactly as v4.8 does. */
async function open(make, indexedDB = globalThis.indexedDB) {
  const r = indexedDB.open('frd_music', 1); // a higher version would lock the live game out
  r.onupgradeneeded = () => { if (make) r.result.createObjectStore(STORE); else r.transaction.abort(); };
  const db = await wait(r).catch(e => { if (make) throw e; });
  if (db) db.onversionchange = () => db.close();
  if (db && !db.objectStoreNames.contains(STORE)) { db.close(); return undefined; }
  return db;
}

/** { name, blob }, or undefined. */
export async function loadOwnSong(indexedDB) {
  try {
    const db = await open(false, indexedDB);
    if (!db) return undefined;
    try {
      const store = db.transaction(STORE, 'readonly').objectStore(STORE), song = await wait(store.get('next')) || await wait(store.get('track'));
      return song?.blob ? { blob: song.blob, name: String(song.name || 'My music').replace(/\.[^.]+$/, '') } : undefined;
    } finally { db.close(); }
  } catch { return undefined; }
}

/** Throws when the browser has no room. */
export async function saveOwnSong(file, indexedDB) {
  const db = await open(true, indexedDB);
  if (!db) throw new Error('Storage unavailable');
  try {
    const t = db.transaction(STORE, 'readwrite');
    t.objectStore(STORE).put({ blob: file, name: file.name }, 'next');
    await new Promise((done, fail) => { t.oncomplete = done; t.onerror = t.onabort = () => fail(t.error || new Error('Storage unavailable')); });
  } finally { db.close(); }
}
