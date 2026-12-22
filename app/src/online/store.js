// Talks to Firebase over plain HTTP: anonymous sign-in and the database (Firestore). Knows nothing of the game.
const OWN = 'frd_next_player', LIVE = 'fblTok'; // who the player is. v4.8's is read once and never written, so that the driver name stays theirs
const PATIENCE = 15000, EARLY = 120000; // milliseconds

const pack = v => (typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : { stringValue: String(v) });
const packAll = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pack(v)]));
const unpack = x => x.stringValue ?? (x.integerValue != null ? +x.integerValue : x.doubleValue != null ? +x.doubleValue : x.timestampValue != null ? Date.parse(x.timestampValue) : null);
const read = doc => ({ ...Object.fromEntries(Object.entries(doc.fields || {}).map(([k, x]) => [k, unpack(x)])), id: String(doc.name || '').split('/').pop() });

/** server: from server.js. fetch, storage (localStorage, or nothing) and now() come from outside, so that tests need no network. */
export function createStore({ server, fetch, storage, now = Date.now }) {
  const root = `projects/${server.projectId}/databases/(default)/documents`, key = `?key=${encodeURIComponent(server.apiKey)}`;
  let player, signing;

  /** status: what the server said, or 0 without a connection. */
  const fault = (text, status = 0) => Object.assign(new Error(text), { status });
  async function ask(url, body, headers = {}) {
    const init = body === undefined ? { headers } : { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) };
    let r;
    try { r = await fetch(url + key, { ...init, signal: AbortSignal.timeout?.(PATIENCE) }); } catch { throw fault('there is no connection to the server'); }
    if (r.ok) return r.json().catch(() => { throw fault('the server\u2019s answer was cut off'); });
    throw fault(r.status === 429 ? 'too many players are asking right now. Try again later' : r.status === 403 ? 'the server refused it' : `the server did not accept it (${r.status})`, r.status);
  }
  const stored = name => { try { const t = JSON.parse(storage.getItem(name)); return t?.pid === server.projectId && t.uid && t.rt ? t : undefined; } catch { return undefined; } };
  const known = () => (player ||= stored(OWN) || stored(LIVE));
  const keep = (uid, id, rt, secs) => {
    player = { uid, id, rt, exp: now() + (+secs || 3600) * 1000, pid: server.projectId };
    try { storage.setItem(OWN, JSON.stringify(player)); } catch { /* blocked: a new player next time */ }
    return player;
  };
  async function enter() {
    const t = known();
    if (t?.exp > now() + EARLY) return t;
    if (t) {
      try {
        const j = await ask(`${server.token}/token`, `grant_type=refresh_token&refresh_token=${encodeURIComponent(t.rt)}`, { 'Content-Type': 'application/x-www-form-urlencoded' });
        return keep(j.user_id, j.id_token, j.refresh_token, j.expires_in);
      } catch (e) { if (e.status !== 400) throw e; } // 400: the server does not know this player any more. Anything else passes, and the name must not get lost over it
    }
    const j = await ask(`${server.auth}/accounts:signUp`, { returnSecureToken: true });
    return keep(j.localId, j.idToken, j.refreshToken, j.expiresIn);
  }
  /** { uid, id: the ticket for writing }. One id per device; it is made at the first need. */
  function signIn() { signing ||= enter().finally(() => { signing = undefined; }); return signing; }

  const url = path => `${server.store}/${root}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const split = path => { const at = path.lastIndexOf('/'); return at < 0 ? ['', path] : [`/${path.slice(0, at)}`, path.slice(at + 1)]; };
  const question = (path, { by, down, most, where }) => ({
    from: [{ collectionId: split(path)[1] }], ...(where && { where: { fieldFilter: { field: { fieldPath: where[0] }, op: where[1], value: pack(where[2]) } } }),
    ...(by && { orderBy: [{ field: { fieldPath: by }, direction: down ? 'DESCENDING' : 'ASCENDING' }], limit: most }),
  });
  return {
    projectId: server.projectId, signIn,
    /** Who the player is, if that is known already. */
    get uid() { return known()?.uid || ''; },
    /** One entry with its id, or null when there is none. */
    async get(path) { try { return read(await ask(url(path))); } catch (e) { if (e.status === 404) return null; throw e; } },
    /** The first entries of a list: { by: field, down: largest first, most: how many }. */
    async list(path, how) { return (await ask(`${server.store}/${root}${split(path)[0]}:runQuery`, { structuredQuery: question(path, how) })).filter(x => x.document).map(x => read(x.document)); },
    /** How many entries there are where [field, 'LESS_THAN' or 'GREATER_THAN', value]. */
    async count(path, where) {
      const [a] = await ask(`${server.store}/${root}${split(path)[0]}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: question(path, { where }), aggregations: [{ alias: 'n', count: {} }] } });
      return +a.result.aggregateFields.n.integerValue;
    },
    /** All or nothing. writes: [{ path, fields, stamp: add the time as `at`, fresh: it must not exist yet }] or [{ path, gone: true }]. */
    async write(writes) {
      const { id } = await signIn();
      await ask(`${server.store}/${root}:commit`, { writes: writes.map(w => (w.gone ? { delete: `${root}/${w.path}` } : {
        update: { name: `${root}/${w.path}`, fields: packAll(w.fields) }, ...(w.stamp && { updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }), ...(w.fresh && { currentDocument: { exists: false } }),
      })) }, { Authorization: `Bearer ${id}` });
    },
  };
}
