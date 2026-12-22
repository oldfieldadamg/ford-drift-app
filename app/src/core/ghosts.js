// The best run on each track with each car, to drive against. The live game's ghosts are read too, but never written.
const LIVE = 'frd_g|', OWN = 'frd_next_g|';

/** live: () => may the live game's ghosts be used? Not after the player cleared all ghosts here. */
export function openGhosts(storage, live = () => true) {
  const read = key => {
    try {
      const g = JSON.parse(storage.getItem(key));
      return g && Array.isArray(g.d) && g.t > 0 ? g : null;
    } catch { return null; }
  };
  /** The faster one of this game's and the live game's. key: 'car|track'. */
  const load = key => {
    const [own, old] = [read(OWN + key), live() ? read(LIVE + key) : null];
    return own && old ? (old.t < own.t ? old : own) : own || old;
  };
  const drop = () => { for (const k of Object.keys(storage)) if (k.startsWith(OWN)) storage.removeItem(k); };
  return {
    load,
    /** Deletes this game's ghosts. The live game's stay where they are. */
    clear() { try { drop(); } catch { /* blocked storage */ } },
    /** ghost: { t: seconds, d: from state.rec }. Kept only if it is the fastest. */
    store(key, ghost) {
      const best = load(key);
      if (best && best.t <= ghost.t) return;
      const text = JSON.stringify(ghost);
      try { storage.setItem(OWN + key, text); } catch { // full: make room by dropping this game's other ghosts
        try {
          drop();
          storage.setItem(OWN + key, text);
        } catch { /* blocked storage: no ghost next time */ }
      }
    },
  };
}
