// Drives into things that can break and takes pictures of it, in the built game:
//   node tools/smash-shots.mjs <folder> [--next=next] [--size=1] [--frames=6] [--film=24] track:kind[:mph[:car[:number]]] ...
// kind: of KINDS in physics/smash.js, or tree; tree<60 takes only trees that break at less than 60 kJ. number: the how manyth of its kind, the nearest to the road is 0. --film: so many pictures a second, all of them, for a video. --tall=8: only trees of at least 8 m that stand by themselves. --far, --high, --side, --ahead: where the camera is. --damage: waits until the car can be bent. --replay: once more from the recording of the drone replay.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2), option = (name, usual) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] || usual, [out, ...wanted] = args.filter(a => !a.startsWith('--'));
const root = fileURLToPath(new URL('../', import.meta.url)), size = +option('size', 1), next = option('next', 'next'), film = +option('film', 0), frames = +option('frames', 6), seconds = +option('seconds', film ? 2.6 : 1.6), side = +option('side', 0.9), far = +option('far', 110), tall = +option('tall', 0), high = +option('high', 34), ahead = +option('ahead', 25);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
for (const w of wanted) {
  const [track, kind, mph = 40, car = 'mustang', number = 0] = w.split(':'), page = await browser.newPage({ viewport: { width: 640 * size, height: 360 * size } });
  page.on('pageerror', e => console.log('  error:', String(e.stack).slice(0, 600))); page.on('console', m => { if (m.type() === 'error') console.log('  console:', m.text().slice(0, 300)); });
  await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/${next}/index.html?car=${car}&track=${track}&mode=${option('mode', 'ta')}&sky=clear&tod=day#test`);
  await page.waitForFunction(() => window.game?.sim?.mode === 'play', null, { timeout: 90000 });
  await page.waitForTimeout(1500); // trees and photos
  if (args.includes('--damage')) await page.waitForFunction(() => game.denting.now, null, { timeout: 40000 }).catch(() => console.log('  this car does not bend'));
  const told = await page.evaluate(({ kind, mph, number, side, far, tall, high, ahead }) => {
    game.pause(true);
    const { sim } = game, c = sim.state, road = l => Math.min(...sim.track.pts.map(p => (p[0] - l.x) ** 2 + (p[1] - l.y) ** 2)), [what, most = Infinity] = kind.split('<'), all = [...sim.track.breaks, ...c.props.filter(p => p.t === 'cap').map(p => ({ kind: p.D.kind, x: p.x, y: p.y, yaw: p.yb, hz: p.D.hz, hold: 0 }))].filter(l => l.kind === what && l.hold < most * 1000 && (l.tall || 1e9) > tall * 10.17).map(l => [road(l), l]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    const T = sim.track, clear = (l, a) => { for (let d = -100; d <= 90; d += 8) { if (Math.abs(d) < 14 + (l.hz || 4)) continue; const x = l.x + Math.cos(a) * d, y = l.y + Math.sin(a) * d; if (T.colL.some(o => o.loose !== l && (o.loose?.kind !== what || tall) && (o.hx === undefined ? Math.hypot(o.x - x, o.z - y) < 13 + (o.r || 0) : Math.abs((x - o.x) * o.c - (y - o.z) * o.s) < o.hx + 13 && Math.abs((x - o.x) * o.s + (y - o.z) * o.c) < o.hz + 13)) || c.props.some(q => q.D.kind !== what && Math.hypot(q.x - x, q.y - y) < 16 + Math.min(20, Math.max(q.D.hx || 0, q.D.hz || 0)))) return false; } return true; };
    let way = 0, seen = 0, L; for (const l of all) { const own = l.yaw === undefined ? 0 : -l.yaw + Math.PI / 2; way = [own, own + Math.PI, own + 1.57, own - 1.57].slice(0, l.yaw === undefined ? 4 : 2).find(q => clear(l, q)); if (way !== undefined && seen++ === number) { L = l; break; } } // nothing else in the way
    if (!L && (L = all[number])) way = L.yaw === undefined ? 0 : -L.yaw + Math.PI / 2; if (!L) return `nothing of the kind: ${[...new Set(sim.track.breaks.map(l => l.kind))]}`;
    const a = way, v = mph / 0.22, away = 60 + (L.hz || 4);
    c.cd = 0; Object.assign(c, { x: L.x - Math.cos(a) * away, y: L.y - Math.sin(a) * away, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sp: v, av: 0, z: null });
    game.step(1 / 240, { steer: 0, throttle: 0, brake: 0 }); if (c.crawl) Object.assign(c.crawl, { vx: c.vx = Math.cos(a) * v, vy: -(c.vy = Math.sin(a) * v) }) && Object.assign(c.crawl, { vx: c.vx / 10.17, vy: -c.vy / 10.17 }); const z = c.z || 0;
    window.shoot = dt => {
      if (dt) for (let t = 0; t < dt - 1e-6; t += 1 / 120) game.step(1 / 120, { steer: 0, throttle: 0.3, brake: 0 });
      const at = [L.x + Math.cos(a) * ahead, z + 12 * Math.min(1, far / 80), L.y + Math.sin(a) * ahead], w = a + Math.PI - side;
      const eye = [at[0] + Math.cos(w) * far, z + high + far * 0.12, at[2] + Math.sin(w) * far];
      const t0 = performance.now(); game.drawAt({ eye, target: at, fov: 42, near: 2 }, dt); return performance.now() - t0;
    };
    for (let k = 0; k < 25; k++) shoot(1e-7);
    return `${all.length} of them, ${L.hold} J`;
  }, { kind, mph: +mph, number: +number, side, far, tall, high, ahead });
  console.log(w, told); if (/^nothing/.test(told)) { await page.close(); continue; }
  await page.waitForTimeout(1200); await page.evaluate(() => { for (let k = 0; k < 3; k++) shoot(1e-7); }); // what moves and draws the pieces is loaded once the car moves
  const many = film ? Math.round(film * seconds) : frames, name = w.replace(/[:<]/g, '-');
  let slow = 0;
  for (let k = 0; k < many; k++) {
    if (film) await page.waitForTimeout(1000 / film); // the damage is worked out beside the game, in real time
    const [data, ms] = await page.evaluate(dt => { const ms = shoot(dt); return [document.querySelector('canvas').toDataURL('image/jpeg', 0.92), ms]; }, k ? seconds / many : 1e-7);
    slow = Math.max(slow, ms);
    fs.writeFileSync(path.join(out, `${name}.${String(k).padStart(3, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
  }
  console.log('  ', await page.evaluate(() => { const { state: c, track: T } = game.sim; return `${T.breaks.filter(l => l.gone).map(l => l.kind)} gone, ${c.bits.length} pieces, ${(Math.hypot(c.vx, c.vy) * 0.22).toFixed(0)} mph, ${game.renderer.info?.render?.calls ?? game.renderer.info?.calls} draws`; }), `slowest picture ${slow.toFixed(0)} ms`);
  await page.close();
}
await browser.close();
server.close();
