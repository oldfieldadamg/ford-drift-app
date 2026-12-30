// Pictures of the traffic's cars in a studio, the maker's own file beside our shapes: node tools/traffic/look.mjs <folder with the .glb files> <out folder> [--views=front,rear] [--shapes=original,near,far,tiny] [id ...], 3 s a car.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { CARS } from './cars.mjs';

const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), option = (name, usual) => (args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] || usual).split(','), [folder, out, ...names] = args.filter(a => !a.startsWith('--'));
const views = option('views', 'front,rear'), shapes = option('shapes', 'original,near,far,tiny'), root = path.resolve(import.meta.dirname, '../..'), MM = 0.01017;
const PAINTS = [[0.2, 0.33, 0.55], [0.55, 0.08, 0.09], [0.8, 0.8, 0.79], [0.3, 0.32, 0.34]];
fs.mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root, logLevel: 'error', server: { port: 0, host: '127.0.0.1', fs: { allow: [root, path.resolve(folder)] } }, optimizeDeps: { entries: ['tools/traffic/look/index.html'] } });
await server.listen();
const at = `http://127.0.0.1:${server.httpServer.address().port}`, browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 700, height: 420 } });
page.on('pageerror', e => console.log('ERR', String(e))); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 200)); });
await page.goto(`${at}/tools/traffic/look/index.html`); await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
const save = (id, shape, list) => list.forEach((s, i) => fs.writeFileSync(path.join(out, `${id}-${shape}-${views[i]}.jpg`), Buffer.from(s.split(',')[1], 'base64')));
const all = names.length ? names : fs.readdirSync(new URL('../../app/data/traffic/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
for (const id of all) {
  const car = CARS[id], paint = PAINTS[Math.max(0, Object.keys(CARS).indexOf(id)) % PAINTS.length];
  for (const shape of shapes) {
    if (shape === 'original') {
      if (!car) continue;
      const place = JSON.parse(fs.readFileSync(path.join(root, `app/data/traffic/${id}.json`))).file; // from make.mjs: where the file's car stands
      if (place) save(id, shape, await page.evaluate(([o, v]) => window.original(o, v), [{ url: `/@fs${path.resolve(folder)}/${car.file}`, turn: { '+z': Math.PI / 2, '-z': -Math.PI / 2, '+x': 0 }[car.front], ...place }, views]));
      continue;
    }
    const r = await page.evaluate(([id, s, v, c, f]) => window.ours(id, s, v, c, f), [id, shape, views, paint, option('folder', 'traffic')[0]]); save(id, shape, r.out); if (shape === 'near') console.log(id, JSON.stringify(r.sizes));
  }
}
await browser.close(); await server.close();
