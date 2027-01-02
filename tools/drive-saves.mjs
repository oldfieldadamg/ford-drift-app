// The checks of saves in trouble for tools/drive-next.mjs: two tabs, a full or blocked browser, a save that was cut off or has damaged values, and results without a connection.
import { createServer } from '../app/test/online-server.js';
import { SEASON, VERSION } from '../app/src/core/version.js';
import { driving, inMenu, press } from './drive-menu.mjs';

const KEY = 'ford_racing_drift_next', WAIT = { timeout: 60000 }, START = { seenVer: VERSION, from48: 1, grip53: 1, dirt62: 1, road72: 1, credits: 1000, track: 'depot', home: 'motorland', opts: { a2hs: 1, time: 90 } };
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
/** Values that once stopped the game or a page, all in one save. */
const DAMAGED = { ...START, color: null, v40d: 5, tune: { grip: 'x', stability: {} }, up: { engine: {}, tires: 2 }, best: { 'mustang|depot': 'x' }, bestT: { 'mustang|haruna': 'x' }, laps: { 'mustang|depot': { t: 'x' } }, presets: { mustang: [null, {}, { n: 5 }] }, gm: { mode: 'race', diff: 'x', taLaps: -1, bots: 'x' }, lb: { 'race|depot|3': [null, { t: 'x' }] }, custom: { c1: null, c2: 'x' }, recentT: 'x', wx: 5, opts: { ...START.opts, time: {}, zoom: 1e300, res: 'x', vol: null, camGr: 'x', tsize: {} } };

async function finish(page, score) {
  await driving(page);
  await page.evaluate(v => { const c = game.sim.state; c.cd = 0; c.score = v; c.t = 0.001; }, score);
  await page.waitForSelector('[data-do="retry"]', WAIT);
}
/** first: runs in the page before the game does, with `value`. */
async function open({ newPage, origin }, first, value) {
  const { page, problems } = await newPage(1000, 620);
  await page.addInitScript(first, value);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  return { page, problems };
}
const put = ([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); };

async function twoTabs(tools) {
  const { page, problems } = await open(tools, put, [KEY, JSON.stringify(START)]), [other] = await Promise.all([page.waitForEvent('popup'), page.evaluate(u => { window.open(u); }, `${tools.origin()}#test`)]);
  await inMenu(other);
  await page.bringToFront();
  await page.click(press('start'));
  await finish(page, 5000);
  await other.bringToFront();
  await other.click(press('page-garage'));
  await other.click(press('part-parts'));
  await other.waitForSelector(press('item-battery'), WAIT);
  await other.evaluate(() => { game.sim.garage.fit('battery'); });
  await other.click(press('page-drive'));
  await other.click(press('mode-ta'));
  await other.waitForFunction(k => JSON.parse(localStorage.getItem(k)).parts?.mustang?.battery === 1, KEY, WAIT);
  const s = await saved(page);
  tools.check('two tabs: a result in one and a part in the other are both kept', s.best['mustang|depot'] === 5000 && s.parts.mustang.battery === 1 && !problems.length, problems[0] || JSON.stringify([s.best, s.parts]));
  await other.close();
  await page.close();
}

async function noRoom(tools) {
  const { page, problems } = await open(tools, () => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  const said = await page.waitForSelector('dialog[open]:has-text("not being saved")', WAIT).then(() => true);
  await page.click('dialog[open] button');
  await page.click(press('start'));
  await finish(page, 5000);
  tools.check('a browser without room: it is said once, and the game plays', said && !await page.$('dialog[open]') && !problems.length, problems[0] || 'said');
  await page.close();
  const blocked = await open(tools, () => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); indexedDB.open = () => ({}); });
  tools.check('blocked storage, and a car storage that never answers: the game starts', !blocked.problems.length, blocked.problems[0] || 'started');
  await blocked.page.close();
}

