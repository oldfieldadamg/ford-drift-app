// A room of up to four players. The browser that opened it is the host: it gives out the numbers, says what time it is and passes everything on. Guests also connect to each other where they can, which saves their messages the way through the host.
// Nothing here knows of the game. tick() is called with every picture; nothing runs while the page is asleep.
import { createClock } from './clock.js';
import { CAR } from './packet.js';

export const MOST = 4;
const ASKS = 2, ANSWERS = 3; // first bytes of the questions after the time, beside CAR
const KNOCKS = 2, SLOWER = 5, LONG = 180; // s between two looks at the door, and after so many seconds without a guest
const REPLY = 1.2, WAITS = 90, OPENS = 15; // s between two looks for the host's answer; how long a guest waits at the door, and for the connection itself
const SILENT = 20, GREETS = 10; // s without a word until somebody counts as gone, and for a new connection to say who it is
const OLDEST = 12 * 3600e3; // ms, as in firestore.rules
const PLACES = ['lobby', 'garage', 'loads', 'drives']; // where a player is
const text = (v, most) => String(v ?? '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, most);
/** Only what belongs there, whatever a friend's browser sends. */
const clean = w => ({ name: text(w?.name, 16) || 'Friend', car: text(w?.car, 60), paint: /^#[0-9a-f]{6}$/i.test(w?.paint) ? w.paint : '', kg: +w?.kg || 0, id: text(w?.id, 20), look: w?.look && typeof w.look === 'object' && JSON.stringify(w.look).length < 1500 ? w.look : {}, at: PLACES.includes(w?.at) ? w.at : 'lobby', mic: w?.mic === true, run: +w?.run || 0 });
/** What the host decides for all. place: where in the off-road park everybody starts. run: counts the starts, 0: everybody still waits in the lobby. */
export const cleanRules = r => ({ contact: r?.contact !== false, track: typeof r?.track === 'string' && /^[a-z0-9]{1,40}$/.test(r.track) ? r.track : '', place: typeof r?.place === 'string' && /^[a-z0-9]{1,20}$/.test(r.place) ? r.place : '', weather: { sky: text(r?.weather?.sky, 12), tod: text(r?.weather?.tod, 12) }, run: Number.isInteger(r?.run) && r.run > 0 ? r.run : 0 });
const number = n => Number.isInteger(n) && n >= 0 && n < MOST;
export const WHY = {
  none: 'There is no room with this code. Ask for a new link.', version: 'Your friend plays another version of the game. Reload the page on both devices.', full: 'This room is full.', silent: 'The host did not answer. Their page has to be open and in front.',
  way: 'The two devices found each other, but no direct way between them. Try the same Wi-Fi, or the hotspot of one phone.', net: 'The server could not be reached. Check the connection.', refused: 'The server does not let rooms be opened yet.', cannot: 'This browser cannot connect to other players.',
};
const why = e => (e.why ? e : Object.assign(e, { why: e.status === 403 || e.status === 401 ? 'refused' : 'net' }));
const stop = w => Object.assign(new Error(WHY[w]), { why: w });

/**
 * meeting: from meet.js. link: createLink. ver: of the game. now(): seconds. who: { name, car, paint, kg, look, at: 'lobby', 'garage', 'loads' or 'drives', run: the start that they drive, id: only to come back as the same one }. rules: what the host begins with, see cleanRules().
 * on: { players(roster), car(buffer), line({ t, order, run }), rules(rules), over(why) }
 */
export function createRoom({ meeting, link, ver, now, who, rules: first, on, random = Math.random, today = Date.now }) {
  const self = clean({ ...who, id: who.id || Math.floor(random() * 1e9).toString(36) }), links = new Map(), late = []; // links: our connections, by the number of the other player
  let code = '', host = false, me, roster = {}, rules = cleanRules(first), clock, order = [], lined = false, looking = false, looked = -99, since = 0, seen = new Set(), over = false, mic = null, asked = 0, guests = [], extra = 0;

  /** Is player n on the track of the last start? */
  const drives = n => roster[n]?.at === 'drives' && roster[n].run === rules.run;
  const say = (l, what) => l.link.sure(JSON.stringify(what)), all = (what, but) => { for (const [n, l] of links) if (n !== but) say(l, what); };
  /** Something changed in the list of players: everybody is told. */
  function tell() { if (host) all({ is: 'players', players: roster }); on.players(roster); }
  function drop(n) {
    links.get(n)?.link.close(); links.delete(n);
    if (!host) { if (n === 0) lost(); return; }
    if (roster[n]) { roster = { ...roster }; delete roster[n]; order = order.filter(k => k !== n); tell(); }
  }
  /** A guest without the host tries to come back. */
  function lost() { if (!over) { room.close(); on.over('gone'); } }

  /** A connection to player n; n is not known yet when a guest is at the door. */
  function connect(n, opened = () => {}) {
    const l = { n, heard: now(), asked: 0, trip: undefined, way: '', born: now(), lost: 0 };
    l.link = link({
      open() { l.heard = now(); l.opened = true; setTimeout(() => l.link.way().then(w => { l.way = w; }, () => {}), 1500); opened(l); },
      fast(b) { l.heard = now(); fast(l, b); },
      sure(t) { l.heard = now(); let m; try { m = JSON.parse(t); } catch { return; } if (m && typeof m === 'object') heard(l, m); },
      hears(track) { l.track = track; },
      closed() { guests = guests.filter(g => g !== l); if (l.n !== undefined && links.get(l.n) === l) drop(l.n); },
    });
    l.link.talk?.(mic);
    return l;
  }
  function fast(l, b) {
    const kind = b.byteLength && new DataView(b).getUint8(0);
    if (kind === CAR) {
      const from = new DataView(b).getUint8(1);
      if (from === me || (l.n !== 0 || host) && from !== l.n) return; // nobody drives for somebody else; only the host passes cars on
      if (host) for (const [n, o] of links) if (n !== from) o.link.fast(b);
      if (!clock?.known) return; // how old it is can't be said yet
      if (extra) late.push({ b, due: now() + extra * (0.9 + 0.2 * random()) }); else on.car(b);
    } else if (kind === ASKS && b.byteLength === 9) {
      const a = new DataView(new ArrayBuffer(17)); a.setUint8(0, ANSWERS); a.setFloat64(1, new DataView(b).getFloat64(1)); a.setFloat64(9, clock?.time ?? 0); l.link.fast(a.buffer);
    } else if (kind === ANSWERS && b.byteLength === 17) {
      const v = new DataView(b), t = v.getFloat64(1), trip = now() - t;
      if (!(trip >= 0 && trip < 5)) return;
      l.trips = [...(l.trips || []), trip].slice(-8);
      l.trip = l.trips.reduce((a, c) => a + c, 0) / l.trips.length;
      if (!host && l.n === 0) clock.heard(t, v.getFloat64(9));
    }
  }
  function heard(l, m) {
    if (host) {
      if (m.is === 'hello' && l.n === undefined) {
        const w = clean(m.who), before = Object.keys(roster).find(n => +n && roster[n].id === w.id);
        if (m.ver !== ver) { say(l, { is: 'no', why: 'version' }); return; }
        const n = before ? +before : [1, 2, 3].find(k => !roster[k]);
        if (n === undefined) { say(l, { is: 'no', why: 'full' }); return; }
        if (before) { const old = links.get(n); links.delete(n); old?.link.close(); }
        guests = guests.filter(g => g !== l);
        l.n = n; links.set(n, l); roster = { ...roster, [n]: w };
        if (!order.includes(n)) order = [...order, n];
        say(l, { is: 'welcome', me: n, players: roster, rules });
        tell();
      } else if (l.n !== undefined && m.is === 'who') { roster = { ...roster, [l.n]: { ...clean(m.who), id: roster[l.n].id } }; tell(); }
      else if (l.n !== undefined && m.is === 'line') room.line();
      else if (l.n !== undefined && m.is === 'ring' && links.has(m.to) && m.to !== l.n) say(links.get(m.to), { is: 'ring', from: l.n, kind: m.kind, sdp: m.sdp });
      else if (m.is === 'bye') l.link.close();
      return;
    }
    if (l.n !== 0) return; // another guest: only cars come from there
    if (m.is === 'players' || m.is === 'welcome') {
      roster = Object.fromEntries(Object.entries(m.players || {}).filter(([n]) => number(+n)).map(([n, w]) => [n, clean(w)]));
      if (m.is === 'welcome' && number(m.me)) { me = m.me; rules = cleanRules(m.rules); on.rules(rules); l.welcome?.(); }
      for (const n of links.keys()) if (n && !roster[n]) { const o = links.get(n); links.delete(n); o.link.close(); }
      for (const n of Object.keys(roster).map(Number)) if (n > me && !links.has(n)) ring(n);
      on.players(roster);
    } else if (m.is === 'line' && Number.isFinite(m.t) && Array.isArray(m.order)) on.line({ t: m.t, order: m.order.filter(number), run: +m.run || 0 });
    else if (m.is === 'rules') { rules = cleanRules(m.rules); on.rules(rules); } else if (m.is === 'no') l.refused?.(m.why === 'version' ? 'version' : 'full');
    else if (m.is === 'ring' && number(m.from) && typeof m.sdp === 'string') answered(m).catch(e => console.info('No direct way', e));
    else if (m.is === 'bye') { room.close(); on.over('closed'); }
  }
  /** A guest calls another one. Without luck the host goes on passing their cars on. */
  async function ring(n) {
    const l = connect(n); links.set(n, l); l.side = true;
    try { const sdp = await l.link.offer(); say(links.get(0), { is: 'ring', to: n, kind: 'offer', sdp }); } catch (e) { console.info('No direct way', e); }
  }
  async function answered({ from, kind, sdp }) {
    if (kind === 'answer') { await links.get(from)?.link.accept(sdp); return; }
    const old = links.get(from), l = connect(from); l.side = true; links.set(from, l); old?.link.close();
    say(links.get(0), { is: 'ring', to: from, kind: 'answer', sdp: await l.link.answer(sdp) });
  }
  /** The host looks who is at the door. */
  async function look() {
    looking = true;
    try {
      for (const { id, text: slip } of await meeting.knocks(code)) {
        if (seen.has(id) || over) continue;
        seen.add(id); since = now();
        const l = connect(undefined); guests.push(l);
        l.link.answer(JSON.parse(slip).sdp).then(sdp => meeting.answer(code, id, JSON.stringify({ sdp }))).catch(e => { console.info('A guest could not be let in', e); l.link.close(); });
      }
      room.trouble = '';
    } catch (e) { console.info(e); room.trouble = why(e).why; }
    looked = now(); looking = false;
  }

  const room = {
    trouble: '',
    get code() { return code; }, get host() { return host; }, get me() { return me; }, get players() { return roster; }, get rules() { return rules; }, get order() { return order; }, get time() { return clock?.time ?? 0; }, get over() { return over; },
    /** Our microphone, or null, for everybody we are connected to. voices: theirs, [[number, track]]; who is only reached through the host is not heard. */
    talk(track) { mic = track; for (const l of links.values()) l.link.talk?.(track); },
    get voices() { return [...links].flatMap(([n, l]) => (l.opened && l.track ? [[n, l.track]] : [])); },
    /** s that are added to every message about a car, to try out what a slower connection is like. */
    get extra() { return extra; }, set extra(s) { extra = s; },
    /** Our connection to a player: { trip: s there and back, way, direct }; for a guest without a connection of its own the way through the host. */
    to(n) { const l = links.get(n), via = links.get(0); return l?.opened ? { trip: l.trip, way: l.way, direct: true } : { trip: via?.trip && via.trip * 2, way: via?.way || '', direct: false }; },
    async open() {
      host = true; me = 0; clock = createClock(now, true); roster = { 0: self }; order = [0]; since = now();
      try { code = await meeting.open(); } catch (e) { throw stop(why(e).why); }
      return code;
    },
    /** say(text): what is happening, for the page. Resolves when the host has let us in. */
    async join(to, tell2 = () => {}) {
      code = to; host = false; clock ||= createClock(now, false);
      let there;
      try { there = await meeting.look(code); } catch (e) { throw stop(why(e).why); }
      if (!there || today() - there.at > OLDEST) throw stop('none');
      if (there.ver !== ver) throw stop('version');
      let done, fail;
      const let_in = new Promise((a, b) => { done = a; fail = b; });
      let_in.catch(() => {});
      const l = connect(0, () => say(l, { is: 'hello', who: self, ver }));
      links.set(0, l); l.welcome = done; l.refused = w => fail(stop(w));
      try {
        tell2('Looking for a way');
        const sdp = await l.link.offer(), id = await meeting.knock(code, JSON.stringify({ sdp }));
        tell2('Waiting for the host');
        let answer;
        for (const from = now(); !answer;) {
          if (over) throw stop('silent');
          if (now() - from > WAITS) { meeting.leave(code, id); throw stop('silent'); }
          await new Promise(r => { setTimeout(r, REPLY * 1000); });
          try { answer = await meeting.reply(code, id); } catch (e) { if (e.status) throw e; }
        }
        tell2('Connecting');
        await l.link.accept(JSON.parse(answer).sdp);
        setTimeout(() => fail(stop('way')), OPENS * 1000);
        await let_in;
      } catch (e) { links.delete(0); l.link.close(); throw stop(why(e).why); }
      return me;
    },
    /** With every picture. */
    tick() {
      if (over) return;
      const t = now();
      for (let i = 0; i < late.length;) if (late[i].due <= t) on.car(late.splice(i, 1)[0].b); else i++;
      for (const l of links.values()) if (l.opened && t - l.asked > ((l.trips?.length || 0) < 6 ? 0.15 : 1)) { l.asked = t; const q = new DataView(new ArrayBuffer(9)); q.setUint8(0, ASKS); q.setFloat64(1, t); l.link.fast(q.buffer); }
      if (t - asked > 1) {
        const slept = t - asked > 5; asked = t;
        for (const [n, l] of [...links]) if (slept) l.heard = t; else if (t - l.heard > SILENT) { if (l.side) { if (l.opened) { links.delete(n); l.link.close(); } } else if (host || roster[me]) drop(n); } // after a sleep of our own their messages come in first
        for (const g of guests) if (t - g.born > OPENS + GREETS + 5) g.link.close();
      }
      if (host && code && !looking && t - looked > (t - since > LONG || Object.keys(roster).length === MOST ? SLOWER : KNOCKS)) look();
    },
    /** Not before this device knows the room's time: what it sent would seem minutes old. */
    car(buffer) { if (!clock?.known) return; for (const l of links.values()) if (l.opened) l.link.fast(buffer); },
    drives,
    /** Everybody who drives to the start, the next one in front each time. wait: s until GO. same: in the order of the last time, because somebody has come in. */
    line(wait = 4, same = false) {
      if (!host) { say(links.get(0), { is: 'line' }); return; }
      order = order.filter(n => roster[n]);
      const train = () => order.filter(drives), turn = () => { order = [...order.slice(1), order[0]]; }, first = train()[0];
      if (!train().length) return;
      if (lined && !same && train().length > 1) do turn(); while (train()[0] === first);
      lined = true;
      const what = { t: clock.time + wait, order: train(), run: rules.run };
      all({ is: 'line', ...what });
      on.line(what);
    },
    /** The host decides something: { contact, track, weather }. */
    rule(change) { if (!host) return; rules = cleanRules({ ...rules, ...change }); all({ is: 'rules', rules }); on.rules(rules); },
    /** The host sends everybody onto the track, also from one track to another. */
    start(change) { room.rule({ ...change, run: rules.run + 1 }); },
    /** Our name or car is another one. */
    am(w) { Object.assign(self, clean({ ...w, id: self.id })); if (host) { roster = { ...roster, 0: self }; tell(); } else if (links.get(0)?.opened) say(links.get(0), { is: 'who', who: self }); },
    close() {
      if (over) return;
      if (links.size) all({ is: 'bye' });
      over = true;
      const list = [...links.values(), ...guests]; links.clear();
      setTimeout(() => { for (const l of list) l.link.close(); }, 300); // the goodbye goes out first
      if (host && code) meeting.close(code);
    },
  };
  return room;
}
