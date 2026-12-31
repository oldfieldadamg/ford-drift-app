// The online checks for tools/drive-next.mjs: results, names, boards and shared tracks against a made-up server (app/test/online-server.js). --only=firstResults, trouble, community, here or fits for one part.
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from '../app/test/online-server.js';
import { SEASON, VERSION } from '../app/src/core/version.js';
import { SIZES, driving, faults, inMenu, press } from './drive-menu.mjs';

const WAIT = { timeout: 60000 }, SEEN = { seenVer: VERSION, home: 'motorland', opts: { a2hs: 1 } };
const { tracks } = JSON.parse(fs.readFileSync(new URL('../app/test/live/tracks.json', import.meta.url), 'utf8')), spec = id => tracks[id].spec;
const phone = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' };
const EVIL = '<img src=x onerror=alert(1)>', CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
const quiet = list => list.filter(t => !/ERR_FAILED|status of [45]|^[45]\d\d http:\/\/online\.test/.test(t)); // answers that are errors on purpose, and "there is no such entry"
const outline = JSON.stringify({ w: 200, o: 0, p: [0, 0, 900, 0, 900, 500, 0, 500], b: [] });
const picture = (page, shots, name) => shots && page.screenshot({ path: path.join(shots, `online-${name}.png`) });

/** A server with other players on it. */
export function filled() {
  const s = createServer({ season: SEASON });
  s.put('names/rival', { uid: 'rival', name: 'Rival' });
  for (let i = 0; i < 12; i++) s.put(`seasons/${SEASON}/boards/drift~depot~90/scores/p${i}`, { name: i ? `Driver number ${i}` : EVIL, car: i % 2 ? 'Porsche 911 GT3 RS' : EVIL, v: 1000 * (i + 1), x: 'best chain 1,234', at: 1.7e12 });
  const share = (id, name, author, from, more) => { s.put(`tracks/${id}`, { uid: id.split('_')[0], author, name, type: 'circuit', theme: 'fair', surf: 'asphalt', tags: 'race drift', stars: 2, len: 1234, pv: outline, ver: '4.8', at: 1.7e12, ...more }); s.put(`trackData/${id}`, { uid: id.split('_')[0], data: JSON.stringify(spec(from)) }); };
  share('rival_c1', 'Ring of the Rival', 'Rival', 'owncircuit');
  share('rival_c2', 'Hill run', 'Rival', 'ownstage', { type: 'stage' });
  share('evil_c1', EVIL, EVIL.slice(0, 16), 'owncircuit', { tags: EVIL, pv: EVIL, stars: 99, len: -5, at: 1.6e12 });
  s.put('trackData/evil_c1', { uid: 'evil', data: '{"raw":[[1,2]],"opts":{}}' });
  return s;
}
export async function open({ newPage, origin }, server, save, size = [1000, 620], more = {}) {
  const { page, problems } = await newPage(...size, more);
  await page.route('http://online.test/**', async r => { const q = r.request(); if (server.wait) await new Promise(done => setTimeout(done, server.wait)); const [status, body] = server.answer(q.url(), { method: q.method(), headers: q.headers(), body: q.postData() }); await r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) }).catch(() => {}); });
  await page.addInitScript(([a, s]) => { if (location.protocol !== 'http:') return; localStorage.setItem('frd_next_server', JSON.stringify(a)); if (!localStorage.getItem('ford_racing_drift_next')) localStorage.setItem('ford_racing_drift_next', JSON.stringify(s)); }, [server.address, { ...SEEN, ...save }]);
  await page.goto(`${origin()}#test`);
  await inMenu(page);
  return { page, problems };
}
/** Ends the drift run that is going, with these points, as if its clock had run out. */
async function finish(page, score) {
  await driving(page);
  await page.evaluate(v => { const c = game.sim.state; c.cd = 0; c.score = v; c.t = 0.001; }, score);
  await page.waitForSelector('[data-do="retry"]', WAIT);
}
export const said = (page, words) => page.waitForFunction(w => new RegExp(w).test(document.querySelector('.panel .said')?.textContent), words, { timeout: 15000 }).then(() => page.textContent('.panel .said'), async () => `NOT SAID ${words}: ${await page.textContent('[data-panel="more"]')}`);

