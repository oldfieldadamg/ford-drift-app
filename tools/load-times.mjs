// How long cars and tracks take to come up on a fresh page, and every time the page stood still on the way or in the first seconds of driving:
//   node tools/load-times.mjs open                 from the address to the start screen, and what stands still in the seconds after [--files: the downloads]
//   node tools/load-times.mjs tracks [track ...]   each track on a page of its own, as after opening the game: from START to the first picture, then 12 s of driving
//   node tools/load-times.mjs quick [track ...]    all on one page, one right after the other, twice
//   node tools/load-times.mjs cars [car ...]       the same with the cars in the garage, each tapped as soon as the one before stands there
// [--why] what each stop was spent on (names need a build that keeps them: LIGHT=1 npx vite build --mode test-lag --config app/vite.config.js --minify false, then --game=test-lag) [--ahead=10: the track was picked so many seconds before START] [--game=next] [--root=folder] [--mbit=20] [--delay=60] [--secs=12] [--least=50: ms] [--cpu=1] [--car=mustang] [--mode=drift] [--shots: with the camera shots before a run] [--jobs=1]
// Nothing is painted: the draws of the graphics card are left out, because the processor would do them here. What stays is what stops a phone as well: scripts, new shaders (made: how many while loading, then while driving), pictures for the graphics card (MB).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CARS, TRACKS, isDirt, modesFor } from '../app/src/core/choose.js';

const args = process.argv.slice(2), opt = (name, or) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] ?? or, on = name => args.includes(`--${name}`);
const root = path.resolve(opt('root', fileURLToPath(new URL('../', import.meta.url)))), [what = 'tracks', ...named] = args.filter(a => !a.startsWith('--')), least = +opt('least', 50), secs = +opt('secs', 12);
for (const id of named) if (what === 'cars' ? !CARS[id] : !TRACKS[id]) { console.error(`There is no ${id}`); process.exit(1); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end();
  const all = fs.readFileSync(file), head = { 'content-type': types[path.extname(file)] || (file.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream'), 'cache-control': 'max-age=600', 'accept-ranges': 'bytes' }, part = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
  if (!part) return r.writeHead(200, { ...head, 'content-length': all.length }).end(all);
  const from = +part[1], to = part[2] ? +part[2] : all.length - 1;
  r.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${all.length}`, 'content-length': to - from + 1 }).end(all.subarray(from, to + 1));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const launch = () => chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });

/** A new visitor. Resolves when the menu can be used. */
async function visit() {
  const browser = await launch(); // one of its own: nothing is left of the visit before, in the store or on the graphics card
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  page.on('pageerror', e => console.log('   ERROR', e.message));
  await page.addInitScript(() => {
    const P = WebGL2RenderingContext.prototype, wrap = (name, f) => { const own = P[name]; P[name] = function (...a) { return f.call(this, own, a); }; };
    window.did = { made: 0, mb: 0 };
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) P[name] = () => {};
    wrap('getExtension', function (own, a) { const e = own.apply(this, a); if (/multi_draw/i.test(a[0]) && e) for (const name of ['multiDrawArraysWEBGL', 'multiDrawElementsWEBGL', 'multiDrawArraysInstancedWEBGL', 'multiDrawElementsInstancedWEBGL']) Object.defineProperty(e, name, { value() {}, configurable: true }); return e; });
    wrap('linkProgram', function (own, a) { did.made++; return own.apply(this, a); });
    const size = a => { if (typeof a[4] === 'number' && a.length === 9) return a[4] * a[5] * 4; const s = a.at(-1); return s?.byteLength ?? (s?.width ? s.width * s.height * 4 : 0); };
    for (const name of ['texImage2D', 'texSubImage2D', 'texSubImage3D', 'bufferData', 'compressedTexSubImage2D']) wrap(name, function (own, a) { did.mb += (name === 'bufferData' ? a[1]?.byteLength || 0 : size(a)) / 1e6; return own.apply(this, a); });
  });
  await cdp.send('Network.enable');
  const mbit = +opt('mbit', 20);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +opt('delay', 60), downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +opt('cpu', 1) });
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
  if (what === 'open') await cdp.send('Profiler.start');
  const began = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/${opt('game', 'next')}/index.html#test`);
  await page.waitForFunction(() => window.game?.menu?.open && document.querySelector('#boot').classList.contains('gone'), null, { timeout: 120000 });
  const ready = Date.now() - began;
  await page.evaluate(shots => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); game.bookends.off = !shots; }, on('shots'));
  return { page, cdp, ready, close: () => browser.close() };
}

