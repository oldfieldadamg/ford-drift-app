// Drives the built page in next/ with real key presses and checks it against the budgets in docs/rewrite-plan.md.
//   npm run build && node tools/drive-next.mjs [folder for screenshots]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)), shots = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
let bytes = 0;
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  if (!file.startsWith(path.join(root, 'next')) || !fs.existsSync(file)) { r.writeHead(404).end(); return; }
  const body = fs.readFileSync(file);
  bytes += body.length;
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const results = [], check = (name, ok, detail) => { results.push(ok); console.log(`${ok ? 'ok    ' : 'FAILED'} ${name}: ${detail}`); };
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 }), problems = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) problems.push(`${r.status()} ${r.url()}`); });
  const live = '{"credits":4321,"color":"#1d5fd0","opts":{"camDr":0},"other":[1,2]}';
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_v2', v), live);
  await page.goto(`http://127.0.0.1:${server.address().port}/next/#test`);
  await page.waitForFunction(() => window.game?.sim.state?.cd <= 0, null, { timeout: 60000 });

  const until = (what, ms = 40000) => page.waitForFunction(what, null, { timeout: ms, polling: 50 });
  const from = await page.evaluate(() => [game.sim.state.x, game.sim.state.y]);
  await page.keyboard.down('KeyW');
  await until(() => game.sim.state.sp * 0.22 > 45);
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.down('Space');
  await until(() => game.sim.state.slip > 30);
  await page.keyboard.up('Space');
  await until(() => game.sim.state.parts.length > 40);
  const s = await page.evaluate(() => { const { sp, slip, maxAngle, x, y } = game.sim.state; return { sp, slip, maxAngle, x, y, ...game.renderer.info }; });
  if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'skid-pad.png') }); }
  await page.keyboard.press('Escape');
  const paused = await page.evaluate(async () => { const { x, y } = game.sim.state; await new Promise(r => setTimeout(r, 300)); return game.sim.state.x === x && game.sim.state.y === y; });
  const kept = await page.evaluate(() => [localStorage.getItem('ford_racing_drift_v2'), JSON.parse(localStorage.getItem('ford_racing_drift_next')).credits]);

  check('no console errors', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  check('handbrake turn from the keyboard', s.maxAngle > 30 && Math.hypot(s.x - from[0], s.y - from[1]) > 200, `${Math.round(s.maxAngle)} degree slide at ${Math.round(s.sp * 0.22)} mph`);
  check('draws under 160', s.draws < 160, s.draws);
  check('triangles under 245,000', s.triangles < 245000, s.triangles.toLocaleString());
  check('download under 3 MB', bytes < 3e6, `${(bytes / 1e6).toFixed(2)} MB before the server compresses text`);
  check('pause stops the car', paused, paused);
  check('live save unchanged, new save written', kept[0] === live && kept[1] === 4321, kept[1]);
} finally {
  await browser.close();
  server.close();
}
process.exitCode = results.every(Boolean) && results.length ? 0 : 1;
