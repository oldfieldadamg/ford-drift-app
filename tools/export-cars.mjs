// Writes every car's 3D model to app/data/models/<id>.bin (gzipped, because GitHub Pages may not compress binary files) and <id>.json.
//   node tools/export-cars.mjs [id ...]
// The Mustang Dark Horse comes out of v4.8 (there under the name `mustang`), the others from cars/. The Dark Horse SC is made from it: node tools/dark-horse-sc.mjs. The format is described in app/src/core/model.js.
// The small copies for the other cars in a race go to app/data/models-small/.
// Dense models lose triangles that nobody can see: see app/src/core/lighter.js.
// Not the AE86, the F1 car, the GTD, the Mach 1 and the Bronco: those in cars/ are only for v4.8 and the recordings, the game's own come from tools/ae86.mjs, rb22.mjs, gtd.mjs, mach1.mjs and bronco.mjs.
// The cars' settings in app/data/cars/ come from tools/golden.mjs.
import fs from 'node:fs';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { carFileModel, readCarFile } from '../app/src/core/car-file.js';
import { LIMITS, lighter, withPoints } from '../app/src/core/lighter.js';
import { markTail, readPart } from '../app/src/core/model.js';
import { outerGlass, smoothGlass } from '../app/src/core/smooth-glass.js';
import { patchHole } from '../app/src/core/patch-holes.js';
import { smoothPanels } from '../app/src/core/smooth-panels.js';
import { joined } from './dark-horse/panels.mjs';
import { evenPaint } from './even-paint.mjs';
import { rayTree } from './ray-tree.mjs';
import { standing } from './standing.mjs';
import { writeCar } from './write-car.mjs';

const at = f => new URL('../' + f, import.meta.url), exact = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);

function mustang() {
  const html = fs.readFileSync(at('Ford_Racing_Drift_App_v4.8.html'), 'utf8');
  const find = re => { const m = re.exec(html); if (!m) throw new Error(`not found in v4.8: ${re}`); return m[1]; };
  const meta = JSON.parse(find(/\bGLB_META\s*=\s*(\{.*?\});?\s*const GLB_B64/s)), buffer = exact(Buffer.from(find(/\bGLB_B64\s*=\s*"([A-Za-z0-9+/=]+)"/), 'base64'));
  // The tri-bar tail lamps are plain glass in the model; v4pTailFix in the live game finds them by place.
  const lamp = ([x, y, z], _, material) => material === 4 && x < -21 && y > 8 && y < 10.4 && Math.abs(z) > 4.5 && Math.abs(z) < 8.9;
  const parts = meta.parts.map(p => readPart(buffer, p)).map(p => (p.name === 'body' ? markTail(p, lamp, () => [0.85, 0.05, 0.04]) : p));
  return { dims: { len: meta.length, wid: 22, h: 14 }, wheels: meta.wheels, parts };
}

function carFile(name) {
  const file = JSON.parse(fs.readFileSync(at('cars/' + name), 'utf8')), car = readCarFile(file), { meta, buffer } = carFileModel(car, exact(Buffer.from(file.bin, 'base64')));
  // The file's own name for the material of each triangle, where the game's part still has the same triangles.
  const raw = exact(Buffer.from(file.bin, 'base64')), names = part => { const p = readPart(raw, file.mesh.parts.find(q => q.name === part.name)); return p.idx.length === part.idx.length ? Array.from({ length: p.idx.length / 3 }, (_, t) => file.mesh.mats[p.mat[p.idx[t * 3]]]?.name || '') : undefined; };
  return [car.settings.uid, { ...meta, parts: standing(meta.parts.map(p => readPart(buffer, p)), names) }];
}

const simplify = part => lighter(part, LIMITS[part.name] || LIMITS.other, MeshoptSimplifier);

