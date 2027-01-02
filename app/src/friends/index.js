// Driving with friends: joins the room (room.js, or alone.js without friends) to the game. Loaded when it is opened; door.js stands in for it. How it all works: docs/friends.md.
import { CARS, HOME, TRACKS, isDirt, modesFor } from '../core/choose.js';
import { carFits, listedFor } from '../core/sides.js';
import { NUMBER } from '../core/version.js';
import { reportServer } from '../online/server.js';
import { createStore } from '../online/store.js';
import { PLACES } from '../physics/park-door.js';
import { V26_SKY, V26_TOD } from '../physics/weather.js';
import { tidy } from '../online/names.js';
import { spoken } from '../report/post.js';
import { createFrameMeter } from '../ui/frame-rate.js';
import { createAlone } from './alone.js';
import { createCars } from './cars.js';
import { comeIn, goTo, lineUp, stepBack } from './lineup.js';
import { canLink, createLink } from './link.js';
import { createMeeting, roomIn } from './meet.js';
import { friendsPage } from './page.js';
import { MOST, createRoom } from './room.js';
import { createTags } from './tags.js';
import { createVoice } from './voice.js';

const WEATHER = { sky: 'clear', tod: 'day' }, OFF_HERE = ['park', 'proving', 'offroad', 'dirttest'], ON_HERE = Object.keys(TRACKS).filter(t => modesFor(t).includes('tandem') && listedFor(t, 'practice', 'on')); // OFF_HERE: free roam for trucks, without line-up or clock. ON_HERE: the courses of Drift, where the tandem car can drive too
const TRACKS_HERE = [...ON_HERE, ...OFF_HERE], FIRST = { on: 'mustang', off: 'ford_bronco_4dr_2022' };
const SEND = 4, RESTS = 0.25, TURNS = 0.06, JUMP = 0.15; // steps between two messages; s between two while the run waits; share of the difference to the room's time that is made up in a picture; s from which on it is made up at once
const SLOWEST = 25, HOLDS = 40; // s that the others wait for somebody whose track is still loading; s after which a car may drive without the host's word
const DELAYS = [0, 50, 100, 150]; // ms on top, to try out what a slower connection is like
const AGAIN = 3; // times that a guest tries to come back by itself
const PROTOCOL = `${NUMBER}-3`; // only the same version meets. The number behind the - goes up when the messages change
const mean = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), part = (l, k) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * k)] ?? 0;

