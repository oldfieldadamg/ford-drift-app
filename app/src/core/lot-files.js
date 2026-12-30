// The files of the cars that fill a parking lot, as in the paddock of MotorLand SP: data/parked/, made by tools/traffic/ours.mjs --lot from the cars of the game. In the same form as those of the traffic, with one shape more for far away, `speck`. Loaded with such a track.
const metas = import.meta.glob('../../data/parked/*.json', { import: 'default' });
const bins = import.meta.glob('../../data/parked/*.bin', { import: 'default', query: '?url' });
const file = (id, ending) => `../../data/parked/${id}.${ending}`;

/** [its json, the address of its bin], or undefined for a car that parks nowhere. */
export const lotFile = id => metas[file(id, 'json')] && [metas[file(id, 'json')], bins[file(id, 'bin')]];
