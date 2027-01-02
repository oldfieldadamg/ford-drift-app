// Drives the built game, from the website's main page, with real key presses and checks it against the budgets in docs/rewrite-plan.md.
//   npm run build && node tools/drive-next.mjs [--shots=folder] [menu, phone, modes, cockpit, sound, builder, workshop, online, saves, track or car id, tandem:<track>, race:<track> ...]
// "bench": only the benchmark cars and tracks, for checks during work. Everything (no names) before a release.
// "phone" as a name: only the phone and gamepad checks (--all lists every overlap).
// "menu": only the menu at five screen sizes, by mouse, keys and gamepad.
// "sound": only the engine, the music and the radio.
// "builder": only the Track Builder.
// "workshop": only the Car Workshop.
// "launch": only the main page, progress from v4.8 and the way back to it.
// "online": only the online boards, driver names and community tracks, against a made-up server.
// "report": only the bug report button, against the made-up server.
// "saves": only two tabs, full or blocked storage, damaged saves and results without a connection.
// "start": only the skid pad and the size of the start download. "garage": only own and broken cars.
// "cockpit": only the view from the driver's seat and the moving scenery.
// "replay": only the drone replay after a Drift run.
// "taped": only keeping a lap and chasing it in tandem.
// "bookends": only the camera shots before and after a run.
// "screens": every menu, popup, readout and result at 16 screen sizes, for cut-off text, overlaps, pale text and small buttons (see drive-screens.mjs).
// "modes": only races, tandem and the Drag Strip.
// Without names: a real drive on the skid pad, a player's own cars, a phone, a gamepad, then every car and all 23 tracks, a few at a time.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { V39_TRACKS } from '../app/src/modes/tandem.js';
import { bookendChecks } from './drive-bookends.mjs';
import { builderChecks } from './drive-builder.mjs';
import { deviceChecks } from './drive-devices.mjs';
import { cockpitChecks } from './drive-cockpit.mjs';
import { launchChecks } from './drive-launch.mjs';
import { inMenu, menuChecks } from './drive-menu.mjs';
import { onlineChecks } from './drive-online.mjs';
import { replayChecks } from './drive-replay.mjs';
import { tapedChecks } from './drive-taped.mjs';
import { rebuiltChecks } from './drive-rebuilt.mjs';
import { reportChecks } from './drive-report.mjs';
import { savesChecks } from './drive-saves.mjs';
import { screenChecks } from './drive-screens.mjs';
import { seat } from './drive-seat.mjs';
import { soundChecks } from './drive-sound.mjs';
import { workshopChecks } from './drive-workshop.mjs';
import { CARS, TRACKS } from '../app/src/core/choose.js';
import { placeOf } from '../app/src/core/layouts.js';

// A baseline, high grip, a rear engine, a truck, low power with the heaviest model; then sliding, drift, grip, hills, jumps and the strip.
const BENCH = ['mustang', 'ford_mustang_gtd_2025', 'porsche_911_gt3rs_992_2023', 'f150_raptor_r', 'toyota_ae86_trueno', 'skid', 'depot', 'suzuka', 'haruna', 'offroad', 'drag'];
const once = id => placeOf(id) === id || id === 'usairfull' || id === 'usairpad' || id === 'grangepad'; // the layouts of a raceway share their scenery: its first, its longest and its pad stand for all, a name drives any other
const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), shots = args.find(a => a.startsWith('--shots='))?.slice(8), named = args.filter(a => !a.startsWith('--')).flatMap(a => (a === 'bench' ? BENCH : [a]));
const MOUNTAINS = ['haruna', 'irohadown', 'irohaup'];
const TYPES = { '.webmanifest': 'application/json', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
let bytes = 0, later = 0, bends = 0; // bends: the car cut into panels and what bends it, fetched 2.5 s after a run starts; later: the films of the start screen, the photo textures, the letters of the readouts and those on the tyres, the shade in the car's gaps, and the driver, which arrive after the first picture
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  if (!(['next', 'music'].some(d => file.startsWith(path.join(root, d) + path.sep)) || ['index.html', 'Ford_Racing_Drift_App_v4.8.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].some(f => file === path.join(root, f))) || !fs.existsSync(file)) { r.writeHead(404).end(); return; }
  const body = fs.readFileSync(file);
  if (/(photos|reliefs)-[^/]*\.webp$|hud-[^/]*\.woff2$|\.shade$|(on|off)-(tall|wide)-[^/]*\.(mp4|webp)$|(tyre-wall|strokes)-[^/]*\.js$|(driver(-near)?|feet|figure|files|grip|levers|shifting|handbrake|pulling|seats)-[^/]*\.(bin|js)$|(glove|helmet|seat|suit)-[^/]*\.webp$/.test(file)) later += body.length; else if (/^(damage|worker)-[^/]*\.js$|-bent-[^/]*\.bin$/.test(path.basename(file))) bends += body.length; else bytes += body.length;
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const real = [], results = [], check = (name, ok, detail) => { results.push(ok); console.log(`${ok ? 'ok    ' : 'FAILED'} ${name}: ${detail}`); };
const origin = () => `http://127.0.0.1:${server.address().port}/`;

async function newPage(width, height, more) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, ...more }), problems = [];
  page.setDefaultTimeout(60000); // the menu can be used before its first pictures are drawn, and this software renderer stands still for 10 s at each of them
  await page.route(u => /(^|\.)googleapis\.com$/.test(u.hostname), r => { real.push(r.request().url()); return r.abort(); }); // the live database is never asked
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) problems.push(`${r.status()} ${r.url()}`); });
  return { page, problems };
}

