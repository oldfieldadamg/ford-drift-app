// What the wheels of each axle look like: model, finish and lip. Front and rear can be different. No three.js here.
// Which lips the real wheels come with: docs/wheels.md, "Lips".

/** What a lip can be. */
export const LIPS = { polished: 'Polished', paint: 'Color of the center', black: 'Black', bronze: 'Bronze' };
const ANODIZED = ['polished', 'paint', 'black', 'bronze'];
/** Wheels with a lip of its own, and what it can be; the first is the usual one. Wheels in one piece (TE37, RPF1) have none. */
const LIPPED = { watanabe: ['paint', 'polished'], te37v: ['polished', 'paint'], bbsrs: ['polished', 'paint'], meister: ANODIZED, equip01: ANODIZED, equip03: ANODIZED, equip40: ANODIZED, xr4: ['polished', 'paint'] };
/** The finish that each wheel is best known in. */
const KNOWN_IN = { te37: 'volk', te37v: 'volk', te37g: 'white', watanabe: 'black', rpf1: 'silver', bbsrs: 'gold', meister: 'silver', equip01: 'black', equip03: 'gold', equip40: 'silver', xr4: 'black' };

/** The lips a wheel can have, the usual one first. RAYS sells the bronze TE37V with a bronze lip, the others with a cut one. */
export const lipsOf = (style, fin) => (style === 'te37v' && (fin === 'volk' || fin === 'bronze') ? ['paint', 'polished'] : LIPPED[style] || []);
/** look: from lookOf(). Returns { style, fin, lip } of an axle, front or back. */
export function wornAt(look, axle) {
  const own = axle === 'back' && look.wStyleR, style = own ? look.wStyleR : look.wStyle, fin = (own && look.wFinR) || look.wFin, wanted = own ? look.wLipR : look.wLip, may = lipsOf(style, fin);
  return { style, fin, lip: may.includes(wanted) ? wanted : may[0] || 'paint' };
}
/** The finish a newly chosen wheel gets: the one it is known in, unless the player has picked another. fin: what there is. before: the wheel that is replaced. */
export const finishFor = (style, fin, before) => (KNOWN_IN[style] && (fin === 'silver' && before === 'stock' || fin === KNOWN_IN[before]) ? KNOWN_IN[style] : fin);
