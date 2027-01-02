// Driving with friends in real browsers, against a made-up server (app/test/online-server.js): nothing reaches the live one. node tools/drive-friends.mjs [alone] [lobby] [room] [offroad] [trucks] [fits] [--next=test-friends] [--players=3] [--shots=folder]
// alone: made-up friends on a phone. lobby: one phone that opens a room, goes to the garage and leaves. room: browsers that find each other by a link and drive together over real connections (WebRTC). offroad: two trucks in the park, GO TO and voice. trucks: made-up friends off-road (--wide: on a computer, --from=<place>). fits: the page on small screens. Without a name all of them.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from '../app/test/online-server.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '..'), option = (n, or) => process.argv.find(a => a.startsWith(`--${n}=`))?.split('=')[1] ?? or, next = option('next', 'next'), shots = option('shots'), count = +option('players', 2);
const names = process.argv.slice(2).filter(a => !a.startsWith('--')), does = n => !names.length || names.includes(n), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.png': 'image/png' };
const site = http.createServer((q, r) => { const f = path.join(root, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html')); if (!f.startsWith(path.join(root, next)) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise(done => site.once('listening', done));
const address = `http://127.0.0.1:${site.address().port}/${next}/`, CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns', '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const PHONE = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36' };
let bad = 0;
const check = (what, good, said = '') => { if (!good) bad++; console.log(`${good ? 'ok  ' : 'FAIL'} ${what}${said === '' ? '' : `: ${typeof said === 'string' ? said : JSON.stringify(said)}`}`); };
const press = n => `[data-do="${n}"]`, text = t => `dialog button:text-is("${t}")`;

async function open(server, size, more = {}, hash = '', who = 'Ann', quality = 'auto') {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1, ...more }), page = await context.newPage(), problems = [];
  page.setDefaultTimeout(90000);
  await page.route(u => /(^|\.)googleapis\.com$/.test(u.hostname), r => { problems.push(`asked ${r.request().url()}`); return r.abort(); });
  await page.route('http://online.test/**', r => { const q = r.request(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: CORS }); const [status, body] = server.answer(q.url(), { method: q.method(), headers: q.headers(), body: q.postData() }); return r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(body) }); });
  page.on('pageerror', e => problems.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) problems.push(m.text()); });
  await page.addInitScript(([a, name, own, quality]) => { for (const k of ['frd_next_server', `${own}_server`]) localStorage.setItem(k, JSON.stringify(a)); const key = own.replace('frd', 'ford_racing_drift'); const save = JSON.stringify({ seenVer: '7.2', home: 'motorland', driver: name, opts: { a2hs: 1, steerMode: 'stick', orbit: false, quality } }); for (const k of [key, 'ford_racing_drift_next']) if (!localStorage.getItem(k)) localStorage.setItem(k, save); }, [server.address, who, `frd_${next.replace('-', '_')}`, quality]);
  await page.goto(`${address}${hash}`);
  return { page, problems, context };
}
const shot = (page, name) => shots && page.screenshot({ path: path.join(shots, `${name}.png`) });
const friend = (page, f) => page.evaluate(f);
const driving = page => page.waitForFunction(() => window.game?.sim.mode === 'play' && game.friends.on && !game.paused, null, { timeout: 120000 });

