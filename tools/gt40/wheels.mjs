// The GT40's wheels, brakes and plain tyres. BRM magnesium wheels as on the Gulf cars: six orange spokes, a polished rim, a spinner with three ears.
// Built around the origin with the axle along x and the outside at +x; in metres.
import { Matrix4 } from 'three';
import { circle, joined, moved, piece, pipe, plate, round, sheet, stand } from './kit.mjs';

const PLAIN = 0, METAL = 10, INCH = 0.0254;
const POLISHED = [METAL, [0.72, 0.73, 0.74]], BACK = [METAL, [0.3, 0.3, 0.31]], ORANGE = [PLAIN, [0.93, 0.33, 0.05]], CHROME = [METAL, [0.86, 0.87, 0.88]], STEEL = [METAL, [0.42, 0.42, 0.43]], DISC = [METAL, [0.5, 0.49, 0.48]], IRON = [PLAIN, [0.16, 0.16, 0.17]], RUBBER = [PLAIN, [0.05, 0.05, 0.053]];
const out = at => stand([at, 0, 0], [1, 0, 0]);

/** wide: of the rim between its beads, inches; far: how far its face with the spokes lies behind the outer edge, m. */
export function rimOf(wide, far) {
  const w = wide * INCH / 2, R = 7.5 * INCH, lip = R + 0.0165, deep = R - 0.03, SEG = 44;
  const face = w - far; // where the spokes meet the rim
  const rim = [
    round('rim', POLISHED, out(0), [[R - 0.004, w - 0.006], [lip - 0.003, w + 0.004], [lip, w + 0.0125], [lip - 0.003, w + 0.0145], [lip - 0.009, w + 0.011], [R - 0.009, w + 0.004], [R - 0.012, w - 0.02], [R - 0.016, w - 0.034], [deep, w - 0.045], [deep - 0.001, face + 0.02], [deep - 0.007, face + 0.014], [deep - 0.009, face - 0.012]].reverse(), SEG),
    round('rim', BACK, out(0), [[deep - 0.009, face - 0.012], [deep - 0.004, face - 0.03], [deep, -w + 0.05], [R - 0.012, -w + 0.03], [R - 0.008, -w - 0.002], [lip, -w - 0.012], [lip, -w - 0.015], [R - 0.004, -w + 0.004]].reverse(), SEG),
  ];
  // Spokes: wide and high at the hub, narrower at half way, spread again where they run into the rim. Their back is hollow.
  const spokes = [];
  for (let k = 0; k < 6; k++) {
    const rows = [[0.043, 0.0245, 0.022, 0.034], [0.062, 0.02, 0.018, 0.032], [0.085, 0.0165, 0.013, 0.029], [0.108, 0.0155, 0.008, 0.026], [0.13, 0.018, 0.005, 0.024], [0.148, 0.025, 0.004, 0.023], [deep - 0.005, 0.037, 0.005, 0.023]].map(([r, half, up, thick]) => {
      const top = face + up, low = top - thick;
      return [[-half * 1.15, low], [-half * 1.08, top - thick * 0.35], [-half * 0.72, top - 0.002], [-half * 0.3, top], [half * 0.3, top], [half * 0.72, top - 0.002], [half * 1.08, top - thick * 0.35], [half * 1.15, low]].map(([s, x]) => [x, r, s]);
    });
    spokes.push(moved(sheet('spokes', ORANGE, rows, { crease: { cols: [1, 6] } }), new Matrix4().makeRotationX(k / 6 * 2 * Math.PI)));
  }
  const hub = [
    round('spokes', ORANGE, out(face), [[0.052, -0.03], [0.054, 0], [0.05, 0.018], [0.044, 0.025], [0.036, 0.026], [0.034, 0.01]].reverse(), 30),
    round('spokes', ORANGE, out(face), [[deep - 0.012, -0.004], [deep - 0.012, 0.009], [deep - 0.004, 0.013]].reverse(), SEG), // the band all spokes end in
    round('nut', CHROME, out(face), [[0.013, 0.04], [0.014, 0.064], [0.019, 0.067], [0.027, 0.063], [0.03, 0.05], [0.034, 0.04], [0.036, 0.026]], 24),
    round('nut', IRON, out(face), [[0, 0.044], [0.0135, 0.044]], 16),
  ];
  const ear = [[-0.013, 0.018], [-0.0115, 0.05], [-0.0085, 0.082], [-0.004, 0.091], [0.004, 0.091], [0.0085, 0.082], [0.0115, 0.05], [0.013, 0.018]];
  for (let k = 0; k < 3; k++) hub.push(plate('nut', CHROME, new Matrix4().makeRotationX((k / 3 + 0.03) * 2 * Math.PI).multiply(stand([face + 0.046, 0, 0], [1, -0.16, 0])), ear, 0.013, { bevel: 0.0035, steps: 2 }));
  const valve = pipe('rim', IRON, [[w - 0.03, 0.135, 0.105], [w - 0.012, 0.127, 0.099]], 0.0042, { seg: 6, smooth: 1, ends: true });
  return [...rim, ...spokes, ...hub, ...valve];
}

