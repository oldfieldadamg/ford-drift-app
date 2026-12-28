// What a tire does on snow, against the all-terrain tire of the trucks. What the snow itself gives: snow.js.
// packed, ice: share of the all-terrain's grip. Measured by tyrereviews.com with one maker's tires in 265/70 R17 ("HT vs AT vs MT vs Winter Tyres on Snow", General Grabber), braking from 25 mph on snow and from 12 mph on ice:
// winter 18.2 and 14.4 m, highway 19.8 and 17.0, all-terrain 20.0 and 18.1, mud-terrain 23.0 and 17.7. Pulling away on snow the mud-terrain was weaker still, 0.71.
// Summer tires: 63 m against 32 m of a winter tire from 31 mph (GO! Mobilitätsmagazin, blue News, 2025), so 0.51 x 1.1. On ice nobody measured them: the same share is our own guess.
// lug: depth of the tread, m, as the makers publish it. hollow: share of the tread that is grooves.
const TYRES = {
  dirt: { packed: 1, ice: 1, lug: 0.0119, hollow: 0.38 },
  mud: { packed: 0.87, ice: 1.02, lug: 0.0143, hollow: 0.48 },
  winter: { packed: 1.1, ice: 1.26, lug: 0.0111, hollow: 0.36 },
  road: { packed: 0.56, ice: 0.56, lug: 0.0065, hollow: 0.3 },
  re71rs: { packed: 0.56, ice: 0.56, lug: 0.0056, hollow: 0.28 },
  a055: { packed: 0.56, ice: 0.56, lug: 0.0032, hollow: 0.2 },
};
/** id: of the tire a car wears (tyre-kinds.js). One that is not listed counts as the all-terrain. */
export const onSnow = id => TYRES[id] || TYRES.dirt;
/** In deep snow the pull comes from snow that is locked into the tread and shears off the snow below, so a deep, open tread helps: a quarter of what it holds more than the all-terrain's. Our own estimate, in line with drivers' reports that mud-terrains do better from about 2 feet on. */
export const digsIn = ({ lug, hollow }) => 1 + 0.25 * (lug * hollow / (TYRES.dirt.lug * TYRES.dirt.hollow) - 1);
