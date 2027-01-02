// Driving with friends: joins the room (room.js, or alone.js without friends) to the game. Loaded when it is opened; door.js stands in for it. How it all works: docs/friends.md.
import { CARS } from '../core/choose.js';
import { carFits } from '../core/sides.js';
import { NUMBER } from '../core/version.js';
import { reportServer } from '../online/server.js';
import { createStore } from '../online/store.js';
import { tidy } from '../online/names.js';
import { spoken } from '../report/post.js';
import { createFrameMeter } from '../ui/frame-rate.js';
import { createAlone } from './alone.js';
import { createCars } from './cars.js';
import { comeIn, lineUp, stepBack } from './lineup.js';
import { canLink, createLink } from './link.js';
import { createMeeting, roomIn } from './meet.js';
import { friendsPage } from './page.js';
import { MOST, createRoom } from './room.js';
import { createTags } from './tags.js';

const TRACK = 'motorland', WEATHER = { sky: 'clear', tod: 'day' };
const SEND = 4, RESTS = 0.25, TURNS = 0.06, JUMP = 0.15; // steps between two messages; s between two while the run waits; share of the difference to the room's time that is made up in a picture; s from which on it is made up at once
const DELAYS = [0, 50, 100, 150]; // ms on top, to try out what a slower connection is like
const AGAIN = 3; // times that a guest tries to come back by itself
const PROTOCOL = `${NUMBER}-1`; // only the same version meets. The number behind the - goes up when the messages change
const mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), part = (l, k) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)] ?? 0;

