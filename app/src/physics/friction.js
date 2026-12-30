// What a tyre holds on, as a share of the load on it. On its own, because both driving models need it before anything else is loaded.
/** Dry, packed earth: 0.68 at its best and 0.65 sliding (hpwizard.com/tire-friction-coefficient.html). On every dirt track, in high and low range (Adam, Dec 27: "Roll in the real friction"). What earth in front of a sliding tyre adds comes on top, see plough.js. */
export const DIRT = 0.68, DIRT_SLIDES = 0.65;
/** Truck tyres on dry sandstone: an estimate, no measured figure found, see docs/surfaces.md. */
export const ROCK = 0.95;
/** Gravel and grass beside a road, whatever tyre stands on it, because the ground gives way and not the rubber: gravel 0.60 at its best (docs/surfaces.md). */
export const BESIDE = 0.6;
