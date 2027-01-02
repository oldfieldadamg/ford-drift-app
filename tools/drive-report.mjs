// The bug report button for tools/drive-next.mjs: from a run, without a connection, with a screenshot of the player's, and when the game cannot start. Against the made-up server.
import path from 'node:path';
import { driving, inMenu, press } from './drive-menu.mjs';
import { filled, open } from './drive-online.mjs';

const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
const WAIT = { timeout: 60000 }, TEXT = 'The car sank into the road <b>here</b>';
const title = (page, words) => page.waitForFunction(w => document.querySelector('dialog.report strong')?.textContent === w, words, WAIT);
const codeOf = async page => (await page.textContent('.report .code')).replace('-', '');
/** Width, height and the mean brightness of a picture. An empty one is black. */
const measure = (page, url) => page.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); [c.width, c.height] = [i.width, i.height]; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, i.width, i.height).data; let sum = 0; for (let k = 0; k < d.length; k += 40) sum += d[k + 1]; return [i.width, i.height, Math.round(sum / (d.length / 40))]; }, url);

async function fromRun(tools) {
  const { check, shots } = tools, server = filled(), { page, problems } = await open(tools, server, { driver: 'Ann Lee', opts: { a2hs: 1, time: 90 }, track: 'depot' });
  await page.click(press('start'));
  await driving(page);
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => game.sim.state.cd <= 0 && Math.hypot(game.sim.state.vx, game.sim.state.vy) > 60, null, WAIT);
  await page.keyboard.up('KeyW');
  await page.evaluate(() => console.warn('made up'));
  await page.keyboard.press('Escape');
  await page.click('[data-do="report"]');
  const before = await page.evaluate(() => [game.sim.state.x, game.sim.state.t].join());
  await page.click(press('report-send'));
  const empty = await page.textContent('.report .warn');
  await page.keyboard.type(`${TEXT} wasd rfcm`);
  if (shots) await page.screenshot({ path: path.join(shots, 'report-form.png') });
  const nothing = !server.log.some(l => /signUp|commit/.test(l.url)), still = before === await page.evaluate(() => [game.sim.state.x, game.sim.state.t].join());
  check('writing a report: words are asked for, nothing is sent before SEND, and typing does not drive', /few words/.test(empty) && nothing && still, empty);
  await page.click(press('report-send'));
  await title(page, 'Thank you, it is sent');
  if (shots) await page.screenshot({ path: path.join(shots, 'report-sent.png') });
  const r = server.get(`reports/${await codeOf(page)}`), facts = JSON.parse(r.facts), trail = JSON.parse(r.trail), [w, h, light] = await measure(page, r.pic);
  check('the report has the words, the run, the device, errors and the last seconds', r.text === `${TEXT} wasd rfcm` && facts.where === 'play' && facts.run.track === 'depot' && facts.car.id === 'mustang' && /Chrome/.test(facts.device.browser) && facts.errors.some(e => e.text === 'made up') && !/failed/.test(r.facts) && trail.rows.length > 5 && trail.rows.at(-1)[5] > 5 && !/Ann Lee/.test(JSON.stringify(r)), `${r.facts.length} + ${r.trail.length} characters`);
  check('the picture shows the run', w >= 400 && Math.abs(w / h - 1000 / 620) < 0.01 && light > 30 && light < 240, `${w} x ${h}, brightness ${light}, ${Math.round(r.pic.length / 1000)} KB`);
  await page.click(press('report-done'));
  await page.keyboard.press('Escape');
  const on = await page.waitForFunction(() => !game.paused, null, WAIT).then(() => true, () => false);
  const bad = problems.filter(t => t !== 'made up' && !/^40[34] /.test(t));
  check('afterwards the run goes on', on && !bad.length, bad[0] || 'driving');
  await page.close();
}

