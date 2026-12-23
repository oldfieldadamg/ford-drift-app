import { catchUp } from './catch-up.js';
import { cleanSave } from './clean-save.js';
import { restartTimes } from './new-grip.js';
import { joinTabs } from './two-tabs.js';

// The player's save. The live game's save is only ever read, so v4.8 keeps working beside this one.
export const LIVE_KEY = 'ford_racing_drift_v2';
export const SAVE_KEY = 'ford_racing_drift_next';
const FIRST_KEY = 'ford_racing_drift_v1'; // from before v2.0, when there was only the Mustang
/** The save as it was before this visit, for when the save itself is damaged. */
export const BACKUP_KEY = 'frd_next_backup';

/** v4.8 brought this along too, for players who come back after a long time. */
const fromFirst = o => o && { credits: o.credits, tune: o.tune?.mustang || {}, up: o.up?.mustang || {}, opts: o.opts || {}, best: {}, ...(o.colors?.mustang && { color: o.colors.mustang }) };

/**
 * data is undefined for a new player. Broken or blocked storage never stops the game; it just does not save.
 * makeRoom: called when the storage is full, to delete what matters less than progress.
 */
export function openSave(storage, makeRoom = () => {}) {
  const stored = key => { try { return storage.getItem(key); } catch { return null; } };
  const parse = text => { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : undefined; } catch { return undefined; } };
  const read = key => cleanSave(parse(stored(key)));
  let seen = stored(SAVE_KEY), apart = false; // seen: what is stored, as far as this tab knows. apart: another tab has written too
  const own = read(SAVE_KEY) || (seen != null && read(BACKUP_KEY)) || undefined, old = own?.from48 ? undefined : read(LIVE_KEY) || (own ? undefined : cleanSave(fromFirst(parse(stored(FIRST_KEY))))); // from48: v4.8's progress is in it
  const data = restartTimes(old ? { ...(own ? catchUp(own, old) : old), from48: 1 } : own);
  let before = JSON.stringify(data || {}), backed = !parse(seen);

  function put(key, text) {
    const attempt = () => { try { storage.setItem(key, text); return true; } catch { return false; } };
    if (attempt()) return true;
    try { storage.removeItem(BACKUP_KEY); } catch { /* blocked */ }
    if (attempt()) return true;
    makeRoom();
    return attempt();
  }
  return {
    data,
    /** Says whether it worked. What another tab has written in the meantime is kept. */
    write(save) {
      let mine;
      try { mine = JSON.stringify(save); } catch { return false; }
      const now = stored(SAVE_KEY), theirs = (apart || now !== seen) && parse(now);
      if (theirs) apart = true;
      const text = theirs ? JSON.stringify(joinTabs(JSON.parse(before), JSON.parse(mine), theirs)) : mine;
      if (!backed) { backed = true; try { storage.setItem(BACKUP_KEY, now); } catch { /* no room: the save itself matters more */ } }
      if (!put(SAVE_KEY, text)) return false;
      [seen, before] = [text, mine];
      return true;
    },
    /** Starts again from this save. Says whether it worked. */
    reset(save) { try { storage.removeItem(BACKUP_KEY); } catch { /* blocked */ } return put(SAVE_KEY, JSON.stringify(save)); },
  };
}
