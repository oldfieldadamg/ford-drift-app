// Makes the BMW 525i (E34, 1990) for the game from Xico CGI's own model: app/data/models/bmw_525i_e34_1990.* (the car), its small copy, and app/data/cabins/bmw_525i_e34_1990.*
// (the inside at full detail, only what the driver can see; the game loads it when the camera moves to the driver's seat).
//   node tools/bmw-525i.mjs bmw_525i.glb && node tools/car-shade.mjs bmw_525i_e34_1990 bmw_525i_e34_1990-cabin
// The file (20.5 MB) is not in the repo. "BMW 525i" by Xico CGI, CC BY 4.0: https://sketchfab.com/3d-models/bmw-525i-0f017b95016c40b9838d2e6924252137
// What is ours: colours and materials, the front wheels pointing straight ahead, and inside everything but seats, wheel, dash and lining (tools/bmw/). Sources: docs/bmw-525i.md.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { fittings, INK, REAL, TAN, WHEEL } from './bmw/fittings.mjs';
import { drawPicture, drawPlate, PLACES } from './bmw/picture.mjs';
import { surface } from './bmw/surface.mjs';
import { readGlb } from './glb-full.mjs';
import { CLOTH, GLASS, LIGHT, METAL, PAINT, PICTURE, PLAIN, TAIL, K as METRE, assemble, box, chunky, cut, moved, only, ready, roundTyre, seenOnly, thin } from './detailed-car.mjs';
import { cut as cutAlong, round as turnedPiece, stand } from './gt40/kit.mjs';
import { TILES } from '../app/src/core/cloth-kinds.js';
import { writeCabin, writeCar } from './write-car.mjs';

const ID = 'bmw_525i_e34_1990', TELL = process.argv.includes('--tell');
await ready;
const file = readGlb(process.argv[2]), browser = await chromium.launch(), page = await browser.newPage();

// The file is in metres, x to the left, y up, z forward, and 7% smaller than the car. The game wants x forward, y up, z to the right. Its tyres are 4 cm too low for 205/65R15 (647.5 mm): TYRE makes them larger around their middle, and the car stands on them.
const K = METRE * REAL, MIDDLE = 1.1585, TYRE = 0.3238 / REAL / 0.28, DOWN = 0.28 * (1 - TYRE), place = (x, y, z) => [(x - MIDDLE) * K, (y - DOWN) * K, z * K], turned = (x, y, z) => [z, y, -x];
const EYE = [0.36, 1.05, 1.02]; // the driver's, in the file

const col = (r, g = r, b = r) => [r, g, b];
const BLACK = { mat: PLAIN, col: col(0.05) }, RUBBER = { mat: PLAIN, col: col(0.07) }, CHROME = { mat: METAL, col: col(0.78) }, PANE = { mat: GLASS, col: col(0.1) }, SKIN = { mat: PAINT, col: col(1) };
const AMBER = { mat: LIGHT, col: [0.95, 0.42, 0.04] }, LAMP = { mat: LIGHT, col: [1, 0.98, 0.93] }, RED = { mat: TAIL, col: [0.85, 0.05, 0.04] };

const near = (z, a, b) => z > a && z < b, side = x => (x > 0 ? 'l' : 'r');
/** Which part that opens a loose piece of the skin belongs to. In the file's places. */
function panelOf({ low, high, mid: [x, y, z], size }) {
  const out = Math.abs(x);
  if (low[2] > 1.9 && high[2] < 3.29 && low[1] > 0.6 && (size[0] > 1.2 || size[0] < 0.1 && out < 0.06 && y > 0.75)) return 'hood';
  if (high[2] < -0.3 && low[1] > 0.525 && high[0] < 0.62 && low[0] > -0.62 && z < -0.6) return 'trunk';
  if (out < 0.5 || low[1] < 0.225 || size[0] > 0.3 && size[2] < 1.5) return undefined;
  if (near(z, 0.97, 1.96) && low[2] > 0.88) return `door_${side(x)}`;
  if (near(z, 0.02, 1.06) && low[2] > 0.0 && high[2] < 1.08) return `door_r${side(x)}`;
  return undefined;
}
/** The chrome around the windows runs over both doors. */
const window = b => (b.size[2] > 1.5 && Math.abs(b.mid[0]) > 0.5 && b.low[1] > 0.7 ? ({ c }) => ({ ...CHROME, panel: `door_${c[2] > 0.975 ? '' : 'r'}${side(c[0])}` }) : undefined);
const on = look => b => ({ ...look, panel: panelOf(b) });

