import { catchUp } from './catch-up.js';
import { restartTimes } from './new-grip.js';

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
  const own = read(SAVE_KEY), old = own?.from48 ? undefined : read(LIVE_KEY); // from48: v4.8's progress is in it
  return {
    data: restartTimes(old ? { ...(own ? catchUp(own, old) : old), from48: 1 } : own),
    write(save) {
      try { storage.setItem(SAVE_KEY, JSON.stringify(save)); return true; } catch { return false; }
    },
  };
}
