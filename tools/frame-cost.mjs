// What a frame costs on the heaviest runs, to compare before and after a change. Software renderer: only compare runs on the same machine, one at a time.
//   npm run build && node tools/frame-cost.mjs [--root=folder with another next/] [--only=haruna,...] [--profile]
// picture: ms to draw one picture at 640 x 360, middle and worst of 12 places. code: ms of our own JavaScript per frame while driving (2 steps and a picture, with the drawing itself switched off). load: ms from START to the first picture.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2), arg = n => args.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3), only = arg('only')?.split(',');
const root = path.resolve(arg('root') || fileURLToPath(new URL('..', import.meta.url))), field = { bots: 7, botCars: 'mixed', grid: 'back' };
const RUNS = [
  ['haruna', 'mustang', 'drift'], ['irohadown', 'toyota_ae86_trueno', 'drift'], ['haruna', 'mustang', 'race', field], ['ebisunishi', 'toyota_ae86_trueno', 'tandem'],
  ['nurb', 'mustang', 'race', field], ['suzuka', 'mustang', 'race', field], ['offroad', 'f150_raptor_r', 'race', field], ['depot', 'mustang', 'drift'], ['park', 'ford_bronco_4dr_2022', 'ta'], ['endlesstrail', 'ford_bronco_4dr_2022', 'ta'], ['endlessrockies', 'ford_bronco_4dr_2022', 'ta'],
].filter(([t, , m]) => !only || only.includes(t) || only.includes(`${t}-${m}`));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  if (!(file.startsWith(path.join(root, 'next') + path.sep) || file === path.join(root, 'index.html')) || !fs.existsSync(file)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--js-flags=--expose-gc', '--enable-precise-memory-info'] });

console.log('run'.padEnd(30), 'load   picture mid/worst   code/frame p99  worst   garbage/frame  draws triangles  heap MB  graphics MB');
for (const [track, car, mode, gm] of RUNS) {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('ERROR', e.message));
  await page.route(u => /googleapis\.com$/.test(u.hostname), r => r.abort());
  await page.addInitScript(v => {
    if (v) localStorage.setItem('ford_racing_drift_next', JSON.stringify({ gm: v }));
    window.sizes = new Map(); // bytes in the graphics card's buffers
    const P = WebGL2RenderingContext.prototype, { bindBuffer, bufferData, deleteBuffer } = P, bound = {};
    P.bindBuffer = function (t, b) { bound[t] = b; bindBuffer.call(this, t, b); };
    P.bufferData = function (t, d, ...more) { sizes.set(bound[t], d?.byteLength ?? d); bufferData.call(this, t, d, ...more); };
    P.deleteBuffer = function (b) { sizes.delete(b); deleteBuffer.call(this, b); };
  }, gm);
  await page.goto(`http://127.0.0.1:${server.address().port}/?track=skid#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  const wire = await page.context().newCDPSession(page);
  if (args.includes('--profile')) { await wire.send('Profiler.enable'); await wire.send('Profiler.setSamplingInterval', { interval: 200 }); }
  const first = await page.evaluate(async ([track, car, mode]) => {
    const pixel = new Uint8Array(4), gl = document.querySelector('canvas').getContext('webgl2');
    window.sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const from = performance.now();
    await game.open({ car, track, mode, weather: { sky: 'clear', tod: 'day' } });
    game.pause(true);
    for (let k = 0; game.stage.photos && !game.stage.photos.ready && k < 100; k++) { game.drawOnce(0.05); await new Promise(done => setTimeout(done, 100)); } // photographed surfaces: world/photos.js
    game.stage.photos?.now();
    game.renderer.setRatio(1); // the loop may have made the picture less sharp
    game.drawOnce(); sync();
    const load = performance.now() - from, times = [];
    let draws = 0, triangles = 0;
    for (let i = 0; i < 12; i++) {
      const { draws: d, triangles: t } = game.look(i / 12);
      [draws, triangles] = [Math.max(draws, d), Math.max(triangles, t)];
      sync();
      const best = [];
      for (let k = 0; k < 4; k++) { const t0 = performance.now(); game.drawOnce(); sync(); best.push(performance.now() - t0); }
      times[i] = Math.min(...best);
    }
    times.sort((a, b) => a - b);
    // Driving along the middle of the road, for the profile and the garbage.
    game.look(0.02);
    const { sim } = game, T = sim.track, input = { throttle: 0.7, brake: 0, steer: 0, hand: false, boost: false };
    sim.state.cd = 0.01;
    window.driveFrame = () => {
      const c = sim.state, n = T.pts.length;
      let near = c.gi || 0, d = 1e18;
      for (let k = 0; k < n; k++) { const q = (T.pts[k][0] - c.x) ** 2 + (T.pts[k][1] - c.y) ** 2; if (q < d) { d = q; near = k; } }
      const to = T.pts[T.open ? Math.min(n - 1, near + 8) : (near + 8) % n], off = Math.atan2(to[1] - c.y, to[0] - c.x) - c.a, turn = Math.atan2(Math.sin(off), Math.cos(off));
      input.steer = Math.max(-1, Math.min(1, turn * 2)); input.throttle = c.sp > 330 ? 0 : 0.8;
      const t0 = performance.now();
      game.step(1 / 120, { ...input }); game.step(1 / 120, { ...input });
      const t1 = performance.now();
      game.drawOnce(1 / 60);
      return [performance.now() - t0, t1 - t0];
    };
    for (const f of ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced', 'clear']) gl[f] = () => {};
    const many = gl.getExtension('WEBGL_multi_draw');
    for (const f in many) if (f.startsWith('multi')) many[f] = () => {};
    for (let k = 0; k < 200; k++) driveFrame();
    return { load, mid: times[6], worst: times[11], draws, triangles, card: [...sizes.values()].reduce((a, b) => a + b, 0) / 1e6 };
  }, [track, car, mode]);
  if (args.includes('--profile')) await wire.send('Profiler.start');
  const then = await page.evaluate(() => {
    gc(); const heap0 = performance.memory.usedJSHeapSize; let garbage = 0, last = heap0;
    const code = [], steps = [];
    for (let k = 0; k < 600 && game.sim.mode === 'play'; k++) {
      const [a, b] = driveFrame(); code.push(a); steps.push(b);
      const now = performance.memory.usedJSHeapSize; if (now > last) garbage += now - last; last = now;
    }
    code.sort((a, b) => a - b); steps.sort((a, b) => a - b);
    gc();
    const n = code.length;
    return { mid: code[n >> 1], steps: steps[n >> 1], p99: code[Math.floor(n * 0.99)], worst: code[n - 1], garbage: garbage / n / 1024, heap: performance.memory.usedJSHeapSize / 1e6, n, sp: game.sim.state.sp };
  });
  if (args.includes('--profile')) {
    const { profile } = await wire.send('Profiler.stop'), by = new Map(), total = profile.timeDeltas.reduce((a, b) => a + b, 0), at = new Map(profile.nodes.map(n => [n.id, n]));
    profile.samples.forEach((s, i) => { const f = at.get(s).callFrame, k = `${f.functionName || '(anonymous)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}`; by.set(k, (by.get(k) || 0) + profile.timeDeltas[i]); });
    for (const [k, t] of [...by].sort((a, b) => b[1] - a[1]).slice(0, 28)) console.log(`   ${(t / total * 100).toFixed(1).padStart(5)}%  ${k}`);
  }
  console.log(`${track} ${mode} ${car.slice(0, 9)}`.padEnd(30), `${Math.round(first.load)}`.padEnd(6), `${first.mid.toFixed(1)} / ${first.worst.toFixed(1)}`.padEnd(19), `${then.mid.toFixed(2)} (steps ${then.steps.toFixed(2)})`.padEnd(20), then.p99.toFixed(1), ' ', then.worst.toFixed(1), '  ', `${then.garbage.toFixed(0)} KB`.padEnd(10), first.draws, first.triangles, '  ', then.heap.toFixed(0), '  ', first.card.toFixed(1), then.n < 600 ? `only ${then.n} frames` : '');
  await page.close();
}
await browser.close();
server.close();