/** What becomes of each piece of the file, by its material. */
const LOOKS = {
  carpaint: on(SKIN), black: on(BLACK), chrome: b => window(b) || on(CHROME)(b), metal: on(CHROME), mattemetal: b => (b.mid[2] < -0.5 || b.mid[2] > 3 ? on({ mat: METAL, col: col(0.45) })(b) : on(CHROME)(b)),
  exhaust: () => ({ mat: METAL, col: col(0.3, 0.29, 0.28) }), mirror: b => ({ ...CHROME, col: col(0.8, 0.8, 0.82), name: 'mirror', panel: b.mid[2] > 1.6 ? `door_${side(b.mid[0])}` : undefined }), windowglass: on(PANE),
  'Material.001': () => ({ mat: METAL, col: col(0.12) }), orangeglass: b => (b.mid[2] > 0 ? AMBER : { mat: METAL, col: [0.86, 0.36, 0.03] }), clearglass: on(PANE), redglass: on(RED), white: on({ mat: METAL, col: col(0.88) }), blue: on({ mat: METAL, col: [0.1, 0.32, 0.62] }),
  darkglass: () => LAMP, front_lights: () => LAMP, fog_lights: () => LAMP,
};
const SMALL = /reverse_lights|blinker|brake_lights|back_lights/; // bulbs behind coloured glass, which is not clear in the game

/** All that stands still, and the inside. A wheel's emblem in the middle of the steering wheel makes room for ours, which is like the photos: black, with the airbag under it. */
const HUB = b => Math.abs(b.mid[0] - 0.355) < 0.06 && near(b.mid[2], 1.5, 1.7) && near(b.mid[1], 0.7, 0.83);
const solid = file.pieces.filter(p => /^body/.test(p.node) && p.material !== 'interior' && !SMALL.test(p.material)).flatMap(p => { const look = LOOKS[p.material]; if (!look) throw new Error(`no look for ${p.material}`); return cut(p, b => { if (HUB(b)) return null; const l = look(b); return typeof l === 'function' ? l : { ...l, part: 'body' }; }); }).map(b => ({ ...b, part: 'body', node: b.node.replace(/^body.002_/, '') }));

