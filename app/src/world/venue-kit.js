// What only tracks with our own scenery need, in one file of the build that core/venue-files.js fetches with the first of them.
export { createDressing, guestsOf } from '../render/dressing.js';
export * as countryside from './build/countryside.js';
export { regional } from './regional.js';
export { createSignals } from '../render/signals.js';
import { createSpeedwayArt } from './speedway-art.js';
import { createYardArt } from './yard-art.js';
/** Pictures of the places that have a sheet of their own. art: from buildWorld. */
export const createArt = (art, ...more) => (art.speedway ? createSpeedwayArt : createYardArt)(art, ...more);
export { createFloodlit } from '../render/floodlit.js';
export { createGlare } from '../render/glare.js';
export { PAINTERS } from './build/town-signs.js';
