// The online boards, driver names and community tracks against a made-up server (online-server.js) and beside v4.8 (app/test/live/online.json, made by node tools/golden.mjs online).
import test from 'node:test';
import assert from 'node:assert/strict';
import { data, live } from './load.js';
import { NEXT, RUNS, VALUES } from './online-cases.js';
import { createServer } from './online-server.js';
import { BOARDS, NUMBER, SEASON, VERSION } from '../src/core/version.js';
import { TRACKS, judged, modesFor } from '../src/core/choose.js';
import { boardFor, boardTracks, boardsFor, boardsOf, result } from '../src/online/boards.js';
import { cardOf, createCommunity, outline } from '../src/online/community.js';
import { readShared } from '../src/online/shared-track.js';
import { createNames, tidy, valid } from '../src/online/names.js';
import { createScores } from '../src/online/scores.js';
import { serverFor } from '../src/online/server.js';
import { createStore } from '../src/online/store.js';
import { createSim } from '../src/physics/sim.js';

const { values, sent } = live.online, moved = o => JSON.parse(JSON.stringify(o).replaceAll('Fairlane Sweepers', 'Dearborn Depot').replace(/\bfair\b/g, 'depot')), { boards, next } = moved(live.online), specs = Object.fromEntries(Object.entries(live.tracks.tracks).map(([id, t]) => [id, t.spec]));
console.info = () => {}; // failures that are caught on purpose
const storage = (start = {}) => { const all = { ...start }; return { all, getItem: k => all[k] ?? null, setItem(k, v) { all[k] = String(v); } }; };
/** One player with a save of their own. */
function player(server, { save = {}, keep = storage(), season = 'v0.0', version = NUMBER, fetch = server.fetch, now } = {}) {
  const sim = createSim({ ...data, save }), store = createStore({ server: server.address, fetch, storage: keep, now }), mine = { store, save: () => sim.save, changed() {} }, names = createNames(mine);
  return { sim, store, names, keep, scores: createScores({ store, names, season }), tracks: createCommunity({ ...mine, names, tracks: () => sim.tracks, version }) };
}
const refusal = (f, words) => assert.rejects(f, e => { assert.match(e.message, words); return true; });

test('a run belongs on the same boards as in v4.8', () => {
  const sim = createSim(data), runs = moved(RUNS); // recorded on a track that is gone, with the same rules on another
  for (const [name, { c, done, secs, gm }] of Object.entries(runs)) assert.deepEqual(boardsOf({ state: { ...c, secs }, track: sim.tracks.road(c.track), done, diff: gm?.diff || 'med' }), boards[name].map(b => ({ ...b, title: b.title.replace('Time attack', 'Time trial') })), name); // called so since 6.7
  assert.deepEqual(moved(NEXT).map(([t, gm, secs]) => boardFor(t, !!sim.tracks.def(t).open, secs, gm)), next);
  assert.deepEqual(VALUES.map(v => result(...v)), values);
  const own = createSim({ ...data, save: { custom: { c1: specs.owncircuit } } });
  assert.deepEqual(boardsOf({ state: { ...RUNS['drift, time over'].c, track: 'c1', secs: 90 }, track: own.tracks.road('c1') }), []);
});

test('every board that a run can go on is in the list of its track', () => {
  const sim = createSim(data);
  assert.equal(Object.keys(boardTracks).length, Object.keys(TRACKS).length - 12);
  for (const id of Object.keys(boardTracks)) {
    const open = !!sim.tracks.def(id).open, all = Object.keys(boardsFor(id, open, 120));
    for (const b of all) assert.match(b, /^(drift|ta|lap|race|drag)~[A-Za-z0-9_-]{1,40}(~[A-Za-z0-9_-]{1,12})?$/);
    for (const mode of modesFor(id).filter(m => m !== 'drift' || judged(id))) for (const laps of [1, 3, 5, 10]) for (const secs of [0, 60, 90, 120, 180]) assert.ok(all.includes(boardFor(id, open, secs, { mode: mode === 'tandem' ? 'drift' : mode, taLaps: laps, rLaps: laps })), `${id} ${mode}`);
  }
});

