// Seats, doors, roof lining, pillars, floor and belts of the Ford GT, built by us after photos (docs/ford-gt-cabin.md). Metres, x to the left, y up, z forward.
import { mirrored, pipe, plate, round, sheet, stand } from '../gt40/kit.mjs';
import { TILES } from '../../app/src/core/cloth-kinds.js';
import { MM, apply, block, clamp, curve, ease, facing, loft, mix, move, outline, oval, pillow, printed, soft, table } from '../silvia/shapes.mjs';

const mm = (...l) => l.map(v => v * MM), both = list => list.flat(3).flatMap(p => [p, mirrored(p)]), steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);
const FLOOR = 0.14;

export function trim(file, L, print) {
  return [both(overhead(L)), roof(L), bulkhead(L), both(door(L, print)), both(sides(L)), floor(L), seat(L, 0.265), seat(L, -0.265), both(belt(L, print)), mirror(L)];
}

// ---- Roof and pillars follow the edges of the car's glass (its points in the model, metres, left side; the right one is the same).
/** Windscreen: its upper edge from the middle to the corner, then down along the pillar. Side window: from the corner at its top forward and down. */
const TOP = [[0, 1.017, 0.458], [0.064, 1.017, 0.455], [0.134, 1.016, 0.446], [0.196, 1.015, 0.432], [0.258, 1.014, 0.411], [0.316, 1.012, 0.385], [0.372, 1.011, 0.353], [0.421, 1.009, 0.317], [0.474, 1.004, 0.272]];
const POST = [[0.478, 1.0035, 0.269], [0.486, 1, 0.271], [0.502, 0.981, 0.325], [0.533, 0.941, 0.432], [0.572, 0.882, 0.585], [0.602, 0.826, 0.724], [0.615, 0.789, 0.818], [0.616, 0.76, 0.875]], WINDOW = [[0.5, 1.006, 0.062], [0.51, 0.993, 0.094], [0.525, 0.974, 0.145], [0.545, 0.951, 0.207], [0.569, 0.92, 0.285], [0.593, 0.888, 0.363], [0.625, 0.842, 0.474], [0.638, 0.82, 0.512], [0.676, 0.757, 0.53]];
const REAR = [[0.498, 0.956, -0.422], [0.515, 0.922, -0.412], [0.535, 0.888, -0.4], [0.554, 0.852, -0.387], [0.58, 0.803, -0.371]];
const ceiling = table([[-0.6, 1.02], [-0.45, 1.036], [-0.3, 1.05], [-0.15, 1.058], [0, 1.061], [0.15, 1.056], [0.27, 1.043], [0.36, 1.03], [0.47, 1.014]]);
const railAt = z => (z > 0.062 ? 1.006 - (z - 0.062) * 0.02 : z > -0.155 ? 1.006 - (0.062 - z) * 0.06 : z > -0.33 ? 0.993 - (-0.155 - z) * 0.086 : 0.978 - (-0.33 - z) * 0.2), frontAt = table(TOP.map(([x, , z]) => [x, z]));
function roof({ SUEDE, BLACK, SATIN }) {
  const row = x => { const a = Math.abs(x), z0 = frontAt(Math.min(a, 0.474)) - (a > 0.474 ? 0.0 : 0), zs = steps(0, 1, 30).map(t => z0 + (-0.585 - z0) * t ** 1.15);
    return zs.map((z, i) => { const c = ceiling(z), e = railAt(z) - 0.004, y = e + (c - e) * (1 - (a / 0.5) ** 3.2), lip = i === 0 ? 0.004 : i === 1 ? -0.012 : -0.004; return [x, Math.min(y, i < 2 ? 1.014 - a * 0.012 : 9) + lip, z]; }); };
  const out = [facing(sheet('roof', SUEDE, steps(0.5, -0.5, 48).map(row)), [0, -1, 0])];
  // Two flat sun visors and the lamp between them.
  for (const s of [1, -1]) { const V = stand([s * 0.27, 1.012, 0.275], [0, -1, -0.16], [0, 0, 1]); out.push(soft('visor', SUEDE, V, [330, 118, 9], 4, 3)); }
  const P = stand([0, 1.026, 0.3], [0, -1, -0.12], [0, 0, 1]); out.push(soft('roof lamp', SATIN, P, [96, 150, 12], 5, 3), soft('roof lamp', [0, [0.5, 0.49, 0.45]], move(P, -22, 30, 6), [30, 34, 3], 2, 2), soft('roof lamp', [0, [0.5, 0.49, 0.45]], move(P, 22, 30, 6), [30, 34, 3], 2, 2), block('roof lamp', BLACK, move(P, 0, -30, 6.2), [60, 20, 1]));
  return out;
}
/** A pillar between two edges of glass: rounded towards the inside. */
function post(node, look, a, b, high, way, n = 30) {
  const A = curve(a, n), B = curve(b, n);
  return facing(sheet(node, look, A.map((p, i) => { const q = B[i], m = way(i / n); return [0, 0.07, 0.2, 0.35, 0.5, 0.65, 0.8, 0.93, 1].map(t => { const h = high * Math.sin(Math.PI * t) ** 0.55, c = mix(p, q, t); return c.map((v, j) => v + m[j] * h); }); })), way(0.5));
}
function overhead({ SUEDE, BLACK }) {
  const out = [post('pillar', SUEDE, POST, WINDOW, 0.024, () => [-0.72, -0.5, -0.48]), pipe('window seal', BLACK, curve(WINDOW, 30).map(([x, y, z]) => [x - 0.006, y - 0.003, z - 0.002]), 0.0065, { seg: 6, smooth: 1 }), pipe('window seal', BLACK, [...curve(TOP, 20), ...curve(POST, 24)].map(([x, y, z]) => [x - 0.003, y - 0.005, z - 0.004]), 0.005, { seg: 6, smooth: 1 })];
  const edge = [[0.5, 1.006, 0.062], [0.5, 0.993, -0.155], [0.497, 0.978, -0.329], [0.498, 0.956, -0.422]];
  out.push(pipe('window seal', BLACK, curve([...edge, ...REAR.slice(1)], 30, { tension: 0.3 }).map(([x, y, z]) => [x - 0.005, y - 0.004, z]), 0.0065, { seg: 6, smooth: 1 }));
  // The broad pillar behind the door, which runs on down to the sill.
  const front = curve([[0.494, 0.99, -0.36], ...REAR.map(([x, y, z]) => [x - 0.004, y, z]), [0.586, 0.76, -0.362], [0.588, 0.66, -0.33], [0.583, 0.55, -0.275], [0.573, 0.45, -0.215], [0.56, 0.375, -0.17]], 34), back = curve([[0.47, 1.012, -0.58], [0.474, 0.95, -0.575], [0.478, 0.88, -0.57], [0.482, 0.8, -0.56], [0.486, 0.68, -0.545], [0.486, 0.55, -0.535], [0.484, 0.42, -0.53], [0.482, 0.34, -0.53]], 34);
  out.push(facing(sheet('pillar', SUEDE, front.map((p, i) => [0, 0.06, 0.16, 0.35, 0.6, 0.82, 1].map(t => { const c = mix(p, back[i], t), h = 0.018 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.5; return [c[0] - h * 0.8, c[1], c[2] + h * 0.6]; }))), [-1, 0, 0.5]));
  return out;
}
/** The wall to the engine: dark suede, with a small window between the headrests. */
function bulkhead({ DARKER, BLACK, GLOSS, SATIN }) {
  const out = [facing(sheet('bulkhead', DARKER, steps(0.49, -0.49, 20).map(x => [[0.14, -0.5], [0.34, -0.535], [0.6, -0.54], [0.84, -0.545], [0.853, -0.552], [0.858, -0.575]].map(([y, z]) => [x, y, z]))), [0, 0, 1])];
  const F = stand([0, 0.917, -0.575], [0, 0, 1]), glass = outline(760, 74, 14, 4); out.push(plate('rear window', BLACK, F, outline(960, 130, 6, 2), 10 * MM, { holes: [glass], bevel: 2 * MM, steps: 2 }), block('rear window', GLOSS, move(F, 0, 0, -4), [770, 84, 1]));
  for (const x of [-250, 0, 250]) out.push(soft('rear window', SATIN, move(F, x, 0, -2.6), [150, 12, 2], 1));
  out.push(facing(sheet('bulkhead', DARKER, steps(0.48, -0.48, 12).map(x => [[0.98, -0.57], [1.0, -0.574], [1.03, -0.578]].map(([y, z]) => [x, y, z]))), [0, 0, 1]));
  return out;
}

