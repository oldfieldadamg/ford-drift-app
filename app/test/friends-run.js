// Several players on one track, each with a game of their own, joined by made-up connections: for friends.test.js. No screen and no network.
import { data } from './load.js';
import { createStandIn } from './stand-in.js';
import { seeded } from './tandem-run.js';
import { createSim } from '../src/physics/sim.js';
import { createCars } from '../src/friends/cars.js';
import { lineUp } from '../src/friends/lineup.js';

const DT = 1 / 120, SEND = 4; // every so many steps a message
/**
 * players: [{ car, ...settings of stand-in.js }], the first one in front. delay, jitter: s on the way, loss: share of the messages that never come. contact: cars touch. off: s by which the steps of each game are out of time with the others.
 * each(t, games): after every step; games: [{ sim, c, cars, friend(n): how this game sees that player }].
 */
export function friendsRun({ players, track = 'motorland', mode = 'drift', from, go = 4, secs = 40, delay = 0.05, jitter = 0.01, loss = 0.02, contact = true, seed = 3, each = () => {}, input }) {
  const random = seeded(seed), mail = [], kg = {};
  const games = players.map((p, n) => {
    const sim = createSim({ ...data, random: seeded(seed + n), save: { opts: { time: 0 }, gm: { plain: true } }, onEvent: (what, d) => { if (what === 'error') throw d.error; if (what === 'hit' && d.player) games[n].hits.push(d.impact); } });
    sim.start({ car: p.car || 'mustang', track, mode, practice: true });
    sim.state.from = from;
    kg[n] = sim.params.mass;
    return { sim, c: sim.state, cars: createCars(n), hits: [], friend: k => games[n].cars.friends.get(k)?.o, view: k => games[n].cars.friends.get(k) };
  });
  const roster = Object.fromEntries(players.map((p, n) => [n, { name: `P${n}`, car: p.car || 'mustang', paint: '#2f8fe8', kg: kg[n] }]));
  games.forEach((g, n) => { g.cars.set(g.sim.inner, roster); lineUp(g.sim.inner, n, go); g.hands = input?.(g, n) || createStandIn(g.sim, { late: 0.3, random: seeded(seed + 10 + n), ...players[n] }); });
  for (let i = 1; i * DT < secs + go; i++) {
    const t = i * DT;
    while (mail.length && mail[0].due <= t) { const m = mail.shift(); games[m.to].cars.take(m.data, t); }
    games.forEach((g, n) => {
      g.hits.length = 0;
      g.sim.step(DT, g.hands.input(DT));
      g.cars.step(g.sim.inner, DT, t, { lock: g.sim.lock, contact });
      if (i % SEND === n % SEND) for (let to = 0; to < games.length; to++) if (to !== n) { const packet = g.cars.packet(g.sim.inner, t, { lock: g.sim.lock, fps: 60, waits: false }); if (random() >= loss) mail.push({ to, due: t + delay + random() * jitter, data: packet }); }
    });
    mail.sort((a, b) => a.due - b.due);
    if (each(t - go, games) === false) break;
  }
  return games;
}
