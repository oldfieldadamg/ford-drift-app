// The cockpit camera as the player sets it up: sliders in the tray, one finger or two on the picture, mouse and wheel, kept for each car. Part of drive-next.mjs phone.
export async function seat({ newPage, origin, check }, shots) {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true });
  await page.goto(origin() + '?car=mustang&track=skid&mode=ta#test');
  await page.waitForSelector('#shade [data-do="start"]', { timeout: 60000 });
  await page.evaluate(() => { Object.assign(game.sim.save.opts, { camDr: 3, camGr: 3 }); const { look } = game.stage; game.stage.look = (...a) => { window.seen = look.apply(game.stage, a); return window.seen; }; });
  await page.tap('#shade [data-do="start"]');
  await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 30000 }).then(() => page.evaluate(() => document.exitFullscreen()), () => {});
  const wire = await page.context().newCDPSession(page), send = (type, points) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) });
  const now = () => page.evaluate(() => { const s = game.sim.save.seatBy?.[game.sim.state.car.id]; return { zoom: s?.zoom ?? 1, up: s?.up ?? 0, fov: window.seen?.fov, eye: window.seen?.eye[1], gas: game.touch.read().throttle }; });
  const swipe = async (from, to) => { for (let k = 0; k < from.length; k++) await send('touchStart', from.slice(0, k + 1)); for (let i = 1; i <= 6; i++) await send('touchMove', from.map(([x, y, id], n) => [x + (to[n][0] - x) * i / 6, y + (to[n][1] - y) * i / 6, id])); await send('touchEnd', []); };

  await page.waitForFunction(() => !game.paused && window.seen?.inside, null, { timeout: 30000 });
  await page.waitForTimeout(500);
  const before = await now();
  await swipe([[422, 120, 1]], [[422, 60, 1]]);
  const thumb = await now();
  await page.tap('[data-do="pause"]');
  await page.tap('#shade [data-do="seat"]');
  const free = await page.evaluate(() => document.elementFromPoint(60, 250).tagName);
  const covered = await page.evaluate(() => { const { height } = document.querySelector('#live').getBoundingClientRect(), gone = ['#hud .hp', '#touch .tbar'].every(s => [...document.querySelectorAll(s)].every(e => !e.checkVisibility({ visibilityProperty: true }))); return { part: height / innerHeight, gone }; });
  await swipe([[200, 250, 1]], [[200, 200, 1]]);
  const dragged = await now();
  await swipe([[180, 200, 1], [260, 200, 2]], [[140, 200, 1], [300, 200, 2]]);
  const pinched = await now(), text = await page.locator('#live .value').allTextContents();
  check('one finger does nothing to the view while driving', thumb.up === 0 && thumb.zoom === 1 && !thumb.gas, JSON.stringify(thumb));
  check('the controls cover less than a quarter of the picture, the readouts and pedals make room', covered.part < 0.25 && covered.gone, `${Math.round(covered.part * 100)}%, ${covered.gone}`);
  check('under the bar, a drag raises the driver\u2019s eyes and a pinch zooms', free === 'CANVAS' && dragged.up > 0.5 && dragged.eye > before.eye + 0.1 && dragged.zoom === 1 && pinched.zoom > 1.3 && pinched.fov < before.fov - 10 && pinched.up === dragged.up && text[0].endsWith('x') && text[1].startsWith('+'), `${free}, ${dragged.up} in, ${pinched.zoom}x, ${text.join(', ')}`);
  if (shots) await page.screenshot({ path: `${shots}/seat-phone.png` });
  await page.evaluate(() => { const i = document.querySelector('#live [data-key="seat-up"]'); i.value = -3; i.dispatchEvent(new Event('input')); });
  const slid = await now();
  await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); // a full screen has a fixed size
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  if (shots) await page.screenshot({ path: `${shots}/seat-upright.png` });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.tap('#live [data-key="live-back"]');
  await page.waitForSelector('#live [data-key="tunes"]', { timeout: 30000 }); // the page is loaded then
  const tray = await page.evaluate(() => document.querySelector('#live [data-key="tunes"]').checkVisibility() && document.querySelector('#touch .tbar').checkVisibility({ visibilityProperty: true }));
  check('TUNING leads back to the whole tray', tray);
  await page.tap('#live [data-key="live-close"]');
  await page.evaluate(() => game.open({ car: 'ford_gt_2017', track: 'skid', mode: 'ta', weather: { sky: 'clear', tod: 'day' } }));
  const other = await now();
  await page.evaluate(() => game.open({ car: 'mustang', track: 'skid', mode: 'ta', weather: { sky: 'clear', tod: 'day' } }));
  const again = await now();
  check('each car keeps its own cockpit view', slid.up === -3 && other.up === 0 && other.zoom === 1 && again.up === -3 && again.zoom === pinched.zoom, `${again.up} in and ${again.zoom}x, the other car as before`);
  check('no errors with the cockpit view', !problems.length, problems.slice(0, 3).join(' | ') || 'none');
  await page.close();

  const desk = await newPage(960, 540);
  await desk.page.goto(origin() + '?car=mustang&track=skid&mode=ta#test');
  await desk.page.waitForFunction(() => window.game?.sim?.state, null, { timeout: 60000 });
  const at = () => desk.page.evaluate(() => ({ camera: game.camera?.id, ...game.sim.save.seatBy?.mustang }));
  await desk.page.keyboard.press('KeyT');
  await desk.page.click('[data-key="live-view"]');
  await desk.page.click('[data-key="seat-show"]');
  await desk.page.click('[data-key="live-close"]');
  await desk.page.mouse.move(400, 200);
  await desk.page.mouse.wheel(0, -200);
  await desk.page.mouse.down();
  await desk.page.mouse.move(400, 260, { steps: 4 });
  await desk.page.mouse.up();
  await desk.page.waitForTimeout(200);
  const mouse = await at();
  if (shots) { await desk.page.keyboard.press('KeyT'); await desk.page.screenshot({ path: `${shots}/seat-desk.png` }); } else await desk.page.keyboard.press('KeyT');
  await desk.page.click('[data-key="seat-reset"]');
  const back = await at();
  check('wheel and mouse do the same on a computer, and BACK TO NORMAL ends it', mouse.zoom > 1.1 && mouse.up < -0.5 && back.zoom === undefined && !desk.problems.length, desk.problems[0] || `${mouse.zoom}x, ${mouse.up} in`);
  await desk.page.close();
}
