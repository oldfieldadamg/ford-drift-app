// The inside of the Ford GT of 2017, which its model only hints at: built by us after photos of real cars (docs/ford-gt-cabin.md).
// Here: dash, screens, steering column, console, pedals. tools/ford-gt/trim.mjs has seats, doors, roof, floor and belts, wheel.mjs the steering wheel.
// In the real car's metres: x to the left, y up, z forward, 0 in the middle between the axles. The driver sits on the left, so x is above 0 there.
import { cut, joined, mirrored, pipe, plate, round, sheet, stand } from '../gt40/kit.mjs';
import { CLOTH, METAL, PICTURE, PLAIN } from '../detailed-car.mjs';
import { HVAC, SCREEN } from './picture.mjs';
import { MM, apply, block, clamp, curve, ease, facing, loft, mix, move, outline, oval, printed, soft, table, vent } from '../silvia/shapes.mjs';
import { trim } from './trim.mjs';
import { wheel } from './wheel.mjs';

const g = (r, h = r, b = r) => [r, h, b], mm = (...l) => l.map(v => v * MM);
/** Every look of the inside: black suede, a little leather, ribbed cloth, carbon, grey satin paint and a few pieces of aluminium. */
export const LOOK = {
  SUEDE: [CLOTH.nap, g(0.245)], DARKER: [CLOTH.nap, g(0.17)], DIM: [CLOTH.carbon, g(0.16, 0.16, 0.163)], HIDE: [CLOTH.leather, g(0.1)], RIB: [CLOTH.rib, g(0.26)], CARBON: [CLOTH.carbon, g(0.25, 0.25, 0.255)], RUG: [CLOTH.rug, g(0.13)], MESH: [CLOTH.mesh, g(0.16)], WEB: [CLOTH.belt, g(0.3)],
  GREY: [PLAIN, g(0.3, 0.303, 0.31)], SATIN: [PLAIN, g(0.16, 0.162, 0.166)], BLACK: [PLAIN, g(0.075)], DARK: [PLAIN, g(0.025)], GLOSS: [METAL, g(0.04)], STEEL: [METAL, g(0.7)], BAND: [METAL, g(0.4, 0.405, 0.41)], CHROME: [METAL, g(0.85)], RED: [PLAIN, g(0.75, 0.06, 0.05)], SEAM: [PLAIN, g(0.05)], THREAD: [PLAIN, g(0.24)],
};
const { SUEDE, CARBON, GREY, SATIN, BLACK, DARK, GLOSS, STEEL, BAND, CHROME, SEAM } = LOOK, print = name => [PICTURE, g(0.08), name], VENT = { FRAME: SATIN, SLAT: BLACK, HOLE: DARK };

/** Where the driver sits, how the wheel stands, and the screen behind it: its middle, width and height, and how it leans. */
export const DRIVER = 0.265, EYE = [DRIVER, 0.91, -0.265], WHEEL = { at: [DRIVER, 0.715, 0.36], tilt: 0.32 };
export const GAUGES = { x: DRIVER, y: 0.746, z: 0.69, w: 0.2365, h: 0.0887, lean: 0.2 };

const steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);
/** The foot of the windscreen, from the model's own glass. */
export const glassFoot = table([[0, 1.178], [0.111, 1.168], [0.211, 1.147], [0.3, 1.115], [0.388, 1.077], [0.475, 1.027], [0.539, 0.982], [0.572, 0.953], [0.594, 0.924], [0.61, 0.89]]);