const UNEVEN = ['f150_raptor_r', 'porsche_911_gt3rs_992_2023']; // their windows have torn reflections without it
const ROUGH = ['porsche_911_gt3rs_992_2023'], panels = (id, p) => (ROUGH.includes(id) && p.name === 'body' ? smoothPanels(p) : p); // zigzag gaps
// Where the Dark Horse's model lacks triangles: the trunk lid under the wing, the lower edge of the rear panel, and between its lamps.
const HORSE = 'ford_mustang_dark_horse_2024', PAINT = 1, HOLES = { [HORSE]: [
  { axis: 1, way: 1, low: [-24.4, -9], high: [-20.6, 9], level: 10.15, skin: m => m === PAINT, mat: PAINT, col: [20, 40, 110] },
  { axis: 0, way: -1, low: [6.4, -8.4], high: [8.4, 8.4], level: 20, mat: PAINT, col: [20, 40, 110] },
  ...[-9.4, 4.8].map(z => ({ axis: 0, way: -1, low: [8.4, z], high: [10, z + 4.6], level: 18, mat: 0, col: [12, 12, 13] })),
] };
// A few white triangles are all that thinning out has left of a badge in the grille, in front of the dark pony that the car has there.
const speck = ({ pos, mat, sc, c }, i) => { const [x, y, z] = [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]); return mat[i] === 10 && x > 24 && y > 5.8 && y < 7.4 && Math.abs(z) < 1.8; };
// The caps of its door mirrors are dark on every one (Ford's order guide: "Tarnished Dark Anodized"), not in the car's color.
const CAPS = { id: 0, mat: 0, col: [48, 48, 51] }, isCap = ({ pos, idx, mat, sc, c }, k) => { const [x, y, z] = [0, 1, 2].map(j => (pos[idx[k] * 3 + j] + pos[idx[k + 1] * 3 + j] + pos[idx[k + 2] * 3 + j]) / 3 * sc + c[j]), w = Math.abs(z); return mat[idx[k]] === PAINT && x > 2 && x < 7.5 && (w > 9.75 ? y > 9.4 : w > 9.1 && y > 10.05); };
// The printed edges of its windows are glossy black: as dull plastic they shone brighter at a flat angle than the glass beside them.
const PRINT = { id: 1, mat: 12, col: [7, 7, 8] }, isPrint = ({ pos, nor, idx, mat, col, sc, c }, k) => { const [x, y, z] = [0, 1, 2].map(j => (pos[idx[k] * 3 + j] + pos[idx[k + 1] * 3 + j] + pos[idx[k + 2] * 3 + j]) / 3 * sc + c[j]); return mat[idx[k]] === 0 && col[idx[k] * 3] < (x < -7 ? 60 : 12) && (x < -10 && x > -19.6 && y > 11.2 && Math.abs(z) < 7.2 && nor[idx[k] * 3 + 1] > 90 || x < 5 && x > -15 && y > 9.2 && Math.abs(z) > 5.8 && nor[idx[k] * 3 + 2] * Math.sign(z) > 50); };
const horse = part => { const clear = withPoints(part, part.idx.filter((_, k) => ![0, 1, 2].some(j => speck(part, part.idx[k - k % 3 + j])))); return joined(clear, [], { recolour: k => (isCap(clear, k) ? CAPS : isPrint(clear, k) ? PRINT : null) }); };
const even = (id, part) => (id === HORSE && part.name === 'body' ? evenPaint(part, { reach: 0.8, near: 10, rounds: 3 }) : part); // seams in the middle of its panels broke the reflections
const whole = (id, part) => (part.name === 'body' ? (HOLES[id] || []).reduce(patchHole, id === HORSE ? horse(part) : part) : part);

// Stickers that lost their picture and are only a red smear: low and high corner of each (the second is mirrored to the other side). There is paint behind them.
const SMEARS = { f150_raptor_r: [[[-11.1, 10.8, -1.7], [-11, 12.3, 1.7]], [[-26.8, 13.3, 10.15], [-17, 15.1, 11.5]]] }, PLAIN = 0;
function clean(id, part) {
  const { pos, idx, mat, sc, c } = part, boxes = part.name === 'body' && SMEARS[id];
  if (!boxes) return part;
  const place = i => [0, 1, 2].map(j => pos[i * 3 + j] * sc + c[j]), smear = k => boxes.findIndex(([low, high]) => [0, 1, 2].every(j => { const [x, y, z] = place(idx[k + j]), at = [x, y, low[2] > 0 ? Math.abs(z) : z]; return at.every((v, q) => v >= low[q] && v <= high[q]); })) >= 0;
  return withPoints(part, idx.filter((_, k) => mat[idx[k]] !== PLAIN || !smear(k - k % 3)));
}
await MeshoptSimplifier.ready;
const only = process.argv.slice(2), cars = [[HORSE, mustang()], ...fs.readdirSync(at('cars/')).filter(f => f.endsWith('.drcar.json') && !/^(Toyota_AE86|Red_Bull_RB22|Ford_Mustang_GTD|Ford_Mustang_Mach_1|Ford_Bronco)/.test(f)).map(carFile)];
for (const [id, { dims, wheels, parts }] of cars.filter(([id]) => !only.length || only.includes(id))) {
  writeCar(id, { dims, wheels, parts: parts.map(p => (UNEVEN.includes(id) ? smoothGlass(simplify(outerGlass(panels(id, clean(id, p)), rayTree))) : even(id, simplify(whole(id, p))))) });
}