async function later(tools) {
  const { check, origin } = tools, server = filled(), { page } = await open(tools, server, { track: 'depot' });
  server.fail(503);
  await page.click(press('page-help'));
  await page.click(press('help-report'));
  await page.keyboard.type('Half a thought');
  await page.keyboard.press('Escape');
  await page.click(press('help-report'));
  const typed = await page.inputValue('.report textarea');
  await page.setInputFiles('.report input[type=file]', { name: 'shot.png', mimeType: 'image/png', buffer: Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); [c.width, c.height] = [2400, 1200]; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2400, 1200); return c.toDataURL('image/png').split(',')[1]; }), 'base64') });
  await page.waitForFunction(() => { const i = document.querySelector('.report img'); return i?.naturalWidth === 1100; }, null, WAIT);
  await page.setInputFiles('.report input[type=file]', { name: 'shot.png', mimeType: 'image/png', buffer: Buffer.from('nonsense') });
  await page.waitForFunction(() => /could not be read/.test(document.querySelector('.report .warn').textContent), null, WAIT);
  await page.click(press('report-send'));
  await title(page, 'Saved for later');
  const code = await codeOf(page);
  server.fail(null);
  await page.reload();
  await inMenu(page);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  for (let i = 0; i < 100 && !server.get(`reports/${code}`); i++) await page.waitForTimeout(100);
  const forgotten = await page.waitForFunction(() => !localStorage.getItem('frd_next_report'), null, { timeout: 10000 }).then(() => true, () => false); // the game needs the answer first
  const r = server.get(`reports/${code}`), [w, h, light] = r ? await measure(page, r.pic) : [];
  check('from HELP, with a screenshot of the player\u2019s, without a connection: it waits and goes out later', typed === 'Half a thought' && r?.text === typed && w === 1100 && h === 550 && light > 250 && forgotten, `${w} x ${h}`);
  server.fail(403);
  await page.click(press('page-help'));
  await page.click(press('help-report'));
  await page.keyboard.type('Refused');
  await page.click(press('report-send'));
  await title(page, 'It could not be sent');
  check('a report that is refused can be copied', !!await page.$(press('report-copy')) && !await page.evaluate(() => localStorage.getItem('frd_next_report')), await page.textContent('.report p'));
  await page.goto(origin());
  await page.close();
}

/** Without a graphics card, for example. */
async function noStart({ check, newPage, origin }) {
  const { page } = await newPage(800, 600);
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto(origin());
  await page.waitForSelector('[data-do="report"]', WAIT);
  await page.click('[data-do="report"]');
  const words = await page.textContent('.report');
  check('when the game cannot start, it can still be reported', /Report a bug/.test(words) && /COPY REPORT/.test(words) && !!await page.$('.panel a'), 'no server here, so to copy');
  await page.close();
}

/** The page before this one ended without a word, in the middle of a run. */
async function endedPage(tools) {
  const { check, origin, shots } = tools, server = filled(), { page, problems } = await open(tools, server, { opts: { a2hs: 1, time: 90 }, track: 'depot' });
  const box = JSON.parse(await page.evaluate(() => localStorage.getItem('frd_next_last')));
  // a run, and its real note put back as if the page had not been able to say goodbye. A made-up one once hid that the car's place had taken the place of the time, so that nobody was ever asked.
  await page.goto(`${origin()}?track=depot&mode=drift&car=mustang`);
  await page.waitForFunction(() => { const n = JSON.parse(localStorage.getItem('frd_next_last') || '{}'); return n.where === 'driving' && n.n > 1; }, null, WAIT);
  const left = await page.evaluate(() => localStorage.getItem('frd_next_last'));
  await page.goto(await page.evaluate(() => [...document.styleSheets].find(s => s.href).href)); // a file of the same address that takes no notes
  const gone = await page.evaluate(left => { const was = localStorage.getItem('frd_next_last'); localStorage.setItem('frd_next_last', left); return was === null; }, left);
  await page.goto(origin());
  await page.waitForFunction(() => /stopped last time/.test(document.querySelector('dialog.ask strong')?.textContent), null, WAIT);
  if (shots) await page.screenshot({ path: path.join(shots, 'report-ended.png') });
  const quiet = !server.log.some(l => /reports/.test(l.url));
  await page.click('dialog.ask button:has-text("SEND")');
  await page.waitForFunction(() => /Thank you/.test(document.querySelector('dialog.ask strong')?.textContent), null, WAIT);
  const words = await page.textContent('dialog.ask'), r = server.get(`reports/${/code: ([A-Z0-9-]+)/.exec(words)?.[1].replace('-', '').slice(0, 10)}`), facts = r && JSON.parse(r.facts), bad = problems.filter(t => !/^40[34] /.test(t));
  check('after a page that ended by itself the player is asked, and its last note is sent', box.where === 'menu' && gone && quiet && JSON.stringify(facts?.ended) === left && facts.ended.steps.some(t => t[1] === 'track depot') && /driving on depot, [\d.]+ s/.test(r.text) && !bad.length, bad[0] || words);
  await page.click('dialog.ask button');
  await page.reload();
  await page.waitForFunction(() => localStorage.getItem('frd_next_last'), null, WAIT); // it takes notes again, so it has looked at the last one
  await page.waitForTimeout(500);
  check('and only once', !await page.$('dialog.ask'), 'no question after an ordinary reload');
  await page.close();
}

