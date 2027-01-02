// The menu's checks for tools/drive-next.mjs: every page at every size, by mouse, by keys and by gamepad.
import fs from 'node:fs';
import path from 'node:path';
import { cardFor, PAIRS } from '../app/src/core/choose.js';
import { VERSION } from '../app/src/core/version.js';

const NEWS = JSON.parse(fs.readFileSync(new URL('../app/data/whats-new.json', import.meta.url), 'utf8'))[VERSION].length;

export const SIZES = { desktop: [1280, 720], 'phone sideways': [844, 390], 'phone upright': [390, 844], 'small phone sideways': [667, 375], 'small phone upright': [360, 640] };
const WAIT = { timeout: 60000 };
export const press = key => `[data-key="${key}"]`;
/** The menu is there. past: beyond the start screen, on the DRIVE page. */
export async function inMenu(page, past = true) {
  await page.waitForFunction(() => window.game?.menu?.open && document.querySelector('#boot').classList.contains('gone'), null, WAIT);
  if (past) await page.evaluate(() => { if (game.menu.home) { game.menu.show('drive'); if (!document.querySelector('dialog[open]')) game.menu.focusStart(); } });
}
/** Onto the DRIVE page of one half: 'on' or 'off', through the start screen. */
export async function half(page, side) {
  await page.evaluate(s => { game.menu.show('home'); document.querySelector(`[data-key="open-${s}"]`).click(); }, side);
  await page.waitForFunction(s => !document.querySelector('#menu.busy') && document.documentElement.classList.contains('off') === (s === 'off'), side, WAIT);
}
const OFF = ['offroad', 'dirttest', 'proving', 'park', 'endlessdunes', 'endlesstrail', 'endlessrockies'];
/** The card that has this track: two courses of one place share theirs, which goes by the one driven last. */
const cardOn = (page, type, track) => page.evaluate(([y, ids]) => { for (const k of [`mode-${y}`, 'show-track']) document.querySelector(`[data-key="${k}"]`).click(); return ids.find(t => document.querySelector(`[data-key="track-${t}"]`)); }, [type, [track, ...Object.keys(PAIRS[cardFor(track)]?.of || {})]]);
/** Picks a run as a player does: half, game type, track, options. mode is that of the driving model. */
export async function runOn(page, mode, track, practice) {
  const off = OFF.includes(track), type = practice || ['dirttest', 'proving', 'skid'].includes(track) ? 'practice' : off ? (track === 'offroad' ? 'race' : 'roam') : { tandem: 'drift', drag: 'race' }[mode] || mode;
  await half(page, off ? 'off' : 'on');
  await page.evaluate(([y, t]) => { for (const k of [`mode-${y}`, 'show-track', `track-${t}`]) document.querySelector(`[data-key="${k}"]`).click(); }, [type, await cardOn(page, type, track)]);
  await page.evaluate(t => { const s = document.querySelector('[data-key="pair"]'); if (s && s.value !== t && [...s.options].some(o => o.value === t)) { s.value = t; s.dispatchEvent(new Event('change', { bubbles: true })); } }, track);
  await page.evaluate(([m, y]) => {
    const set = (k, v) => { const s = document.querySelector(`[data-key="${k}"]`); if (s && s.value !== String(v)) { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); } };
    if (y === 'drift') set('gm-lead', m === 'tandem' ? 'chase' : 'none'); else if (y === 'race' && m === 'ta') set('gm-bots', 0); else if (y === 'race' && m === 'race' && game.choice.mode === 'ta') set('gm-bots', 5);
  }, [mode, type]);
  if (type === 'practice' && await page.evaluate(() => game.choice.mode) !== mode) await driveMode(page, mode === 'drift' ? 'Drift' : 'Dirt').then(() => page.evaluate(() => game.menu.show('drive')));
  const now = await page.evaluate(() => [game.choice.track, game.choice.mode].join());
  if (now !== `${track},${mode}`) throw new Error(`picked ${track}, ${mode} and got ${now}`);
}
/** A page of GARAGE, once it is there and stands still. */
export async function inGarage(page, part, key) {
  await page.evaluate(p => game.menu.show('garage', p), part);
  await page.waitForSelector(press(key || { parts: 'item-battery', tuning: 'tunes', driver: 'piece-helmet' }[part] || `part-${part}`), { ...WAIT, state: 'attached' });
  await calm(page);
}
/** Once nothing on the page slides any more. */
export const calm = page => page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect?.getTiming().iterations !== Infinity && a.playState === 'running').map(a => a.finished.catch(() => {}))));
/** Picks a drive mode as a player does: GARAGE, Tuning, Tune. */
export async function driveMode(page, name) {
  await page.evaluate(() => game.menu.setup('mode'));
  await page.waitForSelector(press(`tune-s:${name}`), WAIT);
  await page.click(press(`tune-s:${name}`));
}
export const driving = page => page.waitForFunction(() => !game.menu.open && !game.paused && game.sim.mode === 'play', null, WAIT);