const older = v => v.split('.').reduce((a, b) => a * 1000 + +b, 0);
test('a preview posts to v0.0 only, and only the published page has the live server', () => {
  if (/preview/.test(VERSION)) assert.equal(SEASON, 'v0.0');
  assert.match(SEASON, /^v\d{1,3}\.\d{1,3}[a-z]?$/);
  assert.ok(NUMBER.length <= 10 && older(BOARDS) <= older(NUMBER), 'boards of a version that is still to come');
  assert.match(serverFor({ hostname: 'oldfieldadamg.github.io' }, storage()).store, /googleapis/);
  for (const hostname of ['127.0.0.1', 'localhost', '192.168.1.5', '', 'someone.github.io']) assert.equal(serverFor({ hostname }, storage()), undefined);
  assert.equal(serverFor({ hostname: '' }, undefined), undefined);
  assert.equal(serverFor({ hostname: 'localhost' }, storage({ frd_next_server: '{"projectId":"p"}' })).projectId, 'p');
});

test('the same requests as v4.8', async () => {
  const asked = [], fetch = async (url, { method = 'GET', body } = {}) => {
    asked.push([url, method, body ? JSON.parse(body) : null]);
    const none = /names|scores\/|trackData/.test(url);
    return new Response('[]', { status: none ? 404 : 200 });
  };
  const server = { address: { apiKey: 'x', projectId: 'made-up', store: 'https://firestore.googleapis.com/v1' }, fetch };
  const p = player(server, { season: 'v4.8', version: '4.8', save: { driver: 'Ann Lee', custom: structuredClone(specs) }, keep: storage({ frd_next_player: JSON.stringify({ uid: 'me', id: 'ticket', rt: 'more', exp: 9e15, pid: 'made-up' }) }) });
  const same = async (name, f) => { asked.length = 0; await f(); assert.deepEqual(asked, sent[name], name); };
  await same('claim', () => p.names.take('Ann Lee'));
  await same('post', () => p.scores.post({ board: 'ta~fair~3', v: 183.335, car: 'Ford GT', x: 'best lap 1:00.10' }));
  asked.length = 0;
  await p.scores.top('v4.8', 'drift~fair~90');
  assert.deepEqual(asked[0], sent.top[0]);
  await same('list', () => p.tracks.all());
  await same('remove', () => p.tracks.remove('me_c1'));
  for (const id of Object.keys(specs)) {
    asked.length = 0;
    await p.tracks.share(id);
    const parts = w => { const [a, b] = structuredClone(w[0][2].writes), pv = JSON.parse(a.update.fields.pv.stringValue), text = JSON.parse(b.update.fields.data.stringValue); a.update.fields.pv = b.update.fields.data = 0; return { a, b, pv, text }; };
    const [mine, old] = [parts(asked), parts(sent[`share ${id}`])];
    mine.pv.b.forEach((b, i) => { assert.deepEqual(b.slice(0, old.pv.b[i].length), old.pv.b[i]); mine.pv.b[i] = old.pv.b[i]; }); // ours also have the end of each route
    assert.deepEqual(mine, old, id);
  }
});

test('one player per device, who stays the same in v4.8 and here', async () => {
  const server = createServer(), old = JSON.stringify({ uid: 'ann', id: 'id-ann', rt: 'rt-ann', exp: 5, pid: 'made-up' });
  const a = player(server, { keep: storage({ fblTok: old }) });
  assert.equal(a.store.uid, 'ann');
  assert.equal(server.log.length, 0);
  await Promise.all([a.store.signIn(), a.store.signIn()]);
  assert.equal(server.log.length, 1);
  assert.deepEqual([JSON.parse(a.keep.all.frd_next_player).uid, a.keep.all.fblTok], ['ann', old]);
  const other = player(server, { keep: storage({ fblTok: JSON.stringify({ uid: 'x', rt: 'x', exp: 9e15, pid: 'another project' }) }) });
  assert.equal((await other.store.signIn()).uid, 'player1');
  server.fail(503); // the server has a bad moment: the player must not become somebody else
  const b = player(server, { keep: storage({ fblTok: old }) });
  await refusal(b.store.signIn(), /503/);
  assert.equal(b.keep.all.frd_next_player, undefined);
  server.fail(null);
  assert.equal((await b.store.signIn()).uid, 'ann');
  const gone = player(server, { keep: storage({ frd_next_player: JSON.stringify({ uid: 'gone', rt: 'rt-gone', exp: 5, pid: 'made-up' }) }) });
  assert.equal((await gone.store.signIn()).uid, 'player2');
  assert.equal((await player(server, { keep: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } }).store.signIn()).uid, 'player3');
});

