// The player's save. The live game's save is only ever read, so v4.8 keeps working beside this one.
export const LIVE_KEY = 'ford_racing_drift_v2';
export const SAVE_KEY = 'ford_racing_drift_next';

/** data is undefined for a new player. Broken or blocked storage never stops the game; it just does not save. */
export function openSave(storage) {
  const read = key => {
    try {
      const v = JSON.parse(storage.getItem(key));
      return v && typeof v === 'object' && !Array.isArray(v) ? v : undefined;
    } catch { return undefined; }
  };
  return {
    data: read(SAVE_KEY) || read(LIVE_KEY),
    write(save) {
      try { storage.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch { return false; }
    },
  };
}
