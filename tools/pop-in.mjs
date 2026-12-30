// How much scenery comes into existence in front of the player off-road. Software renderer, one at a time.
//   npm run build && node tools/pop-in.mjs [--root=folder with another next/] [--only=endlesstrail,...] [--steps=100] [--shots=folder]
// The truck goes along a line at 0.5 m a step (34 mph at 30 pictures a second). After each step the same picture is drawn twice from the same place: with what stood there for the step before, and with what stands there now. Without a change of scenery both are the same, so what differs has just come, gone or changed its shape. Leaves and grass that come dot by dot change a few pixels at a time and do not count: only squares of 4 x 4 pixels of which a third changes at once.
// popped: share of the picture, in thousandths, that changes at once per 100 m driven. largest: the largest single patch, in pixels of 480 x 270. steps: how many of the steps show one of more than 30 pixels.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2), arg = n => args.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3), only = arg('only')?.split(','), steps = +(arg('steps') || 100), shots = arg('shots');
const root = path.resolve(arg('root') || fileURLToPath(new URL('..', import.meta.url)));
/** Track, where the line begins (share of the endless trail driven, or a point of the park's trails), and a name. */
const RUNS = [['endlesstrail', 'forest', 0], ['endlesstrail', 'snow', 2600], ['endlesstrail', 'rock', 1300], ['endlesstrail', 'desert', 3700], ['endlessdunes', 'dunes', 1500], ['endlessrockies', 'rockies', 0], ['park', 'park 1', [0.05]], ['park', 'park 2', [0.5]], ['park', 'park 3', [0.7]], ['park', 'red fins', [0.3]], ['park', 'timber ridge', [0.86]]].filter(([t, n]) => !only || only.includes(t) || only.includes(n));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => {
  const file = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  if (!(file.startsWith(path.join(root, 'next') + path.sep) || file === path.join(root, 'index.html')) || !fs.existsSync(file)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
if (shots) fs.mkdirSync(shots, { recursive: true });

console.log('run'.padEnd(30), 'popped  largest  steps   triangles  draws   ms a picture');
for (const [track, name, from] of RUNS) {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('ERROR', e.message));
  await page.route(u => /googleapis\.com$/.test(u.hostname), r => r.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/?track=skid&seed=5#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 90000 });
  const seen = await page.evaluate(async ([track, from, steps, keep]) => {
    await game.open({ car: 'ford_bronco_4dr_2022', track, mode: 'ta', weather: { sky: 'clear', tod: 'day' } });
    game.pause(true);
    for (let k = 0; game.stage.photos && !game.stage.photos.ready && k < 100; k++) { game.drawOnce(0.05); await new Promise(done => setTimeout(done, 100)); }
    game.stage.photos?.now(); game.renderer.setRatio(1);
    const { sim, stage } = game, { state, track: T } = sim, M = 10.17, GO = 0.5, land = T.endless, canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl2'), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    // The line: along the endless trail, or straight on where there is none
    let line;
    const [x0, y0, a0] = land ? land.startAt() : [state.x, state.y, state.a];
    if (land?.way) { const way = land.way(x0 + from * M, y0, 0); const all = land.way(x0 + (from + steps * GO) * M, y0, (steps * GO + 60) * M); line = all; }
    else if (land) line = Array.from({ length: steps * GO + 80 }, (_, k) => [x0 + (from + k) * M * Math.cos(a0), y0 + (from + k) * M * Math.sin(a0)]);
    else { line = T.pts.slice(Math.floor(T.pts.length * from[0])).map(p => [p[0], p[1]]); }
    // One point for each step
    const path = [[...line[0]]]; for (let i = 1; i < line.length; i++) { let [px, py] = path.at(-1); const [x, y] = line[i]; let d = Math.hypot(x - px, y - py); while (d >= GO * M) { px += (x - px) / d * GO * M; py += (y - py) / d * GO * M; path.push([px, py]); d = Math.hypot(x - px, y - py); } }
    const h = (x, y) => stage.hills.height(x, y), smooth = k => { let x = 0, y = 0, n = 0; for (let q = Math.max(0, k - 16); q <= Math.min(path.length - 1, k + 16); q++) { x += path[q][0]; y += path[q][1]; n++; } return [x / n, y / n]; };
    const view = k => { const [x, y] = smooth(k), [u, v] = smooth(Math.min(path.length - 1, k + 24)), a = Math.atan2(v - y, u - x), g = h(x, y); return { eye: [x - Math.cos(a) * 95, Math.max(g + 42, h(x - Math.cos(a) * 95, y - Math.sin(a) * 95) + 25), y - Math.sin(a) * 95], target: [x + Math.cos(a) * 60, g + 14, y + Math.sin(a) * 60], fov: 60, a }; };
    const put = k => { const [x, y] = path[k], { a } = view(k); Object.assign(state, { x, y, a, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, sp: 200, z: h(x, y) }); };
    const old = game.sounds.sound;
    const picture = v => { for (const o of game.renderer.scene.children) if (o.isGroup && o !== stage.track.group) o.visible = false; game.drawAt(v, 0); const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const keepShot = () => canvas.toDataURL('image/jpeg', 0.85);
    put(0); for (let k = 0; k < 60; k++) stage.track.update(state, 0.03, view(0));
    picture(view(0)); picture(view(0)); const first = keepShot();
    let popped = 0, largest = 0, many = 0, triangles = 0, draws = 0, ms = 0; const list = [], worst = [];
    for (let k = 1; k <= steps && k < path.length - 30; k++) {
      const v = view(k - 1), t0 = performance.now(), before = picture(v); ms += performance.now() - t0;
      triangles = Math.max(triangles, game.renderer.info.triangles); draws = Math.max(draws, game.renderer.info.draws);
      const shotA = keep && keepShot();
      put(k); for (let q = 0; q < 2; q++) stage.track.update(state, 1 / 60, view(k));
      const after = picture(v), shotB = keep && keepShot(), bw = W >> 2, bh = H >> 2, hit = new Uint8Array(bw * bh);
      for (let b = 0; b < bh; b++) for (let a = 0; a < bw; a++) {
        if (b < bh * 0.45 && Math.abs(a - bw / 2) < bw * 0.17) continue; // the shade under the truck
        let n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const i = ((b * 4 + y) * W + a * 4 + x) * 4; if (Math.abs(before[i] - after[i]) + Math.abs(before[i + 1] - after[i + 1]) + Math.abs(before[i + 2] - after[i + 2]) > 36) n++; }
        if (n >= 6) hit[b * bw + a] = 1;
      }
      let area = 0, big = 0, at; const stack = [];
      for (let i = 0; i < hit.length; i++) if (hit[i] === 1) { let n = 0; stack.push(i); hit[i] = 2; while (stack.length) { const c = stack.pop(), x = c % bw, y = (c / bw) | 0; n++; for (const [p, q] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (p >= 0 && q >= 0 && p < bw && q < bh && hit[q * bw + p] === 1) { hit[q * bw + p] = 2; stack.push(q * bw + p); } } area += n * 16; if (n * 16 > big) { big = n * 16; at = [(i % bw) * 4, H - ((i / bw) | 0) * 4]; } }
      popped += area; largest = Math.max(largest, big); if (big > 30) many++;
      list.push(area); if (keep && area) { worst.push({ k, area, big, at, shotA, shotB }); worst.sort((a, b) => b.area - a.area); worst.length = Math.min(worst.length, 3); }
    }
    return { popped: popped / (W * H) * 1000 / (list.length * GO / 100), largest, many, n: list.length, triangles, draws, ms: ms / list.length, list, worst, first };
  }, [track, from, steps, !!shots]);
  console.log(`${track} ${name}`.padEnd(30), seen.popped.toFixed(1).padStart(6), String(seen.largest).padStart(8), `${seen.many}/${seen.n}`.padStart(7), String(seen.triangles).padStart(11), String(seen.draws).padStart(6), seen.ms.toFixed(0).padStart(10));
  if (args.includes('--list')) console.log(seen.list.join(' '));
  if (shots) fs.writeFileSync(path.join(shots, `${track}-${name}.jpg`.replace(/ /g, '-')), Buffer.from(seen.first.split(',')[1], 'base64'));
  if (shots) for (const { k, at, shotA, shotB } of seen.worst) for (const [n, s] of [['a', shotA], ['b', shotB]]) fs.writeFileSync(path.join(shots, `${track}-${name}-${k}${n}.jpg`.replace(/ /g, '-')), Buffer.from(s.split(',')[1], 'base64'));
  await page.close();
}
await browser.close();
server.close();
