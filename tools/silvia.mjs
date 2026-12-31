// Makes the Nissan Silvia S13 (K's, 1992) for the game: app/data/models/nissan_silvia_s13_1992.* (the car), its small copy, and app/data/cabins/nissan_silvia_s13_1992.*
// (the inside at full detail, only what the driver can see; the game loads it when the camera moves to the driver's seat).
//   python3 tools/silvia/from-blend.py S13_SFab_v12.blend silvia.json      (needs Blender's module, see there)
//   node tools/silvia.mjs silvia.json && node tools/car-shade.mjs nissan_silvia_s13_1992 nissan_silvia_s13_1992-cabin
// The .blend (3.7 MB, zipped) is not in the repo. "1992 Nissan Silvia S13" by bagged_ls, CC BY 4.0: https://sketchfab.com/3d-models/1992-nissan-silvia-s13-6fa8f1948f954e3b980b5e96f203815a
// What is ours: finer curves, colours and materials, the prints outside, the whole inside (tools/silvia/cabin.mjs), doors and lids as pieces of their own. Sources: docs/silvia-s13.md.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { CLOTH, K, METAL, PAINT, PLAIN, PICTURE, assemble, box, chunky, moved, only, ready, roundTyre, seenOnly, thin } from './detailed-car.mjs';
import { CLOTH_FROM, TILES } from '../app/src/core/cloth-kinds.js';
import { fuelDoor, isWheel, looks, wheelLook } from './silvia/outside.mjs';
import { OUTSIDE, drawOutside } from './silvia/plates.mjs';
import { drawInside, PLACES } from './silvia/picture.mjs';
import { writeCabin, writeCar } from './write-car.mjs';

const ID = 'nissan_silvia_s13_1992', TELL = process.argv.includes('--tell'), BARE = process.argv.includes('--bare'), WHOLE = process.argv.includes('--whole'); // --whole: a cabin to look at from every seat, too large for the game
await ready;
const file = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), browser = await chromium.launch(), page = await browser.newPage();

// The file has the real car's size (wheelbase 2.475 m), x to the left, y up, z forward. The game wants x forward, y up, z to the right. Its wheels stand 23 mm closer together than the real ones (1,465 and 1,460 mm).
const MIDDLE = -0.055, WIDER = 0.0115, place = (x, y, z) => [(x - MIDDLE) * K, y * K, z * K], turned = (x, y, z) => [z, y, -x], swing = b => moved(b, turned, turned);
const col = (r, g = r, b = r) => [r, g, b];
const flat = p => ({ ...p, pos: Float32Array.from(p.pos.flat()), nor: Float32Array.from(p.nor.flat()), uv: p.uv ? Float32Array.from(p.uv.flat()) : new Float32Array(p.pos.length * 2), idx: Uint32Array.from(p.idx) });
/** The place of a print in the whole picture. */
const shown = (b, places) => { const at = places[b.shown]; return at ? { ...b, uv: b.uv.map((v, i) => at[i % 2] + at[2 + i % 2] * Math.min(1, Math.max(0, v))) } : b; };

const pieces = file.filter(p => !isWheel(p)).flatMap(looks).filter(p => p.idx.length), skin = [...pieces, ...fuelDoor(pieces)].map(flat);
/** Dark walls before and behind the cabin: the file has neither an engine nor a trunk. */
const wall = (z, way, wide, low, high) => ({ node: 'wall', mat: PLAIN, col: col(0.02), pos: Float32Array.from([[-1, low], [1, low], [1, high], [-1, high]].flatMap(([x, y]) => [x * wide, y, z])), nor: Float32Array.from([0, 1, 2, 3].flatMap(() => [0, 0, way])), uv: new Float32Array(8), idx: Uint32Array.from(way > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) });
const inside = BARE ? { body: [], steer: [] } : (await import('./silvia/cabin.mjs')).cabin(file);
const side = x => (x > 0 ? 'l' : 'r');
const lining = (list, part) => list.map(p => ({ ...flat(p), part, inner: true, panel: p.door ? `door_${side(box(Float32Array.from(p.pos.flat())).mid[0])}` : undefined }));
const steady = [...skin.map(b => ({ ...b, part: 'body' })), wall(0.95, 1, 0.7, 0.25, 0.78), wall(-1.7, -1, 0.62, 0.3, 0.8), ...lining(inside.body, 'body'), ...lining(inside.steer, 'steer')].map(swing);

