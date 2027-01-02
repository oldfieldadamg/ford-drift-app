// The treads of the tyres that are parts, each drawn by hand after photos of a real tyre, without its names: a mud-terrain (BFGoodrich Mud-Terrain T/A KM3), a very sporty road tyre (Bridgestone Potenza RE-71RS) and a track-day tyre (Yokohama ADVAN A055).
// Loaded when a car wears one. What the numbers mean stands in tread.js, what was measured and what is our own choice in docs/tyres.md.
import { addTreads } from './tread.js';

/** Sipes and thin cuts: the same width all along. */
const thin = (deep, wide, lines) => lines.map(line => [deep, line.map(([x, y], i) => (i ? [x, y] : [x, y, wide]))]);

const MUD = {
  middle: 517, half: 430, period: 425, mm: 14.3, form: 'dirt',
  bites: { ends: [1.36, 1.5], high: 9 }, // its side biters reach further down the sidewall and stand higher than the all-terrain's
  lugs: {
    left: [[[325, 990, 27], [265, 960, 47], [170, 935, 52], [90, 905, 58], [0, 895, 64], [-128, 882, 68]], [[380, 1215, 27], [330, 1185, 47], [200, 1145, 52], [90, 1110, 58], [0, 1080, 64], [-128, 1067, 68]]],
    right: [[[640, 960, 27], [700, 975, 47], [780, 1000, 52], [830, 1025, 56], [940, 1035, 62], [1000, 1050, 64], [1162, 1065, 68]], [[700, 1175, 27], [770, 1205, 47], [830, 1225, 54], [950, 1240, 63], [1162, 1257, 68]]],
  },
  grooves: [
    [1, [[325, 790, 43], [305, 860], [275, 940]]],
    [1, [[265, 960, 46], [330, 1000], [405, 1035]]],
    [1, [[365, 1060, 46], [350, 1190]]],
    [1, [[330, 1200, 46], [420, 1235], [510, 1262]]],
    [1, [[510, 837, 49], [518, 870], [520, 925]]],
    [1, [[520, 925, 46], [430, 1022], [400, 1035]]],
    [1, [[430, 1030, 49], [515, 1090], [600, 1145]]],
    [1, [[605, 1150, 54], [560, 1205], [510, 1262]]],
    [1, [[695, 985, 46], [675, 1080], [625, 1140]]],
    [1, [[520, 918, 46], [610, 935], [695, 965]]],
    [1, [[765, 795, 49], [715, 960]]],
    [1, [[640, 1150, 40], [700, 1175], [770, 1205]]],
    ...thin(0.5, 8, [[[325, 885], [390, 905], [450, 955]], [[500, 1105], [440, 1170], [430, 1215]], [[610, 960], [595, 1015], [545, 1070]], [[585, 805], [620, 840], [705, 870]]]),
  ],
};

const RE71RS = {
  middle: 650, half: 640, period: 640, mm: 5.6, form: 'road',
  grooves: [
    // three grooves all the way round, the narrow one on the outside
    [1, [[727, -20, 18], [727, 660]]], [1, [[503, -20, 46], [503, 660]]], [1, [[304, -20, 46], [304, 660]]],
    // the outer shoulder: one long slot, one shorter with a fine line to the groove
    [0.85, [[1168, 0, 8], [887, 0, 60], [816, 0, 6]]],
    [0.85, [[1110, 320, 8], [990, 320, 55], [944, 322, 10], [727, 408, 8]]],
    // notches in the ribs, on one side of each groove
    [0.85, [[727, 0, 50], [640, 0, 5]]], [0.85, [[503, 320, 40], [575, 320, 5]]], [0.85, [[304, 100, 45], [375, 100, 5]]],
    [0.85, [[221, 484, 45], [61, 496, 8]]],
  ],
};

const A055 = {
  middle: 650, half: 640, period: 417, mm: 3.2, form: 'road',
  grooves: [[1, [[420, 104, 48], [420, 256]]], [1, [[874, 312, 48], [874, 465]]]],
};

addTreads({ mud: MUD, re71rs: RE71RS, a055: A055 });