// ---- The inside: the model's own parts, each with its material, and the fittings on them.
const inside = file.pieces.find(p => p.material === 'interior'), model = surface(inside);
const LEATHER = { mat: CLOTH.leather, col: [0.62, 0.5, 0.39] }, TRIM = { mat: CLOTH.leather, col: TAN }, GRAIN = { mat: CLOTH.leather, col: INK }, RUG = { mat: CLOTH.rug, col: [0.62, 0.53, 0.39] }, LINING = { mat: CLOTH.suede, col: [0.86, 0.78, 0.67] }, POST = { mat: METAL, col: col(0.6) };
const LOOK_OF = { 1: LEATHER, 3: GRAIN, 4: LEATHER, 5: LEATHER, 6: LEATHER, 7: GRAIN, 8: LEATHER, 9: LEATHER, 10: GRAIN, 11: LEATHER, 12: LEATHER, 13: LEATHER, 14: LEATHER, 15: BLACK, 16: BLACK, 17: TRIM, 18: TRIM, 19: TRIM, 20: TRIM, 21: GRAIN, 22: BLACK, 23: POST, 24: POST, 25: POST, 26: POST, 27: TRIM, 28: BLACK, 29: BLACK, 30: TRIM };
const lists = b => ({ ...b, pos: threes(b.pos), nor: threes(b.nor), uv: undefined }), threes = a => Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);
const flat = b => ({ ...b, pos: Float32Array.from(b.pos.flat()), nor: Float32Array.from(b.nor.flat()), uv: b.uv ? Float32Array.from(b.uv.flat()) : new Float32Array(b.pos.length * 2) });
const shell = i => ({ ...only({ node: `inside ${i}`, pos: inside.pos, nor: inside.nor }, model.parts[i]), part: i === 3 || i === 7 ? 'steer' : 'body' });
/** Cuts a piece along f = 0: [below, above], each with its look. */
const halves = (b, f, low, high) => { const [a, c] = cutAlong(b, f); return [low && { ...a, ...low }, high && { ...c, ...high }].filter(p => p?.idx.length); };
function lining() { // floor, footwell, roof, pillars and doors are one skin in the file
  let rest = [{ ...lists(shell(2)), ...TRIM }];
  const take = (look, ...sides) => { rest = rest.flatMap(b => { if (b.done) return [b]; const out = []; let now = b; for (const f of sides) { const [a, c] = cutAlong(now, f); if (a.idx.length) out.push(a); now = c; if (!now.idx.length) return out; } return [...out, { ...now, ...look, done: true }]; }); };
  take(RUG, ([, y]) => 0.262 - y);
  take(RUG, ([, y, z]) => Math.min(0.56 - y, z - 1.9));
  take(RUG, ([, y, z]) => Math.min(0.9 - y, 0.05 - z, y - 0.8));
  take(LINING, ([, y]) => y - 1.172);
  take(GRAIN, ([x]) => Math.abs(x) - 0.6, ([, y]) => y - 0.72, ([, y]) => 0.856 - y, ([, , z]) => z - 0.42, ([, , z]) => 1.955 - z, ([, , z]) => Math.max(z - 1.035, 0.92 - z));
  return rest.map(flat);
}
const dash = () => { const [low, high] = [cutAlong(lists(shell(0)), ([, y, z]) => Math.min(y - 0.7455, z - 1.6))][0]; return [{ ...low, ...TRIM }, { ...high, ...GRAIN }].map(flat); };
const fitted = fittings(model.hit), flatten = part => p => ({ ...flat(p), part, fitting: true, shown: p.shown });
const cabinBits = [...dash(), ...lining(), ...Object.entries(LOOK_OF).map(([i, look]) => ({ ...shell(+i), uv: undefined, ...look })), ...fitted.body.map(flatten('body')), ...fitted.steer.map(flatten('steer'))].map(b => ({ ...b, inner: true, uv: b.uv || new Float32Array(b.pos.length / 3 * 2) }));
/** The parts of a door's lining open with the door. */
const doorway = b => { if (!/^door|handle$|opener|arm rest/.test(b.node) || b.node === 'handle' && Math.abs(box(b.pos).mid[0]) < 0.5) return undefined; const { mid } = box(b.pos); return `door_${mid[2] > 0.96 ? '' : 'r'}${side(mid[0])}`; };
/** Dark walls before and behind the cabin: the file has neither an engine nor a trunk, and the backs of the tan lining showed through the grille and under the lid. */
const wall = (z, way, wide, low, high) => ({ node: 'wall', ...BLACK, col: col(0.02), part: 'body', pos: Float32Array.from([[-1, low], [1, low], [1, high], [-1, high]].flatMap(([x, y]) => [x * wide, y, z])), nor: Float32Array.from([0, 1, 2, 3].flatMap(() => [0, 0, way])), uv: new Float32Array(8), idx: way > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2] });
const swing = b => moved(b, turned, turned), steady = [...solid, wall(2.14, 1, 0.72, 0.2, 0.79), wall(-0.53, -1, 0.66, 0.24, 0.8), ...cabinBits.map(b => ({ ...b, panel: doorway(b) }))].map(swing);

// ---- Wheels: the front ones are turned in the file, so all four come from the back axle.
const FRONT = 2.561, TRACK = -0.0132; // the real car is 25 mm narrower in front than at the back
const WHEELS = [[FRONT, 'l', 1], [FRONT, 'r', 1], [0, 'l', 0], [0, 'r', 0]], RIM = { rim: { mat: METAL, col: col(0.62, 0.63, 0.64) }, chrome: CHROME, white: { mat: METAL, col: col(0.88) }, blue: { mat: METAL, col: [0.1, 0.32, 0.62] }, black: BLACK, tire: RUBBER, brakedisk: { mat: METAL, col: col(0.33) } };
const wheelBits = ([ahead, s, front]) => file.pieces.filter(p => new RegExp(`^(rim_f|brakesupport_f)_${s}(_nipel)?\\.001_`).test(p.node)).map(p => { const name = p.node.match(/001_(\w+?)_0/)[1], still = /support|brakedisk/.test(p.node); return { ...swing(moved({ node: p.node, pos: p.pos, nor: p.nor, idx: p.idx, uv: new Float32Array(p.pos.length / 3 * 2), ...(/support/.test(p.node) ? { mat: METAL, col: col(0.2) } : RIM[name]) }, (x, y, z) => [x + (front ? TRACK * (s === 'l' ? 1 : -1) : 0), y, z + ahead], (...n) => n)), still, name }; });
const wheelSets = WHEELS.map(set => wheelBits(set).map(b => (b.name === 'tire' ? moved(b, (x, y, z) => [set[0] + (x - set[0]) * TYRE, 0.28 + (y - 0.28) * TYRE, z], (...n) => n) : b)));

