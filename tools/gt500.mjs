// Makes the Shelby GT500 for the game from Jiaxing's own model, with its interior: app/data/models/ford_shelby_gt500_2020.* and the small copy.
//   node tools/gt500.mjs ford_mustang_shelby_gt500.glb && node tools/car-shade.mjs ford_shelby_gt500_2020
// The file (21.5 MB) is not in the repo. "Ford Mustang Shelby GT500" by Jiaxing, CC BY 4.0:
// https://sketchfab.com/3d-models/ford-mustang-shelby-gt500-0eaa7a16796540f29461ddae05ecdeb3
// The model has shapes and plain colours, no pictures. The colours inside, the carbon fibre and the middle screen are ours, after what Ford says about the real car (docs/gt500.md).
import fs from 'node:fs';
import { chromium } from 'playwright';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { withPoints } from '../app/src/core/lighter.js';
import { smoothGlass } from '../app/src/core/smooth-glass.js';
import { readPieces, shells } from './glb-pieces.mjs';
import { drawPicture, PLACES } from './gt500-picture.mjs';
import { writeCar } from './write-car.mjs';

const ID = 'ford_shelby_gt500_2020', PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10, PICTURE = 11;
// The file is in metres, y up, the front at +z and the left at +x. A speed of 1 is 0.22 mph in the game, so a metre is 10.17 units.
const K = 0.22 ** -1 / 0.44704, MIDDLE = 2.2545, DOWN = -0.0096, place = ([x, y, z]) => [(z - MIDDLE) * K, (y - DOWN) * K, -x * K];

const SATIN = [METAL, [0.2, 0.2, 0.21]], GLOVE = [PLAIN, [0.03, 0.03, 0.033]], BLACK = [METAL, [0.035, 0.035, 0.038]], MATT = [PLAIN, [0.05, 0.05, 0.053]], STEEL = [METAL, [0.3, 0.3, 0.31]], DARK = [PLAIN, [0.025, 0.025, 0.027]], ALU = [METAL, [0.55, 0.55, 0.57]];
const LEATHER = [PLAIN, [0.1, 0.1, 0.106]], SOFT = [PLAIN, [0.125, 0.125, 0.132]], CARPET = [PLAIN, [0.045, 0.045, 0.048]], SUEDE = [PLAIN, [0.19, 0.19, 0.2]], LINING = [PLAIN, [0.12, 0.12, 0.125]];
const CARBON = [PICTURE, [0.09, 0.09, 0.095], 'carbon'], SCREEN = [PICTURE, [0.07, 0.1, 0.16], 'screen'], MESH = [PICTURE, [0.03, 0.03, 0.032], 'mesh'];

