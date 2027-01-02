// The checks of the main page for tools/drive-next.mjs: progress from v4.8, the way back to it, the old preview address, and a browser that cannot run the game.
import NEWS from '../app/data/whats-new.json' with { type: 'json' };
import { VERSION } from '../app/src/core/version.js';
import { inMenu, press } from './drive-menu.mjs';

const OLD = JSON.stringify({ credits: 7000, best: { 'mustang|skid': 8000 }, custom: {}, opts: { zoom: 0.8 }, seenVer: '4.8', driver: '' });
const PREVIEW = JSON.stringify({ credits: 900, best: { 'mustang|skid': 5000, 'mustang|burnyard': 10 }, custom: {}, opts: { a2hs: 1, zoom: 1.25 }, seenVer: '5.0 preview' }); // best drift scores stay on these two tracks (core/new-grip.js)
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('ford_racing_drift_next')));

/** tools: { newPage, origin, check } from drive-next.mjs. */
export async function launchChecks({ newPage, origin, check }) {
  const context = (await newPage(1000, 620)), { page } = context, problems = () => context.problems.filter(t => !/ERR_FAILED|googleapis/.test(t));
  await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await page.addInitScript(([o, p]) => { if (!localStorage.getItem('ford_racing_drift_v2')) { localStorage.setItem('ford_racing_drift_v2', o); localStorage.setItem('ford_racing_drift_next', p); } }, [OLD, PREVIEW]);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  const news = await page.textContent('dialog[open]');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('ford_racing_drift_next')).from48, null, { timeout: 20000 });
  const s = await saved(page), head = await page.evaluate(async () => [document.title, !document.querySelector('[name=robots]'), (await fetch(document.querySelector('[rel=manifest]').href)).ok, (await fetch(document.querySelector('[rel=apple-touch-icon]').href)).ok].join());
  check('main page: the new game, with What\u2019s New, icon and manifest', news.includes(NEWS[VERSION][0][0]) && head === 'It\u2019s a Car Game,true,true,true', head);
  check('newer progress from v4.8 is in the save, own settings stay', s.credits === 7000 && s.best['mustang|skid'] === 8000 && s.best['mustang|burnyard'] === 10 && s.opts.zoom === 1.25, JSON.stringify([s.credits, s.best, s.opts.zoom]));

  await page.click(press('page-help'));
  await page.waitForSelector('.guide details');
  await page.evaluate(() => document.querySelectorAll('.guide details').forEach(d => { d.open = true; }));
  await page.click('.guide [data-old]');
  await page.waitForFunction(() => typeof startSession === 'function' && /v4\.8/.test(document.title), null, { timeout: 60000 });
  const old = await page.evaluate(() => { const c = save.credits; startSession(); return [c, mode, location.pathname].join(); }); // eslint-disable-line no-undef
  check('v4.8 opens from HELP, with its own progress, and drives', old === '7000,play,/Ford_Racing_Drift_App_v4.8.html', old);
  await page.goto(`${origin()}next/#test`);
  await inMenu(page);
  const at = await page.evaluate(() => [game.sim.save.credits, document.querySelector('dialog[open]') === null].join());
  check('the address of the preview still works, with the same progress', at === '7000,true' && !problems().length, problems()[0] || at);
  await page.close();

  const none = await newPage(400, 700);
  await none.page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await none.page.goto(origin());
  await none.page.click('.panel a', { timeout: 30000 });
  await none.page.waitForURL(/v4\.8\.html/);
  check('a browser that cannot run it is offered v4.8', true, none.page.url());
  await none.page.close();
}
