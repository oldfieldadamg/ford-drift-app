// The friends' cars in a run: what goes out about ours, and where theirs are, one physics step after the other. Without network and without a screen.
import { CARS } from '../core/choose.js';
import { addMark } from '../physics/events.js';
import { WR } from '../physics/car-data.js';
import { lookOf } from '../physics/cars.js';
import { hook } from '../physics/low-range.js';
import { giveOff } from '../physics/smoke.js';
import { SOILS } from '../physics/soil.js';
import { terrainAt } from '../physics/terrain.js';
import { mounted, sizesOf } from '../physics/tyre-size.js';
import { hex3, wrapPi } from '../physics/util.js';
import { createAhead } from './ahead.js';
import { createRough, dustOf, isRough, roughOf } from './rough.js';
import { createTouch } from './touch.js';
import { newer, packCar, readCar } from './packet.js';

const SOFT = 0.03, MOST = 200, TURNS = 8; // s over which the car's acceleration is evened out; units/s2 and rad/s2: more than that is a crash, which does not go on
const LOST = 3, OLD = 0.7; // s without news until a car is taken off the road, and until it no longer counts as driving
const PIECE = 6, CLOSER = 60; // units: length of a piece of a tire mark; further in one step: it was put down there
const COLORS = ['#e23b2e', '#2f8fe8', '#f0c02a', '#3fbf6b'];
export const FALLBACK = 'mustang';
/** Cars that every copy of the game has. A friend with a car of their own making is seen in the Mustang. */
export const carOf = (sim, id) => sim.CARS[Object.hasOwn(CARS, id) ? id : FALLBACK] || sim.CARS[FALLBACK];

const METRE = 10.17;
/** What the ground at a friend's truck turns into behind its wheels. */
function dusty(T, o) { const soil = SOILS[T.ground?.(o.x, o.y)?.soil] || SOILS.loam; return { tint: soil.tint, fine: soil.wet ? 0 : soil.dusty ?? 1 }; }
const massOf = who => Math.max(500, Math.min(4500, +who.kg || 1700)), seen = who => JSON.stringify([who.car, who.paint, who.look]); // what of a friend is drawn

