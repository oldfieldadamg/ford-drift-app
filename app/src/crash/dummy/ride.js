// Puts the dummy into a finished crash film and works out what happens to it: it is seated, belted, and then the cabin moves the way it did in the film. Returns pictures of it and the readings of its load cells.
import { createBag } from './bag.js';
import { createBelt } from './belt.js';
import { CABINS, seating } from './cabins.js';
import { createCabin, squeeze } from './cabin.js';
import { createFigure } from './figure.js';
import { backing } from './backing.js';
import { createDrape, createSide } from './lining.js';
import { createOutside } from './shell.js';
import { SKIN, outside } from './skin.js';
import { createSolver, rotate, times, turnOf } from './solver.js';

export const RATE = 20000, WEBS = [30, 18]; // steps a second; points of the drawn belt, chest and hips
const RIM = { k: 1.5e5, most: 1800, up: 3e4, deep: 0.05, hard: 3e5, mu: 0.35, back: 5 }, HUB = { k: 1.2e5, most: 4000, up: 3e4, deep: 0.05, hard: 3e5, mu: 0.35, back: 5, cap: 12000 }, ROAD = { k: 3e6, most: 1.6e4, up: 0, deep: 9, hard: 1, mu: 0.6, back: 5 }, STEEL = { k: 3e6, most: 5e4, up: 0, deep: 9, hard: 1, mu: 0.35, back: 5 }, SELF = { k: 9e4, most: 1e9, up: 0, deep: 9, hard: 1, mu: 0.3, back: 2 };
/** What sets off the pretensioner, the airbag in the wheel and the curtain: m/s that the car loses or gains within 20 ms, in all, toward the rear, sideways; door: m/s at which its skin is dented in at any of five places along it; lean: sine of the angle it rolled to. drops: s until the curtain is down. */
export const SENSE = { belt: 1.6, front: 1.3, side: 1.5, door: 4, lean: 0.75, drops: 0.015 };
const TELLS = { skull: 'Head', forehead: 'Head', face: 'Face', chin: 'Chin', chest: 'Chest', belly: 'Belly', knee: 'Knee', shin: 'Shin', shoulder: 'Shoulder', arm: 'Arm', elbow: 'Elbow', hand: 'Hand', fingers: 'Hand', hip: 'Hip', thigh: 'Thigh', back: 'Back', seat: 'Hip', heel: 'Foot', sole: 'Foot', toes: 'Foot' };

/**
 * film: of crash(). belt, bag: worn, and on board (cars that have none get none). open, openR: when the driver's and the passenger's window are gone, s. long: no longer than this, s. share: called now and then with how much is done, 0 to 1.
 * Returns { times, parts, poses: 7 numbers a part (place, turn) for each picture, sunk: the breastbone, web: the belt, ends: where it is held, body: the car's floor below the hips and which way its left, top and front are, seat: how both seats have moved since the start (benches() in cabin.js), bag: [size, pressure, how full, middle], wheel: [pushed in, middle, axis, side], curtain: [s since it fell, half sizes, middle, up, along, inward, how far each point of its grid (FOLDS) is pushed inward], away: which round places are outside the car, burst: [s, x, y, z] when and where the dummy itself broke the driver's window, or null, cells: { t, ... } the readings, hits }.
 */