async function alone() {
  const server = createServer(), { page, problems } = await open(server, [402, 760], PHONE, '#test');
  await page.click('[data-key="home-friends"]');
  await shot(page, 'page');
  await page.click(text('2 FRIENDS'));
  await driving(page);
  await page.waitForFunction(() => game.sim.state.cd <= 0);
  // as fast as the computer can, with the clock of the room running along: a slow computer's pictures say nothing about a phone's
  const seen = await page.evaluate(async () => { const s = game.sim; for (let i = 0; i < 100 && s.state.bots.some(b => b.gone); i++) await new Promise(r => { setTimeout(r, 100); }); return s.state.bots.map(b => ({ gone: b.gone, apart: Math.round(Math.hypot(b.x - s.state.x, b.y - s.state.y) / 10.17) })); });
  check('made-up friends stand ahead of us and behind us', seen.length === 2 && seen.every(b => !b.gone && b.apart > 4 && b.apart < 60), seen);
  await page.waitForTimeout(3000);
  await shot(page, 'alone');
  const music = () => page.evaluate(() => { const { music: m, radio } = game.sounds; return { wanted: m.wanted, plays: !radio.audio.paused, on: game.sim.save.opts.musicOn, friends: game.sim.save.opts.friendsMusic }; }), off = await music();
  await page.evaluate(() => game.sounds.keys.music());
  await page.waitForFunction(() => !game.sounds.radio.audio.paused || game.sounds.music.source === 'synth', null, { timeout: 15000 });
  const on = await music();
  await page.evaluate(() => game.sounds.keys.music());
  check('no music with friends until the player switches it on there', !off.wanted && !off.plays && on.wanted && on.on === off.on && !(await music()).wanted, { off, on });
  await page.evaluate(() => game.pause(true));
  await shot(page, 'paused');
  check('the pause panel has what a room needs', await page.evaluate(() => ['lineup', 'contact', 'delay', 'sendresult', 'leaveroom'].every(n => document.querySelector(`#shade [data-do="${n}"]`))));
  check('names and cars in the pause panel', await page.evaluate(() => { const r = [...document.querySelectorAll('#shade [data-panel="rows"] div')].map(d => d.firstChild.textContent); return r.some(t => /\(you\), ./.test(t)) && r.some(t => /^Ann, ./.test(t)) && r.some(t => /^Ben, ./.test(t)); }));
  await page.click(press('sets'));
  await page.waitForSelector('#live [data-key="set-csHelp"]');
  await shot(page, 'settings');
  const slid = await page.evaluate(async () => { const before = game.sim.save.opts.csHelp, s = document.querySelector('#live [data-key="set-csHelp"]'); s.value = '0.5'; s.dispatchEvent(new Event('input', { bubbles: true })); const now = game.sim.save.opts.csHelp, tabs = {};
    for (const t of ['drive', 'controls', 'view', 'sound']) { document.querySelector(`#live [data-key="live-set-${t}"]`).click(); await new Promise(r => { setTimeout(r, 50); }); tabs[t] = document.querySelectorAll('#live .rows > *').length; }
    return { before, now, tabs, sideways: document.querySelector('#live').scrollWidth - document.querySelector('#live').clientWidth, nav: [...document.querySelectorAll('#live nav button')].filter(b => !b.hidden).map(b => b.textContent) }; });
  check('settings during a session, counter-steer help first', slid.now === 0.5 && Object.values(slid.tabs).every(n => n > 2) && slid.nav.length === 4 && slid.sideways <= 0, slid);
  await page.click('#live [data-key="live-close"]');
  await page.evaluate(() => game.pause(true)); // on a phone the run waits for a thumb
  await page.click(press('delay'));
  check('added delay', await page.textContent(press('delay')) === 'ADDED DELAY: 50 MS');
  await page.click(press('sendresult'));
  await page.waitForFunction(() => /SENT/.test(document.querySelector('#shade [data-do="sendresult"]').textContent));
  const report = server.paths().find(p => p.startsWith('reports/'));
  check('the result goes out as a report', !!report && !!JSON.parse(server.get(report).facts).friends, report && JSON.parse(server.get(report).facts).friends);
  await page.click(press('lineup'));
  await driving(page);
  check('LINE UP starts again', await page.evaluate(() => game.sim.state.cd > 0 || Math.hypot(game.sim.state.vx, game.sim.state.vy) < 50));
  // another track, then another car from the garage, without leaving the room
  await page.evaluate(() => game.pause(true));
  await page.click(press('lobby'));
  await shot(page, 'lobby-alone');
  await page.selectOption('dialog.friends select[aria-label="Track"]', 'lydden');
  await page.click(text('DRIVE'));
  await page.waitForFunction(() => game.sim.state.track === 'lydden', null, { timeout: 120000 });
  await driving(page);
  await page.waitForFunction(() => game.sim.state.cd <= 0 && game.sim.state.bots.every(b => !b.gone), null, { timeout: 120000 });
  check('on another track, all behind each other', await page.evaluate(() => game.sim.state.bots.every(b => Math.hypot(b.x - game.sim.state.x, b.y - game.sim.state.y) > 80)));
  await page.evaluate(() => game.pause(true));
  await page.click(press('roomgarage'));
  await page.waitForFunction(() => game.menu.open && game.menu.page === 'garage' && document.querySelector('#menu [data-key^="car-"]'), null, { timeout: 60000 });
  await page.evaluate(() => document.querySelector('#menu [data-key="car-toyota_ae86"], #menu [data-key^="car-"][data-key*="ae86"]').click());
  await page.waitForFunction(() => !document.querySelector('#menu.busy') && /AE86/.test(game.sim.garage.car.name), null, { timeout: 60000 });
  await shot(page, 'garage');
  check('START leads back to the others', await page.textContent('#menu [data-key="start"]') === 'DRIVE');
  await page.click('#menu [data-key="start"]');
  await driving(page);
  check('back with the other car', await page.evaluate(() => /AE86/.test(game.sim.state.car.name || game.sim.garage.car.name) && game.sim.state.track === 'lydden'));
  await page.evaluate(() => game.pause(true));
  await page.click(press('leaveroom'));
  check('back in the menu, as it was', await page.evaluate(() => game.menu.open && !game.friends.on && !game.sim.save.gm?.plain), await page.evaluate(() => game.choice));
  check('no errors', !problems.length, problems);
  await page.context().close();
}

