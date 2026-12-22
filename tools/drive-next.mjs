// Drives the built page in next/ with real key presses and checks it against the budgets in docs/rewrite-plan.md.
//   npm run build && node tools/drive-next.mjs [--shots=folder] [track ...]
// Without track names: a real drive on the skid pad, then all 23 tracks, a few at a time (about a minute).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { TRACKS } from '../app/src/core/choose.js';

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), shots = args.find(a => a.startsWith('--shots='))?.slice(8), named = args.filter(a => !a.startsWith('--'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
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
const origin = () => `http://127.0.0.1:${server.address().port}/next/`;

async function newPage(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }), problems = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) problems.push(`${r.status()} ${r.url()}`); });
  return { page, problems };
}

async function skidPad() {
  const { page, problems } = await newPage(960, 540);
  const live = '{"credits":4321,"color":"#1d5fd0","opts":{"camDr":0},"other":[1,2]}';
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_v2', v), live);
  await page.goto(origin() + '#test');
  await page.waitForFunction(() => window.game?.sim?.state?.cd <= 0, null, { timeout: 60000 });

  const until = (what, ms = 40000) => page.waitForFunction(what, null, { timeout: ms, polling: 50 });
  const size = bytes; // before other pages load anything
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
  check('download under 3 MB', size < 3e6, `${(size / 1e6).toFixed(2)} MB before the server compresses text`);
  check('pause stops the car', paused, paused);
  check('live save unchanged, new save written', kept[0] === live && kept[1] === 4321, kept[1]);
  // Changing track leaves nothing behind. Two rounds first, so that everything shared has been loaded.
  const memory = await page.evaluate(async () => {
    const go = track => game.open({ track, mode: 'drift', weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); return game.look(0.1); });
    const first = [];
    for (const t of ['fair', 'depot']) first.push(await go(t));
    let last;
    for (let i = 0; i < 5; i++) for (const t of ['fair', 'depot']) last = await go(t);
    return [first[1], last].map(m => `${m.geometries} geometries, ${m.textures} textures`);
  });
  check('ten changes of track leave nothing behind', memory[0] === memory[1], memory.join(' then '));
  await page.close();
}

async function onTrack(track) {
  const { page, problems } = await newPage(160, 90);
  await page.goto(`${origin()}?track=${track}#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await page.keyboard.down('KeyW');
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 20, null, { timeout: 30000, polling: 50 }).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  const most = await page.evaluate(() => {
    game.pause(true);
    const views = Array.from({ length: 24 }, (_, i) => game.look(i / 24));
    return { draws: Math.max(...views.map(v => v.draws)), triangles: Math.max(...views.map(v => v.triangles)) };
  });
  const ok = moved && !problems.length && most.draws < 230 && most.triangles < 520000;
  check(track, ok, `${moved ? 'drives' : 'DOES NOT MOVE'}, up to ${most.draws} draws and ${most.triangles.toLocaleString()} triangles${problems.length ? ', ' + problems.slice(0, 2).join(' | ') : ''}`);
  await page.close();
}

try {
  if (!named.length) await skidPad();
  const queue = named.length ? named : Object.keys(TRACKS);
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const t = queue.shift(); await onTrack(t).catch(e => check(t, false, e.message)); } }));
} finally {
  await browser.close();
  server.close();
}
process.exitCode = results.every(Boolean) && results.length ? 0 : 1;