async function skidPad() {
  const { page, problems } = await newPage(960, 540);
  const live = '{"credits":4321,"color":"#1d5fd0","opts":{"camDr":0},"other":[1,2]}';
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_v2', v), live);
  await page.goto(origin() + '?track=skid#test');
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
  check('download under 3.05 MB', size < 3.05e6, /* Adam, Dec 24: "Start download is fine at 3.05"; how the limit was set is still to be discussed */ `${(size / 1e6).toFixed(3)} MB before the server compresses text, and ${(later / 1e6).toFixed(2)} MB of photo textures after the first picture`);
  check('damage under 1 MB', bends < 1e6, `${(bends / 1e6).toFixed(2)} MB`);
  check('photo textures and the driver under 2.2 MB', later < 2.2e6, `${(later / 1e6).toFixed(2)} MB`);
  check('pause stops the car', paused, paused);
  check('live save unchanged, new save written', kept[0] === live && kept[1] === 4321, kept[1]);
  // Changing track leaves nothing behind. Two rounds first, so that everything shared has been loaded.
  const memory = await page.evaluate(async () => {
    const people = async () => { while (!game.stage.track.people.crowd) await new Promise(done => setTimeout(done, 50)); }; // they come after the track
    const go = track => game.open({ car: 'mustang', track, mode: 'drift', weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); return people(); }).then(() => game.look(0.1));
    const first = [];
    for (const t of ['lydden', 'depot']) first.push(await go(t));
    let last;
    for (let i = 0; i < 5; i++) for (const t of ['lydden', 'depot']) last = await go(t);
    return [first[1], last].map(m => `${m.geometries} geometries, ${m.textures} textures`);
  });
  check('ten changes of track leave nothing behind', memory[0] === memory[1], memory.join(' then '));
  await page.close();
}