/** A new player's first runs. */
async function firstResults(tools) {
  const { check, shots } = tools, server = filled(), { page, problems } = await open(tools, server, { opts: { a2hs: 1, time: 90 }, track: 'depot' });
  await page.click(press('start'));
  await driving(page);
  const before = [server.log.length, await page.evaluate(() => !!document.querySelector('dialog[open]'))].join();
  await finish(page, 6500);
  const asks = await said(page, 'Pick a driver name');
  check('nobody is asked for a name or anything else before the first result', before === '0,false' && /Pick a driver name/.test(asks) && !server.log.some(l => /commit|signUp/.test(l.url)), before);
  await page.click(press('pick-name'));
  await page.fill('dialog input', 'x');
  await page.keyboard.press('Enter');
  const rule = await page.textContent('dialog .warn');
  await page.fill('dialog input', 'rival');
  await page.keyboard.press('Enter');
  const taken = await page.waitForFunction(() => /taken/.test(document.querySelector('dialog .warn').textContent), null, WAIT).then(() => true);
  await page.fill('dialog input', 'New  Driver');
  await page.keyboard.press('Enter');
  const posted = await said(page, 'Posted online'), row = await page.textContent('.board .me'), mine = server.get(`seasons/${SEASON}/boards/drift~depot~90/scores/player1`);
  await picture(page, shots, 'results');
  check('a name is picked, and the run is posted with its place', /3 to 16/.test(rule) && taken && /number 7/.test(posted) && /New Driver/.test(row) && mine?.v === 6500 && mine.car === 'Ford Mustang Dark Horse SC', posted);
  check('what others wrote is only ever text', await page.evaluate(t => !document.querySelector('.panel img') && [...document.querySelectorAll('.board td')].some(e => e.textContent === t), EVIL), 'names and cars');
  await page.click('[data-do="retry"]');
  await finish(page, 500);
  const worse = await said(page, 'Your online best is 6,500');
  await page.click('[data-do="retry"]');
  await finish(page, 99999);
  const best = await said(page, 'New online best');
  check('only a better run takes its place', /not posted/.test(worse) && /number 1\./.test(best) && server.get(`seasons/${SEASON}/boards/drift~depot~90/scores/player1`).v === 99999, best);

  await page.click('[data-do="boards"]');
  await page.waitForSelector('.page.boards .board .me', WAIT);
  const names = await page.evaluate(() => [document.querySelector('[data-key="o-track"]').value, document.querySelector('[data-key="o-board"]').value, document.querySelectorAll('#menu .board tr').length].join());
  await page.focus(press('o-board'));
  for (const key of ['Enter', 'ArrowDown', 'Enter']) await page.keyboard.press(key); // the next board, from the list
  const other = await page.waitForFunction(() => /No results here yet/.test(document.querySelector('#menu div.boards').textContent), null, WAIT).then(() => page.evaluate(() => [document.activeElement.dataset.key, document.activeElement.value].join()));
  await page.selectOption(press('o-track'), 'drag');
  await page.waitForFunction(() => /No results here yet/.test(document.querySelector('#menu div.boards').textContent), null, WAIT);
  await page.keyboard.press('Escape');
  const back = await page.evaluate(() => document.querySelector('[aria-current=page]').dataset.key);
  check('the boards page: this run\u2019s board, other boards, other tracks, by keys', names === 'depot,drift~depot~90,14' && other === 'o-board,drift~depot~180' && back === 'page-drive', `${names}, ${other}, ${back}`);

  await page.click(press('page-settings'));
  await page.click(press('tab-game'));
  await page.uncheck(press('set-fblPost'));
  const count = () => server.log.filter(l => /commit/.test(l.url)).length, sent = count();
  await page.click(press('start'));
  await finish(page, 200000);
  const off = await said(page, 'Posting is off');
  check('posting can be turned off', count() === sent && !/NOT SAID/.test(off), off);
  await page.waitForTimeout(300);
  const kept = await page.evaluate(() => { const { driver, nameOk } = JSON.parse(localStorage.getItem('ford_racing_drift_next')); return [driver, !!nameOk, localStorage.getItem('fblTok')].join(); });
  check('the name is kept, and v4.8\u2019s player is not touched', kept === 'New Driver,true,' && !quiet(problems).length, quiet(problems)[0] || kept);
  await page.close();
}