/** A tyre with only its outline; the game puts its own on (render/tyre.js), measures it by this one, and shows this one far away. r: its radius, half: half its width. */
export function tyre(r, half) {
  const R = 7.5 * INCH;
  return round('tyre', RUBBER, out(0), [[R + 0.018, -0.9 * half], [(R + r) / 2, -half], [r - 0.022, -0.95 * half], [r - 0.006, -0.84 * half], [r, -0.7 * half], [r, 0.7 * half], [r - 0.006, 0.84 * half], [r - 0.022, 0.95 * half], [(R + r) / 2, half], [R + 0.018, 0.9 * half]], 28);
}

/** Vented Girling disc with its bell, and the caliper: they do not turn with the wheel's picture. at: how far in, m; ahead: +1 when the caliper sits in front of the axle. */
export function brake(at, ahead) {
  const R = 0.146, list = [
    round('disc', DISC, out(at), [[0.088, -0.012], [R, -0.012], [R, -0.004], [R - 0.004, -0.004], [R - 0.004, 0.004], [R, 0.004], [R, 0.012], [0.088, 0.012]], 40),
    round('disc', IRON, out(at), [[0.09, 0.011], [0.082, 0.03], [0.05, 0.034], [0, 0.034]], 24),
    round('disc', IRON, out(at), [[0, -0.05], [0.045, -0.05], [0.05, -0.02], [0.088, -0.012]], 20),
  ];
  const a0 = -0.5, a1 = 0.5, N = 6, rows = [];
  for (let i = 0; i <= N; i++) {
    const a = a0 + (a1 - a0) * i / N, end = i === 0 || i === N ? 0.86 : 1, s = Math.sin(a), c = Math.cos(a) * ahead;
    rows.push([[-0.05, 0.095], [-0.05, 0.148], [-0.03, 0.162], [0.03, 0.162], [0.05, 0.148], [0.05, 0.095], [0.02, 0.09], [-0.02, 0.09], [-0.05, 0.095]].map(([x, r]) => [at + x * end, r * s, r * c]));
  }
  list.push(sheet('caliper', IRON, rows, { crease: { cols: [1, 4, 5, 6, 7] } }));
  for (const i of [0, N]) list.push(sheet('caliper', IRON, [rows[i].slice(0, 5), [...rows[i].slice(5, 9)].reverse().concat([rows[i][5]])]));
  for (const s of [-0.28, 0.28]) list.push(round('caliper', STEEL, stand([at + 0.05, 0.125 * Math.sin(s), 0.125 * Math.cos(s) * ahead], [1, 0, 0]), [[0, 0.006], [0.019, 0.006], [0.021, 0]], 12));
  return list;
}
