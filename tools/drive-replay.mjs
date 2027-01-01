// The drone replay in the browser: after a Drift run only, with its bar, on a computer and on an upright phone. Called by drive-next.mjs.
import path from 'node:path';

export async function replayChecks({ newPage, origin, check, shots }) {
  const drift = async (page, address) => {
    await page.goto(origin() + address);
    await page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 180000 }); // the software renderer first paints what the page before has left in its queue, about a minute
    return page.evaluate(async () => {
      game.pause(true);
      game.sim.state.cd = 0.01;
      let t = 0;
      await game.advance(12, () => { t += 1 / 120; return { steer: t < 2 ? 0 : t % 6 < 3 ? 0.8 : -0.8, throttle: 1, brake: 0, hand: t > 2 && t % 3 < 0.4 }; });
      const { x, y } = game.sim.state;
      game.finish();
      return [x, y];
    });
  };
  const button = '[data-do="replay"]', { page, problems } = await newPage(960, 540);
  const end = await drift(page, '?track=skid&mode=drift#test');
  await page.waitForFunction(() => game.denting.now, null, { timeout: 60000 }); // what bends the Mustang comes some seconds after the start and adds itself to the scene
  const eyes = await page.evaluate(() => game.renderer.scene.children.length); // before
  await page.click(button);
  await page.waitForFunction(() => game.replay.open, null, { timeout: 20000 }); // its code comes when it is opened
  const look = t => page.evaluate(s => { if (s != null) game.replay.time = s; return new Promise(done => { requestAnimationFrame(() => requestAnimationFrame(() => { const { state } = game.sim, { box, time, film, open } = game.replay; done({ open, time, seconds: film?.seconds, box: !box.hidden, results: !document.getElementById('shade').hidden, hud: document.getElementById('hud').getClientRects().length > 0, car: [state.x, state.y], drone: game.stage.life.drone, ...game.renderer.info }); })); }); }, t);
  const first = await look();
  await page.waitForFunction(t => game.replay.time > t + 0.5, first.time, { timeout: 20000 });
  check('a drift run can be seen again from the drone', first.open && first.box && !first.results && !first.hud && first.seconds > 8, `${first.seconds?.toFixed(1)} s`);
  await page.click('#replay button');
  const still = await page.evaluate(async () => { const a = game.replay.time; await new Promise(r => setTimeout(r, 300)); return a === game.replay.time; });
  const views = [];
  for (let t = 1; t < first.seconds; t += 1.5) {
    views.push(await look(t));
    if (shots) await page.screenshot({ path: path.join(shots, `replay-${t.toFixed(1)}.png`) });
  }
  check('the replay stops and jumps', still && Math.abs(views.at(-1).time - views[0].time) > 5, `${views.length} moments`);
  check('the replay stays inside the drawing budget', views.every(v => v.draws < 230 && v.triangles < 520000), `up to ${Math.max(...views.map(v => v.draws))} draws and ${Math.max(...views.map(v => v.triangles)).toLocaleString()} triangles`);
  check('the run is untouched', views.at(-1).car.every((v, i) => v === end[i]) && eyes === await page.evaluate(() => game.renderer.scene.children.length), 'yes');
  await page.keyboard.press('Escape');
  const after = await page.evaluate(() => [game.replay.open, document.getElementById('shade').hidden, document.activeElement.dataset.do]);
  check('Escape goes back to the results', !after[0] && !after[1] && after[2] === 'replay', after.join(', '));
  await page.click(button);
  await page.waitForFunction(() => game.replay.open, null, { timeout: 20000 });
  await page.evaluate(() => { game.replay.time = game.replay.film.seconds - 0.2; });
  const over = await page.waitForFunction(() => document.querySelector('#replay button').textContent === 'PLAY', null, { timeout: 20000 }).then(() => true, () => false);
  await page.click('#replay button:last-of-type');
  await page.click('[data-do="retry"]');
  const again = await page.waitForFunction(() => !game.paused && !game.replay.ready && game.sim.mode === 'play', null, { timeout: 20000 }).then(() => true, () => false);
  check('at its end the replay waits, and RETRY starts a new run', over && again, `${over}, ${again}`);
  const other = await page.evaluate(async () => {
    await game.open({ car: 'mustang', track: 'depot', mode: 'ta', weather: { sky: 'clear', tod: 'day' } });
    game.pause(true);
    game.sim.state.cd = 0.01;
    await game.advance(6, () => ({ steer: 0, throttle: 1, brake: 0 }));
    game.finish();
    return [!document.getElementById('shade').hidden, !!document.querySelector('[data-do="replay"]')];
  });
  check('no replay after a time attack', other[0] && !other[1], other.join(', '));
  check('no errors in the replay', !problems.length, problems[0] || 'none');
  await page.close();

  const small = await newPage(390, 844, { hasTouch: true, isMobile: true });
  await drift(small.page, '?track=skid&mode=drift#test');
  await small.page.tap(button);
  await small.page.waitForFunction(() => game.replay.time > 0.3, null, { timeout: 20000 });
  for (const [width, height] of [[390, 844], [844, 390], [320, 568]]) {
    await small.page.setViewportSize({ width, height });
    const bad = await small.page.evaluate(() => [...document.querySelectorAll('#replay button, #replay input')].map(e => e.getBoundingClientRect()).filter(r => r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || r.height < 43).length + (document.getElementById('touch').getClientRects().length ? 1 : 0));
    check(`the replay's bar fits ${width} x ${height}`, !bad, bad ? `${bad} outside or too small` : 'yes');
  }
  check('no errors on the phone', !small.problems.length, small.problems[0] || 'none');
  await small.page.close();
}
