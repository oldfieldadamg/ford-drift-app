// How long the garage takes to show a car after it was picked, on a phone with a given connection: node tools/garage-speed.mjs [--root=folder] [--mbit=20] [--delay=60] [--cpu=1] [--wait=2500] [car ...]
// Each car is tapped in the order of the list. shown: the car stands there and can be tapped again. quiet: nothing is downloading any more. blocked: longest time the page did not answer.
// The picture itself is drawn by the processor here, so only the download and the work before it say something about a phone.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CARS } from '../app/src/core/choose.js';

const args = process.argv.slice(2), opt = (name, or) => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1] ?? or;
const root = path.resolve(opt('root', fileURLToPath(new URL('../', import.meta.url)))), named = args.filter(a => !a.startsWith('--')), mbit = +opt('mbit', 20), delay = +opt('delay', 60), wait = +opt('wait', 2500);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return r.writeHead(404).end();
  const all = fs.readFileSync(file), head = { 'content-type': types[path.extname(file)] || (file.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream'), 'cache-control': 'max-age=600', 'accept-ranges': 'bytes' }, part = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''); // songs are asked for in parts, as on GitHub
  if (!part) return r.writeHead(200, { ...head, 'content-length': all.length }).end(all);
  const from = +part[1], to = part[2] ? +part[2] : all.length - 1;
  r.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${all.length}`, 'content-length': to - from + 1 }).end(all.subarray(from, to + 1));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 0.25, hasTouch: true, isMobile: true }); // few points: the software renderer is not what is measured
const cdp = await page.context().newCDPSession(page), going = new Map();
let files = [], last = 0;
await cdp.send('Network.enable');
cdp.on('Network.requestWillBeSent', e => { if (e.request.url.startsWith('http')) going.set(e.requestId, { name: path.basename(new URL(e.request.url).pathname), from: Date.now() }); });
const over = e => { const f = going.get(e.requestId); if (f) { going.delete(e.requestId); last = Date.now(); files.push({ ...f, to: last, size: e.encodedDataLength || 0 }); } };
cdp.on('Network.loadingFinished', over);
cdp.on('Network.loadingFailed', over);
await page.addInitScript(() => { // what the graphics card is asked for, and how long the page waits for it
  const P = WebGL2RenderingContext.prototype;
  window.asked = {};
  for (const k of ['linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'generateMipmap', 'bufferData', 'drawElements', 'readPixels']) {
    const f = P[k];
    P[k] = function (...a) { const t = performance.now(), r = f.apply(this, a), o = asked[k] ||= [0, 0]; o[0]++; o[1] += performance.now() - t; return r; };
  }
});
await page.goto(`http://127.0.0.1:${server.address().port}/next/index.html#test`);
await page.waitForFunction(() => window.game?.menu?.open && document.querySelector('#boot').classList.contains('gone'), null, { timeout: 120000 });
await page.waitForTimeout(3000);
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: delay, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +opt('cpu', 1) });
await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); game.menu.show('garage'); window.blocks = []; new PerformanceObserver(l => { for (const e of l.getEntries()) blocks.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); });
await page.waitForSelector('[data-key^="car-"]');
if (wait) await page.waitForTimeout(wait);
for (const id of named.length ? named : Object.keys(CARS).filter(c => c !== 'mustang')) {
  files = [];
  const began = Date.now();
  const r = await page.evaluate(async id => {
    window.asked = {};
    const from = performance.now(), tick = () => new Promise(done => setTimeout(done, 5));
    document.querySelector(`[data-key="car-${id}"]`).click();
    await tick();
    while (document.querySelector('#menu').classList.contains('busy') || game.choice.car !== id) { await tick(); if (performance.now() - from > 120000) break; }
    const shown = performance.now() - from;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    const seen = performance.now() - from;
    return { shown, seen, from, asked: Object.entries(asked).filter(([k, v]) => v[1] > 5 || k === 'linkProgram').map(([k, v]) => `${k} ${v[0]}x ${Math.round(v[1])} ms`).join(', ') };
  }, id);
  const until = files.length;
  if (wait) { for (let k = 0; k < 160 && ([...going.values()].some(f => !f.name.endsWith('.mp3')) || Date.now() - last < 700 && files.length); k++) await page.waitForTimeout(50); await page.waitForTimeout(wait); }
  const blocked = await page.evaluate(from => blocks.filter(b => b[0] >= from - 5).map(b => Math.round(b[1])), r.from);
  const list = files.map((f, i) => `${i < until ? '' : '('}${f.name.replace(/-[\w-]{8}\./, '.')} ${Math.round(f.size / 1000)}K ${f.from - began}-${f.to - began}${i < until ? '' : ')'}`);
  console.log(`${id}: shown ${Math.round(r.shown)} ms, picture ${Math.round(r.seen)} ms, quiet ${files.length ? Math.max(...files.filter(f => !f.name.endsWith('.mp3')).map(f => f.to)) - began : 0} ms, ${Math.round(files.reduce((n, f) => n + f.size, 0) / 1000)} KB, blocked ${Math.max(0, ...blocked)} ms; ${r.asked}`);
  if (args.includes('--files')) console.log(`   ${list.join('\n   ')}`);
}
await browser.close();
server.close();