// ---- The car from outside: what nobody can see from there goes, the inside gets fewer triangles and plain colours.
const plates = [['front', [0.292, 0.36, 3.34], [0, 0, 1]], ['back', [0, 0.632, -0.957], [0, 0, -1]]];
const around = v => {
  for (const [up, n, far] of [[-10, 12, 7], [6, 16, 6], [22, 16, 6], [45, 10, 6], [78, 4, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = up * Math.PI / 180; v.sees([MIDDLE + far * Math.cos(u) * Math.cos(a), 0.5 + far * Math.sin(u), far * Math.cos(u) * Math.sin(a)], [MIDDLE, 0.55, 0], 48, 1500); }
  for (const s of [-1, 1]) for (const [x, y] of [[1.6, 1.25], [0.9, 1.25], [0.3, 1.3]]) v.sees([x, y, s * 1.6], [1.1, 0.7, 0], 60, 1100);
  for (const [x, y] of [[3.0, 1.5], [-1.2, 1.5]]) for (const z of [-0.5, 0.5]) v.sees([x, y, z], [1.1, 0.7, 0], 60, 1100);
};
const KEEP = [[/carpaint/, 0.4, 0.0009], [/windowglass/, 0.25, 0.0015], [/clearglass/, 0.06, 0.008], [/redglass/, 0.09, 0.002], [/orangeglass/, 0.1, 0.002], [/mattemetal/, 0.1, 0.003], [/chrome/, 0.2, 0.002], [/^black/, 0.11, 0.004], [/fog_|front_|darkglass/, 0.15, 0.002], [/exhaust/, 0.2, 0.003], [/white|blue|metal|mirror|Material/, 0.4, 0.001], [/^inside 2$/, 0.6, 0.003], [/^inside/, 0.24, 0.006], [/./, 0.18, 0.004]];
const LEFT_OUT = /lines|pedals|mats|dots|badge|lamp|visor|grille|buttons|buckle|levers/;
const plainer = b => (b.inner ? { ...b, mat: b.mat >= CLOTH.leather ? PLAIN : b.mat === PICTURE ? PLAIN : b.mat, col: b.mat === CLOTH.leather || b.mat === CLOTH.rug ? b.col.map(v => v * 0.92) : b.col, shown: undefined, tiles: false } : b);
const slim = b => { const [, share, error] = KEEP.find(([re]) => re.test(b.node)); return thin(b, share, { error, hold: b.mat === PAINT }); };
const outer = seenOnly(steady.filter(b => !(b.fitting && LEFT_OUT.test(b.node))), around, { always: b => b.mat === PAINT }).map(b => (b.inner && b.fitting ? chunky(b, 0.02) : b)).filter(Boolean).map(slim).map(plainer);
const tell = (name, list) => { const by = {}; for (const b of list) by[b.node] = (by[b.node] || 0) + b.idx.length / 3; if (TELL) console.log(`${name}: ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, n]) => `${k} ${n}`).join(', ')}`); };
tell('body', outer);

const round = list => { const { low, high } = box(Float32Array.from(list.flatMap(b => Array.from(b.pos)))), a = place(...low), b = place(...high); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: (b[1] - a[1]) / 2 }; };
const wheels = wheelSets.map((set, i) => ({ ...round(set.filter(b => b.name === 'tire')), front: WHEELS[i][2] }));
const ROLL = { rim: [0.13, 0.0022], tire: [1, 0], brakedisk: [0.2, 0.003], black: [0.14, 0.003], chrome: [0.12, 0.003], white: [0.25, 0.001], blue: [0.5, 0.001] };
const rolling = wheelSets.map(set => set.filter(b => !b.still).map(b => (b.name === 'tire' ? roundTyre(b, 0.634) : thin(b, ROLL[b.name][0], { error: ROLL[b.name][1] })))), still = wheelSets.map(set => set.filter(b => b.still).map(b => thin(b, 0.2, { error: 0.003 })));
tell('wheel', rolling[0]); tell('brake', still[0]);
const plateBits = plates.map(([name, [, y, z], n]) => { const w = 0.283 / 2, h = 0.141 / 2, s = n[2]; return swing({ node: 'plate', mat: PICTURE, col: col(0.05), shown: 'plate', panel: name === 'back' ? 'trunk' : undefined, pos: Float32Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => [u * w * s, y + v * h, z])), nor: Float32Array.from([n, n, n, n].flat()), uv: Float32Array.from([0, 1, 1, 1, 1, 0, 0, 0]), idx: Uint32Array.from([0, 1, 2, 0, 2, 3]) }); });
const parts = [], { part: body, panels } = assemble('body', [...outer, ...plateBits], place, [0, 7, 0]);
parts.push(body);
wheels.forEach((w, i) => parts.push(assemble(`wheel${i}`, rolling[i], place, [w.x, w.y, w.z]).part));
wheels.forEach((w, i) => parts.push(assemble(`cal${i}`, still[i], place, [w.x, w.y, w.z]).part));
const skin = box(Float32Array.from(steady.filter(b => b.mat === PAINT && /^carpaint/.test(b.node)).flatMap(b => Array.from(b.pos)))), dims = { len: skin.size[0] * K, wid: 1.751 * METRE, h: (skin.high[1] - DOWN) * K };