/** m, from main.js: { sim, run, paused, shown, lent, choice, storage, panel, menu, hud, rivals, renderer, report(what), open(want), tapped(), toMenu(page), pause(on), pickCar(id), changed(), failed(error) }. */
export function createGame(m) {
  const now = () => performance.now() / 1000, server = reportServer(location, m.storage), tags = createTags(document.body);
  const meeting = server && createMeeting({ ver: PROTOCOL, store: createStore({ server, fetch: (...a) => fetch(...a), storage: m.storage }) });
  const voice = createVoice({ changed: () => talks(), failed(text) { if (page?.open) page.warn(text); else m.hud.note({ text, secs: 7 }); } });
  let room, cars, page, who, kept, time = 0, steps = 0, rested = 0, line, began = 0, hits = [], tries = 0, id, meter = createFrameMeter(), rate = {}, slowest = 999; // kept: what the player had picked before. time: of the room, for which our car holds
  let on = false, loads = false, run = 0, wanted = false, coming, held = 0, lined = new Set(), fresh, closed; // closed: why the room has ended while our track was loading. on: a run is going on or being loaded (loads). run: the host's start that we have followed. held: when our car began to wait for the others. lined, fresh: for the host, who has been lined up, and since when somebody has not

  /** What the others know of us. at: where we are, see room.js. */
  const mine = (w, at = w.at) => { const s = m.sim; return { name: w.name, car: w.car, paint: paintOf(w.car), kg: s.params.mass, look: s.save.lookBy?.[w.car] || {}, id, at, run, mic: voice.on }; };
  const paintOf = car => m.sim.dressOf(m.sim.inner.CARS[car]).paint;
  /** May this car drive there? Trucks and SUVs on dirt, in the park only those with a low range; in Drift every road car that drifts. */
  const suits = (car, track) => { const { garage } = m.sim; return isDirt(track) ? carFits(garage, car, 'off') && garage.allowed(track, car) === 'yes' : carFits(garage, car, 'on') && garage.drifts(car); };
  const list = track => Object.keys(CARS).filter(c => suits(c, track)).map(c => [c, CARS[c]]);
  const last = {}, side = track => (isDirt(track) ? 'off' : 'on'); // the car that we drove last on the road and off it
  /** Our car on this track: the one we have, if it may go there. */
  const carFor = (track, car = who?.car) => [car, last[side(track)], m.sim.save.sides?.[side(track)]?.car, FIRST[side(track)]].find(c => c && Object.hasOwn(CARS, c) && suits(c, track));
  function fit() { const t = trackOf(), car = carFor(t); last[side(t)] = car; if (car === who.car) return false; who.car = car; return true; }
  const rough = () => isDirt(trackOf()), choiceHere = () => ({ track: trackOf(), mode: rough() ? 'ta' : 'drift', practice: true });
  /** The microphone went on or off: the others see it. */
  function talks() { if (room) { room.talk?.(voice.track); tell(who.at); } page?.update(); if (m.paused && on) m.panel.label('voice', says()); if (on && !m.paused) m.hud.toast({ text: voice.on ? 'MICROPHONE ON' : voice.asking ? 'ASKING FOR THE MICROPHONE' : 'MICROPHONE OFF' }); }
  const says = () => `MICROPHONE: ${voice.on ? 'ON' : voice.asking ? 'ASKING' : 'OFF'}`;
  const tell = at => { who = mine(who, at); room?.am(who); };
  const trackOf = () => (TRACKS_HERE.includes(room.rules.track) ? room.rules.track : HOME);
  const placeOf = () => (PLACES.some(p => p.id === room.rules.place) ? room.rules.place : 'camp'); // only counts in the park
  const weatherOf = () => ({ sky: Object.hasOwn(V26_SKY, room.rules.weather.sky) ? room.rules.weather.sky : WEATHER.sky, tod: Object.hasOwn(V26_TOD, room.rules.weather.tod) ? room.rules.weather.tod : WEATHER.tod });
  const hostName = () => room.players[0]?.name || 'the host';
  const events = {
    players(roster) {
      page?.update(); m.menu.bar();
      if (!on || loads) return;
      const before = new Map([...cars.friends].map(([n, f]) => [n, f.who.name])), other = cars.set(m.sim.inner, roster);
      for (const [n, f] of cars.friends) if (!before.has(n)) m.hud.note({ text: `${f.who.name} is in the room`, secs: 5 });
      for (const [n, name] of before) if (!cars.friends.has(n)) m.hud.note({ text: `${name} has left`, secs: 4 });
      if (other) others();
    },
    car(data) { if (on && !loads) cars.take(data, room.time); },
    line(l) { if (l.run !== room.rules.run) return; line = l; if (on && !loads) toLine(); },
    rules(rules) {
      const before = events.contact;
      events.contact = rules.contact;
      if (rules.run > run && who?.at !== undefined) { if (on || who.at === 'lobby') { drive(); return; } } // who is in the garage comes when the car is ready
      if (on && !loads && before !== undefined && before !== rules.contact) m.hud.toast({ text: rules.contact ? 'CONTACT ON' : 'CONTACT OFF' });
      if (who && room && !on && fit() && who.at !== undefined) tell(who.at);
      page?.update(); m.menu.bar();
    },
    over(why) {
      if (why === 'gone' && tries < AGAIN) { back(); return; }
      ended(why === 'closed' ? 'The host has closed the room.' : 'The connection to the host is gone.');
    },
  };
  function ended(text) {
    if (loads) { closed = text; return; }
    if (on) { if (!m.paused) m.pause(true); m.panel.show({ title: 'The room is closed', detail: text, names: ['leaveroom'] }); return; }
    leave(true); giveBack(); page?.close();
    game.show().then(() => page.warn(text));
  }
  async function back() {
    const { code } = room;
    tries++;
    if (on) m.hud.note({ text: 'The connection is gone. Trying to get it back', secs: 8 });
    const next = make();
    room = next;
    next.talk(voice.track);
    try { await next.join(code); if (room !== next) return; if (cars) cars.me = next.me; events.players(next.players); tries = 0; } catch (e) { console.info(e); if (room === next) { if (tries < AGAIN) back(); else ended(e.message); } }
  }
  const first = () => ({ track: suits(who.car, HOME) ? HOME : 'park', weather: WEATHER }); // who comes with a truck starts with the park
  const make = () => createRoom({ meeting, link: createLink, ver: PROTOCOL, now, who, rules: first(), on: events });

  /** Another list of cars in the run: the picture loads what it needs. */
  function others() {
    const { bots, friends } = m.sim.state, me = room.order.indexOf(room.me), there = line?.order || [], k = there.indexOf(room.me), beside = me < 0 && k < 0 ? undefined : there[k - 1] ?? there[k + 1];
    friends.full = Math.max(0, bots.findIndex(b => b.friend === beside)); // the car next to us in the train is drawn like our own
    m.rivals.begin(m.sim, m.shown);
    m.rivals.prepare(m.sim, m.shown).catch(e => console.error(e));
  }
  /** Our car to player n, who is then the one drawn like our own. */
  function visit(n) {
    const f = cars?.friends.get(n), { inner } = m.sim;
    if (!f || f.o.gone) { m.hud.toast({ text: 'NOT ON THE TRACK' }); return; }
    if (inner.G.cd > 0) return;
    goTo(inner, f.o, standing());
    const { bots, friends } = m.sim.state, at = bots.indexOf(f.o);
    if (friends.full !== at) { friends.full = at; m.rivals.begin(m.sim, m.shown); m.rivals.prepare(m.sim, m.shown).catch(e => console.error(e)); }
    if (m.paused) m.pause(false);
  }
  /** Where the others stand now. */
  const standing = () => [...cars.friends.values()].map(f => f.o).filter(o => !o.gone);
  /** Everybody to the start: a message of the host, which comes to all at about the same time. */
  function toLine() {
    const k = line.order.indexOf(room.me), go = line.t - room.time, names = n => room.players[n]?.name || 'your friend';
    if (k < 0) return;
    time = room.time;
    m.sim.state.from = placeOf();
    lineUp(m.sim.inner, k, go);
    held = 0;
    hits = [];
    others();
    if (m.paused) m.pause(false);
    m.hud.note({ text: rough() ? 'Everybody is at the start' : k ? `Follow ${names(line.order[k - 1])}` : line.order.length > 1 ? 'You lead' : 'Ready', secs: 5 });
  }
  /** The host lines everybody up by itself when somebody has come onto the track, as soon as nobody is loading any more. */
  function gather() {
    if (rough()) { fresh = undefined; return; } // everybody comes and goes as they like
    const there = Object.keys(room.players).map(Number), drive = there.filter(room.drives);
    for (const n of there) if (!drive.includes(n)) lined.delete(n); // not who is gone for a moment and comes back
    if (drive.every(n => lined.has(n))) { fresh = undefined; return; }
    fresh ??= now();
    if (loading().length && now() - fresh < SLOWEST) return;
    lined = new Set([...lined, ...drive]);
    room.line(4.5, true);
  }
  /** Who is on the way to the track. */
  const loading = () => Object.entries(room.players).filter(([n, w]) => w.at === 'loads' || w.at === 'drives' && !room.drives(+n)).map(([, w]) => w.name);

  /** What the player had picked is kept, and comes back after the room. */
  function borrow() {
    const { lent, choice, sim } = m, gm = sim.save.gm || {};
    kept ||= { plain: !!gm.plain, lent: { ...lent }, choice: { ...choice } };
    lent.car ??= sim.save.car; lent.track ??= sim.save.track; lent.wx ??= sim.save.wx;
    lent.gm = { mode: gm.mode, tandem: gm.tandem, practice: gm.practice, plain: kept.plain, ...lent.gm };
  }
  function giveBack() {
    if (!kept) return;
    for (const k of Object.keys(m.lent)) if (!Object.hasOwn(kept.lent, k)) delete m.lent[k];
    Object.assign(m.sim.save.gm, { plain: kept.plain });
    Object.assign(m.choice, kept.choice);
    kept = undefined;
    m.sim.choose(m.choice);
    if (m.shown?.id !== m.choice.car) m.pickCar(m.choice.car); else m.menu.redraw();
  }
  /** Onto the track of the room, with our car as it is now. Asked for again while it loads, for example because the host has picked another track, it loads once more. */
  function drive() {
    wanted = true;
    return coming ||= (async () => { while (wanted && room) { wanted = false; await begin(); } })().finally(() => { coming = undefined; });
  }
  async function begin() {
    borrow();
    page?.close();
    ({ run } = room.rules);
    fit();
    on = loads = true;
    tell('loads');
    cars = createCars(room.me);
    try { await m.open({ car: who.car, ...choiceHere(), weather: weatherOf(), friends: true }); } catch (e) { loads = false; leave(true); giveBack(); m.failed(e); return; }
    loads = false;
    if (closed) { const text = closed; closed = undefined; wanted = false; ended(text); return; }
    if (!room || wanted) return;
    cars.set(m.sim.inner, room.players); others();
    tell('drives'); // now that the car is there, with its weight
    began = held = now(); slowest = 999;
    m.sim.state.from = placeOf();
    comeIn(m.sim.inner, room.me, standing());
    if (rough()) { held = 0; m.sim.state.cd = 0.01; if (!cars.friends.size) m.hud.note({ text: 'Nobody else is in the room yet', secs: 5 }); } else if (line?.run === run && line.t - room.time > 1) toLine();
    else { const slow = loading(); if (slow.length) m.hud.note({ text: `Waiting for ${slow.join(', ')}`, secs: SLOWEST }); }
    m.changed();
  }
  /** Out of the run, but not out of the room. */
  function pullIn(at) { on = false; line = undefined; tags.update([], () => {}, {}); tell(at); }
  function leave(quiet) { on = false; wanted = false; room?.close(); room = line = undefined; voice.close(); run = 0; lined = new Set(); tags.update([], () => {}, {}); if (!quiet) { page?.close(); m.toMenu(); giveBack(); } }
  /** The garage with everything in it, while the room stays open: car, paint, wheels, parts, set-up, settings. */
  async function toGarage() {
    borrow();
    page?.close();
    const { car } = who, was = on;
    pullIn('garage');
    Object.assign(m.choice, choiceHere()); // also the half of the game: road cars or trucks
    if (was) m.toMenu('garage'); else m.menu.show('garage');
    if (m.choice.car !== car || m.shown?.id !== car) await m.pickCar(car);
    m.menu.redraw();
  }
  /** From there back to the room, or straight onto the track if the others drive. */
  function fromGarage() {
    const { car } = m.choice, fits = suits(car, trackOf()), no = rough() ? 'That car cannot drive there' : 'That car is not for tandem';
    if (fits) who.car = last[side(trackOf())] = car;
    if (room.rules.run) { if (!fits) m.hud.note({ text: `${no}, so you keep the one before`, secs: 6 }); drive(); return; }
    tell('lobby');
    lobby(fits ? '' : `${no}. You keep the one before.`);
  }
  function lobby(text = '') { page.show(true); page.warn(text); }

  /** One row for each friend, for the pause panel and the results that are sent. */
  const numbers = () => [...cars.friends].map(([n, f]) => {
    const { trip, way, direct } = room.to(n), sent = f.got + f.lost;
    return { name: f.who.name, car: f.who.car, at: f.who.at, delay: Math.round(part(f.old, 0.5) * 1000), delay95: Math.round(part(f.old, 0.95) * 1000), trip: trip === undefined ? undefined : Math.round(trip * 1000), way: direct ? way : 'through the host', lost: sent ? Math.round(f.lost / sent * 1000) / 10 : 0, offCm: Math.round(mean(f.far) / 0.1017), off95Cm: Math.round(part(f.far, 0.95) / 0.1017), turnedDeg: Math.round(mean(f.turned) * 573) / 10, fps: f.ahead.last?.fps };
  });
  async function result() {
    const facts = { run, players: Object.keys(room.players).length, host: room.host, alone: !!room.alone, contact: room.rules.contact, added: room.extra * 1000, secs: Math.round(now() - began), fps: rate.fps, slowest: slowest === 999 ? undefined : slowest, hits: hits.slice(-20), track: room.rules.track, friends: numbers().map(({ name, ...rest }) => rest) };
    return m.report({ text: `Test with friends: ${facts.players} players${facts.alone ? ', made up' : ''}, ${facts.friends.map(f => `${f.delay} ms`).join(', ')}`, more: { friends: facts } });
  }

  const game = {
    get on() { return on; }, get room() { return room; }, get loads() { return loads; }, get cars() { return cars; }, numbers, get rate() { return rate; }, voice, result,
    /** The page: the lobby of our room, or the way into one. code: from a link. */
    async show(code = '') {
      if (code && room && room.code !== code) leave();
      if (room && page) { if (!page.open) lobby(); return; }
      if (page?.open) page.close();
      const { sim } = m, all = [['On-road', list(HOME)], ['Off-road', list('offroad')]], into = async go => { try { return await go(); } catch (e) { room?.close(); room = undefined; throw e; } }; // nothing is left of a room that we did not get into
      id ||= Math.floor(Math.random() * 1e9).toString(36);
      page = friendsPage({
        name: tidy(sim.save.driver) || '', car: ['motorland', 'offroad'].some(t => suits(m.choice.car, t)) ? m.choice.car : 'mustang', cars: all, carsFor: list, carFor, code, online: !!server, can: canLink(),
        tracks: [['On-road, tandem', ON_HERE.map(t => [t, TRACKS[t]])], ['Off-road, free roam', OFF_HERE.map(t => [t, TRACKS[t]])]], places: PLACES.map(p => [p.id, p.name]), voice, skies: V26_SKY, times: V26_TOD,
        /** The room as the lobby shows it. on: our car is on the track. runs: the host has started. */
        get room() { return room && { code: room.code, alone: !!room.alone, host: room.host, hostName: hostName(), me: room.me, on, runs: !!room.rules.run, car: who.car, track: trackOf(), place: placeOf(), ...weatherOf(), players: Object.entries(room.players).map(([n, p]) => ({ n: +n, name: p.name, car: Object.hasOwn(CARS, p.car) ? p.car : 'mustang', paint: p.paint, at: p.at, mic: p.mic })) }; },
        link: c => `${location.origin}${location.pathname}#room=${c}`, share: link => navigator.share({ title: 'It\u2019s a Car Game', text: 'Drive a tandem with me:', url: link }).catch(() => {}),
        async open(w) { m.tapped(); who = mine(w); room = make(); await into(() => room.open()); tell('lobby'); },
        async join(text, w, say) { const c = roomIn(text); if (!c) throw Object.assign(new Error('That is not a code. It has six letters and numbers.'), { why: 'typed' }); m.tapped(); who = mine(w); room = make(); await into(() => room.join(c, say)); who.at = 'lobby'; run = room.rules.run; },
        async alone(count, w) { m.tapped(); who = mine(w); room = createAlone({ count, who, now, rules: first(), on: events }); game.start({}); await coming; },
        /** The host's START, also on another track: { track, weather }. */
        start(change) { m.tapped(); game.start(change); }, rule(change) { room.rule(change); },
        drive() { m.tapped(); return drive(); }, car(c) { who.car = c; last[side(trackOf())] = c; if (!on) tell(); }, garage: toGarage,
        leave() { leave(!on); giveBack(); }, closed() { if (!on && m.menu.open) m.menu.focusStart(); },
      });
      page.show(false);
    },
    start(change) { if (who.at !== 'lobby' && !on) who.at = 'lobby'; line = undefined; room.start(change); },
    /** What START of the menu is while a room is open and we are not on the track. */
    get bar() { return room && !on ? { text: room.rules.run ? 'DRIVE' : 'TO THE ROOM', line: `${room.alone ? 'Made-up friends' : `Room ${room.code}`} · ${room.rules.run ? 'the others are driving' : `${Object.keys(room.players).length} of ${MOST} players`}` } : undefined; },
    enter() { m.tapped(); fromGarage(); },
    /** A run begins, or begins again: the friends are in it from the first step. */
    join(sim) { if (!on || !room) return; time = room.time; cars.set(sim.inner, room.players); cars.join(sim.inner); },
    /** After every physics step. */
    step(dt) {
      const { sim } = m, { state } = sim, lock = sim.lock;
      time += dt;
      if (held && state.cd > 0 && now() - held < HOLDS) state.cd = 3.999; // until the host says when
      else if (line && state.cd > 0 && time < line.t + 1) state.cd = Math.max(1e-6, line.t - time);
      room.step?.(sim.inner, dt, time, lock);
      cars.step(sim.inner, dt, time, { lock, contact: room.rules.contact });
      for (const [n, f] of cars.friends) if (f.hit > 20 && !(now() - f.hitAt < 1)) { f.hitAt = now(); hits.push({ with: n, mph: Math.round(f.hit * 0.22) }); }
      if (++steps % SEND === 0) room.car(cars.packet(sim.inner, time, { lock, fps: rate.fps, waits: false }));
    },
    /** The player has been at the set-up or the settings: the others need the car's new weight and look. */
    changed() { if (!loads && JSON.stringify(mine(who)) !== JSON.stringify(who)) tell(); },
    /** RECOVER has put our car back on the road. */
    recovered() { stepBack(m.sim.inner, standing()); },
    /** To another place of the park, from START ELSEWHERE: only our own truck. */
    elsewhere() { const { inner } = m.sim; inner.G.from = inner.save.parkStart; comeIn(inner, 0, standing()); m.pause(false); },
    /** With every picture, also in the menu and while something is loading. */
    frame(seconds) {
      if (!room) return;
      room.tick();
      voice.hear(room?.voices || []);
      if (room?.host) gather();
      if (!room || !on || loads || !m.sim.state?.friends) return;
      const off = room.time - time;
      time = Math.abs(off) > JUMP ? room.time : time + off * TURNS;
      if (!m.paused) { const r = meter.frame(seconds); if (r) { rate = r; if (now() - began > 6) slowest = Math.min(slowest, r.low); } return; }
      rested += seconds;
      if (rested > RESTS) { rested = 0; room.car(cars.packet(m.sim.inner, time, { lock: m.sim.lock, fps: 0, waits: true })); }
    },
    /** After a picture of the run. at: our car's pose. */
    draw(at) {
      tags.update([...cars.friends].map(([n, { o, who: w, old }]) => ({ n, name: w.name, mic: w.mic, paint: w.paint, ms: old.length ? part(old.slice(-60), 0.5) * 1000 : undefined, x: o.x, y: o.y, z: o.rough?.z ?? (o.gh || at.z || 0), gone: o.gone })), m.renderer.place, at, voice.on);
    },
    /** What the pause panel has in place of a usual run's. */
    get panel() {
      return {
        facts: [[room.alone ? 'Made-up friends' : `Room ${room.code}`, `${Object.keys(room.players).length} of ${MOST} players`], ...(rate.fps ? [['Pictures a second', `${rate.fps}, slowest ${slowest === 999 ? rate.low : slowest}`]] : []), [`${who.name} (you), ${CARS[who.car]}`, ''], ...numbers().map(f => [`${f.name}, ${CARS[f.car] || CARS.mustang}`, f.delay || f.trip ? `${f.delay} ms, ${f.offCm} cm off, ${f.way || 'connected'}` : ''].map((t, i) => (i && f.at !== 'drives' ? { lobby: 'in the lobby', garage: 'in the garage', loads: 'loading' }[f.at] : t || 'not driving yet')))],
        names: ['sets', ...(room.alone || !voice.can ? [] : ['voice']), ...[...cars.friends].filter(([, f]) => !f.o.gone).map(([n]) => `friend${n}`), 'lineup', 'lobby', 'roomgarage', ...(room.host ? ['contact'] : []), 'delay', 'sendresult'], leave: ['leaveroom'],
        labels: { ...Object.fromEntries([...cars.friends].map(([n, f]) => [`friend${n}`, `GO TO ${f.who.name.toUpperCase()}`])), voice: says(), lineup: rough() ? 'ALL TO THE START' : 'LINE UP', lobby: room.alone ? room.host && 'TRACK AND CAR' : room.host ? 'ROOM AND TRACK' : 'ROOM', roomgarage: 'GARAGE', contact: `CONTACT: ${room.rules.contact ? 'ON' : 'OFF'}`, delay: `ADDED DELAY: ${Math.round(room.extra * 1000)} MS`, sendresult: 'SEND RESULT', leaveroom: 'LEAVE THE ROOM' },
      };
    },
    press: {
      voice() { if (!room.alone && voice.can) voice.toggle(); }, ...Object.fromEntries([0, 1, 2, 3].map(n => [`friend${n}`, () => visit(n)])),
      lineup() { m.tapped(); room.line(); if (!room.host) m.hud.toast({ text: 'ASKED THE HOST' }); },
      lobby() { game.show(); }, roomgarage() { toGarage(); },
      contact() { room.rule({ contact: !room.rules.contact }); m.panel.label('contact', `CONTACT: ${room.rules.contact ? 'ON' : 'OFF'}`); },
      delay() { const ms = Math.round(room.extra * 1000), next = DELAYS[(DELAYS.indexOf(ms) + 1) % DELAYS.length]; room.extra = next / 1000; for (const f of cars.friends.values()) for (const l of [f.old, f.far, f.turned]) l.length = 0; m.panel.label('delay', `ADDED DELAY: ${next} MS`); },
      async sendresult() { m.panel.label('sendresult', 'SENDING'); const { how, code, why } = await result(); m.panel.label('sendresult', how === 'refused' ? `NOT SENT: ${why}` : `SENT. CODE ${spoken(code)}`); },
      leaveroom() { leave(); },
    },
    /** The page is being closed. */
    bye() { room?.close(); },
  };
  return game;
}
