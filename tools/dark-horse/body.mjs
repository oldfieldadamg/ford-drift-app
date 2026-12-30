// The body of the Dark Horse SC with its Track Pack: the Dark Horse's, with a new nose, hood, tail, wing and sills, drawn after Ford's own photos of the car (docs/dark-horse.md).
// Sizes in game units (10.81 are 1 m): x forward, y up, z right.
import { rayTree } from '../ray-tree.mjs';
import { both, dense, denseLine, joined, line, mirrored, sheetMaker, wrap } from './panels.mjs';

const PLAIN = 0, PAINT = 1, GLASS = 4, METAL = 10;
const SKIN = { mat: PAINT, col: [0, 24, 99] }, CARBON = { mat: PLAIN, col: [21, 21, 23] }, GREY = { mat: PLAIN, col: [60, 62, 65] }, DARK = { mat: PLAIN, col: [26, 26, 28] }, SHELL = { mat: PLAIN, col: [50, 52, 55] }, NET = { mat: PLAIN, col: [22, 22, 23] }, BLACK = { mat: PLAIN, col: [5, 5, 5] }, TIP = { mat: METAL, col: [92, 92, 96] }, RED = { mat: PLAIN, col: [178, 16, 12] }, PLATE = { mat: PLAIN, col: [150, 152, 155] };

// The nose. PLAN is its outline from above at the crease under the grille, which is what stands out furthest.
const share = v => Math.max(0, Math.min(1, v)), SHAPE = line([[1.5, -0.32], [2.3, -0.3], [4.3, -0.1], [4.85, 0], [5.15, 0], [5.6, -0.2], [6.6, -0.42], [7.7, -0.5]]);
const NOSE = wrap([[25.8, 0], [25.74, 1], [25.62, 2], [25.42, 3], [25.14, 4], [24.8, 5], [24.36, 6], [23.82, 7], [23.2, 8], [22.75, 8.6], [22.2, 9.02], [21.5, 9.32], [20.8, 9.54], [20.2, 9.66]], (y, u) => { const own = SHAPE(y) - 0.4 * share((u - 8) / 1.6) * share((y - 5) / 1.7); return own + (0.03 - own) * share((u - 10.1) / 1.5); }); // close to the lamp it steps back, and it ends on the fender
// The tail, below the lamps.
const TAIL = wrap([[-25.95, 0], [-25.92, 1], [-25.86, 2], [-25.76, 3], [-25.62, 4], [-25.42, 5], [-25.14, 6], [-24.78, 7], [-24.08, 7.9], [-23.32, 8.5], [-22.15, 9]], line([[2, -1.35], [2.5, -1.05], [4.2, -0.3], [4.5, -0.12], [5.35, 0], [6.4, -0.2]]));

