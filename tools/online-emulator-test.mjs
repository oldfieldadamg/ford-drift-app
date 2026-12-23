// The new game's online code (app/src/online/) against the real rules, in the local emulator:
//   cd firebase && npx firebase-tools@13 emulators:start --only auth,firestore --project demo-fda
//   node tools/online-emulator-test.mjs
// The names in it are new each time, so it can run again on the same emulator.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NUMBER, SEASON } from '../app/src/core/version.js';
import { createCommunity } from '../app/src/online/community.js';
import { createNames } from '../app/src/online/names.js';
import { createScores } from '../app/src/online/scores.js';
import { emulator } from '../app/src/online/server.js';
import { createStore } from '../app/src/online/store.js';
import { MOST, codeIn, createPost, spoken } from '../app/src/report/post.js';
import { createSim } from '../app/src/physics/sim.js';

const { tracks } = JSON.parse(fs.readFileSync(new URL('../app/test/live/tracks.json', import.meta.url), 'utf8')), tag = Date.now().toString(36).slice(-6), server = emulator('demo-fda');
const local = (url, init) => { assert.equal(new URL(url).hostname, '127.0.0.1'); return fetch(url, init); };
function player(save = {}) {
  const all = {}, sim = createSim({ save }), store = createStore({ server, fetch: local, storage: { getItem: k => all[k] ?? null, setItem(k, v) { all[k] = v; } } }), mine = { store, save: () => sim.save, changed() {} }, names = createNames(mine);
  return { sim, all, store, names, scores: createScores({ store, names, season: SEASON }), tracks: createCommunity({ ...mine, names, tracks: () => sim.tracks, version: NUMBER }) };
}
const custom = Object.fromEntries(Object.entries(tracks).map(([id, t]) => [id, t.spec])), [a, b] = [player({ custom }), player()], board = `lap~fair${tag}`;
const refused = f => assert.rejects(f, e => e.status === 403);
const steps = {
  async 'a name goes to the first who asks'() { assert.equal(await a.names.take(`Ann ${tag}`), 'ok'); assert.equal(await b.names.take(`ANN ${tag}`), 'taken'); assert.equal(await b.names.take(`Bob ${tag}`), 'ok'); },
  async 'results, and only better ones'() {
    for (const [p, v] of [[a, 61.5], [b, 60.25], [a, 59.125]]) assert.equal((await p.scores.post({ board, v, car: 'Ford GT', x: 'best lap' })).sent, true);
    assert.equal((await b.scores.post({ board, v: 70, car: 'Ford GT' })).sent, false);
    const { rows, me } = await b.scores.top(SEASON, board);
    assert.deepEqual([rows.map(r => r.v), me.rank], [[59.125, 60.25], 2]);
    assert.equal((await b.scores.top(SEASON, board, 1)).me.rank, 2, 'counted by the server');
  },
  async 'points: more is better'() { const d = `drift~x${tag}~90`; await a.scores.post({ board: d, v: 100, car: 'x' }); await b.scores.post({ board: d, v: 2000, car: 'x' }); assert.deepEqual((await a.scores.top(SEASON, d)).rows.map(r => r.v), [2000, 100]); },
  async 'nonsense is refused'() { await refused(a.scores.post({ board, v: 0.5, car: 'x' })); await refused(a.scores.post({ board: 'cheat~x', v: 50, car: 'x' })); },
  async 'bug reports: anybody adds one, only the code opens it'() {
    const mine = {}, post = createPost({ store: a.store, storage: { getItem: k => mine[k] ?? null, setItem(k, v) { mine[k] = v; }, removeItem(k) { delete mine[k]; } } });
    const fields = { text: 'x'.repeat(MOST), ver: '5.5 test', facts: 'f'.repeat(40000), trail: 't'.repeat(40000), pic: `data:image/jpeg;base64,${'A'.repeat(299977)}` };
    const { code, how, why } = await post.send(fields), there = await b.store.get(`reports/${codeIn(spoken(code))}`), { uid } = await a.store.signIn();
    assert.deepEqual([how, why, there?.text, there?.pic.length, there?.at > 0], ['sent', undefined, fields.text, 300000, true]);
    assert.equal((await post.send({ text: 'no picture', ver: '5.5', facts: '{}', trail: '{}' })).how, 'sent');
    await refused(b.store.list('reports', { by: 'at', down: true, most: 5 }));
    await refused(b.store.count('reports', ['ver', 'GREATER_THAN', '']));
    const good = { uid, text: 'x', ver: '5.5', facts: '{}', trail: '{}' }, add = (path, f, stamp = true) => a.store.write([{ path: `reports/${path}`, fields: f, stamp }]);
    for (const [path, f, stamp] of [[code, good], ['abc', good], ['ABCDEFGHIL', good], ['ABCDEFGH01', { ...good, uid: 'other' }], ['ABCDEFGH01', { ...good, text: '' }], ['ABCDEFGH01', { ...good, text: 'x'.repeat(1001) }], ['ABCDEFGH01', { ...good, more: 'x' }],
      ['ABCDEFGH01', { ...good, pic: 'https://example.com/x.jpg' }], ['ABCDEFGH01', { ...good, pic: `data:image/jpeg;base64,${'A'.repeat(299978)}` }], ['ABCDEFGH01', { ...good, facts: 'f'.repeat(40001) }], ['ABCDEFGH01', { ...good, text: 5 }], ['ABCDEFGH01', good, false]]) await refused(add(path, f, stamp));
    await refused(a.store.write([{ path: `reports/${code}`, gone: true }]));
    const again = await a.store.write([{ path: `reports/${code}`, fields: good, stamp: true, fresh: true }]).catch(e => e.status);
    console.log(`       sending the same one twice: ${again}`);
  },
  async 'the ticket is renewed'() { const before = JSON.parse(a.all.frd_next_player); a.all.frd_next_player = JSON.stringify({ ...before, exp: 0 }); const again = createStore({ server, fetch: local, storage: { getItem: k => a.all[k] ?? null, setItem() {} } }); assert.equal((await again.signIn()).uid, before.uid); },
  async 'every kind of track is shared, found and downloaded'() {
    for (const id of Object.keys(custom)) await a.tracks.share(id);
    await a.tracks.share('owndirt');
    const mine = (await b.tracks.all()).filter(m => m.author === `Ann ${tag}`);
    assert.equal(mine.length, Object.keys(custom).length);
    for (const m of mine) { const { id, spec } = await b.tracks.fetch(m); assert.equal(b.sim.tracks.put(id, spec), undefined); }
    await refused(b.tracks.remove(mine[0].id));
    for (const m of mine) await a.tracks.remove(m.id);
    assert.ok(!(await b.tracks.all(true)).some(m => m.author === `Ann ${tag}`));
  },
};
for (const [name, f] of Object.entries(steps)) { await f(); console.log(`ok     ${name}`); }