// ---- The left door. Its skin stands inside the window's lower edge, all of it placed by z (forward) and y.
const BELT = table([[-0.42, 0.573], [-0.37, 0.582], [-0.3, 0.6], [-0.2, 0.62], [-0.08, 0.638], [0.1, 0.657], [0.32, 0.672], [0.525, 0.677], [0.8, 0.672]]), CAP = table([[-0.42, 0.806], [-0.37, 0.803], [-0.3, 0.789], [-0.2, 0.774], [-0.08, 0.77], [0.1, 0.767], [0.32, 0.765], [0.8, 0.764]]);
const IN = table([[0.33, 0.022], [0.42, 0.03], [0.5, 0.036], [0.6, 0.042], [0.68, 0.047], [0.735, 0.05], [0.755, 0.044], [0.775, 0.02], [0.8, 0.004]]); // how far inside the belt line each height is
const split = curve([[-0.4, 0.604], [-0.2, 0.6], [-0.05, 0.6], [0.05, 0.611], [0.14, 0.645], [0.22, 0.685], [0.32, 0.706], [0.45, 0.712], [0.66, 0.713]], 60), splitAt = z => { for (let i = 1; i < split.length; i++) if (split[i][0] >= z) { const t = (z - split[i - 1][0]) / (split[i][0] - split[i - 1][0]); return split[i - 1][1] + (split[i][1] - split[i - 1][1]) * t; } return split.at(-1)[1]; };
function door({ SUEDE, CARBON, HIDE, SATIN, BLACK, DARK, MESH, SEAM, STEEL, GREY }, print) {
  const out = [], at = (z, y, h = 0) => [BELT(z) - IN(y) * (0.8 + 0.2 * ease((z + 0.4) / 0.3)) - h, y, z], back = y => (y > 0.66 ? -0.36 - (y - 0.66) * 0.12 : -0.33 + (0.66 - y) * 0.55), front = 0.74, zs = y => steps(front, back(y), 44);
  // Above the split soft suede, rolled over the window's edge; below it one large panel of carbon.
  const upper = u => { const z = front + (back(0.72) - front) * u, s = splitAt(z), c = CAP(z); return [[c + 0.004, -0.03], [c + 0.003, -0.006], [c - 0.003, 0.002], [c - 0.016, 0.006], [c - 0.035, 0.007], ...[0.2, 0.45, 0.7, 0.9].map(t => [c - 0.035 + (s - c + 0.035) * t, 0.007 - t * 0.001]), [s + 0.001, 0.0045], [s - 0.0005, -0.001]].map(([y, h]) => at(z, y, h)); };
  out.push(facing(sheet('door', SUEDE, steps(0, 1, 60).map(upper)), [-1, 0.2, 0]));
  out.push(facing(sheet('door', CARBON, steps(0, 1, 50).map(u => { const z0 = front + (back(0.6) - front) * u, s = splitAt(z0); return steps(0, 1, 12).map(t => { const y = s + 0.002 + (0.33 - s) * t, z = front + (back(y) - front) * u; return at(z, y); }); })), [-1, 0, 0]));
  out.push(facing(sheet('window seal', BLACK, steps(0.79, -0.4, 40).map(z => [[0.03, -0.012], [0.02, 0.004], [0.008, 0.0075], [-0.002, 0.0055], [-0.006, -0.002]].map(([a, b]) => [BELT(z) + a, CAP(z) + b, z]))), [-0.3, 1, 0]));
  out.push(pipe('door lines', SEAM, steps(0.7, -0.38, 50).map(z => at(z, splitAt(z) - 0.0005, 0.001)), 0.0016, { seg: 5, smooth: 1 }));
  // The arm rest with its switches, and the handle that rises from it towards the front.
  const rest = (z, k = 1) => { const e = ease((z - back(0.37)) / 0.03) * ease((0.315 - z) / 0.03), w = 0.068 * (0.4 + 0.6 * e) * k; return [[0.392, -0.004], [0.392, w * 0.35], [0.3895, w * 0.86], [0.385, w * 0.97], [0.375, w], [0.355, w * 0.97], [0.335, w * 0.72], [0.325, -0.004]].map(([y, h]) => at(z, y, h)); };
  out.push(facing(sheet('door arm', HIDE, steps(0.315, -0.24, 36).map(z => rest(z))), [-1, 0.3, 0]), facing(sheet('door arm', HIDE, [rest(0.315), rest(0.315).map(() => at(0.32, 0.36, 0.01))]), [0, 0, 1]));
  out.push(pipe('door lines', SEAM, steps(0.28, -0.2, 20).map(z => at(z, 0.3835, 0.068 * 0.985)), 0.0011, { seg: 5, smooth: 1 }));
  const S = stand(at(0.13, 0.3925, 0.034), [0, 1, 0], [0, 0, 1]); out.push(plate('door switches', SATIN, S, outline(44, 150, 9, 4), 5 * MM, { bevel: 1.4 * MM, steps: 2 })); for (const [a, b] of [[0, 46], [0, 18], [0, -34]]) out.push(soft('door switches', BLACK, move(S, a, b, 3.4, 0, 0.12), [26, 20, 5], 2.4, 2), printed(plate('door switches', print('window'), move(S, a, b, 6.1, 0, 0.12), outline(16, 12, 1, 2), 0.5 * MM), move(S, a, b), 16, 12));
  // The handle: a blade that starts at the arm rest and ends free at the front.
  const H = curve([[0.235, 0.345, 0.03, 26, 17], [0.3, 0.36, 0.06, 27, 17], [0.37, 0.4, 0.07, 24, 14], [0.44, 0.452, 0.064, 18, 11], [0.495, 0.5, 0.045, 13, 9], [0.52, 0.522, 0.03, 9, 7]].map(([z, y, h]) => [z, y, h]), 22), size = table([[0, 0], [1, 1]]);
  out.push(loft('door handle', GREY, H.map(([z, y, h], i) => { const t = i / 22, a = 27 - 17 * t ** 1.3, b = 15 - 7 * t, c = at(z, y, h), d = at(H[Math.min(22, i + 1)][0], H[Math.min(22, i + 1)][1], H[Math.min(22, i + 1)][2]), e = at(H[Math.max(0, i - 1)][0], H[Math.max(0, i - 1)][1], H[Math.max(0, i - 1)][2]); return oval(stand(c, d.map((v, j) => v - e[j] + size(0)), [-1, 0, 0]), a, b, 22, 0.62); })));
  const O = stand(at(0.335, 0.376, 0.083), [-1, 0.1, 0]); out.push(plate('door handle', BLACK, move(O, 0, 0, 0, 0.5), outline(36, 24, 5, 4), 4 * MM, { bevel: 1.2 * MM, steps: 2 }), printed(soft('door handle', print('open'), move(O, 0, 0, 2.4, 0.5), [27, 16, 2.6], 1.4), move(O, 0, 0, 0, 0.5), 27, 16));
  // The speaker behind the handle: metal mesh in a slanted field, with the lock switch on it.
  const field = curve([[0.16, 0.408], [0.2, 0.44], [0.285, 0.5], [0.34, 0.53], [0.5, 0.532], [0.6, 0.5], [0.62, 0.43], [0.6, 0.35], [0.45, 0.34], [0.3, 0.37]], 60, { closed: true, tension: 0.2 });
  out.push(pillow('speaker', MESH, field, 0.004, at, { rings: 4, edge: 0.06, way: [-1, 0, 0], middle: [0.42, 0.44] }), pipe('door lines', SATIN, [...field, field[0]].map(([z, y]) => at(z, y, 0.002)), 0.0026, { seg: 6, smooth: 1 }));
  const K = stand(at(0.34, 0.487, 0.005), [-1, 0, 0]); out.push(soft('door switches', BLACK, move(K, 0, 0, 1, 0.62), [44, 18, 8], 4, 3), printed(plate('door switches', print('locks'), move(K, 0, 0, 5.2, 0.62), outline(34, 11, 2, 2), 0.5 * MM), move(K, 0, 0, 0, 0.62), 34, 11));
  out.push(...[[0.668, 0], [0.592, 0.012]].map(([y, dz]) => blower(y, dz, at, { CARBON, BLACK, DARK, STEEL, SATIN })));
  // What closes the door below the arm rest.
  out.push(facing(sheet('door', HIDE, [0.33, 0.3, 0.27].map((y, i) => steps(front, back(0.33), 24).map(z => at(z, y, -i * 0.008)))), [-1, 0, 0]));
  return out.flat(3);
}
/** One of the two vents at the front of a door: a bracket of carbon, open to the rear, that stands out further the nearer it is to the dash. */
function blower(y, dz, at, { CARBON, BLACK, DARK, STEEL }) {
  const out = [], H = 0.0295, line = curve([[0.415, H * 1.02], [0.45, H * 1.05], [0.52, H * 1.04], [0.572, H], [0.589, H * 0.8], [0.586, H * 0.3], [0.566, -H * 0.66], [0.552, -H * 0.98], [0.5, -H * 1.06], [0.44, -H * 1.06], [0.385, -H * 1.02]].map(([z, h]) => [z + dz, y + h]), 64, { tension: 0.25 }), high = z => 0.008 + 0.056 * ease((z - dz - 0.39) / 0.19);
  const way = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const ring = (i, k = 1) => { const [z, v] = line[i], [nz, ny] = way(i), h = high(z); return [[-0.0045, -0.006], [-0.0048, h * 0.7], [-0.004, h - 0.0016], [-0.002, h], [0.0022, h], [0.0042, h - 0.0016], [0.0048, h * 0.7], [0.0045, -0.006]].map(([a, b]) => at(z + nz * a * k, v + ny * a * k, b)); };
  out.push(facing(sheet('door vent', CARBON, line.map((_, i) => ring(i))), [-1, 0, 0]));
  for (const i of [0, line.length - 1]) { const r = ring(i), m = [0, 1, 2].map(j => r.reduce((s, p) => s + p[j], 0) / r.length); out.push(facing(sheet('door vent', CARBON, [r, r.map(() => m)]), [0, 0, -1])); }
  out.push(pipe('door vent line', STEEL, line.map(([z, v], i) => { const [nz, ny] = way(i); return at(z - nz * 0.0012 * 2.6, v - ny * 0.0012 * 2.6, high(z) + 0.0002); }).slice(2, -2), 0.0008, { seg: 5, smooth: 1 }));
  // Inside: dark, three blades that follow the bracket, a tab of aluminium on the middle one.
  const deep = z => high(z) * 0.28, left = 0.43 + dz, right = v => 0.574 + dz + (v - y) * 0.36;
  out.push(facing(sheet('door vent', DARK, steps(-1, 1, 4).map(t => steps(left - 0.03, right(y + t * H), 8).map(z => at(z, y + t * H * 0.95, deep(z) * 0.5)))), [-1, 0, 0]));
  for (const t of [-0.5, 0, 0.5]) { const v = y + t * H; out.push(facing(sheet('door vent slats', [BLACK[0], [0.03, 0.03, 0.031]], steps(left - 0.002, right(v) - 0.006, 9).map(z => [[0.0016, 0], [0.0011, 0.74], [-0.0011, 0.74], [-0.0016, 0]].map(([a, k]) => at(z, v + a, high(z) * (0.12 + k * ease((z - left + 0.012) / 0.05)))))), [-1, 0.5, 0])); }
  out.push(soft('door vent tab', STEEL, stand(at(0.498 + dz, y + 0.0005, high(0.498 + dz) * 0.86), [-1, 0, -0.1]), [32, 6.4, 7], 1.6, 2));
  return out;
}
/** What stays when the door opens: the wide sill, and the carbon between dash and floor. */
function sides({ SUEDE, DIM: CARBON, SATIN, BLACK, SEAM }) {
  const out = [], line = [[0.655, 0.315], [0.652, 0.336], [0.64, 0.347], [0.6, 0.352], [0.55, 0.3515], [0.522, 0.347], [0.508, 0.334], [0.502, 0.3], [0.5, 0.22], [0.498, 0.13]];
  const sill = z => { const rear = ease((-0.16 - z) / 0.16), fore = ease((z - 0.46) / 0.34); return curve(line, 22, { tension: 0.3 }).map(([x, y], i) => [x - 0.02 * rear * (i < 12 ? 1 : 0.5) + 0.12 * fore, y + 0.045 * rear * ease((y - 0.25) / 0.09) + 0.03 * fore * ease((y - 0.25) / 0.09), z]); };
  out.push(facing(sheet('sill', SUEDE, steps(0.82, -0.5, 46).map(sill)), [-0.3, 1, 0]), pipe('sill lines', SEAM, steps(0.66, -0.3, 30).map(z => { const p = sill(z)[13]; return [p[0], p[1] + 0.0004, p[2]]; }), 0.0011, { seg: 5, smooth: 1 }));
  out.push(facing(sheet('side', CARBON, [0.56, 0.62, 0.72, 0.86, 1.0, 1.12].map(z => [0.6, 0.5, 0.42, 0.33, 0.2, 0.12].map((y, k) => [0.604 - 0.011 * k - 0.07 * ease((z - 0.75) / 0.3), y, z]))), [-1, 0, 0]));
  out.push(pipe('window seal', BLACK, curve([[0.606, 0.352, 0.58], [0.6, 0.354, 0.3], [0.6, 0.354, -0.05], [0.592, 0.375, -0.16], [0.594, 0.45, -0.215], [0.598, 0.56, -0.285], [0.6, 0.68, -0.345], [0.59, 0.78, -0.372]], 40, { tension: 0.3 }), 0.0085, { seg: 8, smooth: 1 }));
  return out;
}