/** Under the closed bonnet, where nobody can look; and the roll cage, which the car of the factory does not have. */
const HIDDEN = /Engine|Supercharger|Strutbar|Stut|Steeringbox|Transmission|RadiatorFan|Rollcage/;
/** What a triangle becomes: [material, colour, place in the picture]. c: its middle, n: where it faces, both in the file's metres; s: the shell it belongs to, { low, high }. */
const LOOKS = [
  [/TaillightGlass/, () => [TAIL, [0.85, 0.05, 0.04]]],
  [/Body_rearlight/, () => [TAIL, [0.7, 0.04, 0.03]]], // the third brake light
  [/_light_/, () => [LIGHT, [1, 0.98, 0.94]]],
  [/Bumper\.Ft_glossblack/, ({ c: [x, y], n, s }) => { const w = Math.abs(x), lone = s.high[0] - s.low[0] < 0.2; return !lone && n[2] > 0.6 && ((w < 0.5 && y > 0.57) || (w < 0.45 && y > 0.25 && y < 0.37 && n[2] > 0.9) || (w > 0.6 && w < 0.86 && y > 0.25 && y < 0.43)) ? MESH : lone && y > 0.5 ? SATIN : BLACK; }], // the grille; the snake on it stands on its own
  [/_orange_/, () => [LIGHT, [0.95, 0.42, 0.04]]],
  [/_tinted_glass_/, () => [GLASS, [0.08, 0.09, 0.1]]],
  [/white_gloss/, () => [PLAIN, [0.85, 0.85, 0.86]]],
  [/Mirror\..*_mirror_|Headlight\..*_mirror_/, () => [METAL, [0.8, 0.8, 0.82]]],
  [/Mirror\.Int/, ({ s }) => (s.high[2] - s.low[2] < 0.08 ? [METAL, [0.8, 0.8, 0.82]] : GLOVE)], // its glass is a piece of its own
  [/Mirror\.[LR]_gloss/, () => GLOVE],
  [/Headlight/, () => BLACK],
  [/ExhaustTip/, () => ALU],
  [/Exhaust|Fueltank/, () => STEEL],
  [/Subframe|Hub|arm|Swaybar|Tierod|Halfshaft|Shock|Spring|Diff|Radiator/, () => DARK],
  [/WheelBrake/, () => [PLAIN, [0.62, 0.02, 0.03]]],
  [/Wheel.*_tire_/, () => MATT],
  [/Wheel.*_lambert1_/, () => BLACK],
  [/Wheel.*_glossblack_/, () => BLACK],
  [/Screen/, () => SCREEN],
  [/Pedal/, () => ALU],
  [/Snake/, () => ALU],
  [/Badge/, () => SATIN],
  [/Gauges/, ({ s }) => (s.high[2] - s.low[2] < 0.025 ? DARK : MATT)],
  [/Shifter/, () => SATIN],
  [/Stalk/, () => MATT],
  [/Steer_/, steer],
  [/Sunvisor/, () => LINING],
  [/Seats\.Rr/, () => LEATHER],
  [/Seat\.Ft/, seat],
  [/Dash/, dash],
  [/Body_leather/, ({ c, n }) => (c[1] < 0.5 && n[1] > 0.5 ? CARPET : c[1] > 1.02 ? LINING : SOFT)],
  [/Door\..*_leather_/, ({ c }) => (c[1] > 0.88 ? SOFT : LEATHER)],
  [/Door\..*_carpaint_/, ({ s, c }) => (Math.max(Math.abs(s.low[0]), Math.abs(s.high[0])) < 0.81 && c[1] < 0.99 || Math.abs(c[0]) < 0.7 ? GLOVE : [PAINT, [1, 1, 1]])], // handles, switches and speakers inside
  [/Body_carpaint/, ({ c, n }) => (Math.abs(c[0]) < 0.74 && n[1] < -0.5 && c[1] < 0.4 ? DARK : within(c) && (Math.abs(c[0]) < 0.7 && c[1] < 0.8 || n[0] * c[0] < -0.02 || n[1] < -0.2) ? LINING : [PAINT, [1, 1, 1]])], // the floor from below, and what is seen from the seats
  [/_carpaint_/, () => [PAINT, [1, 1, 1]]],
  [/_glossblack_/, () => BLACK],
  [/_plate_/, () => STEEL],
];
/** Bolsters of leather, the middle of suede. */
function seat({ c, n }) {
  const off = Math.abs(Math.abs(c[0]) - 0.386), facing = n[1] > 0.35 || n[2] > 0.35;
  return off < 0.125 && facing && c[1] < 0.86 ? SUEDE : LEATHER;
}
const within = ([x, y, z]) => Math.abs(x) < 0.76 && y > 0.4 && y < 1.36 && z > 0.6 && z < 3.1;
const VENTS = [-0.125, 0, 0.125];
/** Soft on top, carbon fibre across the front, as with the Carbon Fiber Track Pack; satin rings around the vents, the console's top plate. */
function dash({ s, c: [x, y, z], n }) {
  const w = Math.abs(x), wide = s.high[0] - s.low[0];
  if (VENTS.some(v => Math.abs((s.low[0] + s.high[0]) / 2 - v) < 0.02) && wide < 0.15 && s.low[1] > 0.66) return z < 2.69 && Math.hypot(x - VENTS.reduce((a, v) => (Math.abs(v - x) < Math.abs(a - x) ? v : a)), y - 0.888) > 0.042 ? SATIN : MATT;
  if (wide < 0.03 && y > 0.6 && y < 0.76) return SATIN; // knobs and the row of switches
  if (wide < 1) return MATT;
  if (y > (w < 0.18 ? 0.835 : 0.8) && y < 0.965 && z > 2.62 && z < 2.86 && n[2] < -0.45) return CARBON;
  if (w < 0.125 && y > 0.48 && y < 0.7 && z > 2.05 && z < 2.6 && n[1] > 0.6) return CARBON;
  return y > 0.88 && n[1] > 0.3 ? SOFT : LEATHER;
}
const HUB = [0.365, 0.855];
/** Leather rim with a red mark at the top, satin spokes. */
function steer({ c: [x, y], n }) {
  const r = Math.hypot(x - HUB[0], y - HUB[1]);
  return y > 1.0 && Math.abs(x - HUB[0]) < 0.012 ? [PLAIN, [0.55, 0.03, 0.03]] : r > 0.075 && r < 0.14 && n[2] < -0.5 ? SATIN : LEATHER;
}

