// Opens the built game with one car standing on one track, for pictures of the start page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };

/** site: folder of a build. */
export async function open(site) {
  const root = path.resolve(site), server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html');
    if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise(done => server.once('listening', done));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
  return {
    /** job: { car, track, sky, tod, save: what the save has more, at: share of the lap or [x, y, heading], aside: metres to the right, turn: degrees, settle: seconds } */
    async scene(job, width, height) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: job.sharp || 1 });
      page.on('pageerror', e => console.log(job.n, String(e)));
      page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|404/i.test(m.text())) console.log(job.n, m.text().slice(0, 300)); });
      await page.route(u => /googleapis/.test(u.hostname), r => r.abort());
      await page.addInitScript(save => { if (!localStorage.ford_racing_drift_next) localStorage.ford_racing_drift_next = JSON.stringify(save); }, { ...job.save, opts: { line: 'off', dirt: job.dirt !== false, fps: false, res: 1.5, ambience: job.life !== false, props: job.props !== false, ...job.save?.opts } });
      await page.goto(`http://127.0.0.1:${server.address().port}/?track=${job.track}&car=${job.car}&mode=${job.mode || 'ta'}&sky=${job.sky || 'clear'}&tod=${job.tod || 'golden'}#test`);
      await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 180000 });
      await page.addStyleTag({ content: 'body>*:not(canvas){visibility:hidden!important}' });
      await page.evaluate(async j => {
        const { sim } = game, c = sim.state, T = sim.track, M = 10.168;
        game.pause(true); c.cd = 0;
        let x, y, a;
        if (Array.isArray(j.at)) [x, y, a] = j.at;
        else if (j.spot != null) [x, y, a] = heroPlace(j.spot, 0); // metres along the Sandstone Trail
        else { const n = T.pts.length, i = Math.round((j.at ?? 0.02) * n) % n; [x, y] = T.pts[i]; const [tx, ty] = T.tan[i]; a = Math.atan2(ty, tx); x += -ty * (j.aside || 0) * M; y += tx * (j.aside || 0) * M; }
        a += (j.turn || 0) * Math.PI / 180;
        let gi = 0, best = 1e18; T.pts.forEach((p, k) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < best) { best = d; gi = k; } });
        Object.assign(c, { x, y, a, z: null, vx: 0, vy: 0, av: 0, gi, crawl: null, wheels: null, air: false });
        for (let k = 0; k < (j.settle ?? 1.5) * 240; k++) { sim.step(1 / 240, { throttle: 0, brake: 0, steer: j.steer || 0, hand: true, clutch: false, boost: false }); if (!c.crawl) c.vx = c.vy = 0; }
        for (const b of c.bots || []) { b.x += 1e5; }
        c.braking = false; c.parts.length = 0; c.sp = 0;
      }, job);
      await page.waitForFunction(() => { const { people } = game.stage.track; return !people?.meshes.length || people.crowd; }, null, { timeout: 120000 }); // they come after the track
      for (let k = 0; k < 26; k++) { await page.evaluate(() => { game.drawOnce(0.1); }); await page.waitForTimeout(k < 5 ? 700 : 60); }
      return page;
    },
    /** view: { eye, at: metres [ahead, up, right] of the car, fov }. Returns a jpg. */
    shot: async (page, view) => Buffer.from((await page.evaluate(draw, view)).split(',')[1], 'base64'),
    async close() { await browser.close(); server.close(); },
  };
}
function draw({ eye, at, fov = 35, type = 'image/jpeg', quality = 0.92, dt = 0 }) {
  const { state: s } = game.sim, M = 10.168, c = Math.cos(s.a), n = Math.sin(s.a), g = s.z || 0, place = ([x, y, z]) => [s.x + (c * x - n * z) * M, g + y * M, s.y + (n * x + c * z) * M];
  game.drawAt({ eye: place(eye), target: place(at), fov, near: 2, plain: true }, dt);
  return document.querySelector('canvas').toDataURL(type, quality);
}
