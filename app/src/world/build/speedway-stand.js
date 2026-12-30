// The grandstand of the speedway with the suites behind and above it, after the laser scan (heights, rows, openings) and photos of the race nights (docs/irwindale.md). Called by speedway.js.
import { M, frame } from './yard-pieces.js';
import { spot } from './speedway-atlas.js';

const PLAIN = 0, WALL = 18, LAMP = 2, GLASS = 14, CONCRETE = 7, METAL = 10;
const tint = (c, k) => c.map(v => v * k);
const ALU = [0.56, 0.565, 0.57], TREAD = [0.33, 0.335, 0.34], STEEL = [0.4, 0.41, 0.42], CREAM = [0.8, 0.77, 0.7], STUCCO = [0.74, 0.7, 0.62], DARK = [0.055, 0.055, 0.06];
const ROWS = 29, DEEP = 25, LOW = 1.2, HIGH = 13.6, RUN = DEEP / ROWS, UP = (HIGH - LOW) / (ROWS - 1), BACK = 38, ROOF = 24.6, DECK = 13.9; // from the scan, in metres; the last row is where the suites begin
const DOORS = [16.3, 39.1, 50.3, 72.2], DOOR = 1.3; // where people come out between the seats, on rows 3 to 7
const SHIRTS = [[0.09, 0.09, 0.1], [0.08, 0.08, 0.09], [0.13, 0.13, 0.15], [0.2, 0.21, 0.23], [0.3, 0.3, 0.31], [0.78, 0.78, 0.76], [0.66, 0.66, 0.65], [0.46, 0.47, 0.48], [0.5, 0.13, 0.12], [0.62, 0.2, 0.16], [0.12, 0.17, 0.32], [0.2, 0.3, 0.46], [0.42, 0.37, 0.3], [0.26, 0.3, 0.24], [0.48, 0.3, 0.16], [0.44, 0.55, 0.64]], HEADS = [[0.86, 0.66, 0.52], [0.7, 0.48, 0.34], [0.22, 0.15, 0.1], [0.42, 0.28, 0.19], [0.08, 0.08, 0.09], [0.85, 0.85, 0.85]];