// Changing car leaves nothing behind, a car from the live game's storage drives, and a broken one does no harm.
async function garage() {
  const { page, problems } = await newPage(320, 180);
  await page.goto(origin() + '?track=skid#test');
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  check('a new player gets no empty car storage', !(await page.evaluate(() => indexedDB.databases())).length, 'none made');
  const memory = await page.evaluate(async () => {
    const go = car => game.open({ car, track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); return game.look(0.1); });
    const pair = ['ford_gt_2017', 'ford_shelby_gt500_2020'], first = [];
    for (const c of pair) first.push(await go(c));
    let was = first[1], last;
    for (let round = 0; round < 3; round++) { // the clouds come after the first picture and bring their few pictures along once
      if (round) was = last;
      for (let i = 0; i < 5; i++) for (const c of pair) last = await go(c);
      if (last.geometries === was.geometries && last.textures === was.textures) break;
    }
    return [was, last].map(m => `${m.geometries} geometries, ${m.textures} textures`);
  });
  check('ten changes of car leave nothing behind', memory[0] === memory[1], memory.join(' then '));
  const shaders = await page.evaluate(async () => { // a phone takes a long time to make them, and the page stands still meanwhile
    const go = car => game.open({ car, track: 'skid', mode: 'drift', weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); game.look(0.1); return Math.max(...game.renderer.gl.info.programs.filter(p => /Standard|Physical/.test(p.type)).map(p => p.id)); });
    const cars = ['ford_mustang_gtd_2025', 'ford_gt_2017', 'ford_shelby_gt500_2020'], made = [];
    for (const c of [...cars, ...cars]) made.push(await go(c));
    return made;
  });
  check('cars seen before need no new shaders', shaders[2] === shaders[5], `the newest is number ${shaders[2]}, then ${shaders[5]}`);

  const file = JSON.parse(fs.readFileSync(path.join(root, 'cars/Cartoon_Sports_Car.drcar.json'), 'utf8'));
  await page.evaluate(car => new Promise((done, fail) => { // as the live game stores them
    const r = indexedDB.open('ford_racing_drift', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cars', { keyPath: 'uid' });
    r.onsuccess = () => {
      const t = r.result.transaction('cars', 'readwrite'), s = t.objectStore('cars');
      s.put({ ...car, uid: 'mine', name: 'My car', pack: undefined });
      s.put({ ...car, uid: 'broken', name: 'Broken car', bin: car.bin.slice(0, 1000) });
      s.put({ ...car, uid: 'ford_gt_2017', pack: { id: 'online' } });
      t.oncomplete = () => { r.result.close(); done(); };
      t.onerror = () => fail(t.error);
    };
  }), file);
  await page.goto('about:blank');
  await page.goto(origin() + '#test');
  await inMenu(page);
  await page.waitForTimeout(300);
  await page.evaluate(() => { document.querySelector('dialog[open]')?.close(); game.menu.show('garage'); });
  await page.waitForSelector('.car b');
  const cars = await page.locator('.car b').allTextContents(), using = () => page.evaluate(() => game.sim.car.id), pick = id => page.evaluate(k => document.querySelector(`[data-key="car-${k}"]`).click(), id);
  const road = await page.evaluate(ids => ids.filter(id => document.querySelector(`[data-key="car-${id}"]`)), Object.keys(CARS));
  check('own cars are in the garage of the half where they can drive', road.length === Object.keys(CARS).length - 2 && cars.length === road.length + 2 && cars.includes('My car'), `${road.length} road cars, ${cars.slice(road.length).join(', ')}`);
  await pick('mine');
  await page.waitForFunction(() => game.sim.car.id === 'mine', null, { timeout: 20000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector('#menu.busy'));
  await page.click('[data-key="start"]');
  const own = await page.waitForFunction(() => !game.paused && game.sim.state.car.id === 'mine', null, { timeout: 30000 }).then(() => true, () => false);
  check('an own car drives', own && !problems.length, problems.slice(0, 2).join(' | ') || 'yes');
  const raced = await page.evaluate(() => game.open({ car: 'mine', track: 'depot', mode: 'race', weather: { sky: 'clear', tod: 'day' } }).then(() => { const m = game.look(0.1); return [game.sim.state.bots.length, m.triangles]; }));
  check('an own car races against its like', raced[0] > 0 && raced[1] < 520000 && !problems.length, problems[0] || `${raced[0]} others, ${raced[1].toLocaleString()} triangles`);
  await page.evaluate(() => game.toMenu('garage'));
  await page.waitForSelector('.car b');
  await pick('broken');
  await page.waitForSelector('dialog[open]', { timeout: 20000 });
  const said = await page.locator('dialog').textContent();
  check('a broken car shows a message and changes nothing', await using() === 'mine' && /could not be loaded/.test(said), said);
  await page.close();
}

// The phone: every layout fits, two thumbs work at once, tilt steers, a run can be finished and started again. And a gamepad on a computer.
const PHONES = { upright: { width: 390, height: 844 }, sideways: { width: 844, height: 390 } };
async function phone() {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' });
  await page.goto(origin() + '?track=skid#test');
  await page.waitForSelector('#shade [data-do="start"]', { timeout: 60000 });
  check('a phone waits for a tap', await page.evaluate(() => game.paused && game.sim.state.t === game.sim.save.opts.time), 'START button');
  check('a phone starts with tilt steering', await page.evaluate(() => game.sim.save.opts.steerMode) === 'tilt', 'yes');
  // A real sensor sends all the time, and the game goes over to the stick if nothing comes for a while after the start.
  await page.evaluate(() => { window.sensor = setInterval(() => { const e = new Event('devicemotion'), side = screen.orientation?.angle; Object.defineProperty(e, 'accelerationIncludingGravity', { value: { x: side ? 9.81 : 0, y: side ? 0 : 9.81, z: 0 } }); dispatchEvent(e); }, 50); });
  await page.tap('#shade [data-do="start"]');
  // Turn the phone 12 degrees clockwise: half lock to the right.
  const tilt = deg => page.evaluate(d => { const turn = (screen.orientation?.angle || 0) * Math.PI / 180 + d * Math.PI / 180, e = new Event('devicemotion'); Object.defineProperty(e, 'accelerationIncludingGravity', { value: { x: -9.81 * Math.sin(turn) * (screen.orientation?.angle ? -1 : 1), y: 9.81 * Math.cos(turn), z: 0 } }); dispatchEvent(e); return game.touch.read().steer; }, deg);
  await tilt(0);
  await page.evaluate(() => clearInterval(sensor));
  const steer = Math.abs(await tilt(12));
  check('turning the phone 12 degrees steers by half', Math.abs(steer - 0.53) < 0.03, steer.toFixed(2));

  const full = await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 40000 }).then(() => page.evaluate(() => document.exitFullscreen()).then(() => true), () => false);
  check('the tap goes full screen', full, full);

  // Every layout, both ways up: nothing on top of anything else.
  const bad = [];
  let count = 0;
  for (const [way, size] of Object.entries(PHONES)) {
    await page.setViewportSize(size);
for (const low of [false, true]) { // without and with a truck's low range
      const found = await page.evaluate(low => {
        const state = game.sim.state;
        if (low) Object.assign(state, { low: { range: 'low', lockers: 2, psi: 12 }, crawl: { hubs: [0, 1, 2, 3].map(() => ({ load: 5000, slip: 0 })) } });
        const out = [], { opts } = game.sim.save, sets = { steerMode: ['tilt', 'stick', 'buttons'], pedals: ['slider', 'buttons'], hudStyle: ['clean', 'min'], swap: [false, true], gears: ['auto', 'manual'], mode: ['drift', 'ta', 'race', 'drag'] };
        const boxes = () => [...document.querySelectorAll('#touch .tb, #touch .tbar, #touch button, #touch.looking .thint, #hTL, #hTR, #hDial, #hAids i, #hTyres, #hSlip, #hChain, #hMap, #hTree, #hTan, #hInc')].map(e => ({ name: e.id || e.dataset.do || e.className, r: e.getBoundingClientRect() })).filter(b => b.r.width);
        const each = (names, picked) => {
          if (names.length) { for (const v of sets[names[0]]) each(names.slice(1), { ...picked, [names[0]]: v }); return; }
          const { mode, gears, ...o } = picked;
          Object.assign(opts, o);
          game.layout(mode, gears === 'manual', low); // low: with the camera that turns around the truck
          const all = boxes();
          all.forEach((a, i) => {
            if (a.r.left < 0 || a.r.top < 0 || a.r.right > innerWidth + 0.5 || a.r.bottom > innerHeight + 0.5) out.push(`${a.name} is off the screen ${JSON.stringify(picked)}`);
            for (const b of all.slice(i + 1)) if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) out.push(`${a.name} on ${b.name} ${JSON.stringify(picked)}`);
          });
          out.count = (out.count || 0) + 1;
        };
        each(Object.keys(sets), {});
        Object.assign(opts, { steerMode: 'tilt', pedals: 'slider', hudStyle: 'clean', swap: false });
        Object.assign(state, { low: undefined, crawl: undefined });
        return { out, count: out.count };
      }, low);
      count += found.count;
      bad.push(...found.out.map(t => `${way}${low ? ', low range' : ''}: ${t}`));
    }
  }
  if (bad.length && args.includes('--all')) console.log(bad.join('\n'));
  check(`${count} phone layouts without overlaps`, !bad.length, bad.length ? `${bad.length} overlaps, such as ${bad.slice(0, 2).join(' | ')}` : 'clean');

  // Two thumbs: gas on the right, drag to steer on the left, then the handbrake.
  await page.evaluate(() => { game.sim.save.opts.steerMode = 'stick'; game.layout('drift'); game.sim.state.cd = 0.01; });
  const wire = await page.context().newCDPSession(page), touch = (type, points) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) });
  const gas = await page.locator('.tbar').boundingBox(), hand = await page.locator('.tb.hand').boundingBox(), gasAt = [gas.x + gas.width / 2, gas.y + 20, 1];
  await touch('touchStart', [gasAt]);
  await touch('touchStart', [gasAt, [250, 150, 2]]);
  await touch('touchMove', [gasAt, [300, 150, 2]]);
  const both = await page.evaluate(() => game.touch.read());
  check('gas and steering at the same time', both.throttle > 0.9 && both.steer > 0.5, `gas ${both.throttle.toFixed(2)}, steering ${both.steer.toFixed(2)}`);
  await touch('touchMove', [gasAt, [250, 150, 2]]);
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 30, null, { timeout: 40000 }).then(() => true, () => false);
  await touch('touchEnd', [gasAt]);
  await touch('touchStart', [gasAt, [hand.x + 20, hand.y + 20, 3]]);
  const pulled = await page.evaluate(() => game.touch.read());
  await touch('touchEnd', []);
  const free = await page.evaluate(() => game.touch.read());
  check('a drive with two thumbs', moved && pulled.hand && pulled.throttle > 0.9 && !free.hand && !free.throttle, 'over 30 mph, handbrake, all let go');

  // The Drag Strip: gas slider under one thumb, plain brake pedal under the other, whatever the settings.
  const strip = [];
  for (const steerMode of ['tilt', 'stick', 'buttons']) for (const swap of [false, true]) {
    await page.evaluate(o => { Object.assign(game.sim.save.opts, o); game.layout('drag'); }, { steerMode, swap });
    const g = await page.locator('.tbar.gas').boundingBox(), b = await page.locator('.left-foot .tb.brake').boundingBox(), onGas = [g.x + g.width / 2, g.y + 14, 1], onBrake = [b.x + b.width / 2, b.y + b.height * 0.8, 2], read = () => page.evaluate(() => game.touch.read());
    await touch('touchStart', [onGas]); await touch('touchStart', [onGas, onBrake]);
    const held = await read(); await touch('touchEnd', [onBrake]);
    const go = await read(); await touch('touchEnd', []);
    if (!(held.throttle > 0.9 && held.brake === 1 && go.throttle > 0.9 && go.brake === 0) || await page.locator('.tb.hand').count()) strip.push(`${steerMode}${swap ? ', left-handed' : ''}: gas ${held.throttle}, brake ${held.brake}, then ${go.throttle} and ${go.brake}`);
  }
  await page.evaluate(() => { Object.assign(game.sim.save.opts, { steerMode: 'stick', swap: false }); game.layout('drift'); });
  check('gas slider and brake pedal on the Drag Strip', !strip.length, strip.join(' | ') || 'both at once, the brake alone let go');

  // A thumb stays on the brake, another finger taps: phones make no click of it.
  const bar = await page.locator('.tbar').boundingBox(), brakeAt = [bar.x + bar.width / 2, bar.y + bar.height - 12, 1], view = () => page.evaluate(() => [game.sim.save.opts.camDr, game.paused, game.touch.read().brake > 0.5]);
  const tap = async name => { const b = await page.locator(`[data-do="${name}"]:visible`).first().boundingBox(), at = [b.x + b.width / 2, b.y + b.height / 2, 2]; await touch('touchStart', [brakeAt, at]); await touch('touchEnd', [at]); return view(); };
  await touch('touchStart', [brakeAt]);
  const [first] = await view(), [second, , braked] = await tap('camera'), [third] = await tap('camera').then(() => page.waitForFunction(was => game.sim.save.opts.camDr !== was, second, { timeout: 40000 }).then(view, view)), /* the driver's seat is made ready first */ [, waits] = await tap('pause'), [, still] = waits ? await tap('resume') : [];
  await touch('touchEnd', []);
  check('the camera button and others work while a thumb brakes', first !== second && second !== third && braked && waits && !still, `${first}, ${second}, ${third}; ${braked ? 'braking on' : 'the brake let go'}; ${waits ? 'paused' : 'no pause'}, ${still ? 'no way back' : 'back in the run'}`);

  // Turned over. Some phones report it before the page has its new shape, so here only the shape changes and nothing is reported.
  const shapes = await page.evaluate(async () => {
    const c = document.querySelector('canvas'), rest = () => new Promise(done => setTimeout(done, 400)), off = [];
    const look = what => { const want = c.clientWidth / c.clientHeight; if (Math.abs(c.width / c.height / want - 1) > 0.01 || Math.abs(game.renderer.aspect / want - 1) > 0.01) off.push(`${what}: ${c.clientWidth} x ${c.clientHeight} on the page, ${c.width} x ${c.height} drawn`); };
    for (const what of ['driving', 'paused']) {
      if (what === 'paused') game.pause(true);
      c.style.cssText = 'width:390px;height:844px'; await rest(); look(`${what}, upright`);
      c.style.cssText = ''; await rest(); look(`${what}, sideways`);
    }
    game.pause(false);
    return off;
  });
  check('nothing is stretched after turning the phone', !shapes.length, shapes.join(' | ') || 'driving and paused');

  // Finish, results, retry.
  await page.tap('[data-do="pause"]');
  await page.tap('[data-do="finish"]');
  const rows = await page.locator('[data-panel="rows"] div').count();
  await page.tap('[data-do="retry"]');
  check('finish, results and retry', rows >= 5 && await page.evaluate(() => !game.paused && game.sim.mode === 'play' && game.sim.state.cd > 1), `${rows} lines of results`);
  check('no errors on the phone', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();
}

