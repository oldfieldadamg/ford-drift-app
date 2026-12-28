// Fine surfaces of a detailed cabin: material numbers for points whose place (uv) says where in a repeating pattern they are. Drawn by render/cloth.js.
/** Order of the pictures in data/cloth/cloth.webp. */
export const CLOTHS = Object.freeze({ leather: 20, holes: 21, seam: 22, rug: 23, suede: 24, mesh: 25, carbon: 26, belt: 27, tweed: 28 });
export const CLOTH_FROM = 20, CLOTH_TO = 28;
/** The packed places go from 0 to 1, which stands for this many repeats. */
export const TILES = 128;
