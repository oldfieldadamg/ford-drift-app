// Stands in for park.js, the look of the off-road park, which is loaded with the park's ground (core/load.js): the start download is full, and only who drives there needs it.
let look;
/** made: the module park.js. Before the park is built. */
export const openPark = made => { look = made; };

export const buildPark = X => look.buildPark(X), parkGrass = park => look.parkGrass(park);
export const parkLook = (park, x, z, high, flat) => look.parkLook(park, x, z, high, flat);
