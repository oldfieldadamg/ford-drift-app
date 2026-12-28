// The GT40's engine bay after the photos of the Gulf car P/1074 (docs/gt40.md): the small-block V8 with Gurney-Eagle heads, four Weber 48 IDA in an aluminum tray, eight pipes crossing over into two tailpipes, the ZF gearbox, springs and half shafts.
// Seen through the rear window and the openings of the tail. In metres, x to the left, y up, z forward.
import { Matrix4 } from 'three';
import { ball, mirrored, pad, pipe, plate, ring, round, rounded, sheet, stand } from './kit.mjs';

const PLAIN = 0, METAL = 10, PICTURE = 11;
const IRON = [PLAIN, [0.035, 0.035, 0.037]], PIPES = [METAL, [0.045, 0.048, 0.055]], ALLOY = [METAL, [0.5, 0.5, 0.5]], CAST = [METAL, [0.34, 0.34, 0.335]], BRIGHT = [METAL, [0.55, 0.56, 0.57]], COVER = [PICTURE, [0.45, 0.45, 0.46], 'cover'], SPRING = [PLAIN, [0.5, 0.05, 0.04]], RUBBER = [PLAIN, [0.03, 0.03, 0.032]], DARK = [PLAIN, [0.012, 0.012, 0.013]], TINT = [PLAIN, [0.05, 0.1, 0.35]];
const both = list => list.flatMap(p => [p, mirrored(p)]), by = (x, y, z) => new Matrix4().makeTranslation(x, y, z);
/** Along the crankshaft: the four cylinders of a bank. */
const CYLINDERS = [-0.88, -0.99, -1.1, -1.21], MIDDLE = -1.045, LONG = 0.5;