/** Triangles kept of all in a node, where that is not all of them. */
const KEEP = [
  [/Body_carpaint/, 0.67], [/Bumper.*_carpaint/, 0.62], [/Trunk_carpaint/, 0.4], [/Fender|Hood_carpaint/, 0.8], [/Door.*_carpaint/, 0.75],
  [/Bumper.*glossblack/, 0.4], [/Hood_glossblack/, 0.35], [/Wing/, 0.4], [/Body_glossblack/, 0.5], [/Mirror\.[LR]_gloss/, 0.6], [/Wipers/, 0.4], [/Taillight\./, 0.6],
  [/ExhaustTip/, 0.3], [/Exhaust|Fueltank|Diff/, 0.12], [/Subframe|Hub|arm|Swaybar|Tierod|Halfshaft|Shock|Radiator/, 0.12], [/Spring/, 0.12],
  [/Dash/, 0.36], [/Steer_/, 0.42], [/Seats/, 0.35], [/Seat/, 0.4], [/Sunvisor/, 0.3], [/Badge/, 0.55], [/Body_leather/, 0.45], [/Gauges/, 0.4], [/Stalk/, 0.5],
  [/WheelBrake/, 0.2], [/Wheel.*_glossblack_/, 0.58], [/Wheel.*_lambert1_/, 0.3],
];
const ROUGH = /Exhaust\.|Subframe|Hub|arm|Swaybar|Tierod|Halfshaft|Shock|Spring|Diff/; // under the car: only their outline counts
const first = (list, name) => list.find(([re]) => re.test(name))?.[1];

/** A piece of the file as pieces of one look each, with their own points. */
function split(p) {
  const shell = shells(p), box = new Map(), at = t => [0, 1, 2].map(j => p.pos[p.idx[t * 3 + j]]), look = first(LOOKS, p.node), out = new Map();
  if (!look) throw new Error(`no look for ${p.node}`);
  shell.forEach((r, t) => {
    if (!box.has(r)) box.set(r, { low: [9, 9, 9], high: [-9, -9, -9] });
    const { low, high } = box.get(r);
    for (const q of at(t)) q.forEach((v, j) => { low[j] = Math.min(low[j], v); high[j] = Math.max(high[j], v); });
  });
  shell.forEach((r, t) => {
    const q = at(t), c = [0, 1, 2].map(j => (q[0][j] + q[1][j] + q[2][j]) / 3), n = [0, 1, 2].map(j => (p.nor[p.idx[t * 3]][j] + p.nor[p.idx[t * 3 + 1]][j] + p.nor[p.idx[t * 3 + 2]][j]) / 3), l = look({ c, n, s: box.get(r) });
    if (!out.has(l)) out.set(l, []);
    out.get(l).push(p.idx[t * 3], p.idx[t * 3 + 1], p.idx[t * 3 + 2]);
  });
  // Looks are compared as things: one written inside a rule above is a new one each time.
  const same = new Map();
  for (const [l, idx] of out) { const k = JSON.stringify(l); same.set(k, same.has(k) ? { look: l, idx: same.get(k).idx.concat(idx) } : { look: l, idx }); }
  return [...same.values()].map(({ look: [mat, col, shown], idx }) => {
    const now = new Map(), points = i => { if (!now.has(i)) now.set(i, now.size); return now.get(i); }, list = Uint32Array.from(idx, points), used = [...now.keys()];
    return { node: p.node, mat, col, shown, alone: same.size === 1, idx: list, pos: used.map(i => p.pos[i]), nor: used.map(i => p.nor[i]) };
  });
}

