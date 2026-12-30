// Runs in the browser for tools/trees.mjs: the trees of each region where the tracks are, built by shapes.js with twigs from twigs.js. Which species grow where, and the photos looked at: docs/trees.md.
// A set is one picture of 1024 pixels: twigs in its top row (four large ones, or three and four small ones), then two rows of whole trees. The 5th, 7th and 8th kind have grass above them, so they are at least 1.16 times as wide as high.
import * as THREE from 'three';
import { bake, CELL } from './bake.js';
import { meadow } from './meadow.js';
import { bamboo, conifer, crown } from './shapes.js';
import { bough, leaves, needles } from './twigs.js';

const BIG = [0, 1, 2].map(k => [k * CELL, 0, CELL]), SMALL = [[768, 0, 128], [896, 0, 128], [768, 128, 128], [896, 128, 128]];
const oval = h => Math.sqrt(Math.max(0, 1 - (h * 1.8 - 0.8) ** 2)), dome = h => Math.sqrt(Math.max(0, 1 - h * h * 0.92)), vase = h => Math.min(1, 0.35 + h * 0.95) * (h > 0.75 ? 1 - (h - 0.75) * 1.5 : 1), plate = h => (h < 0.35 ? 0.62 + h : 1) * (h > 0.8 ? 0.8 : 1), column = h => Math.sin(Math.min(1, 0.12 + h * 0.95) * Math.PI) ** 0.45;
const OAK = [[0.13, 0.2, 0.07], [0.42, 0.53, 0.2]], BEECH = [[0.12, 0.23, 0.07], [0.42, 0.58, 0.2]], BIRCH = [[0.2, 0.31, 0.1], [0.55, 0.66, 0.27]], GREY = [0.42, 0.4, 0.36], BROWN = [0.33, 0.27, 0.21], WHITE = [0.82, 0.81, 0.77];

/** Broad-leaved trees that several regions share, each with its own seed and size of the leaves on its twig. */
const oak = (twig, seed, more) => ({ twig, bark: BROWN, make: s => crown(s, { seed, foot: 0.2, wide: 0.47, masses: 11, big: 0.46, form: dome, bunch: 0.17, many: 190, trunk: 0.026, fork: 0.2, crook: 0.05, ...more }) });
const birch = (twig, seed) => ({ twig, bark: WHITE, make: s => crown(s, { seed, foot: 0.26, wide: 0.23, masses: 9, big: 0.5, flat: 1.15, form: oval, bunch: 0.115, many: 165, trunk: 0.012, fork: 0.3, hang: 1 }) });
const beech = (twig, seed) => ({ twig, bark: GREY, make: s => crown(s, { seed, foot: 0.16, wide: 0.38, masses: 12, big: 0.44, form: oval, bunch: 0.15, many: 200, trunk: 0.022, fork: 0.22 }) });
const bush = (twig, seed, more) => ({ twig, bark: BROWN, make: s => crown(s, { seed, foot: 0.12, wide: 0.72, masses: 7, big: 0.52, flat: 0.95, form: dome, bunch: 0.4, many: 62, trunk: 0.018, fork: 0.1, stems: 4, ...more }) });