// ---- Above: one soft pad from the windscreen to its rolled edge, raised to a hood over the driver's screen.
const hood = x => ease((0.208 - Math.abs(x - DRIVER)) / 0.082), padTop = x => 0.783 + 0.045 * hood(x) - 0.022 * ease((Math.abs(x) - 0.48) / 0.12), padEdge = x => 0.752 - 0.124 * hood(x) + 0.03 * hood(x) * ((x - DRIVER) / 0.14) ** 2 - (x > 0.45 ? 0.014 : 0) * ease((x - 0.45) / 0.05);
function upper(out) {
  const across = x => {
    const a = glassFoot(Math.abs(x)) + 0.012, b = padEdge(x), t = padTop(x), d = Math.min(0.13, (a - b) * 0.5);
    return curve([[a, 0.736], [a - 0.03, 0.75], [a - d, 0.752 + (t - 0.752) * 0.72], [b + (a - d - b) * 0.45, t], [b + 0.026, t], [b + 0.007, t - 0.003], [b, t - 0.012], [b + 0.003, t - 0.021], [b + 0.022, t - 0.025], [b + 0.06, t - 0.026]], 34, { tension: 0.4 }).map(([z, y]) => [x, y, z]);
  };
  out.push(facing(sheet('dash', SUEDE, steps(0.606, -0.606, 150).map(across)), [0, 1, -0.4]));
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * 0.24 + (i - 0.5) * 0.02, z = glassFoot(Math.abs(x)) - 0.062; if (!i) out.push(soft('dash slots', BLACK, stand([x, 0.7655, z], [0, 1, -0.35], [0, 0, 1]), [250, 12, 3], 1.2)); }
  // The dark room under the hood, its lip, and the frame of the screen.
  const G = GAUGES, open = curve([[0.168, 0.688], [0.166, 0.75], [0.136, 0.792], [0.08, 0.802], [-0.08, 0.802], [-0.136, 0.792], [-0.166, 0.75], [-0.168, 0.688]], 44, { tension: 0.3 }), back = curve([[0.126, 0.695], [0.126, 0.75], [0.124, 0.793], [0.08, 0.796], [-0.08, 0.796], [-0.124, 0.793], [-0.126, 0.75], [-0.126, 0.695]], 44, { tension: 0.3 });
  const near = ([a, y]) => [G.x + a, y, padEdge(G.x + a * 0.8) + 0.012 + (0.8 - y) * 0.25], far = ([a, y]) => [G.x + a, y, G.z + 0.002 + (y - G.y) * Math.tan(G.lean)];
  out.push(facing(sheet('hood inside', [PLAIN, g(0.05)], [0, 0.2, 0.6, 1].map(t => open.map((p, i) => mix(near(p), far(back[i]), t)))), [0, -1, -0.6]));
  const F = stand([G.x, G.y, G.z], [0, Math.sin(G.lean), -Math.cos(G.lean)]);
  out.push(plate('screen frame', BLACK, move(F, 0, 0, 1), outline(256, 106, 9, 5), 8 * MM, { holes: [outline(238, 90.5, 4, 3)], bevel: 2.2 * MM, steps: 3 }));
  // Its sides, grey where they meet the shelf and the carbon.
  for (const s of [-1, 1]) out.push(facing(sheet('hood side', s > 0 ? GREY : BAND, [0.635, 0.66, 0.7, 0.76].map((z, i) => [0.67, 0.71, 0.745, 0.775].map((y, k) => [G.x + s * (0.17 + (k === 3 ? -0.006 : 0) + i * 0.003), y, z + k * 0.004]))), [s, 0, 0]));
}

