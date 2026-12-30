// What every track needs before it can be drawn: the pictures on the signs. The people come later, people/door.js.
import { loadSigns } from './signs.js';

/** { signs }. */
export async function loadScenery() { return { signs: await loadSigns() }; }