/** Two points on the axis of each part that opens, and how far, in the file's places. Set by eye, after photos of the car with its doors, hood and trunk open. */
const HINGES = { hood: [[[-1, 0.8, 1.99], [1, 0.8, 1.99]], -1.1], trunk: [[[-1, 0.9, -0.42], [1, 0.9, -0.42]], 1.25] };
for (const [name, x, z] of [['door_l', 0.74, 1.94], ['door_r', -0.74, 1.94], ['door_rl', 0.745, 1.02], ['door_rr', -0.745, 1.02]]) HINGES[name] = [[[x, 0, z], [x, 1, z]], x > 0 ? 1.15 : -1.15];
const list = Object.entries(panels).map(([name, [from, to]]) => ({ name, from, to, hinge: HINGES[name][0].map(p => place(...turned(...p)).map(v => +v.toFixed(3))), open: HINGES[name][1] }));
console.log(dims, wheels.map(w => Object.values(w).map(v => +v.toFixed(2)).join()), list.map(p => `${p.name} ${p.to - p.from}`).join(', '), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'total', parts.reduce((n, p) => n + p.idx.length / 3, 0));
const pictures = { outside: await drawPlate(page), cabin: await drawPicture(page) };
await browser.close();
writeCar(ID, { dims, wheels, parts, panels: list, picture: pictures.outside, lined: true });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
if (fs.existsSync(settings)) fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');

