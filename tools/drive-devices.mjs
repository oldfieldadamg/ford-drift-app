// What a player drives with, for tools/drive-next.mjs: a turned phone, a laptop with a touchscreen, drag steering with the handbrake, the menu by gamepad and keys, and its size on large screens.
const WAIT = { timeout: 60000 }, press = key => `[data-key="${key}"]`;
const run = '?car=mustang&track=skid&mode=ta';
const ready = page => page.waitForFunction(() => window.game?.sim && document.querySelector('#boot').classList.contains('gone'), null, WAIT);
const old = opts => page => page.addInitScript(o => { if (!localStorage.getItem('ford_racing_drift_next')) localStorage.setItem('ford_racing_drift_next', JSON.stringify({ seenVer: '7.1', car: 'mustang', track: 'fair', home: 'motorland', opts: { a2hs: 1, fs: false, ...o } })); }, opts);
/** Only the layout counts here: without pictures everything is quick. */
const blind = page => page.evaluate(() => { game.stage.draw = () => {}; });

/** Turned in a run: it waits, and the first thumb on the controls drives on. */
async function turned({ newPage, origin, check }) {
  const { page, problems } = await newPage(852, 393, { hasTouch: true, isMobile: true });
  await old({ steerMode: 'stick' })(page);
  await page.goto(`${origin()}${run}#test`);
  await ready(page);
  await blind(page);
  await page.evaluate(() => { game.pause(false); game.sim.state.cd = 0; });
  await page.setViewportSize({ width: 393, height: 852 });
  await page.waitForFunction(() => game.paused, null, WAIT);
  const waits = await page.evaluate(() => [document.querySelector('#shade').hidden, document.querySelector('#note').textContent]), gas = await page.locator('.tbar').boundingBox();
  await page.touchscreen.tap(gas.x + gas.width / 2, gas.y + 20);
  await page.waitForFunction(() => !game.paused, null, WAIT);
  check('a phone that is turned waits for the first touch', waits[0] && /Touch the controls/.test(waits[1]) && !await page.locator('#note').textContent() && !problems.length, problems[0] || waits[1]);

  // Drag steering: the mark follows the thumb, and the thumb on the gas reaches the handbrake.
  const fingers = await page.context().newCDPSession(page), send = (type, at) => fingers.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y], id) => ({ x, y, id })) }), read = () => page.evaluate(() => game.touch.read());
  const hand = await page.locator('.tb.hand').boundingBox(), rest = await page.locator('.tstick').boundingBox(), steer = [90, 700], pedal = [gas.x + gas.width / 2, gas.y + 24];
  await send('touchStart', [steer]);
  await send('touchStart', [steer, pedal]);
  await send('touchMove', [[steer[0] + 50, steer[1]], pedal]);
  const a = await read(), mark = await page.locator('.tstick').boundingBox(), dot = await page.locator('.tstick i').boundingBox();
  await send('touchMove', [[steer[0] + 50, steer[1]], [hand.x + hand.width / 2, hand.y + hand.height / 2]]);
  const b = await read();
  await send('touchEnd', []);
  const c = await read(), back = await page.locator('.tstick').boundingBox();
  check('drag steering shows how far, and gas and handbrake work beside it', a.steer > 0.3 && a.throttle > 0.7 && !a.hand && b.hand && b.steer === a.steer && b.throttle > 0.7 && !c.hand && !c.steer && mark.y < steer[1] - 40 && dot.x > mark.x + mark.width / 2 + 20 && Math.abs(back.x - rest.x) < 1 && Math.abs(back.y - rest.y) < 1,
    `steer ${a.steer.toFixed(2)}, gas ${b.throttle.toFixed(2)} with the handbrake`);
  await page.close();
}

