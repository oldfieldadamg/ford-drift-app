// Stands in for park.js and mountain.js, the look of the off-road park and of the mountain roads. Both are loaded with the ground of their tracks (core/load.js): the start download is full, and only who drives there needs them.
let look, hills;
/** made: the module park.js. Before the park is built. */
export const openPark = made => { look = made; };
/** made: the module mountain.js. Before a mountain road is built. */
export const openMountain = made => { hills = made; };

export const buildPark = X => look.buildPark(X), parkGrass = park => look.parkGrass(park);
export const parkLook = (park, x, z, high, flat) => look.parkLook(park, x, z, high, flat);
export const v30Ground = X => hills.v30Ground(X), v30Env = X => hills.v30Env(X), v30Post = X => hills.v30Post(X);
