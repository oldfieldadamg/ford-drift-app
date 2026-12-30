// Pictures and films of tyre smoke as the built game draws it, for looking at after a change. A simulated driver slides round a track, always the same way for the same build. Software renderer.
//   npm run build && node tools/smoke-shots.mjs <folder> [--root=folder with another next/] [--page=test-smoke] [--car=ford_mustang_gtd_2025] [--track=depot] [--mode=drift] [--tyres=265/35/20/9.5-225/40/20/8 front and rear] [--at=9,12] [--views=chase,side,rear,drone,wheel,stand] [--tod=day] [--sky=clear] [--size=960x540] [--sharp=1]
//   ... --film=6 --fps=30: films of this many seconds from the first of --at instead, as numbered pictures in <folder>/<view>/
//   ... --mode=tandem --follow=0.9: the player's car drives this many seconds behind the lead car, on its line, through its smoke
//   ... --clean: without the smoke, to see the marks on the road
//   ... --cost: how long a picture takes with the smoke and without it, instead of pictures. Nothing else may run beside it
// Views: chase and close as in the game, the others go along with the car (side, rear, front, wheel, marks, drone, high, above) or stand beside the road (stand).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2), arg = (n, usual) => args.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? usual, out = args.find(a => !a.startsWith('--')) || '/tmp/smoke';
const repo = fileURLToPath(new URL('..', import.meta.url)), root = path.resolve(arg('root', repo)), [width, height] = arg('size', '960x540').split('x').map(Number), views = arg('views', 'chase,side,rear,drone').split(','), film = +arg('film', 0), fps = +arg('fps', 30);
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.json': 'application/json', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { // the driver comes from this repo, the game from root
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const file = path.join(url.startsWith('/app/') ? repo : root, path.normalize(url)).replace(/\/$/, '/index.html');
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
fs.mkdirSync(out, { recursive: true });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: +arg('sharp', 1) });
if (arg('tyres')) await page.addInitScript(([key, car, [front, back]]) => localStorage.setItem(key, JSON.stringify({ lookBy: { [car]: { fit: { front, back } } } })), [`ford_racing_drift_${arg('page', 'next').replace(/-/g, '_')}`, arg('car', 'ford_mustang_gtd_2025'), arg('tyres').split('-').map(t => t.split('/').map(Number))]);
await page.addInitScript(() => { window.dice = 1; Math.random = () => (window.dice = window.dice * 48271 % 2147483647) / 2147483647; }); // the same smoke in every build
page.on('pageerror', e => console.log('ERROR', e.message));
page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('CONSOLE', m.text().slice(0, 600)); });
await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
await page.goto(`http://127.0.0.1:${server.address().port}/${arg('page') ? `${arg('page')}/` : ''}?car=${arg('car', 'ford_mustang_gtd_2025')}&track=${arg('track', 'depot')}&mode=${arg('mode', 'drift')}&sky=${arg('sky', 'clear')}&tod=${arg('tod', 'day')}#test`);
await page.waitForFunction(() => window.game?.sim?.mode === 'play', null, { timeout: 90000 });
await page.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await page.evaluate(async ([lag, clean]) => {
  const { createDrifter } = await import('/app/test/drifter.js');
  game.pause(true);
  const { sim, stage } = game, c = sim.state;
  c.cd = 0;
  window.dice = 1;
  for (let k = 0; k < 60 && !stage.photos?.ready; k++) { game.drawOnce(0.05); await new Promise(done => setTimeout(done, 60)); }
  stage.photos?.now?.();
  const driver = createDrifter(sim, { pace: 0.9 });
  let t = 0, place;
  const trail = [], KEYS = ['x', 'y', 'a', 'vx', 'vy', 'av'];
  function follow() { // set back onto the lead car's line; the tyres then work with that movement
    const lead = c.v39?.b;
    if (!lag || lead?.state !== 'go') return;
    trail.push(KEYS.map(k => lead[k]));
    if (trail.length > lag * 120) trail.shift().forEach((v, i) => { c[KEYS[i]] = v; });
  }
  window.shots = {
    /** Drives on to this moment. each: seconds between pictures that nobody sees, so that whatever moves with the pictures does. */
    to(end) { while (t < end - 1e-6) { game.step(1 / 120, trail.length > lag * 120 - 1 && lag ? { throttle: 1, brake: 0, steer: 0 } : driver.input(1 / 120)); follow(); t += 1 / 120; } },
    picture(view, dt) {
      const pose = game.stand?.() || c, way = Math.atan2(c.vy, c.vx), z = pose.z || 0;
      if (view === 'chase' || view === 'close') { game.camera = view === 'close' ? 4 : 0; game.drawOnce(dt); return document.querySelector('canvas').toDataURL('image/jpeg', 0.93); }
      const from = (a, far, side, up, tf = 0, ts = 0, tu = 6) => { const s = Math.sin(a), k = Math.cos(a), at = (f, l, h) => [c.x + k * f - s * l, z + h, c.y + s * f + k * l]; return { eye: at(far, side, up), target: at(tf, ts, tu) }; };
      const inward = Math.sign(c.vx * Math.sin(c.a) - c.vy * Math.cos(c.a)) || 1; // the side that the nose points to
      if (view === 'stand' && !place) { const s = Math.sin(way), k = Math.cos(way); place = [c.x + k * 330 + s * 120 * inward, z + 16, c.y + s * 330 - k * 120 * inward]; }
      const v = { side: () => ({ ...from(c.a, 6, 150 * inward, 13, -14, 0, 9), fov: 32 }), rear: () => ({ ...from(c.a, -105, 75 * inward, 11, -12, 0, 8), fov: 38 }), wheel: () => ({ ...from(c.a, -34, 62 * inward, 7, -20, 6 * inward, 6), fov: 34 }), marks: () => ({ ...from(way, -66, 0, 30, -20, 0, 0), fov: 34 }), drone: () => ({ ...from(way, -150, 30, 55, 10, 0, 4), fov: 58 }), front: () => ({ ...from(c.a, 95, 95 * inward, 12, -8, 0, 8), fov: 34 }), high: () => ({ ...from(way, -190, 130, 150, -40, 0, 0), fov: 40 }), above: () => ({ ...from(way, -60, 0, 230, -45, 0, 0), fov: 48 }), stand: () => ({ eye: place, target: [c.x, z + 9, c.y], fov: 26 }) }[view]();
      if (clean) c.parts.length = 0;
      game.drawAt({ near: 4, ...v }, dt);
      return document.querySelector('canvas').toDataURL('image/jpeg', 0.93);
    },
    /** ms a picture, the middle of 9: with the smoke there is, and without. */
    cost(view) {
      const { parts } = c, own = parts.slice(), all = [[], []], middle = list => list.sort((a, b) => a - b)[list.length >> 1];
      game.renderer.setRatio(1);
      const code = performance.now(); for (let k = 0; k < 200; k++) stage.smoke?.update(parts, undefined, { eye: [0, 0, 0], target: [1, 0, 0] });
      const ms = (performance.now() - code) / 200;
      for (let k = 0; k < 22; k++) { // in turns, so that whatever else the computer does hits both
        parts.length = 0; if (k % 2 === 0) parts.push(...own);
        this.picture(view, 0); const t0 = performance.now(); this.picture(view, 0); all[k % 2].push(performance.now() - t0);
      }
      parts.length = 0; parts.push(...own);
      const [smoke, none] = all.map(middle);
      return `${view}: ${smoke.toFixed(0)} ms, without smoke ${none.toFixed(0)}, own code ${ms.toFixed(2)}`;
    },
    get now() { return { t: +t.toFixed(2), slip: Math.round(driver.slip()), mph: Math.round(c.sp * 0.22), smoke: c.parts.length, treads: c.smoke?.tread?.slice(2).map(w => `${Math.round(w.at)} C ${w.thick.toFixed(2)}`), wide: c.smoke?.rubber?.tyres[1].wide }; },
  };
}, [+arg('follow', 0), args.includes('--clean')]);
const save = (name, data) => fs.writeFileSync(path.join(out, name), Buffer.from(data.split(',')[1], 'base64')), moments = arg('at', '9').split(',').map(Number);
if (film) for (const v of views) fs.mkdirSync(path.join(out, v), { recursive: true });
for (const at of film ? Array.from({ length: Math.round(film * fps) }, (_, k) => moments[0] + k / fps) : moments) {
  if (at === moments[0] && film) await page.evaluate(at => shots.to(at - 1), at);
  await page.evaluate(at => shots.to(at), at);
  const k = Math.round((at - moments[0]) * fps);
  if (args.includes('--cost')) for (const v of views) console.log(await page.evaluate(v => shots.cost(v), v));
  else for (const v of views) save(film ? `${v}/${String(k).padStart(4, '0')}.jpg` : `${v}-${at}.jpg`, await page.evaluate(([v, dt]) => { if (!dt) for (let i = 0; i < 12; i++) shots.picture(v, 0.05); return shots.picture(v, dt || 0); }, [v, film ? 1 / fps / views.length : 0]));
  if (!film || k % 30 === 0) console.log(at, JSON.stringify(await page.evaluate(() => shots.now)));
}
await browser.close();
server.close();