function block() {
  const out = [pad('block', IRON, [0, 0.4, MIDDLE], [0.27, 0.3, LONG], 0.02, 1), pad('block', IRON, [0, 0.24, MIDDLE], [0.23, 0.1, LONG - 0.03], 0.02, 1), pad('block', ALLOY, [0, 0.585, MIDDLE], [0.17, 0.09, LONG - 0.05], 0.02, 1)];
  // Each bank leans out by 45 degrees: head, then the finned cover with its name
  const lean = stand([0.165, 0.56, MIDDLE], [Math.SQRT1_2, Math.SQRT1_2, 0], [0, 0, 1]); // its x along the car, its z out of the head
  out.push(...both([pad('head', CAST, lean, [0.15, LONG - 0.01, 0.12], 0.008, 1), pad('head', IRON, lean.clone().multiply(by(0, 0, 0.082)), [0.128, LONG - 0.03, 0.05], 0.014, 2)]));
  for (const s of [1, -1]) {
    const face = stand([s * 0.241, 0.636, MIDDLE], [s * Math.SQRT1_2, Math.SQRT1_2, 0], [-s * Math.SQRT1_2, Math.SQRT1_2, 0]), w = (LONG - 0.05) / 2;
    out.push(sheet('head', COVER, [[-w, 0.052], [-w, -0.052]].map(([, y]) => [-w, w].map(x => { const e = face.elements; return [0, 1, 2].map(j => e[j] * x + e[4 + j] * y + e[8 + j] * 0.003 + e[12 + j]); }))));
  }
  return out;
}
function intake() {
  const TRAY = 0.688, out = [];
  // An aluminum tray around the carburetors, open at the top, with a flat lid above it
  const edge = rounded(0.4, 0.5, 0.015, 1), ring2 = [...edge, edge[0]];
  out.push(sheet('tray', ALLOY, [[1, TRAY], [1.03, TRAY + 0.045]].map(([k, y]) => ring2.map(([x, z]) => [x * k, y, MIDDLE + z * k]))), sheet('tray', ALLOY, [[-0.2, -0.25], [-0.2, 0.25]].map(([, z]) => [-0.2, 0.2].map(x => [x, TRAY, MIDDLE + z]))));
  out.push(plate('tray', BRIGHT, stand([0, 0.822, MIDDLE], [0, 1, 0], [0, 0, 1]), rounded(0.42, 0.5, 0.012, 2), 0.006, { bevel: 0.0015 }), ...both([-0.21, 0.21].map(z => pipe('tray', BRIGHT, [[0.185, TRAY, MIDDLE + z], [0.185, 0.82, MIDDLE + z]], 0.004, { seg: 6, smooth: 1 })[0])));
  // Two rows of twin carburetors with their trumpets, and the ribbed runners below
  for (const z of CYLINDERS) out.push(...both([
    round('carburetor', CAST, stand([0.056, TRAY - 0.01, z], [0.1, 1, 0]), [[0.036, -0.03], [0.036, 0.03], [0.03, 0.034], [0.03, 0.06]], 12),
    round('carburetor', BRIGHT, stand([0.056, TRAY + 0.05, z], [0.1, 1, 0]), [[0.024, 0], [0.024, 0.032], [0.027, 0.044], [0.036, 0.052], [0.037, 0.05], [0.029, 0.042], [0.0245, 0.03], [0.022, 0]], 14),
  ]));
  for (const z of [-0.935, -1.155]) out.push(...both([pad('carburetor', CAST, [0.108, TRAY + 0.02, z], [0.05, 0.05, 0.09], 0.01, 1)]));
  out.push(...both([pipe('carburetor', RUBBER, [[0.14, TRAY + 0.03, -0.92], [0.155, TRAY + 0.045, -1.04], [0.14, TRAY + 0.03, -1.17]], 0.006, { seg: 6, smooth: 3 })[0]]));
  return out;
}
/** The "bundle of snakes": two pipes of each bank stay on their side, two cross over the gearbox to the other one, because of the order in which a V8 with this crankshaft fires. */
function exhaust() {
  const out = [], R = 0.0225, way = { seg: 8, smooth: 4 };
  const own = [[0, 0.075, 0.55], [3, 0.05, 0.5]], over = [[1, 0.045, 0.565], [2, 0.09, 0.525]];
  const bank = s => {
    for (const [i, x, y] of own) out.push(...pipe('header', PIPES, [[s * 0.225, 0.5, CYLINDERS[i]], [s * 0.3, 0.485, CYLINDERS[i] - 0.03], [s * (0.33 - i * 0.012), 0.5 + i * 0.012, -1.19 - i * 0.02], [s * 0.27, 0.575 - i * 0.012, -1.36], [s * 0.14, y + 0.03, -1.45], [s * x, y - 0.02, -1.58]], R, way));
    for (const [i, x, y] of over) out.push(...pipe('header', PIPES, [[s * 0.225, 0.5, CYLINDERS[i]], [s * 0.305, 0.5, CYLINDERS[i] - 0.035], [s * (0.32 - i * 0.012), 0.55 + i * 0.012, -1.17 - i * 0.02], [s * 0.2, 0.632 - i * 0.02, -1.315 - i * 0.035], [-s * 0.02, 0.63 - i * 0.02, -1.4 - i * 0.03], [-s * x, y - 0.01, -1.58]], R, way));
    out.push(round('header', PIPES, stand([s * 0.062, 0.52, -1.55], [-s * 0.02, -0.12, -1]), [[0.055, 0], [0.058, 0.03], [0.05, 0.1], [0.043, 0.16]], 14));
    out.push(...pipe('tailpipe', PIPES, [[s * 0.06, 0.503, -1.69], [s * 0.05, 0.475, -1.85], [s * 0.047, 0.468, -1.985]], 0.0425, { seg: 18, smooth: 2 }), round('tailpipe', DARK, stand([s * 0.047, 0.468, -1.982], [0, 0, -1]), [[0.0385, 0.003], [0.0385, -0.09], [0, -0.09]], 18), round('tailpipe', PIPES, stand([s * 0.047, 0.468, -1.985], [0, 0, -1]), [[0.0425, 0], [0.0425, 0.003], [0.0385, 0.003]], 18));
  };
  bank(1); bank(-1);
  return out;
}
function gearbox() {
  const spin = stand([0, 0.36, -1.3], [0, 0, -1]), out = [round('gearbox', CAST, spin, [[0.2, 0], [0.195, 0.03], [0.14, 0.12], [0.115, 0.14], [0.115, 0.32], [0.125, 0.33], [0.125, 0.345], [0.095, 0.355], [0.085, 0.45], [0.05, 0.475], [0, 0.48]], 14)];
  out.push(...[0.17, 0.23, 0.29].map(d => ring('gearbox', CAST, spin.clone().multiply(by(0, 0, d)), 0.116, 0.006, [4, 14])), pad('gearbox', ALLOY, [0, 0.475, -1.55], [0.1, 0.03, 0.16], 0.008, 1));
  out.push(...both([
    round('shaft', CAST, stand([0.1, 0.35, -1.342], [1, 0, 0]), [[0.075, 0], [0.075, 0.05], [0.055, 0.06], [0.055, 0.085], [0.017, 0.09], [0.017, 0.38], [0.05, 0.39], [0.05, 0.42]], 12),
    // Spring over its damper, uprights' links, anti-roll bar
    ...springs(),
    ...pipe('link', BRIGHT, [[0.58, 0.46, -1.35], [0.3, 0.5, -0.86]], 0.011, { seg: 7, smooth: 1 }), ...pipe('link', BRIGHT, [[0.58, 0.22, -1.33], [0.42, 0.24, -0.62]], 0.012, { seg: 7, smooth: 1 }), ...pipe('link', BRIGHT, [[0.58, 0.46, -1.37], [0.12, 0.5, -1.42]], 0.01, { seg: 7, smooth: 1 }),
    ball('link', BRIGHT, [0.58, 0.46, -1.36], 0.018, [8, 6]), pipe('link', BRIGHT, [[0.4, 0.62, -1.6], [0.43, 0.5, -1.47]], 0.006, { seg: 6, smooth: 1 })[0],
  ]));
  out.push(...pipe('bar', BRIGHT, [[0.41, 0.63, -1.47], [0.4, 0.635, -1.6], [0.33, 0.645, -1.655], [-0.33, 0.645, -1.655], [-0.4, 0.635, -1.6], [-0.41, 0.63, -1.47]], 0.0095, { seg: 8, smooth: 3, tension: 0.3 }));
  return out;
}
function springs() {
  const foot = [0.5, 0.27, -1.42], top = [0.41, 0.68, -1.4], way = top.map((v, j) => v - foot[j]), l = Math.hypot(...way), m = stand(foot, way), turns = 6, points = Array.from({ length: turns * 9 + 1 }, (_, i) => { const a = i / 9 * 2 * Math.PI, e = m.elements, q = [0.043 * Math.cos(a), 0.043 * Math.sin(a), 0.14 + (l - 0.18) * i / turns / 9]; return [0, 1, 2].map(j => e[j] * q[0] + e[4 + j] * q[1] + e[8 + j] * q[2] + e[12 + j]); });
  return [...pipe('spring', SPRING, points, 0.0065, { seg: 4, smooth: 1 }), round('spring', ALLOY, m, [[0.02, 0], [0.024, 0.01], [0.024, 0.13], [0.05, 0.132], [0.05, 0.14], [0.012, 0.145], [0.012, l - 0.04], [0.048, l - 0.038], [0.046, l - 0.03], [0.015, l]], 10)];
}
/** What is around it: the wall to the cabin, side panels, the frame of tubes at the back, oil tank and coolers. */
function bay() {
  return [
    sheet('bay', DARK, [[0.12, -0.56], [0.8, -0.56]].map(([y, z]) => [-0.725, 0.725].map(x => [x, y, z]))),
    ...both([
      sheet('bay', RUBBER, [[0.16, 0.45], [0.42, 0.45], [0.44, 0.47], [0.44, 0.78]].map(([y, x]) => [-0.56, -0.98].map(z => [x, y, z]))),
      ...pipe('bay', IRON, [[0.4, 0.3, -1.3], [0.38, 0.36, -1.81], [0, 0.36, -1.82]], 0.012, { seg: 7, smooth: 1 }), ...pipe('bay', IRON, [[0.41, 0.69, -1.4], [0.38, 0.36, -1.81]], 0.011, { seg: 7, smooth: 1 }), ...pipe('bay', IRON, [[0.41, 0.69, -1.4], [0.46, 0.72, -0.98]], 0.012, { seg: 7, smooth: 1 }),
    ]),
    pipe('bay', IRON, [[-0.41, 0.695, -1.4], [0.41, 0.695, -1.4]], 0.012, { seg: 7, smooth: 1 })[0],
    pad('bay', ALLOY, [-0.56, 0.6, -0.8], [0.18, 0.26, 0.22], 0.012, 1), round('bay', BRIGHT, stand([-0.56, 0.73, -0.8], [0, 1, 0]), [[0.034, 0], [0.034, 0.02], [0.03, 0.024], [0, 0.024]], 14), // the oil tank
    pad('bay', RUBBER, [0.57, 0.62, -0.79], [0.15, 0.16, 0.15], 0.01, 1), round('bay', TINT, stand([0.57, 0.7, -0.79], [0, 1, 0]), [[0.03, 0], [0.03, 0.05], [0.018, 0.06], [0, 0.06]], 12), // battery box, coil
    ...[[-0.44, -0.24], [0.44, 0.24]].map(([a, b], i) => pipe('bay', RUBBER, [[a, 0.62, -0.7], [(a + b) / 2, 0.66 + i * 0.02, -0.74], [b, 0.6, -0.8]], 0.016, { seg: 8, smooth: 4 })[0]),
    // Distributor with its leads
    round('distributor', TINT, stand([0, 0.64, -0.755], [0, 1, 0]), [[0.03, -0.04], [0.036, 0], [0.034, 0.03], [0, 0.036]], 14),
    ...both(CYLINDERS.map((z, i) => pipe('distributor', RUBBER, [[0.02, 0.675, -0.755], [0.13 + i * 0.012, 0.69, -0.81], [0.24, 0.665 - i * 0.004, z + 0.02], [0.25, 0.6, z]], 0.0038, { seg: 5, smooth: 3 })[0])),
  ];
}

export const engine = () => [['body', [...block(), ...intake(), ...exhaust(), ...gearbox(), ...bay()].flat()]];
