// How the browsers of a room find each other: through the database that the online boards are on too. Nothing of the driving goes there, and what the browsers say to each other here is deleted as soon as it is read.
// A guest leaves a slip (its offer, see link.js) under the room's code, the host picks it up and leaves an answer. firebase/firestore.rules let only these two read them.
const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O and U, which are easily misread
const LONG = 6, TRIES = 5;

const signs = (n, random) => [...random(n)].map(b => SIGNS[b % 32]).join('');
const chance = n => crypto.getRandomValues(new Uint8Array(n));
/** The code in what somebody typed or pasted, also a whole link, or ''. */
export function roomIn(text) {
  const t = String(text ?? ''), c = (t.match(/[#?&]room=([^&#\s]+)/)?.[1] ?? t).toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  return c.length === LONG && [...c].every(s => SIGNS.includes(s)) ? c : '';
}

/** store: from online/store.js. ver: of the game, so that only the same version meets. */
export function createMeeting({ store, ver, random = chance }) {
  const gone = async writes => { try { await store.write(writes.map(path => ({ path, gone: true }))); } catch (e) { console.info('Not tidied up', e); } };
  return {
    /** A new room. Resolves to its code. */
    async open() {
      const { uid } = await store.signIn();
      for (let k = 1; ; k++) {
        const code = signs(LONG, random);
        try { await store.write([{ path: `rooms/${code}`, fields: { uid, ver }, stamp: true, fresh: true }]); return code; } catch (e) { if (e.status !== 409 || k === TRIES) throw e; } // taken
      }
    },
    /** For the host: [{ id, text }] of guests at the door. */
    knocks: code => store.list(`rooms/${code}/joins`, { by: 'at', most: 8, asMe: true }),
    /** Takes the guest's slip away and leaves the answer. */
    answer: (code, id, text) => store.write([{ path: `rooms/${code}/answers/${id}`, fields: { text }, stamp: true, fresh: true }, { path: `rooms/${code}/joins/${id}`, gone: true }]),
    close: code => gone([`rooms/${code}`]),

    /** For a guest: the room { ver, at }, or null when there is none. */
    look: code => store.get(`rooms/${code}`),
    /** Resolves to the id of the slip. */
    async knock(code, text) {
      const id = `${(await store.signIn()).uid}_${signs(4, random)}`;
      await store.write([{ path: `rooms/${code}/joins/${id}`, fields: { text }, stamp: true, fresh: true }]);
      return id;
    },
    /** The host's answer, or undefined while there is none. */
    async reply(code, id) {
      const a = await store.get(`rooms/${code}/answers/${id}`, true);
      if (a) gone([`rooms/${code}/answers/${id}`]);
      return a?.text;
    },
    /** The guest gives up before there was an answer. */
    leave: (code, id) => gone([`rooms/${code}/joins/${id}`]),
  };
}