/** Every time the page did not come to rest for a while: [{ at, ms, why }], in ms after the start of the profile. */
function stops({ nodes, samples, timeDeltas, startTime }) {
  const by = new Map(nodes.map(n => [n.id, n])), found = [];
  for (const n of nodes) for (const c of n.children || []) by.get(c).parent = n;
  let t = startTime, now;
  samples.forEach((id, i) => {
    t += timeDeltas[i];
    const n = by.get(id), rest = n.callFrame.functionName === '(idle)' || n.callFrame.functionName === '(program)', next = timeDeltas[i + 1] || 0;
    if (rest && next > 0) { if (now && (now.quiet += next) > 2000) now = undefined; return; } // under 2 ms of rest is still the same stop
    if (!now) found.push(now = { at: (t - startTime) / 1000, us: 0, sum: new Map(), quiet: 0 });
    now.us += next + now.quiet; now.quiet = 0;
    const seen = new Set();
    for (let p = n, deep = 0; p; p = p.parent, deep++) { const { functionName: f, url, lineNumber } = p.callFrame, name = `${f || `anonymous:${lineNumber}`}`; if (!f && !url || f === '(root)' || seen.has(name)) continue; seen.add(name); now.sum.set(name, (now.sum.get(name) || 0) + next); }
  });
  return found.filter(s => s.us / 1000 >= least).map(({ at, us, sum }) => ({ at: Math.round(at), ms: Math.round(us / 1000), why: [...sum].filter(([, v]) => v > us * 0.12).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => `${k} ${Math.round(v / 1000)}`).join(', ') }));
}
const say = (list, from = 0) => list.map(s => `${((s.at - from) / 1000).toFixed(1)} s: ${s.ms} ms${on('why') ? `  ${s.why}` : ''}`).join(on('why') ? '\n     ' : ', ') || 'none';
const sum = list => list.reduce((n, s) => n + s.ms, 0);

const modeOf = track => { const all = modesFor(track); return [opt('mode', 'drift'), 'ta', 'drag'].find(m => all.includes(m)) || all[0]; }, dirt = 'f150_raptor_r';
/** Opens a run as START does. Resolves with the first picture. */
const start = async ({ page, cdp }, track, car = opt('car', 'mustang'), after = secs) => {
  if (+opt('ahead', 0)) { // as a thumb does it: the half of the start screen, then the track
    for (const key of [`open-${isDirt(track) ? 'off' : 'on'}`, 'show-track', `track-${track}`]) { await page.evaluate(k => document.querySelector(`[data-key="${k}"]`)?.click(), key); await page.waitForTimeout(300); }
    if (await page.evaluate(() => game.choice.track) !== track) throw new Error('not in the list of tracks');
    await page.waitForTimeout(opt('ahead') * 1000);
  }
  await cdp.send('Profiler.start');
  const r = await page.evaluate(async ({ track, car, mode, dirt }) => {
    const from = performance.now(), before = { ...did };
    const go = car => game.open({ car, track, mode, practice: false, weather: { sky: 'clear', tod: 'day' } });
    await go(car).catch(e => { if (!e.refused) throw e; car = dirt; return go(dirt); });
    while (!document.querySelector('#boot').classList.contains('gone')) await new Promise(done => setTimeout(done, 5));
    return { ms: performance.now() - from, made: did.made - before.made, mb: did.mb - before.mb, car };
  }, { track, car, mode: modeOf(track), dirt });
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(after * 1000);
  await page.keyboard.up('ArrowUp');
  const late = await page.evaluate(() => ({ ...did })), { profile } = await cdp.send('Profiler.stop'), list = stops(profile);
  return { ...r, during: list.filter(s => s.at < r.ms), driving: list.filter(s => s.at >= r.ms), late };
};
const line = (name, r) => console.log(`${name}: first picture ${(r.ms / 1000).toFixed(1)} s, ${r.made} shaders, ${Math.round(r.mb)} MB; stood still while loading ${sum(r.during)} ms (longest ${Math.max(0, ...r.during.map(s => s.ms))}), while driving ${sum(r.driving)} ms (longest ${Math.max(0, ...r.driving.map(s => s.ms))}), ${r.more} more shaders, ${Math.round(r.moreMb)} MB${on('why') ? `\n   loading\n     ${say(r.during)}\n   driving\n     ${say(r.driving, r.ms)}` : `; driving: ${say(r.driving, r.ms)}`}`);
async function timed(v, track, after) {
  const before = await v.page.evaluate(() => ({ ...did })), r = await start(v, track, undefined, after);
  r.more = r.late.made - before.made - r.made; r.moreMb = r.late.mb - before.mb - r.mb;
  return r;
}