/** Left of the wheel and under the driver's screen: two trays of carbon and the grey panel with the light switch and the vent. */
function driverSide(out) {
  const tray = curve([[0.696, 0.694], [0.66, 0.692], [0.625, 0.6865], [0.606, 0.679], [0.6, 0.668], [0.603, 0.654], [0.62, 0.645]], 20, { tension: 0.4 });
  out.push(facing(sheet('tray', CARBON, steps(DRIVER + 0.172, DRIVER - 0.172, 40).map(x => { const k = ease((0.088 - Math.abs(x - DRIVER)) / 0.03); return tray.map(([z, y], i) => [x, y + k * 0.012 * ease(i / 8), z + k * 0.018 * ease((i - 5) / 8)]); })), [0, 1, -0.5]));
  out.push(pipe('tray line', STEEL, steps(DRIVER + 0.168, DRIVER - 0.168, 28).map(x => { const k = ease((0.088 - Math.abs(x - DRIVER)) / 0.03); return [x, 0.6835 + k * 0.012, 0.6105 + k * 0.013]; }), 0.0011, { seg: 5, smooth: 1 }));
  // The shelf: carbon, falling towards the door, with a hard lip.
  const shelf = curve([[0.8, 0.7], [0.72, 0.709], [0.64, 0.706], [0.59, 0.699], [0.566, 0.691], [0.557, 0.681], [0.558, 0.667]], 22, { tension: 0.35 });
  out.push(facing(sheet('tray', CARBON, steps(0.604, 0.428, 16).map(x => shelf.map(([z, y]) => [x, y - 0.014 * ease((x - 0.43) / 0.17), z + 0.03 * ease((x - 0.5) / 0.1)]))), [0, 1, -0.3]));
  const wall = [[0.428, 0.66, 0.562], [0.434, 0.7, 0.575], [0.442, 0.752, 0.66], [0.446, 0.772, 0.76]]; // the slanted edge between shelf and hood
  out.push(facing(sheet('hood side', CARBON, [wall, wall.map(([x, y, z], i) => [x - 0.012 + 0.002 * i, y + 0.004, z + 0.002]), wall.map(([x, , z]) => [x - 0.002, 0.655, z + 0.01])]), [0, 0.2, -1]));
  const P = curve([[0.56, 0.669], [0.5575, 0.655], [0.56, 0.63], [0.568, 0.606], [0.584, 0.592], [0.61, 0.586]], 12), low = x => 0.018 * ease((0.37 - x) / 0.05);
  const V = stand([0.541, 0.631, 0.5655], [-0.3, 0.06, -1]);
  out.push(holed(facing(sheet('grey panel', GREY, steps(0.604, 0.325, 24).map(x => P.map(([z, y], i) => [x, y + low(x) * i / 12, z + 0.03 * ease((x - 0.5) / 0.1)]))), [0, 0, -1]), V, 94, 48));
  const S = stand([0.406, 0.6355, 0.5575], [0, 0.08, -1]), plateOf = (w, h, c) => [[-w, -h + c], [-w + c * 0.6, -h], [w - c * 0.6, -h], [w, -h + c], [w, h - c], [w - c * 0.6, h], [-w + c * 0.6, h], [-w, h - c]].map(p => mm(...p));
  out.push(plate('light switch', BLACK, move(S, 0, 0, 0), plateOf(46, 24, 12), 5 * MM, { bevel: 1.4 * MM, steps: 2 }), printed(plate('light switch', print('lights'), move(S, 0, 0, 2.6), plateOf(43, 21.5, 11), 1 * MM), S, 88, 44));
  out.push(round('light switch', CHROME, move(S, 0, 0, 3), [[22.4, 0], [22, 3.4], [20.6, 5], [19.2, 4.4]].map(p => mm(...p)), 44), printed(round('light switch', print('lightknob'), move(S, 0, 0, 4), [[19.4, 0], [18.8, 7], [17.4, 8.6], [0, 8.9]].map(p => mm(...p)), 40), S, 39, 39));
  out.push(...louvres(V, 92, 48, 1));
}
/** A sheet with a hole where a vent stands. */
const holed = (p, at, w, h) => { const back = at.clone().invert(); return cut(p, q => { const [x, y, z] = apply(back, q); return Math.abs(z) > 0.03 ? 1 : Math.max(Math.abs(x) - w * MM / 2, Math.abs(y) - h * MM / 2); })[1]; };
/** The vent at each end of the dash: a mouth with slanted corners and four upright blades. */
function louvres(at, w, h, s) {
  const shape = (a, b) => curve([[-a, b * 0.72], [-a * 0.9, b], [a * 0.9, b], [a, b * 0.72], [a * 0.94, -b * 0.7], [a * 0.8, -b], [-a * 0.8, -b], [-a * 0.94, -b * 0.7]].map(([x, y]) => mm(x * s, y)), 40, { closed: true, tension: 0.25 }), ring = k => [...shape(w / 2 * k, h / 2 * k), shape(w / 2 * k, h / 2 * k)[0]];
  const out = [facing(sheet('vent', SATIN, [[1.13, -3], [1.11, 1.4], [1.05, 3], [0.98, 1.6], [0.94, -3], [0.92, -18]].map(([k, z]) => ring(k).map(([x, y]) => apply(at, [x, y, z * MM])))), [0, 0, -1]), block('vent', DARK, move(at, 0, 0, -15), [w, h, 1])];
  for (let i = 0; i < 4; i++) out.push(soft('vent slats', BLACK, move(at, (i - 1.5) * w / 4.6, 0, -4, 0, 0, 0.35 * s), [3.2, h * 0.92, 15], 1.2, 1));
  return out;
}

