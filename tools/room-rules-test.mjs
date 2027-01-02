// The rooms for driving with friends (app/src/friends/meet.js) against the real rules in the local emulator: who may read and write what.
//   cd firebase && npx firebase-tools@13 emulators:start --only auth,firestore --project demo-fda
//   node tools/room-rules-test.mjs
import assert from 'node:assert/strict';
import { createMeeting, roomIn } from '../app/src/friends/meet.js';
import { emulator } from '../app/src/online/server.js';
import { createStore } from '../app/src/online/store.js';

const local = (url, init) => { assert.equal(new URL(url).hostname, '127.0.0.1'); return fetch(url, init); };
const player = () => { const all = {}, store = createStore({ server: emulator('demo-fda'), fetch: local, storage: { getItem: k => all[k] ?? null, setItem(k, v) { all[k] = v; } } }); return { store, meet: createMeeting({ store, ver: '7.2' }) }; };
const [host, guest, other] = [player(), player(), player()], offer = 'an offer, long enough', refused = f => assert.rejects(f, e => e.status === 403);
let code, id;
const steps = {
  async 'a room opens, and whoever has the code finds it'() { code = await host.meet.open(); assert.equal(roomIn(` ${code.toLowerCase()} `), code); assert.equal((await guest.meet.look(code)).ver, '7.2'); assert.equal(await guest.meet.look('ZZZZZZ'), null); },
  async 'nobody can list the rooms'() { await refused(other.store.list('rooms', { by: 'at', most: 5 })); await refused(other.store.list('rooms', { by: 'at', most: 5, asMe: true })); },
  async 'a guest knocks, and only the host sees it'() {
    assert.deepEqual(await host.meet.knocks(code), []);
    id = await guest.meet.knock(code, offer);
    assert.deepEqual((await host.meet.knocks(code)).map(k => [k.id, k.text]), [[id, offer]]);
    await refused(other.meet.knocks(code)); await refused(other.store.get(`rooms/${code}/joins/${id}`)); await refused(other.store.get(`rooms/${code}/joins/${id}`, true));
  },
  async 'only the host answers, and only that guest reads it'() {
    await refused(other.store.write([{ path: `rooms/${code}/answers/${id}`, fields: { text: offer }, stamp: true }]));
    assert.equal(await guest.meet.reply(code, id), undefined);
    await host.meet.answer(code, id, `${offer} back`);
    assert.deepEqual(await host.meet.knocks(code), [], 'the slip is gone');
    await refused(other.meet.reply(code, id)); await refused(other.store.get(`rooms/${code}/answers/${id}`));
    assert.equal(await guest.meet.reply(code, id), `${offer} back`);
    await new Promise(done => setTimeout(done, 400));
    assert.equal(await guest.meet.reply(code, id), undefined, 'and the answer too');
  },
  async 'nobody knocks as somebody else, at no room, or with too much'() {
    const { uid } = await guest.store.signIn(), slip = (path, fields, more) => other.store.write([{ path, fields, stamp: true, ...more }]), mine = (await other.store.signIn()).uid;
    await refused(slip(`rooms/${code}/joins/${uid}_ABCD`, { text: offer }));
    await refused(slip(`rooms/YYYYYY/joins/${mine}_ABCD`, { text: offer }));
    await refused(slip(`rooms/${code}/joins/${mine}_ABCD`, { text: 'x'.repeat(12001) }));
    await refused(slip(`rooms/${code}/joins/${mine}_ABCD`, { text: offer, more: 'x' }));
    await refused(slip(`rooms/${code}/joins/${mine}_ABCD`, { text: offer }, { stamp: false }));
  },
  async 'nobody takes over or closes the room of somebody else'() {
    const { uid } = await other.store.signIn();
    await refused(other.store.write([{ path: `rooms/${code}`, fields: { uid, ver: '7.2' }, stamp: true }]));
    await refused(other.store.write([{ path: `rooms/${code}`, gone: true }]));
    await refused(other.store.write([{ path: 'rooms/abc', fields: { uid, ver: '7.2' }, stamp: true }]));
  },
  async 'a closed room is gone'() { await host.meet.close(code); assert.equal(await guest.meet.look(code), null); await refused(guest.meet.knock(code, offer)); },
};
let bad = 0;
for (const [name, f] of Object.entries(steps)) try { await f(); console.log('OK  ', name); } catch (e) { bad++; console.log('FAIL', name, e); }
console.log(bad ? `${bad} FAILED` : 'all pass');
process.exitCode = bad ? 1 : 0;
