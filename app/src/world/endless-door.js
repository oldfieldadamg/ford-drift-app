// Stands in for endless/, the look of the Endless Dunes and the Endless Trail. It is loaded with one of them (core/load.js), because the start download is full.
let look;
/** made: the module endless/index.js. Before one of them is drawn. */
export const openEndlessLook = made => { look = made; };
export const createEndless = (how, materials) => look.createEndless(how, materials);