export function ride(film, { belt = true, bag = true, open = Infinity, openR = Infinity, long = Infinity, share } = {}) {
  const id = film.car, cab = CABINS[id], dt = 1 / RATE, solver = createSolver({ dt }), cabin = createCabin(film, cab, { open, openR }), figure = createFigure(solver, { seat: seating(cab) }), { P, Q, V, W, A, R } = solver, { balls, of, list, chest } = figure;
  cabin.move(0, true);
  // ---- into the car as it stands at the start: on the road, or tilted on its cart
  {
    const at = (F, i) => cabin.places(F, i), sees = F => { const [a, b, c, d, e] = ['a', 'b', 'c', 'd', 'e'].map(k => at(F, cabin.body[k])), un = v => { const l = Math.hypot(...v); return v.map(k => k / l); }, x = un(b.map((v, i) => v - d[i])), z0 = c.map((v, i) => v - e[i]), y = un([z0[1] * x[2] - z0[2] * x[1], z0[2] * x[0] - z0[0] * x[2], z0[0] * x[1] - z0[1] * x[0]]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return { a, q: turnOf(x, y, z) }; };
    const one = sees(film.rest), two = sees(film.frames[0]), turn = times(two.q, [-one.q[0], -one.q[1], -one.q[2], one.q[3]]);
    for (const b of list) { P.set(rotate(turn, [0, 1, 2].map(i => P[b * 3 + i] - one.a[i])).map((v, i) => v + two.a[i]), b * 3); Q.set(times(turn, [...Q.subarray(b * 4, b * 4 + 4)]), b * 4); } solver.ready();
  }
  const web = belt ? createBelt(solver, figure, cabin, { modern: cab.modern }) : null, pillow = bag && cab.modern ? createBag(solver, figure, cabin) : null, { wheel, sheets } = cabin;
  // ---- what can touch what
  const pairs = []; for (const s of sheets) for (const b of balls) if (!s.ghost && cabin.meets(s, b)) pairs.push({ s, b, m: { deep: 0, F: 0 }, far: false, was: 0 });
  const ring = balls.filter(b => !['hand', 'fingers', 'heel', 'sole', 'toes', 'seat', 'back', 'hip', 'skull'].includes(b.what)).map(b => ({ b, m: { deep: 0, F: 0 }, h: { deep: 0, F: 0 } })), road = balls.map(b => ({ b, m: { deep: 0, F: 0 }, post: { deep: 0, F: 0 } })), post = film.shapes.findIndex(q => q.kind === 'pole'), pole = post < 0 ? null : { x: film.things[0][post * 4], z: film.things[0][post * 4 + 2], r: film.shapes[post].r };
  const own = []; for (const s of SKIN) if (/thorax|abdomen|pelvis|thigh/.test(s.part)) for (const b of balls) if (/forearm|hand|head/.test(b.part) || (b.what === 'elbow' && /thorax|abdomen|pelvis/.test(s.part))) own.push({ s: { ...s, body: of[s.part] }, b, m: { deep: 0, F: 0 }, near: false });
  const grips = ['L', 'R'].map(s => { const b = of['hand' + s], p = solver.out(b, [0, -0.055, 0.02]), d = p.map((v, i) => v - wheel.at[i]); return { b, own: [0, -0.055, 0.02], a: d.reduce((q, v, i) => q + v * wheel.axis[i], 0), d, on: true }; }), o = [0, 0, 0], sp = [0, 0, 0], hits = new Map(), knees = { L: 0, R: 0 };
  { for (const g of grips) { const { axis, side } = wheel, vy = [axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2], axis[0] * side[1] - axis[1] * side[0]]; let u = g.d.reduce((q, v, i) => q + v * side[i], 0), v = g.d.reduce((q, w, i) => q + w * vy[i], 0); const l = Math.hypot(u, v) / wheel.r; g.u = u / l; g.v = v / l; } }
  const told = (b, name, N, t) => { if (N < 60) return; const key = (TELLS[b.what] || b.what) + (/(L|R)$/.test(b.part) ? b.part.slice(-1) : '') + '>' + name, h = hits.get(key); if (!h) hits.set(key, { who: TELLS[b.what] || b.what, side: /(L|R)$/.test(b.part) ? b.part.slice(-1) : '', on: name, from: t, most: N, at: t }); else if (N > h.most) { h.most = N; h.at = t; } };
  /** Pushes on a round place with N along n and rubs against what moves with (sx, sy, sz). */
  const press = (b, N, nx, ny, nz, sx, sy, sz, mu, px, py, pz) => {
    const rx = b.v[0] - sx, ry = b.v[1] - sy, rz = b.v[2] - sz, vn = rx * nx + ry * ny + rz * nz, tx = rx - vn * nx, ty = ry - vn * ny, tz = rz - vn * nz, c = Math.min(mu * N / (Math.sqrt(tx * tx + ty * ty + tz * tz) + 0.02), 0.12 * solver.mass(b.body) / dt), fx = N * nx - c * tx, fy = N * ny - c * ty, fz = N * nz - c * tz;
    figure.load(b.body, px, py, pz, fx, fy, fz, b.front ? 1 : 0); if (b.what === 'knee') { const r = b.body * 9; knees[b.part.slice(-1)] += R[r + 1] * fx + R[r + 4] * fy + R[r + 7] * fz; } return [fx, fy, fz];
  };
  const beyond = createOutside(cabin, balls, squeeze), beside = createSide({ ...cabin, backed: backing(film) }, balls, squeeze), drape = cabin.curtain ? createDrape(cabin.curtain, cabin.lining, cabin.pane, pole) : null; let tick = 0;
  const step = (t, still, slow) => {
    cabin.move(t, still); if (slow) for (let i = 0; i < list.length * 3; i++) { V[i] *= 1 - slow; W[i] *= 1 - slow; } if (slow) chest.v *= 1 - slow;
    solver.begin(); wheel.push = 0; knees.L = knees.R = 0; for (const b of balls) figure.spot(b);
    const look = tick++ % 20 === 0; if (!still) drape?.update(t);
    for (const p of pairs) {
      const { s, b, m } = p; if (t > s.until || t < s.from || b.away) continue; let dx = b.at[0] - s.at[0], dy = b.at[1] - s.at[1], dz = b.at[2] - s.at[2]; const hung = s === cabin.curtain ? drape.at((dx * s.e[0] + dy * s.e[1] + dz * s.e[2]) / s.u, (dx * s.f[0] + dy * s.f[1] + dz * s.f[2]) / s.v) : 0; const fast = hung ? drape.fast : 0; if (hung) { dx -= hung * s.n[0]; dy -= hung * s.n[1]; dz -= hung * s.n[2]; } const h = dx * s.n[0] + dy * s.n[1] + dz * s.n[2];
      if (look) { p.far = h > b.r + 0.08 || h < -0.35; if (p.far) { m.deep = m.F = 0; } } if (p.far || h > b.r || h < -0.3) { p.was = 0; if (m.deep > 0) squeeze(m, 0, b.k, s, dt); continue; }
      if (b.r - h > 0.045 && b.r - h > p.was + 0.02 && !s.blown) { p.was = 0; continue; } // it came around the edge and is behind the surface, not in it
      let u = dx * s.e[0] + dy * s.e[1] + dz * s.e[2], v = dx * s.f[0] + dy * s.f[1] + dz * s.f[2]; const cu = u < -s.u ? -s.u : u > s.u ? s.u : u, cv = v < -s.v ? -s.v : v > s.v ? s.v : v; let nx = s.n[0], ny = s.n[1], nz = s.n[2], d = b.r - h;
      if (cu !== u || cv !== v) { const ex = dx - cu * s.e[0] - cv * s.f[0], ey = dy - cu * s.e[1] - cv * s.f[1], ez = dz - cu * s.e[2] - cv * s.f[2], l = Math.sqrt(ex * ex + ey * ey + ez * ez); if (l >= b.r || h < 0) { p.was = 0; if (m.deep > 0) squeeze(m, 0, b.k, s, dt); continue; } nx = ex / l; ny = ey / l; nz = ez / l; d = b.r - l; }
      p.was = d; if (s.blown) d = Math.min(d, (t - s.from) * 9); // it unfolds beside whatever is there
      const g = hung ? fast : 0, sx = s.sp[0] + cu * s.wu[0] + cv * s.wv[0] + g * s.n[0], sy = s.sp[1] + cu * s.wu[1] + cv * s.wv[1] + g * s.n[1], sz = s.sp[2] + cu * s.wu[2] + cv * s.wv[2] + g * s.n[2], vn = (b.v[0] - sx) * nx + (b.v[1] - sy) * ny + (b.v[2] - sz) * nz, N = squeeze(m, d, b.k, s, dt) * Math.max(0.2, Math.min(1.5, 1 - (s.back <= 4 ? 0.35 : 0.06) * vn)); if (N <= 0) continue;
      press(b, N, nx, ny, nz, sx, sy, sz, s.mu, b.at[0] - nx * b.r, b.at[1] - ny * b.r, b.at[2] - nz * b.r); if (!still) told(b, s.name, N, t);
    }
    beside(t, dt, press, still ? () => {} : told); if (!still) beyond(t, dt, press, told);
    // ---- the wheel: its rim, its hub, and the column that folds
    { const { at, axis, sp: ws } = wheel;
      for (const q of ring) {
        const { b, m, h } = q; if (b.away) continue; const dx = b.at[0] - at[0], dy = b.at[1] - at[1], dz = b.at[2] - at[2], a = dx * axis[0] + dy * axis[1] + dz * axis[2]; if (a > 0.25 || a < -0.2) { m.deep = m.F = h.deep = h.F = 0; continue; } let px = dx - a * axis[0], py = dy - a * axis[1], pz = dz - a * axis[2]; const l = Math.sqrt(px * px + py * py + pz * pz) || 1e-9, g = wheel.r / l, ex = dx - px * g, ey = dy - py * g, ez = dz - pz * g, e = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-9, d = b.r + wheel.tube - e;
        const speed = (nx, ny, nz) => (b.v[0] - ws[0]) * nx + (b.v[1] - ws[1]) * ny + (b.v[2] - ws[2]) * nz;
        if (d > 0 || m.deep > 0) { const nx = ex / e, ny = ey / e, nz = ez / e, N = squeeze(m, Math.max(0, d), b.k, RIM, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.06 * speed(nx, ny, nz))); if (d > 0 && N > 0) { const f = press(b, N, nx, ny, nz, ws[0], ws[1], ws[2], RIM.mu, b.at[0] - nx * b.r, b.at[1] - ny * b.r, b.at[2] - nz * b.r); wheel.push += f[0] * axis[0] + f[1] * axis[1] + f[2] * axis[2]; if (!still) told(b, 'steering wheel', N, t); } }
        const c = b.r - (a + wheel.hub); if ((c > 0 && l < 0.085) || h.deep > 0) { const N = squeeze(h, l < 0.085 ? Math.max(0, c) : 0, b.k, HUB, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.06 * speed(...axis))); if (N > 0) { press(b, N, axis[0], axis[1], axis[2], ws[0], ws[1], ws[2], HUB.mu, b.at[0] - axis[0] * b.r, b.at[1] - axis[1] * b.r, b.at[2] - axis[2] * b.r); wheel.push += N; if (!still) told(b, 'steering wheel hub', N, t); } }
      }
      for (const g of grips) if (g.on) { const { side } = wheel, vx = axis[1] * side[2] - axis[2] * side[1], vy = axis[2] * side[0] - axis[0] * side[2], vz = axis[0] * side[1] - axis[1] * side[0], h = solver.out(g.b, g.own); solver.speed(g.b, ...h, sp); const f = [0, 1, 2].map(i => -2500 * (h[i] - at[i] - side[i] * g.u - [vx, vy, vz][i] * g.v) - 25 * (sp[i] - ws[i])); if (!still && Math.hypot(...f) > 110) g.on = false; else solver.push(g.b, ...h, ...f); }
    }
    // ---- against itself, and on the road if it leaves the car
    for (const q of own) { const { s, b, m } = q; if (look) { const l = solver.into(s.body, b.at); q.near = outside(s, l[0], l[1], l[2], o, chest.d) < b.r + 0.06; if (!q.near) m.deep = m.F = 0; } if (!q.near) continue; const l = solver.into(s.body, b.at), d = b.r - outside(s, l[0], l[1], l[2], o, chest.d), N0 = squeeze(m, Math.max(0, d), b.k, SELF, dt); if (d <= 0 || N0 <= 0) continue; const r = s.body * 9, nx = R[r] * o[0] + R[r + 1] * o[1] + R[r + 2] * o[2], ny = R[r + 3] * o[0] + R[r + 4] * o[1] + R[r + 5] * o[2], nz = R[r + 6] * o[0] + R[r + 7] * o[1] + R[r + 8] * o[2], x = b.at[0] - nx * b.r, y = b.at[1] - ny * b.r, z = b.at[2] - nz * b.r; solver.speed(s.body, x, y, z, sp); const vn = (b.v[0] - sp[0]) * nx + (b.v[1] - sp[1]) * ny + (b.v[2] - sp[2]) * nz, N = N0 * Math.max(0.2, Math.min(1.5, 1 - 0.1 * vn)), f = press(b, N, nx, ny, nz, sp[0], sp[1], sp[2], SELF.mu, x, y, z); figure.load(s.body, x, y, z, -f[0], -f[1], -f[2], s.front ? 1 : 0); }
    for (const q of road) { const { b, m } = q, d = b.r - b.at[1]; if (d <= 0) { m.deep = m.F = 0; continue; } const N = squeeze(m, d, b.k, ROAD, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.1 * b.v[1])); if (N > 0) { press(b, N, 0, 1, 0, 0, 0, 0, ROAD.mu, b.at[0], b.at[1] - b.r, b.at[2]); if (!still) told(b, 'road', N, t); } }
    if (pole && !still) for (const { b, post: m } of road) { // the pole of the side test: bare steel, the curtain airbag hangs in front of it
      const dx = b.at[0] - pole.x, dz = b.at[2] - pole.z, l = Math.sqrt(dx * dx + dz * dz) || 1e-9, d = b.r + pole.r - l; if (d <= 0) { if (m.deep) squeeze(m, 0, b.k, STEEL, dt); m.deep = m.F = 0; continue; }
      const nx = dx / l, nz = dz / l, N = squeeze(m, d, b.k, STEEL, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.1 * (b.v[0] * nx + b.v[2] * nz))); if (N > 0) { press(b, N, nx, 0, nz, 0, 0, 0, STEEL.mu, b.at[0] - nx * b.r, b.at[1], b.at[2] - nz * b.r); told(b, 'pole', N, t); }
    }
    web?.step(t, slow); pillow?.step(t);
    if (!still && pillow) for (const [k, N] of Object.entries(pillow.on)) if (N > 60) told({ what: k === 'head' ? 'face' : k === 'thorax' ? 'chest' : /arm/.test(k) ? 'arm' : k === 'abdomen' ? 'belly' : 'hand', part: k }, 'airbag', N, t);
    { const over = wheel.push - wheel.gives - Math.max(0, wheel.in - wheel.stroke) * 5e5; if (!still && (over > 0 || wheel.v > 0)) { wheel.v = Math.max(0, wheel.v + over / wheel.kg * dt); wheel.in += wheel.v * dt; } }
    solver.end();
  };
  // ---- seated: a quarter of a second for it to sink into the seat and for the belt to draw tight
  for (let i = 0; i < 0.16 * RATE; i++) step(-1, true, i < 0.12 * RATE ? 0.006 : 0.002);
  const shift = Object.fromEntries(list.map(b => [solver.names[b], Math.hypot(V[b * 3], V[b * 3 + 1], V[b * 3 + 2])]));
  for (const b of list) for (let a = 0; a < 3; a++) V[b * 3 + a] += film.v[a]; if (web) for (let i = 0; i < web.n; i++) for (let a = 0; a < 3; a++) web.speeds[i * 3 + a] += film.v[a]; hits.clear();
  // ---- the crash
  const end = Math.min(long, cabin.end), nb = list.length, out = { car: id, id: film.id, owner: balls.map(b => b.part), parts: list.map(b => solver.names[b]), times: [], poses: [], sunk: [], web: [], bag: [], wheel: [], curtain: [], away: [], ends: [], body: [], seat: [], fired: { belt: 0, front: 0, side: 0 }, belted: !!web, shift, cells: { t: [], head: [], neckZ: [], neckX: [], neckM: [], chest: [], sink: [], hips: [], femurL: [], femurR: [], shoulder: [], lap: [], press: [], paid: [] }, hits: [] }, c = out.cells; let next = 0;
  const before = [], G = 9.80665, felt = b => Math.hypot(A[b * 3], A[b * 3 + 1] + solver.gravity, A[b * 3 + 2]) / G;
  const shoot = t => { const p = new Float32Array(nb * 7); list.forEach((b, i) => { p.set(P.subarray(b * 3, b * 3 + 3), i * 7); p.set(Q.subarray(b * 4, b * 4 + 4), i * 7 + 3); }); out.times.push(t); out.poses.push(p); out.sunk.push(chest.d); const w = new Float32Array(web ? (WEBS[0] + WEBS[1]) * 3 : 0); web?.drawn(...WEBS, w, 0); out.web.push(w); out.bag.push(pillow ? [pillow.size, pillow.press, pillow.full, ...pillow.middle] : null); out.wheel.push([wheel.in, ...wheel.at, ...wheel.axis, ...wheel.side]);
    const s = cabin.curtain; out.curtain.push(s && t >= s.from ? [t - s.from, s.u, s.v, ...s.at, ...s.e, ...s.f, ...s.n, ...drape.by] : null); out.away.push(balls.flatMap((b, i) => (b.away ? [i] : []))); out.ends.push(['ring', 'buckle', 'end'].flatMap(k => [...cabin.pos.subarray(cabin.belt[k] * 3, cabin.belt[k] * 3 + 3)])); out.body.push(cabin.stands()); out.seat.push(cabin.seats[out.times.length - 1]); };
  for (let i = 0, t = 0; t <= end; i++, t = i * dt) {
    if (next < film.times.length && t >= film.times[next] - dt / 2) { shoot(t); if (!(next++ % 60)) share?.(t / end); }
    if (i % 20 === 0) { // the sensors: how much the car's speed changed within 20 ms, and how far it leans over
      const b = cabin.body.a * 3, now = [cabin.vel[b], cabin.vel[b + 1], cabin.vel[b + 2]]; if (!i) for (let a = 0; a < 3; a++) now[a] = film.v[a]; before.push(now);
      const old = before[Math.max(0, before.length - 21)], dv = now.map((v, a) => v - old[a]), s = cabin.wheel.axis, l = Math.hypot(s[0], s[2]) || 1, rear = (dv[0] * s[0] + dv[2] * s[2]) / l, aside = Math.abs(dv[0] * s[2] - dv[2] * s[0]) / l, { fired } = out;
      if (i && Math.hypot(...dv) > 0.35 && !web?.spool.locked) web?.lock();
      if (cab.modern && i) { // not in the first moment: the door's speed is not known yet
        const hard = Math.hypot(dv[0], dv[2]) > SENSE.belt, front = rear > SENSE.front, side = aside > SENSE.side || Math.abs(cabin.wheel.side[1]) > SENSE.lean || cabin.door.some(p => Math.abs(cabin.vel[p * 3] - now[0]) > SENSE.door);
        if ((hard || side) && !fired.belt) { fired.belt = t; web?.fire(t); } if (hard && front && !fired.front) { fired.front = t; pillow?.fire(t); } if (side && !fired.side) { fired.side = t; if (bag) cabin.curtain.from = t + SENSE.drops; }
      }
    }
    step(t, false, 0);
    if (i % 2 === 0) { const n = figure.cells(), k = s => { const b = of['thigh' + s], j = figure.joints['knee' + s], r = b * 9, y = [R[r + 1], R[r + 4], R[r + 7]], f = j.force; return knees[s] - (f[0] * y[0] + f[1] * y[1] + f[2] * y[2]) - 2.2 * (A[b * 3] * y[0] + (A[b * 3 + 1] + solver.gravity) * y[1] + A[b * 3 + 2] * y[2]); };
      c.t.push(t); c.head.push(felt(of.head)); c.neckZ.push(n.neck.Fz); c.neckX.push(n.neck.Fx); c.neckM.push(n.neck.My); c.chest.push(felt(of.thorax)); c.sink.push(chest.d); c.hips.push(felt(of.pelvis)); c.femurL.push(k('L')); c.femurR.push(k('R')); c.shoulder.push(web?.cells.shoulder || 0); c.lap.push(web?.cells.lap || 0); c.press.push(pillow?.press || 0); c.paid.push(web?.cells.paid || 0); }
    if (!Number.isFinite(P[0])) throw new Error(`the dummy came apart at ${t.toFixed(4)} s`);
  }
  out.burst = cabin.pane.burst || null; out.hits = [...hits.values()].sort((a, b) => a.from - b.from); return out;
}
