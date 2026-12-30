// Stands in for traffic.js, the other cars on a street through a town (T.cruise). They are loaded with it (core/load.js): the start download is full, and only who cruises meets them.
let made;
/** module: traffic.js. Before a run on such a street; without it the street is empty. */
export const openTraffic = module => { made = module; };
export const meetTraffic = (sim, c, T) => made?.meetTraffic(sim, c, T);
export const driveTraffic = (sim, c, T, dt, at) => { if (c.town) made.driveTraffic(sim, c, T, dt, at); };