/** A server that does not answer never stands in the way; runs from an address do not count. */
async function trouble(tools) {
  const { check, origin } = tools, server = filled(), { page, problems } = await open(tools, server, { driver: 'Ann Lee', opts: { a2hs: 1, time: 90 }, track: 'depot' });
  server.fail(503);
  await page.click(press('start'));
  await finish(page, 3000);
  const failed = await said(page, 'Not posted');
  server.fail(null);
  await page.click(press('post-again'));
  const again = await said(page, 'Posted online');
  check('a failed post says so and can be tried again', /503/.test(failed) && /number/.test(again), `${failed} | ${again}`);
  server.wait = 3000;
  await page.click('[data-do="retry"]');
  await finish(page, 4000);
  await page.click('[data-do="retry"]');
  const on = await driving(page).then(() => true, () => false);
  await page.waitForFunction(() => game.sim.state.cd < 2.5, null, WAIT);
  server.wait = 0;
  for (let i = 0; i < 100 && server.get(`seasons/${SEASON}/boards/drift~depot~90/scores/player1`)?.v !== 4000; i++) await page.waitForTimeout(100);
  check('a slow server does not hold up the next run', on && server.get(`seasons/${SEASON}/boards/drift~depot~90/scores/player1`)?.v === 4000 && await page.evaluate(() => !game.paused), 'driving, and still posted');
  await page.waitForFunction(() => !localStorage.getItem('frd_next_unsent'), null, WAIT); // else the next page asks about that result again
  await page.goto('about:blank');
  await page.waitForTimeout(3300); // what the last page asked while the server was slow is only noted now
  const sent = server.log.length;
  await page.goto(`${origin()}?track=depot&mode=drift#test`);
  await page.waitForFunction(() => window.game?.sim?.state, null, WAIT);
  await finish(page, 9e6);
  await page.waitForTimeout(300);
  check('a run from an address goes on no board', server.log.length === sent && !await page.textContent('[data-panel="more"]') && !quiet(problems).length, quiet(problems)[0] || server.log.slice(sent).map(r => `${r.method} ${r.url.split('documents').pop()} ${String(r.body ?? '').slice(0, 300)}`).join('; ') || await page.textContent('[data-panel="more"]') || 'nothing sent');
  await page.close();
}

