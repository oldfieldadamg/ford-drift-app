// Stands in for judging.js, drift-line.js and render/zones.js, which judge drift runs and paint their zones. They are loaded with every track that can have them (core/load.js): the start download is full, and the skid pad and the off-road grounds have none.
let made;
/** module: judging.js, in the game with createZonePaint from render/zones.js. Without it no run is judged. */
export const openJudging = module => { made = module; };
export const startJudging = (c, T) => made ? made.startJudging(c, T) : [];
export const judge = (sim, c, ...rest) => { if (c.judged) made.judge(sim, c, ...rest); };
export const shareOf = (zone, fill) => (made ? made.shareOf(zone, fill) : Math.max(0, ...fill)); // without it only the layout check asks (test-hooks.js)
/** The drift line of a track, see drift-line.js, or nothing while it is not loaded. */
export const driftLine = T => made?.driftLine(T);
export const makeZonePaint = shape => made?.createZonePaint(shape);
