// Bad connections, bad answers and bad words on the online boards and community tracks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { createServer } from './online-server.js';
import { readTrack } from '../src/builder/read.js';
import { createCommunity } from '../src/online/community.js';
import { readShared } from '../src/online/shared-track.js';
import { createNames } from '../src/online/names.js';
import { createScores } from '../src/online/scores.js';
import { createStore } from '../src/online/store.js';
import { createUnsent } from '../src/online/unsent.js';
import { words } from '../src/online/words.js';
import { createSim } from '../src/physics/sim.js';

console.info = () => {}; // failures that are caught on purpose
const spec = live.tracks.tracks.owncircuit.spec, run = (v, board = 'lap~fair') => ({ board, v, car: 'Ford GT' }), path = 'seasons/v0.0/boards/lap~fair/scores/player1';
const storage = (all = {}) => ({ all, getItem: k => all[k] ?? null, setItem(k, v) { all[k] = String(v); }, removeItem(k) { delete all[k]; } });
function player(server, { save = {}, keep = storage(), fetch = server.fetch, now, makeRoom } = {}) {
  const sim = createSim({ ...data, save }), store = createStore({ server: server.address, fetch, storage: keep, now, makeRoom }), mine = { store, save: () => sim.save, changed() {} }, names = createNames(mine), scores = createScores({ store, names, season: 'v0.0' });
  return { sim, store, names, keep, scores, unsent: createUnsent({ storage: keep, season: 'v0.0', scores }), tracks: createCommunity({ ...mine, names, tracks: () => sim.tracks, version: '5.0' }) };
}
const refusal = (f, text) => assert.rejects(f, e => { assert.match(e.message, text); return true; });

test('a result that cannot be sent waits, the best one per board, and goes out later', async () => {
  const server = createServer(), p = player(server);
  await p.names.take('Ann');
  server.fail(503);
  for (const r of [run(61), run(60), run(62), run(500, 'drift~fair~90'), run(700, 'drift~fair~90')]) assert.ok(p.unsent.keep(r));
  await p.unsent.send();
  assert.equal(p.unsent.count, 2, 'a bad moment of the server loses nothing');
  const next = player(server, { keep: p.keep, save: p.sim.save }); // the page was closed in between
  server.fail(null);
  await Promise.all([next.unsent.send(), next.unsent.send()]);
  assert.deepEqual([next.unsent.count, server.get(path).v, server.get('seasons/v0.0/boards/drift~fair~90/scores/player1').v], [0, 60, 700]);
  assert.equal(server.log.filter(l => /commit/.test(l.url) && /lap~fair/.test(l.body)).length, 1, 'once');
  next.unsent.keep(run(59));
  next.unsent.done(run(60));
  assert.equal(next.unsent.count, 1, 'a better one that waits is not thrown away');
  next.unsent.done(run(58));
  assert.equal(next.unsent.count, 0);
});

test('what the server never accepts does not wait for ever, and nothing odd in the storage does harm', async () => {
  const server = createServer(), p = player(server);
  await p.names.take('Ann');
  p.unsent.keep(run(1, 'lap~suzuka')); // no lap takes one second
  p.unsent.keep(run(60));
  await p.unsent.send();
  assert.equal(server.get(path)?.v, 60);
  p.unsent.keep({ ...run(1), board: 'lap~spa' });
  for (let i = 0; i < 4; i++) await p.unsent.send();
  assert.equal(p.unsent.count, 0);
  for (const text of ['{', 'null', '[]', '{"season":"v0.0","runs":5}', '{"season":"v0.0","runs":[null,{},{"board":"x","v":"1"}]}', JSON.stringify({ season: 'v4.8', runs: [run(9)] })]) assert.equal(player(server, { keep: storage({ frd_next_unsent: text }) }).unsent.count, 0, text);
  const blocked = createUnsent({ storage: undefined, season: 'v0.0', scores: p.scores });
  assert.equal(blocked.keep(run(60)), false);
  await blocked.send();
});

test('only a player that the server really does not know becomes a new one', async () => {
  const server = createServer(), old = JSON.stringify({ uid: 'ann', id: 'id-ann', rt: 'rt-ann', exp: 5, pid: 'made-up' });
  for (const [status, body] of [[400, '{}'], [400, '{"error":{"message":"API key not valid"}}'], [400, '<html>'], [403, '{}'], [200, '{}'], [200, 'null'], [200, '<html>Log in to the hotel wifi</html>']]) {
    const p = player(server, { keep: storage({ frd_next_player: old }), fetch: async () => new Response(body, { status }) });
    await assert.rejects(p.store.signIn(), Error, body);
    assert.deepEqual([p.keep.all.frd_next_player, p.store.uid], [old, 'ann'], body);
  }
});

test('a ticket that has run out early is renewed, once', async () => {
  const server = createServer(), p = player(server);
  await p.names.take('Ann');
  server.expire();
  assert.equal((await p.scores.post(run(60))).sent, true);
  assert.equal(p.store.uid, 'player1');
  const all = server.fetch, never = player(server, { save: p.sim.save, keep: p.keep, fetch: (url, init) => (/commit/.test(url) ? new Response('{}', { status: 401 }) : all(url, init)) });
  await refusal(never.scores.post(run(50)), /401/);
});