/** ?phonetest: the game drives its scenes by itself, sends the numbers, and changes nothing the player has. */
async function phoneTest(tools) {
  const { check, shots, origin } = tools, server = filled(), { page, problems } = await open(tools, server, { opts: { a2hs: 1, time: 90 }, track: 'depot', gm: { mode: 'drift', tandem: false, practice: false } }, [780, 360]);
  const kept = await page.evaluate(() => localStorage.getItem('ford_racing_drift_next'));
  await page.goto(`${origin()}?phonetest#test`);
  await page.waitForFunction(() => /phone test/i.test(document.querySelector('dialog[open] strong')?.textContent), null, WAIT);
  if (shots) await page.screenshot({ path: path.join(shots, 'phone-test-ask.png') });
  const asked = !server.log.some(l => /reports/.test(l.url));
  await page.click('dialog[open] button:has-text("START")');
  await page.waitForSelector('.phonetest', WAIT);
  if (shots) { await driving(page); await page.screenshot({ path: path.join(shots, 'phone-test-run.png') }); }
  await page.waitForFunction(() => /^Phone test (done|failed)/.test(document.querySelector('dialog[open] strong')?.textContent), null, { timeout: 400000 });
  if (shots) await page.screenshot({ path: path.join(shots, 'phone-test-done.png') });
  const words = await page.textContent('dialog[open]'), sent = server.log.filter(l => /commit|reports/.test(l.url)).length;
  const code = /code: ([A-Z0-9-]+)/.exec(words)?.[1].replace('-', '').slice(0, 10), r = code && server.get(`reports/${code}`), facts = r && JSON.parse(r.facts);
  check('the phone test drives six scenes, asks first and sends the numbers', asked && facts?.phoneTest?.length === 6 && facts.phoneTest.every(x => x.fps > 0), facts ? JSON.stringify(facts.phoneTest).slice(0, 300) : `${words} (${sent})`);
  const parts = facts?.phoneTest?.find(x => x.parts)?.parts || {};
  check('and what takes the time there', Object.keys(parts).length === 9 && Object.values(parts).every(([ms, script]) => ms > 0 && script <= ms) && parts['without the landscape'][0] < parts.everything[0], JSON.stringify(parts));
  await page.click('dialog[open] button');
  await inMenu(page);
  const now = await page.evaluate(() => localStorage.getItem('ford_racing_drift_next')), diff = Object.keys({ ...JSON.parse(kept), ...JSON.parse(now) }).filter(k => JSON.stringify(JSON.parse(kept)[k]) !== JSON.stringify(JSON.parse(now)[k]));
  const bad = problems.filter(t => !/^40[34] /.test(t));
  check('the phone test leaves the save as it was, and the menu comes back', !diff.length && !bad.length && !/phonetest/.test(page.url()), [diff.join(), bad[0]].join(' ') || 'the same');
  await page.close();
}

/** ?phonetest=rockies: one long drive along the trails there. */
async function phoneTrails(tools) {
  const { check, origin } = tools, server = filled(), { page, problems } = await open(tools, server, { opts: { a2hs: 1, time: 90 }, track: 'depot', gm: { mode: 'drift', tandem: false, practice: false } }, [402, 760]);
  await page.goto(`${origin()}?phonetest=rockies&seed=1#test`);
  await page.waitForFunction(() => /phone test/i.test(document.querySelector('dialog[open] strong')?.textContent), null, WAIT);
  await page.click('dialog[open] button:has-text("START")');
  await page.waitForFunction(() => /^Phone test (done|failed)/.test(document.querySelector('dialog[open] strong')?.textContent), null, { timeout: 400000 });
  const words = await page.textContent('dialog[open]'), code = /code: ([A-Z0-9-]+)/.exec(words)?.[1].replace('-', '').slice(0, 10), r = code && server.get(`reports/${code}`), [row] = (r && JSON.parse(r.facts).phoneTest) || [];
  const bad = problems.filter(t => !/^40[34] /.test(t));
  check('the phone test along the trails says how it went there and what takes the time', row?.fps > 0 && row.seed === 1 && row.along.length > 0 && Object.keys(row.parts).length === 10 && !bad.length, bad[0] || JSON.stringify(row) || words);
  await page.close();
}

/** tools: { newPage, origin, check, shots } from drive-next.mjs. */
export async function reportChecks(tools) {
  const run = f => f(tools).catch(e => tools.check(`report, ${f.name}`, false, e.stack.split('\n').filter((l, i) => !i || l.includes('drive-report')).join(' ')));
  const parts = [fromRun, later, noStart, endedPage, phoneTest, phoneTrails].filter(f => !only || f.name === only);
  if (process.argv.includes('--jobs=1')) for (const part of parts) await run(part); // a slow computer cannot drive four games at once
  else await Promise.all(parts.map(run));
}
