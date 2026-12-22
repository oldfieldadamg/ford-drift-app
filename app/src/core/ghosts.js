// The best run on each track with each car, to drive against. The live game's ghosts are read too, but never written.
const LIVE = 'frd_g|', OWN = 'frd_next_g|';

export function openGhosts(storage) {
  const read = key => {
    try {
      const g = JSON.parse(storage.getItem(key));
      return g && Array.isArray(g.d) && g.t > 0 ? g : null;
    } catch { return null; }
  };
  /** The faster one of this game's and the live game's. key: 'car|track'. */
  const load = key => {
    const [own, live] = [read(OWN + key), read(LIVE + key)];
    return own && live ? (live.t < own.t ? live : own) : own || live;
  };
  return {
    load,
    /** ghost: { t: seconds, d: from state.rec }. Kept only if it is the fastest. */
    store(key, ghost) {
      const best = load(key);
      if (best && best.t <= ghost.t) return;
      const text = JSON.stringify(ghost);
      try { storage.setItem(OWN + key, text); } catch { // full: make room by dropping this game's other ghosts
        try {
          for (const k of Object.keys(storage)) if (k.startsWith(OWN)) storage.removeItem(k);
          storage.setItem(OWN + key, text);
        } catch { /* blocked storage: no ghost next time */ }
      }
    },
  };
}
