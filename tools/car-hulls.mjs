// The outline of every car, for what lands on it, slides off it or is pushed along by it (physics/wreck.js): writes app/src/physics/car-hulls.js from the models in app/data/models/.
//   node tools/car-hulls.mjs   5 s; after a new car or a change to one's shape. --check compares
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';

const ALONG = 20, BANDS = 3, folder = new URL('../app/data/models/', import.meta.url), out = new URL('../app/src/physics/car-hulls.js', import.meta.url), round = v => Math.round(v * 10) / 10;
const hulls = {};
for (const f of fs.readdirSync(folder).filter(f => f.endsWith('.json')).sort()) {
  const id = f.slice(0, -5), meta = JSON.parse(fs.readFileSync(new URL(f, folder), 'utf8')), raw = fs.readFileSync(new URL(`${id}.bin`, folder)), bytes = raw[0] === 0x1f && raw[1] === 0x8b ? gunzipSync(raw) : raw, buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const part = meta.parts.find(p => p.name === 'body') || meta.parts[0], pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3), at = i => [0, 1, 2].map(k => pos[i * 3 + k] * part.sc + part.c[k]);
  const points = []; // closely over every triangle, so that large flat panels count as well
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [at(index[i]), at(index[i + 1]), at(index[i + 2])], n = Math.min(12, 1 + Math.ceil(Math.max(...[[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))) / 0.8));
    for (let u = 0; u <= n; u++) for (let v = 0; u + v <= n; v++) points.push([0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u / n + (c[k] - a[k]) * v / n));
  }
  const xs = points.map(p => p[0]).sort((p, q) => p - q), x0 = xs[Math.floor(xs.length * 0.0005)], x1 = xs[Math.floor(xs.length * 0.9995)], half = meta.dims.wid / 2;
  const share = (list, k) => (list.length ? list.sort((p, q) => p - q)[Math.min(list.length - 1, Math.floor(list.length * k))] : undefined);
  const cell = Array.from({ length: ALONG }, () => Array.from({ length: BANDS }, () => [])), sides = Array.from({ length: ALONG }, () => []), low = [];
  for (const [x, y, z] of points) {
    const i = Math.max(0, Math.min(ALONG - 1, Math.floor((x - x0) / (x1 - x0) * ALONG))), j = Math.min(BANDS - 1, Math.floor(Math.abs(z) / half * BANDS));
    cell[i][j].push(y); sides[i].push(Math.abs(z)); low.push(y);
  }
  const top = Array.from({ length: BANDS }, (_, j) => cell.map(c => share([...c[j]], 0.985))), wide = sides.map(s => Math.min(half, share(s, 0.985) ?? 0));
  top.forEach((row, j) => row.forEach((v, i) => { if (v === undefined) row[i] = j ? 0 : row.find(q => q !== undefined); }));
  hulls[id] = { x: [x0, x1].map(round), wide: wide.map(round), top: top.map(r => r.map(round)), floor: round(share(low, 0.02)) };
}
const text = `// Made by tools/car-hulls.mjs from the models of the cars, in game units. x: back and front end. wide: half the width, at ${ALONG} places from the back to the front. top: how high it is there, in the middle, beside it and at the edge. floor: its underside.\nexport const HULLS = {\n${Object.entries(hulls).map(([k, h]) => `  ${k}: ${JSON.stringify(h).replace(/"/g, '')},`).join('\n')}\n};\n`;
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== text) { console.log('car-hulls.js: a car looks different now'); process.exitCode = 1; } } else fs.writeFileSync(out, text);
console.log(`${Object.keys(hulls).length} cars`);
