// What a friend's truck needs off the road: how high it is, how it leans, whether it flies or has rolled over, and where each wheel is. cars.js has the rest, the way over the map.
// A message is always a little old, and the ground under the truck has changed since. So what counts is how the truck stood compared with the ground where it was, and that is put onto the ground where it is now: a wheel
// that climbs a ledge climbs it here at the right place. Only what flies goes its own way, as a thrown stone. docs/friends.md
import { ONE_G } from '../physics/terrain.js';
import { clamp, wrapPi } from '../physics/util.js';
import { onHills, standOn } from '../render/stance.js';
import { AHEAD } from './ahead.js';

const FEET = { front: 16, back: -16, half: 8.5 }, UPRIGHT = 0.5, MOST = 0.4; // where the wheels of a truck are, about; a truck that lies on its side does not fly; s that it flies on without news
const WHEELS = 25; // 1/s: how fast wheels and springs follow the messages

/** Does a message about this car need it? */
export const isRough = (c, T) => T.surf === 'dirt' || !!c.ro;

/** Our own car, for the message. */
export function roughOf(c, T) {
  const { crawl, ro, wheels } = c, flies = crawl ? crawl.Z[2] > UPRIGHT && crawl.hubs.every(h => !(h.load > 0)) : !!c.air, on = c.z == null && onHills(T) && standOn(T, c.x, c.y, c.a, FEET, c.gi);
  return {
    rough: true, own: !!crawl, flies, z: c.z ?? (on ? on.z : 0), vz: c.vz, gp: on ? on.gp : c.gp, gr: on ? on.gr : c.gr,
    phi: ro ? wrapPi(ro.s * ro.phi) : 0, yc: ro ? Math.max(0.01, ro.yc) : 0, cg: c._g34?.h || 5,
    heave: (c.heave || 0) + (c.bodyZ || 0), lean: (c.roll || 0) - (c.bodyR || 0), dive: (c.pitch || 0) + (c.bodyP || 0),
    ...Object.fromEntries([0, 1, 2, 3].map(i => [`hub${i}`, crawl ? c[`hub${i}`] : Math.max(0, wheels?.[i].gap || 0)])),
  };
}

/** A friend's. */
export function createRough() {
  const off = { z: 0, gp: 0, gr: 0 }, out = { z: 0, gp: 0, gr: 0, phi: 0, yc: 0, cg: 5, heave: 0, lean: 0, dive: 0, hub: [0, 0, 0, 0], twist: 0, own: false, flies: false };
  let last, there, hint, shown = false;
  const plane = (T, x, y, a) => { if (!onHills(T)) return { z: 0, gp: 0, gr: 0, twist: 0 }; const p = standOn(T, x, y, a, FEET, hint); hint = p.at; return p; };
  function guess(s, here, age) {
    if (!s.flies) return { z: here.z + s.z - there.z, gp: here.gp + s.gp - there.gp, gr: here.gr + s.gr - there.gr };
    const t = Math.min(MOST, age), z = s.z + s.vz * t - ONE_G * t * t / 2;
    return z > here.z ? { z, gp: s.gp, gr: s.gr } : { z: here.z, gp: here.gp, gr: here.gr }; // it has landed since
  }
  return {
    out,
    /** s: the last message. at: where the truck is now, { x, y, a }. age: of the message in s. fresh: it was put down there. */
    step(T, s, at, age, dt, fresh) {
      const here = plane(T, at.x, at.y, at.a), k = Math.min(1, WHEELS * dt);
      if (s !== last) {
        const old = last && shown && !fresh && last.run === s.run && { ...out };
        last = s;
        there = plane(T, s.x, s.y, s.a);
        const g = guess(s, here, age);
        Object.assign(off, old ? { z: old.z - g.z, gp: old.gp - g.gp, gr: wrapPi(old.gr - g.gr) } : { z: 0, gp: 0, gr: 0 });
      }
      const g = guess(s, here, age), e = Math.exp(-AHEAD.glides * dt), jump = !shown || fresh, near = (now, to) => (jump ? to : now + (to - now) * k);
      for (const n of Object.keys(off)) { off[n] *= e; out[n] = g[n] + off[n]; }
      for (const n of ['yc', 'heave', 'lean', 'dive']) out[n] = near(out[n], s[n]);
      out.phi = jump || !s.yc ? s.phi : out.phi + wrapPi(s.phi - out.phi) * k;
      s.yc || (out.yc = 0);
      for (let i = 0; i < 4; i++) out.hub[i] = near(out.hub[i], s[`hub${i}`]);
      const [fr, fl, br, bl] = out.hub;
      out.twist = s.own ? 0 : clamp(s.flies ? 0 : here.twist + (fl + br - fr - bl) / 4, -2, 2);
      Object.assign(out, { cg: s.cg || 5, own: s.own, flies: s.flies });
      shown = true;
      return out;
    },
    forget() { shown = false; last = undefined; },
  };
}

/** Dust from the wheels of a friend's truck. fine: 0 to 1, how much of it this ground has. tint: its color. */
export function dustOf(sim, o, s, dt, { tint = [0.62, 0.52, 0.36], fine = 1 } = {}) {
  const { parts } = sim.G, some = () => sim.env.random() - 0.5, ca = Math.cos(o.a), sa = Math.sin(o.a), along = o.vx * ca + o.vy * sa, v = Math.hypot(o.vx, o.vy);
  const slips = [Math.abs(s.front - along), Math.abs(s.back - along)], much = [0, 1].map(i => fine * (clamp((v - 40) / 300, 0, 1) + clamp((slips[i] - 15) / 120, 0, 1)));
  for (let i = 0; i < 2; i++) {
    if (!(much[i] > 0) || parts.length > 300 || sim.env.random() > dt * 26 * much[i]) continue;
    const f = i ? FEET.back : FEET.front, l = (sim.env.random() < 0.5 ? -1 : 1) * FEET.half, spin = i ? s.back - along : s.front - along;
    parts.push({ x: o.x + ca * f - sa * l, y: o.y + sa * f + ca * l, h: o.rough.z + 1 + o.rough.gp * f, vx: o.vx * 0.2 - ca * spin * 0.3 + some() * 14, vy: o.vy * 0.2 - sa * spin * 0.3 + some() * 14, vh: 5 + sim.env.random() * 9, l: 0, m: 0.6 + sim.env.random() * 0.6, r: 4 + sim.env.random() * 5, c: tint, a: 0.7 });
  }
}
