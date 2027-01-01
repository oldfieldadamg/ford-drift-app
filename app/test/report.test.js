// Bug reports: what goes in, sending them to a made-up server, and keeping them without a connection.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { data } from './load.js';
import { createServer } from './online-server.js';
import { reportServer } from '../src/online/server.js';
import { createStore } from '../src/online/store.js';
import { createSim } from '../src/physics/sim.js';
import { watchErrors } from '../src/report/errors.js';
import { pack, runFacts } from '../src/report/facts.js';
import { codeIn, createPost, newCode, spoken, tidy } from '../src/report/post.js';
import { KEEP, NAMES, RATE, createTrail } from '../src/report/trail.js';

console.info = () => {}; // failures that are caught on purpose
const storage = (room = Infinity) => { const all = {}; return { all, getItem: k => all[k] ?? null, setItem(k, v) { if (v.length > room) throw new Error('full'); all[k] = String(v); }, removeItem(k) { delete all[k]; } }; };
const post = (server, keep = storage()) => createPost({ store: createStore({ server: server.address, fetch: server.fetch, storage: keep }), storage: keep });
const PIC = 'data:image/jpeg;base64,AAAA', fields = { text: 'The car sank', ver: '5.5', facts: '{}', trail: '{}', pic: PIC }, KEY = 'frd_next_report';

test('a report is sent under its code, and only the code finds it', async () => {
  const s = createServer(), p = post(s), { code, how } = await p.send(fields), { at, uid, ...there } = s.get(`reports/${code}`);
  assert.deepEqual([how, there, uid, at > 0, p.count], ['sent', fields, 'player1', true, 0]);
  const store = createStore({ server: s.address, fetch: s.fetch, storage: storage() });
  assert.equal((await store.get(`reports/${code}`)).text, 'The car sank');
  await assert.rejects(store.list('reports', { by: 'at', most: 10 }), e => e.status === 403);
});

test('codes: readable, and forgiving when they are typed', () => {
  for (let i = 0; i < 200; i++) { const c = newCode(); assert.match(c, /^[0-9A-HJKMNP-TV-Z]{10}$/); assert.equal(codeIn(` ${spoken(c).toLowerCase()} `), c); }
  assert.equal(codeIn('oil00-00000'), '0110000000');
  for (const bad of ['', '12345', '7K3F9-QX2MU', '7K3F9QX2MAA', '../names/a']) assert.equal(codeIn(bad), '', bad);
});

test('without a connection a report waits, and goes out once', async () => {
  const s = createServer(), keep = storage(), p = post(s, keep);
  s.fail(503);
  const { code, how } = await p.send(fields);
  assert.deepEqual([how, p.count], ['later', 1]);
  await p.resend();
  assert.equal(p.count, 1);
  s.fail(null);
  const again = post(s, keep); // the page was opened again
  await Promise.all([again.resend(), again.resend()]);
  assert.deepEqual([again.count, s.get(`reports/${code}`).text, s.paths().length], [0, 'The car sank', 1]);
});

test('a report whose answer got lost is not a failure', async () => {
  const s = createServer(), keep = storage(), p = createPost({ storage: keep, store: { signIn: async () => ({ uid: 'a' }), async write() { throw Object.assign(new Error('there'), { status: 409 }); } } });
  assert.equal((await p.send(fields)).how, 'sent');
  assert.equal(s.paths().length, 0);
});

test('what the server refuses is not kept; a full storage keeps the words without the picture', async () => {
  const s = createServer(), p = post(s);
  assert.equal((await p.send({ ...fields, text: 'x'.repeat(1001) })).how, 'refused');
  assert.equal((await p.send({ ...fields, pic: 'http://x' })).how, 'refused');
  assert.equal(p.count, 0);
  s.fail(503);
  const small = storage(1000), q = post(s, small);
  assert.equal((await q.send({ ...fields, pic: PIC + 'A'.repeat(5000) })).how, 'later');
  const [kept] = JSON.parse(small.all[KEY]);
  assert.deepEqual([kept.fields.text, kept.fields.pic], ['The car sank', undefined]);
  assert.equal((await post(s, null).send(fields)).how, 'refused', 'blocked storage: the player can copy it');
  for (let i = 0; i < 5; i++) await p.send(fields);
  assert.equal(p.count, 3);
});

test('a report that is refused later is given up after three tries', async () => {
  const s = createServer(), p = post(s);
  s.fail(503); await p.send(fields); s.fail(403);
  for (const left of [1, 1, 0]) { await p.resend(); assert.equal(p.count, left); }
});

