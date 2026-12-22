// Writes every car's 3D model to app/data/models/<id>.bin (gzipped, because GitHub Pages may not compress binary files) and <id>.json.
//   node tools/export-cars.mjs [id ...]
// The built-in Mustang comes out of the live game, the others from cars/. The format is described in app/src/core/model.js.
// The small copies for the other cars in a race go to app/data/models-small/.
// Dense models lose triangles that nobody can see: no surface moves more than the limits below.
// The cars' settings in app/data/cars/ come from tools/golden.mjs.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { carFileModel, readCarFile } from '../app/src/core/car-file.js';
import { simpleModel } from '../app/src/core/simple-model.js';
import { markTail, packParts, readPart } from '../app/src/core/model.js';

const LIMITS = { body: { triangles: 80000, error: 0.002 }, other: { triangles: 6000, error: 0.012 } }; // error: share of the part's size, about 1 cm on a body
const KEEP = new Set([2, 3, 4]); // lights, tail lamps, glass
const at = f => new URL('../' + f, import.meta.url), exact = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);

function mustang() {
  const html = fs.readFileSync(at('index.html'), 'utf8');
  const find = re => { const m = re.exec(html); if (!m) throw new Error(`not found in index.html: ${re}`); return m[1]; };
  const meta = JSON.parse(find(/\bGLB_META\s*=\s*(\{.*?\});?\s*const GLB_B64/s)), buffer = exact(Buffer.from(find(/\bGLB_B64\s*=\s*"([A-Za-z0-9+/=]+)"/), 'base64'));
  // The tri-bar tail lamps are plain glass in the model; v4pTailFix in the live game finds them by place.
  const lamp = ([x, y, z], _, material) => material === 4 && x < -21 && y > 8 && y < 10.4 && Math.abs(z) > 4.5 && Math.abs(z) < 8.9;
  const parts = meta.parts.map(p => readPart(buffer, p)).map(p => (p.name === 'body' ? markTail(p, lamp, () => [0.85, 0.05, 0.04]) : p));
  return { dims: { len: meta.length, wid: 22, h: 14 }, wheels: meta.wheels, parts };
}

function carFile(name) {
  const file = JSON.parse(fs.readFileSync(at('cars/' + name), 'utf8')), car = readCarFile(file), { meta, buffer } = carFileModel(car, exact(Buffer.from(file.bin, 'base64')));
  return [car.settings.uid, { ...meta, parts: meta.parts.map(p => readPart(buffer, p)) }];
}

function simplify(part) {
  const limit = LIMITS[part.name] || LIMITS.other, n = part.mat.length;
  if (part.idx.length / 3 <= limit.triangles) return part;
  const place = Float32Array.from(part.pos, v => v * part.sc), looks = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { looks[i * 6 + j] = part.nor[i * 3 + j] / 127; looks[i * 6 + 3 + j] = part.col[i * 3 + j] / 255; }
  // Windows and lamps stay as they are: on them a missing point shows as a hole.
  const keep = [], rest = [];
  for (let i = 0; i < part.idx.length; i += 3) (KEEP.has(part.mat[part.idx[i]]) ? keep : rest).push(part.idx[i], part.idx[i + 1], part.idx[i + 2]);
  const target = Math.max(3, limit.triangles * 3 - keep.length);
  const [less] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(rest), place, 3, looks, 6, [0.5, 0.5, 0.5, 1, 1, 1], null, target, limit.error, ['LockBorder']);
  const idx = Uint32Array.from([...keep, ...less]);
  const used = [...new Set(idx)], now = new Map(used.map((i, k) => [i, k])), pick = (a, size) => { const out = new a.constructor(used.length * size); used.forEach((i, k) => out.set(a.subarray(i * size, (i + 1) * size), k * size)); return out; };
  return { ...part, idx: idx.map(i => now.get(i)), pos: pick(part.pos, 3), nor: pick(part.nor, 3), col: pick(part.col, 3), mat: pick(part.mat, 1) };
}

await MeshoptSimplifier.ready;
const only = process.argv.slice(2), cars = [['mustang', mustang()], ...fs.readdirSync(at('cars/')).filter(f => f.endsWith('.drcar.json')).map(carFile)];
for (const d of ['models', 'models-small']) fs.mkdirSync(at(`app/data/${d}/`), { recursive: true });
for (const [id, { dims, wheels, parts }] of cars.filter(([id]) => !only.length || only.includes(id))) {
  const count = list => list.reduce((n, p) => n + p.idx.length / 3, 0), small = parts.map(simplify), { parts: table, buffer } = packParts(small);
  const write = (folder, model) => {
    const zip = gzipSync(new Uint8Array(model.buffer), { level: 9 });
    fs.writeFileSync(at(`app/data/${folder}/${id}.bin`), zip);
    fs.writeFileSync(at(`app/data/${folder}/${id}.json`), JSON.stringify(model.meta) + '\n');
    return (zip.length / 1e6).toFixed(2);
  };
  const full = { meta: { dims, wheels, parts: table }, buffer }, size = write('models', full), little = write('models-small', simpleModel(full, MeshoptSimplifier));
  const lamps = small.reduce((n, p) => n + p.idx.reduce((m, i) => m + (p.mat[i] === 3), 0) / 3, 0);
  console.log(`${id}: ${count(parts).toLocaleString()} to ${count(small).toLocaleString()} triangles, ${lamps} in tail lamps, ${size} MB, small copy ${little} MB`);
}
