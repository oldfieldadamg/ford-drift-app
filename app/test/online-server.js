// A made-up server for the online parts: sign-in and database in memory, with the rules of firebase/firestore.rules that matter here. For the tests and tools/drive-next.mjs; no request leaves the computer.
import fs from 'node:fs';

const okName = n => typeof n === 'string' && /^[A-Za-z0-9][A-Za-z0-9 _-]{1,14}[A-Za-z0-9]$/.test(n), value = x => x.stringValue ?? (x.integerValue != null ? Number(x.integerValue) : x.doubleValue ?? Date.parse(x.timestampValue));
const only = (o, names, need = names) => Object.keys(o).every(k => names.includes(k)) && need.every(k => k in o), text = (v, most, least = 0) => typeof v === 'string' && v.length <= most && v.length >= least;
const ID = 'made-up', ROOT = `projects/${ID}/databases/(default)/documents`;
// Seasons, boards and the limits for results come from the rules themselves, so that both always say the same.
const RULES = fs.readFileSync(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8'), found = re => { const m = RULES.match(re); if (!m) throw new Error(`firestore.rules has changed, and this file cannot find ${re}`); return m; };
const BOARD = new RegExp(found(/board\.matches\('([^']+)'\)/)[1]), OPEN = new RegExp(found(/season\.matches\('([^']+)'\)/)[1]);
const [, listed, OTHER] = found(/return \{([^}]+)\}\.get\(track, (\d+)\)/), FASTEST = Object.fromEntries([...listed.matchAll(/'(\w+)': ([\d.]+)/g)].map(([, id, s]) => [id, +s]));
const [, STAGE, JUMPS, POINTS] = found(/'stage' \? (\d+) : int\(long\) \* \(track == 'offroad' \? (\d+) : (\d+)\)/).map(Number), [, QUARTER, EIGHTH] = found(/p\[1\] == '1320' \? (\d+) : (\d+)\)/).map(Number);
export const openSeason = s => OPEN.test(s);
/** May this result be on this board? */
export function possible(board, v) {
  const [kind, track, long] = board.split('~');
  if (!BOARD.test(board) || !(v >= 1)) return false;
  if (kind === 'drift') return v <= (long === 'stage' ? STAGE : long * (track === 'offroad' ? JUMPS : POINTS));
  return v <= 36000 && v >= (kind === 'drag' ? (track === '1320' ? QUARTER : EIGHTH) : (FASTEST[track] ?? +OTHER) * (kind === 'lap' || long === 'stage' ? 1 : long));
}

