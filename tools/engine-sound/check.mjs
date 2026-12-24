import { createRequire } from 'module'; import http from 'http'; import fs from 'fs';
const { chromium } = createRequire('/')('playwright'), types = { html: 'text/html', wasm: 'application/wasm', js: 'text/javascript', wav: 'audio/wav', mp3: 'audio/mpeg', txt: 'text/plain' };
const server = http.createServer((q, r) => { let f = 'site' + q.url.split('?')[0]; if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8124);
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true })).newPage();
p.on('console', m => m.type() === 'error' && console.log('ERR', m.text())); p.on('pageerror', e => console.log('ERR', String(e)));
await p.goto(process.argv[2] || 'http://localhost:8124/');
const loud = () => p.evaluate(async () => { const v = window.test.voice; if (!v) return 0; const a = window.test.ctx.createAnalyser(); a.fftSize = 8192; v.gain.connect(a); await new Promise(r => setTimeout(r, 350)); const d = new Float32Array(8192); a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, x) => s + x * x, 0) / 8192).toFixed(3); });
for (const c of ['mustang', 'ae86', 'gt3', 'darkhorse', 'mustanggt3', 'fordgt', 'rb22', 'corvette']) for (const k of ['fresh', 'cabin', ...(c === 'ae86' ? ['stock'] : []), ...(c === 'mustanggt3' ? [] : ['game'])]) {
  await p.tap(`#cars [value=${c}]`); await p.tap(`#kinds [value=${k === 'cabin' ? 'fresh' : k}]`); if (k !== 'game') await p.tap(`#places [value=${k === 'cabin' ? 'cabin' : 'out'}]`); await p.waitForTimeout(500);
  const idle = await loud(); await p.dispatchEvent('#gas', 'pointerdown', { pointerId: 1 }).catch(() => {}); await p.keyboard.down('Space'); await p.waitForTimeout(700); const full = await loud(); const s = await p.evaluate(() => window.test.state); await p.keyboard.up('Space');
  if (!(idle > 0.005 && full > 0.03)) console.log('TOO QUIET'); console.log(c, k, 'idle', idle, 'gas', full, JSON.stringify(s)); await p.waitForTimeout(100);
}
await p.tap('#real'); await p.waitForFunction(() => window.test.state.note === 'Real Mustang GT', null, { timeout: 15000 }); console.log('recording plays');
await p.tap('#cost'); await p.waitForFunction(() => /%|could not/.test(document.getElementById('result').textContent), null, { timeout: 40000 }); console.log(await p.textContent('#result'));
await p.tap('#kinds [value=fresh]'); await p.waitForTimeout(400); await p.tap('#tour'); await p.waitForTimeout(1500); await p.screenshot({ path: 'wav/page.png', fullPage: true });
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
await b.close(); server.close();
