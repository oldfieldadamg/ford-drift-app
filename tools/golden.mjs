// Writes down what v4.8 (Ford_Racing_Drift_App_v4.8.html) says and makes, where the game still does the same: menu, sound, wheels, cockpits, Track Builder, Car Workshop, online boards. And the cars of cars/ as the game reads them.
//   node tools/golden.mjs            write app/test/live and app/data/cars
//   node tools/golden.mjs --check    do it again and compare with the files, writing nothing
//   node tools/golden.mjs sound ...  only wheels, menu, sound, cockpit, workshop, online, tracks, or cars whose name contains one of the words
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { installRecorder } from './golden-page.mjs';
import { installSoundRecorder } from './golden-sound.mjs';
import { installOnlineRecorder } from './golden-online.mjs';
import { installTrackRecorder } from './golden-tracks.mjs';
import { installWorkshopRecorder } from './golden-workshop.mjs';
import { installCockpitRecorder } from './golden-cockpit.mjs';
import { DRIVE } from '../app/test/cockpit-drive.js';
import { CAR_FILES, MODELS } from '../app/test/own-cars.js';
import { americanCar } from './american.mjs';
import { NEXT, RUNS, VALUES } from '../app/test/online-cases.js';
import * as own from '../app/test/own-tracks.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = { cars: 'app/data/cars', live: 'app/test/live' };
const args = process.argv.slice(2);
const check = args.includes('--check');
const words = args.filter(a => !a.startsWith('--'));
const wanted = name => !words.length || words.some(w => name.includes(w));

// Everything in a car file except the 3D model.
const CARS = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'cars')).filter(f => f.endsWith('.drcar.json'))
  .map(f => ({ ...JSON.parse(fs.readFileSync(path.join(ROOT, 'cars', f), 'utf8')), bin: '' })).map(p => [p.uid, p]));
const html = fs.readFileSync(path.join(ROOT, 'Ford_Racing_Drift_App_v4.8.html'), 'utf8');
const server = http.createServer((req, res) => {
  if (req.url !== '/') { res.statusCode = 404; res.end(); return; }
  res.setHeader('content-type', 'text/html');
  res.end(html);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });

// A fresh copy of the game with a frozen screen, no network and no online cars.
async function openGame() {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.route('**/*', r => (r.request().url() === origin + '/' ? r.continue() : r.abort()));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(origin);
  await page.waitForFunction(() => { try { return save.gmTuneV === 47 && document.readyState === 'complete'; } catch { return false; } });
  await page.waitForTimeout(600); // start-up code on short timers
  await page.evaluate(installSoundRecorder);
  await page.evaluate(installTrackRecorder);
  await page.evaluate(installWorkshopRecorder);
  await page.evaluate(installOnlineRecorder);
  await page.evaluate(installCockpitRecorder);
  await page.evaluate(installRecorder);
  return page;
}

const files = {};
const put = (dir, name, data) => { files[`${OUT[dir]}/${name}.json`] = data; };
// One array entry per line keeps later diffs readable without making the files much bigger.
const lines = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]';

try {
  const first = await openGame();
  for (const id of Object.keys(CARS).filter(wanted)) put('cars', id, JSON.stringify(americanCar(await first.evaluate(p => window.__car(p), CARS[id]))) + '\n');
  if (wanted('wheels')) put('live', 'wheels', JSON.stringify(await first.evaluate(p => window.__wheels(p), [CARS.f150_raptor_r, CARS.ford_gt_2017]), null, 0).replace(/\},\{"car"/g, '},\n{"car"') + '\n');
  if (wanted('menu')) put('live', 'menu', lines(await first.evaluate(p => window.__menu(p), Object.values(CARS))) + '\n');
  if (wanted('sound')) put('live', 'sound', '{\n' + Object.entries(await first.evaluate(() => window.__sound())).map(([k, v]) => `"${k}":${lines(v)}`).join(',\n') + '\n}\n'); // last: it leaves the page's sound in pieces
  await first.close();
  if (wanted('cockpit')) {
    const page = await openGame(), out = { mustang: await page.evaluate(() => window.__cockpit()) }, dir = path.join(ROOT, 'cars');
    for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.drcar.json'))) { const file = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); out[file.uid] = await page.evaluate(p => window.__cockpit(p), file); }
    const drive = await page.evaluate(d => window.__dice(d), DRIVE);
    if (page.errors.length) throw new Error(`cockpit: ${page.errors[0]}`);
    await page.close();
    put('live', 'cockpit', `{\n"cars":{\n${Object.entries(out).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n')}\n},\n"drive":${lines(drive)}\n}\n`);
  }
  if (wanted('workshop')) {
    const page = await openGame(), models = Object.fromEntries(Object.entries(MODELS()).map(([n, m]) => [n, { sets: m.sets, files: Object.fromEntries(Object.entries(m.files).map(([f, b]) => [f, b.toString('base64')])) }]));
    const cars = Object.fromEntries(CAR_FILES.map(f => [f, JSON.parse(fs.readFileSync(path.join(ROOT, `cars/${f}.drcar.json`), 'utf8'))])), made = await page.evaluate(d => window.__workshop(d), { models, cars });
    if (page.errors.length) throw new Error(`workshop: ${page.errors[0]}`);
    await page.close();
    put('live', 'workshop', `{\n${Object.entries(made).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  }
  if (wanted('tracks') || wanted('online')) {
    const page = await openGame(), made = await page.evaluate(d => window.__tracks(d), { tracks: own.TRACKS, edits: own.EDITS, texts: own.TEXTS, taps: own.TRACES, pixels: [...own.picture()] });
    const drawn = made.tracks; // { id: { spec, ... } }
    await page.evaluate(specs => window.__own(specs), Object.fromEntries(Object.entries(drawn).map(([id, d]) => [id, d.spec])));
    for (const id of Object.keys(drawn)) drawn[id].solid = await page.evaluate(k => window.__colliders(k), id);
    const online = wanted('online') && await page.evaluate(d => window.__online(d), { runs: RUNS, next: NEXT, values: VALUES, own: Object.keys(drawn) });
    if (page.errors.length) throw new Error(`tracks: ${page.errors[0]}`);
    await page.close();
    if (online) put('live', 'online', `{\n${Object.entries(online).map(([k, v]) => `"${k}":${Array.isArray(v) ? JSON.stringify(v) : `{\n${Object.entries(v).map(([n, x]) => `${JSON.stringify(n)}:${JSON.stringify(x)}`).join(',\n')}\n}`}`).join(',\n')}\n}\n`);
    put('live', 'tracks', '{\n' + Object.entries(made).map(([k, v]) => `"${k}":${Array.isArray(v) ? lines(v) : `{\n${Object.entries(v).map(([n, x]) => `${JSON.stringify(n)}:${JSON.stringify(x)}`).join(',\n')}\n}`}`).join(',\n') + '\n}\n');
  }
} finally {
  await browser.close();
  server.close();
}

let bad = 0;
for (const [f, text] of Object.entries(files)) {
  const full = path.join(ROOT, f);
  if (check) {
    // The order of the save's keys depends on which start-up timer came first, so compare what the files say.
    if (!fs.existsSync(full) || !isDeepStrictEqual(JSON.parse(fs.readFileSync(full, 'utf8')), JSON.parse(text))) { bad++; console.log(`DIFFERENT ${f}`); }
  } else {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
  }
}
console.log(check ? `${Object.keys(files).length - bad} of ${Object.keys(files).length} files identical` : `${Object.keys(files).length} files written`);
if (bad) process.exitCode = 1;