/** In the page: what is cut off, too low for a finger or on top of something else. The list scrolls under the strip of the test drive (.tested) and the names of the pages (.parts), that is no fault. */
export function faults(root = '#menu') {
  const box = document.querySelector(root), out = [], page = box.querySelector('.page'), nav = box.querySelector('nav');
  const all = [...box.querySelectorAll('button, select, input, textarea')].map(e => ({ e, name: e.dataset.key, r: e.getBoundingClientRect() })).filter(c => c.r.width);
  const cut = c => { const b = c.e.closest('.list .lane')?.getBoundingClientRect(); return b ? { left: c.r.left, right: c.r.right, top: Math.max(c.r.top, b.top), bottom: Math.min(c.r.bottom, b.bottom) } : c.r; }; // of a list on a phone only what is in sight
  for (const { e, name, r } of all) {
    if (e.type !== 'checkbox' && r.height < 43.5) out.push(`${name} is ${Math.round(r.height)} px high`);
    if (!e.closest('.tracks, .strip:not(.list) .lane, .strip .pictures') && (r.left < -0.5 || r.right > innerWidth + 0.5)) out.push(`${name} is cut off`);
    if (!e.closest('.page') && (r.top < -0.5 || r.bottom > innerHeight + 0.5)) out.push(`${name} is off the screen`);
  }
  all.map(c => ({ ...c, r: cut(c) })).forEach((a, i, all) => { for (const b of all.slice(i + 1)) if (a.e.closest('.page') && b.e.closest('.page') && !b.e.matches('.star') && !a.e.closest('.tested, .parts') === !b.e.closest('.tested, .parts') && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 9) out.push(`${a.name} on ${b.name}`); });
  if (page.scrollWidth > page.clientWidth + 1) out.push('the page scrolls sideways');
  if (nav && nav.scrollWidth > nav.clientWidth + 1) out.push('the page names do not fit');
  if (box.matches('.strip, .home') ? false : box.matches('.viewing') ? page.scrollHeight > page.clientHeight + 1 : page.clientHeight < (root === '#menu' ? 180 : 110)) out.push(`only ${page.clientHeight} px for the page`);
  return out;
}

/** In the page: no more pictures of the car. They take most of the time, and say nothing about the pages. */
const still = () => { game.stage.drawIn = game.stage.draw = () => {}; };

/** Every page, race type and kind of setting, with everything a page can show. */
async function sizes({ newPage, origin, check, shots }) {
  const size = process.argv.find(a => a.startsWith('--size='))?.slice(7);
  await Promise.all(Object.entries(SIZES).filter(([n]) => !size || n === size).map(async ([name, [width, height]]) => {
    const { page, problems } = await newPage(width, height, name === 'desktop' ? {} : { hasTouch: true, isMobile: true });
    await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ seenVer: '7.2', looks: {}, presets: { mustang: [{ n: 'Custom (Grip 1)', t: {}, ty: 'sport' }] }, best: { 'mustang|depot': 1234567 }, bestT: { 'mustang|haruna': 312.4 } })));
    await page.goto(`${origin()}#test`);
    await inMenu(page);
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    const bad = [];
    let count = 0;
    if (!shots) await page.evaluate(still);
    const look = async what => { count++; bad.push(...(await page.evaluate(faults, '#menu')).map(t => `${what}: ${t}`)); if (shots) await page.screenshot({ path: path.join(shots, `menu-${name}-${what}.png`.replaceAll(' ', '-')) }); };
    await page.evaluate(() => game.menu.show('home')); await look('start screen'); await page.evaluate(() => game.menu.show('drive'));
    const go = key => page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error(`no ${s}`); e.click(); }, press(key));
    for (const m of ['drift', 'race', 'ta', 'practice']) { await go(`mode-${m}`); await look(m); }
    await go('mode-race'); await go('track-drag'); await look('drag strip');
    await half(page, 'off');
    for (const m of ['race', 'roam', 'practice']) { await go(`mode-${m}`); await look(`off-road ${m}`); }
    await go('show-car'); await look('off-road cars');
    await half(page, 'on');
    await go('mode-drift');
    for (const p of ['car', 'track']) { await go(`show-${p}`); await look(`pick-${p}`); }
    await go('mode-practice'); await go('track-skid');
    await look('skid');
    await go('track-grid');
    await go('mode-drift'); await go('track-haruna');
    await look('grid');
    await go('page-garage');
    await page.waitForSelector(press('part-cars'), WAIT);
    await calm(page); // the page slides in
    await look('cars');
    await go('part-paint');
    await calm(page);
    await page.click(press('stripe-lemans'));
    await look('paint');
    await go('part-wheels');
    await calm(page);
    await look('wheels');
    await page.click(press('wStyle-te37')); await page.waitForSelector(press('realSize'), WAIT); await look('te37');
    if (await page.$(press('wStyle-bbsrs'))) bad.push('a wheel smaller than the car\'s own is offered');
    const [size, off] = await page.evaluate(([list, offset]) => { const s = document.querySelector(list); s.selectedIndex = s.options.length - 1; s.dispatchEvent(new Event('change')); return [s.value, document.querySelector(offset).value]; }, [press('realSize'), press('wheelOffset')]);
    if (size.split(' ')[2] !== off) bad.push(`the size ${size} gives offset ${off}`);
    await page.click(press('wheelsApart')); await page.waitForFunction(() => game.sim.garage.look.wStyleR === 'te37');
    await page.evaluate(k => { const e = document.querySelector(k); if (e.matches('select')) { e.value = 'back'; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.querySelector('input[value=back], [value=back]')?.click(); }, press('axle'));
    await page.click(press('wStyle-stock')); await look('wheels apart');
    if (await page.evaluate(() => `${game.sim.garage.look.wStyle} ${game.sim.garage.look.wStyleR}`) !== 'te37 stock') bad.push('front and rear wheels are not different');
    await page.click(press('wheelsApart'));
    await go('part-driver');
    await calm(page);
    for (const p of ['helmet', 'suit', 'gloves', 'shoes']) { await page.click(press(`piece-${p}`)); await look(`driver-${p}`); }
    await inGarage(page, 'parts');
    await look('parts');
    for (const id of ['battery', 'coilovers']) { await go(`item-${id}`); await calm(page); await look(`part-${id}`); }
    await go('act'); await calm(page); await look('part-fitted');
    await go('act'); await page.waitForSelector(press('list-simple'), WAIT); await calm(page); await look('part-adjust'); // ADJUST
    if (!await page.$('#menu .set.open [data-key="p-ride"]')) bad.push('ADJUST does not open the ride height');
    await page.evaluate(() => { game.sim.garage.fit('coilovers', false); game.menu.redraw(); });
    const groups = async what => {
      await go('list-simple'); await calm(page); await look(`tuning-${what}-simple`);
      await go('tunes'); await calm(page); await look(`tuning-${what}-tunes`);
      await go('list-all'); await calm(page); await look(`tuning-${what}-all`);
      for (const id of await page.evaluate(() => [...document.querySelectorAll('#menu [data-key^="row-"]')].map(e => e.dataset.key))) { await go(id); await calm(page); await look(`tuning-${what}-${id}`); }
    };
    await groups('stock');
    await page.evaluate(() => { for (const id of ['coilovers', 'bars', 'plates', 'bias', 'lsd']) game.sim.garage.fit(id); game.menu.redraw(); });
    await groups('parts');
    await go('tunes');
    await page.click(press('free'));
    await page.selectOption(press('drivetrain'), 'awd');
    await groups('free');
    await go('page-settings'); await page.waitForSelector(press('tab-drive'));
    for (const t of ['drive', 'controls', 'view', 'sound', 'game', 'dev']) { await go(`tab-${t}`); await look(`settings-${t}`); await page.evaluate(() => document.querySelectorAll('.why').forEach(b => b.click())); await look(`settings-${t}-explained`); }
    await go('page-help');
    await page.waitForSelector('.guide details');
    await page.evaluate(() => document.querySelectorAll('.guide details').forEach(d => { d.open = true; }));
    await look('help');
    check(`the menu fits: ${name}`, !bad.length && !problems.length, bad.length ? `${bad.length} faults, such as ${bad.slice(0, 3).join(' | ')}` : problems[0] || `${count} screens`);
    await page.close();
  }));
}