test('the player\u2019s words keep their lines and nothing that breaks the database', () => {
  assert.equal(tidy(' a\u202eb \r\n\n\n\n c\u0000 '), 'a b\n\nc');
  assert.equal(tidy(' \n '), '');
  assert.ok(tidy('\u{1f697}'.repeat(900)).length <= 1000 && tidy(`${'x'.repeat(999)}\u{1f697}`).isWellFormed());
});

test('the trail has the last seconds, also with broken numbers', () => {
  const sim = createSim({ ...data, save: {} }), trail = createTrail(), gas = { steer: 0.5, throttle: 1, brake: 0, hand: false };
  sim.start({ car: 'mustang', track: 'fair', mode: 'drift' });
  sim.state.cd = 0;
  for (let i = 0; i < (KEEP + 5) * 120; i++) { sim.step(1 / 120, gas); trail.step(1 / 120, sim, gas); }
  const { track, rows } = trail.data, last = Object.fromEntries(NAMES.map((n, i) => [n, rows.at(-1)[i]]));
  assert.deepEqual([track, rows.length, rows.every(r => r.length === NAMES.length)], ['fair', KEEP * RATE, true]);
  assert.ok(Math.abs(rows.at(-1)[0] - rows[0][0] - KEEP) < 0.3, 'twenty seconds');
  assert.deepEqual([last.steer, last.gas, last.hand], [0.5, 1, 0]);
  const fastest = Math.max(...rows.map(r => r[NAMES.indexOf('mph')]));
  assert.ok(Math.abs(last.mph - Math.hypot(sim.state.vx, sim.state.vy) * 0.22) < 3 && fastest > 15, `the car's own speed: ${last.mph}`); // it circles without a driver and may just have met a wall
  sim.state.x = NaN;
  for (let i = 0; i < 13; i++) trail.step(1 / 120, sim, gas);
  assert.equal(trail.data.rows.at(-1)[1], 'NaN');
  assert.ok(JSON.stringify(trail.data).length < 40000);
});

test('the facts say what was driven, without the driver, and always fit', () => {
  const sim = createSim({ ...data, save: { driver: 'Ann Lee', nameOk: 'secret', parts: { ford_gt_2017: { mk2eng: 1 } }, tuneBy: { ford_gt_2017: { grip: 1.1 } }, car: 'ford_gt_2017' } });
  sim.start({ car: 'ford_gt_2017', track: 'fair', mode: 'ta' });
  const before = JSON.stringify(sim.save), facts = runFacts(sim, { car: 'ford_gt_2017', track: 'fair', mode: 'ta', weather: { sky: 'rain' } }), text = pack(facts);
  assert.deepEqual([facts.where, facts.run.track, facts.run.mode, facts.run.weather.sky, facts.car.id, facts.car.parts.mk2eng, facts.car.tune.grip], ['play', 'fair', 'ta', 'rain', 'ford_gt_2017', 1, sim.save.tuneBy.ford_gt_2017.grip]);
  assert.equal(JSON.stringify(sim.save), before, 'looking changes nothing');
  assert.ok(!/Ann Lee|secret/.test(text));
  const long = pack({ version: '5.5', ownTrack: 'x'.repeat(90000), settings: { a: 1 } });
  assert.deepEqual([long.length < 40000, JSON.parse(long).settings.a], [true, 1]);
  assert.ok(pack({ version: '5.5', other: 'x'.repeat(90000) }).length < 40000);
});

test('errors are remembered: the first and the latest, each once', () => {
  const page = new EventTarget(), said = [], log = { error: (...a) => said.push(a), warn() {} }, { list } = watchErrors(page, log, () => 5000);
  page.dispatchEvent(Object.assign(new Event('error'), { error: new Error('first') }));
  for (let i = 0; i < 40; i++) log.error('again', i % 2 ? 1 : 1);
  assert.deepEqual([list.length, list[1].times, said.length], [2, 40, 40]);
  page.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: undefined }));
  for (let i = 0; i < 40; i++) log.warn(`w${i}`);
  assert.ok(list.length === 12 && /first/.test(list[0].text) && list.at(-1).text === 'w39' && list[0].at === 5);
});

test('reports go to the live server from the published page and its test version, and from nowhere else', () => {
  assert.match(reportServer({ hostname: 'oldfieldadamg.github.io' }, storage()).store, /googleapis/);
  for (const hostname of ['127.0.0.1', 'localhost', '', 'someone.github.io']) assert.equal(reportServer({ hostname }, storage()), undefined);
  const config = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8'), code = fs.readFileSync(new URL('../src/online/server.js', import.meta.url), 'utf8');
  assert.ok(config.includes('none in the test version') && code.split("page: 'oldfieldadamg.github.io'").length === 2, 'the test version has no boards');
});