/** season: the only one that may be written. at: its address, for a page; without it use fetch. */
export function createServer({ season = 'v0.0', at = 'http://online.test', today = 1.7e12 } = {}) {
  const docs = new Map(), log = []; // docs: path -> { fields as sent, at }
  let players = 0, clock = today, broken = null, expired = false;
  const plain = path => { const d = docs.get(path); return d && Object.fromEntries(Object.entries(d).map(([k, x]) => [k, value(x)])); };
  const doc = path => ({ name: `${ROOT}/${path}`, fields: docs.get(path) });

  function may(w, me, all) {
    const path = (w.delete || w.update.name).slice(ROOT.length + 1), [kind, id] = path.split('/'), old = plain(path);
    if (!me) return false;
    if (kind === 'rooms') { // docs/friends.md
      const [, , slips, one] = path.split('/'), hosts = plain(`rooms/${id}`)?.uid === me, own = one?.startsWith(`${me}_`);
      if (w.delete) return slips ? own || hosts : old?.uid === me;
      const stamped = w.updateTransforms?.some(t => t.fieldPath === 'at');
      if (!slips) return !old && /^[0-9A-HJKMNP-TV-Z]{6}$/.test(id) && stamped && value(w.update.fields.uid) === me;
      return !old && stamped && docs.has(`rooms/${id}`) && (slips === 'joins' ? own : hosts) && text(value(w.update.fields.text), 12000, 10);
    }
    if (w.delete) return ['names', 'tracks', 'trackData'].includes(kind) && old?.uid === me;
    const stamp = w.updateTransforms?.some(t => t.fieldPath === 'at' && t.setToServerValue === 'REQUEST_TIME'), d = { ...Object.fromEntries(Object.entries(w.update.fields).map(([k, x]) => [k, value(x)])), ...(stamp && { at: clock }) };
    const mine = n => text(n, 16, 3) && plain(`names/${n.toLowerCase()}`)?.uid === me;
    if (kind === 'names') return !old && only(d, ['uid', 'name']) && d.uid === me && okName(d.name) && d.name.toLowerCase() === id;
    if (kind === 'tracks' || kind === 'trackData') {
      if (!id.startsWith(`${me}_`) || (old && old.uid !== me) || d.uid !== me) return false;
      if (kind === 'trackData') return (docs.has(`tracks/${id}`) || all.some(o => o.update?.name === `${ROOT}/tracks/${id}`)) && only(d, ['uid', 'data']) && text(d.data, 800000, 10);
      return only(d, ['uid', 'author', 'name', 'type', 'theme', 'surf', 'tags', 'stars', 'len', 'pv', 'ver', 'at'], ['uid', 'author', 'name', 'type', 'pv', 'at']) && mine(d.author) && text(d.name, 40, 1) && ['circuit', 'stage'].includes(d.type) && text(d.theme, 20) && text(d.surf, 12) && text(d.tags, 40)
        && [1, 2, 3].includes(d.stars) && d.len >= 0 && d.len <= 1e6 && text(d.ver, 10) && text(d.pv, 8000);
    }
    if (kind === 'reports') return !old && /^[0-9A-HJKMNP-TV-Z]{10}$/.test(id) && only(d, ['uid', 'text', 'ver', 'facts', 'trail', 'pic', 'at'], ['uid', 'text', 'ver', 'facts', 'trail', 'at']) && d.uid === me && text(d.text, 1000, 1) && text(d.ver, 20)
      && text(d.facts, 40000) && text(d.trail, 40000) && (d.pic === undefined || text(d.pic, 300000) && d.pic.startsWith('data:image/jpeg;base64,'));
    const [, s, , board, , uid] = path.split('/'), points = board?.startsWith('drift~');
    if (kind !== 'seasons' || s !== season || uid !== me ) return false;
    return only(d, ['name', 'car', 'v', 'x', 'at'], ['name', 'car', 'v', 'at']) && mine(d.name) && text(d.car, 40) && (d.x === undefined || text(d.x, 60)) && typeof d.v === 'number' && possible(board, d.v)
      && (!old || (points ? d.v > old.v : d.v < old.v));
  }
  function query(parent, q) {
    const start = `${parent ? `${parent}/` : ''}${q.from[0].collectionId}/`, w = q.where?.fieldFilter, o = q.orderBy?.[0], by = o?.direction === 'DESCENDING' ? -1 : 1;
    let found = [...docs.keys()].filter(p => p.startsWith(start) && !p.slice(start.length).includes('/'));
    if (w) found = found.filter(p => { const a = plain(p)[w.field.fieldPath], b = value(w.value); return w.op === 'LESS_THAN' ? a < b : a > b; });
    if (o) found.sort((a, b) => by * (plain(a)[o.field.fieldPath] - plain(b)[o.field.fieldPath]));
    return found.slice(0, q.limit ?? Infinity);
  }
  /** Returns [status, answer]. */
  function answer(url, init) {
    const path = decodeURIComponent(new URL(url).pathname), headers = Object.fromEntries(Object.entries(init.headers || {}).map(([k, v]) => [k.toLowerCase(), v])), me = headers.authorization?.match(/^Bearer id-(.+)$/)?.[1];
    log.push({ url, method: init.method || 'GET', headers, body: init.body });
    clock += 1000;
    if (broken) return [broken, { error: { message: 'made up' } }];
    const enter = uid => ({ uid, id: `id-${uid}`, rt: `rt-${uid}` });
    if (path === '/auth/accounts:signUp') { const p = enter(`player${++players}`); return [200, { localId: p.uid, idToken: p.id, refreshToken: p.rt, expiresIn: '3600' }]; }
    if (path === '/token/token') { const uid = new URLSearchParams(init.body).get('refresh_token').replace(/^rt-/, ''); if (uid === 'gone') return [400, { error: { code: 400, message: 'USER_NOT_FOUND', status: 'INVALID_ARGUMENT' } }]; const p = enter(uid); return [200, { user_id: uid, id_token: p.id, refresh_token: p.rt, expires_in: '3600' }]; }
    const [, inside, verb] = path.match(/^\/store\/projects\/made-up\/databases\/\(default\)\/documents\/?([^:]*)(?::(\w+))?$/) || [], body = init.body && JSON.parse(init.body);
    if (inside === undefined) return [404, {}];
    const slip = inside.match(/^rooms\/(\w+)\/(joins|answers)(?:\/(.+))?$/) || (verb === 'runQuery' && inside.startsWith('rooms/') && [0, inside.split('/')[1], 'joins']);
    if (slip && !(me && (slip[2] === 'answers' ? slip[3]?.startsWith(`${me}_`) : plain(`rooms/${slip[1]}`)?.uid === me)) && verb !== 'commit') return [403, { error: { message: 'refused' } }];
    if (!verb) return docs.has(inside) ? [200, doc(inside)] : [404, {}];
    if (inside === '' && /^run/.test(verb) && (body.structuredQuery || body.structuredAggregationQuery.structuredQuery).from[0].collectionId === 'reports') return [403, { error: { message: 'refused' } }];
    if (verb === 'runQuery') { const found = query(inside, body.structuredQuery); return [200, found.length ? found.map(p => ({ document: doc(p) })) : [{ readTime: '' }]]; }
    if (verb === 'runAggregationQuery') return [200, [{ result: { aggregateFields: { n: { integerValue: String(query(inside, body.structuredAggregationQuery.structuredQuery).length) } } } }]];
    if (verb !== 'commit') return [404, {}];
    if (expired) { expired = false; return [401, { error: { code: 401, status: 'UNAUTHENTICATED' } }]; }
    for (const w of body.writes) if (!may(w, me, body.writes)) return [403, { error: { message: 'refused' } }];
    for (const w of body.writes) { if (w.delete) docs.delete(w.delete.slice(ROOT.length + 1)); else docs.set(w.update.name.slice(ROOT.length + 1), { ...w.update.fields, ...(w.updateTransforms && { at: { timestampValue: new Date(clock).toISOString() } }) }); }
    return [200, {}];
  }
  const server = {
    address: { apiKey: 'x', projectId: ID, auth: `${at}/auth`, token: `${at}/token`, store: `${at}/store` },
    log, answer, get: plain, paths: () => [...docs.keys()],
    /** Puts an entry there without any rules. */
    put(path, fields) { docs.set(path, Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, k === 'at' ? { timestampValue: new Date(v).toISOString() } : typeof v === 'string' ? { stringValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }]))); },
    /** Every answer is this status from now on; null: it works again. */
    fail(status) { broken = status; },
    /** The next ticket that is shown has run out. */
    expire() { expired = true; },
    async fetch(url, init = {}) { const [status, body] = answer(url, init); return new Response(JSON.stringify(body), { status }); },
  };
  return server;
}