/** A player with a v4.8 save: look, buy, tune, drive, come back, go on. */
async function visit({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(960, 540), live = JSON.stringify({ credits: 6000, car: 'ford_gt_2017', track: 'depot', home: 'motorland', gm: { mode: 'ta' }, wx: { sky: 'clear', tod: 'dusk' }, opts: { v37: 1 }, laps: { x: 1 } });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('ford_racing_drift_next')));
  await page.addInitScript(v => { if (location.protocol === 'http:' && !localStorage.getItem('ford_racing_drift_v2')) localStorage.setItem('ford_racing_drift_v2', v); }, live);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  await page.waitForSelector('dialog[open]');
  const news = await page.locator('dialog li').count();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  check('v4.8\u2019s last car, track and race type, and What\u2019s New once', news === NEWS && await page.evaluate(() => [game.choice.car, game.choice.track, game.choice.mode, game.choice.weather.tod].join()) === 'ford_gt_2017,depot,ta,dusk', `${news} items`);

  await half(page, 'off');
  await page.waitForFunction(() => game.choice.car === 'ford_bronco_4dr_2022' && !document.querySelector('#menu.busy'), null, WAIT);
  await page.click(press('mode-race'));
  const mode = () => page.evaluate(() => [document.querySelector('[data-key="start"]').textContent, game.sim.tuning.driveModes().find(m => m.on)?.name].join());
  const dirt = await mode();
  await inGarage(page, 'parts');
  await page.evaluate(k => document.querySelector(k).click(), press('item-battery'));
  const first = await page.evaluate(() => game.sim.garage.parts().find(p => p.g === 'engine' && (p.hp || p.more)).id);
  await page.evaluate(k => document.querySelector(k).click(), press(`item-${first}`));
  const power = () => page.evaluate(() => Math.round(game.sim.params.power)), fit = async () => { const says = await page.textContent(press('act')); await page.click(press('act')); return `${says} ${await power()}`; };
  const stock = await power(), steps = [await fit(), await fit(), await fit()];
  const most = +steps[0].split(' ').at(-1);
  check('a truck starts on Off-road, and a part goes on, comes off and goes on again', dirt === 'START,Off-road' && most > stock && steps[0] === `FIT ${most}` && steps[1] === `TAKE OFF ${stock}` && steps[2] === `FIT ${most}`, `${dirt}, ${stock} hp: ${steps.join(', ')}`);
  await inGarage(page, 'cars');
  const trucks = await page.evaluate(() => ['mustang', 'ford_gt_2017', 'f150_raptor_r', 'ford_bronco_4dr_2022'].map(id => +!!document.querySelector(`[data-key="car-${id}"]`)).join(''));
  await half(page, 'on');
  await inGarage(page, 'cars');
  await page.click(press('car-toyota_ae86_trueno'));
  await page.waitForFunction(() => game.choice.car === 'toyota_ae86_trueno' && !document.querySelector('#menu.busy'));
  await page.click(press('part-paint'));
  await page.click(press('paint-Grabber Blue'));
  await page.waitForFunction(() => game.shopping.here, null, WAIT);
  await page.waitForTimeout(300);
  const inside = await page.evaluate(() => { const { draws, triangles } = game.renderer.info; return { draws, triangles }; });
  const wheel = high => page.waitForFunction(h => (game.stage.car.wheels[0].hub.position.y > 6) === h, high, WAIT).then(() => true, () => false), rides = []; // how high a wheel is
  const look = id => page.evaluate(k => document.querySelector(k).click(), press(`item-${id}`)), kind = g => page.evaluate(n => game.sim.garage.parts().find(p => p.g === n).id, g);
  await inGarage(page, 'parts');
  await look(await kind('body'));
  rides.push(await wheel(true));
  await page.click(press('lift'));
  rides.push(await wheel(false));
  await look(await kind('brakes'));
  await page.click(press('lift'));
  rides.push(await wheel(true));
  await look(await kind('engine'));
  rides.push(await wheel(false));
  await inGarage(page, 'cars');
  for (const id of ['mustang', 'toyota_ae86_trueno']) { // a car that is chosen while the shop is open
    await page.click(press(`car-${id}`));
    await page.waitForFunction(c => game.choice.car === c && !document.querySelector('#menu.busy'), id);
    await page.click(press('lift'));
    rides.push(await wheel(true));
    await page.click(press('lift'));
    rides.push(await wheel(false));
  }
  check('the lift goes up for the suspension, up and down with its button, and takes a new car along', rides.every(Boolean), rides.join());
  await page.click(press('page-drive'));
  await page.waitForFunction(() => !game.shopping.here, null, WAIT);
  check('no lift outside the shop', await page.locator(press('lift')).isHidden());
  check('GARAGE stands in the tuner shop, DRIVE on the track', inside.draws < 60 && inside.triangles < 245000, `${inside.draws} draws, ${inside.triangles} triangles in the shop`);
  const there = await page.evaluate(() => [game.choice.track, document.querySelector('[data-key="home"] b').textContent].join());
  check('each half has its own garage, and the road comes back as it was', trucks === '0011' && there === 'depot,On-road', `${trucks}, ${there}`);
  await page.click(press('mode-drift'));
  await page.evaluate(s => document.querySelector(s).click(), press('track-depot'));
  await page.focus(press('start'));
  await page.keyboard.press('Enter');
  await driving(page);
  const run = await page.evaluate(() => [game.sim.car.id, game.sim.car.paint, game.sim.state.track, game.sim.state.gm].join());
  check('START drives what was picked', run === 'toyota_ae86_trueno,#1d8fe0,depot,drift', run);

  await page.keyboard.press('KeyT');
  const drawer = await page.evaluate(() => !document.querySelector('#live').hidden && game.paused);
  if (shots) await page.screenshot({ path: `${shots}/visit-tray.png` });
  await page.click(press('row-press'));
  await page.evaluate(() => { const i = document.querySelector('#live [data-key="p-psiF"]'); i.stepDown(3); i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.click('[data-do="settings"]');
  await page.click(press('tab-view'));
  await page.selectOption(press('set-camDr'), { index: 1 });
  await page.click(press('tab-drive'));
  await page.uncheck(press('set-zones'));
  const x = await page.evaluate(() => game.sim.state.x);
  await page.keyboard.press('Escape');
  await driving(page);
  const back = await page.evaluate(() => [game.sim.state.track, game.sim.state.cd > 0 || game.sim.state.sp >= 0, game.sim.save.opts.camDr].join());
  check('live tuning, then settings and back into the same run', drawer && back === 'depot,true,3' && Math.abs(x - await page.evaluate(() => game.sim.state.x)) < 200, back);
  await page.keyboard.press('KeyR', { delay: 700 }); // a setting of the track changed, so it is built again
  await page.waitForFunction(() => !game.paused && game.sim.state.zones.length === 0, null, WAIT);
  await page.keyboard.press('Escape');
  await page.click('[data-do="menu"]');
  await page.waitForTimeout(200);
  const s = await saved();
  check('everything is kept, and v4.8\u2019s save is not touched', s.car === 'toyota_ae86_trueno' && s.track === 'depot' && s.colorBy.toyota_ae86_trueno === '#1d8fe0' && s.opts.zones === false && s.seenVer && await page.evaluate(() => localStorage.getItem('ford_racing_drift_v2')) === live, `${s.car} on ${s.track}, ${s.credits} credits`);

  await page.goto('about:blank');
  await page.goto(`${origin()}?car=f150_raptor_r&track=spa&sky=rain#test`);
  await page.waitForFunction(() => window.game?.sim?.state?.track === 'spa', null, WAIT);
  await page.evaluate(() => { game.sim.save.raceWins = 1; });
  await page.keyboard.press('KeyC'); // writes the save
  await page.waitForTimeout(300);
  const t = await saved();
  check('an address changes the run, not the save', [t.car, t.track, t.wx.sky, t.opts.camDr].join() !== s.car && t.car === s.car && t.track === s.track && t.wx.sky === s.wx.sky, `${t.car} on ${t.track}`);
  await page.goto('about:blank');
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const quiet = await page.evaluate(() => !document.querySelector('dialog[open]'));
  await page.click(press('page-settings'));
  await page.click(press('tab-game'));
  await page.click(press('act-RESET ALL PROGRESS'));
  await page.click('dialog .danger');
  await page.click('dialog .danger');
  await page.waitForFunction(() => window.game?.menu?.open && game.sim.save.credits === undefined, null, WAIT);
  check('What\u2019s New shows once, and a reset leaves v4.8\u2019s save', quiet && await page.evaluate(() => localStorage.getItem('ford_racing_drift_v2')) === live && !problems.length, problems[0] || 'like a new player');
  await page.close();
}

/** From the first screen to driving with nothing but a gamepad. */
async function byPad({ newPage, origin, check }) {
  const { page, problems } = await newPage(1000, 560);
  await page.addInitScript(() => { // one look at the pad per frame: a tap is down for exactly one of them, however slow the computer is
    const at = i => ({ connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: k === i, value: +(k === i) })) });
    window.taps = [];
    navigator.getGamepads = () => [at(window.taps.shift())];
  });
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const tap = async i => { await page.evaluate(n => { taps.push(n, -1); }, i); await page.waitForFunction(() => !taps.length); await page.waitForTimeout(50); };
  const at = () => page.evaluate(() => document.activeElement.dataset.key);
  const trail = [await at()], [A, B, RB, UP, DOWN, RIGHT] = [0, 1, 5, 12, 13, 15];
  await tap(RB);
  await tap(RB);
  const tab = await page.getAttribute('nav [aria-current=page]', 'data-key');
  await page.evaluate(() => game.menu.show('drive'));
  await page.evaluate(() => document.querySelector('[data-key="mode-drift"]').focus());
  const types = ['mode-drift', 'mode-race', 'mode-ta', 'mode-cruise', 'mode-practice'];
  await tap(RIGHT);
  await tap(RIGHT);
  await tap(A);
  trail.push(await at(), await page.evaluate(() => game.choice.mode));
  await tap(DOWN);
  trail.push(types.includes(await at()) ? 'nowhere' : 'down');
  await tap(UP);
  for (let k = 0; k < 40 && await at() !== 'start'; k++) await tap(DOWN);
  trail.push(await at());
  await tap(A);
  const on = await driving(page).then(() => true, () => false);
  await tap(9);
  await tap(B);
  const again = await page.evaluate(() => !game.paused);
  check('a gamepad reaches everything', tab === 'page-settings' && trail.join() === 'start,mode-ta,ta,down,start' && on && again && !problems.length, problems[0] || `${tab}, ${trail.join(', ')}`);
  await page.close();
}