// ---- To the passenger's side: a band of bare metal, the second pad, and under its edge the face with the touch screen that narrows into a strip. X is to the right here.
const faceTop = table([[0.112, 0.757], [0.178, 0.7255], [0.57, 0.72]]), faceLow = table([[-0.1, 0.645], [0.088, 0.651], [0.17, 0.694], [0.57, 0.7005]]), faceZ = (X, y) => 0.535 + (y - 0.7) * 0.28 + 0.05 * clamp((X - 0.1) / 0.46) ** 1.5, END = 0.452, LEFT = -0.094;
function passengerSide(out) {
  const line = curve([[0.6, 0, 0.0], [0.3, 0, 0], [0.02, 0, 0], [-0.04, -0.001, 0], [-0.075, -0.012, 0], [-0.095, -0.04, 0], [-0.1, -0.095, 0]], 64, { tension: 0.3 }), rows = curve([[0.8, 0.754], [0.765, 0.753], [0.735, 0.746], [0.7, 0.728], [0.66, 0.708]], 14);
  out.push(facing(sheet('band', BAND, line.map(([X, d]) => rows.map(([z, y]) => [-X, y + d, z]))), [0, 1, -0.5]));
  const top = X => { const y = faceTop(X), z = faceZ(X, y), p = y + 0.0165; return [[0.735, 0.706], [0.712, p - 0.012], [0.685, p - 0.002], [0.63, p + 0.001], [z + 0.03, p], [z + 0.008, p - 0.0035], [z - 0.0035, p - 0.011], [z - 0.0015, y + 0.0005], [z + 0.01, y - 0.0005]]; }, pad = X => curve(top(X), 26, { tension: 0.35 }).map(([z, y]) => [-X, y, z]);
  const low = X => { const y = faceLow(X), z = faceZ(X, y), e = ease((X - 0.44) / 0.04); return curve([[z + 0.012, y - 0.008], [z - 0.001, y - 0.0095], [z - 0.0075, y - 0.017], [z - 0.005, y - 0.032], [z + 0.012, y - 0.052 - 0.02 * e], [0.61, 0.578], [0.68, 0.53], [0.79, 0.47]], 26, { tension: 0.35 }).map(([a, b]) => [-X, b, a]); };
  const X = steps(LEFT, 0.575, 84), ends = (f, x) => { const p = f(x), m = [-x, 0.7, 0.69]; return [p, p.map(() => m)]; };
  out.push(facing(sheet('dash', SUEDE, X.map(pad)), [0, 1, -0.3]), facing(sheet('dash', SUEDE, ends(pad, LEFT)), [1, 0, 0]), facing(sheet('dash', SUEDE, X.map(low)), [0, -0.3, -1]), facing(sheet('dash', SUEDE, ends(x => low(x).slice(0, 17), LEFT)), [1, 0, 0]));
  out.push(facing(sheet('dash face', SATIN, steps(LEFT, 0.47, 70).map(x => [0, 0.5, 1].map(t => { const y = mix([faceLow(x) - 0.006], [faceTop(x) + 0.002], t)[0]; return [-x, y, faceZ(x, y) + 0.0035]; }))), [0, 0, -1]), facing(sheet('dash face', SATIN, [[0.64, 0.7, 0.76].map(y => [-LEFT, y, faceZ(0, y) - 0.001]), [0.64, 0.7, 0.76].map(y => [-LEFT, y, 0.66])]), [1, 0, 0]));
  // The seam around the lid in the pad, and the one along the upper pad.
  const on = (x, z) => { const p = pad(x).slice(2, 20); let y = p[0][1]; for (let i = 1; i < p.length; i++) if ((p[i][2] - z) * (p[i - 1][2] - z) <= 0) { const t = (z - p[i - 1][2]) / (p[i][2] - p[i - 1][2] || 1); y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t; } return [-x, y + 0.0003, z]; };
  out.push(pipe('dash lines', SEAM, curve([[0.075, 0.7], [0.08, 0.675], [0.13, 0.655], [0.19, 0.6], [0.24, 0.585], [0.4, 0.592], [0.47, 0.606]], 60).map(([a, b]) => on(a, b)), 0.0012, { seg: 5, smooth: 1 }));
  // The strip of aluminium, which ends in a wide piece.
  const edge = x => { const y = faceLow(x), e = ease((x - 0.398) / 0.012), h = y + 0.002 + (faceTop(x) - y - 0.003) * e, z = q => faceZ(x, q); return [[h, z(h) + 0.004], [h, z(h) - 0.0025], [h - 0.0015, z(h) - 0.0045], [y - 0.006, z(y) - 0.0058], [y - 0.0095, z(y) - 0.003], [y - 0.01, z(y) + 0.006]].map(([b, a]) => [-x, b, a]); };
  out.push(facing(sheet('strip', STEEL, [...steps(LEFT, 0.396, 60), ...steps(0.399, END, 12)].map(edge), { crease: { cols: [1, 3] } }), [0, 0.2, -1]), facing(sheet('strip', STEEL, [edge(END), edge(END).map(([a, b, z]) => [a, b, z + 0.02])]), [-1, 0, 0]));
  const B = stand([-0.352, 0.7105, faceZ(0.352, 0.71) - 0.002], [0.05, 0.2, -1]); out.push(plate('badge', BLACK, B, outline(84, 15.5, 3, 3), 4 * MM, { bevel: 1 * MM }), printed(plate('badge', print('badge'), move(B, 0, 0, 2.2), outline(80, 12.6, 2, 3), 1 * MM), B, 80, 12.6));
  // The housing at its right end with its vent.
  const E = stand([-0.512, 0.6765, faceZ(0.512, 0.677) - 0.006], [0.2, 0.1, -1]), V = move(E, 1, 1, 4); out.push(holed(plate('dash end', SUEDE, move(E, 0, 0, 0), curve([[-57, 50], [-61, 40], [-61, -46], [-55, -54], [40, -56], [52, -48], [63, 34], [58, 50]].map(p => mm(...p)), 60, { closed: true, tension: 0.15 }), 9 * MM, { bevel: 3 * MM, steps: 3 }), V, 94, 50), ...louvres(V, 92, 50, -1));

  // Touch screen with its wide bezel, and the six-sided panel of the climate with its knobs.
  const T = stand([-0.0005, 0.7015, faceZ(0, 0.7015) - 0.001], [0, 0.28, -1]), { w, h } = SCREEN;
  out.push(plate('screen frame', SATIN, move(T, 2, 0.5, -1), [[-90, -53], [88, -48], [88, 54], [-90, 54]].map(p => mm(...p)), 5 * MM, { bevel: 1.2 * MM, steps: 2 }), soft('screen', GLOSS, move(T, 0, 1, 1.6), [166, 97, 3], 1.2), printed(plate('screen', print('screen'), move(T, 0, 1, 3.2), outline(w, h, 2, 2), 0.6 * MM), move(T, 0, 1), w, h));
  const C = move(stand([-HVAC.mid[0], HVAC.mid[1], faceZ(...HVAC.mid) - 0.001], [0, 0.28, -1]), 0, 0, 0), at = (a, b, z) => move(C, a, b, z), line6 = [[-34, -49], [-10, -43], [38, -14], [42, -3], [36, 9], [-4, 47], [-12, 51], [-34, 51]].map(p => mm(...p));
  out.push(plate('climate', BLACK, at(0, 0, 0), line6, 4 * MM, { bevel: 1 * MM }), printed(plate('climate', print('climate'), at(0, 0, 2.1), line6.map(([a, b]) => [a * 0.97, b * 0.97]), 0.8 * MM), C, HVAC.w, HVAC.h));
  for (const [a, b, r] of HVAC.knobs) {
    out.push(round('climate knob', BLACK, at(a, b, 2), [[r + 1.6, 0], [r + 1.2, 1.6], [r, 2], [r * 0.96, 11], [r * 0.9, 12.4]].map(p => mm(...p)), 30), printed(round('climate knob', print('knob'), at(a, b, 13.2), [[r * 0.91, 0], [r * 0.8, 1], [0, 1.1]].map(p => mm(...p)), 30), at(a, b, 0), r * 1.82, r * 1.82));
    for (let i = 0; i < 24; i++) { const q = i / 24 * 2 * Math.PI; out.push(block('climate knob', SATIN, move(at(a + Math.cos(q) * r * 0.985, b + Math.sin(q) * r * 0.985, 7.6), 0, 0, 0, q), [0.9, 0.9, 8])); }
  }
  for (const [a, b, r] of HVAC.buttons) out.push(printed(round('climate button', print('climate'), at(a, b, 2.4), [[r, 0], [r * 0.94, 1.5], [0, 1.8]].map(p => mm(...p)), 22), C, HVAC.w, HVAC.h));
  // Sockets under the middle.
  const U = stand([0.0, 0.594, 0.585], [0, -0.35, -1]); out.push(soft('sockets', SATIN, U, [78, 36, 8], 3), printed(plate('sockets', print('usb'), move(U, 0, 0, 4.2), outline(66, 26, 2), 0.8 * MM), U, 66, 26));
}

