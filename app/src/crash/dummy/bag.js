// The driver's airbag: an inflator blows gas into a bag that cannot stretch much; the gas presses on whatever part of the dummy is in the bag, and leaves through vents. Pressure is the same everywhere in the bag, as in the uniform pressure models of occupant simulation.
import { SKIN, outside } from './skin.js';

const AIR = 101325;
/** wide, deep: half sizes of the full bag, m and full: how much blunter than an ellipsoid (2) it is: a flat bag of 30 in blown up, 65 l. fires: s after the sensor. gas: J, pressure times volume of all the gas; blows: s it takes. vent: m², two holes of 1.7 in and what the cloth lets through, with their flow figure. hot: gas constant times temperature, J/kg. tent: how much wider than what presses on it a dent can get, m. ribs: the breastbone's share of its push on the chest, the rest goes to the shoulders and the sides. */
export const BAG = { wide: 0.29, deep: 0.165, full: 2.4, fires: 0.008, gas: 9500, blows: 0.03, vent: 0.0030, hot: 1.3e5, count: 340, tent: 0.06, ribs: 0.3 };

export function createBag(solver, figure, cabin) {
  const { wheel } = cabin, dt = solver.dt, { wide: W, deep: D, full: E } = BAG, dirs = [], skins = SKIN.filter(s => figure.of[s.part] !== undefined && !/thigh|pelvis/.test(s.part)).map(s => ({ ...s, body: figure.of[s.part], mid: s.at || s.a.map((v, i) => (v + s.b[i]) / 2), reach: s.half ? s.half[2] : s.r, wide: 0 })), o = [0, 0, 0], far = [0, 0, 0]; let all = 0;
  for (let i = 0; i < BAG.count; i++) { // places spread over it. n: where, in parts of its half sizes; [2] is toward the driver. out: which way is outward there; area: of the piece around it
    const y = 1 - 2 * (i + 0.5) / BAG.count, r = Math.sqrt(1 - y * y), a = i * 2.399963, k = (r ** E + Math.abs(y) ** E) ** (-1 / E), n = [r * Math.cos(a) * k, r * Math.sin(a) * k, y * k], v = k ** 3 * W * W * D * 4 * Math.PI / BAG.count; all += v / 3; if (y < -0.35) continue;
    const e = (r * k) ** (E - 1) / W, c = [Math.cos(a) * e, Math.sin(a) * e, Math.sign(y) * Math.abs(n[2]) ** (E - 1) / D], l = Math.hypot(...c), out = c.map(q => q / l); dirs.push({ n, out, area: v / (n[0] * W * out[0] + n[1] * W * out[1] + n[2] * D * out[2]), near: [] });
  }
  const self = {
    from: Infinity, gas: 0, size: 0, full: 0, press: 0, push: 0, dent: 0, middle: [0, 0, 0], tick: 0, most: 0, on: {},
    fire(t) { self.from = Math.min(self.from, t + BAG.fires); },
    step(t) {
      if (t < self.from) return; const s = t - self.from;
      if (s < BAG.blows) self.gas += BAG.gas * (Math.PI / 2 / BAG.blows) * Math.sin(Math.PI * s / BAG.blows) * dt; // the flow swells and fades
      const room = all * (1 + self.press / 1.5e5), full = self.full = Math.min(1, self.gas / AIR / all); self.size = Math.cbrt(Math.max(1e-3, Math.max(full, self.size ** 3))); const p = self.press = Math.max(0, full < 1 && self.dent < all * (1 - full) ? 0 : self.gas / Math.max(room * 0.25, room - self.dent) - AIR); self.most = Math.max(self.most, p);
      if (p > 0) self.gas -= BAG.vent * Math.sqrt(2 * (p + AIR) * p * BAG.hot) * dt;
      // ---- where it is: on the hub, toward the driver
      const { at, axis, side } = wheel, vx = axis[1] * side[2] - axis[2] * side[1], vy = axis[2] * side[0] - axis[0] * side[2], vz = axis[0] * side[1] - axis[1] * side[0], w = BAG.wide * self.size, d = BAG.deep * self.size, m = self.middle; for (let i = 0; i < 3; i++) m[i] = at[i] + axis[i] * (d * 0.92 - 0.02);
      const { P, R } = solver, sunk = figure.chest.d, look = self.tick++ % 20 === 0; let dent = 0, push = 0; for (const k in self.on) self.on[k] = 0;
      // The cloth between the bag's shape and what sinks into it is pulled along like a tent: a part that is `deep` in the bag dents it that much wider around itself (at 45 degrees and less), and all of the dent presses on it.
      if (look) for (const h of skins) {
        const c = solver.out(h.body, h.mid), dx = c[0] - m[0], dy = c[1] - m[1], dz = c[2] - m[2], u = dx * side[0] + dy * side[1] + dz * side[2], v = dx * vx + dy * vy + dz * vz, a = dx * axis[0] + dy * axis[1] + dz * axis[2], far = Math.hypot(u, v) / w, top = far < 1 ? d * (1 - far ** E) ** (1 / E) : 0; h.wide = Math.max(0, Math.min(BAG.tent, 0.45 * (top + h.reach - a), 4 * w * (1 - far)));
      }
      for (const q of dirs) {
        const a = q.n[0] * w, b = q.n[1] * w, c = q.n[2] * d, x = m[0] + side[0] * a + vx * b + axis[0] * c, y = m[1] + side[1] * a + vy * b + axis[1] * c, z = m[2] + side[2] * a + vz * b + axis[2] * c;
        if (look) { q.near.length = 0; for (const h of skins) { const l = solver.into(h.body, [x, y, z]); if (outside(h, l[0], l[1], l[2], o, sunk) < 0.06 + BAG.tent) q.near.push(h); } }
        let deep = 0, who = null, off = 0; for (const h of q.near) { const r = h.body * 9, i = h.body * 3, px = x - P[i], py = y - P[i + 1], pz = z - P[i + 2], e = -outside(h, R[r] * px + R[r + 3] * py + R[r + 6] * pz, R[r + 1] * px + R[r + 4] * py + R[r + 7] * pz, R[r + 2] * px + R[r + 5] * py + R[r + 8] * pz, o, sunk); if (e + h.wide > deep) { deep = e + h.wide; who = h; off = Math.max(0, -e); far[0] = R[r] * o[0] + R[r + 1] * o[1] + R[r + 2] * o[2]; far[1] = R[r + 3] * o[0] + R[r + 4] * o[1] + R[r + 5] * o[2]; far[2] = R[r + 6] * o[0] + R[r + 7] * o[1] + R[r + 8] * o[2]; } }
        if (!who) continue; const area = q.area * self.size ** 2, f = p * area * Math.min(1, deep / 0.01), nx = side[0] * q.out[0] + vx * q.out[1] + axis[0] * q.out[2], ny = side[1] * q.out[0] + vy * q.out[1] + axis[1] * q.out[2], nz = side[2] * q.out[0] + vz * q.out[1] + axis[2] * q.out[2]; dent += deep * area;
        figure.load(who.body, x - far[0] * off, y - far[1] * off, z - far[2] * off, f * nx, f * ny, f * nz, who.front ? BAG.ribs : 0); push += f * q.out[2]; self.on[who.part] = (self.on[who.part] || 0) + f;
      }
      self.dent += (dent - self.dent) * 0.2; self.push = push; wheel.push += push;
    },
  };
  return self;
}
