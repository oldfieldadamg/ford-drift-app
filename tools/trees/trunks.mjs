// Writes into each of the tree files how wide the trunks are, as a share of the tree's height, measured on the shapes at the height of a car's bumper: by that a car can break them or not (fellOf() in world/solid.js).
//   node tools/trees/trunks.mjs   after tools/trees.mjs, then node tools/loose.mjs
import fs from 'node:fs';
import { readTrees } from '../../app/src/render/trees.js';

const data = new URL('../../app/data/', import.meta.url);
for (const file of fs.readdirSync(data).filter(f => /^(trees|woods).*\.json$/.test(f))) {
  const meta = JSON.parse(fs.readFileSync(new URL(file, data), 'utf8')), raw = fs.readFileSync(new URL(file.replace('.json', '.bin'), data)), shapes = readTrees({ meta, buffer: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) });
  meta.kinds.forEach((kind, i) => {
    const { geometry } = shapes[i], p = geometry.getAttribute('position').array, leaf = geometry.getAttribute('leaf').array, wide = [];
    for (const low of [0.03, 0]) if (wide.length < 5) for (let n = 0; n < p.length / 3; n++) if (leaf[n * 4 + 3] > 0.5 && p[n * 3 + 1] >= low && p[n * 3 + 1] < low + 0.07) wide.push(Math.hypot(p[n * 3], p[n * 3 + 2]) * 2);
    delete kind.trunk;
    if (wide.length >= 5) kind.trunk = Math.round(wide.sort((a, b) => a - b)[Math.floor(wide.length * 0.3)] * (0.9) * 1e4) / 1e4; // a little thinner than at its foot
  });
  fs.writeFileSync(new URL(file, data), `${JSON.stringify(meta)}\n`);
  console.log(file.slice(0, -5), meta.kinds.map(k => `${k.id} ${k.trunk ?? '-'}`).join(', '));
}