/** Under the dash on the driver's side: the cover over the knees. */
function knees(out) {
  const line = curve([[0.6, 0.592], [0.606, 0.575], [0.65, 0.54], [0.72, 0.5], [0.8, 0.47]], 14);
  out.push(facing(sheet('dash', LOOK.HIDE, steps(0.604, 0.09, 30).map(x => line.map(([z, y]) => [x, y - 0.006, z]))), [0, -0.5, -1]));
  for (const s of [1, -1]) out.push(facing(sheet('dash', [PLAIN, g(0.03)], [[[s * 0.606, 0.668, 0.6], [s * 0.606, 0.5, 0.6]], [[s * 0.612, 0.7, 0.9], [s * 0.612, 0.5, 0.9]]]), [-s, 0, 0]));
}

/** The grey shroud of the steering column: flat sides, wider towards the dash, with a lower part that juts down. */
function column(out) {
  const { at, tilt } = WHEEL, F = stand(at, [0, Math.sin(tilt), -Math.cos(tilt)]), ring = (z, a, top, low, k = 0.72) => curve([[-a, top * 0.5], [-a * k, top], [a * k, top], [a, top * 0.5], [a, low * 0.4], [a * 0.7, low], [-a * 0.7, low], [-a, low * 0.4]], 48, { closed: true, tension: 0.12 }).map(([x, y]) => apply(F, mm(x, y, z)));
  out.push(loft('column', GREY, [ring(-54, 47, 34, -46), ring(-60, 51, 38, -51), ring(-130, 55, 42, -58), ring(-215, 60, 44, -66), ring(-300, 64, 44, -74)]));
  out.push(loft('column', SATIN, [ring(-120, 34, -20, -72), ring(-135, 40, -20, -84), ring(-200, 44, -20, -98), ring(-290, 46, -20, -104)]), pipe('column lines', SEAM, [-58, -215, -300].map((z, i) => apply(F, mm([51.6, 60.6, 64.6][i], -6, z))), 0.0008, { seg: 5, smooth: 1 }), pipe('column lines', SEAM, [-58, -215, -300].map((z, i) => apply(F, mm([-51.6, -60.6, -64.6][i], -6, z))), 0.0008, { seg: 5, smooth: 1 }));
  out.push(round('column', BLACK, move(F, 0, -4, -56), [[40, 0], [38, 6], [0, 8]].map(p => mm(...p)), 30), soft('column', BLACK, move(F, 0, -84, -165, 0, 0.5), [46, 30, 10], 3), soft('column', SATIN, move(F, 0, -88, -158, 0, 0.5), [34, 16, 9], 3));
}