/** The camera that turns around the truck, by finger: a drag or a pinch beside a pedal never presses it, and a thumb on the gas stays there. */
async function fingers() {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true });
  await page.goto(origin() + '?car=f150_raptor_r&track=park&mode=ta#test');
  await page.waitForSelector('#shade [data-do="start"]', { timeout: 60000 });
  await page.tap('#shade [data-do="start"]');
  await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 40000 }).then(() => page.evaluate(() => document.exitFullscreen()), () => {});
  await page.evaluate(() => { game.camera = 5; }); // PAN-AROUND, as CAM does
  await page.waitForFunction(() => document.querySelector('#touch').classList.contains('looking')); // the game sets that by itself then
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); // no more pictures: this is about fingers
  const wire = await page.context().newCDPSession(page), send = (type, points) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) });
  const now = () => page.evaluate(() => ({ ...game.around(), ...game.touch.read() })), begin = () => page.evaluate(() => game.around({ turn: 3, up: 0.3, near: 1 })), bad = [];
  let tries = 0;
  for (const [way, size] of Object.entries(PHONES)) for (const swap of [false, true]) for (const footTwo of [false, true]) for (const steerMode of ['stick', 'buttons']) {
    if (page.viewportSize().width !== size.width) { await page.setViewportSize(size); await page.waitForTimeout(600); await page.evaluate(() => { if (game.paused) game.pause(false); }); } // the game lays the controls out again, and waits for a thumb
    const bar = await page.evaluate(o => { Object.assign(game.sim.save.opts, o, { pedals: 'slider', hudStyle: 'clean' }); game.layout('ta'); game.touch.look(true); return document.querySelector('.pedals .tbar').getBoundingClientRect().toJSON(); }, { swap, footTwo, steerMode }), inward = swap ? 1 : -1, edge = swap ? bar.x + bar.width : bar.x, y = bar.y + 30, onBar = [edge - inward * 20, y, 1], beside = [edge + inward * 45, y + 20, 2];
    const fault = what => bad.push(`${what} (${way}, ${swap ? 'left' : 'right'}-handed, ${footTwo ? 'two pedals' : 'one pedal'}, ${steerMode})`);
    const go = async (what, from, to, fits) => { await begin(); const was = await now(); for (const points of from) await send('touchStart', points); await send('touchMove', to); const is = await now(); await send('touchEnd', []); const after = await now(); tries++; if (!fits(is, was) || after.throttle || after.brake) fault(what); };
    const far = ([x, yy, id]) => [x + inward * 60, yy + 10, id], still = is => !is.throttle && !is.brake && !is.steer;
    await go('a drag beside the gas', [[beside]], [far(beside)], (is, was) => still(is) && is.turn !== was.turn);
    await go('a pinch that begins on the gas', [[onBar, beside]], [onBar, far(beside)], (is, was) => still(is) && is.near > was.near);
    await go('a pinch that ends on the gas', [[beside, onBar]], [far(beside), onBar], (is, was) => still(is) && is.near > was.near);
    await send('touchStart', [onBar]); await page.waitForTimeout(250);
    await go('looking around with a thumb on the gas', [[onBar, beside]], [onBar, far(beside)], (is, was) => is.throttle > 0.5 && is.turn !== was.turn && is.near === was.near);
  }
  check('looking around never presses a pedal', !bad.length, bad.length ? `${bad.length} of ${tries}: ${bad.slice(0, 3).join(' | ')}` : `${tries} tries with fingers`);
  check('no errors while looking around', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();
}

