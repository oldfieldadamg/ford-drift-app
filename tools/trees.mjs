// The trees and bushes of the off-road park, grown with EZ-Tree (Daniel Greenheck, MIT licence) into app/data/trees.json, trees.bin and trees.webp. About 20 s.
//   npm pack @dgreenheck/ez-tree   and unpack it somewhere; EZ-Tree itself is not in the repo and not in the game
//   node tools/trees.mjs <folder of the unpacked package>          the park
//   node tools/trees.mjs <folder of the unpacked package> woods    the mountain roads: app/data/woods.*
//   node tools/trees.mjs own <region>    the trees around the tracks of a region, without EZ-Tree: trees/regions.js, app/data/trees-<region>.*
// What grows is in trees/page.js. Making the picture small needs python3 with Pillow and numpy.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const [from, set = 'trees'] = process.argv.slice(2), own = from === 'own', file = own ? `trees-${set}` : set, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), lib = path.resolve(own ? '.' : from, 'src/lib'), tmp = mkdtempSync(path.join(tmpdir(), 'trees-'));
const three = path.join(root, 'node_modules/three/build/three.module.js');
const bundle = await rolldown({ input: path.join(root, own ? 'tools/trees/regions.js' : 'tools/trees/page.js'), resolve: { alias: { three, 'ez-tree': path.join(lib, 'index.js'), 'ez-tree-textures': path.join(lib, 'textures.js') } }, moduleTypes: { '.png': 'dataurl' }, plugins: [{ name: 'no bark', load: id => (id.endsWith('.jpg') ? { code: "export default 'data:,'", moduleType: 'js' } : null) }], logLevel: 'silent' });
const { output: [{ code }] } = await bundle.generate({ format: 'iife' });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage();
page.on('pageerror', e => console.log(String(e))); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await page.setContent('<body></body>'); await page.addScriptTag({ content: code });
const { picture, kinds } = await page.evaluate(set => window.make(set), set);
await browser.close();

const parts = [], list = []; let at = 0;
for (const { id, bark, wide, high, share, reach, corners, index } of kinds) {
  const size = corners.length * 16 + index.length * 2, b = Buffer.alloc(size + (4 - size % 4) % 4);
  corners.forEach((c, i) => { const o = i * 16; for (let k = 0; k < 3; k++) { b.writeInt16LE(c[k], o + k * 2); b.writeInt8(c[5 + k], o + 8 + k); } b.writeUInt8(c[3], o + 6); b.writeUInt8(c[4], o + 7); b.writeUInt16LE(c[9], o + 12); b.writeUInt16LE(c[10], o + 14); });
  index.forEach((v, i) => b.writeUInt16LE(v, corners.length * 16 + i * 2));
  const round = v => +v.toFixed(4);
  list.push({ id, points: corners.length, corners: index.length, start: at, wide: round(wide), high: round(high), share: round(share), reach: round(reach), bark }); parts.push(b); at += b.length;
  console.log(id, index.length / 3, 'triangles');
}
const data = path.join(root, 'app/data');
writeFileSync(path.join(data, `${file}.bin`), Buffer.concat(parts));
writeFileSync(path.join(data, `${file}.json`), JSON.stringify({ kinds: list }) + '\n');
writeFileSync(path.join(tmp, 'large.png'), Buffer.from(picture.split(',')[1], 'base64'));
// smaller, and the colour of the leaves carried on into what is empty, so that no dark rim shows
execFileSync('python3', ['-c', `
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32) / 255
n = a.shape[0] // 1024
w = a[..., 3:]
s = lambda q: q.reshape(1024, n, 1024, n, -1).mean((1, 3))
alpha = s(w); rgb = s(a[..., :3] * w) / np.maximum(alpha, 1e-4)
know = (alpha > 0.02).astype(np.float32); fill = rgb * know
for step in range(24):
    k = sum(np.roll(know, d, x) for x in (0, 1) for d in (1, -1)); f = sum(np.roll(fill, d, x) for x in (0, 1) for d in (1, -1))
    new = (know == 0) & (k > 0); fill = np.where(new, f / np.maximum(k, 1), fill); know = np.where(new, 1, know)
out = (np.concatenate([fill, alpha], -1).clip(0, 1) * 255 + 0.5).astype(np.uint8)
Image.fromarray(out).save(sys.argv[2], quality=82, alpha_quality=90, exact=True, method=6)
`, path.join(tmp, 'large.png'), path.join(data, `${file}.webp`)], { stdio: 'inherit' });
for (const f of [`${file}.bin`, `${file}.json`, `${file}.webp`]) console.log(f, Math.round(statSync(path.join(data, f)).size / 1024), 'KB');