// ---- The console between the seats: a slim grey bridge that falls to the rear and ends in a point. [z, y, half width of its top].
const SPINE = [[0.72, 0.452, 0.05], [0.64, 0.455, 0.05], [0.59, 0.458, 0.05], [0.5, 0.466, 0.0495], [0.35, 0.465, 0.049], [0.2, 0.462, 0.047], [0.172, 0.458, 0.046], [0.09, 0.424, 0.037], [-0.03, 0.378, 0.016], [-0.045, 0.371, 0.004]];
function console_(out) {
  const path = curve(SPINE, 62, { tension: 0.25 }), n = i => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, R = 0.006;
  const nose = (x, z) => 0.03 * Math.exp(-(((z - 0.535) / 0.034) ** 2) * (z > 0.535 ? 0.55 : 1)) * ease((0.046 - Math.abs(x)) / 0.02); // what carries the start button
  out.push(facing(sheet('console', GREY, path.map(([z, y, w], i) => { const [a, b] = n(i), r = Math.min(R, w * 0.5); return [[w, -0.016], [w, -r], [w - r * 0.3, -r * 0.3], [w - r, 0], [w * 0.66, 0], [w * 0.4, 0], [w * 0.15, 0], [-w * 0.15, 0], [-w * 0.4, 0], [-w * 0.66, 0], [-w + r, 0], [-w + r * 0.3, -r * 0.3], [-w, -r], [-w, -0.016]].map(([x, d]) => [x, y + b * d + nose(x, z), z + a * d]); })), [0, 1, 0]));
  out.push(facing(sheet('console tray', CARBON, steps(0.715, 0.585, 12).map(z => { const k = path.findIndex(p => p[0] <= z), y = path[Math.max(0, k)][1]; return steps(-0.041, 0.041, 8).map(x => [x, y + 0.0006 - 0.012 * ease((0.041 - Math.abs(x)) / 0.02) * ease((z - 0.585) / 0.03) + 0.0115 * 0, z]); })), [0, 1, 0]));
  // Its sides in carbon, slightly wider, down to the floor; behind it the pocket with the buckles.
  const side = z => 0.0515 + 0.006 * ease((0.2 - z) / 0.2), zs = [0.74, ...steps(0.7, -0.5, 30)], yTop = z => { let y = 0.452; for (let i = 1; i < path.length; i++) if (path[i][0] <= z && path[i - 1][0] >= z) { const t = (path[i - 1][0] - z) / (path[i - 1][0] - path[i][0] || 1); y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t; } return z < -0.045 ? 0.371 - 0.05 * ease((-0.045 - z) / 0.06) : y; };
  for (const s of [1, -1]) out.push(facing(sheet('console side', CARBON, zs.map(z => { const t = yTop(z) - 0.0125, w = side(z); return [[w - 0.006, t + 0.003], [w, t], [w + 0.001, t - 0.03], [w + 0.002, 0.28], [w + 0.006, 0.19], [w + 0.03, 0.15]].map(([x, y]) => [s * x, y, z]); })), [s, 0, 0]));
  out.push(facing(sheet('console side', CARBON, steps(0.02, -0.5, 16).map(z => [-0.056, -0.03, 0, 0.03, 0.056].map(x => [x, yTop(z) - 0.0095, z]))), [0, 1, 0]), facing(sheet('console side', CARBON, [[0.06, 0.16], [0.03, 0.16], [-0.03, 0.16], [-0.06, 0.16]].map(([x]) => [0.45, 0.3, 0.15].map(y => [x, y, 0.745]))), [0, 0, 1]));
  for (const s of [1, -1]) { const q = stand([s * 0.028, 0.345, -0.155], [0, 0.9, 0.42], [0, 0, 1]); out.push(soft('buckle', BLACK, q, [30, 74, 52], 5, 3), printed(soft('buckle', print('buckle'), move(q, 0, 20, 26.4), [22, 18, 2.4], 1.4), move(q, 0, 20), 24, 20), block('buckle', DARK, move(q, 0, 4, 26.2), [18, 3, 1])); }
  // A pocket on the passenger's side, a round cover at the front of both, and the strap that moves the pedals.
  const Q = stand([-0.0545, 0.315, 0.46], [-1, 0, 0]); out.push(plate('pocket', SATIN, move(Q, 0, 0, 1), outline(150, 42, 5, 4), 6 * MM, { holes: [outline(136, 29, 3, 3)], bevel: 1.5 * MM, steps: 2 }), block('pocket', DARK, move(Q, 0, 0, -1), [140, 32, 1]), pipe('pocket', SATIN, [[-64, -3, 1], [64, -3, 1]].map(p => apply(Q, mm(...p))), 0.0012, { seg: 5, smooth: 1 }));
  out.push(round('console cover', BLACK, stand([-0.0535, 0.39, 0.655], [-1, 0, 0]), [[21, -1], [21, 2.4], [19.6, 3.4], [18.6, 2.6], [17.6, 3.6], [0, 4.4]].map(p => mm(...p)), 34));
  const L = stand([0.0555, 0.37, 0.36], [1, 0, 0]); out.push(plate('pocket', SATIN, move(L, 0, 0, 0), outline(62, 22, 5, 4), 4 * MM, { bevel: 1 * MM }), printed(soft('strap', print('strap'), move(L, 2, -1, 4), [44, 15, 2.4], 1), move(L, 2, -1), 44, 15));

  const top = z => { let k = path.findIndex(p => p[0] <= z); k = Math.max(1, k); const t = (path[k - 1][0] - z) / (path[k - 1][0] - path[k][0]), p = mix(path[k - 1], path[k], t), [a, b] = n(k); return stand([0, p[1], p[0]], [0, b, a], [0, 0, 1]); };
  // Start: a red six-sided button in a raised ring.
  const A = move(stand([0, 0.487, 0.509], [0, 0.74, -0.67], [0, 1, 0]), 0, 0, 3), six = (r, h = r, c = 0.34) => curve([[-r * 0.52, h], [r * 0.52, h], [r, h * 0.3], [r, -h * 0.3], [r * 0.52, -h], [-r * 0.52, -h], [-r, -h * 0.3], [-r, h * 0.3]].map(p => mm(...p)), 48, { closed: true, tension: c });
  out.push(plate('start', GREY, move(A, 0, 0, -4), six(21, 21, 0.3), 12 * MM, { holes: [six(14.6, 14.6, 0.2)], bevel: 2.4 * MM, steps: 3 }), plate('start', GLOSS, move(A, 0, 0, -2), six(15, 15, 0.2), 6 * MM, { bevel: 1 * MM }), printed(plate('start', print('start'), move(A, 0, 0, 1.6), six(12.4, 12.4, 0.2), 5 * MM, { bevel: 1.2 * MM, steps: 2 }), A, 26, 26));
  // The gear knob: milled edge, flat glossy top.
  const K = move(top(0.428), 0, 0, 0), R0 = 31;
  out.push(round('gear knob', SATIN, K, [[R0 + 5, 0], [R0 + 4, 1.4], [R0 + 2, 1]].map(p => mm(...p)), 48), round('gear knob', GLOSS, K, [[R0, 0], [R0, 5], [R0 - 1.2, 6]].map(p => mm(...p)), 48), round('gear knob', BLACK, K, [[R0 - 2.4, 6], [R0 - 3.4, 15], [R0 - 5, 17]].map(p => mm(...p)), 48), printed(round('gear knob', print('gears'), move(K, 0, 0, 16.6), [[R0 - 4.9, 0], [R0 - 6, 1], [0, 1.2]].map(p => mm(...p)), 48), K, 2 * (R0 - 4.9), 2 * (R0 - 4.9)));
  for (let i = 0; i < 60; i++) { const q = i / 60 * 2 * Math.PI; out.push(block('gear knob', GLOSS, move(move(K, Math.cos(q) * (R0 - 2.4), Math.sin(q) * (R0 - 2.4), 10.4, q), 0, 0, 0, 0, 0, -0.1), [1.6, 1.5, 9])); }
  // Four switches in hollows of their own, and the parking brake with its bright edge.
  const keyhole = k => curve([[-21, 7.5], [-4, 7.5], [2, 10.4], [18, 10.4], [21, 7], [21, -7], [18, -10.4], [2, -10.4], [-4, -7.5], [-21, -7.5], [-24, -4], [-24, 4]].map(([a, b]) => mm(a + Math.sign(a) * k, b + Math.sign(b) * k)), 56, { closed: true, tension: 0.2 });
  ['hazard', 'wing', 'lift', 'damp'].forEach((name, i) => { const W = move(top(0.366 - i * 0.0285), 0, 0, 0); out.push(plate('switch', GREY, move(W, 0, 0, 0.6), keyhole(1.6), 3 * MM, { holes: [keyhole(-0.4)], bevel: 0.9 * MM, steps: 2 }), plate('switch', DARK, move(W, 0, 0, 0), keyhole(0), 1.2 * MM), printed(soft('switch', print(name), move(W, 9, 0, 2, 0, 0, -0.1), [21, 15, 4], 1.8), move(W, 9, 0), 22, 16), round('switch', BLACK, move(W, -13, 0, 0.6), [[6, 0], [5.6, 2], [4.4, 1.2], [0, 0.8]].map(p => mm(...p)), 20)); });
  const E = move(top(0.226), 0, 0, 0); out.push(plate('parking brake', GREY, move(E, 0, 0, 0.6), outline(72, 33, 5, 4), 3 * MM, { holes: [outline(66, 28, 3.4, 3)], bevel: 0.9 * MM, steps: 2 }), block('parking brake', DARK, move(E, 0, 0, 0.3), [66, 28, 1]), printed(soft('parking brake', print('park'), move(E, 14, 0, 2.2, 0, 0, 0.14), [36, 26, 5], 2), move(E, 14, 0), 36, 26), soft('parking brake', CHROME, move(E, -4.8, 0, 5), [1.8, 25, 2], 0.7));
}