/** A laptop with a touchscreen: phone controls only while fingers drive. */
async function laptop({ newPage, origin, check }) {
  const { page, problems } = await newPage(1280, 720, { hasTouch: true });
  await old()(page);
  await page.goto(`${origin()}${run}#test`);
  await ready(page);
  await blind(page);
  if (await page.evaluate(() => game.paused)) await page.evaluate(() => game.pause(false));
  const shown = () => page.evaluate(() => [game.touch.on, document.body.classList.contains('touchui')].join()), seen = [];
  await page.keyboard.press('KeyW'); seen.push(await shown());
  await page.touchscreen.tap(640, 300); seen.push(await shown());
  await page.keyboard.press('KeyA'); seen.push(await shown());
  await page.keyboard.press('KeyR');
  const hint = await page.locator('#toast').textContent(), x = await page.evaluate(() => { game.sim.state.dist = 5; return game.sim.state.t; });
  await page.evaluate(() => { game.mine = game.sim.state; game.sim.state.mark9 = 1; });
  await page.keyboard.press('KeyR', { delay: 700 });
  const again = await page.evaluate(() => !game.sim.state.mark9);
  check('a touchscreen laptop follows what is used last, and R has to be held', seen.join('|') === 'false,false|true,true|false,false' && /HOLD R/.test(hint) && again && !problems.length, problems[0] || `${seen.join(' | ')}, ${hint}, ${x}`);
  await page.close();
}

/** Lists by keys and by gamepad, START, and the line with the names of the buttons. */
async function menus({ newPage, origin, check }) {
  const { page, problems } = await newPage(2560, 1440);
  await old()(page);
  await page.addInitScript(() => { // one look per frame, as in drive-menu.mjs
    const at = i => ({ id: 'DualSense Wireless Controller', connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: k === i, value: +(k === i) })) });
    window.taps = [];
    navigator.getGamepads = () => [at(window.taps.shift())];
  });
  await page.goto(`${origin()}#test`);
  await ready(page);
  await blind(page);
  const tap = async i => { await page.evaluate(n => { taps.push(n, -1); }, i); await page.waitForFunction(() => !taps.length); await page.waitForTimeout(50); };
  const at = () => page.evaluate(() => document.activeElement.dataset.key || document.activeElement.textContent), sky = () => page.evaluate(() => game.choice.weather.sky), focus = key => page.evaluate(k => { const e = document.querySelector(k); e.scrollIntoView({ block: 'center' }); e.focus(); }, press(key));
  const wide = await page.evaluate(() => { game.menu.show('drive'); const r = document.querySelector('#menu').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))]; });
  check('the menu grows with a large screen and fills it', wide[0] === 2560 && wide[1] === 1440 && wide[2] > 1.6, wide.join(', '));
  const before = await sky(), [A, B, RIGHT, DOWN] = [0, 1, 15, 13];
  await focus('sky');
  await page.keyboard.press('ArrowRight');
  const past = [await at(), await sky()];
  await focus('sky');
  await page.keyboard.press('Enter');
  const open = await page.locator('dialog.pick-list button').count();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('dialog'));
  const keyed = [await sky(), await at()];
  await tap(A);
  const hints = await page.locator('#menu .side .padhints').innerText();
  await tap(B);
  const left = [await sky(), await at()];
  await tap(A); await tap(DOWN); await tap(A);
  const padded = await sky();
  check('left and right pass by a list, Enter or A opens it', past.join() === `tod,${before}` && open >= 3 && keyed[0] !== before && keyed[1] === 'sky' && left.join() === keyed.join() && padded !== keyed[0], `${past} | ${open} | ${keyed} | ${left} | ${padded}`);
  await tap(RIGHT);
  await page.mouse.click(2000, 500);
  const gone = !await page.locator('#menu .side .padhints').isVisible();
  await tap(RIGHT);
  await tap(9);
  await page.waitForFunction(() => !game.menu.open && game.sim.mode === 'play' && !game.paused, null, WAIT);
  await tap(9);
  const paused = await page.evaluate(() => game.paused), inPanel = await page.locator('#shade .padhints').innerText();
  await tap(9);
  check('START drives from the menu and out of the pause, and the buttons are named', /✕\s*Select/.test(hints) && /OPTIONS\s*Drive/.test(hints) && gone && paused && /OPTIONS\s*Drive on/.test(inPanel) && await page.evaluate(() => !game.paused) && !problems.length, problems[0] || hints.replace(/\s+/g, ' '));
  await page.close();
}

/** tools: { newPage, origin, check } from drive-next.mjs. */
export async function deviceChecks(tools) {
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7), all = { turned, laptop, menus };
  await Promise.all(Object.entries(all).filter(([name]) => !only || only.split(',').includes(name)).map(([name, f]) => f(tools).catch(e => tools.check(`devices, ${name}`, false, e.message.split('\n')[0]))));
}
