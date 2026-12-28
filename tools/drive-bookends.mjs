// The camera shots before and after a run (src/bookends.js), on an upright phone and on a computer. Called by drive-next.mjs.
import path from 'node:path';

const WAIT = { timeout: 60000 };

export async function bookendChecks({ newPage, origin, check, shots }) {
  const open = async (width, height, more) => {
    const { page, problems } = await newPage(width, height, more);
    await page.goto(`${origin()}#test`);
    await page.waitForFunction(() => window.game?.menu.open, null, WAIT);
    const start = (track, mode) => page.evaluate(([t, m]) => {
      Object.assign(game.sim.save.gm ||= {}, { bots: 3, rLaps: 3 });
      game.menu.show('drive');
      document.querySelector('[data-key="side-on"]').click();
      document.querySelector(`[data-key="mode-${m}"]`).click();
      document.querySelector(`[data-key="track-${t}"]`).click();
      game.bookends.off = false;
      document.querySelector('[data-key="start"]').click();
    }, [track, mode]).then(() => page.waitForFunction(() => game.bookends.now === 'before', null, WAIT));
    const now = () => page.evaluate(() => ({ now: game.bookends.now, paused: game.paused, card: !document.querySelector('#bookend').hidden, hud: document.querySelector('#hud').getClientRects().length > 0, text: document.querySelector('#bookend').innerText.replaceAll('\n', ' '), cd: game.sim.state.cd, table: !document.querySelector('#shade').hidden, view: game.bookends.film.gliding }));
    const driving = () => page.waitForFunction(() => !game.bookends.now && !game.paused && game.sim.state.cd < 3, null, WAIT);
    const see = async name => { if (shots) await page.screenshot({ path: path.join(shots, `bookends-${width}-${name}.png`) }); };
    /** Nothing cut off, on top of something else or too small for a thumb. */
    const tidy = () => page.evaluate(() => {
      const list = [...document.querySelectorAll('#bookend :is(small, strong, p, dt, dd, button)')].map(e => ({ e, r: e.getBoundingClientRect() })), out = [];
      list.forEach(({ e, r }, i) => {
        if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1) out.push(`cut off: ${e.textContent}`);
        if (e.tagName === 'BUTTON' && r.height < 44) out.push(`small: ${e.textContent}`);
        for (const { e: f, r: q } of list.slice(i + 1)) if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1) out.push(`${e.textContent} on ${f.textContent}`);
      });
      return out;
    });
    /** Drives a little and comes to the end of the run. */
    const finish = () => page.evaluate(async () => {
      game.pause(true);
      game.sim.state.cd = 0;
      for (let k = 0; k < 120 * 4; k++) game.step(1 / 120, { steer: 0, throttle: 0.7, brake: 0 });
      const c = game.sim.state;
      if (c.gm === 'race') { c.rp.lap = 3; Object.defineProperty(c.rp, 'lap', { get: () => 3, set() {} }); game.step(1 / 120, { steer: 0, throttle: 1, brake: 0 }); }
      if (!c.over) game.finish();
      game.pause(false);
    }).then(() => page.waitForFunction(() => game.bookends.now === 'after', null, WAIT));
    return { page, problems, start, now, driving, see, tidy, finish };
  };

  const phone = async () => {
    const { page, problems, start, now, driving, see, tidy, finish } = await open(390, 844, { hasTouch: true, isMobile: true });
    await start('laguna', 'race');
    const first = await now(), loose = await tidy();
    await see('before');
    check('a race begins with a shot of the grid', first.paused && first.card && !first.hud && first.cd === 3 && /Laguna Seca.*3 laps.*Starting 4th/.test(first.text), first.text);
    check('the words before a run fit an upright phone', !loose.length, loose.join(' | ') || 'yes');
    await page.touchscreen.tap(200, 420);
    await driving();
    check('a tap goes on to the start', (await now()).hud, 'yes');
    await finish();
    await page.waitForTimeout(1200);
    const end = await now(), after = await tidy();
    await see('after');
    check('a race ends with the place and the car, the table waits', /1 ?st .*Total time.*Credits/.test(end.text) && !end.table, end.text);
    check('the words after a run fit an upright phone', !after.length, after.join(' | ') || 'yes');
    await page.tap('[data-bookend="more"]');
    const table = await now();
    check('MORE has the whole table', table.table && !table.card && !table.now, 'yes');
    await page.evaluate(() => document.querySelector('[data-do="retry"]').click());
    await driving();
    check('RETRY drives at once', !(await now()).card, 'yes');
    await finish();
    await page.tap('[data-bookend="next"]');
    await page.waitForFunction(() => game.bookends.now === 'before' && game.sim.state.track !== 'laguna', null, WAIT);
    check('the next track begins with its own shots', true, (await now()).text);
    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); // a full screen has no other size
    await page.waitForTimeout(500);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(600);
    const turned = await now(), cut = await tidy();
    await page.touchscreen.tap(400, 100);
    await driving();
    check('a phone turned during the shots goes on with them, and a tap starts the run', turned.now === 'before' && turned.card && turned.paused && !cut.length && await page.evaluate(() => !!document.querySelector('.tbar')?.offsetWidth), cut.join(' | ') || turned.text);
    check('no errors on the phone', !problems.length, problems[0] || 'none');
    await page.close();
  };
  const computer = async () => {
    const { page, problems, start, now, driving, see, tidy, finish } = await open(960, 540);
    await start('fair', 'drift');
    const loose = await tidy();
    await see('before');
    await page.evaluate(() => { const { film } = game.bookends; game.bookends.to(film.shots.length - 1, 0.9); }); // here a second takes ten
    await driving();
    check('without a tap the run starts by itself', !loose.length, loose.join(' | ') || 'yes');
    await finish();
    await page.waitForTimeout(1200);
    const bad = await tidy();
    await see('after');
    check('the words after a run fit a computer', !bad.length, bad.join(' | ') || 'yes');
    await page.keyboard.press('Escape');
    const table = await now();
    check('Escape opens the table', table.table && !table.card, 'yes');
    await page.evaluate(() => game.toMenu('drive'));
    await start('fair', 'drift');
    await page.keyboard.down('KeyW');
    await page.waitForFunction(() => !game.bookends.now && !game.paused, null, WAIT);
    await page.waitForFunction(() => game.sim.state.sp > 20, null, WAIT);
    await page.keyboard.up('KeyW');
    check('the gas key starts the run and is held', true, 'yes');
    await page.evaluate(() => game.toMenu('drive'));
    await start('fair', 'drift');
    await page.click('[data-bookend="tune"]');
    const tray = await page.evaluate(() => ({ live: !document.querySelector('#live').hidden, now: game.bookends.now, paused: game.paused }));
    await page.click('[data-key="live-close"]');
    await driving();
    check('SETUP opens the tuning, and DRIVE starts the run', tray.live && !tray.now && tray.paused, 'yes');
    await page.evaluate(() => { game.sim.save.opts.shots = false; });
    await page.evaluate(() => { game.finish(); });
    check('switched off, the table comes at once', await page.evaluate(() => !game.bookends.now && !document.querySelector('#shade').hidden), 'yes');
    check('no errors on the computer', !problems.length, problems[0] || 'none');
    await page.close();
  };
  await Promise.all([phone(), computer()]);
}
