// The files of the cars that only drive in the traffic of a town: data/traffic/, made by tools/traffic/make.mjs in the same form as data/models-small/. Loaded with such a track.
const metas = import.meta.glob('../../data/traffic/*.json', { import: 'default' });
const bins = import.meta.glob('../../data/traffic/*.bin', { import: 'default', query: '?url' });
const file = (id, ending) => `../../data/traffic/${id}.${ending}`;

/** What loadSmall() in load.js needs of such a car: [its json, the address of its bin], or undefined for a car of the garage. */
export const trafficFile = id => metas[file(id, 'json')] && [metas[file(id, 'json')], bins[file(id, 'bin')]];
