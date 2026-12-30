// What grows around the real circuits, and the colours of their ground, asphalt and kerbs, read off photos of each track. By `country` of a track's file in data/venues/. Species, sources and photos: docs/trees.md.
// Fetched with the first track that has our own scenery (world/venue-kit.js), not in the start download.

/**
 * kinds: [kind in data/trees-<region>.json, share, smallest and largest height in metres]. bushes: the same, for what grows low.
 * thick: how much of the land has woods, 0 to 1. scrub: how many bushes beside the road, 1 is usual. straw: how dry the grass is. low: how many of the trees are only bushes. wash: colour laid over the bushes.
 */
export const GROVES = {
  suzuka: { kinds: [['oak', 0.32, 9, 15], ['zelkova', 0.16, 10, 16], ['redpine', 0.17, 9, 14], ['sugi', 0.14, 16, 24], ['bamboo', 0.13, 9, 13], ['cherry', 0.08, 6, 8]], bushes: [['evergreen', 0.85, 1.4, 3.4], ['azalea', 0.15, 0.8, 1.3]], thick: 0.5, scrub: 1.5, straw: 0.12 },
  kanto: { kinds: [['oak', 0.36, 9, 15], ['zelkova', 0.24, 12, 18], ['sugi', 0.14, 15, 22], ['redpine', 0.1, 9, 13], ['bamboo', 0.08, 9, 12], ['cherry', 0.08, 6, 8]], bushes: [['evergreen', 0.7, 1.2, 2.8], ['azalea', 0.3, 0.8, 1.3]], thick: 0.42, scrub: 0.8, straw: 0.12 },
  fukushima: { kinds: [['redpine', 0.42, 10, 17], ['oak', 0.28, 8, 14], ['sugi', 0.22, 16, 24], ['cherry', 0.05, 5, 8], ['bamboo', 0.03, 8, 11]], bushes: [['evergreen', 0.9, 1, 3], ['azalea', 0.1, 0.8, 1.2]], thick: 0.7, scrub: 1.5, straw: 0.4 },
  kent: { kinds: [['oak', 0.36, 12, 19], ['ash', 0.2, 13, 20], ['beech', 0.14, 15, 22], ['birch', 0.13, 10, 16], ['hawthorn', 0.13, 4, 6], ['scotspine', 0.04, 14, 19]], bushes: [['hazel', 0.55, 1.5, 3.4], ['hawthorn', 0.33, 2, 4], ['gorse', 0.12, 1, 1.8]], thick: 0.5, scrub: 0.8, straw: 0.15 },
  ardennes: { kinds: [['spruce', 0.46, 19, 30], ['darkspruce', 0.28, 22, 31], ['beech', 0.13, 15, 23], ['birch', 0.08, 11, 17], ['larch', 0.05, 18, 26]], bushes: [['hazel', 0.6, 1.4, 3.2], ['broom', 0.15, 1, 1.9], ['youngspruce', 0.25, 1.2, 3]], thick: 0.95, scrub: 0.8, straw: 0.1 },
  eifel: { kinds: [['spruce', 0.32, 17, 27], ['beech', 0.32, 14, 23], ['darkspruce', 0.14, 20, 28], ['birch', 0.16, 10, 16], ['larch', 0.06, 16, 24]], bushes: [['hazel', 0.5, 1.4, 3], ['broom', 0.35, 1, 2], ['youngspruce', 0.15, 1.2, 3]], thick: 0.62, scrub: 1, straw: 0.2 },
  styria: { kinds: [['spruce', 0.56, 18, 29], ['darkspruce', 0.16, 21, 29], ['larch', 0.15, 17, 26], ['beech', 0.07, 13, 19], ['birch', 0.06, 10, 15]], bushes: [['hazel', 0.65, 1.4, 3], ['youngspruce', 0.35, 1.2, 3]], thick: 0.4, scrub: 0.4, straw: 0.08 },
  dunes: { kinds: [['windpine', 0.3, 4, 8], ['hawthorn', 0.24, 2.5, 4.5], ['poplar', 0.14, 6, 10], ['oak', 0.12, 4, 7], ['birch', 0.1, 6, 9], ['blackpine', 0.1, 7, 11]], bushes: [['buckthorn', 0.62, 1.3, 3.4], ['rose', 0.2, 0.9, 1.7], ['hawthorn', 0.18, 1.8, 3.6]], thick: 0.6, scrub: 3.4, low: 0.88, wash: [1.75, 1.45, 0.95], straw: 0.75 },
  monterey: { kinds: [['liveoak', 0.62, 6, 10], ['uprightoak', 0.24, 8, 12], ['cypress', 0.05, 9, 14], ['montereypine', 0.05, 13, 20], ['eucalyptus', 0.04, 18, 27]], bushes: [['coyotebrush', 0.65, 0.9, 2], ['sage', 0.35, 0.6, 1.2]], thick: 0.5, scrub: 0.7, low: 0.12, straw: 1 },
  irwindale: { kinds: [['liveoak', 0.5, 6, 10], ['uprightoak', 0.34, 7, 12], ['eucalyptus', 0.16, 12, 20]], bushes: [['coyotebrush', 0.6, 0.8, 1.6], ['sage', 0.4, 0.6, 1.1]], thick: 0.3, scrub: 0.3, low: 0.2, straw: 0.7 },
  georgia: { kinds: [['loblolly', 0.36, 22, 31], ['youngpine', 0.18, 9, 17], ['tuliptree', 0.13, 21, 29], ['sweetgum', 0.15, 15, 23], ['whiteoak', 0.14, 14, 21], ['myrtle', 0.04, 4, 6]], bushes: [['sumac', 0.55, 1.2, 2.8], ['kudzu', 0.25, 1, 2], ['myrtle', 0.2, 2, 4]], thick: 0.82, scrub: 1, straw: 0.4 },
  royaloak: { kinds: [['maple', 0.52, 7, 15], ['redoak', 0.2, 11, 18], ['crabapple', 0.12, 4, 6], ['bluespruce', 0.08, 7, 13], ['birch', 0.08, 7, 12]], bushes: [['yew', 0.6, 0.8, 1.5], ['dogwood', 0.4, 1, 2]], thick: 0.2, scrub: 0, straw: 0.12 },
  dearborn: { kinds: [['maple', 0.4, 9, 16], ['redoak', 0.24, 11, 18], ['whitepine', 0.12, 10, 17], ['bluespruce', 0.12, 8, 14], ['crabapple', 0.07, 4, 6], ['birch', 0.05, 8, 13]], bushes: [['dogwood', 0.7, 1.2, 2.6], ['yew', 0.3, 0.8, 1.6]], thick: 0.3, scrub: 0.4, straw: 0.15 },
  pontiac: { kinds: [['maple', 0.4, 8, 17], ['redoak', 0.24, 11, 19], ['bluespruce', 0.16, 8, 14], ['whitepine', 0.12, 10, 17], ['crabapple', 0.05, 4, 6], ['birch', 0.03, 8, 13]], bushes: [['dogwood', 0.8, 1.2, 2.6], ['yew', 0.2, 0.8, 1.6]], thick: 0.3, scrub: 0, straw: 0.1 },
  corktown: { kinds: [['maple', 0.5, 9, 18], ['redoak', 0.3, 12, 20], ['crabapple', 0.12, 4, 7], ['birch', 0.08, 8, 13]], bushes: [['dogwood', 0.8, 1.2, 2.6], ['yew', 0.2, 0.8, 1.6]], thick: 0.3, scrub: 0, straw: 0.3 },
};