/** Upright with tilt steering, one thumb does it all: from the gas over to HAND BRAKE and CLUTCH and back, and the gas stays. */
async function oneThumb() {
  const { page, problems } = await newPage(393, 852, { hasTouch: true, isMobile: true });
  await page.goto(origin() + '?track=skid#test');
  await page.waitForSelector('#shade [data-do="start"]', { timeout: 60000 });
  await page.tap('#shade [data-do="start"]');
  await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 40000 }).then(() => page.evaluate(() => document.exitFullscreen()), () => {});
  await page.waitForFunction(() => !game.paused);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const wire = await page.context().newCDPSession(page), send = (type, points) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y]) => ({ x, y, id: 1 })) });
  const bad = [], read = async fits => { // a move arrives with one of the next pictures
    let now;
    for (let i = 0; i < 40; i++) { now = await page.evaluate(() => { const { throttle, hand, clutch } = game.touch.read(); return { throttle, hand: !!hand, clutch: !!clutch }; }); if (fits(now)) return true; await page.waitForTimeout(50); }
    return false;
  };
  for (const swap of [false, true]) {
    const at = await page.evaluate(o => { Object.assign(game.sim.save.opts, o); game.layout('drift'); return Object.fromEntries(['tbar', 'hand', 'clutch'].map(k => { const r = document.querySelector(`#touch .${k}`).getBoundingClientRect(); return [k, { x: r.x + r.width / 2, y: r.y + r.height / 2, left: r.left, right: r.right, top: r.top, height: r.height }]; })); }, { swap, steerMode: 'tilt', pedals: 'slider', hudStyle: 'clean' });
    const gas = [at.tbar.x, at.tbar.top + at.tbar.height * 0.15], gap = swap ? at.hand.left - at.tbar.right : at.tbar.left - at.hand.right, say = what => bad.push(`${what} (${swap ? 'left' : 'right'}-handed)`);
    if (gap < 4 || gap > 20) say(`HAND BRAKE is ${Math.round(gap)} px from the bar`);
    const move = async (type, points, fits, what) => { await send(type, points); if (!await read(fits)) say(what); };
    await move('touchStart', [gas], n => n.throttle > 0.7 && !n.hand && !n.clutch, 'no gas');
    await move('touchMove', [[at.hand.x, at.hand.y]], n => n.hand && !n.clutch && n.throttle > 0.7, 'HAND BRAKE does not work from the gas');
    await move('touchMove', [[at.clutch.x, at.clutch.y]], n => n.clutch && !n.hand && n.throttle > 0.7, 'CLUTCH does not work from the gas');
    await move('touchMove', [gas], n => n.throttle > 0.7 && !n.hand && !n.clutch, 'the way back to the gas fails');
    await move('touchEnd', [], n => !n.throttle && !n.hand && !n.clutch, 'something stays pressed');
  }
  check('one thumb: gas, handbrake and clutch with the phone upright', !bad.length && !problems.length, [...bad, ...problems].slice(0, 3).join(' | ') || 'both hands tried');
  await page.close();
}