test('names: first come, first served', async () => {
  const server = createServer(), [a, b] = [player(server), player(server)];
  assert.deepEqual(['Al', 'Ann', ' Ann', 'Ann-Lee_9', 'a'.repeat(17), 'Ann  Lee', 'Ann!', '<b>x</b>', '-Ann'].map(valid), [false, true, false, true, false, false, false, false, false]);
  assert.equal(tidy('  Ann   Lee '), 'Ann Lee');
  assert.equal(await a.names.take('Ann Lee'), 'ok');
  assert.equal(await b.names.take('ann lee'), 'taken');
  assert.equal(b.names.name, '');
  assert.equal(await a.names.take('ANN LEE'), 'ok');
  server.fail(500);
  assert.equal(await b.names.take('Bob'), 'later');
  await refusal(b.names.ensure(), /500/);
  assert.equal(b.names.name, 'Bob');
  server.fail(null);
  assert.equal(await b.names.ensure(), 'Bob');
  const asked = server.log.length;
  await b.names.ensure();
  assert.equal(server.log.length, asked, 'it is not asked for again');
  const c = player(server, { save: { driver: 'Bob', nameOk: 'made-up|bob' } }); // from a v4.8 save, but another player
  await refusal(c.names.ensure(), /belongs to another player/);
  assert.equal(c.names.name, '');
  await refusal(c.names.ensure(), /no driver name/);
});

test('results: only the best one stays, with a rank', async () => {
  const server = createServer(), run = v => ({ board: 'lap~fair', v, car: 'Ford GT' }), all = Array.from({ length: 12 }, (_, i) => player(server));
  for (const [i, p] of all.entries()) { await p.names.take(`Driver ${i}`); assert.deepEqual(await p.scores.post(run(60 + i)), { sent: true, before: null }); }
  const last = all[11];
  let { rows, me } = await last.scores.top('v0.0', 'lap~fair');
  assert.deepEqual([rows.length, rows[0].v, rows[0].name, me.rank, me.v], [10, 60, 'Driver 0', 12, 71]);
  assert.equal((await last.scores.post(run(75))).sent, false);
  assert.equal((await last.scores.post(run(59.5))).before.v, 71);
  ({ rows, me } = await last.scores.top('v0.0', 'lap~fair'));
  assert.deepEqual([me.rank, rows[0].id === me.id], [1, true]);
  await last.scores.post({ board: 'drift~fair~90', v: 500, car: 'x', x: 'best chain 5' });
  assert.equal((await last.scores.post({ board: 'drift~fair~90', v: 400, car: 'x' })).sent, false);
  assert.deepEqual(await player(server).scores.top('v4.8', 'lap~fair'), { rows: [], me: null });
  assert.ok(server.paths().filter(p => p.startsWith('seasons/')).every(p => p.startsWith('seasons/v0.0/')));
});

test('no connection, a full server and a refusal are said in plain words', async () => {
  const server = createServer(), off = player(server, { fetch: async () => { throw new TypeError('failed'); }, save: { driver: 'Ann' } });
  await refusal(off.scores.top('v0.0', 'lap~fair'), /no connection/);
  await refusal(off.scores.post({ board: 'lap~fair', v: 60 }), /no connection/);
  const p = player(server);
  await p.names.take('Ann');
  await refusal(p.scores.post({ board: 'lap~fair', v: 1 }), /refused/);
  assert.equal(p.sim.save.nameOk, '');
  server.fail(429);
  await refusal(p.scores.top('v0.0', 'lap~fair'), /too many/);
});

