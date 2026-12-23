// Sends bug reports. The rules of the database (firebase/firestore.rules): anybody may add one, nobody can list them, and one can only be read by somebody who has its code.
import { words } from '../online/words.js';

const KEY = 'frd_next_report', TRIES = 3, WAITING = 3; // reports that wait in this browser
const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O and U, which are easily misread
export const MOST = 1000; // characters of the player's text

/** Ten signs: too many to guess. */
export const newCode = (random = n => crypto.getRandomValues(new Uint8Array(n))) => [...random(10)].map(b => SIGNS[b % 32]).join('');
/** As the player sees it. */
export const spoken = code => `${code.slice(0, 5)}-${code.slice(5)}`;
/** The code in what somebody typed or pasted, or ''. */
export const codeIn = text => { const c = String(text).toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0'); return c.length === 10 && [...c].every(s => SIGNS.includes(s)) ? c : ''; };
/** The player's text keeps its lines. */
export const tidy = text => String(text ?? '').split(/\r?\n/).map(l => words(l, MOST)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MOST).replace(/[\ud800-\udbff]$/, '');

/** store: from online/store.js. storage: localStorage, or nothing. */
export function createPost({ store, storage }) {
  const read = () => { try { const l = JSON.parse(storage.getItem(KEY)); return Array.isArray(l) ? l.filter(r => r?.code && r.fields?.text) : []; } catch { return []; } };
  const write = list => { try { if (list.length) storage.setItem(KEY, JSON.stringify(list)); else storage.removeItem(KEY); return true; } catch { return false; } };
  const forget = code => write(read().filter(r => r.code !== code));
  /** The picture is the first thing to go when the storage is full: the player's progress needs the room. */
  function keep(r) {
    const others = read().filter(o => o.code !== r.code).slice(1 - WAITING), { pic, ...light } = r.fields;
    return write([...others, r]) || write([...others, { ...r, fields: light }]);
  }
  /** Could it work another time? */
  const later = e => ![400, 403].includes(e.status);
  async function put({ code, fields }) {
    const { uid } = await store.signIn();
    try { await store.write([{ path: `reports/${code}`, fields: { uid, ...fields }, stamp: true, fresh: true }]); } catch (e) {
      if (e.status !== 409) throw e; // it is there already: only the answer got lost last time
    }
  }
  let busy;
  return {
    get count() { return read().length; },
    /** fields: { text, ver, facts, trail, pic }, all text. Resolves to { code, how: 'sent' | 'later' | 'refused', why }. */
    async send(fields) {
      const r = { code: newCode(), fields };
      try { await put(r); return { code: r.code, how: 'sent' }; } catch (e) {
        console.info(e);
        return { code: r.code, how: later(e) && keep(r) ? 'later' : 'refused', why: e.message };
      }
    },
    /** Sends what waits, until one does not work. Never throws. */
    resend() {
      busy ||= (async () => {
        for (const r of read()) try { await put(r); forget(r.code); } catch (e) {
          if (later(e)) return;
          const tries = (r.tries || 0) + 1;
          if (tries < TRIES) write(read().map(o => (o.code === r.code ? { ...o, tries } : o))); else forget(r.code);
        }
      })().finally(() => { busy = undefined; });
      return busy;
    },
  };
}
