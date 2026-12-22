// Copies the built-in Mustang's 3D model out of the live game into app/data/models/mustang.bin and mustang.json.
//   node tools/export-mustang.mjs
// Layout of each part: v vertices as 16-bit positions (times sc, plus c), 8-bit normals and colours, one material
// number each; then t triangles of 32-bit vertex numbers. pos, nor, col, mat and idx are byte offsets into the .bin,
// which is gzipped (3.0 MB down to 1.2 MB) because GitHub Pages does not compress binary files itself.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';

const at = f => new URL('../' + f, import.meta.url);
const html = fs.readFileSync(at('index.html'), 'utf8');
const find = re => { const m = re.exec(html); if (!m) throw new Error(`not found in index.html: ${re}`); return m[1]; };

const meta = JSON.parse(find(/\bGLB_META\s*=\s*(\{.*?\});?\s*const GLB_B64/s));
const bin = Buffer.from(find(/\bGLB_B64\s*=\s*"([A-Za-z0-9+/=]+)"/), 'base64');
const { parts, wheels, length } = meta;
// The tri-bar tail lamps are plain glass in the model; glass triangles centred in this box are lamps (v4pTailFix in the live game).
const tail = { x: [-99, -21], y: [8, 10.4], z: [4.5, 8.9] };

fs.mkdirSync(at('app/data/models/'), { recursive: true });
fs.writeFileSync(at('app/data/models/mustang.bin'), gzipSync(bin, { level: 9 }));
fs.writeFileSync(at('app/data/models/mustang.json'), JSON.stringify({ length, wheels, tail, parts }, null, 1) + '\n');
const count = {};
for (const p of parts) for (let i = 0; i < p.t; i++) { const m = bin[p.mat + bin.readUInt32LE(p.idx + i * 12)]; count[m] = (count[m] || 0) + 1; }
console.log(`${parts.length} parts, ${bin.length} bytes, triangles by material: ${JSON.stringify(count)}`);