const DAY = 'fair', RED = [[0.85, 0.08, 0.1], [0.95, 0.95, 0.95]], BLUE = [[0.16, 0.42, 0.72], [0.94, 0.94, 0.92]];
/** light: the theme whose sky and sun it has. ground, runoff: grass far from the road and mown beside it. trap: gravel. kerbs: the two colours of the blocks. paint: bands on the outside of corners. fogDen: how hazy the distance is. peaks: height of the bluish mountains on the horizon, 1 as elsewhere. */
// photos: surfaces of app/data/surfaces/ that this place has instead of the usual ones, see world/photo-files.js.
export const LOOK = {
  suzuka: { light: DAY, peaks: 0.4, fogDen: 7e-5, ground: [0.25, 0.41, 0.15], runoff: [0.28, 0.43, 0.16], asphalt: [0.43, 0.43, 0.44], trap: [0.53, 0.47, 0.4], kerbs: RED, photos: ['smooth', 'lawn', 'pebbles', 'cast', 'sheets'] },
  kanto: { light: DAY, peaks: 0.3, fogDen: 9e-5, ground: [0.27, 0.41, 0.17], runoff: [0.29, 0.42, 0.17], asphalt: [0.42, 0.4, 0.41], trap: [0.55, 0.5, 0.42], kerbs: RED, photos: ['race', 'lawn', 'pebbles', 'cast', 'sheets'] },
  fukushima: { light: 'minami', fogDen: 5e-5, ground: [0.34, 0.38, 0.2], runoff: [0.38, 0.42, 0.22], asphalt: [0.41, 0.4, 0.41], trap: [0.5, 0.38, 0.26], kerbs: BLUE, photos: ['worn', 'meadow', 'chips', 'cast', 'sheets'] },
  kent: { light: DAY, peaks: 0.1, fogDen: 7e-5, ground: [0.26, 0.41, 0.16], runoff: [0.28, 0.43, 0.17], asphalt: [0.44, 0.44, 0.45], trap: [0.67, 0.58, 0.43], kerbs: RED, photos: ['race', 'lawn', 'chips', 'cast', 'sheets'] },
  ardennes: { light: 'touge', peaks: 0.4, fogDen: 5e-5, ground: [0.24, 0.38, 0.16], runoff: [0.27, 0.41, 0.17], asphalt: [0.43, 0.43, 0.44], trap: [0.56, 0.54, 0.5], kerbs: [[0.84, 0.16, 0.13], [0.95, 0.74, 0.12]], paint: [[0.95, 0.74, 0.12], [0.84, 0.16, 0.13], [0.95, 0.74, 0.12]], photos: ['smooth', 'lawn', 'pebbles', 'cast', 'sheets'] },
  eifel: { light: 'touge', peaks: 0.4, fogDen: 5e-5, ground: [0.27, 0.4, 0.18], runoff: [0.29, 0.42, 0.18], asphalt: [0.42, 0.42, 0.43], trap: [0.55, 0.52, 0.47], kerbs: RED, photos: ['race', 'lawn', 'pebbles', 'cast', 'sheets'] },
  styria: { light: DAY, fogDen: 4.5e-5, ground: [0.36, 0.46, 0.19], runoff: [0.36, 0.48, 0.2], asphalt: [0.5, 0.5, 0.51], trap: [0.6, 0.58, 0.54], kerbs: [[0.86, 0.13, 0.12], [0.95, 0.95, 0.95]], paint: [[0.86, 0.13, 0.12], [0.95, 0.95, 0.95], [0.86, 0.13, 0.12]], photos: ['smooth', 'lawn', 'pebbles', 'cast', 'sheets'] },
  dunes: { light: 'ddc', peaks: 0.06, fogDen: 5e-5, ground: [0.43, 0.4, 0.2], runoff: [0.41, 0.43, 0.21], asphalt: [0.42, 0.44, 0.48], trap: [0.66, 0.59, 0.46], kerbs: RED, photos: ['smooth', 'meadow', 'chips', 'cast', 'sheets'] },
  monterey: { light: DAY, peaks: 0.6, fogDen: 5e-5, ground: [0.65, 0.58, 0.4], runoff: [0.69, 0.63, 0.47], asphalt: [0.5, 0.49, 0.48], trap: [0.76, 0.68, 0.52], kerbs: BLUE, photos: ['worn', 'dry', 'chips', 'cast', 'sheets'] },
  irwindale: { light: DAY, peaks: 1.5, fogDen: 6e-5, ground: [0.56, 0.5, 0.36], runoff: [0.46, 0.46, 0.27], asphalt: [0.47, 0.465, 0.45], trap: [0.6, 0.55, 0.46], kerbs: RED, photos: ['worn', 'dry', 'chips', 'cast', 'sheets'] },
  georgia: { light: DAY, peaks: 0.12, fogDen: 7e-5, ground: [0.33, 0.42, 0.18], runoff: [0.37, 0.45, 0.2], asphalt: [0.49, 0.48, 0.46], trap: [0.6, 0.4, 0.27], kerbs: RED, photos: ['worn', 'lawn', 'chips', 'cast', 'sheets'] },
  royaloak: { light: 'ddc', peaks: 0, fogDen: 6e-5, ground: [0.31, 0.42, 0.19], runoff: [0.33, 0.45, 0.2], asphalt: [0.42, 0.42, 0.42], trap: [0.55, 0.52, 0.46], kerbs: RED, photos: ['worn', 'lawn', 'chips', 'cast', 'sheets'] },
  pontiac: { light: 'ddc', peaks: 0, fogDen: 5e-5, ground: [0.31, 0.43, 0.17], runoff: [0.3, 0.44, 0.16], asphalt: [0.52, 0.505, 0.485], trap: [0.55, 0.52, 0.46], kerbs: RED, photos: ['race', 'lawn', 'chips', 'cast', 'sheets'] },
  corktown: { light: 'ddc', peaks: 0, fogDen: 6e-5, ground: [0.39, 0.42, 0.25], runoff: [0.35, 0.43, 0.2], asphalt: [0.44, 0.44, 0.435], trap: [0.55, 0.52, 0.46], kerbs: RED, photos: ['worn', 'lawn', 'chips', 'cast', 'sheets'] },
  dearborn: { light: 'ddc', peaks: 0, fogDen: 6e-5, ground: [0.32, 0.43, 0.19], runoff: [0.33, 0.45, 0.2], asphalt: [0.46, 0.46, 0.46], trap: [0.55, 0.52, 0.46], kerbs: RED, photos: ['race', 'lawn', 'chips', 'cast', 'sheets'] },
};