// ---- Wheels.
const WHEELS = [[1, 1], [1, -1], [-1, 1], [-1, -1]]; // [front or back, left or right]
const wheelSets = WHEELS.map(([z, x]) => file.filter(p => isWheel(p) && Math.sign(p.pos[0][2]) === z && Math.sign(p.pos[0][0]) === x).map(p => swing(moved(flat(wheelLook(p)), (a, b, c) => [a + x * WIDER, b + 0.0005, c], (...n) => n))));

// ---- The car from outside: what nobody can see from there goes, the inside gets fewer triangles and plain colours.
const around = v => {
  for (const [up, n, far] of [[-10, 12, 7], [6, 16, 6], [22, 16, 6], [45, 10, 6], [78, 4, 6]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = up * Math.PI / 180; v.sees([MIDDLE + far * Math.cos(u) * Math.cos(a), 0.5 + far * Math.sin(u), far * Math.cos(u) * Math.sin(a)], [MIDDLE, 0.55, 0], 48, 1500); }
  for (const s of [-1, 1]) for (const [x, y] of [[0.5, 1.35], [-0.2, 1.3], [-0.9, 1.3]]) v.sees([x, y, s * 1.7], [-0.3, 0.75, 0], 60, 1100);
  for (const [x, y] of [[2.0, 1.6], [-2.4, 1.6]]) for (const z of [-0.5, 0.5]) v.sees([x, y, z], [-0.2, 0.75, 0], 60, 1100);
};
/** By node: the share of its triangles that stays, and how far a surface may move. */
const KEEP = [[/^Body|^RearBumper/, 0.62, 0.0007], [/^Transparent/, 0.6, 0.0006], [/^Misc/, 0.45, 0.0008], [/^Logo/, 0.4, 0.0005], [/^Wiper/, 0.5, 0.001], [/^Grille|^Plate|^wall/, 1, 0], [/./, 0.3, 0.004]];
const FINE = /stitch|mark|button|pedal|lines|print|mats|dots|buckle|lever|slats|screw/;
const plainer = b => (b.inner ? { ...b, mat: b.mat >= CLOTH_FROM || b.mat === PICTURE ? PLAIN : b.mat, col: b.col.map(v => v * (b.mat >= CLOTH_FROM ? 0.9 : 1)), shown: undefined, tiles: false } : shown(b, OUTSIDE));
const slim = b => { const [, share, error] = KEEP.find(([re]) => re.test(b.inner ? 'inside' : b.node)); return thin(b, share, { error, hold: b.mat === PAINT || !!b.panel && !b.inner }); };
const outer = seenOnly(steady.filter(b => !(b.inner && FINE.test(b.node))), around, { always: b => b.mat === PAINT }).map(b => (b.inner ? chunky(b, 0.02) : b)).filter(Boolean).map(slim).map(plainer);
const tell = (name, list) => { const by = {}; for (const b of list) by[`${b.node} ${b.mat}`] = (by[`${b.node} ${b.mat}`] || 0) + b.idx.length / 3; if (TELL) console.log(`${name}: ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 34).map(([k, n]) => `${k} ${n}`).join(', ')}`); };
tell('body', outer);

const round = list => { const { low, high } = box(Float32Array.from(list.flatMap(b => Array.from(b.pos)))), a = place(...low), b = place(...high); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: (b[1] - a[1]) / 2 }; };
const wheels = wheelSets.map((set, i) => ({ ...round(set.filter(b => b.name === 'tyre')), front: +(WHEELS[i][0] > 0) }));
const rolling = wheelSets.map(set => set.filter(b => !b.still).map(b => (b.name === 'tyre' ? roundTyre(b, 0.66) : b.name === 'rim' ? thin(b, 0.6, { error: 0.0007 }) : thin(b, 0.5, { error: 0.001 })))), still = wheelSets.map(set => set.filter(b => b.still).map(b => thin(b, 0.4, { error: 0.001 })));
tell('wheel', rolling[0]); tell('brake', still[0]);
const parts = [], { part: body, panels } = assemble('body', outer, place, [0, 7, 0]);
parts.push(body);
wheels.forEach((w, i) => parts.push(assemble(`wheel${i}`, rolling[i], place, [w.x, w.y, w.z]).part));
wheels.forEach((w, i) => parts.push(assemble(`cal${i}`, still[i], place, [w.x, w.y, w.z]).part));
const shell = box(Float32Array.from(steady.filter(b => !b.inner && b.node !== 'Plate').flatMap(b => Array.from(b.pos)))), dims = { len: shell.size[0] * K, wid: 1.69 * K, h: shell.high[1] * K };