test('who the player is gets room in a full browser', async () => {
  let full = true;
  const keep = storage(), put = keep.setItem;
  keep.setItem = (k, v) => { if (full) throw new Error('QuotaExceededError'); put(k, v); };
  await player(createServer(), { keep, makeRoom() { full = false; } }).store.signIn();
  assert.equal(JSON.parse(keep.all.frd_next_player).uid, 'player1');
});

test('answers that make no sense are said in plain words', async () => {
  for (const body of ['{}', 'null', '5', '"x"', '<html>', '']) {
    const p = player(createServer(), { fetch: async () => new Response(body) });
    await refusal(p.scores.top('v0.0', 'lap~fair'), /cut off/);
    await refusal(p.tracks.all(), /cut off/);
    await refusal(p.store.count('a/b/c', ['v', 'LESS_THAN', 1]), /cut off/);
  }
  const odd = [null, {}, { document: {} }, { document: { name: 5, fields: { v: null, name: { nullValue: null }, tags: { mapValue: {} }, len: { doubleValue: 'NaN' }, pv: { stringValue: '{' } } } }], p = player(createServer(), { fetch: async () => new Response(JSON.stringify(odd)) });
  assert.equal((await p.scores.top('v0.0', 'lap~fair')).rows.length, 2);
  assert.deepEqual((await p.tracks.all()).map(m => [m.name, m.author, m.metres, m.card]), [['Track', '?', 0, undefined], ['Track', '?', 0, undefined]]);
});

test('a slow server is given up on, also when it stops in the middle', { timeout: 5000 }, async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const hangs = (url, { signal }) => new Promise((_, fail) => { signal.onabort = () => fail(signal.reason); }), stops = async (url, { signal }) => ({ ok: true, status: 200, json: () => hangs(url, { signal }) });
  for (const [fetch, text] of [[hangs, /no connection/], [stops, /cut off/]]) {
    const asked = refusal(player(createServer(), { fetch }).scores.top('v0.0', 'lap~fair'), text);
    await new Promise(setImmediate);
    t.mock.timers.tick(16000);
    await asked;
  }
});

test('odd words: one line, no turned-around writing, never half an emoji', () => {
  assert.equal(words('a\nb\u202ec\u0000', 40), 'a b c');
  assert.equal(words(`${'x'.repeat(39)}\u{1f3ce}`, 40), 'x'.repeat(39));
  assert.equal(words('\ud83c alone \udfce', 40), 'alone');
  assert.equal(words(`Z${'\u0301'.repeat(30)}algo`, 40), 'Z\u0301\u0301\u0301algo');
  assert.deepEqual([null, undefined, {}, [], true, 5, '\u00c5sa \u65e5\u672c \u{1f468}\u200d\u{1f469}'].map(v => words(v, 40)), ['', '', '', '', '', '5', '\u00c5sa \u65e5\u672c \u{1f468}\u200d\u{1f469}']);
});

test('names of cars and tracks with an emoji at the limit can be sent', async () => {
  const server = createServer(), name = `${'x'.repeat(39)}\u{1f3ce}\ufe0f`, p = player(server, { save: { custom: { c1: { ...structuredClone(spec), name } } } });
  await p.names.take('Ann');
  await p.scores.post({ ...run(60), car: name });
  await p.tracks.share('c1');
  assert.ok(server.get(path).car.isWellFormed() && server.get('tracks/player1_c1').name.isWellFormed());
});

test('taking out a track that is gone already works', async () => {
  const server = createServer(), p = player(server, { save: { custom: { c1: structuredClone(spec) } } });
  await p.names.take('Ann');
  await p.tracks.share('c1');
  const { id } = p.sim.save.custom.c1.sh, other = player(server, { keep: p.keep });
  await other.tracks.remove(id);
  await p.tracks.remove(id);
  assert.equal(p.sim.save.custom.c1.sh, undefined);
});

test('a track made to freeze the game is refused at once', () => {
  let a = 7;
  const random = () => (((a = Math.imul(a ^ (a >>> 15), 2246822519) + 1 | 0) >>> 0) / 2 ** 32), mess = n => Array.from({ length: n }, () => [random() * 900, random() * 600]), from = performance.now();
  for (const o of [{ raw: mess(20000) }, { raw: mess(300) }, { branches: Array.from({ length: 200 }, () => mess(100)) }]) assert.throws(() => readShared(JSON.stringify({ ...spec, ...o }), 'x'), /tangled/);
  assert.throws(() => readShared(JSON.stringify({ ...spec, raw: spec.raw.map(([x, y]) => [x * 1e300, y * 1e300]) }), 'x'), /points/);
  assert.ok(performance.now() - from < 2000);
  for (const { spec: s } of Object.values(live.tracks.tracks)) assert.ok(readShared(JSON.stringify(s), 'x').raw.length);
  for (const T of [...Object.values(data.tracks.real), ...Object.values(data.tracks.touge.tracks)].filter(t => t.ctrl)) assert.ok(readTrack(JSON.stringify(T.ctrl)).pts.length);
});
