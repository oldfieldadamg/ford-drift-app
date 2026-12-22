// What every track needs before it can be drawn: the pictures on the signs, and the spectators.
import motion from '../../data/spectators.json';
import shapes from '../../data/spectators.bin?url';
import { bytes } from '../core/load.js';
import { loadSigns } from './signs.js';

/** { signs, people: { meta, buffer } }. Without the spectators' file the stands stay empty, and the game goes on. */
export async function loadScenery() {
  const [signs, buffer] = await Promise.all([loadSigns(), bytes(shapes, null).catch(e => { console.info(e); })]);
  return { signs, people: buffer && { meta: motion, buffer } };
}