export function darkHorseSC(part) {
  const { pos, idx, mat, col, sc, c } = part, S = sheetMaker(), N = NOSE.at, T = TAIL.at;
  const at = (i, j) => pos[i * 3 + j] * sc + c[j], middle = k => [0, 1, 2].map(j => (at(idx[k], j) + at(idx[k + 1], j) + at(idx[k + 2], j)) / 3), corners = ok => { const t = []; for (let k = 0; k < idx.length; k += 3) if (ok(mat[idx[k]], middle(k), col[idx[k] * 3])) for (let q = 0; q < 3; q++) t.push(at(idx[k + q], 0), at(idx[k + q], 1), at(idx[k + q], 2)); return rayTree(new Float32Array(t)); };
  const top = corners(m => m === PAINT), down = (x, z) => { const d = top.hit(x, 30, z, 0, -1, 0, 29); return d < 29 ? 30 - d : NaN; };
  const U = list => dense(list.map(([z, y]) => [NOSE.u(z), y])), W = list => dense(list.map(([z, y]) => [TAIL.u(z), y])), frameOf = list => dense(list.map(([z, y]) => [NOSE.u(z), y]), 0, 12), corner = list => dense(list.map(([z, y]) => [NOSE.u(z), y]), 0, 4), on = (f, d) => p => f(p[0], p[1], d);

  // --- Nose -----------------------------------------------------------------------------------------------------------------------------------------
  const foot = [[5.95, 7.4], [6.34, 6.74], [8, 6.7], [9.02, 6.74], [9.32, 6.82], [9.54, 6.98], [9.66, 7.15]];
  const roof = both([[0, 7.62], [5.8, 7.52], ...foot, [9.66, 1.95], [0, 1.95]]);
  const grille = frameOf(both([[0, 7.56], [5.62, 7.46], [6.2, 6.6], [5.42, 5.72], [0, 5.72]])), net = U(both([[0, 7.42], [3.95, 7.38], [3.95, 5.84], [0, 5.84]]));
  const duct = U([[4.25, 7.36], [5.3, 7.32], [5.3, 5.86], [4.25, 5.84]]), low = frameOf(both([[0, 4.3], [5.5, 4.3], [5.05, 2.12], [0, 2.12]])), lowNet = frameOf(both([[0, 4.18], [5.1, 4.18], [4.78, 2.24], [0, 2.24]]));
  const cheek = corner([[9.02, 5.25], [6.42, 4.42], [6.06, 2.55], [5.98, 2.12], [8.7, 2.12], [8.95, 2.12]]), eye = corner([[8.93, 5.08], [6.68, 4.22], [6.42, 2.78], [6.78, 2.48], [8.7, 2.54], [8.9, 2.9]]);
  S.sheet(U(roof), [grille, low, cheek, mirrored(cheek)], (u, y) => N(u, y), SKIN, { step: 0.42, towards: [1, 0, 0] });
  for (const side of [1, -1]) {
    const f = list => (side > 0 ? list : list.map(([u, y]) => [-u, y])), cheekEdge = f(cheek), eyeEdge = f(eye);
    S.band(cheekEdge.map(on(N, 0)), eyeEdge.map(on(N, -0.55)), SKIN, { parts: 2, corner: 4 });
    S.sheet(eyeEdge, [], (u, y) => N(u, y, -1.3), BLACK, { step: 1, towards: [1, 0, 0] });
    S.band(eyeEdge.map(on(N, -0.55)), eyeEdge.map(on(N, -1.3)), DARK);
    S.mesh(eyeEdge, (u, y, d) => N(u, y, -0.6 + d), NET, { cell: [0.27, 0.15], bar: 0.09, deep: 0.16 });
    // The ducts beside the grille, and the dark frame around them.
    S.band(f(duct).map(on(N, -0.42)), f(duct).map(on(N, -1.6)), DARK); S.sheet(f(duct), [], (u, y) => N(u, y, -1.6), BLACK, { step: 1, towards: [1, 0, 0] });
    // Under the lamp the edge turns inwards, so that one does not look into the car.
    const under = f(denseLine([[5.8, 7.52], ...foot].map(([z, y]) => [NOSE.u(z), y]))); S.band(under.map(on(N, 0)), under.map(([u, y]) => N(u, y + 0.12, -1.6)), BLACK, { open: true });
  }
  const inner = frameOf(both([[0, 7.44], [5.34, 7.36], [5.5, 6.6], [5.34, 5.82], [0, 5.82]]));
  S.band(grille.map(on(N, 0)), inner.map(on(N, -0.42)), GREY, { parts: 2, corner: 12 });
  S.sheet(inner, [net, duct, mirrored(duct)], (u, y) => N(u, y, -0.42), GREY, { step: 0.8, towards: [1, 0, 0] });
  S.band(net.map(on(N, -0.42)), net.map(on(N, -1.25)), DARK); S.band(lowNet.map(on(N, -0.3)), lowNet.map(on(N, -1.3)), DARK);
  S.mesh(net, (u, y, d) => N(u, y, -0.34 + d), NET, { cell: [0.5, 0.19], bar: 0.1, deep: 0.25 });
  S.sheet(net, [], (u, y) => N(u, y, -1.25), BLACK, { step: 1, towards: [1, 0, 0] });
  S.band(low.map(on(N, 0)), lowNet.map(on(N, -0.3)), GREY, { parts: 2, corner: 12 });
  S.mesh(lowNet, (u, y, d) => N(u, y, -0.34 + d), NET, { cell: [0.5, 0.2], bar: 0.1, deep: 0.25 });
  S.sheet(lowNet, [], (u, y) => N(u, y, -1.3), BLACK, { step: 1, towards: [1, 0, 0] });
  // The splitter: a wide lip all around, longer at the corners.
  const lip = [], far = NOSE.far; for (let i = 0; i <= 44; i++) { const u = -far + 2 * far * i / 44, a = Math.abs(u) / far, out = a > 0.93 ? 0.2 : 0.5 - 0.12 * Math.max(0, a - 0.5); lip.push([N(u, 2.02, 0.02), N(u, 1.86, 0.16), N(u, 1.74, 0.32 + out), N(u, 1.56, 0.34 + out), N(u, 1.42, 0), N(u, 1.42, -1.6)]); }
  S.loft(lip, CARBON, { closed: false });

  // --- Hood -----------------------------------------------------------------------------------------------------------------------------------------
  // The old air outlet near the nose is closed: heights around it, smooth across it.
  const hx = [18.4, 23.5], hz = [-4.4, 4.4], step = 0.15, nx = Math.round((hx[1] - hx[0]) / step), nz = Math.round((hz[1] - hz[0]) / step), H = [], open = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = hx[0] + i * step, z = hz[0] + j * step, inside = x > 19.35 && x < 22.5 && Math.abs(z) < 3.6; H.push(inside ? 9.5 : down(x, z)); if (inside) open.push(i * (nz + 1) + j); }
  for (let round = 0; round < 1500; round++) for (const q of open) H[q] = (H[q - 1] + H[q + 1] + H[q - nz - 1] + H[q + nz + 1]) / 4;
  const patch = (x, z) => { const a = Math.min(nx - 1e-6, Math.max(0, (x - hx[0]) / step)), b = Math.min(nz - 1e-6, Math.max(0, (z - hz[0]) / step)), i = Math.floor(a), j = Math.floor(b), h = (p, q) => H[p * (nz + 1) + q]; return (h(i, j) * (1 - a + i) + h(i + 1, j) * (a - i)) * (1 - b + j) + (h(i, j + 1) * (1 - a + i) + h(i + 1, j + 1) * (a - i)) * (b - j); };
  const hood = (x, z) => { if (x > 19 && x < 22.9 && Math.abs(z) < 3.9) return patch(x, z); for (let k = 0; k < 12; k++) { const h = down(x + k * 0.1, z * (1 - k * 0.004)); if (h > 7) return h; } return 10.4; };
  S.sheet([[19, -3.9], [19, 3.9], [22.9, 3.9], [22.9, -3.9]], [], (x, z) => [x, patch(x, z) + 0.012, z], SKIN, { step: 0.5, towards: [0, 1, 0], e: 0.35 });
  // The large outlet of the SC: a carbon frame like a U up to the windshield, two slats across, the painted panel behind them.
  const flat = (x, z, h) => [x, hood(x, z) + h, z];
  const frame = [[9.75, 4.75, 3.95], [12, 4.55, 3.75], [14.5, 4.3, 3.5], [17, 4.02, 3.2], [18.9, 3.72, 2.92], [19.7, 3.4, 2.7]];
  for (const s of [1, -1]) S.loft(frame.map(([x, o, i], k) => { const h = [0.05, 0.08, 0.13, 0.23, 0.26, 0.2][k]; return [flat(x, s * (o + 0.08), -0.06), flat(x, s * (o - 0.1), h), flat(x, s * (i + 0.12), h + 0.02), flat(x, s * i, -0.3)]; }), CARBON, { closed: false });
  const across = (list, look, n = 14) => { const rings = []; for (let i = 0; i <= n; i++) { const t = -1 + 2 * i / n; rings.push(list.map(([x, half, h, bow = 0]) => flat(x - bow * t * t, t * half, h))); } S.loft(rings, look, { closed: false }); };
  across([[20.75, 2.75, -0.05, 0.75], [20.35, 2.95, 0.1, 0.7], [19.35, 3.1, 0.24, 0.55], [18.75, 2.95, 0.25, 0.5], [18.7, 2.95, -0.1, 0.5]], CARBON);
  for (const s of [1, -1]) S.loft([[20.0, 2.75], [19.7, 3.5], [18.75, 3.75]].map(([x, z], k) => [flat(x + [0, 0.18, 0.02][k], s * (z + [0, 0.14, 0.12][k]), -0.05), flat(x - 0.25, s * (z - 0.05), [0.12, 0.17, 0.26][k]), flat(18.6, s * 2.8, 0.26)]), CARBON, { closed: false });
  const slat = (front, back) => across([[front, 3.2, -0.22, 0.45], [front - 0.25, 3.2, -0.02, 0.45], [(front + back) / 2, 3.25, 0.12, 0.4], [back, 3.3, 0.2, 0.35], [back - 0.04, 3.3, 0.05, 0.35]], CARBON);
  slat(18.35, 16.85); slat(16.5, 14.95);
  S.sheet([[14.5, -3.6], [14.5, 3.6], [19.6, 3.1], [19.6, -3.1]], [], (x, z) => flat(x, z, 0.02), BLACK, { step: 1.2, towards: [0, 1, 0] });
  across([[14.85, 3.4, 0.02, 0.35], [14.6, 3.4, 0.13, 0.35], [12.5, 3.6, 0.08, 0.2], [10.2, 3.8, 0.04], [9.95, 3.85, 0.005]], SKIN, 18);
  for (const s of [1, -1]) { // hood pins
    const oval = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2, r = (Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4) ** -0.25; return [22.75 + Math.cos(a) * r * 0.62, s * (5.05 + Math.sin(a) * r * (0.3 + 0.06 * Math.cos(a)) - Math.cos(a) * r * 0.1)]; });
    const rim = oval.map(([x, z]) => flat(x, z, -0.02)), up = oval.map(([x, z]) => flat(22.75 + (x - 22.75) * 0.88, s * 5.05 + (z - s * 5.05) * 0.85, 0.07));
    S.band(rim, up, DARK, { soft: true }); S.sheet(oval.map(([x, z]) => [22.75 + (x - 22.75) * 0.88, s * 5.05 + (z - s * 5.05) * 0.85]), [], (x, z) => flat(x, z, 0.07), DARK, { step: 1, towards: [0, 1, 0] });
    const pin = Array.from({ length: 10 }, (_, i) => [22.85 + Math.cos(i * 0.628) * 0.14, s * 5.04 + Math.sin(i * 0.628) * 0.14]); S.sheet(pin, [], (x, z) => flat(x, z, 0.085), { mat: METAL, col: [90, 90, 92] }, { step: 1, towards: [0, 1, 0] });
  }

  // --- Tail -----------------------------------------------------------------------------------------------------------------------------------------
  // The trunk lid ends in a ducktail, with the lip in one piece.
  const grow = z => { const a = Math.abs(z); return a < 5.2 ? 1 : a > 8.05 ? 0 : 0.5 + 0.5 * Math.cos((a - 5.2) / 2.85 * Math.PI); }, duck = [];
  const edge = line([[0, -24.95], [2, -24.86], [4, -24.6], [5, -24.4], [6, -24.12], [7, -23.75], [7.6, -23.2], [8.1, -22.6]]), rim = line([[0, 10.72], [3, 10.66], [5, 10.55], [6, 10.42], [7, 10.34], [8.1, 10.26]]), front = line([[0, 10.94], [3, 10.86], [5, 10.73], [6, 10.62], [7, 10.5], [8.1, 10.36]]);
  const lid = (x, z) => { const a = Math.abs(z), e = edge(a); return rim(a) + (front(a) - rim(a)) * (x - e) / 3.1; };
  for (let i = 0; i <= 40; i++) {
    const z = -8.1 + 16.2 * i / 40, g = grow(z), e = edge(Math.abs(z)), from = e + 3.1, base = lid(e + 0.35, z), start = front(Math.abs(z)), lift = 0.62 * g;
    duck.push([[from, start - 0.03, z], ...[0.75, 0.5, 0.25, 0.08].map(t => [e + 3.1 * t - 0.25 * g * (1 - t), lid(e + 3.1 * t, z) + lift * (1 - t) ** 2.2 + 0.012, z]), [e - 0.3 * g, base + lift, z], [e - 0.32 * g, base + lift - 0.09 * g, z], [e - 0.02, base + lift - 0.32 * g, z], [e + 0.22, base - 0.35 * g - 0.03, z], [e + 0.5, base - 0.5, z]]);
  }
  S.loft(duck, SKIN, { closed: false });
  // The lower part: a dark band with a lighter shoulder, the pipes in their corners, a painted piece and the diffuser between them.
  const brow = both([[0, 5.5], [3.9, 5.5], [5.1, 6.12], [8.1, 6.3], [8.6, 6.02], [8.64, 5.7], [8.1, 5.86], [5.35, 5.6], [4.1, 5.08], [0, 5.08]]);
  S.sheet(W(brow), [], (u, y) => T(u, y, 0.1 - Math.max(0, y - 5.3) * 0.12), GREY, { step: 0.5, towards: [-1, 0, 0] });
  const crest = denseLine([[-8.6, 6.02], [-8.1, 6.3], [-5.1, 6.12], [-3.9, 5.5], [3.9, 5.5], [5.1, 6.12], [8.1, 6.3], [8.6, 6.02]].map(([z, y]) => [TAIL.u(z), y]));
  S.band(crest.map(on(T, 0.1)), crest.map(([u, y]) => T(u, y + 0.3, -1)), GREY, { open: true });
  const pipes = W([[4.98, 4.42], [8, 4.42], [8.18, 4.1], [7.95, 2.72], [5.2, 2.5], [4.98, 2.8]]), insert = W(both([[0, 4.3], [4.72, 4.3], [4.5, 2.62], [4.3, 2.45], [0, 2.45]])), skirt = W(both([[0, 5.1], [4.1, 5.1], [5.35, 5.62], [8.1, 5.88], [8.64, 5.72], [8.9, 4.4], [8.93, 2.85], [8.5, 2.5], [5.1, 2.3], [4.6, 2.3], [0, 2.3]]));
  S.sheet(skirt, [pipes, mirrored(pipes), insert], (u, y) => T(u, y, 0.1), SHELL, { step: 0.5, towards: [-1, 0, 0] });
  const hollow = W(both([[0, 3.95], [3.75, 3.95], [4.2, 2.45], [0, 2.45]]));
  S.sheet(insert, [hollow.map(([u, y]) => [u * 0.985, y === 2.45 ? 2.46 : y])], (u, y) => T(u, y, 0.1), SKIN, { step: 0.45, towards: [-1, 0, 0] });
  const back = hollow.map(([u, y]) => [u * 0.96, y]);
  S.band(hollow.map(on(T, 0.1)), back.map(on(T, -0.6)), DARK); S.sheet(back, [], (u, y) => T(u, y, -0.62), BLACK, { step: 1, towards: [-1, 0, 0] });
  S.mesh(W(both([[0, 3.3], [3.5, 3.3], [3.8, 2.55], [0, 2.55]])), (u, y, d) => T(u, y, -0.35 + d), NET, { cell: [0.27, 0.14], bar: 0.09, deep: 0.12 });
  S.sheet(W([[-1.95, 3.45], [-1.8, 3.9], [1.8, 3.9], [1.95, 3.45]]), [], (u, y) => T(u, y, -0.12), PLATE, { step: 1, towards: [-1, 0, 0] });
  for (const z of [-2.55, 2.55]) S.loft([[z, 3.95], [z, 2.3]].map(([a, y]) => { const u = TAIL.u(a); return [T(u - 0.09, y, 0.2), T(u + 0.09, y, 0.2), T(u + 0.09, y, -0.7), T(u - 0.09, y, -0.7)]; }), DARK);
  for (const s of [1, -1]) {
    const f = list => (s > 0 ? list : list.map(([u, y]) => [-u, y])), hole = f(pipes);
    S.band(hole.map(on(T, 0.1)), hole.map(on(T, -1.5)), BLACK); S.sheet(hole, [], (u, y) => T(u, y, -1.5), BLACK, { step: 1.5, towards: [-1, 0, 0] });
    for (const z of [5.92, 7.18]) { // pipes, cut off at a slant like the bumper
      const shape = r => [[-0.55, 0.62], [-0.42, 0.76], [0.42, 0.76], [0.55, 0.62], [0.47, -0.62], [0.33, -0.76], [-0.27, -0.76], [-0.42, -0.62]].map(([a, b]) => [a * r, b * r]), ring = (r, deep) => shape(r).map(([a, b]) => { const p = T(TAIL.u(z), 3.42 + b * 1.02, 0); return [p[0] + 0.02 + deep, 3.42 + b * 1.02, s * (z + a)]; });
      const out = ring(1, -0.12), rim = ring(0.9, -0.12), tube = ring(1, 1.6), throat = ring(0.88, 1.3);
      S.band(tube, out, TIP, { soft: false }); S.band(out, rim, TIP); S.band(rim, throat, BLACK); S.sheet(shape(0.88), [], (a, b) => [throat[0][0], 3.42 + b * 1.02, s * (z + a)], BLACK, { step: 2, towards: [-1, 0, 0] });
    }
    S.sheet(f(W([[4.75, 5.12], [4.95, 5.38], [7.5, 5.72], [7.72, 5.62], [7.6, 5.36]])), [], (u, y) => T(u, y, 0.13), RED, { step: 0.6, towards: [-1, 0, 0] });
  }

  // The band goes on along the lower edge of the car's side, up to the wheel.
  const aside = line([[-23.9, 8.22], [-23.3, 8.5], [-22.7, 8.68], [-22.1, 8.82], [-21.5, 8.95], [-20.9, 9.08], [-20.3, 9.18]]), ahead = line([[2.35, -21.6], [2.6, -21.2], [2.9, -21.1], [3.04, -21.45], [3.4, -21.92], [3.9, -22.24], [4.4, -22.57], [4.95, -22.87], [5.6, -23.15]]);
  for (const s of [1, -1]) {
    const rows = []; for (const y of [2.35, 2.6, 2.88, 3.04, 3.2, 3.4, 3.65, 3.9, 4.15, 4.4, 4.7, 4.95, 5.25, 5.6]) {
      const from = T(TAIL.u(8.5), y, 0.13), to = ahead(y), surface = x => aside(x) + 0.1 - Math.max(0, 3 - y) * 0.18, off = from[2] - surface(from[0]);
      rows.push([0, 0.12, 0.25, 0.4, 0.6, 0.8, 1].map(t => { const x = from[0] + (to - from[0]) * t; return [x, y, s * (surface(x) + off * Math.max(0, 1 - t / 0.4) ** 2)]; }));
    }
    for (let i = 1; i < rows.length; i++) S.band(rows[i - 1], rows[i], SHELL, { open: true, soft: true });
    S.band(rows[0], rows[0].map(([x, y, z]) => [x, y + 0.02, z - s * 0.7]), DARK, { open: true });
  }

  // --- Wing -----------------------------------------------------------------------------------------------------------------------------------------
  const blade = []; for (let i = 0; i <= 28; i++) { const z = -8.72 + 17.44 * i / 28, a = Math.abs(z) / 8.72, y = 12.2 + 0.18 * a * a, sweep = 0.35 * a * a; blade.push([[0, 0], [0.1, 0.13], [0.7, 0.25], [1.7, 0.36], [2.7, 0.52], [3.1, 0.62], [3.22, 0.8], [3.28, 0.8], [3.24, 0.52], [2.6, 0.3], [1.7, 0.08], [0.8, -0.05], [0.15, -0.08]].map(([d, h]) => [-21.7 + sweep - d, y + h, z])); }
  S.loft(blade, CARBON);
  for (const s of [1, -1]) {
    const corners = [[-20.0, 12.85], [-25.3, 13.3], [-24.45, 11.15], [-19.65, 11.2]], plate = corners.flatMap((p, i) => { const to = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return p.map((v, j) => v + (q[j] - v) * 0.5 / d); }, a = to(corners[(i + 3) % 4]), b = to(corners[(i + 1) % 4]); return [0, 0.25, 0.5, 0.75, 1].map(t => p.map((v, j) => a[j] * (1 - t) ** 2 + 2 * v * t * (1 - t) + b[j] * t * t)); }), face = z => plate.map(([x, y]) => [x, y, s * z]);
    S.band(face(8.72), face(8.86), CARBON); for (const z of [8.72, 8.86]) S.sheet(plate, [], (x, y) => [x, y, s * z], CARBON, { step: 3, towards: [0, 0, z > 8.8 ? s : -s] });
    const z0 = 6.95, leg = [[10.45, -20.7, -23.5], [10.85, -20.95, -23.2], [11.15, -21.6, -22.9], [11.7, -21.95, -23.05], [12.42, -21.9, -23.6]].map(([y, a, b]) => [[a, y, s * (z0 - 0.09)], [a, y, s * (z0 + 0.09)], [b, y, s * (z0 + 0.09)], [b, y, s * (z0 - 0.09)]]);
    S.loft(leg, CARBON, { soft: false });
    S.loft([[-20.3, 0.1], [-20.6, 0.3], [-23.3, 0.3], [-23.6, 0.1]].map(([x, w]) => { const y = lid(Math.max(x, -23.2), s * z0) + 0.02 + 0.3 * grow(z0) * (x < -22.5 ? 1 : 0.2); return [[x, y - 0.1, s * (z0 - w)], [x, y + 0.1, s * (z0 - w * 0.7)], [x, y + 0.1, s * (z0 + w * 0.7)], [x, y - 0.1, s * (z0 + w)]]; }), CARBON);
    // --- Sills: a blade below the door with its front end turned up ---
    const sill = [[10.55, 9.62, 2.05, 1.0], [9.6, 9.95, 1.86, 0.62], [8.4, 10.08, 1.74, 0.24], [6.5, 10.0, 1.7, 0.1], [0, 9.92, 1.72, 0.1], [-6, 10.0, 1.74, 0.1], [-8.7, 9.95, 1.76, 0.1]];
    S.loft(sill.map(([x, z, y, h]) => [[x, y + 0.45, s * 9.15], [x, y + 0.12, s * (z - 0.12)], [x, y + 0.12 + h, s * (z - 0.05)], [x, y + 0.1 + h, s * (z + 0.05)], [x, y - 0.06, s * (z + 0.03)], [x, y - 0.12, s * 9.1]]), CARBON);
  }

  // What the new parts take the place of.
  const parts = pieces(part);
  const gone = new Set(parts.filter(p => p.dark && p.low[0] > -25.6 && p.high[0] < -18.5 && p.low[1] > 10.2 && p.high[1] > 11.3 && p.low[1] < 11.2 && !(p.high[0] > -19.5)).map(p => p.id)), hoodId = parts.filter(p => p.low[0] > 7 && p.high[0] < 24.8 && p.low[1] > 7.4 && p.high[2] > 8.5).map(p => p.id), badge = parts.find(p => p.low[0] > 24.2 && p.count > 800 && p.high[2] < 1.6)?.id;
  const lampIds = new Set(parts.filter(p => p.low[0] > 18.5 && p.high[0] < 24.3 && p.low[1] > 6.5 && p.high[1] < 8.4 && (p.low[2] > 5 || p.high[2] < -5)).map(p => p.id));
  const keep = k => {
    const id = part.piece[k / 3], m = mat[idx[k]], shade = col[idx[k] * 3], [x, y, z] = middle(k), w = Math.abs(z);
    if (gone.has(id) || id === badge) return false;
    if (hoodId.includes(id)) return !(m === PLAIN && x > 17 && y < 10.4) && !(m === PAINT && [0, 1, 2].every(q => { const a = at(idx[k + q], 0); return a > 19 && a < 22.9 && Math.abs(at(idx[k + q], 2)) < 3.9; }));
    if (lampIds.has(id)) return true;
    if (x > 18.4 && y < 2.3 && m === PLAIN && w > 7) return false;
    if (x > 19.9 && y < (w > 5.75 ? line([[5.75, 7.5], [6.3, 6.85], [8, 6.85], [9, 7.05], [9.6, 7.5]])(w) : 7.62) && y > 1.2) return (m === GLASS && w > 9) || (w > 8.7 && y > 2.2 && x < 20.7 && ![0, 1, 2].every(q => at(idx[k + q], 0) > 20.3));
    if (x < -20.6 && y < 5.6 && w < 8.3) return false;
    if (x < -23.4 && y < 6.1 && m !== PAINT && w < 8.7) return false;
    if (m === PLAIN && x < -20.8 && y < 5.6 && w > 8 && [0, 1, 2].every(q => at(idx[k + q], 0) < ahead(Math.max(2.6, at(idx[k + q], 1))) + 0.05)) return false;
    return true;
  };
  const skin = { ...SKIN, id: 0 }; // what is left of the dark mask under the lamps is painted on this car
  const shell = { ...SHELL, id: 0 }, recolour = k => { const [x, y, z] = middle(k), w = Math.abs(z); if (mat[idx[k]] === PLAIN && x < -17.4 && x > -25 && y < 6 && w > 8) return shell; return mat[idx[k]] === PLAIN && x > 18.5 && x < 24 && y < 7.95 && y > 2.2 && w > 8 && col[idx[k] * 3] > 30 && !lampIds.has(part.piece[k / 3]) ? skin : null; };
  // The pony of the grille moves with it.
  const tris = [...S.tris]; if (badge !== undefined) for (let k = 0; k < idx.length; k += 3) if (part.piece[k / 3] === badge) { const p = [0, 1, 2].map(q => [at(idx[k + q], 0) + 0.52, at(idx[k + q], 1) + 0.03, at(idx[k + q], 2)]), n = [0, 1, 2].map(q => [0, 1, 2].map(j => part.nor[idx[k + q] * 3 + j] / 127)); tris.push({ p, n, look: { mat: PLAIN, col: [50, 50, 53] } }); }
  return joined(part, tris, { keep, recolour });
}

/** The pieces that hang together in a part: { id, count, low, high, dark }. part.piece gets the piece of each triangle. */
function pieces(part) {
  const { pos, idx, mat, sc, c } = part, n = mat.length, first = new Map(), up = new Int32Array(n), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < n; i++) { const key = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`; if (!first.has(key)) first.set(key, i); up[i] = first.get(key); }
  for (let k = 0; k < idx.length; k += 3) for (const j of [1, 2]) { const a = root(idx[k]), b = root(idx[k + j]); if (a !== b) up[b] = a; }
  const all = new Map(); part.piece = new Int32Array(idx.length / 3);
  for (let k = 0; k < idx.length; k += 3) {
    const id = root(idx[k]), p = all.get(id) || { id, count: 0, low: [99, 99, 99], high: [-99, -99, -99], dark: true };
    all.set(id, p); p.count++; part.piece[k / 3] = id; if (mat[idx[k]] !== PLAIN) p.dark = false;
    for (let q = 0; q < 3; q++) for (let j = 0; j < 3; j++) { const v = pos[idx[k + q] * 3 + j] * sc + c[j]; p.low[j] = Math.min(p.low[j], v); p.high[j] = Math.max(p.high[j], v); }
  }
  return [...all.values()];
}
