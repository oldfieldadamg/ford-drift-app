// Stands in for endless.js, the ground of the endless places. It is loaded with one of them (core/load.js), because the start download is full.
let made;
/** module: endless.js. Before a run on one of them. */
export const openEndless = module => { made = module; };
/** { track id: name } */
export const ENDLESS = { endlessdunes: 'Endless Dunes', endlesstrail: 'Endless Trail', endlessrockies: 'Endless Rockies' };
export const isEndless = id => Object.hasOwn(ENDLESS, id);
/** seed: a whole number. The same one makes the same ground. */
export const endlessTrack = (id, seed, at) => made.endlessTrack(id, seed, at);