async function community(tools) {
  const { check, shots } = tools, server = filled(), { page, problems } = await open(tools, server, { custom: { c9: { ...spec('owncircuit'), name: 'My ring' } } });
  const note = words => page.waitForFunction(w => new RegExp(w).test(document.querySelector('.community .said, #builder:not([hidden]) .hint')?.textContent), words, { timeout: 20000 }).then(() => true, async () => `${await page.textContent('#builder:not([hidden]) .hint, .community .said').catch(() => 'nothing')}`);
  await page.click(press('community'));
  await page.waitForSelector('.shared', WAIT);
  await picture(page, shots, 'community');
  const list = () => page.evaluate(() => [...document.querySelectorAll('.shared > b')].map(e => e.textContent).join('|')), all = await list();
  await page.fill(press('c-q'), 'HILL');
  const found = await list();
  await page.fill(press('c-q'), '');
  await page.selectOption(press('c-filter'), 'stage');
  const stages = await list();
  await page.selectOption(press('c-filter'), 'all');
  check('shared tracks: the list, search and filters', all.split('|').length === 3 && all.includes(EVIL) && found === 'Hill run' && stages === 'Hill run' && !await page.evaluate(() => document.querySelector('#menu img')), all);
  await page.click(press('get-evil_c1'));
  const damaged = await note('did not work');
  await page.click(press('get-rival_c1'));
  const got = await note('is in your tracks');
  check('a damaged track is refused, a good one downloaded', damaged === true && got === true && await page.evaluate(() => Object.keys(game.sim.tracks.good).join()) === 'c9,cm_rival_c1', `${damaged}, ${got}`);
  await page.click(press('go-rival_c1'));
  await driving(page);
  const on = await page.evaluate(() => game.sim.state.track);
  await page.keyboard.press('Escape');
  await page.click('[data-do="finish"]');
  await page.waitForSelector('[data-do="retry"]');
  const none = await page.evaluate(() => !document.querySelector('[data-do="boards"]') && !document.querySelector('[data-panel="more"]').textContent);
  check('it drives, and has no online board', on === 'cm_rival_c1' && none, on);

  await page.click('[data-do="menu"]');
  await page.click(press('build'));
  await page.click(press('b-edit-c9'));
  await page.waitForFunction(() => /^Opened/.test(document.querySelector('#builder .hint').textContent));
  await page.fill(press('b-name'), 'My new ring');
  await page.click(press('b-save'));
  await page.fill('dialog input', 'Builder Bob');
  await page.keyboard.press('Enter');
  const shared = await note('shared it'), there = server.get('tracks/player1_c9');
  await page.click(press('b-share-c9'));
  const gone = await note('no longer shared') === true && !server.get('tracks/player1_c9') && !server.get('trackData/player1_c9');
  check('saving a track shares it under the new driver name, and UNSHARE takes it out', shared === true && there?.name === 'My new ring' && there.author === 'Builder Bob' && there.ver === VERSION && gone, `${there?.name} by ${there?.author}`);
  await page.click(press('b-edit-cm_rival_c1'));
  await page.waitForFunction(() => /^Opened/.test(document.querySelector('#builder .hint').textContent));
  await page.click(press('b-save'));
  const notAgain = await note('not shared again');
  await page.click(press('b-share-c9'));
  await note('is in Community tracks');
  await page.click(press('b-community'));
  await page.click(press('out-player1_c9'));
  await page.click('dialog .danger');
  const out = await note('no longer shared');
  check('others\u2019 tracks are not shared again; own ones are taken out from the list', notAgain === true && out === true && !server.get('tracks/player1_c9') && await page.evaluate(() => !!game.sim.save.custom.c9 && !game.sim.save.custom.c9.sh), `${notAgain}, ${out}`);
  await page.click(press('get-rival_c1'));
  await page.click('dialog .main');
  const updated = await note('is in your tracks');
  check('an update replaces the copy, under the car too', updated === true && await page.evaluate(() => Object.keys(game.sim.tracks.good).length) === 2 && !quiet(problems).length, quiet(problems)[0] || 'two tracks');
  await page.close();
}