function floor({ RUG, DIM: CARBON, SATIN, SEAM }) {
  const out = [], high = z => FLOOR - 0.006 + 0.24 * ease((z - 0.86) / 0.26) ** 1.4 * 1.9;
  out.push(facing(sheet('floor', CARBON, steps(1.13, -0.52, 30).map(z => steps(0.56, -0.56, 20).map(x => [x, high(z), z]))), [0, 1, 0]), facing(sheet('floor', CARBON, steps(0.62, -0.62, 10).map(x => [0.2, 0.45, 0.75].map(y => [x, y, 1.135 - (y > 0.5 ? 0.02 : 0)]))), [0, 0, -1]));
  for (const s of [1, -1]) {
    const F = stand([s * 0.28, FLOOR + 0.003, 0.42], [0, 1, 0], [0, 0, 1]); out.push(plate('mats', RUG, F, outline(390, 470, 26, 5), 10 * MM, { bevel: 3 * MM, steps: 2 }), pipe('mats', SEAM, [...outline(384, 464, 24, 5), outline(384, 464, 24, 5)[0]].map(([a, b]) => apply(F, [a, b, 0.0054])), 0.0026, { seg: 5, smooth: 1 }));
    out.push(round('mat button', SATIN, move(F, s * 130, -180, 4), [[15, 0], [14.4, 2], [11, 3], [0, 3]].map(p => mm(...p)), 26));
  }
  return out;
}