/** Gas and brake: steel plates with rubber studs; the carbon wall before the feet and the rest for the left foot. */
function pedals(out) {
  const tread = (x, y, z, w, h, lean, cols, rows) => {
    const f = stand([x, y, z], [0, lean, -1]); out.push(soft('pedal', SATIN, f, [w, h, 5], 2.4, 2), pipe('pedal', BLACK, [apply(f, [0, 0, -0.004]), [x, y + 0.09, z + 0.045], [x, y + 0.22, z + 0.05]], 0.007, { seg: 8 }));
    for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) out.push(soft('pedal', BLACK, move(f, (i - (cols - 1) / 2) * w / cols, (k - (rows - 1) / 2) * h / rows, 3.4), [w / cols * 0.66, h / rows * 0.5, 3.4], 1.2, 1));
  };
  tread(0.285, 0.315, 0.79, 70, 74, 0.35, 3, 4); tread(0.168, 0.29, 0.8, 50, 120, 0.4, 2, 6);
  // The shelf before the pedals: carbon with ribs at its edge, and a wide rough strip for the left foot.
  const H = stand([0.25, 0.166, 0.69], [0, 1, -0.12], [0, 0, 1]); out.push(soft('heel shelf', CARBON, H, [300, 130, 12], 4)); for (let i = 0; i < 6; i++) out.push(soft('heel shelf', SATIN, move(H, 0, -52 + i * 10, 6), [280, 4.4, 2.4], 1, 1));
  out.push(soft('foot rest', [CLOTH.rug, g(0.17)], stand([0.437, 0.225, 0.77], [0, 0.62, -1]), [92, 250, 9], 3));
  // The passenger's foot plate: two columns of three slots.
  const F = stand([-0.29, 0.262, 0.74], [0, 0.62, -1]), slots = [-1, 1].flatMap(a => [-1, 0, 1].map(b => outline(128, 9, 4.4, 3, [a * 78, b * 34]))); out.push(plate('foot plate', SATIN, F, outline(330, 150, 5, 3), 4 * MM, { holes: slots, bevel: 1 * MM }), block('foot plate', DARK, move(F, 0, 0, -6), [310, 130, 1]));
  for (const s of [-1, 1]) for (const a of [-1, 1]) { const q = move(F, s * 150, a * 62, 2); out.push(round('foot plate', BLACK, q, [[5, 0], [4.4, 1.8], [0, 2]].map(p => mm(...p)), 14)); }
}

/** file: the car's own pieces in these metres, for the edges of its windows. Returns { body, steer }: pieces as from kit.mjs. */
export function cabin(file) {
  const out = [];
  upper(out); driverSide(out); passengerSide(out); knees(out); column(out); console_(out); pedals(out);
  return { body: [...out, ...trim(file, LOOK, print)].flat(3), steer: wheel(stand(WHEEL.at, [0, Math.sin(WHEEL.tilt), -Math.cos(WHEEL.tilt)]), LOOK, print).flat(3) };
}
export { cut, joined, mirrored, oval, vent, VENT };