/** The start screen: a tap picks a half, another opens it, START on a gamepad drives; both films run, and each half comes back as it was. */
async function front({ newPage, origin, check }) {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true });
  await page.addInitScript(() => localStorage.setItem('ford_racing_drift_next', JSON.stringify({ seenVer: '7.2', car: 'ford_gt_2017', track: 'depot', home: 'motorland', gm: { mode: 'drift' }, sides: { off: { car: 'f150_raptor_r', track: 'offroad', mode: 'race' } } })));
  await page.goto(`${origin()}#test`);
  await inMenu(page, false);
  const now = () => page.evaluate(() => [game.menu.home ? 'home' : 'page', document.querySelector('.start').dataset.side, game.choice.car, game.choice.track].join()), seen = [await now()];
  const runs = await page.waitForFunction(() => { const v = [...document.querySelectorAll('.start video')]; return v.length === 2 && v.every(f => f.closest('.film.there')); }, null, WAIT).then(() => true, () => false);
  await page.tap(press('open-off'));
  seen.push(await now());
  await page.tap(press('open-off'));
  await page.waitForFunction(() => game.shown.id === 'f150_raptor_r' && !document.querySelector('#menu.busy'), null, WAIT);
  seen.push(await now());
  await page.keyboard.press('Escape');
  await page.tap(press('open-on'));
  seen.push(await now());
  await page.evaluate(() => game.menu.go());
  await driving(page);
  seen.push(await page.evaluate(() => [game.shown.id, game.sim.state.track, game.sim.state.gm].join()));
  const want = 'home,on,ford_gt_2017,depot|home,off,ford_gt_2017,depot|page,off,f150_raptor_r,offroad|home,on,f150_raptor_r,offroad|ford_gt_2017,depot,drift';
  check('the start screen: the first tap picks a half, the second opens it', runs && seen.join('|') === want && !problems.length, problems[0] || `${runs ? '' : 'no films, '}${seen.join('|')}`);
  await page.close();
}

