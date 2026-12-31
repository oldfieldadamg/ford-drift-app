// The files of the cars that fill a parking lot, as in the paddock of MotorLand SP: data/parked/, made by tools/parked/make.mjs from the cars of the game, each in pieces and in five shapes, for render/lot.js. Loaded with such a track.
const metas = import.meta.glob('../../data/parked/*.json', { import: 'default' });
const bins = import.meta.glob('../../data/parked/*.bin', { import: 'default', query: '?url' });
const file = (id, ending) => `../../data/parked/${id}.${ending}`;

/** [its json, the address of its bin], or undefined for a car that parks nowhere. */
export const lotFile = id => metas[file(id, 'json')] && [metas[file(id, 'json')], bins[file(id, 'bin')]];