if (what === 'open') {
  const v = await visit(), did = await v.page.evaluate(() => ({ ...window.did, marks: performance.getEntriesByType('paint').map(e => `${e.name} ${Math.round(e.startTime)}`), files: performance.getEntriesByType('resource').map(e => [e.name.split('/').at(-1), Math.round(e.startTime), Math.round(e.responseEnd), Math.round(e.transferSize / 1000)]) }));
  await v.page.waitForTimeout(secs * 1000);
  const { profile } = await v.cdp.send('Profiler.stop'), list = stops(profile), after = await v.page.evaluate(() => ({ ...window.did }));
  console.log(`menu after ${v.ready} ms, ${did.made} shaders, ${Math.round(did.mb)} MB; then ${after.made - did.made} shaders, ${Math.round(after.mb - did.mb)} MB; ${did.marks.join(', ')}\n     ${say(list)}`);
  if (on('files')) console.log(did.files.sort((a, b) => a[1] - b[1]).map(f => f.join(' ')).join('\n'));
} else if (what === 'tracks') {
  const left = named.length ? named : Object.keys(TRACKS);
  await Promise.all(Array.from({ length: +opt('jobs', 1) }, async () => {
    for (let track = left.shift(); track; track = left.shift()) {
      const v = await visit();
      await v.page.waitForTimeout(1500);
      try { line(`${track} (menu after ${(v.ready / 1000).toFixed(1)} s)`, await timed(v, track)); } catch (e) { console.log(`${track}: ${e.message.slice(0, 300)}`); }
      await v.close();
    }
  }));
} else if (what === 'quick') {
  const v = await visit();
  for (const round of [1, 2]) for (const track of named.length ? named : Object.keys(TRACKS)) { try { line(`${round} ${track}`, await timed(v, track, +opt('secs', 1.5))); } catch (e) { console.log(`${track}: ${e.message.slice(0, 300)}`); } }
} else if (what === 'cars') {
  const v = await visit(), { page, cdp } = v;
  await page.evaluate(() => game.menu.show('garage'));
  await page.waitForSelector('[data-key^="car-"]');
  for (const round of [1, 2]) for (const id of named.length ? named : [...Object.keys(CARS).slice(1), 'mustang']) {
    await page.evaluate(async id => { // trucks stand in the off-road half
      if (document.querySelector(`[data-key="car-${id}"]`)) return;
      const off = game.choice.track !== 'offroad';
      Object.assign(game.choice, off ? { track: 'offroad', mode: 'ta' } : { track: 'depot', mode: 'drift' });
      game.menu.show('drive'); game.menu.show('garage');
      while (!document.querySelector(`[data-key="car-${id}"]`)) await new Promise(done => setTimeout(done, 20));
    }, id);
    await cdp.send('Profiler.start');
    const r = await page.evaluate(async id => {
      const from = performance.now(), tick = () => new Promise(done => setTimeout(done, 5)), before = { ...did };
      document.querySelector(`[data-key="car-${id}"]`).click();
      await tick();
      while (document.querySelector('#menu').classList.contains('busy') || game.choice.car !== id) { await tick(); if (performance.now() - from > 60000) break; }
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      return { ms: performance.now() - from, made: did.made - before.made, mb: did.mb - before.mb };
    }, id);
    const { profile } = await cdp.send('Profiler.stop'), list = stops(profile);
    console.log(`${round} ${id}: ${Math.round(r.ms)} ms, ${r.made} shaders, ${Math.round(r.mb)} MB; stood still ${say(list)}`);
  }
}
server.close();
process.exit();
