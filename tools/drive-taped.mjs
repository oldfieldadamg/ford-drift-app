// A kept lap in the browser: KEEP A LAP in the pause menu, the list, CHASE IT, and the lap on the DRIVE page, on an upright phone and on a computer. Called by drive-next.mjs. What the lead car does with the lap is checked without a screen: app/test/taped.test.js.
import path from 'node:path';

export async function tapedChecks({ newPage, origin, check, shots }) {
  await Promise.all([['phone', 390, 844], ['computer', 1280, 720]].map(async ([name, w, h]) => {
    const phone = name === 'phone', { page, problems } = await newPage(w, h, phone ? { isMobile: true, hasTouch: true } : {}), shot = async what => { if (shots) await page.screenshot({ path: path.join(shots, `taped-${name}-${what}.png`) }); };
    await page.goto(`${origin()}?track=depot&mode=drift&car=toyota_ae86_trueno#test`);
    await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 180000 });
    await page.evaluate(() => { game.bookends.off = true; game.pause(true); });
    await page.click('[data-do="keep"]');
    await page.waitForSelector('dialog.laps');
    const none = await page.evaluate(() => document.querySelector('dialog.laps strong').textContent);
    await page.click('dialog.laps .main');
    await page.evaluate(async () => { // the car is carried round the course, its tail out: a lap and a bit, twice
      const { sim } = game, { pts, tan, nrm } = sim.track, n = pts.length; let d = 0;
      Object.assign(sim.state, { cd: 0, unl: true });
      await game.advance(1e9, () => {
        d += 2.2 / (sim.track.len / n);
        const i = Math.floor(4 + d), f = 4 + d - i, at = a => [0, 1].map(k => a[i % n][k] * (1 - f) + a[(i + 1) % n][k] * f), p = at(pts), t = at(tan), side = Math.sin(d / n * 2 * Math.PI * 3), c = sim.state, a = Math.atan2(t[1], t[0]) - 0.5 * side;
        Object.assign(c, { x: p[0], y: p[1], a, vx: t[0] * 264, vy: t[1] * 264 });
        if (d > 2.3 * n) { game.pause(true); d = -1e9; sim.finish(); }
        return { steer: 0, throttle: 0.6, brake: 0 };
      });
    });
    await page.evaluate(() => { game.pause(true); });
    await page.evaluate(() => document.querySelector('[data-do="keep"]').click());
    await page.waitForSelector('dialog.laps .list');
    await page.waitForTimeout(300);
    await shot('list');
    const list = await page.evaluate(() => { const b = document.querySelector('dialog.laps'), r = b.getBoundingClientRect(); return { laps: [...b.querySelectorAll('.list button')].map(x => `${x.textContent}${x.disabled ? ' (off)' : ''}`), picked: !!b.querySelector('[aria-pressed=true]'), fits: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && b.scrollWidth <= b.clientWidth + 1 }; });
    check(`KEEP A LAP on a ${name}: without a lap it says so, then it lists them`, none === 'No whole lap yet' && list.laps.length >= 2 && list.picked && list.fits, `${none}; ${list.laps.join(' | ')}; fits: ${list.fits}`);
    await page.click('dialog.laps .main');
    await page.waitForFunction(() => document.querySelector('dialog.laps strong')?.textContent === 'The lap is kept');
    await page.click('dialog.laps .main');
    await page.waitForFunction(() => game.sim.state.v39?.b.taped && !game.coming, null, { timeout: 120000 });
    await page.evaluate(() => { game.pause(true); game.sim.state.cd = 0.01; });
    const run = await page.evaluate(async () => {
      const { sim } = game; let least = 1e9;
      await game.advance(9, () => { const { b } = sim.state.v39, c = sim.state, back = 120; Object.assign(c, { x: b.x - Math.cos(b.a) * back, y: b.y - Math.sin(b.a) * back, a: b.a, vx: b.vx, vy: b.vy }); least = Math.min(least, b.v); return { steer: 0, throttle: 0.7, brake: 0 }; });
      game.drawOnce();
      const { b } = sim.state.v39, { render } = game.renderer.info;
      return { car: b.car.id, mph: b.v * 0.22, joined: b.taped.joined, cars: sim.state.bots.length, draws: game.renderer.info.draws ?? render?.calls, triangles: game.renderer.info.triangles ?? render?.triangles, letters: Object.keys(localStorage).filter(k => k.includes('_lap|')).map(k => localStorage.getItem(k).length) };
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => { document.getElementById('shade').hidden = true; });
    await shot('chase');
    check(`CHASE IT on a ${name}: the lap leads`, run.joined && run.cars === 1 && run.mph > 20 && run.letters.length === 1, `${run.mph.toFixed(0)} mph, ${run.letters[0]} letters in the storage, ${run.draws} draws, ${run.triangles} triangles`);
    await page.evaluate(() => { document.getElementById('shade').hidden = false; game.toMenu('drive'); });
    await page.waitForTimeout(500);
    const menu = await page.evaluate(() => { const all = [...document.querySelectorAll('#menu select')], of = l => all.find(s => s.getAttribute('aria-label') === l); of('Lap to chase')?.scrollIntoView({ block: 'center' }); return { lead: of('Opponents')?.value, lap: of('Lap to chase')?.selectedOptions[0].textContent }; });
    await shot('menu');
    const gone = await page.evaluate(async () => { const b = () => [...document.querySelectorAll('#menu button')].find(x => /DELETE THIS LAP|REALLY DELETE/.test(x.textContent)); b().click(); b().click(); await new Promise(r => setTimeout(r, 100)); return [/No lap is kept/.test(document.getElementById('menu').textContent), Object.keys(localStorage).some(k => k.includes('_lap|'))]; });
    check(`the kept lap on the DRIVE page on a ${name}`, menu.lead === 'taped' && /\d:\d\d/.test(menu.lap || '') && gone[0] && !gone[1], `${menu.lead}, ${menu.lap}; deleted: ${gone[0] && !gone[1]}`);
    check(`no errors with a kept lap on a ${name}`, !problems.length, problems[0] || 'none');
    await page.close();
  }));
}
