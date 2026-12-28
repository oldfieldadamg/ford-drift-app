// Writes app/data/car-cards.webp: a small picture of each car of the game for the garage, one below the other in the order of CARS.
// Run it after npm run build, when a car is new or looks different:  node tools/car-cards.mjs
// Each car is drawn twice by the game itself, before black and before white; what differs between the two is what one can see through.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CARS } from '../app/src/core/choose.js';

const root = fileURLToPath(new URL('../', import.meta.url)), W = 288, H = 128, QUALITY = 0.82; // CARD in app/src/ui/garage.js has the same shape
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: W * 2, height: H * 2 } });
await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
await page.goto(`http://127.0.0.1:${server.address().port}/next/index.html?car=ford_gt_2017&track=skid&mode=drift&sky=clear&tod=day#test`);
await page.waitForFunction(() => window.game?.sim?.mode === 'play', null, { timeout: 60000 });
const data = await page.evaluate(async ([ids, W, H, quality]) => {
  const sheet = Object.assign(document.createElement('canvas'), { width: W, height: H * ids.length }), out = sheet.getContext('2d'), big = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 }), pen = big.getContext('2d', { willReadFrequently: true });
  for (const [n, id] of ids.entries()) {
    await game.open({ car: id, track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } });
    game.pause(true);
    game.drawOnce();
    const { renderer, sim } = game, { scene } = renderer, { state, garage } = sim, { len = 52, h = 14 } = garage.car;
    const kept = scene.children.map(o => [o, o.visible]), fog = scene.fog.density, size = o => { let n = 0; o.traverse(() => n++); return n; };
    const car = scene.children.filter(o => o.isGroup && o.rotation.order === 'YZX').sort((p, q) => size(q) - size(p))[0]; // see car.js; the drone and rivals have fewer parts
    for (const o of scene.children) if (!o.isLight && !o.target) o.visible = o === car;
    scene.fog.density = 0;
    const shaded = () => { let is = false; car.traverse(o => { is ||= !!o.geometry?.attributes.shut; }); return is; };
    for (let k = 0; k < 50 && !shaded(); k++) await new Promise(done => setTimeout(done, 100)); // the shade in its gaps comes a moment later
    renderer.glow = false; // it would spread the white behind the car over the car
    const a = state.a + 0.95, far = 330, up = 0.16, at = [state.x, (state.z || 0) + h * 0.47, state.y], fov = 2 * Math.atan(Math.max(len * 0.98, h * 3.1, 48) * H / W / 2 / far) * 180 / Math.PI * 1.05;
    const eye = [at[0] + Math.cos(a) * far, at[1] + Math.sin(up) * far, at[2] + Math.sin(a) * far], Colour = scene.fog.color.constructor;
    const shot = c => { scene.background = new Colour(c); renderer.draw({ eye, target: at, fov, near: 100 }, at); pen.drawImage(document.querySelector('canvas'), 0, 0, W * 2, H * 2); return pen.getImageData(0, 0, W * 2, H * 2); };
    const dark = shot(0), light = shot(0xffffff), d = dark.data, l = light.data;
    for (let i = 0; i < d.length; i += 4) {
      const alpha = Math.max(0, Math.min(1, 1 - (l[i] + l[i + 1] + l[i + 2] - d[i] - d[i + 1] - d[i + 2]) / 765));
      for (let k = 0; k < 3; k++) d[i + k] = alpha > 0.01 ? d[i + k] / alpha : 0;
      d[i + 3] = alpha * 255;
    }
    pen.putImageData(dark, 0, 0);
    out.imageSmoothingQuality = 'high';
    out.drawImage(big, 0, n * H, W, H);
    scene.background = null;
    scene.fog.density = fog;
    for (const [o, v] of kept) o.visible = v;
  }
  return sheet.toDataURL('image/webp', quality);
}, [Object.keys(CARS), W, H, QUALITY]);
await browser.close();
server.close();
const bytes = Buffer.from(data.split(',')[1], 'base64'), file = path.join(root, 'app/data/car-cards.webp');
fs.writeFileSync(file, bytes);
console.log(`${file}: ${Object.keys(CARS).length} cars, ${Math.round(bytes.length / 1024)} KB`);