async function damaged(tools) {
  const { page, problems } = await open(tools, ([k, bad, good]) => { localStorage.setItem(k, bad); localStorage.setItem('frd_next_backup', good); }, [KEY, '{"credits":99', JSON.stringify(START)]);
  tools.check('a save that was cut off: the backup takes its place', await page.evaluate(() => game.sim.save.credits) === 1000 && !problems.length, problems[0] || '1,000 credits');
  await page.close();
  const d = await open(tools, put, [KEY, JSON.stringify(DAMAGED)]), seen = [];
  for (const name of ['drive', 'garage', 'shop', 'tuning', 'workshop', 'settings', 'help', 'bests', 'boards', 'community']) {
    await d.page.evaluate(n => game.menu.show(n), name);
    const text = await d.page.evaluate(() => document.querySelector('#menu').innerText);
    if (text.length < 100 || /NaN|undefined|\[object/.test(text)) seen.push(`${name}: ${text.match(/.{0,30}(NaN|undefined|\[object).{0,20}/)?.[0]}`);
  }
  await d.page.evaluate(() => game.menu.show('drive'));
  await d.page.click(press('start'));
  await driving(d.page);
  const s = await d.page.evaluate(() => [game.sim.state.gm, game.sim.save.up === undefined, Number.isFinite(game.sim.state.x)].join());
  tools.check('a save with damaged values: every page opens, v4.8\u2019s upgrades are gone and it drives', s === 'race,true,true' && !seen.length && !d.problems.length, [...seen, ...d.problems, s].slice(0, 3).join(' | '));
  await d.page.close();
}

/** The connection goes away during a run, the page is closed, and the next visit sends the result. */
async function offline(tools) {
  const server = createServer({ season: SEASON }), at = `seasons/${SEASON}/boards/drift~depot~90/scores/player1`;
  let on = true;
  const { page, problems } = await tools.newPage(1000, 620);
  await page.route('http://online.test/**', async r => { if (!on) return r.abort(); const q = r.request(), [status, body] = server.answer(q.url(), { method: q.method(), headers: q.headers(), body: q.postData() }); return r.fulfill({ status, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(body) }); });
  await page.addInitScript(([a, k, s]) => { localStorage.setItem('frd_next_server', a); if (!localStorage.getItem(k)) localStorage.setItem(k, s); }, [JSON.stringify(server.address), KEY, JSON.stringify({ ...START, driver: 'Ann Lee' })]);
  await page.goto(`${tools.origin()}#test`);
  await inMenu(page);
  on = false;
  await page.click(press('start'));
  await finish(page, 5000);
  const said = await page.waitForFunction(() => /no connection.*kept/.test(document.querySelector('.panel .said')?.textContent), null, WAIT).then(() => page.textContent('.panel .said'));
  on = true;
  await page.reload();
  await inMenu(page);
  for (let i = 0; i < 200 && !server.get(at); i++) await page.waitForTimeout(100);
  const left = await page.waitForFunction(() => !localStorage.getItem('frd_next_unsent'), null, WAIT).then(() => false, () => true); // the page needs a moment after the server's answer
  tools.check('a result without a connection is kept and sent on the next visit', server.get(at)?.v === 5000 && !left && problems.every(t => /ERR_FAILED|404/.test(t)), problems.find(t => !/ERR_FAILED|404/.test(t)) || said);
  await page.close();
}

/** tools: { newPage, origin, check } from drive-next.mjs. */
export async function savesChecks(tools) {
  const run = f => f(tools).catch(e => tools.check(`saves, ${f.name}`, false, `${e.message.split('\n').slice(0, 3).join(' ')} ${/drive-\w+\.mjs:\d+/.exec(e.stack)?.[0] || ''}`));
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
  for (const pair of [[twoTabs, noRoom], [damaged, offline]]) await Promise.all(pair.filter(f => !only || f.name === only).map(run)); // four at once are too slow without a graphics card
}
