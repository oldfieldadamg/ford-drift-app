// Which animals are around the truck: they come into being where the camera can not see it happen, live by themselves, and are forgotten far behind.
// They are the background of a drive (Adam, Dec 29: "less exposure and more ambiance"): few of them, off to the side among the trees, and only now and then one that crosses the trail.
// No screen here. Metres, seconds. view: { x, y, z, dx, dz } of the camera, or none.
import { createHerd } from './deer.js';
import { createHawk } from './hawk.js';
import { createSquirrel } from './squirrel.js';

const EVERY = { deer: 150, squirrel: 70, hawk: 130 }, MOST = { deer: 1, squirrel: 2, hawk: 1 }, CROSS = { deer: 0.1, squirrel: 0.08 }; // seconds between two of them where they live, how many at once, and which share of them comes onto the trail
const SEEN = { deer: 175, squirrel: 48, hawk: 260 }; // further away than this they are a few points on the screen, so they may begin in plain sight
const FORGET = { deer: [300, 130], squirrel: [100, 55], hawk: [560, 300] }; // gone from here on; and from here on while the camera looks elsewhere

/** hab: from createHabitat. rnd: random numbers. secs: { deer, squirrel }: how long each movement takes. light: { night, rain, full }, full: no room for more in the picture. */
export function createWildlife(hab, rnd, secs = {}) {
  const SIZE = { long: 2.6, half: 1.1 }, truck = { x: 0, y: 0, z: 0, a: 0, vx: 0, vz: 0, speed: 0, ...SIZE }, cars = [truck], between = (a, b) => a + (b - a) * rnd();
  const wait = { deer: between(15, 70), squirrel: between(8, 40), hawk: between(10, 70) }, groups = [], minds = new Map();
  /** What an animal or herd knows. cars: every vehicle. truck: the one that matters most to it now, which it looks at and flees from. */
  function mind(kind, make) { const ctx = { hab, truck, cars, rnd, secs: secs[kind] }, g = make(ctx); minds.set(g, ctx); return g; }
  function mostUrgent(x, z) {
    let most = truck, least = Infinity;
    for (const c of cars) { const d = Math.hypot(x - c.x, z - c.z), closing = ((x - c.x) * c.vx + (z - c.z) * c.vz) / Math.max(1, d), k = d / (1 + 0.15 * Math.max(0, closing)); if (k < least) { least = k; most = c; } }
    return most;
  }
  let view, light = {}, going = 0;

  /** Can the camera see something of this height there? */
  function seen(x, z, tall, far) {
    if (!view) return Math.hypot(x - truck.x, z - truck.z) < far;
    const dx = x - view.x, dz = z - view.z, d = Math.hypot(dx, dz);
    if (d > far) return false;
    if (d > 25 && (dx * view.dx + dz * view.dz) / d < 0.45) return false; // beside or behind it
    const top = hab.high(x, z) + tall;
    for (let k = 1; k < 12; k++) { const t = k / 12; if (hab.high(view.x + dx * t, view.z + dz * t) > view.y + (top - view.y) * t + 0.3) return false; } // a hill hides it
    return true;
  }
  /** A place some way ahead: where the truck goes, or if it stands anywhere around it. */
  function ahead(from, to, wide) { const a = truck.speed > 1.5 ? Math.atan2(truck.vz, truck.vx) + (rnd() + rnd() - 1) * wide : rnd() * 6.283, r = between(from, to); return [truck.x + Math.cos(a) * r, truck.z + Math.sin(a) * r]; }

  /** A place for a squirrel on the trail or just beyond it, seen from its tree: then it has to dash home in front of the truck. */
  function across(t) {
    for (let k = 0, h = rnd() * 6.283; k < 16; k++, h += Math.PI / 8) {
      let on = 0;
      for (let r = 3; r < 15; r += 0.7) {
        const x = t.x + Math.cos(h) * r, z = t.z + Math.sin(h) * r, road = hab.road(x, z);
        if (road < -0.4) on++;
        if (on && road > (on < 3 ? 0 : -0.8)) { if (hab.good(x, z, 0.6) && !hab.wet(x, z) && !hab.hit(x, z, 0.3) && !seen(x, z, 0.3, SEEN.squirrel)) return [x, z]; break; }
      }
    }
  }
  const MAKE = {
    deer() {
      for (let k = 0; k < 10; k++) {
        const [x, z] = ahead(95, 215, 0.6), at = hab.good(x, z) && hab.live(x, z), road = at && hab.road(x, z);
        if (!at || rnd() > at.deer * (light.night ? 1 : 0.9) || road < 12 || road > 60 && rnd() < 0.85 || hab.hit(x, z, 1) || seen(x, z, 1.4, SEEN.deer)) continue;
        const cross = road < 22 && truck.speed > 3 && rnd() < CROSS.deer * 2, plan = cross ? 'cross' : rnd() < 0.18 ? 'rest' : 'graze';
        return mind('deer', ctx => createHerd(ctx, { x, z, heads: 1 + Math.floor(rnd() * rnd() * 4.4), coat: at.coat, plan }));
      }
    },
    squirrel() { // on a tree that somebody on the trail can see it on; Infinity: a track without one
      if (light.night || light.rain && rnd() < 0.7) return null;
      for (let k = 0; k < 5; k++) {
        const [x, z] = ahead(24, 72, 0.7), at = hab.inside(x, z) && hab.live(x, z);
        if (!at || rnd() > at.squirrel) continue;
        const near = hab.trees(x, z, 14).filter(t => { const road = hab.road(t.x, t.z); return t.climb && !(road < 5) && !(road > 20 && road < Infinity) && !hab.wet(t.x, t.z); });
        if (!near.length) continue;
        const t = near[Math.floor(rnd() * near.length)];
        if (seen(t.x, t.z, 0.3, SEEN.squirrel) || groups.some(g => g.kind === 'squirrel' && g.tree === t)) continue;
        const spot = rnd() < CROSS.squirrel ? across(t) : undefined;
        return mind('squirrel', ctx => createSquirrel(ctx, t, spot));
      }
    },
    hawk() {
      if (light.night || light.rain) return null;
      if (rnd() < 0.35) {
        const [x, z] = ahead(90, 230, 0.6), all = hab.perches(x, z, 60).filter(p => Math.hypot(p[0] - truck.x, p[2] - truck.z) > 70 && !seen(p[0], p[2], p[1] - hab.high(p[0], p[2]), 150));
        if (all.length) { const at = all[Math.floor(rnd() * all.length)]; return mind('hawk', ctx => createHawk(ctx, { x, z, at })); }
      }
      const [x, z] = ahead(150, 330, 1.2);
      return hab.inside(x, z, -200) && !seen(x, z, 40, SEEN.hawk) ? mind('hawk', ctx => createHawk(ctx, { x, z })) : undefined;
    },
  };
  const alone = g => g.all || [g];

  return {
    groups, truck,
    /** Every animal: { kind, x, y, z, a ... }. */
    get all() { return groups.flatMap(alone); },
    set light(l) { light = l; },
    /** For tests and pictures: puts one somewhere. */
    add(kind, how, spot) { const g = mind(kind, ctx => (kind === 'deer' ? createHerd(ctx, how) : kind === 'hawk' ? createHawk(ctx, how) : createSquirrel(ctx, how, spot))); groups.push(g); return g; },
    clear() { groups.length = 0; minds.clear(); },
    make: kind => MAKE[kind](), seen,
    /** at: { x, y, z, a, vx, vz } of the truck. others: the same of its trailer and of every other car. */
    step(dt, at, camera, coming = true, others = []) {
      if (Math.hypot(at.x - truck.x, at.z - truck.z) > 40) { groups.length = 0; minds.clear(); } // set down somewhere else
      Object.assign(truck, at); truck.speed = Math.hypot(at.vx, at.vz); view = camera;
      cars.length = 1; for (const c of others) cars.push({ ...SIZE, ...c, speed: Math.hypot(c.vx, c.vz) });
      going += (Math.min(1, truck.speed / 4) - going) * Math.min(1, dt);
      for (let i = groups.length - 1; i >= 0; i--) {
        const g = groups[i], far = Math.min(...alone(g).map(d => Math.hypot(d.x - truck.x, d.z - truck.z))), [most, less] = FORGET[g.kind];
        if (far > most || far > less && alone(g).every(d => !seen(d.x, d.z, g.kind === 'hawk' ? d.y - hab.high(d.x, d.z) : 1.4, most))) { groups.splice(i, 1); minds.delete(g); }
      }
      if (coming && !light.full) for (const kind of ['deer', 'squirrel', 'hawk']) {
        if ((wait[kind] -= dt * (0.35 + 0.65 * going)) > 0 || groups.filter(g => g.kind === kind).length >= MOST[kind]) continue;
        const g = MAKE[kind]();
        if (g) { groups.push(g); wait[kind] = EVERY[kind] * between(0.6, 1.5); } else wait[kind] = g === null ? 20 : between(1.2, 2.5); // null: not at this hour
      }
      for (const g of groups) {
        const a = alone(g).reduce((p, q) => (Math.hypot(q.x - truck.x, q.z - truck.z) < Math.hypot(p.x - truck.x, p.z - truck.z) ? q : p));
        minds.get(g).truck = cars.length > 1 ? mostUrgent(a.x, a.z) : truck;
        g.step(dt);
      }
    },
  };
}
