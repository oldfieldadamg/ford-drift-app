// Which animals are around the truck: they come into being where the camera can not see it happen, live by themselves, and are forgotten far behind.
// No screen here. Metres, seconds. view: { x, y, z, dx, dz } of the camera, or none.
import { createHerd } from './deer.js';
import { createHawk } from './hawk.js';
import { createSquirrel } from './squirrel.js';

const EVERY = { deer: 65, squirrel: 26, hawk: 80 }, MOST = { deer: 1, squirrel: 3, hawk: 1 }; // seconds between two of them where they live, and how many at once
const SEEN = { deer: 175, squirrel: 48, hawk: 260 }; // further away than this they are a few points on the screen, so they may begin in plain sight
const FORGET = { deer: [300, 130], squirrel: [100, 55], hawk: [560, 300] }; // gone from here on; and from here on while the camera looks elsewhere

/** hab: from createHabitat. rnd: random numbers. secs: { deer, squirrel }: how long each movement takes. light: { night, rain, full }, full: no room for more in the picture. */
export function createWildlife(hab, rnd, secs = {}) {
  const truck = { x: 0, y: 0, z: 0, a: 0, vx: 0, vz: 0, speed: 0 }, ctx = { hab, truck, rnd, secs: secs.deer }, small = { hab, truck, rnd, secs: secs.squirrel }, between = (a, b) => a + (b - a) * rnd();
  const wait = { deer: between(5, 24), squirrel: between(1, 8), hawk: between(2, 30) }, groups = [];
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
        if (!at || rnd() > at.deer * (light.night ? 1 : 0.9) || road < 4 || road > 26 && rnd() < 0.85 || hab.hit(x, z, 1) || seen(x, z, 1.4, SEEN.deer)) continue;
        const cross = road < 16 && truck.speed > 3 && rnd() < 0.7, plan = cross ? 'cross' : rnd() < 0.18 ? 'rest' : 'graze';
        return createHerd(ctx, { x, z, heads: 1 + Math.floor(rnd() * rnd() * 4.4), coat: at.coat, plan });
      }
    },
    squirrel() { // on a tree that somebody on the trail can see it on; Infinity: a track without one
      if (light.night || light.rain && rnd() < 0.7) return null;
      for (let k = 0; k < 5; k++) {
        const [x, z] = ahead(24, 72, 0.7), at = hab.inside(x, z) && hab.live(x, z);
        if (!at || rnd() > at.squirrel) continue;
        const near = hab.trees(x, z, 14).filter(t => t.climb && !(hab.road(t.x, t.z) > 13 && hab.road(t.x, t.z) < Infinity) && !hab.wet(t.x, t.z));
        if (!near.length) continue;
        const t = near[Math.floor(rnd() * near.length)];
        if (seen(t.x, t.z, 0.3, SEEN.squirrel) || groups.some(g => g.kind === 'squirrel' && g.tree === t)) continue;
        return createSquirrel(small, t, rnd() < 0.6 ? across(t) : undefined);
      }
    },
    hawk() {
      if (light.night || light.rain) return null;
      if (rnd() < 0.6) {
        const [x, z] = ahead(90, 230, 0.6), all = hab.perches(x, z, 60).filter(p => Math.hypot(p[0] - truck.x, p[2] - truck.z) > 70 && !seen(p[0], p[2], p[1] - hab.high(p[0], p[2]), 150));
        if (all.length) return createHawk(ctx, { x, z, at: all[Math.floor(rnd() * all.length)] });
      }
      const [x, z] = ahead(150, 330, 1.2);
      return hab.inside(x, z, -200) && !seen(x, z, 40, SEEN.hawk) ? createHawk(ctx, { x, z }) : undefined;
    },
  };
  const alone = g => g.all || [g];

  return {
    groups, truck,
    /** Every animal: { kind, x, y, z, a ... }. */
    get all() { return groups.flatMap(alone); },
    set light(l) { light = l; },
    /** For tests and pictures: puts one somewhere. */
    add(kind, how, spot) { const g = kind === 'deer' ? createHerd(ctx, how) : kind === 'hawk' ? createHawk(ctx, how) : createSquirrel(small, how, spot); groups.push(g); return g; },
    clear() { groups.length = 0; },
    make: kind => MAKE[kind](), seen,
    /** at: { x, y, z, a, vx, vz } of the truck. */
    step(dt, at, camera, coming = true) {
      if (Math.hypot(at.x - truck.x, at.z - truck.z) > 40) groups.length = 0; // set down somewhere else
      Object.assign(truck, at); truck.speed = Math.hypot(at.vx, at.vz); view = camera;
      going += (Math.min(1, truck.speed / 4) - going) * Math.min(1, dt);
      for (let i = groups.length - 1; i >= 0; i--) {
        const g = groups[i], far = Math.min(...alone(g).map(d => Math.hypot(d.x - truck.x, d.z - truck.z))), [most, less] = FORGET[g.kind];
        if (far > most || far > less && alone(g).every(d => !seen(d.x, d.z, g.kind === 'hawk' ? d.y - hab.high(d.x, d.z) : 1.4, most))) groups.splice(i, 1);
      }
      if (coming && !light.full) for (const kind of ['deer', 'squirrel', 'hawk']) {
        if ((wait[kind] -= dt * (0.35 + 0.65 * going)) > 0 || groups.filter(g => g.kind === kind).length >= MOST[kind]) continue;
        const g = MAKE[kind]();
        if (g) { groups.push(g); wait[kind] = EVERY[kind] * between(0.6, 1.5); } else wait[kind] = g === null ? 20 : between(1.2, 2.5); // null: not at this hour
      }
      for (const g of groups) g.step(dt);
    },
  };
}