/** Car and track from one page, another drive mode for one run from GARAGE, Tuning, how the car handles in Practice; off-road is for trucks. */
async function picking({ newPage, origin, check }) {
  const { page, problems } = await newPage(390, 844, { hasTouch: true, isMobile: true });
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const go = key => page.evaluate(s => document.querySelector(s).click(), press(key)), bar = () => page.textContent('#menu .what span'), trail = [await bar()];
  await driveMode(page, 'Grip');
  trail.push(await bar());
  await go('start');
  await driving(page);
  trail.push(await page.evaluate(() => game.sim.save.tuneTag.mustang));
  await page.evaluate(() => { game.pause(true); game.toMenu('drive'); });
  await go('mode-race');
  await go('mode-drift');
  trail.push(await bar());
  check('another drive mode for one run', trail.join('|') === 'MotorLand SP \u00b7 Drift|MotorLand SP \u00b7 Drift \u00b7 Grip|s:Grip|MotorLand SP \u00b7 Drift', trail.join('|'));
  const handles = () => page.evaluate(() => [game.choice.mode, game.sim.tuning.driveModes().find(m => m.on).name].join()), practice = [];
  await go('mode-practice');
  practice.push(await handles());
  for (const mode of ['Grip', 'Drift']) { await go('to-tuning'); await driveMode(page, mode); await page.evaluate(() => game.menu.show('drive')); practice.push(await handles()); }
  await go('mode-drift');
  check('in Practice the drive mode says how the car handles', practice.join('|') === 'drift,Drift|ta,Grip|drift,Drift', practice.join('|'));
  const settled = car => page.waitForFunction(c => game.choice.car === c && !document.querySelector('#menu.busy'), car, WAIT), where = () => page.evaluate(() => [game.choice.track, game.choice.mode, document.querySelector('[data-key="start"]').textContent].join());
  await half(page, 'off');
  await settled('ford_bronco_4dr_2022');
  const off = [await where()];
  await go('show-car');
  off.push(await page.locator('[data-key^="pick-"]').count());
  await go('mode-race');
  off.push(await where());
  await half(page, 'on');
  await settled('mustang');
  off.push(await where());
  await half(page, 'off');
  await settled('ford_bronco_4dr_2022');
  off.push(await where());
  check('off-road only shows trucks, and each side comes back as it was', off.join('|') === 'park,ta,START|2|offroad,race,START|motorland,drift,NEW RUN|offroad,race,START' && !problems.length, problems[0] || off.join('|'));
  await page.close();
}