/** The new pages and the results at every size. */
async function fits(tools) {
  const left = Object.entries(SIZES), one = async ([name, size]) => {
    const server = filled(), { page, problems } = await open(tools, server, { driver: 'Sixteen Letters9', custom: { c9: spec('owncircuit') }, gm: { mode: 'ta', taLaps: 1 }, track: 'depot', lb: { 'ta|depot|1': Array.from({ length: 10 }, (_, i) => ({ n: 'W'.repeat(16), car: 'W'.repeat(40), dr: 'rwd', t: 100 + i })) }, opts: { a2hs: 1, steerMode: 'stick' } }, size, name === 'desktop' ? {} : phone), bad = [];
    server.put(`seasons/${SEASON}/boards/lap~depot/scores/me`, { name: 'W'.repeat(16), car: 'W'.repeat(40), v: 61.23, x: 'W'.repeat(60), at: 1.7e12 });
    const look = async (what, root) => { bad.push(...(await page.evaluate(faults, root)).map(t => `${what}: ${t}`)); await picture(page, tools.shots, `${name}-${what}`.replaceAll(' ', '-')); };
    await page.evaluate(() => game.online.look('depot', 'lap~depot'));
    await page.evaluate(() => game.menu.show('boards'));
    await page.waitForSelector('#menu .board', WAIT);
    await look('boards', '#menu');
    await page.evaluate(() => game.menu.show('bests'));
    await look('best times', '#menu');
    await page.evaluate(() => game.menu.show('community'));
    await page.waitForSelector('.shared', WAIT);
    await look('community', '#menu');
    await page.evaluate(() => game.builder.show());
    await look('builder', '#builder');
    await page.evaluate(() => game.builder.leave());
    await page.click(press('start'));
    await driving(page);
    await page.evaluate(() => { const c = game.sim.state; c.cd = 0; c.lap = { ...c.lap, n: 1, laps: [71.5], sbest: 71.5 }; });
    await page.waitForSelector('[data-do="retry"]', WAIT);
    await said(page, 'number \\d+[^]*number');
    await page.waitForTimeout(100);
    const p = await page.evaluate(() => { const s = document.querySelector('#shade'), small = [...s.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height < 43.5).length, b = s.querySelector('[data-do="retry"]').getBoundingClientRect(); return { wide: s.scrollWidth > s.clientWidth + 1, small, low: b.bottom > innerHeight && s.scrollHeight <= s.clientHeight, two: s.querySelectorAll('.board').length }; });
    if (p.wide || p.small || p.low || p.two !== 3) bad.push(`results: ${JSON.stringify(p)}`);
    await picture(page, tools.shots, `${name}-results`.replaceAll(' ', '-'));
    tools.check(`the online parts fit: ${name}`, !bad.length && !quiet(problems).length, bad.length ? `${bad.length} faults, such as ${bad.slice(0, 3).join(' | ')}` : quiet(problems)[0] || 'boards, community tracks, builder, results');
    await page.close();
  };
  await Promise.all([1, 2].map(async () => { while (left.length) await one(left.shift()); })); // two at once: five of them run out of time
}

/** The best times on this device, on the results and on a page of their own. They need no server. */
async function here(tools) {
  const { page, problems } = await open(tools, filled(), { driver: 'Ann Lee', grip53: 1, dirt62: 1, road72: 1, gm: { mode: 'race', rLaps: 1, bots: 3, diff: 'hard' }, track: 'depot', opts: { a2hs: 1, fblPost: false }, lb: { 'race|depot|1': [{ n: 'Old hand', car: 'Ford GT', dr: 'rwd', t: 1, pos: 1, of: 4, diff: 'pro' }] } });
  await page.click(press('start'));
  await driving(page);
  await page.evaluate(() => { const c = game.sim.state; c.cd = 0; c.rt = 80.5; Object.assign(c.rp, { lap: 1, ps: Math.floor(game.sim.track.pts.length / 2) }); });
  await page.waitForSelector('[data-do="retry"]', WAIT);
  const row = await page.evaluate(() => [...document.querySelectorAll('.panel section.boards .me td')].map(t => t.innerText.replace(/\s+/g, ' ')).join(', '));
  await page.click('[data-do="menu"]');
  await page.click(press('bests'));
  const list = () => page.evaluate(() => [document.querySelector('[data-key="d-board"]').value, document.querySelectorAll('.page.bests .board tr').length].join()), before = await list();
  await page.click(press('d-clear'));
  await page.click('dialog button:has-text("CLEAR")');
  await page.waitForFunction(() => /No times yet/.test(document.querySelector('.page.bests').textContent), null, WAIT);
  const kept = await page.evaluate(() => 'race|depot|1' in game.sim.save.lb);
  tools.check('best times on this device: on the results, on their page, and emptied', /^2, Ann Lee, .*1:20\.5\d P\d\/4 Hard$/.test(row) && before === 'race|depot|1,3' && !kept && !quiet(problems).length, `${row} | ${before} | ${quiet(problems)[0] || ''}`);
  await page.close();
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. */
export async function onlineChecks(tools) {
  if (tools.shots) fs.mkdirSync(tools.shots, { recursive: true });
  const part = async f => { await f(tools).catch(e => tools.check(`online, ${f.name}`, false, e.message.split('\n').slice(0, 3).join(' '))); };
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7), parts = { firstResults, trouble, community, here, fits };
  if (only) { await part(parts[only]); return; }
  await Promise.all([part(firstResults), part(trouble), part(community), part(here)]);
  await part(fits);
}