/** me: our number in the room. */
export function createCars(me) {
  const friends = new Map();
  let was, seq = 0, run = 0, ax = 0, ay = 0, aa = 0, spun, front = 0, back = 0;

  /** who: { name, car, paint, kg, look }. */
  function add(sim, n, who) {
    const car = carOf(sim, who.car), color = /^#[0-9a-f]{6}$/i.test(who.paint) ? who.paint : COLORS[n];
    const o = { friend: n, name: who.name, car, col: hex3(color), look: who.look || {}, second: true, gone: true, P: { mass: massOf(who) }, x: 0, y: 0, a: 0, vx: 0, vy: 0, av: 0, vsteer: 0, spin: 0, each: true, roll: 0, pitch: 0, turn0: 0, turn1: 0, turn2: 0, turn3: 0, brk: false };
    const size = sizesOf(car.id, car.pkg?.mesh?.wheels || [], lookOf(sim, car, who.look || {})), wide = [size.now.front, size.now.back].map(s => mounted(s) / 1000);
    return { o, who, ahead: createAhead(), rough: createRough(), touch: createTouch(), tread: [0, 1, 2, 3].map(() => ({ thick: 0, due: 0 })), wide, half: mounted(size.now.back) / 2 * size.unit.back, got: 0, lost: 0, far: [], turned: [], old: [] };
  }
  const cars = {
    friends, set me(n) { me = n; }, // after coming back into the room
    /** roster: { [number]: who }. Says whether the list of cars is another one now: the picture then needs rivals.prepare() and begin(). */
    set(sim, roster) {
      let other = false;
      for (const n of [...friends.keys()]) { const w = roster[n]; if (!w || n === me || seen(w) !== seen(friends.get(n).who)) { friends.delete(n); other = true; } else { const f = friends.get(n); f.who = w; f.o.name = w.name; f.o.P.mass = massOf(w); } }
      for (const [n, who] of Object.entries(roster)) if (+n !== me && !friends.has(+n)) { friends.set(+n, add(sim, +n, who)); other = true; }
      cars.join(sim);
      return other;
    },
    /** Into the run that is on now. */
    join(sim) { if (sim.G) { sim.G.bots = [...friends.values()].map(f => f.o); sim.G.friends = { full: 0 }; hook(sim, sim.G, sim.TRACK_DEFS[sim.G.track]); } // the trailer stays at camp: nobody else would see it
      was = undefined; },
    /** A message about a car has come, at this time of the room. */
    take(buffer, now) {
      const s = readCar(buffer), f = s && friends.get(s.from);
      if (!f || !(s.t <= now + 1)) return;
      if (!newer(s.n, f.n) && now - (f.ahead.last?.t ?? -9) < 1) return; // the same again by another way, or overtaken
      if (f.n !== undefined) f.lost += Math.min(30, Math.max(0, ((s.n - f.n) & 65535) - 1));
      f.n = s.n; f.got++;
      f.ahead.take(s, now);
      if (f.o.gone) { Object.assign(f.o, { x: s.x, y: s.y, a: s.a }); f.last = undefined; }
      for (const [list, v] of [[f.old, now - s.t], [f.far, f.ahead.missed.far], [f.turned, f.ahead.missed.turned]]) { list.push(v); if (list.length > 300) list.shift(); }
    },
    /** After a physics step of our own car. now: time of the room, for which it holds. lock: of the front wheels. contact: the host lets cars touch. */
    step(sim, dt, now, { lock, contact }) {
      const c = sim.G, T = sim.TRACK_DEFS[c.track];
      if (was && Math.hypot(c.x - was.x, c.y - was.y) > CLOSER) { run = (run + 1) & 255; was = undefined; }
      for (const f of friends.values()) move(sim, T, f, dt, now, lock);
      if (was) {
        const k = Math.min(1, dt / SOFT), cut = (v, most) => Math.max(-most, Math.min(most, v));
        ax += (cut((c.vx - was.vx) / dt, MOST) - ax) * k; ay += (cut((c.vy - was.vy) / dt, MOST) - ay) * k; aa += (cut((c.av - was.av) / dt, TURNS) - aa) * k;
      } else ax = ay = aa = 0;
      const turns = c.each || c.crawl ? [(c.turn0 + c.turn1) / 2, (c.turn2 + c.turn3) / 2] : [c.spin, c.spin + c.spinR];
      if (was && spun) { const k = Math.min(1, dt / SOFT); front += (cut2((turns[0] - spun[0]) * WR / dt) - front) * k; back += (cut2((turns[1] - spun[1]) * WR / dt) - back) * k; }
      spun = turns;
      for (const f of friends.values()) f.hit = f.touch.step(sim, c, f.o, f.ahead, { me, now, on: contact, run, dt });
      was = { x: c.x, y: c.y, vx: c.vx, vy: c.vy, av: c.av }; // after the hits: they are told apart from what the car does by itself
    },
    /** What the others need to know of our car. waits: the player is not driving. */
    packet(sim, now, { lock, fps, waits }) {
      const c = sim.G, T = sim.TRACK_DEFS[c.track], tread = T.surf !== 'dirt' && c.smoke?.tread, thick = i => (tread && c.on && !waits ? (tread[i].thick + tread[i + 1].thick) / 2 : 0), touch = {};
      for (const [n, f] of friends) if (f.touch.sums.some(Boolean)) touch[n] = f.touch.sums;
      return packCar({ from: me, n: seq++, t: now, x: c.x, y: c.y, a: c.a, ...(!waits && { vx: c.vx, vy: c.vy, av: c.av, ax, ay, aa, front, back }), turned: c.s46 ? c.d46 : c.vsteer * lock, roll: c.roll, pitch: c.pitch, ...(isRough(c, T) && roughOf(c, T)), smoke0: thick(0), smoke1: thick(2), brake: c.braking, hand: c.hand, waits, fps: Math.round(fps || 0), run, touch });
    },
  };
  const cut2 = v => Math.max(-2000, Math.min(2000, v));
  function move(sim, T, f, dt, now, lock) {
    const { o, ahead } = f, s = ahead.last, p = ahead.at(now), age = s ? now - s.t : Infinity;
    o.gone = !p || age > LOST;
    if (o.gone) { f.last = undefined; f.rough.forget(); return; }
    o.a += wrapPi(p.a - o.a);
    Object.assign(o, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, av: p.av, vsteer: s.turned / lock, brk: s.brake, roll: o.roll + (s.roll - o.roll) * Math.min(1, dt * 12), pitch: o.pitch + (s.pitch - o.pitch) * Math.min(1, dt * 12) });
    o.spin += s.front * dt / WR;
    for (let i = 0; i < 4; i++) o[`turn${i}`] += (i < 2 ? s.front : s.back) * dt / WR;
    const ca = Math.cos(o.a), sa = Math.sin(o.a), vf = o.vx * ca + o.vy * sa, vl = o.vy * ca - o.vx * sa, drives = age < OLD && !s.waits, lift = (x, y) => (T.elev ? terrainAt(T, x, y, o.gi).e : 0);
    if (T.elev) { const q = terrainAt(T, o.x, o.y, o.gi); o.gi = q.i; o.gh = q.e; }
    o.rough = s.rough ? f.rough.step(T, s, p, Math.max(0, age), dt) : undefined;
    if (T.surf === 'dirt') { if (drives && o.rough && !o.rough.flies && !(T.water?.depth(o.x / METRE, o.y / METRE) > 0)) dustOf(sim, o, s, dt, dusty(T, o)); return; }
    f.tread.forEach((t, i) => {
      const thick = drives ? (i < 2 ? s.smoke0 : s.smoke1) : 0;
      t.thick += (thick - t.thick) * Math.min(1, dt * 10);
      if (t.thick < 0.03) { t.due = 0; return; }
      const r = (i % 2 ? -1 : 1) * ((o.car.wid || 22) / 2 - 2), x = vf - o.av * r, y = vl + (i < 2 ? 1 : -1) * o.av * (o.car.len || 52) * 0.3;
      giveOff(sim.env.random, sim.G.parts, t, i, o, o.car, i < 2 ? [x - s.front * Math.cos(s.turned), y - s.front * Math.sin(s.turned)] : [x - s.back, y], f.wide[i >> 1], dt);
    });
    const slides = drives && Math.hypot(vf, vl) > 60 && (Math.abs(Math.atan2(vl, Math.abs(vf))) > 0.15 || s.hand || Math.abs(s.back - vf) > 45);
    if (!slides) { f.last = undefined; return; }
    if (f.last && Math.hypot(o.x - f.last.x, o.y - f.last.y) < PIECE) return;
    const dark = Math.min(0.5, 0.22 + Math.abs(Math.atan2(vl, Math.abs(vf))) * 0.23), l = (o.car.len || 52) * 0.3, w = (o.car.wid || 22) / 2 - 2;
    const at = [-w, w].map(r => { const x = o.x - ca * l - sa * r, y = o.y - sa * l + ca * r; return [x, y, lift(x, y)]; });
    if (f.last && Math.hypot(o.x - f.last.x, o.y - f.last.y) < 40) at.forEach((p1, k) => { const q = f.last.at[k]; addMark(sim, q[0], q[1], p1[0], p1[1], dark, q[2], p1[2], f.half); });
    f.last = { x: o.x, y: o.y, at };
  }
  return cars;
}
