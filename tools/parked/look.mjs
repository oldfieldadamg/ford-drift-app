// Pictures of the cars of a parking lot in a studio, without building the game: node tools/parked/look.mjs <folder> [--level=0..4] [--size=1200x700] [--cars=<file.json>] name=ex,ey,ez,tx,ty,tz,fov ...     5 s for each. Without cars: the four beside each other, 26 units apart.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), option = (name, usual) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] || usual, [out, ...views] = args.filter(a => !a.startsWith('--')), root = path.resolve(import.meta.dirname, '../..');
const [w, h] = option('size', '1200x700').split('x').map(Number), level = option('level') && +option('level'), file = option('cars');
const cars = file ? JSON.parse(fs.readFileSync(file)) : [
  { id: 'nissan_silvia_s13_1992', x: 0, z: 0, colour: [0.9, 0.9, 0.89] }, { id: 'toyota_ae86_trueno', x: 0, z: 26, colour: [0.9, 0.9, 0.89], rim: { name: 'watanabe', colour: [0.2, 0.2, 0.21] } },
  { id: 'bmw_525i_e34_1990', x: 0, z: 52, colour: [0.1, 0.1, 0.11], rim: { name: 'bbsrs', colour: [0.75, 0.62, 0.32] }, drop: 0.5 }, { id: 'toyota_ae86_trueno_coupe_beams', x: 0, z: 78, colour: [0.66, 0.08, 0.09], hood: [0.04, 0.04, 0.04], rim: { name: 'te37', colour: [0.45, 0.32, 0.2] } }];
fs.mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root, logLevel: 'error', cacheDir: `/tmp/vite-parked`, server: { port: 0, host: '127.0.0.1', watch: null, hmr: false }, optimizeDeps: { entries: ['tools/traffic/look/index.html'] } });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 700, height: 420 } });
page.on('pageerror', e => console.log('ERR', String(e))); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GL Driver/.test(m.text())) console.log(m.text().slice(0, 1500)); });
await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tools/traffic/look/index.html`); await page.waitForFunction(() => window.ready && window.lot, null, { timeout: 60000 });
for (const v of views) {
  const [name, list] = v.split('='), [a, b, c, d, e, f, fov = 40] = list.split(',').map(Number), r = await page.evaluate(([cars, view, w, h, level]) => window.lot(cars, view, w, h, level), [cars, { eye: [a, b, c], target: [d, e, f], fov }, w, h, level]);
  fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(r.out.split(',')[1], 'base64')); console.log(name, r.triangles, 'triangles');
}
await browser.close(); await server.close();
