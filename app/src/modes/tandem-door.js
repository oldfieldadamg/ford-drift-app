// Stands in for partner.js, the second car in tandem. It is loaded with the first tandem run (core/load.js): the start download is full.
let made;
/** module: partner.js. Before a tandem run; without it the player drives alone. */
export const openTandem = module => { made = module; };
export const meetPartner = (sim, c, T, chases) => made?.spawn(sim, c, T, chases);
export const drivePartner = (sim, c, T, dt) => made.step(sim, c, T, dt);