// ---- A seat: fixed in the car, ribbed cloth in the middle, suede around it, a slot in its back and above it a bridge of ribbed aluminium to the head rest.
const PITCH = 0.0088 * 8; // one repeat of the cloth: eight ribs
/** A sheet whose cloth runs with it: ribs across the seat, their spacing measured along it. */
function ribbed(node, look, rows, way) {
  const p = sheet(node, look, rows), w = rows[0].length, along = [0]; for (let i = 1; i < rows.length; i++) { const m = w >> 1; along.push(along[i - 1] + Math.hypot(...rows[i][m].map((v, j) => v - rows[i - 1][m][j]))); }
  p.uv = p.uv.map(([u, v]) => { const i = Math.round(v * (rows.length - 1)), k = Math.round(u * (w - 1)); return [(rows[i][k][0] - rows[0][0][0] + 1) / PITCH / TILES, (along[i] + 0.2) / PITCH / TILES]; });
  return { ...facing(p, way), tiles: true };
}
const LEAN = 0.37, FOOT = [0.318, -0.315], UP = [Math.cos(LEAN), -Math.sin(LEAN)], AHEAD = [Math.sin(LEAN), Math.cos(LEAN)], on = (d, f) => [FOOT[0] + UP[0] * d + AHEAD[0] * f, FOOT[1] + UP[1] * d + AHEAD[1] * f];
function seat(L, mid) {
  const { SUEDE, RIB, CARBON, SATIN, DARK, STEEL, SEAM, BLACK, THREAD } = L, out = [], inner = mid > 0 ? -1 : 1; // inner: the side of the console
  // The cushion. In the middle the cloth, [z, y]; at both sides a bolster that grows towards the back, larger beside the console.
  const base = curve([[0.222, 0.235], [0.226, 0.29], [0.214, 0.325], [0.185, 0.3445], [0.12, 0.3505], [0.03, 0.345], [-0.06, 0.332], [-0.15, 0.321], [-0.24, 0.318], [-0.3, 0.322], [-0.325, 0.33]], 46, { tension: 0.4 });
  const half = z => 0.166 + 0.008 * ease((0.1 - z) / 0.2) - 0.016 * ease((z - 0.15) / 0.08), line = z => 0.008 * Math.exp(-(((z - 0.028) / 0.007) ** 2)), dish = 0.012, cloth = z => 1 - 0.3 * 0;
  const at = (z, y, u) => [mid + u * half(z) * cloth(z), y + dish * Math.abs(u) ** 2.4 - line(z) * (1 - Math.abs(u) ** 6), z];
  out.push(ribbed('seat cloth', RIB, base.map(([z, y]) => steps(-1, 1, 16).map(u => at(z, y, u))), [0, 1, 0.3]));
  out.push(pipe('seat lines', SEAM, steps(-0.96, 0.96, 14).map(u => at(0.028, 0.3455, u)), 0.0013, { seg: 5, smooth: 1 }));
  for (const s of [-1, 1]) {
    const big = s === inner, grow = z => (big ? 0.048 : 0.03) * ease((0.17 - z) / 0.24) * (1 - 0.35 * ease((-0.17 - z) / 0.16)) + 0.004, wide = big ? 0.046 : 0.05;
    out.push(facing(sheet('seat', SUEDE, base.map(([z, y]) => { const a = at(z, y, s), G = grow(z), w = wide * (0.72 + 0.28 * ease((0.2 - z) / 0.1)); return curve([[0, 0], [0.006, G * 0.34], [0.018, G * 0.82], [0.03, G], [w * 0.9, G * 0.86], [w, G * 0.3], [w + 0.003, -0.05], [w - 0.004, -0.14]], 14, { tension: 0.45 }).map(([x, h]) => [a[0] + s * x, Math.max(a[1] + h, 0.15), z]); })), [s * 0.2, 1, 0.2]));
    out.push(pipe('seat lines', SEAM, base.slice(3, 45).map(([z, y]) => { const a = at(z, y, s * 0.995); return [a[0], a[1] + 0.0006, a[2]]; }), 0.0016, { seg: 5, smooth: 1 }));
  }
  // The back rest as one field of (across, up): cloth in the middle up to the slot, suede around it, a wide shoulder.
  const TALL = 0.475, edge = curve([[0, 0.192], [0.06, 0.208], [0.15, 0.222], [0.25, 0.226], [0.33, 0.214], [0.395, 0.18], [0.44, 0.13], [0.465, 0.07], [TALL, 0.0]], 60), widthAt = d => { for (let i = 1; i < edge.length; i++) if (edge[i][0] >= d) { const t = (d - edge[i - 1][0]) / (edge[i][0] - edge[i - 1][0] || 1); return edge[i - 1][1] + (edge[i][1] - edge[i - 1][1]) * t; } return 0; };
  const CUT = { low: 0.268, high: 0.345 }, slotHalf = d => 0.074 + (d - CUT.low) * 0.42; // the slot: wider at its top
  const fieldHalf = table([[0, 0.14], [0.1, 0.134], [0.19, 0.116], [0.268, 0.096]]);
  /** How far the surface stands out of the middle plane: wings at the sides, the small of the back, a round edge. */
  const face = (x, d) => { const w = widthAt(d) || 1e-4, u = Math.abs(x) / w, wing = 0.055 * ease((Math.abs(x) - fieldHalf(Math.min(d, 0.268)) + 0.01) / 0.075) * (1 - ease((d - 0.2) / 0.22)), back = 0.012 * Math.exp(-(((d - 0.14) / 0.1) ** 2)), rim = 0.055 * (1 - Math.sqrt(Math.max(0, 1 - clamp((u - 0.8) / 0.2) ** 2))); return 0.055 + wing + back - rim; };
  const point = (x, d, h = 0) => { const [y, z] = on(d, face(x, d) + h); return [mid + x, y, z]; };
  out.push(ribbed('seat cloth', RIB, steps(0, 0.268, 24).map(d => steps(-1, 1, 16).map(u => point(u * fieldHalf(d), d, -0.0015 * Math.abs(u) ** 8))), [0, 0.3, 1]));
  for (const s of [-1, 1]) {
    // From the cloth out to the edge, then round to the back.
    out.push(facing(sheet('seat', SUEDE, steps(0, 0.268, 24).map(d => { const a = fieldHalf(d), b = widthAt(d); return [...steps(0, 1, 11).map(t => point(s * (a + (b - a) * (1 - (1 - t) ** 1.5)), d)), ...[[1, -0.01], [0.97, -0.05], [0.9, -0.07]].map(([k, f]) => { const [y, z] = on(d, f); return [mid + s * b * k, y, z]; })]; })), [0, 0.2, 1]));
    out.push(pipe('seat lines', SEAM, steps(0.01, 0.268, 20).map(d => point(s * fieldHalf(d), d, 0.0004)), 0.0016, { seg: 5, smooth: 1 }));
    // Beside the slot.
    out.push(facing(sheet('seat', DARK, steps(CUT.low, CUT.high, 6).map(d => [-0.055, -0.03, -0.012].map(f => point(s * slotHalf(d), d, f)))), [-s, 0, 0.2]));
    out.push(facing(sheet('seat', SUEDE, steps(CUT.low, CUT.high, 10).map(d => { const a = slotHalf(d), b = widthAt(d); return [...[-0.014, -0.005].map(f => point(s * a, d, f)), ...steps(0.02, 1, 10).map(t => point(s * (a + (b - a) * (1 - (1 - t) ** 1.5)), d)), ...[[1, -0.01], [0.97, -0.05], [0.9, -0.07]].map(([k, f]) => { const [y, z] = on(d, f); return [mid + s * b * k, y, z]; })]; })), [0, 0.2, 1]));
  }
  // Across: between the cloth and the slot's sides, and all above it.
  const across = (d, n = 24) => steps(-1, 1, n).map(u => Math.sign(u) * (1 - (1 - Math.abs(u)) ** 1.4) * widthAt(d));
  out.push(facing(sheet('seat', SUEDE, [[CUT.high, -0.03], [CUT.high, -0.014], [CUT.high + 0.002, -0.004], ...steps(CUT.high + 0.008, TALL - 0.002, 16).map(d => [d, 0]), [TALL, -0.03], [TALL - 0.01, -0.08], [TALL - 0.04, -0.11]].map(([d, h], i) => (i < 3 ? steps(-1, 1, 24).map(u => point(u * slotHalf(CUT.high), d, h)) : across(Math.min(d, TALL - 0.004)).map(x => point(x * (i > 18 ? 1 : 1), d, h))))), [0, 0.3, 1]));
  { // what the sheet above leaves open at the level of the slot's top: from its corners to the edge
    for (const s of [-1, 1]) out.push(facing(sheet('seat', SUEDE, [CUT.high, CUT.high + 0.008].map((d, k) => steps(0, 1, 10).map(t => { const a = k ? 0 : slotHalf(d), b = widthAt(d); return point(s * (a + (b - a) * t), d); }))), [0, 0.3, 1])); }
  out.push(facing(sheet('seat', SUEDE, [[CUT.low, -0.0015], [CUT.low + 0.003, -0.01], [CUT.low + 0.004, -0.055]].map(([d, h]) => steps(-1, 1, 16).map(u => point(u * Math.max(fieldHalf(0.268), slotHalf(CUT.low)), d, h)))), [0, 1, 0.3]));
  out.push(facing(sheet('seat', DARK, [CUT.low - 0.01, CUT.high + 0.01].map(d => [-0.12, 0, 0.12].map(x => point(x, d, -0.054)))), [0, 0, 1]));
  out.push(facing(sheet('seat', [BLACK[0], [0.05, 0.05, 0.05]], steps(0, TALL - 0.03, 10).map(d => steps(-0.92, 0.92, 8).map(u => { const [y, z] = on(d, -0.072); return [mid + u * widthAt(d), y, z]; }))), [0, 0, -1]));
  out.push(pipe('seat lines', THREAD, steps(-0.9, 0.9, 30).map(u => { const d = 0.425 - 0.1 * Math.abs(u) ** 2.2; return point(u * 0.19, d, 0.0005); }), 0.0008, { seg: 4, smooth: 1 }));

  // The bridge: a stem of ribbed aluminium that forks at both ends, and the carbon frame behind it.
  const B = stand([mid, on(0.508, 0.012)[0], on(0.508, 0.012)[1]], [0, AHEAD[0], AHEAD[1]], [0, UP[0], UP[1]]), X = curve([[-92, -62], [-84, -62], [-44, -30], [-41, 24], [-76, 60], [-70, 66], [-36, 36], [36, 36], [70, 66], [76, 60], [41, 24], [44, -30], [84, -62], [92, -62], [88, -70], [38, -40], [-38, -40], [-88, -70]].map(p => mm(...p)), 110, { closed: true, tension: 0.08 });
  out.push(plate('bridge', STEEL, B, X, 9 * MM, { bevel: 1.6 * MM, steps: 2 })); for (let i = 0; i < 10; i++) out.push(soft('bridge ribs', [STEEL[0], [0.52, 0.52, 0.52]], move(B, 0, -32 + i * 7, 4.6), [80, 4.2, 4], 1.6, 2));
  for (const s of [-1, 1]) { const a = [[s * 112, -74, -6], [s * 104, -20, -22], [s * 98, 40, -26], [s * 96, 110, -24]].map(p => apply(B, mm(...p))); out.push(loft('frame', CARBON, curve(a, 12).map((c, i, l) => { const d = l[Math.min(12, i + 1)].map((v, j) => v - l[Math.max(0, i - 1)][j]); return oval(stand(c, d, [1, 0, 0]), 10, 22, 16, 0.5); }))); }
  out.push(block('frame', DARK, move(B, 0, 10, -40), [200, 190, 2]));
  // The head rest: a broad shield of suede, narrow below.
  const head = curve([[0, 0.084], [0.056, 0.082], [0.096, 0.064], [0.114, 0.026], [0.112, -0.016], [0.092, -0.05], [0.06, -0.08], [0.036, -0.094], [0, -0.096], [-0.036, -0.094], [-0.06, -0.08], [-0.092, -0.05], [-0.112, -0.016], [-0.114, 0.026], [-0.096, 0.064], [-0.056, 0.082]], 60, { closed: true }), D0 = 0.64;
  out.push(pillow('head rest', SUEDE, head, 0.05, (a, b, h) => { const [y, z] = on(D0 + b, 0.022 + h); return [mid + a, y, z]; }, { rings: 10, edge: 0.34, under: 0.05, way: [0, 0.3, 1], middle: [0, 0] }));
  return out.flat();
}