/** The fenders at the back keep every point: their bow is soft, and in low sun each missing one shows. */
const held = p => (/Body_carpaint/.test(p.node) ? Uint8Array.from(p.pos, ([x, y, z]) => +(Math.abs(x) > 0.66 && y > 0.45 && y < 1.12 && z < 2.1)) : null);

/** Fewer triangles, without moving a surface by more than a few millimetres. */
function fewer(p) {
  const share = first(KEEP, p.node) ?? 1, count = p.idx.length / 3;
  if (share === 1 || count < 60 || p.shown || p.mat === GLASS || p.mat === TAIL || p.mat === LIGHT) return p.idx;
  const flat = Float32Array.from(p.pos.flat());
  const [less, error] = ROUGH.test(p.node) ? MeshoptSimplifier.simplifySloppy(p.idx, flat, 3, null, Math.round(count * share) * 3, 0.05) : MeshoptSimplifier.simplifyWithAttributes(p.idx, flat, 3, Float32Array.from(p.nor.flat()), 3, [1, 1, 1], held(p), Math.round(count * share) * 3, /WheelBrake|Subframe|Hub|arm|Swaybar|Tierod|Halfshaft|Shock|Spring|Diff|Exhaust\.|Fueltank/.test(p.node) ? 0.05 : /_lambert1_/.test(p.node) ? 0.04 : /Wheel|ExhaustTip|Badge|Sunvisor|Seats|Body_leather/.test(p.node) ? 0.02 : 0.008, p.alone ? [] : ['LockBorder']);
  if (process.argv.includes('--tell')) console.log(`  ${p.node}: ${count} to ${less.length / 3}, moved by up to ${(error * 100).toFixed(2)}%`);
  return less;
}

/** Triangles of a repeated pattern, cut where the pattern begins again. uv: of each point, 1 is one repeat. */
function tiled(p, uv) {
  const pos = [], nor = [], place = [], idx = [];
  for (let k = 0; k < p.idx.length; k += 3) {
    let list = [[0, 1, 2].map(j => { const i = p.idx[k + j]; return [...uv[i], ...p.pos[i], ...p.nor[i]]; })];
    for (const a of [0, 1]) {
      list = list.flatMap(shape => {
        const from = Math.floor(Math.min(...shape.map(q => q[a])) + 1e-6), to = Math.ceil(Math.max(...shape.map(q => q[a])) - 1e-6), rows = [];
        for (let r = from; r < Math.max(to, from + 1); r++) { const cut = side(side(shape, a, r, 1), a, r + 1, -1); if (cut.length > 2) rows.push(cut); }
        return rows;
      });
    }
    for (const shape of list) {
      const start = pos.length, base = [0, 1].map(a => Math.floor(Math.min(...shape.map(q => q[a])) + 1e-6));
      for (const q of shape) { place.push([q[0] - base[0], q[1] - base[1]]); pos.push(q.slice(2, 5)); nor.push(q.slice(5)); }
      for (let i = 2; i < shape.length; i++) idx.push(start, start + i - 1, start + i);
    }
  }
  return { ...p, pos, nor, uv: place, idx: Uint32Array.from(idx) };
}
/** The part of a shape where value a is on one side of an edge. */
function side(shape, a, edge, way) {
  const out = [], over = q => (q[a] - edge) * way >= 0;
  shape.forEach((q, i) => {
    const next = shape[(i + 1) % shape.length];
    if (over(q)) out.push(q);
    if (over(q) !== over(next)) { const t = (edge - q[a]) / (next[a] - q[a]); out.push(q.map((v, j) => v + (next[j] - v) * t)); }
  });
  return out;
}
/** Where the points of a piece are in the car's picture. */
function shown(p) {
  if (!p.shown) return p;
  const [, , , , size] = PLACES[p.shown], low = [0, 1].map(j => Math.min(...p.pos.map(q => q[j]))), high = [0, 1].map(j => Math.max(...p.pos.map(q => q[j])));
  if (size) return tiled(p, p.pos.map(([x, y]) => [-x / size, -y / size]));
  return { ...p, uv: p.pos.map(([x, y]) => [(high[0] - x) / (high[0] - low[0]), (high[1] - y) / (high[1] - low[1])]) };
}

