// Tracks drawn in the Track Builder. In the save they are sketches ("specs", as in v4.8); here they become roads.
import { prepTrack, v43Tags } from './track.js';
import { registerCustom } from './track-gen.js';

/** The id of a test drive from the Track Builder. It is never saved. */
export const TEST = '__test';

/** Dirt or asphalt. Sketches from before v2.5 say it with their theme only. */
export const surfaceOf = spec => spec?.opts?.surf || (spec?.theme === 'dirt' ? 'dirt' : 'asphalt');

/** Makes a sketch known to the sim. Returns why not, if it is broken; the menu says so, and everything else goes on. */
export function addOwn(sim, id, spec) {
  delete sim.broken[id];
  let why;
  try {
    const before = sim.TRACK_DEFS[id];
    if (before && !before.custom) throw new Error('Its name is already taken by a track of the game.');
    const made = registerCustom(sim, id, spec);
    if (!made.ok) why = made.err;
  } catch (e) { why = e instanceof TypeError ? 'Its data is damaged.' : e.message; }
  if (why) { delete sim.TRACK_DEFS[id]; sim.broken[id] = why; }
  return why;
}

/** sim.tracks. The sketches themselves are in sim.save.custom. */
export function createOwnTracks(sim) {
  const own = () => sim.save.custom;
  return {
    /** { id: sketch } of those that can be driven. */
    get good() { return Object.fromEntries(Object.entries(own()).filter(([id]) => sim.TRACK_DEFS[id]?.custom)); },
    /** { id: why } of those that cannot. */
    get broken() { return Object.fromEntries(Object.entries(sim.broken).filter(([id]) => Object.hasOwn(own(), id))); },
    /** A drawn track as the sim knows it: name, width, ctrl (points of its road)... */
    def: id => sim.TRACK_DEFS[id],
    tags: id => v43Tags(sim, id),
    /** Its finished road: { pts, br: [{ pts }], width, open, len }. */
    road: id => prepTrack(sim, id),
    /** Keeps a sketch under this id, new or changed. Returns why not, if it cannot be driven; then nothing changes. */
    put(id, spec) {
      const before = sim.TRACK_DEFS[id], why = addOwn(sim, id, spec);
      if (why) { delete sim.broken[id]; if (before) sim.TRACK_DEFS[id] = before; return why; }
      own()[id] = spec;
      return undefined;
    },
    remove(id) {
      delete own()[id];
      delete sim.broken[id];
      if (sim.TRACK_DEFS[id]?.custom) delete sim.TRACK_DEFS[id];
      if (sim.save.track === id) sim.save.track = 'motorland'; // HOME in core/choose.js
    },
  };
}
