// Pictures of the lamps of cars as the built game draws them, from the front, the back and the side, for looking at after a change:
//   node tools/lamp-shots.mjs <folder> [--next=next] [--states=day,day-brake,night,night-brake] [--views=front,back] [--size=2] [car ids]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CARS } from '../app/src/core/choose.js';

const args = process.argv.slice(2), option = (name, usual) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] || usual, [out, ...named] = args.filter(a => !a.startsWith('--'));
const root = fileURLToPath(new URL('../', import.meta.url)), size = +option('size', 1), W = 640 * size, H = 340 * size, next = option('next', 'next'), states = option('states', 'day,day-brake,night,night-brake').split(','), views = option('views', 'front,back').split(','), ids = named.length ? named : Object.keys(CARS);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
await page.goto(`http://127.0.0.1:${server.address().port}/${next}/index.html?car=${ids[0]}&track=skid&mode=drift&sky=clear&tod=day#test`);
await page.waitForFunction(() => window.game?.sim?.mode === 'play', null, { timeout: 60000 });
for (const tod of ['day', 'night']) for (const id of ids) {
  const wanted = states.filter(s => s.startsWith(tod));
  if (!wanted.length) continue;
  const shots = await page.evaluate(async ([id, tod, wanted, views]) => {
    await game.open({ car: id, track: 'skid', mode: 'drift', weather: { sky: 'clear', tod } });
    game.pause(true);
    const { renderer, sim } = game, { state, garage } = sim, { len = 52, h = 14 } = garage.car, draws = {};
    for (let k = 0; k < (tod === 'night' && id.endsWith('beams') ? 25 : 3); k++) game.drawOnce(0.05); // until pop-up headlights are up
    const { scene } = renderer, size = o => { let n = 0; o.traverse(() => n++); return n; };
    const car = scene.children.filter(o => o.isGroup && o.rotation.order === 'YZX').sort((p, q) => size(q) - size(p))[0];
    for (let k = 0; k < 30; k++) { let is = false; car.traverse(o => { is ||= !!o.geometry?.attributes.shut; }); if (is) break; await new Promise(done => setTimeout(done, 100)); }
    for (const s of wanted) {
      state.cd = 0;
      state.braking = s.includes('brake');
      state.gear = s.includes('reverse') ? 0 : 1;
      game.drawOnce();
      for (const v of views) {
        const turn = { front: 0.42, ahead: 0, back: Math.PI - 0.3, behind: Math.PI, side: Math.PI / 2 }[v], far = 200, a = state.a + turn, up = v === 'back' ? 0.13 : 0.1, z = state.z || 0;
        const at = [state.x + Math.cos(state.a) * len * 0.25 * Math.cos(turn), z + h * 0.5, state.y + Math.sin(state.a) * len * 0.25 * Math.cos(turn)];
        renderer.draw({ eye: [at[0] + Math.cos(a) * far, at[1] + Math.sin(up) * far, at[2] + Math.sin(a) * far], target: at, fov: v === 'side' ? 9 : Math.max(5.6, h * 0.36), near: 50 }, at);
        draws[`${s}.${v}`] = document.querySelector('canvas').toDataURL('image/png');
      }
    }
    return draws;
  }, [id, tod, wanted, views]);
  for (const [name, data] of Object.entries(shots)) fs.writeFileSync(path.join(out, `${id}.${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
  console.log(id, tod);
}
await browser.close();
server.close();
