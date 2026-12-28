// Lamps, wire mesh and slots in the GT40's body, in the openings of the model. In metres.
import { circle, joined, mirrored, plate, round, rounded, sheet, stand } from './kit.mjs';

const PLAIN = 0, LIGHT = 2, TAIL = 3, METAL = 10, PICTURE = 11;
const CHROME = [METAL, [0.8, 0.81, 0.82]], BLACK = [PLAIN, [0.035, 0.035, 0.038]], MESH = [PICTURE, [0.05, 0.05, 0.052], 'mesh'], CORE = [PICTURE, [0.06, 0.06, 0.063], 'core'], SHINE = [LIGHT, [1, 0.98, 0.93]], AMBER = [LIGHT, [0.95, 0.42, 0.04]], RED = [TAIL, [0.85, 0.05, 0.04]];
const both = list => list.flatMap(p => [p, mirrored(p)]);

export function lamps() {
  const head = stand([0.642, 0.503, 1.7], [0.06, 0, 1]), fog = stand([0.59, 0.272, 1.735], [0.12, 0, 1]), back = stand([0.603, 0.526, -1.955], [0.02, 0.05, -1]);
  const nose = both([
    plate('headlamp', BLACK, stand([0.64, 0.503, 1.655], [0.06, 0, 1]), rounded(0.204, 0.112, 0.02), 0.07, { bevel: 0.006 }),
    plate('headlamp', CHROME, head, rounded(0.204, 0.112, 0.02), 0.012, { holes: [rounded(0.186, 0.094, 0.014)], bevel: 0.002 }),
    sheet('headlamp', SHINE, Array.from({ length: 7 }, (_, r) => Array.from({ length: 9 }, (_, c) => { const u = c / 4 - 1, v = r / 3 - 1; return [0.093 * u, 0.047 * v, 0.012 * (1 - u * u * 0.6 - v * v * 0.4) - 0.006]; }).map(q => apply(head, q)))),
    round('foglamp', CHROME, fog, [[0.046, -0.03], [0.05, 0.004], [0.053, 0.009], [0.049, 0.012]], 24),
    round('foglamp', AMBER, fog, [[0.049, 0.01], [0.042, 0.022], [0.026, 0.031], [0, 0.035]], 24),
  ]);
  const tail = both([
    round('taillamp', CHROME, back, [[0.061, -0.02], [0.065, 0.012], [0.067, 0.02], [0.0605, 0.024]], 32),
    round('taillamp', RED, back, [[0.0605, 0.022], [0.055, 0.034], [0.046, 0.04], [0.044, 0.038], [0.03, 0.045], [0, 0.048]], 32),
  ]);
  return [['nose', nose], ['tail', tail]];
}
const apply = (m, [x, y, z]) => { const e = m.elements; return [0, 1, 2].map(j => e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]); };

export function grilles() {
  const flat = (look, x0, x1, [y0, z0], [y1, z1], uv) => sheet('grille', look, [[[x0, y1, z1], [x1, y1, z1]], [[x0, y0, z0], [x1, y0, z0]]], { uv });
  const deck = stand([0, 0.803, -1.574], [0, 0.31, -0.0657].map(v => v), [0, 0.0657, 0.31]), slots = [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => rounded(0.112, 0.058, 0.026, 4, [i * 0.148, j * 0.092])));
  return [
    ['tail', [...[-1, 0, 1].map(i => flat(MESH, i * 0.36 - 0.18, i * 0.36 + 0.18, [0.385, -1.846], [0.63, -1.925], (r, c) => [c * 0.9, r * 0.66])), ...both([flat(BLACK, 0.5, 0.69, [0.63, -1.89], [0.725, -1.9])])]],
    ['tail', [plate('grille', BLACK, deck, rounded(0.478, 0.312, 0.012), 0.012, { holes: slots, bevel: 0.0015 })]],
    ['nose', [flat(CORE, -0.4, 0.4, [0.13, 1.62], [0.42, 1.6]), flat(MESH, -0.42, 0.42, [0.15, 1.8], [0.4, 1.8], (r, c) => [c, r * 0.32])]],
  ];
}
