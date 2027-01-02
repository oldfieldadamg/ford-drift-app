// A room to try out alone: made-up friends, driven by the driver of our own tandem (modes/partner.js) or, off the road, following the player (followers.js), each with the same parts as a real one. Their messages take the same way as a friend's, only that the way is made up and as long as one likes.
// It has the methods of room.js that index.js uses.
import { spawn, step as drives } from '../modes/partner.js';
import { isDirt } from '../core/choose.js';
import { createCars } from './cars.js';
import { createFollower, createWay } from './followers.js';
import { cleanRules } from './room.js';
import { isOff, starts } from './spots.js';

const SEND = 4, WAY = 0.02, NAMES = ['You', 'Ann', 'Ben', 'Cleo'], PAINTS = ['', '#2f8fe8', '#f0c02a', '#3fbf6b']; // steps of 1/120 s between two messages; s that they need at least, like between two phones on the same Wi-Fi

/** count: 1 to 3 made-up friends. who: the player. now(): seconds. rules, on: as in room.js. */
export function createAlone({ count, who, now, rules: first, on }) {
  const born = now(), roster = { 0: who }, mail = [], friends = [];
  const off = () => isDirt(rules.track); // there they follow the player
  let order = [1, 0, 2, 3].slice(0, count + 1), lined = false, rules = cleanRules(first), extra = 0, steps = 0, over = false, made, line, way;
  /** They drive the same car as the player. */
  const dress = w => { roster[0] = w; for (let n = 1; n <= count; n++) roster[n] = { name: NAMES[n], car: w.car, paint: PAINTS[n], kg: w.kg, look: w.look, at: 'drives' }; };
  dress(who);
  const time = () => now() - born;
  const post = (to, data) => { mail.push({ to, data, due: time() + (WAY + extra) * (0.9 + 0.2 * Math.random()) }); };

  /** Behind or ahead of the player's car, and of each other. Each of them only knows the car next to it on the player's side. */
  function build(sim) {
    const c = sim.G, T = sim.TRACK_DEFS[c.track], mine = order.indexOf(0), yaw = sim.cam.yaw, cars = { 0: c };
    friends.length = 0;
    way = undefined;
    if (isOff(T)) {
      way = createWay();
      const at = starts(sim, T, count + 1, c.from);
      [1, 2, 3].slice(0, count).forEach(n => {
        const truck = createFollower(sim, T, n, at[n]), one = { n, b: truck.b, truck, cars: createCars(n) };
        one.cars.set(truck.b.twin, { 0: roster[0] });
        friends.push(one);
      });
      return;
    }
    const places = order.map((_, k) => k).filter(k => k !== mine).sort((a, b) => Math.abs(a - mine) - Math.abs(b - mine));
    for (const k of places) {
      const n = order[k], beside = cars[order[k + Math.sign(mine - k)]], sees = Object.create(beside, { bots: { value: [] }, parts: { value: [], writable: true }, v39: { value: null, writable: true }, cd: { get: () => c.cd, set() {} } });
      const b = spawn(sim, sees, T, k > mine);
      for (const own of ['x', 'y', 'a', 'gi', 'prog']) delete sees[own]; // it stands where it stands
      Object.assign(sees.v39, { alone: true, resetT: NaN }); // NaN: to its place beside that car with the first step
      const one = { n, b, sees, cars: createCars(n) };
      one.cars.set(b.twin, { 0: roster[0] });
      b.bots = [];
      cars[n] = b; friends.push(one);
    }
    sim.cam.yaw = yaw;
  }

  return {
    alone: true, code: '', host: true, me: 0, trouble: '',
    get players() { return roster; }, get rules() { return rules; }, get order() { return off() ? [0, 1, 2, 3].slice(0, count + 1) : order; }, get time() { return time(); }, get over() { return over; }, get extra() { return extra; }, set extra(s) { extra = s; },
    to: () => ({ trip: 2 * (WAY + extra), way: 'made up', direct: true }),
    tick() { for (let i = 0; i < mail.length;) if (mail[i].due <= time()) { const { to, data } = mail.splice(i, 1)[0]; if (to === 0) on.car(data); else friends.find(f => f.n === to)?.cars.take(data, line); } else i++; },
    car(data) { for (const f of friends) post(f.n, data); },
    /** After a physics step of the player's car. t: the time of the room for which it holds. */
    step(sim, dt, t, lock) {
      const c = sim.G, T = sim.TRACK_DEFS[c.track];
      line = t;
      if (made !== c) { made = c; build(sim); }
      steps++;
      way?.step(c);
      for (const { n, b, sees, cars, truck } of friends) {
        if (truck) truck.step(dt, way, [c, ...friends.filter(f => f.n !== n).map(f => f.b)]); else drives(sim, sees, T, dt);
        if (sees) sees.parts.length = 0; // its smoke is made from its messages, as a friend's is
        cars.step(b.twin, dt, t, { lock, contact: rules.contact });
        if ((steps + n) % SEND === 0) post(0, cars.packet(b.twin, t, { lock, fps: 60, waits: false }));
      }
    },
    drives: n => n > 0 || roster[0].at === 'drives' && roster[0].run === rules.run,
    line(wait = 4, same = false) { if (lined && !same) order = [...order.slice(1), order[0]]; lined = true; made = undefined; on.line({ t: time() + wait, order: this.order, run: rules.run }); },
    rule(change) { rules = cleanRules({ ...rules, ...change }); on.rules(rules); }, start(change) { this.rule({ ...change, run: rules.run + 1 }); },
    am(w) { dress(w); on.players(roster); }, close() { over = true; },
  };
}