/** m, from main.js: { sim, run, paused, shown, lent, choice, storage, panel, menu, hud, rivals, renderer, report(what), open(want), tapped(), toMenu(), pause(on), pickCar(id), changed(), failed(error) }. */
export function createGame(m) {
  const now = () => performance.now() / 1000, server = reportServer(location, m.storage), tags = createTags(document.body);
  const meeting = server && createMeeting({ ver: PROTOCOL, store: createStore({ server, fetch: (...a) => fetch(...a), storage: m.storage }) });
  let room, cars, page, who, kept, time = 0, steps = 0, rested = 0, line, began = 0, hits = [], tries = 0, on = false, id, meter = createFrameMeter(), rate = {}, slowest = 999; // kept: what the player had picked before. time: of the room, for which our car holds. on: a run is going on

  const mine = w => { const s = m.sim; return { name: w.name, car: w.car, paint: paintOf(w.car), kg: s.params.mass, look: s.save.lookBy?.[w.car] || {}, id }; };
  const paintOf = car => m.sim.dressOf(m.sim.inner.CARS[car]).paint;
  const list = () => Object.keys(CARS).filter(c => carFits(m.sim.garage, c, 'on') && m.sim.garage.drifts(c)).map(c => [c, CARS[c]]);
  const events = {
    players(roster) {
      page?.update();
      if (!on) return;
      const before = new Map([...cars.friends].map(([n, f]) => [n, f.who.name]));
      if (!cars.set(m.sim.inner, roster)) return;
      for (const [n, f] of cars.friends) if (!before.has(n)) m.hud.note({ text: `${f.who.name} is here`, secs: 5 });
      for (const [n, name] of before) if (!cars.friends.has(n)) m.hud.note({ text: `${name} has left`, secs: 4 });
      others();
    },
    car(data) { if (on) cars.take(data, room.time); },
    line(l) { line = l; if (on) toLine(); },
    ready() { if (on) room.line(5, true); }, // somebody's car has come onto the track: all start together
    rules() { if (on) m.hud.toast({ text: room.rules.contact ? 'CONTACT ON' : 'CONTACT OFF' }); },
    over(why) {
      if (!on) return;
      if (why === 'gone' && tries < AGAIN) { back(); return; }
      ended(why === 'closed' ? 'The host has closed the room.' : 'The connection to the host is gone.');
    },
  };
  function ended(text) { if (!m.paused) m.pause(true); m.panel.show({ title: 'The room is closed', detail: text, names: ['leaveroom'] }); }
  async function back() {
    const { code } = room;
    tries++;
    m.hud.note({ text: 'The connection is gone. Trying to get it back', secs: 8 });
    const next = make();
    room = next;
    try { await next.join(code); if (room !== next) return; cars.me = next.me; events.players(next.players); tries = 0; } catch (e) { console.info(e); if (room === next && on) { if (tries < AGAIN) back(); else ended(e.message); } }
  }
  const make = () => createRoom({ meeting, link: createLink, ver: PROTOCOL, now, who, on: events });

  /** Another list of cars in the run: the picture loads what it needs. */
  function others() {
    const { bots, friends } = m.sim.state, me = room.order.indexOf(room.me), there = line?.order || [], k = there.indexOf(room.me), beside = me < 0 && k < 0 ? undefined : there[k - 1] ?? there[k + 1];
    friends.full = Math.max(0, bots.findIndex(b => b.friend === beside)); // the car next to us in the train is drawn like our own
    m.rivals.begin(m.sim, m.shown);
    m.rivals.prepare(m.sim, m.shown).catch(e => console.error(e));
  }
  /** Where the others stand now. */
  const standing = () => [...cars.friends.values()].map(f => f.o).filter(o => !o.gone);
  /** Everybody to the start: a message of the host, which comes to all at about the same time. */
  function toLine() {
    const k = line.order.indexOf(room.me), go = line.t - room.time, names = n => room.players[n]?.name || 'your friend';
    if (k < 0) return;
    time = room.time;
    lineUp(m.sim.inner, k, go);
    hits = [];
    others();
    if (m.paused) m.pause(false);
    m.hud.note({ text: k ? `Follow ${names(line.order[k - 1])}` : line.order.length > 1 ? 'You lead' : 'Ready', secs: 5 });
  }

  async function drive() {
    const { lent, choice, sim } = m, gm = sim.save.gm || {};
    kept ||= { plain: !!gm.plain, lent: { ...lent } };
    lent.car ??= sim.save.car; lent.track ??= sim.save.track; lent.wx ??= sim.save.wx;
    lent.gm = { mode: gm.mode, tandem: gm.tandem, practice: gm.practice, plain: kept.plain, ...lent.gm };
    cars = createCars(room.me);
    on = true;
    try { await m.open({ car: who.car, track: TRACK, mode: 'drift', practice: true, weather: WEATHER, friends: true }); } catch (e) { leave(true); giveBack(); m.failed(e); return; }
    who = mine(who); room.am(who); // now that the car is there, with its weight
    began = now(); slowest = 999;
    if (room.host) room.line(4.5, true); else if (line && line.t - room.time > 1) toLine(); else comeIn(m.sim.inner, room.me, standing());
    if (choice.car !== who.car) m.changed();
  }
  function giveBack() {
    if (!kept) return;
    for (const k of Object.keys(m.lent)) if (!Object.hasOwn(kept.lent, k)) delete m.lent[k];
    Object.assign(m.sim.save.gm, { plain: kept.plain });
    kept = undefined;
    m.sim.choose(m.choice);
    if (m.shown?.id !== m.choice.car) m.pickCar(m.choice.car);
  }
  function leave(quiet) { on = false; room?.close(); room = line = undefined; tags.update([], () => {}, {}); if (!quiet) { m.toMenu(); giveBack(); } }

  /** One row for each friend, for the pause panel and the results that are sent. */
  const numbers = () => [...cars.friends].map(([n, f]) => {
    const { trip, way, direct } = room.to(n), sent = f.got + f.lost;
    return { name: f.who.name, car: f.who.car, delay: Math.round(part(f.old, 0.5) * 1000), delay95: Math.round(part(f.old, 0.95) * 1000), trip: trip === undefined ? undefined : Math.round(trip * 1000), way: direct ? way : 'through the host', lost: sent ? Math.round(f.lost / sent * 1000) / 10 : 0, offCm: Math.round(mean(f.far) / 0.1017), off95Cm: Math.round(part(f.far, 0.95) / 0.1017), turnedDeg: Math.round(mean(f.turned) * 573) / 10, fps: f.ahead.last?.fps };
  });
  async function result() {
    const facts = { players: Object.keys(room.players).length, host: room.host, alone: !!room.alone, contact: room.rules.contact, added: room.extra * 1000, secs: Math.round(now() - began), fps: rate.fps, slowest: slowest === 999 ? undefined : slowest, hits: hits.slice(-20), friends: numbers().map(({ name, ...rest }) => rest) };
    return m.report({ text: `Test with friends: ${facts.players} players${facts.alone ? ', made up' : ''}, ${facts.friends.map(f => `${f.delay} ms`).join(', ')}`, more: { friends: facts } });
  }

  const game = {
    get on() { return on; }, get room() { return room; }, get cars() { return cars; }, numbers, get rate() { return rate; }, result,
    /** The page. code: from a link. */
    async show(code = '') {
      if (page?.open) { if (!code) return; page.close(); }
      if (on && code && room.code !== code) leave();
      const { sim } = m, all = list(), stop = e => { throw e; };
      id ||= Math.floor(Math.random() * 1e9).toString(36);
      page = friendsPage({
        name: tidy(sim.save.driver) || '', car: all.some(([c]) => c === m.choice.car) ? m.choice.car : 'mustang', cars: all, code, online: !!server, can: canLink(),
        room: () => room?.code || '', players: () => Object.values(room?.players || {}).map(p => ({ name: p.name, car: CARS[p.car] || 'Mustang' })),
        link: c => `${location.origin}${location.pathname}#room=${c}`, share: link => navigator.share({ title: 'It\u2019s a Car Game', text: 'Drive a tandem with me:', url: link }).catch(() => {}),
        async open(w) { m.tapped(); who = mine(w); room = make(); await room.open().catch(stop); },
        async join(text, w, say) { const c = roomIn(text); if (!c) throw Object.assign(new Error('That is not a code. It has six letters and numbers.'), { why: 'typed' }); m.tapped(); who = mine(w); room = make(); await room.join(c, say); await drive(); },
        async alone(count, w) { m.tapped(); who = mine(w); room = createAlone({ count, who, now, on: events }); await drive(); },
        drive() { m.tapped(); return drive(); },
        cancel() { room?.close(); room = undefined; }, closed() { if (!on) m.menu.focusStart(); },
      });
      page.show(on && room.code);
    },
    /** A run begins, or begins again: the friends are in it from the first step. */
    join(sim) { if (!on) return; time = room.time; cars.set(sim.inner, room.players); cars.join(sim.inner); },
    /** After every physics step. */
    step(dt) {
      const { sim } = m, { state } = sim, lock = sim.lock;
      time += dt;
      if (line && state.cd > 0 && time < line.t + 1) state.cd = Math.max(1e-6, line.t - time);
      room.step?.(sim.inner, dt, time, lock);
      cars.step(sim.inner, dt, time, { lock, contact: room.rules.contact });
      for (const [n, f] of cars.friends) if (f.hit > 20 && !(now() - f.hitAt < 1)) { f.hitAt = now(); hits.push({ with: n, mph: Math.round(f.hit * 0.22) }); }
      if (++steps % SEND === 0) room.car(cars.packet(sim.inner, time, { lock, fps: rate.fps, waits: false }));
    },
    /** The player has been at the set-up or the settings: the others need the car's new weight and look. */
    changed() { const w = mine(who); if (w.kg !== who.kg || w.paint !== who.paint || JSON.stringify(w.look) !== JSON.stringify(who.look)) room.am(who = w); },
    /** RECOVER has put our car back on the road. */
    recovered() { stepBack(m.sim.inner, standing()); },
    /** With every picture, also in the menu and while something is loading. */
    frame(seconds) {
      if (!room) return;
      room.tick();
      if (!on || !m.sim.state?.friends) return;
      const off = room.time - time;
      time = Math.abs(off) > JUMP ? room.time : time + off * TURNS;
      if (!m.paused) { const r = meter.frame(seconds); if (r) { rate = r; if (now() - began > 6) slowest = Math.min(slowest, r.low); } return; }
      rested += seconds;
      if (rested > RESTS) { rested = 0; room.car(cars.packet(m.sim.inner, time, { lock: m.sim.lock, fps: 0, waits: true })); }
    },
    /** After a picture of the run. at: our car's pose. */
    draw(at) {
      tags.update([...cars.friends].map(([n, { o, who: w, old }]) => ({ n, name: w.name, paint: w.paint, ms: old.length ? part(old.slice(-60), 0.5) * 1000 : undefined, x: o.x, y: o.y, z: o.gh || at.z || 0, gone: o.gone })), m.renderer.place, at);
    },
    /** What the pause panel has in place of a usual run's. */
    get panel() {
      return {
        facts: [[room.alone ? 'Made-up friends' : `Room ${room.code}`, `${Object.keys(room.players).length} of ${MOST} players`], ...(rate.fps ? [['Pictures a second', `${rate.fps}, slowest ${slowest === 999 ? rate.low : slowest}`]] : []), [`${who.name} (you), ${CARS[who.car]}`, ''], ...numbers().map(f => [`${f.name}, ${CARS[f.car] || CARS.mustang}`, f.delay || f.trip ? `${f.delay} ms, ${f.offCm} cm off, ${f.way || 'connected'}` : 'not driving yet'])],
        names: ['sets', 'lineup', ...(room.alone ? [] : ['invite']), ...(room.host ? ['contact'] : []), 'delay', 'sendresult'], leave: ['leaveroom'],
        labels: { lineup: 'LINE UP', invite: 'INVITE', contact: `CONTACT: ${room.rules.contact ? 'ON' : 'OFF'}`, delay: `ADDED DELAY: ${Math.round(room.extra * 1000)} MS`, sendresult: 'SEND RESULT', leaveroom: 'LEAVE THE ROOM' },
      };
    },
    press: {
      lineup() { m.tapped(); room.line(); if (!room.host) m.hud.toast({ text: 'ASKED THE HOST' }); },
      invite() { game.show(); },
      contact() { room.contact(!room.rules.contact); m.panel.label('contact', `CONTACT: ${room.rules.contact ? 'ON' : 'OFF'}`); },
      delay() { const ms = Math.round(room.extra * 1000), next = DELAYS[(DELAYS.indexOf(ms) + 1) % DELAYS.length]; room.extra = next / 1000; for (const f of cars.friends.values()) for (const l of [f.old, f.far, f.turned]) l.length = 0; m.panel.label('delay', `ADDED DELAY: ${next} MS`); },
      async sendresult() { m.panel.label('sendresult', 'SENDING'); const { how, code, why } = await result(); m.panel.label('sendresult', how === 'refused' ? `NOT SENT: ${why}` : `SENT. CODE ${spoken(code)}`); },
      leaveroom() { leave(); },
    },
    /** The page is being closed. */
    bye() { room?.close(); },
  };
  return game;
}
