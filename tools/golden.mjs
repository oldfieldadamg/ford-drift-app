// Records what v4.8 (Ford_Racing_Drift_App_v4.8.html) does, so the copied driving model can be checked against it.
//   node tools/golden.mjs            write app/test/golden, app/data/colliders, app/data/cars, app/test/live
//   node tools/golden.mjs --check    record again and compare with the files, writing nothing
//   node tools/golden.mjs depot ...  only recordings, tracks and cars whose name contains one of the words
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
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
import { NEXT, RUNS, VALUES } from '../app/test/online-cases.js';
import * as own from '../app/test/own-tracks.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = { golden: 'app/test/golden', colliders: 'app/data/colliders', cars: 'app/data/cars', live: 'app/test/live' };
const args = process.argv.slice(2);
const check = args.includes('--check');
const words = args.filter(a => !a.startsWith('--'));
const wanted = name => !words.length || words.some(w => name.includes(w));

// Everything in a car file except the 3D model.
const CARS = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'cars')).filter(f => f.endsWith('.drcar.json'))
  .map(f => ({ ...JSON.parse(fs.readFileSync(path.join(ROOT, 'cars', f), 'utf8')), bin: '' })).map(p => [p.uid, p]));
const SCENARIOS = [
  { name: 'mustang-depot-drift', car: 'mustang', track: 'depot', mode: 'drift' },
  { name: 'mustang-fair-ta', car: 'mustang', track: 'fair', mode: 'ta' },
  { name: 'mustang-haruna-ta', car: 'mustang', track: 'haruna', mode: 'ta' },
  { name: 'mustang-offroad-ta', car: 'mustang', track: 'offroad', mode: 'ta', save: { rally: { mustang: true } } },
  { name: 'raptor-offroad-ta', car: 'f150_raptor_r', track: 'offroad', mode: 'ta' },
  { name: 'corvette-suzuka-ta', car: 'chevrolet_corvette_c8', track: 'suzuka', mode: 'ta', save: { up: { turbo: 2 } } },
  { name: 'ae86-depot-drift', car: 'toyota_ae86_trueno', track: 'depot', mode: 'drift' },
  { name: 'rb22-suzuka-ta', car: 'redbull_rb22_2026', track: 'suzuka', mode: 'ta' },
  // the first recording's inputs again, at the step sizes of a 60 Hz and a 120 Hz screen
  { name: 'mustang-depot-drift-120', like: 'mustang-depot-drift', split: 2 },
  { name: 'mustang-depot-drift-240', like: 'mustang-depot-drift', split: 4 },
  // the modes: a race to the flag, other cars in the field, dirt, a mountain road, the Drag Strip, tandem, rain, manual gears, a lap record with its ghost
  ...[
    { name: 'race-fair', car: 'mustang', track: 'fair', mode: 'race', clean: true, ends: true, drive: 150, save: { gm: { rLaps: 1 } } },
    { name: 'race-suzuka-mixed', car: 'ford_gt_2017', track: 'suzuka', mode: 'race', clean: true, drive: 40, others: ['chevrolet_corvette_c8', 'f150_raptor_r', 'toyota_ae86_trueno'], save: { gm: { bots: 7, botCars: 'mixed', grid: 'middle', diff: 'hard' } } },
    { name: 'race-offroad', car: 'f150_raptor_r', track: 'offroad', mode: 'race', clean: true, drive: 40, others: ['chevrolet_corvette_c8', 'ford_bronco_4dr_2022'], save: { gm: { bots: 4, botCars: 'mixed', grid: 'random', diff: 'easy' } } },
    { name: 'race-haruna', car: 'mustang', track: 'haruna', mode: 'race', save: { gm: { bots: 3, grid: 'front', diff: 'pro' } } },
    { name: 'drag-auto', car: 'mustang', track: 'drag', mode: 'drag', react: 0.2, ends: true, others: ['ford_gt_2017'], save: { gm: { dOpp: 'ford_gt_2017' } } },
    { name: 'drag-manual', car: 'chevrolet_corvette_c8', track: 'drag', mode: 'drag', react: 0.05, manual: true, ends: true, save: { gm: { dGear: 'manual', dTree: 'pro' } } },
    { name: 'drag-red', car: 'mustang', track: 'drag', mode: 'drag', react: -0.3, ends: true, save: { gm: { dDist: 'eighth', dOpp: 'none' } } },
    { name: 'tandem-depot', car: 'mustang', track: 'depot', mode: 'drift', drive: 40, save: { gm: { tandem: true } } },
    { name: 'rain-suzuka-ta', car: 'mustang', track: 'suzuka', mode: 'ta', save: { wx: { sky: 'rain', tod: 'night' } } },
    { name: 'rain-depot-drift', car: 'toyota_ae86_trueno', track: 'depot', mode: 'drift', save: { wx: { sky: 'rain', tod: 'day' } } },
    { name: 'manual-suzuka-ta', car: 'chevrolet_corvette_c8', track: 'suzuka', mode: 'ta', manual: true, save: { opts: { gears: 'manual' } } },
    { name: 'manual-depot-drift', car: 'mustang', track: 'depot', mode: 'drift', manual: true, save: { opts: { gears: 'manual' } } },
    { name: 'lap-fair-ta', car: 'mustang', track: 'fair', mode: 'ta', clean: true, ends: true, drive: 200, save: { gm: { taLaps: 2 } } },
  ].map(s => ({ ...s, modes: true, cars: [s.car, ...(s.others || [])].filter(c => c !== 'mustang') })),
  // tracks drawn in the Track Builder: a circuit with a second way round, a stage over a hill, dirt with hills and jumps
  { name: 'own-circuit-drift', car: 'mustang', track: 'owncircuit', mode: 'drift' },
  { name: 'own-stage-ta', car: 'mustang', track: 'ownstage', mode: 'ta' },
  { name: 'own-dirt-ta', car: 'f150_raptor_r', track: 'owndirt', mode: 'ta' },
];

