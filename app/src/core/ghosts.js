// The best run on each track with each car, to drive against. Ghosts from before 5.3 had far more grip, so they are not used any more; nor are v4.8's, which are never touched.
const OWN = 'frd_next_g53|', BEFORE = 'frd_next_g|';

export function openGhosts(storage) {
  const read = key => {
    try {
      const g = JSON.parse(storage.getItem(key));
      return g && Array.isArray(g.d) && g.t > 0 ? g : null;
    } catch { return null; }
  };
  /** key: 'car|track' */
  const load = key => read(OWN + key);
  const drop = () => { for (const k of Object.keys(storage)) if (k.startsWith(OWN) || k.startsWith(BEFORE)) storage.removeItem(k); };
  return {
    load,
    /** Deletes this game's ghosts, the old ones too. v4.8's stay where they are. */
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