test('tracks are shared, downloaded, changed and taken away', async () => {
  const server = createServer(), a = player(server, { save: { custom: { c1: structuredClone(specs.owncircuit), c2: structuredClone(specs.owndirt) } } }), b = player(server);
  await refusal(a.tracks.share('c1'), /no driver name/);
  await a.names.take('Ann');
  await a.tracks.share('c1');
  await a.tracks.share('c2');
  const [dirt, ring] = await b.tracks.all();
  assert.deepEqual([ring.name, ring.author, ring.open, ring.stars, dirt.tags], ['Two ways round', 'Ann', false, specs.owncircuit.stars, ['off']]);
  assert.ok(ring.card.road.startsWith('M') && !b.tracks.mine(ring) && a.tracks.mine(ring));
  for (const m of [dirt, ring]) {
    const { id, spec } = await b.tracks.fetch(m);
    assert.equal(b.sim.tracks.put(id, spec), undefined);
    assert.equal(spec.comm.author, 'Ann');
    assert.equal(b.tracks.local(m.id), id);
    assert.deepEqual(b.sim.tracks.def(id).ctrl, a.sim.tracks.def(m === ring ? 'c1' : 'c2').ctrl, 'the same road');
    assert.equal((await b.tracks.fetch(m)).id, id, 'an update takes its place');
  }
  a.sim.save.custom.c1.name = 'New name';
  await a.tracks.share('c1');
  assert.deepEqual((await b.tracks.all(true)).map(m => m.name).sort(), ['New name', dirt.name].sort());
  await refusal(b.tracks.remove(ring.id), /refused/);
  await a.tracks.remove(ring.id);
  assert.ok(!a.sim.save.custom.c1.sh && a.sim.save.custom.c1.name === 'New name');
  assert.deepEqual((await a.tracks.all()).map(m => m.id), [dirt.id]);
  await refusal(b.tracks.fetch(ring), /no longer shared/);
  b.sim.save.custom[`cm_${ring.id}`] = { name: 'something else' };
  server.put(`trackData/${ring.id}`, { uid: 'x', data: JSON.stringify(specs.ownstage) });
  delete b.sim.save.custom[b.tracks.local(ring.id) || ''];
  assert.equal((await b.tracks.fetch(ring)).id, `cm_${ring.id}_`, 'another track is never overwritten');
});

test('a stranger\u2019s track is checked like an imported one', () => {
  const good = specs.owncircuit, evil = { ...good, name: 'x', theme: '__proto__', stars: 99, opts: { ...good.opts, width: 1e9, minR: 'a', smooth: -5, evil: 1, open: false }, raw: [...good.raw, ['<b>', null], [NaN, 1], 'x'], handles: [[1, 2], '<img>'], bh: 'no', jmp: [{ p: ['a', 1], ty: 'table' }, { p: [1, 1], ty: 'constructor' }], hm: '<script>', sh: { id: 'z' }, comm: 5 };
  const spec = readShared(JSON.stringify(evil), 'Name <b>');
  assert.deepEqual([spec.name, spec.theme, spec.stars, spec.opts.width, spec.opts.evil, spec.sh, spec.comm, spec.jmp, spec.hm], ['Name <b>', 'fair', 3, 360, undefined, undefined, undefined, [], null]);
  assert.ok(spec.raw.flat().every(Number.isFinite) && spec.handles.flat().every(Number.isFinite));
  for (const bad of ['', '{', '[]', 'null', '{"raw":[[1,2]],"opts":{}}', '{"raw":5,"opts":{}}', '{"raw":[[1,2],[1,2],[1,2],[1,2]],"opts":{}}']) assert.throws(() => readShared(bad, 'x'), Error);
  assert.equal(cardOf('{"p":["<img src=x onerror=alert(1)>",1,2,3,"4",5],"w":"\\"><b>"}'), undefined);
  const card = cardOf('{"p":[0,0,100,0,100,100,"<b>",3,0,100],"w":"\\"><b>","b":[["<b>",1,2,3],7]}');
  assert.ok(card && !JSON.stringify(card).includes('<'));
  for (const bad of [undefined, '', '{}', 'null', '{"p":[1,2]}']) assert.equal(cardOf(bad), undefined);
  const long = { pts: Array.from({ length: 9000 }, (_, i) => [i * 10, 20000]), br: Array.from({ length: 9 }, () => ({ pts: Array.from({ length: 500 }, (_, i) => [i * 10, 20000]) })), width: 200, open: true };
  assert.ok(outline(long).length < 8000);
});
