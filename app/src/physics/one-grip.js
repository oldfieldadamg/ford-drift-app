// Up to 7.1 a car had three drive modes for asphalt outside Drift: Sport / Track, Stock and Drag. They were the same car with three made-up grips, so they are one now, Grip (Adam, Dec 31: "remove the stock sport and drag"). This brings saves along.
import { soldOn } from './car-data.js';
import { lookOf, setLook, setTune, tuneOf } from './cars.js';
import { persist } from './events.js';
import { isFree, MADE_UP } from './parts.js';

const NOW = 's:Grip', BROUGHT = { 's:Sport / Track': ['semi'], 's:Stock': ['sport', 'at'], 's:Drag': ['semi'] }; // the old modes with the tires that they put on every car. The first that the player had changed is what Grip starts with
const OLD = Object.keys(BROUGHT);
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

/** What the drive mode with this key is called today. */
export const nameNow = key => (OLD.includes(key) ? NOW : key);

/**
 * Gives a save the one mode. It runs at every start, because progress from v4.8 can come later, and changes only what still has an old name.
 * What the player had set in the first of the three goes on in Grip, and what was set in the others becomes a tune of the player's own, such as "Drag setup".
 */
export function joinGrips(sim) {
  const { save } = sim;
  let changed = false;
  for (const car of Object.values(sim.CARS)) {
    const { id } = car, tag = save.tuneTag?.[id], edits = isObject(save.edits?.[id]) ? save.edits[id] : {}, own = Array.isArray(save.presets?.[id]) ? save.presets[id] : [], usual = soldOn(car);
    const tires = (ty, key) => (ty && !BROUGHT[key].includes(ty) && (isFree(sim, car) || !save.shop) ? ty : usual); // the player's choice, which only Free build has. Before the SHOP every car had it, see shopMigrate()
    const kept = (t, ty, key) => ({ t: Object.fromEntries(Object.entries(isObject(t) ? t : {}).filter(([k]) => !MADE_UP.includes(k))), ty: tires(ty, key) });
    for (const p of own) if (OLD.includes(p?.from)) { p.ty = tires(p.ty, p.from); p.from = NOW; changed = true; }
    const found = OLD.filter(key => key === tag || isObject(edits[key]));
    if (!found.length) continue;
    changed = true;
    const sets = found.map(key => [key, key === tag ? kept(tuneOf(sim, id), lookOf(sim, car).tyre, key) : kept(edits[key].t, edits[key].ty, key)]).filter(([, e]) => Object.keys(e.t).length || e.ty !== usual);
    const first = isObject(edits[NOW]) ? edits[NOW] : sets.find(([key]) => key !== 's:Drag' || key === tag)?.[1]; // what was set for the drag strip only goes into races if the car stands on it
    for (const [key, e] of sets) {
      const n = `${key.slice(2)} setup`;
      if (JSON.stringify(e) !== JSON.stringify(first) && !own.some(p => p?.n === n)) own.push({ n, ...e, from: NOW });
    }
    if (own.length) (save.presets = isObject(save.presets) ? save.presets : {})[id] = own;
    for (const key of OLD) delete edits[key];
    if (OLD.includes(tag)) {
      save.tuneTag[id] = NOW;
      setTune(sim, id, { ...first?.t });
      setLook(sim, car, { tyre: first?.ty || usual });
    } else if (first) edits[NOW] = first;
  }
  for (const [type, key] of Object.entries(isObject(save.gmTune) ? save.gmTune : {})) if (OLD.includes(key)) { save.gmTune[type] = NOW; changed = true; }
  if (OLD.includes(save.gmPick?.key)) { save.gmPick.key = NOW; changed = true; }
  if (changed) persist(sim);
}