/** near: MeshB for what is only seen from close by. art: vertices with pictures. Returns the lamps on its roof: [[x, y, z, how strong]]. */
export function buildStand(X, near, art, ground, rnd) {
  const { T, main, rec, person } = X, [ax, az, bx, bz] = T.circuit.core.stand, L = Math.hypot(bx - ax, bz - az) / M, turn = -Math.atan2(bz - az, bx - ax);
  const base = Math.min(...[0, 0.5, 1].map(k => ground(ax + (bx - ax) * k, az + (bz - az) * k))) - 0.05 * M, F = frame(main, ax, az, base, turn), S = frame(near, ax, az, base, turn);
  // u along the front from its west end, d away from the track, h up
  const block = (u0, u1, d0, d1, h0, h1, c, m, G = F) => G.block(u0, u1, -d1, -d0, h0, h1, c, m), face = (l, c, m, n, G = F) => G.face(l.map(([u, d, h]) => [u, -d, h]), c, m, [n[0], -n[1], n[2]]), bar = (a, b, w, c, G = S, seg = 4) => G.bar([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], w, c, METAL, seg);
  const picture = (name, u0, u1, d, h0, h1) => { const n = F.N(0, 1, 0), c = [[u0, h0, 0, 0], [u1, h0, 1, 0], [u1, h1, 1, 1], [u0, h1, 0, 1]]; for (const e of [0, 1, 2, 0, 2, 3]) { const [u, h, a, b] = c[e]; art.push(...F.P(u, -d, h), ...n, 1, 1, 1, ...spot(name, a, b), 5); } }; // it looks at the track, where its left is the west
  const h = r => LOW + r * UP, looks = turn - Math.PI / 2, seat = (u, d, up, sits, yaw = looks) => { const p = F.P(u, -d, up); person(p[0], p[2], 0, yaw, sits); X.people.at(-1).y = p[1]; };

  // --- the wall in front, with signs, and a railing on it
  block(0, L, -1.5, 0.05, -0.6, LOW - 0.12, tint(CREAM, 0.95), CONCRETE); face([[0, -1.5, LOW - 0.11], [L, -1.5, LOW - 0.11], [L, 0, LOW - 0.11], [0, 0, LOW - 0.11]], ALU, METAL, [0, 0, 1]);
  for (const t of [0.5, 1.02]) bar([0, -1.42, LOW + t], [L, -1.42, LOW + t], 0.045, ALU); for (let u = 0; u <= L; u += 1.8) bar([u, -1.42, LOW - 0.1], [u, -1.42, LOW + 1.02], 0.04, ALU);
  for (let k = 0; k < 14; k++) picture(`wall${k * 5 % 12 + 1}`, 0.4 + k * 6.2, 5.7 + k * 6.2, -1.53, 0.08, 0.98);

  // --- the rows, in eight sections with stairs between them
  const each = L / 8, stair = 0.6; let flat = 0;
  const somebody = (u, d, up) => { // a shirt and a head, too many of them to be modelled
    const c = tint(SHIRTS[Math.floor(rnd() * SHIRTS.length)], 0.75 + rnd() * 0.4), k = HEADS[Math.floor(rnd() * HEADS.length)], w = 0.19 + rnd() * 0.05, t = up + 0.52 + rnd() * 0.12, o = (rnd() - 0.5) * 0.06, n = [0, -0.93, 0.36]; flat++;
    face([[u - w, d, up - 0.05], [u + w, d, up - 0.05], [u + w * 0.86 + o, d + 0.05, t], [u - w * 0.86 + o, d + 0.05, t]], c, PLAIN, n); face([[u - 0.095 + o, d, t], [u + 0.095 + o, d, t], [u + 0.085 + o, d + 0.02, t + 0.25], [u - 0.085 + o, d + 0.02, t + 0.25]], k, PLAIN, n);
  };
  for (let r = 0; r < ROWS; r++) {
    const d = r * RUN, y = h(r), open = r >= 3 && r <= 7;
    for (let s = 0; s < 8; s++) {
      const u0 = s * each + (s ? stair : 0.15), u1 = (s + 1) * each - (s < 7 ? stair : 0.15), door = open && DOORS.find(u => u > u0 && u < u1), parts = door ? [[u0, door - DOOR], [door + DOOR, u1]] : [[u0, u1]];
      for (const [p, q] of parts) {
        if (q - p < 0.4) continue;
        face([[p, d, y], [q, d, y], [q, d + RUN, y], [p, d + RUN, y]], TREAD, METAL, [0, 0, 1]); face([[p, d + 0.02, y - UP], [q, d + 0.02, y - UP], [q, d + 0.02, y], [p, d + 0.02, y]], tint(TREAD, 0.5), PLAIN, [0, -1, 0]);
        face([[p, d + 0.5, y + 0.43], [q, d + 0.5, y + 0.43], [q, d + 0.8, y + 0.43], [p, d + 0.8, y + 0.43]], tint(ALU, 0.95 + 0.1 * (r % 2)), METAL, [0, 0, 1]); face([[p, d + 0.5, y + 0.36], [q, d + 0.5, y + 0.36], [q, d + 0.5, y + 0.43], [p, d + 0.5, y + 0.43]], tint(ALU, 0.8), METAL, [0, -1, 0]);
        const full = 0.86 - 0.16 * Math.abs(s - 3.5) / 3.5; for (let u = p + 0.3; u < q - 0.2; u += 0.5) if (rnd() < full) { if (r < 9 && rnd() < 0.3 - r * 0.02) seat(u, d + 0.62, y, rnd() < 0.85, looks + (rnd() - 0.5) * 0.3); else somebody(u + (rnd() - 0.5) * 0.12, d + 0.56, y + 0.45 + (rnd() < 0.08 ? 0.35 : 0)); } // some stand
      }
      if (door && r === 3) { // a way in through the seats: walls of concrete, dark behind
        const d1 = 8 * RUN, top = h(8); block(door - DOOR - 0.12, door - DOOR, d, d1, y - 0.3, top + 0.1, tint(CREAM, 0.75), CONCRETE); block(door + DOOR, door + DOOR + 0.12, d, d1, y - 0.3, top + 0.1, tint(CREAM, 0.75), CONCRETE);
        face([[door - DOOR, d, y], [door + DOOR, d, y], [door + DOOR, d1, y], [door - DOOR, d1, y]], TREAD, CONCRETE, [0, 0, 1]); face([[door - DOOR, d1, y], [door + DOOR, d1, y], [door + DOOR, d1, top], [door - DOOR, d1, top]], DARK, PLAIN, [0, -1, 0]); block(door - DOOR, door + DOOR, d1 - 0.1, d1, top - 0.28, top + 0.1, tint(CREAM, 0.85), CONCRETE);
        for (const u of [door - DOOR, door + DOOR]) bar([u, d, y + 0.95], [u, d1, top + 1.0], 0.045, ALU); bar([door - DOOR, d1, top + 1.0], [door + DOOR, d1, top + 1.0], 0.045, ALU);
      }
      if (s) { const u = s * each; for (const k of [0, 0.5]) { const q = d + RUN * k, z = y - UP * (0.5 - k); face([[u - stair, q, z], [u + stair, q, z], [u + stair, q + RUN / 2, z], [u - stair, q + RUN / 2, z]], tint(ALU, 0.8), METAL, [0, 0, 1]); face([[u - stair, q, z - UP / 2], [u + stair, q, z - UP / 2], [u + stair, q, z], [u - stair, q, z]], tint(ALU, 0.45), PLAIN, [0, -1, 0]); face([[u - stair, q, z + 0.004], [u + stair, q, z + 0.004], [u + stair, q + 0.06, z + 0.004], [u - stair, q + 0.06, z + 0.004]], [0.78, 0.62, 0.12], PLAIN, [0, 0, 1], S); } }
    }
  }
  for (let s = 1; s < 8; s++) for (let r = 1; r < ROWS - 1; r += 3) { const u = s * each; bar([u, r * RUN, h(r) - 0.1], [u, r * RUN, h(r) + 0.9], 0.045, ALU); bar([u, (r + 1.6) * RUN, h(r + 1.6) - 0.1], [u, (r + 1.6) * RUN, h(r + 1.6) + 0.9], 0.045, ALU); bar([u, r * RUN, h(r) + 0.9], [u, (r + 1.6) * RUN, h(r + 1.6) + 0.9], 0.045, ALU); }

  // --- what carries it: a frame on both sides, with braces; closed further in
  for (const u of [0, L]) {
    const out = u ? 1 : -1, w = u - out * 0.05; face([[w, 0, LOW - 0.6], [w, DEEP, HIGH - 0.45], [w, DEEP, HIGH + 0.25], [w, 0, LOW + 0.1]], tint(CREAM, 0.85), CONCRETE, [out, 0, 0]); bar([u, 0, LOW + 1.05], [u, DEEP, HIGH + 1.05], 0.05, ALU); bar([u, 0, LOW + 0.6], [u, DEEP, HIGH + 0.6], 0.04, ALU); for (let r = 0; r <= ROWS; r += 2) bar([u, r * RUN, h(r)], [u, r * RUN, h(r) + 1.05], 0.04, ALU);
    for (let k = 1; k <= 5; k++) { const d = k * 5, t = LOW + (HIGH - LOW) * d / DEEP - 0.5, d0 = d - 5, t0 = LOW + (HIGH - LOW) * d0 / DEEP - 0.5; block(u - 0.15, u + 0.15, d - 0.15, d + 0.15, -0.8, t, STEEL, METAL); if (k > 1) { bar([u, d0, 0], [u, d, t - 0.2], 0.1, STEEL, F); bar([u, d, 0], [u, d0, t0 - 0.1], 0.1, STEEL, F); } }
    face([[u - out * 3.2, 1.5, -0.6], [u - out * 3.2, DEEP, -0.6], [u - out * 3.2, DEEP, HIGH - 0.5], [u - out * 3.2, 1.5, LOW]], [0.12, 0.12, 0.125], PLAIN, [out, 0, 0]);
  }

  // --- the suites: an open deck with people and light, a pale band, windows, the roof
  const col = 9, step = L / col, front = 24.7; block(0, L, DEEP, BACK, DECK - 0.45, DECK, [0.5, 0.49, 0.47], CONCRETE); face([[0, 29.6, DECK], [L, 29.6, DECK], [L, 29.6, 17], [0, 29.6, 17]], [0.17, 0.16, 0.15], PLAIN, [0, -1, 0]); face([[0, front, 17], [L, front, 17], [L, 29.6, 17], [0, 29.6, 17]], [0.36, 0.35, 0.33], PLAIN, [0, 0, -1]);
  for (let k = 0; k <= col; k++) { const u = Math.min(L - 0.25, Math.max(0.25, k * step)); block(u - 0.25, u + 0.25, front + 0.1, front + 0.6, DECK, ROOF - 1.2, tint(CREAM, 0.92), CONCRETE); if (k && k < col) picture(`sec${(k - 1) % 8 + 1}`, u - 0.32, u + 0.32, front + 0.07, DECK + 1.75, DECK + 2.6); }
  for (let k = 0; k < col * 2; k++) { const u = (k + 0.5) * step / 2; block(u - 0.7, u + 0.7, 26.8, 27.05, 16.9, 16.97, [1, 0.95, 0.82], LAMP); if (k % 4 === 1) block(u - 1.6, u + 1.6, 29.2, 29.6, DECK, DECK + 2.6, [[0.5, 0.12, 0.1], [0.14, 0.24, 0.42], [0.2, 0.2, 0.21]][k % 3], PLAIN); if (k % 4 === 3) block(u - 1.1, u + 1.1, 29.55, 29.62, DECK + 1.2, DECK + 2.3, [0.9, 0.8, 0.5], LAMP); } // stalls behind
  for (const t of [0.5, 1.05]) bar([0, front, DECK + t], [L, front, DECK + t], 0.05, [0.12, 0.2, 0.42], F); for (let u = 0; u <= L; u += 1.6) bar([u, front, DECK], [u, front, DECK + 1.05], 0.035, [0.12, 0.2, 0.42]);
  for (let k = 0; k < 44; k++) seat(1 + rnd() * (L - 2), front + 0.5 + rnd() ** 2 * 3.4, DECK, false, looks + (rnd() - 0.5) * (rnd() < 0.3 ? 5 : 0.7));
  block(0, L, front - 0.3, front + 0.4, 17, 18.35, CREAM, CONCRETE); block(0, L, front, BACK, 18.2, 18.35, tint(CREAM, 0.8), CONCRETE); face([[0, 26.1, 18.35], [L, 26.1, 18.35], [L, 26.1, 22.7], [0, 26.1, 22.7]], [0.09, 0.115, 0.14], 4, [0, -1, 0]);
  for (let u = 0; u <= L + 0.01; u += step / 4) block(u - 0.06, u + 0.06, 25.98, 26.12, 18.35, 22.7, tint(CREAM, 0.7), PLAIN); block(0, L, 25.96, 26.1, 21.2, 21.4, tint(CREAM, 0.75), PLAIN); bar([0, front - 0.15, 19.35], [L, front - 0.15, 19.35], 0.06, ALU, F); for (let u = 0; u <= L; u += 1.45) bar([u, front - 0.15, 18.35], [u, front - 0.15, 19.35], 0.035, ALU);
  for (let k = 0; k < 26; k++) seat(1 + rnd() * (L - 2), front + 0.45 + rnd() * 0.5, 18.35, false, looks + (rnd() - 0.5) * 0.6);
  block(-0.4, L + 0.4, front - 0.9, BACK + 0.3, 22.7, ROOF, CREAM, WALL); face([[-0.4, front - 0.9, ROOF + 0.01], [L + 0.4, front - 0.9, ROOF + 0.01], [L + 0.4, BACK + 0.3, ROOF + 0.01], [-0.4, BACK + 0.3, ROOF + 0.01]], [0.62, 0.61, 0.59], CONCRETE, [0, 0, 1]); block(-0.4, L + 0.4, front - 0.95, front - 0.88, 22.95, 23.2, [0.5, 0.1, 0.09], PLAIN); picture('name', L / 2 - 10, L / 2 + 10, front - 0.96, 22.86, 24.5);
  // the same windows after dark, with light behind them: [place, colour] of each corner
  X.panes = []; for (let k = 0; k < col * 4; k++) { const u0 = k * step / 4 + 0.08, u1 = (k + 1) * step / 4 - 0.08, on = rnd() < 0.8, w = 0.3 + rnd() * 0.35, warm = [1, 0.8 + rnd() * 0.1, 0.52 + rnd() * 0.2]; for (const [h0, h1, a, b] of [[18.5, 19.5, 0.35, 0.6], [19.5, 21.15, 0.6, 1], [21.45, 22.6, 1.15, 1.3]]) for (const [u, t, l] of [[u0, h0, a], [u1, h0, a], [u1, h1, b], [u0, h0, a], [u1, h1, b], [u0, h1, b]]) X.panes.push(...F.P(u, -26.07, t), ...warm.map(c => c * l * (on ? w : 0.06))); }
  // back and sides, with doors and windows toward the car park
  const wall = (u0, d0, u1, d1, n) => { face([[u0, d0, -1.2], [u1, d1, -1.2], [u1, d1, 22.7], [u0, d0, 22.7]], STUCCO, WALL, n); }; wall(0, BACK, L, BACK, [0, 1, 0]); wall(0, DEEP + 4.6, 0, BACK, [-1, 0, 0]); wall(L, DEEP + 4.6, L, BACK, [1, 0, 0]); for (const u of [0, L]) face([[u, DEEP, -1.2], [u, DEEP + 4.6, -1.2], [u, DEEP + 4.6, DECK], [u, DEEP, DECK]], STUCCO, WALL, [u ? 1 : -1, 0, 0]);
  for (let k = 0; k < 14; k++) { const u = 3 + k * (L - 6) / 13; block(u - 0.3, u + 0.3, BACK, BACK + 0.25, -1, 22.7, tint(STUCCO, 0.9), WALL); if (k < 13) { const w = (L - 6) / 13; for (const t of [14.9, 19]) face([[u + 0.8, BACK + 0.03, t], [u + w - 0.8, BACK + 0.03, t], [u + w - 0.8, BACK + 0.03, t + 1.9], [u + 0.8, BACK + 0.03, t + 1.9]], [0.18, 0.21, 0.25], GLASS, [0, 1, 0]); block(u + 1, u + w - 1, BACK, BACK + 0.06, -0.6, 2.7, k % 3 ? [0.3, 0.31, 0.33] : [0.36, 0.12, 0.1], METAL); } }
  { const w = 3.6, d = 3; block(40.6 - w, 40.6 + w, 41 - d, 41 + d, -1.2, 26.8, tint(STUCCO, 1.04), WALL); block(40.6 - w - 0.2, 40.6 + w + 0.2, 41 - d - 0.2, 41 + d + 0.2, 26.8, 27.2, tint(CREAM, 0.9), CONCRETE); }
  for (const [u, d, w, e, t] of [[13, 34, 2.2, 1.4, 1.5], [22, 33, 1.5, 1.5, 1.1], [35, 35, 2.6, 1.3, 1.7], [48, 33.5, 1.4, 1.4, 1.1], [62, 34.5, 2.4, 1.4, 1.6], [74, 34, 1.6, 1.5, 1.2]]) block(u - w, u + w, d - e, d + e, ROOF, ROOF + t, [0.55, 0.56, 0.56], METAL); // air conditioning

  // --- eight racks of floodlights on the roof, in pairs
  const lamps = [];
  for (const mid of [11, 32, 56, 77]) for (const k of [-1, 1]) {
    const u = mid + k * 3.4, d = 27.5, t = ROOF + 6.6; for (const s of [-1.5, 1.5]) { bar([u + s, d, ROOF], [u + s, d, t + 1.6], 0.16, STEEL, F, 6); bar([u + s, d + 2.4, ROOF], [u + s, d, t - 1], 0.08, STEEL); }
    for (const e of [0, 1.15]) { bar([u - 2.7, d - 0.15, t + e], [u + 2.7, d - 0.15, t + e], 0.1, STEEL, F); for (let i = 0; i < 6; i++) { const v = u - 2.5 + i, q = [v, d - 0.3, t + e + 0.2]; block(q[0] - 0.36, q[0] + 0.36, q[1] - 0.02, q[1] + 0.3, q[2] - 0.32, q[2] + 0.34, [0.42, 0.43, 0.44], METAL, S); face([[v - 0.33, q[1] - 0.12, q[2] - 0.36], [v + 0.33, q[1] - 0.12, q[2] - 0.36], [v + 0.33, q[1] - 0.03, q[2] + 0.31], [v - 0.33, q[1] - 0.03, q[2] + 0.31]], [1, 0.98, 0.92], LAMP, [0, -0.95, -0.3]); } }
    lamps.push([...F.P(u, -d, t + 0.8), 1.35]);
  }
  const p = F.P(L / 2, -BACK / 2 + 0.75, 0), q = F.P(40.6, -41, 0); rec.b.push([p[0], p[2], L / 2 * M, (BACK / 2 + 0.75) * M, turn], [q[0], q[2], 3.6 * M, 3 * M, turn]); X.crowd.push([p[0], p[2]]); X.measured = { ...X.measured, seated: flat };
  return lamps;
}