// ---- The cabin: only what can be seen from the driver's seat, 6 inches up or down, with fine surfaces.
const HEADS = [-0.14, -0.07, 0, 0.07, 0.12].map(up => turned(EYE[0], EYE[1] + up, EYE[2]));
/** The panel of the gauges, 29 x 14.7 cm in the file: low left and high right of it, and how it leans back. */
const DIALS = { x: [0.4945, 0.2045], y: [0.7565, 0.9035], z: 1.7665, lean: 0.075 };
/** Not a rectangle: the upper corners would stand out above the round hood. The outline follows the grey plate in gauge-bmw.js. */
const dials = () => {
  const { x, y, z, lean } = DIALS, at = (u, v) => [x[0] + (x[1] - x[0]) * u, y[0] + (y[1] - y[0]) * v, z + (y[1] - y[0]) * v * lean];
  const arch = Array.from({ length: 25 }, (_, i) => { const u = i / 24, k = Math.abs(u - 0.5) * 2; return [u, 1 - 0.045 - 0.13 * k ** 2 - 0.4 * k ** 6]; }), edge = [[1, 0], ...arch.reverse(), [0, 0]], mid = [0.5, 0.4], q = [mid, ...edge];
  return swing({ node: 'dials', mat: PICTURE, col: col(0.02), shown: 'gauges', part: 'gauges', pos: Float32Array.from(q.flatMap(p => at(...p))), nor: Float32Array.from(q.flatMap(() => [0, 0, -1])), uv: Float32Array.from(q.flat()), idx: Array.from({ length: edge.length }, (_, i) => [0, 1 + i, 1 + (i + 1) % edge.length]).flat() });
};
/** The two knobs at the lower corners of the gauges. */
const knobs = () => [0.175, 0.823].map(u => { const { x, y, z } = DIALS, at = stand([x[0] + (x[1] - x[0]) * u, y[0] + (y[1] - y[0]) * 0.2, z], [0, 0.07, -1]); return swing({ ...flat(turnedPiece('knobs', [PLAIN, col(0.05)], at, [[0.0052, 0], [0.0052, 0.011], [0.0042, 0.0125], [0, 0.0125]], 18)), part: 'body' }); });
/** How many metres of the real thing one repeat of a pattern covers. */
const REPEAT = { [CLOTH.leather]: 0.108, [CLOTH.rug]: 0.08, [CLOTH.suede]: 0.09, [CLOTH.belt]: 0.044 };
/** The pattern of its material laid on from the nearest of three sides. */
function clothed(b) {
  const wide = REPEAT[b.mat];
  if (!wide) return [b];
  const sides = [[], [], []], p = i => [b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]];
  for (let t = 0; t < b.idx.length; t += 3) { const [q, r, s] = [0, 1, 2].map(j => p(b.idx[t + j])), e = r.map((v, j) => v - q[j]), f = s.map((v, j) => v - q[j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]].map(Math.abs); sides[n.indexOf(Math.max(...n))].push(b.idx[t], b.idx[t + 1], b.idx[t + 2]); }
  return sides.flatMap((idx, a) => { if (!idx.length) return []; const c = only(b, idx), [u, v] = [[2, 1], [0, 2], [0, 1]][a], { low } = box(c.pos), from = k => Math.floor(low[k] * REAL / wide); return [{ ...c, tiles: true, uv: Float32Array.from({ length: c.pos.length / 3 * 2 }, (_, i) => { const k = i % 2 ? v : u; return (c.pos[(i >> 1) * 3 + k] * REAL / wide - from(k)) / TILES; }) }]; });
}
const shown = b => { const at = PLACES[b.shown]; return at ? { ...b, uv: b.uv.map((v, i) => at[i % 2] + at[2 + i % 2] * Math.min(1, Math.max(0, v))) } : b; };
const mirror = b => (b.name === 'mirror' ? { ...b, part: Math.abs(box(b.pos).mid[2]) < 0.4 ? 'mirror_rear' : box(b.pos).mid[2] < 0 ? 'mirror_l' : 'mirror_r' } : b);
const seen = [...seenOnly(steady.map(mirror), v => HEADS.forEach(h => v.around(h, 1500))).map(b => (b.inner ? b.fitting ? b : thin(b, 0.9, { error: 0.0004 }) : thin(b, 0.3, { error: 0.0008, hold: b.mat === PAINT }))).map(b => (b.inner ? shown(b) : { ...b, shown: undefined })).flatMap(clothed), dials(), ...knobs()];
tell('cabin', seen);
const hub = turned(...WHEEL.at), CENTRE = turned(0, 0.6, 1.7);
const cabin = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const bits = seen.filter(b => (name === 'cabin' ? b.part === 'body' : b.part === name)).map(b => ({ ...b, panel: undefined })), c = place(...(name === 'steer' ? hub : CENTRE)); return { ...assemble(name, bits, place, c).part, c }; });
console.log(cabin.map(p => `${p.name} ${p.idx.length / 3}`).join(', '));
writeCabin(ID, { eye: place(...turned(...EYE)), wheel: { at: place(...hub), axis: [Math.cos(WHEEL.tilt), -Math.sin(WHEEL.tilt), 0] }, anchor: place(...turned(0, 1.08, 1.53)), parts: cabin, picture: pictures.cabin });