async function gamepad() {
  const { page, problems } = await newPage(480, 270);
  await page.addInitScript(() => {
    window.pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [window.pad, null, null, null];
  });
  const button = (i, value) => page.evaluate(([n, v]) => { pad.buttons[n] = { pressed: v > 0, value: v }; }, [i, value]);
  await page.goto(origin() + '?track=skid#test');
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await button(7, 1);
  await page.waitForFunction(() => game.sim.state.sp * 0.22 > 40, null, { timeout: 40000 });
  await page.evaluate(() => { pad.axes[0] = 0.9; });
  await button(0, 1);
  const slid = await page.waitForFunction(() => game.sim.state.slip > 30, null, { timeout: 20000 }).then(() => true, () => false);
  await button(0, 0);
  await button(9, 1);
  await page.waitForFunction(() => game.paused, null, { timeout: 5000 });
  await button(9, 0);
  await page.waitForTimeout(200);
  await button(0, 1);
  const on = await page.waitForFunction(() => !game.paused, null, { timeout: 5000 }).then(() => true, () => false);
  await button(0, 0);
  await button(7, 0);
  await page.evaluate(() => { pad.axes[0] = 0; });
  await button(13, 1);
  await page.waitForSelector('#live:not([hidden])', { timeout: 5000 });
  await button(13, 0);
  await page.waitForTimeout(200);
  await button(13, 1);
  const inTray = await page.waitForFunction(() => document.querySelector('#live').contains(document.activeElement), null, { timeout: 5000 }).then(() => true, () => false);
  await button(13, 0);
  await button(1, 1);
  const shut = await page.waitForFunction(() => document.querySelector('#live').hidden && !game.paused, null, { timeout: 5000 }).then(() => true, () => false);
  await button(1, 0);
  check('the D-pad opens live tuning, moves in it, and B closes it', inTray && shut, `${inTray}, ${shut}`);
  check('a drive with a gamepad', slid && on && !problems.length, problems[0] || 'handbrake turn, START pauses, A goes on');
  await page.close();
}