/** The off-road park: a run begins where the DRIVE page says, and START ELSEWHERE in the pause panel begins it again at another place. */
async function starting({ newPage, origin, check }) {
  const { page, problems } = await newPage(844, 390, { hasTouch: true, isMobile: true });
  await page.goto(`${origin()}?car=ford_bronco_4dr_2022&track=park&mode=ta#test`);
  const at = () => page.evaluate(() => { const c = game.sim.state, p = game.sim.track.park.near(c.x / 10.17, c.y / 10.17); return `${p.trail?.id} ${Math.round(p.s)}`; }), seen = [];
  await page.waitForFunction(() => window.game?.sim?.track?.park, null, WAIT);
  seen.push(await at());
  await page.evaluate(() => { game.pause(true); document.querySelector('[data-do="elsewhere"]').click(); document.querySelector('[data-do="start-gate2"]').click(); });
  seen.push(await at(), await page.evaluate(() => `${game.paused} ${game.sim.state.cd > 1}`));
  await page.evaluate(() => { game.pause(true); game.toMenu('drive'); });
  const words = () => page.textContent(press('start')), select = v => page.evaluate(([k, to]) => { const s = document.querySelector(k); s.selectedIndex = [...s.options].findIndex(o => o.value === to); s.dispatchEvent(new Event('change')); }, [press('park-start'), v]);
  seen.push(await page.evaluate(k => document.querySelector(k).value, press('park-start')), await words());
  await select('dunes');
  seen.push(await words());
  await page.evaluate(k => document.querySelector(k).click(), press('start'));
  await driving(page);
  seen.push(await at());
  check('the off-road park starts where the player wants', seen.join('|') === "meadow 3|gate 316|false true|gate2|NEW RUN|START|dunes 14" && !problems.length, problems[0] || seen.join('|'));
  await page.close();
}

/** On a phone: the loading screen before the menu and before a run, then the tuning tray: the run waits, DRIVE is always in reach, and the first touch drives on. */
async function phone({ newPage, origin, check }) {
  for (const [name, [width, height]] of Object.entries(SIZES).filter(([n]) => n.startsWith('small'))) {
    const { page, problems } = await newPage(width, height, { hasTouch: true, isMobile: true });
    await page.addInitScript(() => { // every state of the loading screen
      window.seen = [];
      const look = () => { const b = document.querySelector('#boot'); if (b) { const now = b.classList.contains('gone') ? '-' : b.querySelector('[data-boot=title]').textContent; if (seen.at(-1) !== now) seen.push(now); } requestAnimationFrame(look); };
      look();
    });
    await page.goto(`${origin()}#test`);
    await inMenu(page);
    await page.waitForFunction(() => window.seen.at(-1) === '-', null, WAIT);
    await page.click(press('start'));
    await driving(page);
    await page.waitForFunction(() => window.seen.at(-1) === '-', null, WAIT);
    check(`loading screens: ${name}`, await page.evaluate(() => seen.join()) === 'It\u2019s a Car Game,-,MotorLand SP,-', await page.evaluate(() => seen.join()));
    await page.evaluate(() => game.pause(true));
    await page.click('[data-do="tune"]');
    await page.waitForTimeout(400);
    const bad = [], t = await page.evaluate(() => game.sim.state.t);
    for (const g of ['tunes', 'list-simple', 'list-all', 'row-press', 'row-ack', 'live-view', 'live-view']) { await page.click(press(g)); await calm(page); bad.push(...(await page.evaluate(faults, '#live')).map(f => `${g}: ${f}`)); }
    const fitted = () => page.evaluate(() => 'coilovers' in game.sim.garage.with());
    await page.click(press('fit-coilovers'));
    const on = await fitted();
    await calm(page);
    await page.click('#live [data-key="undo"]');
    if (!on || await fitted()) bad.push('a part does not go on, or UNDO does not take it off');
    const waits = await page.evaluate(() => game.paused) && t === await page.evaluate(() => game.sim.state.t);
    await page.click(press('live-close'));
    const still = await page.evaluate(() => game.paused && document.querySelector('#live').hidden), finger = await page.context().newCDPSession(page), at = await page.locator('#touch .pedals .tbar').boundingBox();
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x + at.width / 2, y: at.y + 20 }] });
    const gas = await page.waitForFunction(() => !game.paused && game.touch.read().throttle > 0.5, null, { timeout: 5000 }).then(() => true, () => false);
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.evaluate(() => game.pause(true));
    await page.click('[data-do="tune"]');
    await page.click(press('live-close'));
    const note = () => page.evaluate(() => document.querySelector('[data-hud=note]').textContent), asks = await note();
    await page.keyboard.press('Escape');
    const gone = await page.waitForFunction(() => !game.paused && !document.querySelector('[data-hud=note]').textContent, null, { timeout: 5000 }).then(() => true, () => false);
    check(`the note after tuning goes away when a key drives on: ${name}`, /^Touch the controls/.test(asks) && gone, `${asks} ${gone}`);
    check(`the tuning tray: ${name}`, !bad.length && waits && still && gas && !problems.length, bad[0] || problems[0] || `run waits ${waits}, still waits after DRIVE ${still}, drives on with the thumb ${gas}`);
    await page.close();
  }
}

