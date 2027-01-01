// Pictures of wheels in a studio, without building the game: node tools/wheels/look.mjs <folder> <list.json>. The list: [{ name, w, h, alone: {...} }, or { name, w, h, car: {...} }], see window.alone and window.onCar in page.js. 1 to 3 s for each.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright'), [out, file] = process.argv.slice(2), list = JSON.parse(fs.readFileSync(file)), root = path.resolve(import.meta.dirname, '../..');
fs.mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root, logLevel: 'error', cacheDir: '/tmp/vite-wheels', server: { port: 0, host: '127.0.0.1', watch: null, hmr: false }, optimizeDeps: { entries: ['tools/wheels/index.html'] } });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 700, height: 420 } });
page.on('pageerror', e => console.log('ERR', String(e))); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GL Driver/.test(m.text())) console.log(m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tools/wheels/index.html`); await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const { name, w, h, alone, car } of list) {
  const r = await page.evaluate(([alone, car, w, h]) => (alone ? window.alone(alone, w, h) : window.onCar(car, w, h)), [alone, car, w, h]);
  [r.out].flat().forEach((data, k) => fs.writeFileSync(path.join(out, `${name}${k ? `-${k}` : ''}.png`), Buffer.from(data.split(',')[1], 'base64')));
  console.log(name, r.tris ? `${r.tris} triangles` : r.note);
}
await browser.close(); await server.close();