/** A Bluetooth controller on a phone that steers by tilting: the thumbs' controls make room and come back, and the run waits when it drops out. */
async function gamepadOnPhone() {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' });
  await page.addInitScript(() => {
    window.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.pads = [null, null];
    navigator.getGamepads = () => window.pads;
  });
  const button = (i, value) => page.evaluate(([n, v]) => { pad.buttons[n] = { pressed: v > 0, value: v }; }, [i, value]), until = f => page.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false);
  await page.goto(origin() + '?track=skid#test');
  await page.waitForSelector('#shade [data-do="start"]', { timeout: 60000 });
  await page.tap('#shade [data-do="start"]');
  await page.waitForFunction(() => game.touch.on && !game.paused);
  await page.evaluate(() => { game.sim.state.cd = 0.01; pads = [null, pad]; });
  await button(7, 1);
  const away = await until(() => !game.touch.on), drives = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 15, null, { timeout: 40000 }).then(() => true, () => false);
  await button(7, 0);
  await page.waitForTimeout(200);
  await page.touchscreen.tap(420, 200);
  const back = await until(() => game.touch.on);
  await button(7, 1);
  await until(() => !game.touch.on);
  await page.evaluate(() => { pads = []; });
  const waits = await until(() => game.paused);
  await page.tap('[data-do="resume"]');
  const thumbs = await until(() => game.touch.on && !game.paused);
  check('a controller on a phone', away && drives && back && waits && thumbs && !problems.length, problems[0] || `controls away ${away}, drives ${drives}, back at a touch ${back}, pause when it is gone ${waits}, thumbs again ${thumbs}`);
  await page.close();
}

// A race to its results, then the next track. New fields of cars leave nothing behind.
async function races() {
  const { page, problems } = await newPage(320, 180);
  await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify({ gm: { bots: 3, raceLaps: 1, botCars: 'mixed' } }));
  await page.goto(origin() + '?track=depot&mode=race#test');
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  await page.evaluate(() => { const c = game.sim.state; c.cd = 0.01; setTimeout(() => { c.rp.lap = c.laps; }, 1000); });
  await page.waitForFunction(() => game.sim.mode !== 'play', null, { timeout: 20000 }).catch(() => {});
  const title = await page.locator('[data-panel="title"]').textContent(), rows = await page.locator('[data-panel="rows"] div').count();
  await page.click('[data-do="next"]');
  const next = await page.waitForFunction(() => game.sim.state.track !== 'depot' && game.sim.mode === 'play' && !game.paused, null, { timeout: 20000 }).then(() => page.evaluate(() => [game.sim.state.track, game.sim.state.gm, game.sim.state.bots.length].join()), () => 'nothing');
  check('a race ends with results and goes on to the next track', rows >= 4 && next === 'ddc,race,3', `${title}, ${rows} lines, then ${next}`);
  const memory = await page.evaluate(async () => {
    const people = async () => { while (!game.stage.track.people.crowd) await new Promise(done => setTimeout(done, 50)); }; // they come after the track
    const go = (track, mode) => game.open({ car: 'mustang', track, mode, weather: { sky: 'clear', tod: 'day' } }).then(() => { game.pause(true); return people(); }).then(() => game.look(0.1));
    const list = [['drag', 'drag'], ['depot', 'tandem'], ['depot', 'race']], round = async () => { let last; for (const [t, m] of list) last = await go(t, m); return last; };
    await round();
    const first = { ...await round() };
    for (let i = 0; i < 3; i++) await round();
    return [first, await round()].map(m => `${m.geometries} geometries, ${m.textures} textures`);
  });
  check('new rivals leave nothing behind', memory[0] === memory[1], memory.join(' then '));
  check('no errors in the races', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();
}