/** The driver aids: under one heading, in the menu and during a run, and none on an old car. */
async function aids({ newPage, origin, check, shots }) {
  for (const [name, [width, height]] of Object.entries(SIZES).filter(([n]) => n.startsWith('small'))) {
    const { page, problems } = await newPage(width, height, { hasTouch: true, isMobile: true });
    const shot = async what => { if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: `${shots}/aids-${what}-${name}.png` }); } };
    const slide = (k, v) => page.evaluate(([key, value]) => { const i = document.querySelector(key); i.value = value; i.oninput(); i.onchange(); }, [press(`aid-${k}`), v]);
    await page.goto(`${origin()}?car=mustang&track=depot&mode=ta#test`);
    await page.waitForFunction(() => window.game?.sim.mode === 'play', null, WAIT);
    const tray = async () => { await page.evaluate(() => game.pause(true)); await page.click('[data-do="tune"]'); await page.waitForTimeout(400); };
    await tray();
    await page.click(press('row-tcs'));
    await calm(page);
    await shot('run');
    await page.uncheck(press('aid-abs')); await slide('tcs', 4); await page.click(press('row-esc')); await calm(page); await slide('esc', 2); await page.click(press('row-tcs')); await calm(page);
    const set = await page.evaluate(() => [Object.values(game.sim.aids).slice(0, 3).join(), document.querySelector('#live .page').innerText.includes('25% wheelspin')].join());
    await shot('changed');
    await page.click(press('aid-back-tcs'));
    const back = await page.evaluate(() => game.sim.aids.tcs), bad = await page.evaluate(faults, '#live');
    await page.goto(`${origin()}?car=toyota_ae86_trueno&track=depot&mode=ta#test`);
    await page.waitForFunction(() => window.game?.sim.mode === 'play', null, WAIT);
    const lamps = await page.evaluate(() => document.querySelector('[data-hud=aids]').hidden);
    await tray();
    await shot('old');
    const none = await page.locator(`${press('row-tcs')}, ${press('aid-abs')}`).count() === 0;
    check(`driver aids in one place, none on the AE86: ${name}`, set === '0,4,2,true' && back === 10 && none && lamps && !bad.length && !problems.length, bad[0] || problems[0] || `${set} ${back} ${none} ${lamps}`);
    await page.close();
  }
}

/** By thumb: a swipe up that starts on a slider moves the list and no setting, a tap does nothing, and a pull sideways sets it. Only pictures move sideways. In GARAGE and the tray of a run. */
async function thumb({ newPage, origin, check, shots }) {
  await Promise.all(['small phone upright', 'phone sideways'].map(async name => {
    const { page, problems } = await newPage(...SIZES[name], { hasTouch: true, isMobile: true }), bad = [], wire = await page.context().newCDPSession(page);
    const swipe = async ([x, y], [dx, dy]) => {
      const send = (type, k) => wire.send('Input.dispatchTouchEvent', { type, touchPoints: k == null ? [] : [{ x: x + dx * k, y: y + dy * k }] });
      await send('touchStart', 0);
      for (let k = 1; k <= 8; k++) { await send('touchMove', k / 8); await page.waitForTimeout(16); }
      await send('touchEnd');
      await page.waitForTimeout(250);
    };
    const now = (box, key) => page.evaluate(([b, k]) => { const list = document.querySelector(b), i = list.querySelector(k); if (!i) throw new Error(`${k} is gone`); const r = i.getBoundingClientRect(); return { at: [r.left + r.width / 2, r.top + r.height / 2], down: list.scrollTop, all: [...list.querySelectorAll('input[type=range]')].map(e => e.value).join(), value: i.value, wide: list.scrollWidth > list.clientWidth + 1 }; }, [box, press(key)]);
    const thumbOn = async (what, box, key) => {
      await page.evaluate(([b, k]) => document.querySelector(b).querySelector(k).scrollIntoView({ block: 'center' }), [box, press(key)]);
      await page.waitForTimeout(150);
      if (shots) await page.screenshot({ path: `${shots}/thumb-${what}-${name}.png` });
      const a = await now(box, key), way = a.down > 40 ? 1 : -1; // towards where there is more of the list
      await swipe(a.at, [4, 45 * way]);
      const b = await now(box, key);
      await swipe(b.at, [0, 0]);
      const c = await now(box, key);
      await swipe(c.at, [40, 5]);
      const d = await now(box, key);
      if (a.wide) bad.push(`${what}: the list moves sideways`);
      if (a.all !== b.all) bad.push(`${what}: a swipe set something`);
      if (a.down === b.down) bad.push(`${what}: a swipe did not move the list`);
      if (b.all !== c.all) bad.push(`${what}: a tap set something`);
      if (+d.value <= +c.value) bad.push(`${what}: a pull did not set it, ${c.value} to ${d.value}`);
    };
    await page.goto(`${origin()}#test`);
    await inMenu(page, true);
    if (!shots) await page.evaluate(still);
    await page.evaluate(() => game.sim.garage.setFree(true));
    await inGarage(page, 'tuning');
    for (const [part, key] of [['list-simple', 'simple-firm'], ['list-all', 'tunes'], ['row-springs', 'p-sprF'], ['row-camber', 'p-camF']]) { await page.evaluate(k => document.querySelector(k).click(), press(part)); await calm(page); if (part !== 'list-all') await thumbOn(part, '#menu .lane', key); }
    await inGarage(page, 'wheels');
    await thumbOn('wheels', '#menu .lane', 'tyreRatio');
    bad.push(...await page.evaluate(faults));
    await page.click(press('start'));
    await driving(page);
    await page.evaluate(() => game.pause(true));
    await page.click('[data-do="tune"]');
    await page.waitForTimeout(400);
    await page.click(press('row-springs'));
    await calm(page);
    await thumbOn('tray', '#live .page', 'p-sprF');
    check(`settings by thumb: ${name}`, !bad.length && !problems.length, bad.join('; ') || problems[0] || 'swipes, taps and pulls in GARAGE and the tray');
    await page.close();
  }));
}