function part(name, list, [cx, cy, cz]) {
  const all = { pos: [], nor: [], col: [], mat: [], uv: [], idx: [] };
  for (const p of list.map(shown)) {
    const from = all.mat.length, [px, py, pw, ph] = PLACES[p.shown] || [0, 0, 0, 0];
    p.pos.forEach((q, i) => {
      const [x, y, z] = place(q), [nx, ny, nz] = p.nor[i], l = Math.hypot(nx, ny, nz) || 1;
      all.pos.push(x - cx, y - cy, z - cz);
      all.nor.push(...[nz, ny, -nx].map(v => Math.round(v / l * 127)));
      all.col.push(...p.col.map(v => Math.round(v * 255)));
      all.mat.push(p.mat);
      all.uv.push(...(p.uv ? [px + p.uv[i][0] * pw, py + p.uv[i][1] * ph] : [0, 0]).map(v => Math.round(Math.min(1, Math.max(0, v)) * 65535)));
    });
    for (const i of fewer(p)) all.idx.push(from + i);
  }
  const sc = all.pos.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 32000, idx = Uint32Array.from(all.idx);
  return withPoints({ name, c: name === 'body' ? [cx, cy, cz] : [0, 0, 0], sc, pos: Int16Array.from(all.pos, v => Math.round(v / sc)), nor: Int8Array.from(all.nor), col: Uint8Array.from(all.col), mat: Uint8Array.from(all.mat), uv: Uint16Array.from(all.uv), idx }, idx);
}

/** A plain tyre as large as the file's, which has 34,000 triangles. The game puts its own on (render/tyre.js), measures it by this one, and shows this one far away. */
function plainTyre(list) {
  const points = list.flatMap(p => p.pos), span = j => [points.reduce((m, q) => Math.min(m, q[j]), 9), points.reduce((m, q) => Math.max(m, q[j]), -9)], [x0, x1] = span(0), [y0, y1] = span(1), [z0, z1] = span(2);
  const [cy, cz, r, half, cx] = [(y0 + y1) / 2, (z0 + z1) / 2, (y1 - y0) / 2, (x1 - x0) / 2, (x0 + x1) / 2], rim = r * 0.805, ROUND = 28;
  const across = [[-0.86, rim], [-1, (rim + r) / 2], [-0.93, r * 0.965], [-0.8, r], [0.8, r], [0.93, r * 0.965], [1, (rim + r) / 2], [0.86, rim]], pos = [], nor = [], idx = [];
  for (let i = 0; i <= ROUND; i++) {
    const a = i / ROUND * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    across.forEach(([u, d], k) => {
      const [before, after] = [across[Math.max(0, k - 1)], across[Math.min(across.length - 1, k + 1)]], along = (after[0] - before[0]) * half, up = after[1] - before[1], l = Math.hypot(along, up);
      pos.push([cx + u * half, cy + d * c, cz + d * s]);
      nor.push([-up / l, along / l * c, along / l * s]);
      if (i && k) { const n = i * across.length + k, m = n - across.length; idx.push(m - 1, m, n, m - 1, n, n - 1); }
    });
  }
  return { ...list[0], pos, nor, idx: Uint32Array.from(idx) };
}

/** The middle and radius of a round piece, in the game's units. */
function round(list) {
  const points = list.flatMap(p => p.pos).map(place), low = [0, 1, 2].map(j => points.reduce((m, q) => Math.min(m, q[j]), 99)), high = [0, 1, 2].map(j => points.reduce((m, q) => Math.max(m, q[j]), -99));
  return { x: (low[0] + high[0]) / 2, y: (low[1] + high[1]) / 2, z: (low[2] + high[2]) / 2, r: (high[1] - low[1]) / 2 };
}