// The game file with one seam added: the recorder supplies the raw driver input.
function patchedGame() {
  const src = fs.readFileSync(path.join(ROOT, 'Ford_Racing_Drift_App_v4.8.html'), 'utf8');
  const seam = 'function readInput(){';
  if (src.split(seam).length !== 2) throw new Error('readInput() not found exactly once in v4.8');
  return src.replace(seam, seam + 'if(window.__input)return Object.assign({},window.__input);');
}

const html = patchedGame();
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
const recordingText = r => '{\n' + Object.entries(r)
  .map(([k, v]) => `"${k}":${['samples', 'events'].includes(k) ? lines(v) : JSON.stringify(v)}`).join(',\n') + '\n}\n';

const recorded = {};
let drawn = {}; // { id: { spec, ... } } from v4.8's Track Builder
async function record(s) {
  const base = s.like ? await recorded[s.like] : null;
  const page = await openGame();
  const def = base
    ? { ...base, like: s.like, split: s.split }
    : { ...s, ...(drawn[s.track] && { save: { ...s.save, custom: { [s.track]: drawn[s.track].spec } } }), pkgs: (s.cars || [s.car]).filter(c => c !== 'mustang').map(c => CARS[c]), split: 1 };
  const { run, stats } = await page.evaluate(d => window.__record(d), def);
  if (page.errors.length) throw new Error(`${s.name}: ${page.errors[0]}`);
  await page.close();
  put('golden', s.name, recordingText(run));
  console.log(`${s.name}: ${run.samples.length} samples, ${stats}`);
  return run;
}

async function colliders(tracks) {
  const page = await openGame();
  for (const t of tracks) {
    const c = await page.evaluate(k => window.__colliders(k), t);
    put('colliders', t, JSON.stringify(c) + '\n');
    console.log(`${t}: ${c.b.length} boxes, ${c.c.length} circles, ${c.props.length} movable, ${(c.walls || []).length} walls`);
  }
  if (page.errors.length) throw new Error(`colliders: ${page.errors[0]}`);
  await page.close();
}

try {
  const first = await openGame();
  const tracks = (await first.evaluate(() => Object.keys(TRACK_DEFS))).filter(wanted);
  for (const id of Object.keys(CARS).filter(wanted)) put('cars', id, JSON.stringify(await first.evaluate(p => window.__car(p), CARS[id])) + '\n');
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
  if (wanted('tracks') || wanted('online') || SCENARIOS.some(s => own.TRACKS[s.track] && wanted(s.name))) {
    const page = await openGame(), made = await page.evaluate(d => window.__tracks(d), { tracks: own.TRACKS, edits: own.EDITS, texts: own.TEXTS, taps: own.TRACES, pixels: [...own.picture()] });
    drawn = made.tracks;
    await page.evaluate(specs => window.__own(specs), Object.fromEntries(Object.entries(drawn).map(([id, d]) => [id, d.spec])));
    for (const id of Object.keys(drawn)) drawn[id].solid = await page.evaluate(k => window.__colliders(k), id);
    const online = wanted('online') && await page.evaluate(d => window.__online(d), { runs: RUNS, next: NEXT, values: VALUES, own: Object.keys(drawn) });
    if (page.errors.length) throw new Error(`tracks: ${page.errors[0]}`);
    await page.close();
    if (online) put('live', 'online', `{\n${Object.entries(online).map(([k, v]) => `"${k}":${Array.isArray(v) ? JSON.stringify(v) : `{\n${Object.entries(v).map(([n, x]) => `${JSON.stringify(n)}:${JSON.stringify(x)}`).join(',\n')}\n}`}`).join(',\n')}\n}\n`);
    put('live', 'tracks', '{\n' + Object.entries(made).map(([k, v]) => `"${k}":${Array.isArray(v) ? lines(v) : `{\n${Object.entries(v).map(([n, x]) => `${JSON.stringify(n)}:${JSON.stringify(x)}`).join(',\n')}\n}`}`).join(',\n') + '\n}\n');
  }
  const jobs = SCENARIOS.filter(s => wanted(s.name));
  const names = new Set(jobs.map(s => s.name));
  for (const s of jobs) if (s.like && !names.has(s.like)) throw new Error(`${s.name} needs ${s.like}`);
  // Heavy pages: run a few at a time.
  const workers = Math.max(1, Math.min(4, os.cpus().length));
  const queue = jobs.map(s => () => (recorded[s.name] = record(s)));
  for (let i = 0; i < workers; i++) {
    const part = tracks.filter((_, k) => k % workers === i);
    if (part.length) queue.push(() => colliders(part));
  }
  await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await queue.shift()(); }));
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