/** The belt hangs from the pillar down to its end at the sill; its tongue rests on it. */
function belt({ WEB, SATIN, BLACK, STEEL }, print) {
  const way = curve([[0.475, 0.815, -0.475], [0.488, 0.74, -0.42], [0.497, 0.62, -0.345], [0.503, 0.5, -0.265], [0.506, 0.42, -0.205]], 24), side = (p, s, h = 0) => [p[0] - h + s * 0.004, p[1] + s * 0.012, p[2] + s * 0.0195];
  const strip = h => way.map(p => [-1, -0.3, 0.3, 1].map(s => side(p, s, h))), out = [facing({ ...sheet('belt', WEB, strip(0.002)), tiles: true, uv: way.flatMap((_, i) => [0, 0.3, 0.7, 1].map(u => [(1 + u) / TILES, (1 + i * 0.019 / 0.048) / TILES])) }, [-1, 0, 0])];
  const T = stand([0.49, 0.465, -0.235], [-1, 0.1, 0.15], [0, 0.85, -0.5]); out.push(plate('belt tongue', SATIN, T, outline(58, 44, 6, 4), 5 * MM, { holes: [outline(46, 8, 2, 2, [0, 12])], bevel: 1.4 * MM, steps: 2 }), plate('belt tongue', STEEL, move(T, 0, -32, 0), outline(24, 30, 3, 3), 2.4 * MM, { holes: [outline(12, 10, 1, 2, [0, -4])] }));
  out.push(soft('belt end', BLACK, stand([0.506, 0.4, -0.195], [-1, 0.1, 0.15], [0, 0.85, -0.5]), [56, 120, 20], 6, 3), plate('belt guide', SATIN, stand([0.468, 0.82, -0.478], [-0.9, 0.1, 0.5], [0, 0.9, -0.3]), outline(74, 40, 9, 4), 7 * MM, { holes: [outline(52, 9, 3, 3)], bevel: 2 * MM, steps: 2 }));
  return out.filter(Boolean).concat(print ? [] : []);
}