/** Two points on the axis of each part that opens, and how far, in the file's places. By eye, after photos of the car with its doors, hood and trunk open. */
const HINGES = { hood: [[[-1, 0.8, 0.86], [1, 0.8, 0.86]], -1.0], trunk: [[[-1, 0.86, -1.6], [1, 0.86, -1.6]], 1.3], door_l: [[[0.77, 0, 0.63], [0.77, 1, 0.63]], 1.15], door_r: [[[-0.77, 0, 0.63], [-0.77, 1, 0.63]], -1.15] };
const list = Object.entries(panels).map(([name, [from, to]]) => ({ name, from, to, hinge: HINGES[name][0].map(p => place(...turned(...p)).map(v => +v.toFixed(3))), open: HINGES[name][1] }));
console.log(dims, wheels.map(w => Object.values(w).map(v => +v.toFixed(2)).join()), list.map(p => `${p.name} ${p.to - p.from}`).join(', '), parts.map(p => `${p.name} ${p.idx.length / 3}`).join(', '), 'total', parts.reduce((n, p) => n + p.idx.length / 3, 0));
writeCar(ID, { dims, wheels, parts, panels: list, picture: await drawOutside(page), lined: true });
const settings = new URL(`../app/data/cars/${ID}.json`, import.meta.url); // the driving counts with the same size and wheels
if (fs.existsSync(settings)) fs.writeFileSync(settings, JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), dims, mesh: { wheels } }) + '\n');
const print = BARE ? null : await drawInside(page);
await browser.close();
if (BARE) process.exit();

