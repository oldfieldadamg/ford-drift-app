// The laps the player has kept, to chase them in tandem (modes/taped.js). Each is an entry of its own in the browser's storage, beside the save, so a full or damaged one never touches their progress. Nothing but the player deletes them.
const OWN = 'frd_next_lap|', PICKED = 'frd_next_lappick';
export const HERE = 5, ALL = 30; // on one track, and altogether: about 20,000 letters for a minute, of the 2.5 million that the smallest storage holds

/** What a lap was like, in a few words. */
export const aboutLap = l => (l.slide > 0.03 ? `${Math.round(l.slide * 100)}% sideways, ${Math.round(l.angle)}° on average` : 'no slides');
export const dayOf = l => new Date(l.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** lap: { id, track, car, name: of the car, at: ms, t: s, slide, angle, top, set, tape }, the last two from modes/tape-lap.js. */
export function openLaps(storage) {
  const keys = track => { try { return Object.keys(storage).filter(k => k.startsWith(track ? `${OWN}${track}|` : OWN)); } catch { return []; } };
  const read = key => { try { const l = JSON.parse(storage.getItem(key)); return l && l.t > 0 && typeof l.car === 'string' && typeof l.tape?.d === 'string' && `${OWN}${l.track}|${l.id}` === key ? l : null; } catch { return null; } };
  const picks = () => { try { const p = JSON.parse(storage.getItem(PICKED)); return p && typeof p === 'object' ? p : {}; } catch { return {}; } };
  const write = (key, v) => { try { storage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
  const drop = key => { try { storage.removeItem(key); } catch { /* blocked storage */ } };
  const list = track => keys(track).map(read).filter(Boolean).sort((a, b) => b.at - a.at); // the newest first
  /** The lap that is chased on this track: the one they picked, or the newest. */
  const load = track => { const all = list(track); return all.find(l => l.id === picks()[track]) || all[0] || null; };
  return {
    list, load,
    pick(track, id) { write(PICKED, { ...picks(), [track]: id }); },
    /** The lap that has to go before another one fits, if any: the oldest, but not the one that is chased here. */
    leaves(track) { const here = list(track), all = keys().length, old = (here.length >= HERE ? here : all >= ALL ? list() : []).filter(l => l.id !== load(track)?.id); return old.at(-1) || null; },
    /** Keeps it and picks it. Says whether there was room. */
    keep(lap) {
      const old = this.leaves(lap.track), id = `${lap.at.toString(36)}${Math.floor(lap.t * 100).toString(36)}`;
      if (!write(`${OWN}${lap.track}|${id}`, { ...lap, id })) return false;
      if (old) this.remove(old);
      this.pick(lap.track, id);
      return true;
    },
    remove({ track, id }) { drop(`${OWN}${track}|${id}`); },
  };
}