async function room() {
  const server = createServer({ today: Date.now() }), people = ['Ann', 'Ben', 'Cleo', 'Dee'].slice(0, count), size = [320, 240], first = await open(server, size, {}, '#test', people[0], 'low');
  await first.page.click('[data-key="home-friends"]');
  await first.page.click(text('OPEN A ROOM'));
  const code = (await first.page.textContent('.friends .code')).trim();
  await shot(first.page, 'room');
  check('a room with a code', /^[0-9A-Z]{6}$/.test(code), code);
  const all = [first];
  for (const name of people.slice(1)) {
    const g = await open(server, size, {}, '#test', name, 'low'); // #test is read when the page loads, the link a moment later
    await g.page.waitForFunction(() => window.game);
    await g.page.evaluate(c => { location.hash = `room=${c}`; }, code);
    await g.page.waitForSelector(text('JOIN'));
    if (all.length === 1) await shot(g.page, 'join');
    await g.page.click(text('JOIN'));
    await g.page.waitForFunction(() => /WAITING FOR/.test(document.querySelector('dialog.friends')?.innerText), null, { timeout: 120000 }).catch(async e => { console.log('the guest sees:', await g.page.evaluate(() => document.querySelector('dialog')?.innerText), g.problems, 'the host:', all[0].problems, await all[0].page.evaluate(() => ({ trouble: game.friends.game.room.trouble, paused: game.paused })), server.paths(), server.log.slice(-4).map(l => [l.url, l.method, l.body?.slice(0, 300)])); throw e; });
    all.push(g);
  }
  // the lobby: all are in, with their cars, and nothing has started
  await all[1].page.selectOption('dialog.friends select[aria-label="Your car"]', 'ford_gt_2017');
  await first.page.selectOption('dialog.friends select[aria-label="Track"]', 'lydden');
  await first.page.waitForTimeout(1500);
  const seen = await Promise.all(all.map(({ page }) => page.evaluate(() => ({ lists: [...document.querySelectorAll('.friends li')].map(l => l.innerText.replace(/\s+/g, ' ')), where: document.querySelector('.friends .where')?.textContent, on: game.friends.on }))));
  check('the lobby shows everybody with their car, and waits', seen.every((s, i) => s.lists.length === count && /Ford GT/.test(s.lists[1]) && !s.on && (!i || /Lydden/.test(s.where))), seen);
  await Promise.all(all.map((g, i) => shot(g.page, `lobby${i}`)));
  await first.page.click(text('START DRIVING'));
  await Promise.all(all.map(g => driving(g.page)));
  await Promise.all(all.map(g => g.page.waitForFunction(() => game.sim.state.cd <= 0, null, { timeout: 120000 })));
  check('the host starts, and all are on the same track', (await Promise.all(all.map(({ page }) => page.evaluate(() => game.sim.state.track)))).every(t => t === 'lydden'));
  const state = ({ page }) => page.evaluate(() => document.querySelectorAll('.friendtags div').length);
  for (let i = 0; i < 90 && (await Promise.all(all.map(state))).some(n => n < count - 1); i++) await first.page.waitForTimeout(1000);
  const tags = await Promise.all(all.map(({ page }) => page.evaluate(() => [...document.querySelectorAll('.friendtags div')].map(t => t.textContent))));
  check('everybody has everybody\u2019s name', tags.every(t => t.length === count - 1), tags);
  await first.page.waitForTimeout(4000);
  const grid = await Promise.all(all.map(({ page }) => page.evaluate(() => { const c = game.sim.state, cars = [c, ...c.bots.filter(b => !b.gone)]; return Math.round(Math.min(...cars.flatMap((a, i) => cars.slice(i + 1).map(b => Math.hypot(a.x - b.x, a.y - b.y)))) / 1.017) / 10; })));
  check('nobody stands in another car, without LINE UP', grid.every(m => m > 8), grid);
  const numbers = await first.page.evaluate(() => game.friends.game.numbers());
  check('their cars come in', numbers.every(f => f.delay >= 0 && f.delay < 200 + 4000 / Math.max(1, f.fps)), numbers);
  await first.page.evaluate(() => { game.pause(true); game.friends.press.lineup(); });
  const gaps = () => first.page.evaluate(() => game.sim.state.bots.map(b => Math.round(Math.hypot(b.x - game.sim.state.x, b.y - game.sim.state.y) / 10.17)));
  let bots, took = 0; // s: with four games on a slow computer a message takes seconds
  do { await first.page.waitForTimeout(1500); took += 1.5; bots = await gaps(); } while (took < 20 && !bots.every(m => m > 10));
  check('LINE UP brings all of them behind each other', bots.every(m => m > 10 && m < 15 * count) && new Set(bots).size === count - 1, { bots, took });
  await Promise.all(all.map((g, i) => shot(g.page, `player${i}`)));
  await all.at(-1).page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await first.page.waitForFunction(n => game.sim.state.bots.length === n, count - 2, { timeout: 30000 });
  check('who closes the page is gone at once', true);
  for (const g of all) check('no errors', !g.problems.length, g.problems);
  check('nothing is left at the door', !server.paths().some(p => /joins|answers/.test(p)), server.paths());
  for (const g of all) await g.context.close();
}

