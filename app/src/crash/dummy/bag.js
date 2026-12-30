// The driver's airbag: an inflator blows gas into a bag that cannot stretch much; the gas presses on whatever part of the dummy is in the bag, and leaves through vents. Pressure is the same everywhere in the bag, as in the uniform pressure models of occupant simulation.
import { SKIN, outside } from './skin.js';

const AIR = 101325;
/** wide, deep: half sizes of the full bag, m (60 l). fires: s after the sensor. gas: J, pressure times volume of all the gas; blows: s it takes. vent: m², two holes of 1.4 in and what the cloth lets through, with their flow figure. hot: gas constant times temperature, J/kg. */
export const BAG = { wide: 0.32, deep: 0.14, fires: 0.008, gas: 8600, blows: 0.04, vent: 0.0016, hot: 1.3e5, count: 340 };

export function createBag(solver, figure, cabin) {
  const { wheel } = cabin, dt = solver.dt, all = 4 / 3 * Math.PI * BAG.wide ** 2 * BAG.deep, dirs = [], skins = SKIN.filter(s => figure.of[s.part] !== undefined && !/thigh|pelvis/.test(s.part)).map(s => ({ ...s, body: figure.of[s.part] })), o = [0, 0, 0];
  for (let i = 0; i < BAG.count; i++) { const y = 1 - 2 * (i + 0.5) / BAG.count, r = Math.sqrt(1 - y * y), a = i * 2.399963; if (y < -0.35) continue; const n = [r * Math.cos(a), r * Math.sin(a), y], c = [n[0] * BAG.wide * BAG.deep, n[1] * BAG.wide * BAG.deep, n[2] * BAG.wide ** 2], l = Math.hypot(...c); dirs.push({ n, out: c.map(v => v / l), area: 4 * Math.PI / BAG.count * l, near: [] }); } // n[2]: toward the driver
  const self = {
    from: Infinity, gas: 0, size: 0, press: 0, push: 0, dent: 0, middle: [0, 0, 0], tick: 0, most: 0, on: {},
    fire(t) { self.from = Math.min(self.from, t + BAG.fires); },
    step(t) {
      if (t < self.from) return; const s = t - self.from;
      if (s < BAG.blows) self.gas += BAG.gas * (Math.PI / 2 / BAG.blows) * Math.sin(Math.PI * s / BAG.blows) * dt; // the flow swells and fades
      const room = all * (1 + self.press / 1.5e5), full = Math.min(1, self.gas / AIR / all); self.size = Math.cbrt(Math.max(1e-3, Math.max(full, self.size ** 3))); const p = self.press = Math.max(0, full < 1 && self.dent < all * (1 - full) ? 0 : self.gas / Math.max(room * 0.25, room - self.dent) - AIR); self.most = Math.max(self.most, p);
      if (p > 0) self.gas -= BAG.vent * Math.sqrt(2 * (p + AIR) * p * BAG.hot) * dt;
      // ---- where it is: on the hub, toward the driver
      const { at, axis, side } = wheel, vx = axis[1] * side[2] - axis[2] * side[1], vy = axis[2] * side[0] - axis[0] * side[2], vz = axis[0] * side[1] - axis[1] * side[0], w = BAG.wide * self.size, d = BAG.deep * self.size, m = self.middle; for (let i = 0; i < 3; i++) m[i] = at[i] + axis[i] * (d * 0.92 - 0.02);
      const { P, R } = solver, sunk = figure.chest.d, look = self.tick++ % 20 === 0; let dent = 0, push = 0; for (const k in self.on) self.on[k] = 0;
      for (const q of dirs) {
        const a = q.n[0] * w, b = q.n[1] * w, c = q.n[2] * d, x = m[0] + side[0] * a + vx * b + axis[0] * c, y = m[1] + side[1] * a + vy * b + axis[1] * c, z = m[2] + side[2] * a + vz * b + axis[2] * c;
        if (look) { q.near.length = 0; for (const h of skins) { const l = solver.into(h.body, [x, y, z]); if (outside(h, l[0], l[1], l[2], o, sunk) < 0.06) q.near.push(h); } }
        let deep = 0, who = null; for (const h of q.near) { const r = h.body * 9, i = h.body * 3, px = x - P[i], py = y - P[i + 1], pz = z - P[i + 2], e = -outside(h, R[r] * px + R[r + 3] * py + R[r + 6] * pz, R[r + 1] * px + R[r + 4] * py + R[r + 7] * pz, R[r + 2] * px + R[r + 5] * py + R[r + 8] * pz, o, sunk); if (e > deep) { deep = e; who = h; } }
        if (!who) continue; const area = q.area * self.size ** 2, f = p * area * Math.min(1, deep / 0.008), nx = side[0] * q.out[0] + vx * q.out[1] + axis[0] * q.out[2], ny = side[1] * q.out[0] + vy * q.out[1] + axis[1] * q.out[2], nz = side[2] * q.out[0] + vz * q.out[1] + axis[2] * q.out[2]; dent += deep * area;
        figure.load(who.body, x, y, z, f * nx, f * ny, f * nz, who.front ? 1 : 0); push += f * q.out[2]; self.on[who.part] = (self.on[who.part] || 0) + f;
      }
      self.dent += (dent - self.dent) * 0.2; self.push = push; wheel.push += push;
    },
  };
  return self;
}
