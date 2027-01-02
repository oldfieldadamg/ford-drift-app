// Pictures of the cars as somebody else's (the small copies in app/data/models-small/) beside the player's own, without building the game:
//   node tools/rivals/look.mjs <folder> [--as=full,near,far] [--views=front,back,side] [--size=640x340] [--paint=#b3121d] [--lit] [car ids]    1 to 3 s a car and version. --lit: headlights on and braking
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { CARS } from '../../app/src/core/choose.js';

const args = process.argv.slice(2), option = (name, usual) => args.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) || usual, [out, ...named] = args.filter(a => !a.startsWith('--')), root = path.resolve(import.meta.dirname, '../..');
const VIEWS = { front: { turn: 38 }, back: { turn: 148, up: 14 }, side: { turn: 90, up: 4 }, top: { turn: 60, up: 50 }, nose: { turn: 20, up: 10, fov: 9, at: [18, 5, 2] }, tail: { turn: 160, up: 12, fov: 9, at: [-18, 7, 2] } };
const views = option('views', 'front,back').split(','), [w, h] = option('size', '640x340').split('x').map(Number), paint = option('paint', '#b3121d');
fs.mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root, logLevel: 'error', cacheDir: `/tmp/vite-rivals-${process.pid}`, server: { port: 0, host: '127.0.0.1', watch: null, hmr: false }, optimizeDeps: { entries: ['tools/rivals/index.html'] } });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage();
page.on('pageerror', e => console.log('ERR', String(e))); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 800)); });
await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tools/rivals/index.html`); await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const id of named.length ? named : Object.keys(CARS)) for (const as of option('as', 'full,near,far').split(',')) {
  const r = await page.evaluate(([what, w, h]) => window.look(what, w, h), [{ id, as, paint, lit: args.includes('--lit'), views: views.map(v => VIEWS[v]) }, w, h]);
  r.out.forEach((data, k) => fs.writeFileSync(path.join(out, `${id}.${as}.${views[k]}.png`), Buffer.from(data.split(',')[1], 'base64')));
  console.log(id, as, r.tris);
}
await browser.close(); await server.close();
fs.rmSync(`/tmp/vite-rivals-${process.pid}`, { recursive: true, force: true });