async function drive(track, car, mode, gm) {
  const { page, problems } = await newPage(160, 90);
  if (gm) await page.addInitScript(v => localStorage.setItem('ford_racing_drift_next', v), JSON.stringify({ gm }));
  car ||= ['offroad', 'dirttest', 'proving', 'park'].includes(track) ? 'f150_raptor_r' : ''; // trucks and SUVs only
  await page.goto(`${origin()}?track=${track}${car ? `&car=${car}` : ''}${mode ? `&mode=${mode}` : ''}#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  await page.evaluate(() => { game.sim.state.cd = 0.01; });
  await page.keyboard.down('KeyW');
  const moved = await page.waitForFunction(() => game.sim.state.sp * 0.22 > 20, null, { timeout: 30000, polling: 50 }).then(() => true, () => false);
  await page.keyboard.up('KeyW');
  await page.waitForFunction(() => !game.stage.track.people?.meshes.length || game.stage.track.people.crowd, null, { timeout: 60000 }).catch(() => problems.push('NO PEOPLE CAME')); // after the first picture
  const soft = await page.evaluate(() => { const { track: T } = game.sim, { net } = game.stage.ground.count; return net > 0 === (T.surf === 'dirt'); }); // ruts with a real shape, on dirt and nowhere else
  const most = await page.evaluate(() => {
    game.pause(true);
    const views = Array.from({ length: 24 }, (_, i) => game.look(i / 24));
    return { draws: Math.max(...views.map(v => v.draws)), triangles: Math.max(...views.map(v => v.triangles)) };
  });
  const limit = (mode === 'race' && [...MOUNTAINS, 'suzuka'].includes(track)) || (mode === 'tandem' && track === 'ebisunishi') ? 540000 : mode === 'tandem' && ['mctoday', 'mcentral', 'irwindale', 'ddc'].includes(track) ? 525000 : 520000; // the driver is 6,000 to 7,000 more, in a tandem in front of a city or DDC's lots; seven other cars on the heaviest tracks; two of the heaviest car in front of a big crowd
  const ok = moved && soft && !problems.length && most.draws < (track === 'irohadown' ? 236 : 230) && most.triangles < limit; // the scenery there takes 213, and a start with wheelspin leaves up to 21 draws of smoke and marks
  check([car, mode, 'on', track].slice(car || mode ? 0 : 3).filter(Boolean).join(' '), ok, `${moved ? 'drives' : 'DOES NOT MOVE'}${soft ? '' : ', WRONG GROUND'}, up to ${most.draws} draws and ${most.triangles.toLocaleString()} triangles${problems.length ? ', ' + problems.slice(0, 2).join(' | ') : ''}`);
  await page.close();
}

try {
  if (!named.length) { await skidPad(); await Promise.all([garage(), phone(), gamepadOnPhone()]); await fingers(); await oneThumb(); await seat({ newPage, origin, check }, shots); await Promise.all([gamepad(), races()]); await menuChecks({ newPage, origin, check, shots }); await builderChecks({ newPage, origin, check, shots }); await soundChecks({ newPage, origin, check, shots }); await workshopChecks({ newPage, origin, check, shots }); await onlineChecks({ newPage, origin, check, shots }); }
  if (named.includes('start')) await skidPad();
  if (!named.length || named.includes('devices')) await deviceChecks({ newPage, origin, check });
  if (named.includes('garage')) await garage();
  if (named.includes('menu')) await menuChecks({ newPage, origin, check, shots });
  if (named.includes('builder')) await builderChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('cockpit')) await cockpitChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('launch')) await launchChecks({ newPage, origin, check });
  if (!named.length || named.includes('saves')) await savesChecks({ newPage, origin, check });
  if (!named.length || named.includes('replay')) await replayChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('taped')) await tapedChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('bookends')) await bookendChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('rebuilt')) await rebuiltChecks({ newPage, origin, check });
  if (named.includes('sound')) await soundChecks({ newPage, origin, check, shots });
  if (named.includes('workshop')) await workshopChecks({ newPage, origin, check, shots });
  if (named.includes('online')) await onlineChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('report')) await reportChecks({ newPage, origin, check, shots });
  if (!named.length || named.includes('screens')) await screenChecks({ newPage, origin, check, shots });
  if (named.includes('modes')) await races();
  if (named.includes('thumb')) await oneThumb();
  if (named.includes('phone')) { if (args.includes('--jobs=1')) for (const part of [phone, gamepad, gamepadOnPhone]) await part(); else await Promise.all([phone(), gamepad(), gamepadOnPhone()]); await fingers(); await oneThumb(); await seat({ newPage, origin, check }, shots); }
  if (named.includes('seat')) await seat({ newPage, origin, check }, shots);
  const field = { bots: 7, botCars: 'mixed', grid: 'back' };
  const names = named.length ? named.filter(n => !['start', 'garage', 'devices', 'screens', 'launch', 'replay', 'taped', 'phone', 'modes', 'cockpit', 'menu', 'sound', 'builder', 'workshop', 'online', 'report', 'saves', 'seat', 'thumb', 'rebuilt', 'bookends'].includes(n)) : [...Object.keys(CARS), ...Object.keys(TRACKS).filter(once)], queue = names.map(n => (Object.hasOwn(CARS, n) ? ['skid', n] : n.startsWith('tandem:') ? [n.slice(7), 'toyota_ae86_trueno', 'tandem'] : n.startsWith('race:') ? [n.slice(5), '', 'race', field] : [n]));
  if (!named.length || named.includes('modes')) { // seven other cars, a drag race, tandem; the last three are the closest to the limits
    for (const t of ['suzuka', 'nurb', 'offroad', ...MOUNTAINS]) queue.push([t, undefined, 'race', field]);
    for (const t of V39_TRACKS.filter(once)) queue.push([t, 'toyota_ae86_trueno', 'tandem']);
    queue.push(['drag', undefined, 'drag', { dOpp: 'toyota_ae86_trueno' }]);
  }
  if (!named.length) queue.push(...MOUNTAINS.map(t => [t, 'toyota_ae86_trueno'])); // the heaviest car on the heaviest tracks
  await Promise.all(Array.from({ length: +args.find(a => a.startsWith('--jobs='))?.slice(7) || 4 }, async () => { while (queue.length) { const run = queue.shift(); await drive(...run).catch(e => check(run.slice(0, 3).join(' '), false, e.message)); } }));
  check('the live database was never asked', !real.length, real[0] || 'no request');
} finally {
  await browser.close();
  server.close();
}
process.exitCode = results.every(Boolean) && results.length ? 0 : 1;
