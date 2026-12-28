// Stands in for endless.js, the ground of the Endless Dunes and the Endless Trail. It is loaded with one of them (core/load.js), because the start download is full.
let made;
/** module: endless.js. Before a run on one of the two. */
export const openEndless = module => { made = module; };
/** { track id: name } */
export const ENDLESS = { endlessdunes: 'Endless Dunes', endlesstrail: 'Endless Trail' };
export const isEndless = id => Object.hasOwn(ENDLESS, id);
/** seed: a whole number. The same one makes the same ground. */
export const endlessTrack = (id, seed) => made.endlessTrack(id, seed);