await MeshoptSimplifier.ready;
/** The file's body is 3 cm wider than the car, and its front wheels stand out by twice that: they come in by as much as the body is too wide on each side. */
const NARROWER = 0.017, inward = p => (/Wheel\.Ft/.test(p.node) || (/WheelBrake/.test(p.node) && p.pos[0][2] > MIDDLE) ? { ...p, pos: p.pos.map(([x, y, z]) => [x - Math.sign(x) * NARROWER, y, z]) } : p);
/** The snake from the boot lid once more on the steering wheel, as on the real one, a little over half as large and leaning with the wheel. */
function onWheel(p) {
  const S = 0.5, TILT = 0.336, FACE = 2.4785, low = [0, 1, 2].map(j => Math.min(...p.pos.map(q => q[j]))), high = [0, 1, 2].map(j => Math.max(...p.pos.map(q => q[j]))), mid = low.map((v, j) => (v + high[j]) / 2);
  const own = p.nor.reduce((a, n) => a.map((v, j) => v + n[j]), [0, 0, 0]), away = Math.atan2(own[1], -own[2]), k = Math.cos(TILT - away), l = Math.sin(TILT - away); // it leans on the boot lid as well
  const lean = ([x, y, z]) => [x, y * k - z * l, z * k + y * l];
  return { ...p, node: 'GT500.Snake_leather_0', pos: p.pos.map(q => { const [x, y, z] = lean(q.map((v, j) => (v - mid[j]) * S)); return [HUB[0] + x, HUB[1] + y, FACE + z]; }), nor: p.nor.map(lean) };
}
const file = readPieces(process.argv[2]), snake = onWheel(file.find(p => /Badge\.Rr/.test(p.node))), pieces = [...file, snake].filter(p => !HIDDEN.test(p.node)).map(inward).flatMap(split);
const WHEELS = [['Ft.L', 1], ['Ft.R', 1], ['Bk.L', 0], ['Bk.R', 0]], turning = w => pieces.filter(p => p.node.startsWith(`GT500.Wheel.${w}`));
const wheels = WHEELS.map(([w, front]) => ({ ...round(turning(w).filter(p => /_tire_/.test(p.node))), front }));
/** The brakes' names are the wrong way round in the file: a caliper belongs to the wheel it is next to. */
const caliper = i => pieces.filter(p => /WheelBrake/.test(p.node)).filter(p => { const { x, z } = round([p]); return Math.abs(x - wheels[i].x) < 4 && z * wheels[i].z > 0; });
const isTyre = p => /_tire_/.test(p.node), isDisc = p => /Wheel\..*_plate_/.test(p.node);
const body = pieces.filter(p => !/Wheel/.test(p.node)), points = body.flatMap(p => p.pos).map(place), reach = j => [points.reduce((m, q) => Math.min(m, q[j]), 99), points.reduce((m, q) => Math.max(m, q[j]), -99)];
const [back, nose] = reach(0), [, top] = reach(1), wide = body.filter(p => !/Mirror/.test(p.node)).flatMap(p => p.pos).reduce((m, q) => Math.max(m, Math.abs(q[0])), 0) * 2 * K;
const dims = { len: nose - back, wid: wide, h: top };
console.log(dims, wheels, `middle off by ${((nose + back) / 2).toFixed(2)}`);
const parts = [
  smoothGlass(part('body', body, [0, 7, 0])),
  ...wheels.map((w, i) => part(`wheel${i}`, [...turning(WHEELS[i][0]).filter(p => !isDisc(p) && !isTyre(p)), plainTyre(turning(WHEELS[i][0]).filter(isTyre))], [w.x, w.y, w.z])),
  ...wheels.map((w, i) => part(`cal${i}`, [...caliper(i), ...turning(WHEELS[i][0]).filter(isDisc)], [w.x, w.y, w.z])),
];
const browser = await chromium.launch(), picture = await drawPicture(await browser.newPage());
await browser.close();
for (const p of parts) console.log(`  ${p.name}: ${p.idx.length / 3} triangles`);
writeCar(ID, { dims, wheels, parts, picture });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');