export const REGIONS = {
  japan: {
    twigs: [
      bough({ seed: 3, tone: [[0.1, 0.17, 0.08], [0.36, 0.45, 0.2]], needle: 0.036, twigs: 13, side: 0.8, thick: 7, full: 0.7, tassel: 0.9 }), // sugi: thick cords of needles that turn upwards
      needles({ seed: 5, long: 0.13, tufts: 21, tone: [[0.13, 0.2, 0.08], [0.45, 0.55, 0.25]], bark: [0.44, 0.3, 0.22], each: 58 }), // red pine
      leaves({ seed: 7, leaf: 'egg', long: 0.085, many: 420, tone: [[0.13, 0.22, 0.07], [0.46, 0.58, 0.22]] }), // konara, zelkova
      leaves({ seed: 9, leaf: 'round', long: 0.12, many: 330, tone: [[0.74, 0.5, 0.56], [1, 0.9, 0.93]], bark: [0.25, 0.18, 0.17] }), // cherry in blossom
      leaves({ seed: 11, leaf: 'lance', long: 0.24, many: 170, tone: [[0.24, 0.34, 0.09], [0.66, 0.74, 0.3]], bark: [0.45, 0.5, 0.25], down: 1.3 }), // bamboo
      leaves({ seed: 13, leaf: 'egg', long: 0.09, many: 380, tone: [[0.1, 0.18, 0.07], [0.32, 0.45, 0.17]], also: { every: 4, tone: [0.92, 0.36, 0.55], leaf: 'round', long: 0.1 } }), // azalea in flower
      leaves({ seed: 15, leaf: 'egg', long: 0.13, many: 260, tone: [[0.08, 0.16, 0.06], [0.3, 0.43, 0.15]] }), // evergreen oaks, camellia
    ],
    kinds: [
      { id: 'sugi', twig: 0, bark: [0.42, 0.27, 0.19], make: s => conifer(s, { seed: 21, foot: 0.22, wide: 0.145, form: h => (1 - h) ** 0.62 * (0.75 + 0.25 * Math.min(1, h * 5)), whorls: 30, each: 6, rise: 0.4, droop: 0.2, slim: 0.42, ragged: 0.42, trunk: 0.013 }) },
      { id: 'redpine', twig: 1, bark: [0.5, 0.33, 0.25], make: s => crown(s, { seed: 23, foot: 0.46, wide: 0.33, masses: 9, big: 0.44, flat: 0.42, form: plate, bunch: 0.15, many: 150, trunk: 0.016, fork: 0.45, lean: 0.16, crook: 0.16 }) },
      oak(2, 25, { foot: 0.24, wide: 0.36, bunch: 0.15 }),
      { id: 'zelkova', twig: 2, bark: GREY, make: s => crown(s, { seed: 27, foot: 0.3, wide: 0.43, masses: 12, big: 0.42, form: vase, bunch: 0.14, many: 190, trunk: 0.02, fork: 0.24 }) },
      { id: 'cherry', twig: 3, bark: [0.27, 0.21, 0.19], make: s => crown(s, { seed: 29, foot: 0.3, wide: 0.66, masses: 12, big: 0.4, flat: 0.6, form: plate, bunch: 0.2, many: 190, trunk: 0.03, fork: 0.2, crook: 0.1 }) },
      { id: 'bamboo', twig: 4, bark: [0.5, 0.6, 0.28], make: s => bamboo(s, { seed: 31, culms: 13, bunches: 9, bunch: 0.13, wide: 0.24 }) },
      { id: 'azalea', ...bush(5, 33, { wide: 0.86, foot: 0.02, bunch: 0.38, flat: 0.8 }) },
      { id: 'evergreen', ...bush(6, 35) },
    ],
  },
  britain: {
    twigs: [
      leaves({ seed: 41, leaf: 'oak', long: 0.115, many: 330, tone: OAK }),
      leaves({ seed: 42, leaf: 'egg', long: 0.085, many: 430, tone: BEECH }),
      needles({ seed: 43, long: 0.085, tufts: 26, tone: [[0.15, 0.23, 0.15], [0.47, 0.56, 0.38]], bark: [0.44, 0.32, 0.24] }), // Scots pine: short and bluish
      leaves({ seed: 44, leaf: 'round', long: 0.11, many: 300, tone: BIRCH, down: 1 }),
      leaves({ seed: 45, leaf: 'oak', long: 0.1, many: 380, tone: [[0.14, 0.22, 0.08], [0.41, 0.52, 0.2]] }), // hawthorn
      leaves({ seed: 46, leaf: 'round', long: 0.17, many: 210, tone: [[0.14, 0.23, 0.08], [0.45, 0.58, 0.23]] }), // hazel, bramble
      leaves({ seed: 47, leaf: 'lance', long: 0.1, many: 420, tone: [[0.12, 0.2, 0.07], [0.32, 0.42, 0.15]], also: { every: 3, tone: [0.98, 0.8, 0.12], leaf: 'round', long: 0.075 } }), // gorse
    ],
    kinds: [
      { id: 'oak', ...oak(0, 51) },
      { id: 'beech', ...beech(1, 53) },
      { id: 'ash', twig: 1, bark: GREY, make: s => crown(s, { seed: 55, foot: 0.28, wide: 0.33, masses: 10, big: 0.42, form: oval, bunch: 0.13, many: 150, trunk: 0.019, fork: 0.3 }) },
      { id: 'scotspine', twig: 2, bark: [0.5, 0.35, 0.26], make: s => crown(s, { seed: 57, foot: 0.52, wide: 0.27, masses: 8, big: 0.48, flat: 0.62, form: dome, bunch: 0.13, many: 140, trunk: 0.017, fork: 0.5, crook: 0.05 }) },
      { id: 'hawthorn', twig: 4, bark: BROWN, make: s => crown(s, { seed: 59, foot: 0.12, wide: 0.64, masses: 9, big: 0.47, form: dome, bunch: 0.29, many: 95, trunk: 0.03, fork: 0.12, stems: 2 }) },
      { id: 'birch', ...birch(3, 61) },
      { id: 'hazel', ...bush(5, 63) },
      { id: 'gorse', ...bush(6, 65, { wide: 0.8, foot: 0.03, bunch: 0.42 }) },
    ],
  },
  ardennes: { // also the Eifel and the Austrian Alps
    twigs: [
      bough({ seed: 71, tone: [[0.08, 0.14, 0.08], [0.31, 0.41, 0.22]], needle: 0.026, twigs: 18, side: 0.95, thick: 4.6, full: 0.72 }), // Norway spruce
      bough({ seed: 72, tone: [[0.22, 0.31, 0.1], [0.58, 0.68, 0.3]], needle: 0.032, twigs: 13, side: 1.05, thick: 3.8, full: 0.6, dense: 0.62 }), // larch: light and airy
      leaves({ seed: 73, leaf: 'egg', long: 0.085, many: 430, tone: BEECH }),
      leaves({ seed: 74, leaf: 'round', long: 0.11, many: 300, tone: BIRCH, down: 1 }),
      leaves({ seed: 75, leaf: 'round', long: 0.17, many: 210, tone: [[0.14, 0.23, 0.08], [0.45, 0.58, 0.23]] }),
      leaves({ seed: 76, leaf: 'lance', long: 0.1, many: 400, tone: [[0.14, 0.24, 0.08], [0.36, 0.5, 0.18]], also: { every: 5, tone: [0.96, 0.82, 0.16], leaf: 'round', long: 0.07 } }), // broom
    ],
    kinds: [
      { id: 'spruce', twig: 0, bark: [0.36, 0.27, 0.21], make: s => conifer(s, { seed: 81, foot: 0.09, wide: 0.19, whorls: 23, each: 6, rise: 0.12, droop: 0.5, slim: 0.36, bend: 1 }) },
      { id: 'darkspruce', twig: 0, bark: [0.36, 0.27, 0.21], make: s => conifer(s, { seed: 83, foot: 0.3, wide: 0.15, form: h => (1 - h) ** 0.7, whorls: 21, each: 6, rise: 0.1, droop: 0.55, slim: 0.4, bend: 1 }) }, // in the row at the edge of a wood: bare below
      { id: 'larch', twig: 1, bark: [0.42, 0.32, 0.26], make: s => conifer(s, { seed: 85, foot: 0.16, wide: 0.2, whorls: 24, each: 5, rise: 0.25, droop: 0.35, slim: 0.36, ragged: 0.35 }) },
      { id: 'beech', ...beech(2, 87) },
      { id: 'hazel', ...bush(4, 89) },
      { id: 'birch', ...birch(3, 91) },
      { id: 'broom', ...bush(5, 93, { wide: 0.78, foot: 0.03 }) },
      { id: 'youngspruce', twig: 0, bark: [0.36, 0.27, 0.21], make: s => conifer(s, { seed: 95, foot: 0.02, wide: 0.6, form: h => (1 - h) ** 0.8, whorls: 9, each: 7, rise: 0.25, droop: 0.4, slim: 0.32, trunk: 0.02 }) }, // seedlings and mugo pine, broad and low
    ],
  },
  dunes: {
    twigs: [
      needles({ seed: 101, long: 0.12, tufts: 22, tone: [[0.09, 0.15, 0.08], [0.33, 0.42, 0.21]], bark: [0.36, 0.3, 0.26] }), // Corsican pine
      leaves({ seed: 102, leaf: 'maple', long: 0.1, many: 360, tone: [[0.24, 0.31, 0.2], [0.66, 0.73, 0.6]] }), // white poplar: silver undersides
      leaves({ seed: 103, leaf: 'oak', long: 0.115, many: 330, tone: OAK }),
      leaves({ seed: 104, leaf: 'round', long: 0.11, many: 300, tone: BIRCH, down: 1 }),
      leaves({ seed: 105, leaf: 'oak', long: 0.1, many: 380, tone: [[0.14, 0.22, 0.08], [0.41, 0.52, 0.2]] }),
      leaves({ seed: 106, leaf: 'lance', long: 0.17, many: 340, tone: [[0.24, 0.29, 0.2], [0.63, 0.69, 0.54]], also: { every: 7, tone: [0.96, 0.55, 0.1], leaf: 'round', long: 0.05 } }), // sea buckthorn with berries
      leaves({ seed: 107, leaf: 'egg', long: 0.1, many: 340, tone: [[0.17, 0.25, 0.1], [0.47, 0.57, 0.27]], also: { every: 13, tone: [0.96, 0.72, 0.82], leaf: 'round', long: 0.12 } }), // Japanese rose, creeping willow
    ],
    kinds: [
      { id: 'blackpine', twig: 0, bark: [0.4, 0.34, 0.3], make: s => crown(s, { seed: 111, foot: 0.28, wide: 0.32, masses: 11, big: 0.44, flat: 0.62, form: oval, bunch: 0.15, many: 175, trunk: 0.02, fork: 0.3, lean: 0.06 }) },
      { id: 'poplar', twig: 1, bark: [0.66, 0.65, 0.58], make: s => crown(s, { seed: 113, foot: 0.22, wide: 0.33, masses: 11, big: 0.45, form: oval, bunch: 0.14, many: 185, trunk: 0.022, fork: 0.25, lean: 0.08 }) },
      oak(2, 115, { foot: 0.2, wide: 0.5, lean: 0.12, crook: 0.14 }),
      { id: 'windpine', twig: 0, bark: [0.4, 0.34, 0.3], make: s => crown(s, { seed: 117, foot: 0.3, wide: 0.42, masses: 9, big: 0.42, flat: 0.45, form: plate, bunch: 0.18, many: 135, trunk: 0.024, fork: 0.3, lean: 0.3, crook: 0.12 }) },
      { id: 'hawthorn', twig: 4, bark: BROWN, make: s => crown(s, { seed: 119, foot: 0.1, wide: 0.62, masses: 9, big: 0.45, form: dome, bunch: 0.28, many: 95, trunk: 0.03, fork: 0.12, lean: 0.12, stems: 2 }) },
      { id: 'birch', ...birch(3, 121) },
      { id: 'buckthorn', ...bush(5, 123, { wide: 0.76 }) },
      { id: 'rose', ...bush(6, 125, { wide: 0.95, foot: 0.02, flat: 0.75 }) },
    ],
  },
  california: {
    twigs: [
      needles({ seed: 131, long: 0.11, tufts: 25, tone: [[0.09, 0.16, 0.06], [0.36, 0.47, 0.18]], bark: [0.32, 0.26, 0.21] }), // Monterey pine
      bough({ seed: 132, tone: [[0.09, 0.16, 0.07], [0.34, 0.45, 0.19]], needle: 0.02, twigs: 20, side: 0.7, thick: 6, full: 0.86 }), // Monterey cypress
      leaves({ seed: 133, leaf: 'egg', long: 0.062, many: 620, tone: [[0.11, 0.16, 0.06], [0.38, 0.45, 0.2]] }), // coast live oak: small, dark, dull
      leaves({ seed: 134, leaf: 'lance', long: 0.24, many: 170, tone: [[0.2, 0.27, 0.16], [0.54, 0.62, 0.42]], bark: [0.6, 0.45, 0.35], down: 2 }), // eucalyptus
      leaves({ seed: 135, leaf: 'egg', long: 0.075, many: 420, tone: [[0.16, 0.22, 0.09], [0.45, 0.53, 0.25]] }), // coyote brush
      leaves({ seed: 136, leaf: 'lance', long: 0.13, many: 330, tone: [[0.27, 0.3, 0.23], [0.63, 0.66, 0.53]] }), // sagebrush
      leaves({ seed: 137, leaf: 'oak', long: 0.13, many: 260, tone: [[0.16, 0.24, 0.08], [0.48, 0.57, 0.24]] }), // valley oak
    ],
    kinds: [
      { id: 'montereypine', twig: 0, bark: [0.33, 0.27, 0.22], make: s => crown(s, { seed: 141, foot: 0.3, wide: 0.33, masses: 11, big: 0.46, flat: 0.68, form: oval, bunch: 0.15, many: 180, trunk: 0.021, fork: 0.3, lean: 0.05 }) },
      { id: 'cypress', twig: 1, bark: [0.46, 0.4, 0.34], make: s => crown(s, { seed: 143, foot: 0.34, wide: 0.5, masses: 10, big: 0.4, flat: 0.4, form: plate, bunch: 0.17, many: 175, trunk: 0.026, fork: 0.24, lean: 0.14, crook: 0.1 }) },
      { id: 'eucalyptus', twig: 3, bark: [0.72, 0.64, 0.54], make: s => crown(s, { seed: 145, foot: 0.4, wide: 0.24, masses: 9, big: 0.46, flat: 0.9, form: oval, bunch: 0.12, many: 145, trunk: 0.014, fork: 0.35, hang: 1, crook: 0.06 }) },
      { id: 'valleyoak', ...oak(6, 147, { wide: 0.48, foot: 0.24 }) },
      { id: 'liveoak', twig: 2, bark: [0.33, 0.29, 0.25], make: s => crown(s, { seed: 149, foot: 0.17, wide: 0.72, masses: 12, big: 0.42, flat: 0.72, form: dome, bunch: 0.24, many: 185, trunk: 0.04, fork: 0.12, crook: 0.12, stems: 2 }) },
      { id: 'uprightoak', twig: 2, bark: [0.33, 0.29, 0.25], make: s => crown(s, { seed: 151, foot: 0.2, wide: 0.45, masses: 11, big: 0.46, form: dome, bunch: 0.18, many: 175, trunk: 0.028, fork: 0.16, lean: 0.1, crook: 0.12 }) },
      { id: 'coyotebrush', ...bush(4, 153, { wide: 0.8, foot: 0.03 }) },
      { id: 'sage', ...bush(5, 155, { wide: 0.76, foot: 0.05, many: 50 }) },
    ],
  },
  georgia: {
    twigs: [
      needles({ seed: 161, long: 0.17, tufts: 19, tone: [[0.13, 0.21, 0.07], [0.46, 0.57, 0.23]], bark: [0.42, 0.3, 0.22], thick: 3.6, each: 70 }), // loblolly pine: long needles
      leaves({ seed: 162, leaf: 'oak', long: 0.125, many: 310, tone: OAK }),
      leaves({ seed: 163, leaf: 'maple', long: 0.105, many: 350, tone: [[0.15, 0.26, 0.07], [0.48, 0.62, 0.23]] }), // tulip tree
      leaves({ seed: 164, leaf: 'star', long: 0.13, many: 290, tone: [[0.13, 0.23, 0.07], [0.43, 0.58, 0.21]] }), // sweetgum
      leaves({ seed: 165, leaf: 'lance', long: 0.13, many: 360, tone: [[0.15, 0.22, 0.09], [0.45, 0.54, 0.26]] }), // wax myrtle
      leaves({ seed: 166, leaf: 'heart', long: 0.17, many: 230, tone: [[0.14, 0.26, 0.07], [0.45, 0.62, 0.21]] }), // kudzu
    ],
    kinds: [
      { id: 'loblolly', twig: 0, bark: [0.45, 0.33, 0.25], make: s => crown(s, { seed: 171, foot: 0.55, wide: 0.2, masses: 9, big: 0.5, flat: 0.72, form: oval, bunch: 0.125, many: 150, trunk: 0.013, fork: 0.55 }) },
      { id: 'youngpine', twig: 0, bark: [0.45, 0.33, 0.25], make: s => crown(s, { seed: 173, foot: 0.26, wide: 0.25, masses: 12, big: 0.44, flat: 0.7, form: h => 1.02 - h * 0.85, bunch: 0.14, many: 170, trunk: 0.014, fork: 0.3 }) },
      { id: 'whiteoak', ...oak(1, 175, { wide: 0.42, foot: 0.24, bunch: 0.155 }) },
      { id: 'tuliptree', twig: 2, bark: GREY, make: s => crown(s, { seed: 177, foot: 0.36, wide: 0.24, masses: 11, big: 0.46, form: oval, bunch: 0.12, many: 175, trunk: 0.016, fork: 0.36 }) },
      { id: 'myrtle', twig: 4, bark: GREY, make: s => crown(s, { seed: 179, foot: 0.14, wide: 0.62, masses: 9, big: 0.46, form: dome, bunch: 0.28, many: 95, trunk: 0.022, fork: 0.1, stems: 4 }) },
      { id: 'sweetgum', twig: 3, bark: GREY, make: s => crown(s, { seed: 181, foot: 0.22, wide: 0.26, masses: 11, big: 0.46, form: h => (1 - h) ** 0.6 * Math.min(1, 0.6 + h * 3), bunch: 0.125, many: 180, trunk: 0.016, fork: 0.24 }) },
      { id: 'kudzu', ...bush(5, 183, { wide: 1.15, foot: 0, flat: 0.7, masses: 8, many: 76, trunk: 0 }) },
      { id: 'sumac', ...bush(4, 185, { wide: 0.75, foot: 0.2 }) },
    ],
  },
  cascades: { // the woods of Timber Ridge in the off-road park, as on the Naches Trail in Washington: its east side has firs, hemlocks and ponderosa pines
    twigs: [
      bough({ seed: 221, tone: [[0.09, 0.15, 0.08], [0.33, 0.43, 0.22]], needle: 0.024, twigs: 20, side: 0.9, thick: 4.2, full: 0.74 }), // Douglas fir
      bough({ seed: 222, tone: [[0.08, 0.15, 0.07], [0.35, 0.46, 0.23]], needle: 0.018, twigs: 24, side: 1.05, thick: 3.8, full: 0.7 }), // western hemlock: short needles, fine sprays
      needles({ seed: 223, long: 0.15, tufts: 21, tone: [[0.15, 0.22, 0.09], [0.48, 0.57, 0.27]], bark: [0.5, 0.33, 0.22], thick: 3.6, each: 64 }), // ponderosa pine
      leaves({ seed: 224, leaf: 'star', long: 0.13, many: 260, tone: [[0.18, 0.28, 0.08], [0.55, 0.66, 0.25]] }), // vine maple
      leaves({ seed: 225, leaf: 'lance', long: 0.2, many: 190, tone: [[0.11, 0.2, 0.07], [0.36, 0.52, 0.19]], down: 0.7 }), // sword fern
      leaves({ seed: 226, leaf: 'egg', long: 0.1, many: 360, tone: [[0.12, 0.2, 0.08], [0.4, 0.5, 0.2]] }), // huckleberry
    ],
    kinds: [
      { id: 'douglasfir', twig: 0, bark: [0.3, 0.27, 0.235], make: s => conifer(s, { seed: 231, foot: 0.3, wide: 0.13, form: h => (1 - h) ** 0.66 * (0.7 + 0.3 * Math.min(1, h * 4)), whorls: 30, each: 6, rise: 0.12, droop: 0.4, slim: 0.42, ragged: 0.4, trunk: 0.0125 }) },
      { id: 'hemlock', twig: 1, bark: [0.32, 0.295, 0.27], make: s => conifer(s, { seed: 233, foot: 0.21, wide: 0.15, form: h => (1 - h) ** 0.8 * (0.72 + 0.28 * Math.min(1, h * 6)), whorls: 31, each: 6, rise: 0.08, droop: 0.55, slim: 0.42, ragged: 0.3, bend: 0.8, trunk: 0.013 }) },
      { id: 'ponderosa', twig: 2, bark: [0.44, 0.33, 0.255], make: s => crown(s, { seed: 235, foot: 0.36, wide: 0.17, masses: 13, big: 0.46, flat: 0.7, form: h => 1.02 - h * 0.6, bunch: 0.105, many: 190, trunk: 0.016, fork: 0.42 }) },
      { id: 'youngfir', twig: 0, bark: [0.34, 0.31, 0.275], make: s => conifer(s, { seed: 237, foot: 0.03, wide: 0.27, whorls: 17, each: 7, rise: 0.25, droop: 0.3, slim: 0.36 }) },
      { id: 'vinemaple', twig: 3, bark: GREY, make: s => crown(s, { seed: 239, foot: 0.1, wide: 0.66, masses: 9, big: 0.46, flat: 0.6, form: dome, bunch: 0.24, many: 90, trunk: 0.016, fork: 0.1, stems: 4 }) },
      { id: 'oldfir', twig: 0, bark: [0.29, 0.262, 0.23], make: s => conifer(s, { seed: 241, foot: 0.42, wide: 0.14, form: h => (1 - h) ** 0.5 * (0.6 + 0.4 * Math.min(1, h * 3)), whorls: 26, each: 6, rise: 0.05, droop: 0.45, slim: 0.44, ragged: 0.5, trunk: 0.0165 }) },
      { id: 'fern', ...bush(4, 243, { wide: 0.95, foot: 0, bunch: 0.5, flat: 0.6, trunk: 0 }) },
      { id: 'huckleberry', ...bush(5, 245, { wide: 0.75, foot: 0.08 }) },
    ],
  },
  rockies: { // the San Juan Mountains of Colorado, for the off-road park and the endless Rockies: Engelmann spruce and subalpine fir up to the last trees, aspens below, willows along the water. Photos: docs/offroad-park.md
    twigs: [
      bough({ seed: 251, tone: [[0.1, 0.16, 0.12], [0.35, 0.45, 0.34]], needle: 0.024, twigs: 19, side: 0.92, thick: 4.6, full: 0.76 }), // Engelmann spruce: bluish green
      bough({ seed: 252, tone: [[0.09, 0.16, 0.09], [0.36, 0.47, 0.27]], needle: 0.028, twigs: 16, side: 0.8, thick: 5.2, full: 0.8 }), // subalpine fir
      leaves({ seed: 253, leaf: 'round', long: 0.092, many: 400, tone: [[0.42, 0.34, 0.06], [0.95, 0.8, 0.22]], bark: [0.62, 0.6, 0.5], down: 0.6 }), // aspen in September; tinted green for the summer
      leaves({ seed: 254, leaf: 'lance', long: 0.12, many: 380, tone: [[0.2, 0.28, 0.12], [0.55, 0.65, 0.36]] }), // willow
      leaves({ seed: 255, leaf: 'egg', long: 0.07, many: 420, tone: [[0.16, 0.24, 0.1], [0.42, 0.53, 0.26]], also: { every: 7, tone: [0.98, 0.82, 0.16], leaf: 'round', long: 0.085 } }), // shrubby cinquefoil in flower
    ],
    kinds: [
      { id: 'engelmann', twig: 0, bark: [0.36, 0.29, 0.25], make: s => conifer(s, { seed: 261, foot: 0.12, wide: 0.125, form: h => (1 - h) ** 0.78 * (0.72 + 0.28 * Math.min(1, h * 6)), whorls: 32, each: 6, rise: 0.06, droop: 0.5, slim: 0.42, ragged: 0.3, trunk: 0.0125 }) },
      { id: 'subalpinefir', twig: 1, bark: [0.5, 0.48, 0.45], make: s => conifer(s, { seed: 263, foot: 0.05, wide: 0.095, form: h => (1 - h) ** 0.72, whorls: 34, each: 6, rise: 0.05, droop: 0.35, slim: 0.46, ragged: 0.22, trunk: 0.0125 }) }, // a spire
      { id: 'aspen', twig: 2, bark: [0.84, 0.83, 0.76], make: s => crown(s, { seed: 265, foot: 0.44, wide: 0.17, masses: 10, big: 0.5, flat: 1.05, form: oval, bunch: 0.1, many: 170, trunk: 0.0105, fork: 0.5, crook: 0.03 }) },
      { id: 'youngspruce', twig: 0, bark: [0.36, 0.29, 0.25], make: s => conifer(s, { seed: 267, foot: 0.02, wide: 0.23, whorls: 18, each: 7, rise: 0.2, droop: 0.3, slim: 0.36 }) },
      { id: 'willow', ...bush(3, 269, { wide: 0.9, foot: 0.02, bunch: 0.36, flat: 0.85, masses: 9, many: 84, stems: 5 }) },
      { id: 'youngaspen', twig: 2, bark: [0.78, 0.78, 0.68], make: s => crown(s, { seed: 271, foot: 0.14, wide: 0.24, masses: 10, big: 0.46, flat: 1.1, form: oval, bunch: 0.14, many: 135, trunk: 0.012, fork: 0.12, stems: 3 }) },
      { id: 'krummholz', twig: 1, bark: [0.45, 0.42, 0.39], make: s => conifer(s, { seed: 273, foot: 0, wide: 0.78, form: h => (1 - h) ** 0.55, whorls: 9, each: 9, rise: 0.3, droop: 0.2, slim: 0.34, ragged: 0.45, trunk: 0.02 }) }, // the last ones, pressed flat by wind and snow
      { id: 'cinquefoil', ...bush(4, 275, { wide: 0.85, foot: 0.02, flat: 0.8 }) },
    ],
  },
  michigan: {
    twigs: [
      leaves({ seed: 191, leaf: 'maple', long: 0.115, many: 330, tone: [[0.13, 0.23, 0.07], [0.42, 0.57, 0.2]] }), // sugar and silver maple
      needles({ seed: 192, long: 0.12, tufts: 23, tone: [[0.14, 0.23, 0.13], [0.45, 0.56, 0.35]], bark: [0.36, 0.29, 0.24], thick: 3.4 }), // white pine
      bough({ seed: 193, tone: [[0.13, 0.19, 0.17], [0.44, 0.53, 0.49]], needle: 0.028, twigs: 17, thick: 4.8, full: 0.74 }), // blue spruce, planted
      leaves({ seed: 194, leaf: 'oak', long: 0.14, many: 260, tone: OAK }),
      leaves({ seed: 195, leaf: 'round', long: 0.11, many: 300, tone: BIRCH, down: 1 }),
      leaves({ seed: 196, leaf: 'egg', long: 0.14, many: 260, tone: [[0.14, 0.23, 0.08], [0.43, 0.56, 0.22]] }), // dogwood shrubs
      leaves({ seed: 197, leaf: 'lance', long: 0.1, many: 420, tone: [[0.08, 0.16, 0.06], [0.26, 0.38, 0.14]] }), // yew, juniper
    ],
    kinds: [
      { id: 'maple', twig: 0, bark: GREY, make: s => crown(s, { seed: 201, foot: 0.18, wide: 0.39, masses: 12, big: 0.45, form: oval, bunch: 0.155, many: 200, trunk: 0.022, fork: 0.2 }) },
      { id: 'redoak', ...oak(3, 203, { wide: 0.42 }) },
      { id: 'whitepine', twig: 1, bark: [0.36, 0.3, 0.26], make: s => crown(s, { seed: 205, foot: 0.2, wide: 0.26, masses: 13, big: 0.42, flat: 0.45, form: h => 1.05 - h * 0.75, bunch: 0.14, many: 180, trunk: 0.016, fork: 0.22 }) },
      { id: 'bluespruce', twig: 2, bark: [0.36, 0.3, 0.26], make: s => conifer(s, { seed: 207, foot: 0.05, wide: 0.27, whorls: 19, each: 7, rise: 0.2, droop: 0.25, slim: 0.36 }) },
      { id: 'crabapple', twig: 5, bark: BROWN, make: s => crown(s, { seed: 209, foot: 0.22, wide: 0.62, masses: 9, big: 0.44, form: dome, bunch: 0.27, many: 100, trunk: 0.03, fork: 0.18 }) },
      { id: 'birch', ...birch(4, 211) },
      { id: 'dogwood', ...bush(5, 213) },
      { id: 'yew', ...bush(6, 215, { wide: 0.9, foot: 0.01, flat: 0.75 }) },
    ],
  },
};

window.make = async set => {
  const { twigs, kinds } = REGIONS[set], drawn = twigs.map((c, i) => { const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.NoColorSpace; map.premultiplyAlpha = false; map.anisotropy = 4; return { map, spot: i < 3 ? BIG[i] : SMALL[i - 3] }; });
  return bake(drawn, kinds.map((k, i) => ({ id: k.id || 'oak', bark: k.bark, twig: k.twig, points: k.make(drawn[k.twig].spot) })), meadow);
};