/** Trucks in the off-road park: made-up friends first, then two browsers with a truck each, that look at each other, visit each other and talk. */
async function offroad() {
  const view = [480, 270], server = createServer({ today: Date.now() }), a = await open(server, view, {}, '#test', 'Ann', 'low'), { page } = a;
  const truck = p => p.evaluate(() => { const c = game.sim.state; return { car: game.sim.garage.car.name, track: c.track, from: c.from, cd: c.cd, x: c.x, y: c.y, z: c.z, others: c.bots.map(b => ({ gone: !!b.gone, apart: Math.round(Math.hypot(b.x - c.x, b.y - c.y) / 10.17 * 10) / 10, high: b.rough?.z })) }; });
  await page.click('[data-key="home-friends"]');
  await page.click(text('OPEN A ROOM'));
  const code = (await page.textContent('.friends .code')).trim(), b = await open(server, view, {}, '#test', 'Ben', 'low');
  await b.page.waitForFunction(() => window.game);
  await b.page.evaluate(c => { location.hash = `room=${c}`; }, code);
  await b.page.click(text('JOIN'));
  await b.page.waitForFunction(() => /WAITING FOR/.test(document.querySelector('dialog.friends')?.innerText), null, { timeout: 120000 });
  check('no start places on the road', await page.evaluate(() => !document.querySelector('dialog.friends select[aria-label="Start"]').offsetParent));
  await page.selectOption('dialog.friends select[aria-label="Track"]', 'park');
  await page.selectOption('dialog.friends select[aria-label="Start"]', 'dunes').catch(async () => console.log('places:', await page.evaluate(() => [...document.querySelector('dialog.friends select[aria-label="Start"]').options].map(o => o.value))));
  await page.waitForTimeout(1500);
  const lobby = await Promise.all([page, b.page].map(p => p.evaluate(() => ({ cars: [...document.querySelector('dialog.friends select[aria-label="Your car"]').options].map(o => o.value), car: document.querySelector('dialog.friends select[aria-label="Your car"]').value, where: document.querySelector('.friends .where')?.textContent, list: [...document.querySelectorAll('.friends li')].map(l => l.innerText.replace(/\s+/g, ' ')) }))));
  check('the park brings trucks for both', lobby.every(l => l.cars.length && l.cars.every(c => /bronco|raptor/.test(c)) && /bronco|raptor/.test(l.car)), lobby);
  await Promise.all([shot(page, 'off-lobby'), shot(b.page, 'off-guest')]);
  // voice, already in the lobby
  const mic = p => p.evaluate(() => [...document.querySelectorAll('dialog.friends button')].find(x => /^MICROPHONE/.test(x.textContent)).textContent);
  check('the microphone is off at first', /OFF/.test(await mic(page)) && /OFF/.test(await mic(b.page)));
  await b.page.evaluate(() => [...document.querySelectorAll('dialog.friends button')].find(x => /^MICROPHONE/.test(x.textContent)).click());
  await page.waitForSelector('.friends li .talks', { timeout: 20000 });
  const loud = (p, n) => p.evaluate(async n => { const [, track] = game.friends.game.room.voices.find(([k]) => k === n) || []; if (!track) return -1; const ctx = new AudioContext(), an = ctx.createAnalyser(), d = new Float32Array(2048); await ctx.resume(); ctx.createMediaStreamSource(new MediaStream([track])).connect(an); let most = 0; for (let i = 0; i < 60; i++) { await new Promise(r => { setTimeout(r, 50); }); an.getFloatTimeDomainData(d); most = Math.max(most, ...d.map(Math.abs)); } await ctx.close(); return most; }, n);
  const voices = { ben: await loud(page, 1), ann: await loud(b.page, 0) };
  check('Ben is heard, Ann is not', voices.ben > 0.01 && voices.ann >= 0 && voices.ann < 0.001, voices);
  await b.page.evaluate(() => [...document.querySelectorAll('dialog.friends button')].find(x => /^MICROPHONE/.test(x.textContent)).click());
  await page.waitForFunction(() => !document.querySelector('.friends li .talks'), null, { timeout: 20000 });
  check('off again: nothing is heard', await loud(page, 1) < 0.001);
  await page.click(text('START DRIVING'));
  await Promise.all([driving(page), driving(b.page)]);
  for (const p of [page, b.page]) await p.waitForFunction(() => game.sim.state.cd <= 0 && game.sim.state.bots.length === 1 && !game.sim.state.bots[0].gone, null, { timeout: 120000 });
  const start = await Promise.all([truck(page), truck(b.page)]);
  check('both stand at the same start, apart', start.every(t => t.track === 'park' && t.others[0].apart > 3 && t.others[0].apart < 40), start);
  await page.waitForTimeout(3000);
  await Promise.all([shot(page, 'off-ann'), shot(b.page, 'off-ben')]);
  // Ann drives on; Ben goes to her
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(at => Math.hypot(game.sim.state.x - at.x, game.sim.state.y - at.y) > 400, start[0], { timeout: 90000 });
  await page.keyboard.up('ArrowUp'); await page.keyboard.down('ArrowDown'); await page.waitForTimeout(2500); await page.keyboard.up('ArrowDown');
  await b.page.evaluate(() => game.pause(true));
  await shot(b.page, 'off-paused');
  const labels = await b.page.evaluate(() => [...document.querySelectorAll('#shade [data-do]')].filter(x => x.offsetParent).map(x => x.textContent));
  check('the pause panel has GO TO, the microphone and ALL TO THE START', ['GO TO ANN', 'MICROPHONE: OFF', 'ALL TO THE START'].every(t => labels.includes(t)), labels);
  const before = await truck(b.page);
  await b.page.click(press('friend0'));
  await b.page.waitForTimeout(3000);
  const after = await truck(b.page), seen = await truck(page);
  check('GO TO ANN brings Ben to her', after.others[0].apart < 25 && after.others[0].apart > 3 && !await b.page.evaluate(() => game.paused), { before: before.others, after: after.others });
  check('at the same height for both', Math.abs(after.others[0].high - seen.z) < 3 && Math.abs(seen.others[0].high - after.z) < 3, { ann: [seen.z, after.others[0].high], ben: [after.z, seen.others[0].high] });
  await Promise.all([shot(page, 'off-visited'), shot(b.page, 'off-visit')]);
  // another place of the park from the pause panel, without a restart
  await page.evaluate(() => { game.pause(true); game.friends.press.lineup(); });
  await page.waitForFunction(() => !game.paused, null, { timeout: 20000 });
  await page.waitForTimeout(3000);
  const back = await truck(page);
  check('ALL TO THE START', back.others[0].apart > 3 && back.others[0].apart < 40 && Math.hypot(back.x - start[0].x, back.y - start[0].y) < 400, back);
  // the host takes everybody back onto the road: with the cars from before
  await page.evaluate(() => { game.pause(true); game.friends.press.lobby(); });
  await page.selectOption('dialog.friends select[aria-label="Track"]', 'lydden');
  await page.click(text('DRIVE'));
  for (const p of [page, b.page]) { await p.waitForFunction(() => game.sim.state?.track === 'lydden', null, { timeout: 120000 }); await driving(p); }
  const road = await Promise.all([truck(page), truck(b.page)]);
  check('back on the road with road cars', road.every(t => !/Bronco|Raptor/.test(t.car)), road);
  for (const g of [a, b]) { check('no errors', !g.problems.length, g.problems); await g.context.close(); }
}

