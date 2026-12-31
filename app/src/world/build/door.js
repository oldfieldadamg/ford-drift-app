// Stands in for park.js, mountain.js and surveyed.js, the look of the off-road park, of the mountain roads and of measured ground. They are loaded with the ground of their tracks (core/load.js): the start download is full, and only who drives there needs them.
let look, hills, ground;
/** made: the module park.js. Before the park is built. */
export const openPark = made => { look = made; };
/** made: the module mountain.js. Before a mountain road is built. */
export const openMountain = made => { hills = made; };
/** made: the module surveyed.js. Before a track with measured ground is built, except the real circuits. */
export const openSurveyed = made => { ground = made; };

export const parkSquares = () => look.SQUARES;
export const buildPark = X => look.buildPark(X), parkGrass = park => look.parkGrass(park);
export const createStreams = streams => (streams ? look.createStreams(streams) : { meshes: [], light() {}, update() {}, dispose() {} });
export const parkLook = (park, x, z, high, flat) => look.parkLook(park, x, z, high, flat);
export const v30Ground = X => hills.v30Ground(X), v30Env = X => hills.v30Env(X), v30Post = X => hills.v30Post(X);
export const buildMeasured = X => ground.buildMeasured(X), buildProvingGround = X => ground.buildProvingGround(X), buildRiver = X => ground.buildRiver(X), buildRockTrail = X => ground.buildRockTrail(X);
export const paintVenue = X => ground.paintVenue(X), wallVenue = X => ground.wallVenue(X), placesVenue = X => ground.placesVenue(X), plantVenue = (X, taken) => ground.plantVenue(X, taken);
export const siteOf = X => ground.siteOf(X), paintSite = X => ground.paintSite(X), standSite = (X, taken) => ground.standSite(X, taken); // MotorLand SP
export const createWater = (water, cover) => ground.createWater(water, cover); // only those tracks have water that is drawn by itself
