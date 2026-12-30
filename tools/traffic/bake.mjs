// The skins of the traffic's cars: app/data/traffic/<id>.webp, the maker's own file seen straight from the front, rear, side and above and one wheel, with the paint left white; below that where the paint is. So grilles, lamps, gaps and wheels stay as in the file however few triangles a car has.
// Our own six come from their full models in app/data/models/.
//   node tools/traffic/bake.mjs <folder with the .glb files> [--png=<folder>] [--names] [id ...]     after make.mjs or ours.mjs, 5 to 14 s a car
//   node tools/traffic/bake.mjs . --lot     those in app/data/parked/
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { CARS } from './cars.mjs';

const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), [folder, ...names] = args.filter(a => !a.startsWith('--')), root = path.resolve(import.meta.dirname, '../..'), dir = args.includes('--lot') ? 'app/data/parked' : 'app/data/traffic', png = args.find(a => a.startsWith('--png='))?.slice(6);
const server = await createServer({ configFile: false, root, logLevel: 'error', cacheDir: `/tmp/vite-bake-${process.pid}`, server: { port: 0, host: '127.0.0.1', watch: null, hmr: false, fs: { allow: [root, path.resolve(folder)] } }, optimizeDeps: { entries: ['tools/traffic/look/index.html'] } });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 700, height: 420 } });
page.on('pageerror', e => console.log('ERR', String(e))); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 400)); });
await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tools/traffic/look/index.html`); await page.waitForFunction(() => window.ready && window.bake, null, { timeout: 60000 });
for (const id of names.length ? names : fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))) {
  const out = path.join(root, dir, id), meta = JSON.parse(fs.readFileSync(`${out}.json`)), t = Date.now();
  const r = await page.evaluate(([id, url, meta]) => (url ? window.bake(id, url, meta) : window.bakeOwn(id, meta)), [id, CARS[id] && `/@fs${path.resolve(folder)}/${CARS[id].file}`, meta]), bytes = Buffer.from(r.png.split(',')[1], 'base64');
  if (args.includes('--names')) console.log(r.names.join('\n'));
  if (png) { fs.mkdirSync(png, { recursive: true }); fs.writeFileSync(path.join(png, `${id}.png`), bytes); }
  const webp = await page.evaluate(async png => { const i = new Image(); i.src = png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.82); }, r.png);
  fs.writeFileSync(`${out}.webp`, Buffer.from(webp.split(',')[1], 'base64'));
  console.log(`${id}: ${(fs.statSync(`${out}.webp`).size / 1000).toFixed(0)} KB, ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
await browser.close(); await server.close();