/** Made-up friends with trucks, on a phone held sideways or a computer (--wide): they follow over the trail, and each place of the park can be picked while driving. */
async function trucks() {
  const wide = process.argv.includes('--wide'), { page, problems, context } = await open(createServer(), wide ? [1280, 720] : [760, 360], wide ? {} : PHONE, '#test', 'Ann', wide ? 'high' : 'auto');
  await page.click('[data-key="home-friends"]');
  await page.click(text('2 FRIENDS'));
  await driving(page);
  await page.evaluate(() => { game.pause(true); game.friends.press.lobby(); });
  await page.selectOption('dialog.friends select[aria-label="Track"]', 'park');
  check('start places in the park', await page.evaluate(() => !!document.querySelector('dialog.friends select[aria-label="Start"]').offsetParent));
  await page.selectOption('dialog.friends select[aria-label="Start"]', option('from', 'camp'));
  await page.click(text('DRIVE'));
  await page.waitForFunction(() => game.sim.state?.track === 'park', null, { timeout: 120000 });
  await driving(page);
  await page.waitForFunction(() => game.sim.state.cd <= 0 && game.sim.state.bots.every(b => !b.gone), null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await shot(page, 'trucks-start');
  const gaps = () => page.evaluate(() => game.sim.state.bots.map(b => Math.round(Math.hypot(b.x - game.sim.state.x, b.y - game.sim.state.y) / 10.17))), first = await page.evaluate(() => [game.sim.state.x, game.sim.state.y]);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(([x, y]) => Math.hypot(game.sim.state.x - x, game.sim.state.y - y) > 600, first, { timeout: 100000 });
  await page.keyboard.up('ArrowUp');
  const far = await gaps();
  check('they come along', far.every(m => m < 120), far);
  await page.evaluate(() => game.pause(true));
  await shot(page, 'trucks-paused');
  await page.click(press('friend1'));
  await page.waitForTimeout(3500);
  check('GO TO a made-up friend', (await gaps())[0] < 30, await gaps());
  await shot(page, 'trucks-friend');
  const before = await page.evaluate(() => [game.sim.state.x, game.sim.state.y, game.sim.state.bots.length]);
  await page.evaluate(() => { game.sim.save.parkStart = 'dunes'; game.friends.elsewhere(); });
  await page.waitForTimeout(3000);
  const there = await page.evaluate(() => ({ x: game.sim.state.x, y: game.sim.state.y, on: game.friends.on, others: game.sim.state.bots.length, paused: game.paused }));
  check('another start place without a new run', Math.hypot(there.x - before[0], there.y - before[1]) > 1000 && there.on && !there.paused && there.others === 2, there);
  await shot(page, 'trucks-dunes');
  // the garage from there, for the other truck, and back
  await page.evaluate(() => { game.pause(true); game.friends.press.roomgarage(); });
  await page.waitForFunction(() => game.menu.open && game.menu.page === 'garage' && !document.querySelector('#menu.busy') && document.querySelector('#menu [data-key="car-f150_raptor_r"]'), null, { timeout: 60000 });
  const shown = await page.evaluate(() => [...document.querySelectorAll('#menu [data-key^="car-"]')].map(b => b.dataset.key));
  await page.evaluate(() => document.querySelector('#menu [data-key="car-f150_raptor_r"]').click());
  await page.waitForFunction(() => !document.querySelector('#menu.busy') && game.choice.car === 'f150_raptor_r', null, { timeout: 60000 });
  await page.click('#menu [data-key="start"]');
  await driving(page);
  check('back in the park with the other truck', await page.evaluate(() => game.sim.state.track === 'park' && /Raptor/.test(game.sim.garage.car.name)), shown.length);
  await page.evaluate(() => { game.pause(true); game.friends.press.leaveroom(); });
  await page.waitForFunction(() => game.menu.open && !document.querySelector('#menu.busy'));
  check('back in the menu, as it was', await page.evaluate(() => !game.friends.on && game.choice.track === 'motorland' && game.choice.car === 'mustang'), await page.evaluate(() => game.choice));
  check('no errors', !problems.length, problems);
  await context.close();
}

/** One phone: a wrong code, a room, the garage while it is open, and out again. */
async function lobby() {
  const { page, problems } = await open(createServer({ today: Date.now() }), [402, 760], PHONE, '#test');
  await page.click('[data-key="home-friends"]');
  await page.fill('dialog.friends input[aria-label^="Code"]', 'AAAAAA');
  await page.click(text('JOIN'));
  await page.waitForFunction(() => /no room/.test(document.querySelector('dialog.friends .warn')?.textContent));
  check('a wrong code leaves nothing open', await page.evaluate(() => !game.friends.game.room));
  await page.click(text('OPEN A ROOM'));
  await page.waitForSelector('.friends .code');
  await shot(page, 'lobby');
  const box = await page.evaluate(() => { const d = document.querySelector('dialog.friends'); return { sideways: d.scrollWidth - d.clientWidth, high: d.getBoundingClientRect().height, all: d.scrollHeight }; });
  check('the lobby fits', box.sideways <= 0, box);
  await page.click(text('GARAGE'));
  await page.waitForFunction(() => game.menu.page === 'garage' && !document.querySelector('#menu.busy') && document.querySelector('#menu [data-key="car-ford_gt_2017"]'));
  await page.evaluate(() => document.querySelector('#menu [data-key="car-ford_gt_2017"]').click());
  await page.waitForFunction(() => !document.querySelector('#menu.busy') && /GT/.test(game.sim.garage.car.name) && game.choice.car === 'ford_gt_2017');
  check('START leads back to the room', await page.textContent('#menu [data-key="start"]') === 'TO THE ROOM');
  await page.click('#menu [data-key="start"]');
  await page.waitForSelector('.friends .code');
  check('with the car from the garage', /Ford GT/.test(await page.textContent('.friends li')));
  await page.click(text('LEAVE ROOM'));
  check('out of the room, as before', await page.evaluate(() => !game.friends.game.room && game.menu.open && !document.querySelector('dialog[open]')), await page.evaluate(() => game.choice));
  await page.waitForFunction(() => !document.querySelector('#menu.busy'));
  check('the usual START is back', await page.evaluate(() => { game.menu.show('drive'); return document.querySelector('#menu [data-key="start"]').textContent; }) === 'START');
  check('no errors', !problems.length, problems);
  await page.context().close();
}

async function fits() {
  for (const [w, h] of [[320, 568], [402, 760], [760, 360], [1280, 800]]) {
    const { page, problems } = await open(createServer({ today: Date.now() }), [w, h], w < 800 ? PHONE : {}, '#test');
    await page.click('[data-key="home-friends"]');
    await page.waitForSelector('dialog.friends[open]');
    const look = async what => {
      const out = await page.evaluate(() => { const d = document.querySelector('dialog.friends'), b = d.getBoundingClientRect(); return { sideways: d.scrollWidth - d.clientWidth, high: Math.round(b.height), inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight, small: [...d.querySelectorAll('button, input, select')].filter(e => e.getBoundingClientRect().height < 43).length }; });
      check(`${what} on ${w} x ${h}`, out.sideways <= 0 && out.inside && !out.small && !problems.length, { ...out, problems });
      await shot(page, `fits-${what.split(' ')[1]}-${w}`);
    };
    await look('the page');
    await page.click(text('OPEN A ROOM'));
    await page.waitForSelector('.friends .code');
    await look('the lobby');
    check('START DRIVING is in sight without scrolling', await page.evaluate(() => { const b = [...document.querySelectorAll('.friends .buttons button')].at(-1).getBoundingClientRect(); return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.textContent; }) === 'START DRIVING');
    await page.context().close();
  }
}
try { for (const [n, f] of Object.entries({ alone, lobby, room, offroad, trucks, fits })) if (does(n)) await f().catch(e => { check(n, false, String(e.stack).slice(0, 600)); }); } finally { await browser.close(); site.close(); }
console.log(bad ? `${bad} FAILED` : 'all well');
process.exitCode = bad ? 1 : 0;