/** The mirror on its arm. */
function mirror({ SATIN, BLACK, CHROME }) {
  const out = [], M = stand([0, 0.958, 0.418], [0.28, -0.1, -1]), shape = (k, z) => curve([[108, 8], [103, 24], [60, 29], [-60, 29], [-103, 24], [-108, 8], [-100, -21], [-60, -27], [60, -27], [100, -21]].map(([a, b]) => mm(a * k, b * k)), 48, { closed: true, tension: 0.3 }).map(([a, b]) => apply(M, [a, b, z * MM]));
  out.push(loft('mirror case', SATIN, [shape(0.6, -30), shape(0.88, -22), shape(0.99, -8), shape(1, 0), shape(0.985, 2.4)]));
  const glass = shape(0.962, 3), c = apply(M, [0, 0, 3 * MM]); out.push({ ...facing(sheet('mirror glass', CHROME, [[...glass, glass[0]], [...glass, glass[0]].map(p => mix(p, c, 0.5)), [...glass, glass[0]].map(() => c)]), [0, 0, -1]), name: 'mirror' });
  out.push(pipe('mirror case', BLACK, [apply(M, mm(0, 8, -24)), [0, 0.978, 0.468], [0, 0.99, 0.492]], 0.007, { seg: 9 }), soft('mirror case', BLACK, stand([0, 0.992, 0.496], [0, -1, -0.4]), [44, 52, 14], 5, 3));
  return out;
}
