// Fine surfaces of a detailed cabin: material numbers for points whose place (uv) says where in a repeating pattern they are. Drawn by render/cloth.js.
/** Order of the pictures in data/cloth/cloth.webp. */
export const CLOTHS = Object.freeze({ leather: 20, holes: 21, seam: 22, rug: 23, suede: 24, mesh: 25, carbon: 26, belt: 27, tweed: 28, rib: 29, nap: 30 });
export const CLOTH_FROM = 20, CLOTH_TO = 30;
/** The other set, for race cars: data/cloth/race.webp, drawn by render/race-cloth.js. A cabin has either set, never both (`race` in its .json), so their numbers may overlap. The last two are only laid over the others, larger. */
export const RACE = Object.freeze({ nylon: 28, pucker: 29, satin: 30, worn: 31, brushed: 32, wood: 33, grit: 34, webbing: 35, smudge: 36, crumple: 37 });
export const RACE_FROM = 28, RACE_TO = 35;
/** The packed places go from 0 to 1, which stands for this many repeats. */
export const TILES = 128;