/** Rows that go on sideways follow the mouse on a computer: pulled on a card they move and pick nothing, a click picks, a field keeps its mouse. On a large screen the menu is drawn larger. */
async function grab({ newPage, origin, check, shots }) {
  for (const size of [SIZES.desktop, [1920, 1080]]) {
    const { page, problems } = await newPage(...size), bad = [], name = size.join(' x ');
    await page.goto(`${origin()}#test`);
    await inMenu(page);
    await half(page, 'on');
    const now = box => page.evaluate(b => { const e = document.querySelector(b), r = e.getBoundingClientRect(); return { left: Math.round(e.scrollLeft), most: e.scrollWidth - e.clientWidth, at: [r.left + r.width * 0.7, r.top + Math.min(r.height / 2, 60)], grown: r.width / e.offsetWidth, on: document.querySelector('.tracks [aria-pressed="true"]')?.dataset.key }; }, box);
    const pull = async (at, by, rest = 150) => { await page.mouse.move(...at); await page.mouse.down(); for (let k = 1; k <= 6; k++) await page.mouse.move(at[0] + by * k / 6, at[1]); await page.waitForTimeout(rest); await page.mouse.up(); await page.waitForTimeout(100); };
    for (const [what, box, key] of [['tracks', '.tracks:not(.cars-row)'], ['cars', '.cars-row', 'show-car']]) {
      if (key) await page.click(press(key));
      await page.evaluate(b => { const e = document.querySelector(b); e.scrollIntoView({ block: 'center' }); e.scrollLeft = 0; }, box);
      const a = await now(box);
      if (a.most < 250) { bad.push(`${what}: fits, ${a.most}`); continue; }
      await pull(a.at, -200);
      const b = await now(box);
      if (Math.abs(b.left - 200 / a.grown) > 2) bad.push(`${what}: pulled 200, moved ${b.left} of ${Math.round(200 / a.grown)}`);
      if (b.on !== a.on) bad.push(`${what}: the pull picked ${b.on}`);
      await pull(a.at, -120, 0);
      await page.waitForTimeout(900);
      const c = await now(box);
      if (c.left < b.left + 120 / a.grown - 2) bad.push(`${what}: thrown, ${c.left}`);
      if (shots) await page.screenshot({ path: `${shots}/grab-${what}-${size[0]}.png` });
      await page.mouse.click(...a.at);
      if (!await page.waitForFunction(old => { const e = document.querySelector('.tracks [aria-pressed="true"]')?.dataset.key; return e && e !== old && !document.querySelector('#menu.busy'); }, c.on, WAIT).catch(() => false)) bad.push(`${what}: a click picks nothing`);
    }
    check(`rows follow the mouse, ${name}`, !bad.length && !problems.length, [...bad, ...problems].slice(0, 4).join(' | ') || 'tracks and cars, pulled, thrown, clicked');
    await page.close();
  }
}

/** The F1 car does not drift (Adam, Jan 1): an old save with it in tandem, Drift picked with it, and it picked in Drift. */
async function formula({ newPage, origin, check, shots }) {
  const { page, problems } = await newPage(393, 852, { hasTouch: true, isMobile: true }), F1 = 'redbull_rb22_2026', trail = [];
  await page.addInitScript(v => { if (!localStorage.getItem('ford_racing_drift_next')) localStorage.setItem('ford_racing_drift_next', v); }, JSON.stringify({ seenVer: '7.2', home: 'motorland', car: F1, track: 'depot', gm: { mode: 'drift', tandem: true }, recentC: [F1, 'ford_gt_2017'] }));
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const go = key => page.evaluate(k => document.querySelector(`#menu [data-key="${k}"]`).click(), key), settled = () => page.waitForFunction(() => !document.querySelector('#menu.busy'), null, WAIT);
  const now = async () => { await settled(); trail.push(await page.evaluate(() => [game.choice.car, game.choice.track, game.choice.mode].join())); };
  await page.evaluate(() => game.menu.show('drive'));
  await now();
  await go('mode-drift');
  await now();
  await go('show-car');
  trail.push(await page.evaluate(() => [...document.querySelectorAll('#menu [data-key^="pick-"]')].filter(e => e.dataset.key.includes('redbull')).length));
  if (shots) await page.screenshot({ path: `${shots}/formula-drift.png` });
  await page.evaluate(() => game.menu.show('garage'));
  await page.waitForSelector('#menu [data-key^="car-"]');
  if (shots) await page.screenshot({ path: `${shots}/formula-garage.png` });
  await go(`car-${F1}`);
  await now();
  await page.evaluate(() => game.menu.setup('mode'));
  await page.waitForSelector('#menu [data-key="free"]', { state: 'attached', timeout: 20000 });
  trail.push(await page.locator('#menu [data-key="angle"]').count());
  await page.evaluate(() => { game.menu.show('drive'); });
  await go('mode-practice');
  await now();
  const want = [`${F1},depot,ta`, 'ford_gt_2017,depot,drift', 0, `${F1},depot,ta`, 0, `${F1},depot,ta`].join('|');
  check('the F1 car is in every game type but Drift', trail.join('|') === want && !problems.length, problems[0] || trail.join('|'));
  await page.close();
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. --only=starting runs one of them. */
export async function menuChecks(tools) {
  if (tools.shots) fs.mkdirSync(tools.shots, { recursive: true });
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7), part = async f => { if (!only || f.name === only) await f(tools).catch(e => tools.check(f.name, false, `${e.message.split('\n')[0]} ${[...new Set(e.message.split('\n').slice(2).map(l => l.trim()))].slice(0, 9).join(' ').slice(0, 700)}`)); };
  await Promise.all([part(visit), part(byPad), part(phone), part(picking), part(aids), part(front)]);
  await part(thumb);
  await part(grab);
  await part(starting); // the park is heavy: beside the others it runs out of time
  await part(sizes);
  await part(formula);
}