// ---- The cabin: only what can be seen from the driver's seat, 6 inches up or down, with fine surfaces.
const { EYE, GAUGES, WHEEL } = await import('./silvia/cabin.mjs'), HEADS = [-0.14, -0.07, 0, 0.07, 0.12].map(up => turned(EYE[0], EYE[1] + up, EYE[2]));
/** The panel of the gauges: a rectangle with round corners, low left first. It leans back. */
const dials = () => {
  const { x, y, z, w, h, lean } = GAUGES, r = 0.13, edge = [[1, 0, -90], [1, 1, 0], [0, 1, 90], [0, 0, 180]].flatMap(([u, v, from]) => Array.from({ length: 6 }, (_, i) => { const a = (from + i * 18) * Math.PI / 180, rx = r * h / w; return [u + (u ? -rx : rx) + Math.cos(a) * rx, v + (v ? -r : r) + Math.sin(a) * r]; })), q = [[0.5, 0.5], ...edge];
  return swing({ node: 'dials', mat: PICTURE, col: col(0.02), shown: 'gauges', part: 'gauges', pos: Float32Array.from(q.flatMap(([u, v]) => [x + w * (0.5 - u), y + h * (v - 0.5) * Math.cos(lean), z + h * (v - 0.5) * Math.sin(lean)])), nor: Float32Array.from(q.flatMap(() => [0, Math.sin(lean), -Math.cos(lean)])), uv: Float32Array.from(q.flat()), idx: Array.from({ length: edge.length }, (_, i) => [0, 1 + i, 1 + (i + 1) % edge.length]).flat() });
};
/** How many metres of the real thing one repeat of a pattern covers. */
const REPEAT = { [CLOTH.leather]: 0.07, [CLOTH.rug]: 0.08, [CLOTH.suede]: 0.09, [CLOTH.belt]: 0.044, [CLOTH.tweed]: 0.036 };
/** The pattern of its material laid on from the nearest of three sides. */
function clothed(b) {
  const wide = REPEAT[b.mat];
  if (!wide || b.tiles) return [b];
  const sides = [[], [], []], p = i => [b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]];
  for (let t = 0; t < b.idx.length; t += 3) { const [q, r, s] = [0, 1, 2].map(j => p(b.idx[t + j])), e = r.map((v, j) => v - q[j]), f = s.map((v, j) => v - q[j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]].map(Math.abs); sides[n.indexOf(Math.max(...n))].push(b.idx[t], b.idx[t + 1], b.idx[t + 2]); }
  return sides.flatMap((idx, a) => { if (!idx.length) return []; const c = only(b, idx), [u, v] = [[2, 1], [0, 2], [0, 1]][a], { low } = box(c.pos), from = k => Math.floor(low[k] / wide); return [{ ...c, tiles: true, uv: Float32Array.from({ length: c.pos.length / 3 * 2 }, (_, i) => { const k = i % 2 ? v : u; return (c.pos[(i >> 1) * 3 + k] / wide - from(k)) / TILES; }) }]; });
}
const mirror = b => (b.name === 'mirror' ? { ...b, part: Math.abs(box(b.pos).mid[2]) < 0.4 ? 'mirror_rear' : box(b.pos).mid[2] < 0 ? 'mirror_l' : 'mirror_r' } : b);
const FEW = [[/^seat$|^bench$/, 0.6, 0.0006], [/slats|^vent|pedal|switches|buckle|opener/, 0.6, 0.0003], [/./, 0.9, 0.0003]];
/** Of the car around the cabin only what is above the belt line or before the windscreen: its rear wheel wells stand where the bench is. */
const above = b => { if (b.inner) return b; const keep = []; for (let t = 0; t < b.idx.length; t += 3) { const [q, r, s] = [0, 1, 2].map(j => b.idx[t + j]), mean = k => (b.pos[q * 3 + k] + b.pos[r * 3 + k] + b.pos[s * 3 + k]) / 3; if (mean(1) > 0.8 || mean(0) > 0.6) keep.push(q, r, s); } return keep.length ? only(b, keep) : undefined; };
const nearby = steady.map(above).filter(Boolean).map(mirror);
/** The steering wheel turns, so all of it counts that a driver sees in any position: looked at from heads that go around its axis. */
const hub = turned(...WHEEL.at), axis = turned(0, Math.sin(WHEEL.tilt), -Math.cos(WHEEL.tilt));
const orbit = (p, a) => { const d = p.map((v, j) => v - hub[j]), c = Math.cos(a), s = Math.sin(a), along = d.reduce((t, v, j) => t + v * axis[j], 0), x = [1, 2, 0].map((j, i) => axis[j] * d[(i + 2) % 3] - axis[(i + 2) % 3] * d[j]); return d.map((v, j) => hub[j] + v * c + x[j] * s + axis[j] * along * (1 - c)); };
const inSight = () => { const turning = b => b.part === 'steer'; return [...seenOnly(nearby.filter(b => !turning(b)), v => HEADS.forEach(h => v.around(h, 1500))), ...seenOnly(nearby.filter(turning), v => { for (let i = 0; i < 12; i++) for (const h of [HEADS[0], HEADS.at(-1)]) v.around(orbit(h, i / 6 * Math.PI), 1100); })]; };
const seen = [...(WHOLE ? nearby : inSight()).map(b => { if (!b.inner) return { ...thin(b, 0.4, { error: 0.0008, hold: b.mat === PAINT }), shown: undefined }; const [, share, error] = FEW.find(([re]) => re.test(b.node)); return shown(thin(b, share, { error }), PLACES); }).flatMap(clothed), dials()];
tell('cabin', seen);
const CENTRE = turned(0, 0.7, 0.4);
const cabin = ['cabin', 'steer', 'gauges', 'mirror_rear', 'mirror_l', 'mirror_r'].map(name => { const bits = seen.filter(b => (name === 'cabin' ? b.part === 'body' : b.part === name)).map(b => ({ ...b, panel: undefined })), c = place(...(name === 'steer' ? hub : CENTRE)); return { ...assemble(name, bits, place, c).part, c }; });
console.log(cabin.map(p => `${p.name} ${p.idx.length / 3}`).join(', '));
writeCabin(ID, { eye: place(...turned(...EYE)), wheel: { at: place(...hub), axis: [Math.cos(WHEEL.tilt), -Math.sin(WHEEL.tilt), 0] }, anchor: place(...turned(0, 1.128, 0.105)), parts: cabin, picture: print });
