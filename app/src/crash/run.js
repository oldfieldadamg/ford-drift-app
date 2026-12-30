// Runs one crash test and keeps it: where every point was, a thousand pictures a second while it matters. What is shown later is only played from here, at any speed and from anywhere.
import { GLASS, LACQUER, TRIM } from './car-file.js';
import { createBackstop, createPillarBend, createRailBend } from './backstop.js';
import { buildCar } from './coupe.js';
import { PLANS } from './plans.js';
import { MPH, TESTS } from './tests.js';
import { createCovers } from './covers.js';
import { RATE } from './soft.js';

const G = 9.81, FINE = 0.001, COARSE = 0.004;

/** Shares of points around a place that give this place when the points move, bend or stretch evenly (moving least squares). near: numbers of the points. */
export function shares(at, near, x, y, z) {
  const M = new Float64Array(16), far = near.map(i => Math.hypot(at[i * 3] - x, at[i * 3 + 1] - y, at[i * 3 + 2] - z)), wide = Math.max(...far) * 1.05 + 1e-6, w = far.map(d => (1 - d / wide) ** 2 / (d * d + 1e-4) + 1e-9), rows = near.map(i => [1, at[i * 3] - x, at[i * 3 + 1] - y, at[i * 3 + 2] - z]);
  rows.forEach((r, k) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) M[a * 4 + b] += w[k] * r[a] * r[b]; });
  const soft = 2e-3 * M[0]; for (let a = 1; a < 4; a++) M[a * 5] += soft * 0.05; // points nearly in one plane: do not reach far out of it
  const g = [1, 0, 0, 0]; // solve M g = e0
  for (let a = 0; a < 4; a++) { let p = a; for (let b = a + 1; b < 4; b++) if (Math.abs(M[b * 4 + a]) > Math.abs(M[p * 4 + a])) p = b; if (p !== a) { for (let c = 0; c < 4; c++) [M[a * 4 + c], M[p * 4 + c]] = [M[p * 4 + c], M[a * 4 + c]]; [g[a], g[p]] = [g[p], g[a]]; } const d = M[a * 5] || 1e-12; for (let b = a + 1; b < 4; b++) { const q = M[b * 4 + a] / d; for (let c = a; c < 4; c++) M[b * 4 + c] -= q * M[a * 4 + c]; g[b] -= q * g[a]; } }
  for (let a = 3; a >= 0; a--) { for (let b = a + 1; b < 4; b++) g[a] -= M[a * 4 + b] * g[b]; g[a] /= M[a * 5] || 1e-12; }
  const out = rows.map((r, k) => w[k] * (g[0] * r[0] + g[1] * r[1] + g[2] * r[2] + g[3] * r[3])), sum = out.reduce((a, b) => a + b, 0);
  return out.map(v => v / sum);
}

/** Places on the skin that can touch things: about one for every 9 cm, each hung on the points of its panel. */
export function feelers(car, built, body) {
  const groups = new Map(), cells = new Set(), idx = [], share = [], area = [], on = [], AREA = 0.0075, N = 6;
  built.group.forEach((g, i) => { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); });
  const put = (g, x, y, z) => { const near = groups.get(g).map(i => [Math.hypot(body.x[i * 3] - x, body.x[i * 3 + 1] - y, body.x[i * 3 + 2] - z), i]).sort((a, b) => a[0] - b[0]).slice(0, N).map(p => p[1]); idx.push(...near); share.push(...shares(body.x, near, x, y, z)); area.push(AREA); on.push(g); };
  for (let i = 0; i < car.count; i++) {
    const p = car.parts[car.part[i]], g = p.group, k = car.kind[i]; if (!/^(door|fender|hood|trunk|bumper|shell|engine)/.test(g) || (p.bit && k !== GLASS) || !(k === LACQUER || k === TRIM || k === GLASS || g === 'engine')) continue;
    const [x, y, z] = [car.pos[i * 3], car.pos[i * 3 + 1], car.pos[i * 3 + 2]];
    if (g === 'shell') { const [a, b, c] = built.mould.home(g, x, y, z); if (!(Math.abs(a) > 0.66 || b > 1.22 || c < -1.98 || b < 0.24) || (b < 0.24 && Math.abs(c) > 1)) continue; } // only what lies outside
    const s = g === 'engine' ? 0.2 : 0.095, key = g + [x, y, z].map(v => Math.round(v / s)).join();
    if (!cells.has(key)) { cells.add(key); put(g, x, y, z); }
  }
  const n = area.length, W = Float64Array.from(share), I = Int32Array.from(idx, i => i * 3), eff = new Float64Array(n), used = new Float64Array(body.n);
  for (let p = 0; p < n; p++) for (let k = 0; k < N; k++) used[I[p * N + k] / 3] += Math.abs(W[p * N + k]);
  for (let p = 0; p < n; p++) { let s = 0; for (let k = 0; k < N; k++) s += W[p * N + k] ** 2 * body.w[I[p * N + k] / 3] * Math.max(1, used[I[p * N + k] / 3]); eff[p] = 1 / s; }
  return { on, n, N, I, W, eff, area: Float64Array.from(area) };
}

const SHEET = 0.01, OUT = 12; // m: room for a panel around the tyre; m/s: how fast it is moved out at most
const SQUASH = 0.02; // m: how far the tread gives before the rim carries
/** Wheels against the doors, sills and quarter panels: a tyre that is pushed back or torn off slides along them instead of through them. Returns what adds the forces of one step. */
const mean = (x, { at, share }) => { let a = 0, b = 0, c = 0; for (let k = 0; k < at.length; k++) { const p = at[k], h = share[k]; a += h * x[p]; b += h * x[p + 1]; c += h * x[p + 2]; } return [a, b, c]; };
/** The points of bumpers and fenders, and the middles between neighbours, each as a list of places in x. */
function grains({ names, group }) {
  const all = new Map(names.map((name, i) => [name, i * 3])), list = [];
  names.forEach((name, i) => {
    const m = /^((?:bumper|fender)\w)\.(\d)(\d)('?)$/.exec(name); if (!m) { if (/^(bumper|fender)/.test(group[i])) list.push([i * 3]); return; }
    const at = (a, b) => all.get(`${m[1]}.${+m[2] + a}${+m[3] + b}${m[4]}`), [o, r, u, d] = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)]; list.push([o]);
    for (const q of [[o, r], [o, u], [o, r, u, d]]) if (q.every(p => p !== undefined)) list.push(q);
  });
  return list;
}
export function wheelsOnBody(built, body, touch, nets) {
  const { hubs } = built;
  const { x, v, f, w } = body, { I, W, N, eff } = touch, list = [], spot = q => { let a = 0, b = 0, c = 0; for (let k = q * N; k < q * N + N; k++) { const p = I[k], h = W[k]; a += h * x[p]; b += h * x[p + 1]; c += h * x[p + 2]; } return [a, b, c]; }, near = hubs.map(() => []), close = hubs.map(() => []), all = [...grains(built).map(at => ({ at, share: at.map(() => 1 / at.length) })), ...nets.flatMap(net => net.place.map((at, k) => ({ at, share: net.share[k] })))].map(q => ({ ...q, whole: q.share.reduce((s, h) => s + h * h, 0) })); let step = 0;
  touch.on.forEach((g, q) => { if (/^(door|shell|bumper|fender)/.test(g)) list.push(q); });
  // what a net has inside a wheel while the car stands there only spans the wheel arch: there is no metal
  const within = ([a, b, c], thick) => hubs.some(h => { const i = h.inner * 3, o = h.outer * 3, m = [0, 1, 2].map(k => (x[i + k] + x[o + k]) / 2); return Math.abs(a - m[0]) < h.half + thick && Math.hypot(b - m[1], c - m[2]) < h.r + thick; }), loose = built.mould.same ? all : all.filter(q => !within(mean(x, q), SHEET + 0.004));
  if (!built.mould.same) { const inside = list.filter(q => !within(spot(q), 0.002)); list.splice(0, list.length, ...inside); }
  return () => {
    const look = step++ % 10 === 0;
    hubs.forEach((h, u) => {
      const i = h.inner * 3, o = h.outer * 3, cx = (x[i] + x[o]) / 2, cy = (x[i + 1] + x[o + 1]) / 2, cz = (x[i + 2] + x[o + 2]) / 2;
      if (look) near[u] = list.filter(q => { const [a, b, c] = spot(q); return (a - cx) ** 2 + (b - cy) ** 2 + (c - cz) ** 2 < (h.r > 0.3 ? (h.r + 0.11) ** 2 : 0.16); });
      if (look) close[u] = loose.filter(q => { const [a, b, c] = mean(x, q); return (a - cx) ** 2 + (b - cy) ** 2 + (c - cz) ** 2 < (h.r > 0.3 ? (h.r + 0.11) ** 2 : 0.16); });
      if (!near[u].length && !close[u].length) return;
      let ax = x[o] - x[i], ay = x[o + 1] - x[i + 1], az = x[o + 2] - x[i + 2]; const l = Math.sqrt(ax * ax + ay * ay + az * az); ax /= l; ay /= l; az /= l;
      // thin and light panels: a spring stiff enough would shake them apart, so their points are moved out, and what speed they had towards the wheel goes over to it
      for (const q of close[u]) {
        const [px, py, pz] = mean(x, q), dx = px - cx, dy = py - cy, dz = pz - cz, e = dx * ax + dy * ay + dz * az, rx = dx - e * ax, ry = dy - e * ay, rz = dz - e * az, r = Math.sqrt(rx * rx + ry * ry + rz * rz), side = h.half + SHEET - Math.abs(e), rim = h.r + SHEET - r; if (side <= 0 || rim <= 0) continue;
        const flat = side < rim, s = flat ? Math.sign(e) : 1 / (r || 1), nx = flat ? s * ax : s * rx, ny = flat ? s * ay : s * ry, nz = flat ? s * az : s * rz, out = Math.max(0, Math.min(1, 0.5 + e / l)), move = Math.min(OUT / RATE, (flat ? side : rim) * 0.5);
        const [vx, vy, vz] = mean(v, q), speed = nx * (vx - v[i] * (1 - out) - v[o] * out) + ny * (vy - v[i + 1] * (1 - out) - v[o + 1] * out) + nz * (vz - v[i + 2] * (1 - out) - v[o + 2] * out);
        let wp = 0; for (let k = 0; k < q.at.length; k++) wp += w[q.at[k] / 3] * q.share[k] ** 2; const J = speed < 0 ? -speed / (wp + w[i / 3] * (1 - out) ** 2 + w[o / 3] * out ** 2) : 0;
        for (let k = 0; k < q.at.length; k++) { const p = q.at[k], h = q.share[k], g = J * w[p / 3] * h, m = move * h / q.whole; x[p] += nx * m; x[p + 1] += ny * m; x[p + 2] += nz * m; v[p] += g * nx; v[p + 1] += g * ny; v[p + 2] += g * nz; }
        for (const [p, h] of [[i, 1 - out], [o, out]]) { const g = J * w[p / 3] * h; v[p] -= g * nx; v[p + 1] -= g * ny; v[p + 2] -= g * nz; }
      }
      for (const q of near[u]) {
        const [a, b, c] = spot(q), dx = a - cx, dy = b - cy, dz = c - cz, e = dx * ax + dy * ay + dz * az, rx = dx - e * ax, ry = dy - e * ay, rz = dz - e * az, r = Math.sqrt(rx * rx + ry * ry + rz * rz), side = h.half - Math.abs(e), rim = h.r - r; if (side <= 0 || rim <= 0) continue;
        const flat = side < rim, s = flat ? Math.sign(e) : 1 / (r || 1), nx = flat ? s * ax : s * rx, ny = flat ? s * ay : s * ry, nz = flat ? s * az : s * rz, out = Math.max(0, Math.min(1, 0.5 + e / l)); // out: share of the outer point of the axle
        let vx = -(v[i] * (1 - out) + v[o] * out), vy = -(v[i + 1] * (1 - out) + v[o + 1] * out), vz = -(v[i + 2] * (1 - out) + v[o + 2] * out); for (let k = q * N; k < q * N + N; k++) { const p = I[k], h2 = W[k]; vx += h2 * v[p]; vy += h2 * v[p + 1]; vz += h2 * v[p + 2]; }
        const mass = 1 / (1 / eff[q] + w[h.inner] + w[h.outer]), k = Math.min(3e5, mass * RATE * RATE * 0.1), speed = vx * nx + vy * ny + vz * nz, depth = flat ? side : /^[bf]/.test(touch.on[q]) ? rim : rim < SQUASH ? rim * 0.1 : rim - SQUASH * 0.9, F = speed < 0 ? k * depth - 0.5 * Math.sqrt(k * mass) * speed : k * depth * Math.max(0, 1 - speed / BACK); if (!(F > 0)) continue;
        for (let k2 = q * N; k2 < q * N + N; k2++) { const p = I[k2], g = W[k2] * F; f[p] += g * nx; f[p + 1] += g * ny; f[p + 2] += g * nz; }
        for (const [p, g] of [[i, (1 - out) * F], [o, out * F]]) { f[p] -= g * nx; f[p + 1] -= g * ny; f[p + 2] -= g * nz; }
      }
    });
  };
}

/** Lets the car settle on its springs, once. */
export function settle(built, body) {
  const start = Float64Array.from(body.x);
  for (let s = 0; s < RATE * 1.2; s++) { body.forces(); wheelsOnRoad(built, body, 1, 0); body.move(); for (let i = 0; i < body.v.length; i++) body.v[i] *= 0.9985; }
  body.v.fill(0);
  let far = 0; for (let i = 0; i < start.length; i++) far = Math.max(far, Math.abs(body.x[i] - start[i]));
  return far;
}

const MU = 0.85;
/** Tyres on the road: a spring for each, and grip across; along it only as much as is braked. Returns nothing; adds to the forces. */
function wheelsOnRoad({ hubs, plan: { tyre } }, body, brake, now) {
  const { x, v, f } = body;
  hubs.forEach((h, q) => {
    const i = h.inner * 3, o = h.outer * 3;
    let ax = x[o] - x[i], ay = x[o + 1] - x[i + 1], az = x[o + 2] - x[i + 2]; const l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l;
    const flat = Math.sqrt(Math.max(1e-6, 1 - ay * ay)), dx = ay * ax / flat, dy = -(1 - ay * ay) / flat, dz = ay * az / flat; // from the hub down to the road, in the plane of the wheel
    const cx = (x[i] + x[o]) / 2, cy = (x[i + 1] + x[o + 1]) / 2, cz = (x[i + 2] + x[o + 2]) / 2, lean = Math.abs(ay) * h.half, depth = -(cy + dy * h.r - lean); h.load = 0;
    if (depth <= 0) return;
    const vx = (v[i] + v[o]) / 2, vy = (v[i + 1] + v[o + 1]) / 2, vz = (v[i + 2] + v[o + 2]) / 2, N = Math.max(0, Math.min(tyre.k * depth + (depth > 0.07 ? (depth - 0.07) * 9e5 : 0) - tyre.c * vy, tyre.most ?? 9e4));
    h.load = N;
    // the wheel rolls along the road square to its axle
    let rx = -az, rz = ax; const r = Math.hypot(rx, rz) || 1; rx /= r; rz /= r; if (flat < 0.35) { rx = 0; rz = 0; } // lying on its side it only scrapes
    const roll = flat < 0.35 ? 0 : vx * rx + vz * rz, sx = vx - roll * rx, sz = vz - roll * rz, slip = Math.hypot(sx, sz), side = slip > 1e-6 ? MU * N * Math.min(1, slip / 0.5) / slip : 0, along = -brake * MU * N * Math.max(-1, Math.min(1, roll / 0.4));
    const Fx = -side * sx + along * rx, Fz = -side * sz + along * rz; h.roll = roll;
    f[i] += Fx / 2; f[o] += Fx / 2; f[i + 2] += Fz / 2; f[o + 2] += Fz / 2; f[i + 1] += N / 2; f[o + 1] += N / 2;
    // The road pulls at the bottom of the tyre, not at the hub: the strut and the arm carry that turning force into the car.
    const t = h.top * 3, b = h.rail * 3, arm = h.r / Math.max(0.25, x[t + 1] - x[b + 1]); if (x[t + 1] > x[b + 1] + 0.2 && now >= 0) { f[t] -= Fx * arm; f[b] += Fx * arm; f[t + 2] -= Fz * arm; f[b + 2] += Fz * arm; }
    void cx; void cz; void q;
  });
}

const SCRAPE = 0.65; // friction of sheet metal on concrete; below 0.6 it is chance whether the flip goes all the way round
const RING = 14, BACK = 1.2; // m/s: what lies between two hard things is crushed for good, so it gives little speed back
/** All the pushes of one step: beams, tyres, ground, obstacles, panels on panels, wheels on panels. Returns step(t, s: its number, { obstacles, brake: 0 to 1, each: what else happens, scrape: list for where things rub }). */
export function createSteps({ built, body, touch, covers, rub }) {
  const { hubs, shell } = built, { x, v, f, w, n } = body, dt = 1 / RATE, hit = { depth: 0, nx: 0, ny: 0, nz: 0, most: 0, k: 0 }, touched = new Float64Array(touch.n), stop = createBackstop(built, body), railBend = createRailBend(built, body), pillarBend = createPillarBend(built, body);
  let fx = 0, fy = 0, fz = 0; // the push found last
  /** A push between the car and what it touches. px, py, pz: place, vx, vy, vz: speed there, mass: what it can move. */
  function press(o, px, py, pz, vx, vy, vz, mass, spring) {
    const kk = hit.k || Math.min(spring, mass * RATE * RATE * 0.22), rx = o ? px - o.at[0] : 0, rz = o ? pz - o.at[2] : 0, ox = o ? o.v[0] + o.w * rz : 0, oz = o ? o.v[2] - o.w * rx : 0; hit.k = 0;
    const ux = vx - ox, uy = vy, uz = vz - oz, vn = ux * hit.nx + uy * hit.ny + uz * hit.nz, damp = 0.5 * Math.sqrt(kk * mass);
    const N = Math.min(hit.most, vn < 0 ? kk * hit.depth - damp * vn : kk * hit.depth * Math.max(0, 1 - vn / BACK)); if (N <= 0) return 0;
    const tx = ux - vn * hit.nx, ty = uy - vn * hit.ny, tz = uz - vn * hit.nz, slip = Math.sqrt(tx * tx + ty * ty + tz * tz), T = slip > 1e-5 ? Math.min((o ? o.mu : SCRAPE) * N * Math.min(1, slip / 0.2), mass * slip * RATE * 0.2) / slip : 0;
    fx = N * hit.nx - T * tx; fy = N * hit.ny - T * ty; fz = N * hit.nz - T * tz;
    if (o && o.mass < Infinity) o.push(px, pz, -fx, -fy, -fz);
    return N;
  }
  const I = touch.I, W = touch.W, NN = touch.N, list = new Int32Array(touch.n); let awake = 0;
  return (t, s, { obstacles, brake, each, scrape }) => {
    body.forces(); railBend(); pillarBend();
    wheelsOnRoad(built, body, brake, t);
    for (const o of obstacles) { o.f.fill(0); o.torque = 0; }
    // the points of the frame, engine and hubs
    let low = 1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { const p = i * 3; if (x[p + 1] < low) low = x[p + 1]; if (x[p] < x0) x0 = x[p]; if (x[p] > x1) x1 = x[p]; if (x[p + 2] < z0) z0 = x[p + 2]; if (x[p + 2] > z1) z1 = x[p + 2]; }
    const near = obstacles.filter(o => o.at[0] + o.reach > x0 - 0.35 && o.at[0] - o.reach < x1 + 0.35 && o.at[2] + o.reach > z0 - 0.35 && o.at[2] - o.reach < z1 + 0.35), ground = low < 0.16;
    for (let i = 0; i < n; i++) {
      const p = i * 3, body2 = i < shell || built.group[i] === 'engine';
      if (x[p + 1] < 0) { hit.depth = -x[p + 1]; hit.nx = 0; hit.ny = 1; hit.nz = 0; hit.most = Infinity; if (press(null, x[p], 0, x[p + 2], v[p], v[p + 1], v[p + 2], 1 / w[i], 8e5)) { f[p] += fx; f[p + 1] += fy; f[p + 2] += fz; } }
      if (!body2) continue;
      for (const o of near) if (o.touch(x[p], x[p + 1], x[p + 2], hit, 0.012)) { if (press(o, x[p], x[p + 1], x[p + 2], v[p], v[p + 1], v[p + 2], 1 / w[i], 2.5e6)) { f[p] += fx; f[p + 1] += fy; f[p + 2] += fz; }  }
    }
    // the skin
    if (s % 10 === 0) { // which places of the skin could touch something before the next look
      awake = 0;
      if (near.length || ground) for (let q = 0; q < touch.n; q++) {
        const j = q * NN; let px = 0, py = 0, pz = 0;
        for (let k = j; k < j + NN; k++) { const p = I[k], a = W[k]; px += a * x[p]; py += a * x[p + 1]; pz += a * x[p + 2]; }
        if (py < 0.1 || near.some(o => o.close(px, py, pz, 0.1))) list[awake++] = q;
      }
    }
    for (let e = 0; e < awake; e++) {
      const q = list[e], j = q * NN; let px = 0, py = 0, pz = 0;
      for (let k = j; k < j + NN; k++) { const p = I[k], a = W[k]; px += a * x[p]; py += a * x[p + 1]; pz += a * x[p + 2]; }
      const road = py < 0; if (!road && !near.length) continue;
      let vx = 0, vy = 0, vz = 0, known = false, Fx = 0, Fy = 0, Fz = 0;
      for (let u = road ? -1 : 0; u < near.length; u++) {
        const o = u < 0 ? null : near[u];
        if (o) { if (!o.touch(px, py, pz, hit, touch.area[q])) continue; } else { hit.depth = -py; hit.nx = 0; hit.ny = 1; hit.nz = 0; hit.most = Infinity; }
        if (!known) { known = true; for (let k = j; k < j + NN; k++) { const p = I[k], a = W[k]; vx += a * v[p]; vy += a * v[p + 1]; vz += a * v[p + 2]; } }
        const N = press(o, px, py, pz, vx, vy, vz, touch.eff[q], o ? 9e5 : 5e5); if (!N) continue;
        Fx += fx; Fy += fy; Fz += fz;
        if (touched[q] >= t) continue;
        if (o ? N > 300 : N > 150 && Math.abs(vx) + Math.abs(vz) > 1.5) { touched[q] = t + (o ? 0.006 : 0.012); scrape.push({ t, x: px, y: Math.max(0, py), z: pz, v: [vx, vy, vz], N, ...(o ? { n: [hit.nx, hit.ny, hit.nz], on: o.shape.kind } : { road: true }) }); }
      }
      if (known) for (let k = j; k < j + NN; k++) { const p = I[k], h = W[k]; f[p] += Fx * h; f[p + 1] += Fy * h; f[p + 2] += Fz * h; }
    }
    // tyres against walls and rails
    if (near.length) hubs.forEach((h, q) => {
      const i = h.inner * 3, o = h.outer * 3; let ax = x[o] - x[i], ay = x[o + 1] - x[i + 1], az = x[o + 2] - x[i + 2]; const l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l;
      const cx = (x[i] + x[o]) / 2, cy = (x[i + 1] + x[o + 1]) / 2, cz = (x[i + 2] + x[o + 2]) / 2; let ux = -az, uz = ax; const r = Math.hypot(ux, uz) || 1; ux /= r; uz /= r; const wx = ay * uz, wy = az * ux - ax * uz, wz = -ay * ux; // u: level, w: up, both in the plane of the wheel
      const vx = (v[i] + v[o]) / 2, vy = (v[i + 1] + v[o + 1]) / 2, vz = (v[i + 2] + v[o + 2]) / 2;
      for (const ob of near) { if (Math.hypot(cx - ob.at[0], cz - ob.at[2]) > ob.reach + 0.6) continue; for (let k = 0; k < RING; k++) for (const side of [-1, 1]) {
        const a = k / RING * 2 * Math.PI, c = Math.cos(a) * h.r, d = Math.sin(a) * h.r, e = side * h.half, px = cx + ux * c + wx * d + ax * e, py = cy + wy * d + ay * e, pz = cz + uz * c + wz * d + az * e;
        if (!ob.touch(px, py, pz, hit, 0.02)) continue;
        hit.most = Math.min(hit.most, 6e4); const near2 = (1 + side * 0.95) / 2; // share of the outer point
        const F = press(ob, px, py, pz, vx, vy, vz, 9, hit.depth > 0.05 ? 9e5 : 1.6e5); if (!F) continue;
        f[i] += fx * (1 - near2); f[i + 1] += fy * (1 - near2); f[i + 2] += fz * (1 - near2); f[o] += fx * near2; f[o + 1] += fy * near2; f[o + 2] += fz * near2;
        if (F > 400 && (s & 15) === 0) scrape.push({ t, x: px, y: py, z: pz, v: [vx, vy, vz], N: F, n: [hit.nx, hit.ny, hit.nz], on: ob.shape.kind, tyre: true, wheel: q });
      } }
    });
    covers.press(); rub(); stop();
    each?.(t);
    body.move();
    // walls stand, carts roll, loose rails slide
    for (const o of obstacles) {
      if (o.stops) { const sp = Math.hypot(o.v[0], o.v[2]), k = Math.max(0, sp - o.stops * dt) / (sp || 1); o.v[0] *= k; o.v[2] *= k; o.at[0] += o.v[0] * dt; o.at[2] += o.v[2] * dt; continue; }
      if (o.mass === Infinity) continue;
      let [vx, vz] = [o.v[0] + o.f[0] / o.mass * dt, o.v[2] + o.f[2] / o.mass * dt], wy = o.w + o.torque / o.spinMass * dt;
      if (o.slides) { const sp = Math.hypot(vx, vz), stop = o.slides * G * dt, k = sp > stop ? 1 - stop / sp : 0; vx *= k; vz *= k; const ws = o.slides * G * o.mass * 1.6 / o.spinMass * dt; wy = Math.abs(wy) > ws ? wy - Math.sign(wy) * ws : 0; }
      if (o.crab) { const c = Math.cos(o.yaw - (o.yaw0 ??= o.yaw)), q = Math.sin(o.yaw - o.yaw0), dx = o.crab[0] * c + o.crab[1] * q, dz = -o.crab[0] * q + o.crab[1] * c, along = vx * dx + vz * dz; let sx = vx - along * dx, sz = vz - along * dz; const sp = Math.hypot(sx, sz), stop = 0.75 * G * dt, k = sp > stop ? 1 - stop / sp : 0, slow = t > 0.25 ? Math.max(0, Math.abs(along) - 0.5 * G * dt) * Math.sign(along) : along; vx = slow * dx + sx * k; vz = slow * dz + sz * k; const ws = 0.75 * G * o.mass * 0.9 / o.spinMass * dt; wy = Math.abs(wy) > ws ? wy - Math.sign(wy) * ws : 0; }
      o.v[0] = vx; o.v[2] = vz; o.w = wy; o.at[0] += vx * dt; o.at[2] += vz * dt; o.yaw += wy * dt; const c = Math.cos(o.yaw), q = Math.sin(o.yaw); o.rot[0] = c; o.rot[2] = -q; o.rot[6] = q; o.rot[8] = c;
    }
  };
}

/** Drives the test. id: of TESTS, mph: speed. onShare(0 to 1) tells how far it is. Returns the film. */
export function crash(car, id, { mph = TESTS[id].mph, seed = 1, long, plan = PLANS[car.id || 'coupe'] } = {}) {
  const built = buildCar(car, { seed, plan }), body = built.soft.ready(), { hubs, by } = built;
  settle(built, body);
  const rest = Float32Array.from(body.x), touch = feelers(car, built, body), covers = createCovers(car, built, body), rub = wheelsOnBody(built, body, touch, covers.nets), set = TESTS[id].make(mph * MPH, plan), { x, v, f, w, n } = body, { obstacles } = set;
  if (set.put) for (let i = 0; i < n; i++) { const [a, b] = set.put(x[i * 3], x[i * 3 + 1]); x[i * 3] = a; x[i * 3 + 1] = b; }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) v[i * 3 + a] = set.v[a];
  const end = long ?? TESTS[id].long, dt = 1 / RATE, shell = built.shell, scrape = [], step = createSteps({ built, body, touch, covers, rub });
  const film = { id, mph, car: car.id || 'coupe', front: plan.front, flat: plan.flat, rest, group: built.group, zone: built.zone, names: built.names, hubs: hubs.map(h => ({ inner: h.inner, outer: h.outer, side: h.side, r: h.r })), n, times: [], frames: [], spins: [], things: [], shapes: obstacles.map(o => ({ ...o.shape, tray: o.tray, rot: [...o.rot] })), torn: [], glass: [], marks: [], fronts: [], end, v: set.v, roll: set.roll || 0, floor: by('tunnel2'), roof: by('top1') };
  const spin = new Float64Array(4), turn = new Float64Array(4).fill(0), feet = ['sill1L', 'sill1R', 'sill2L', 'sill2R', 'tunnel2', 'floor1L', 'floor1R'].map(by), pulse = { a: [], v: [], x: [] }, cabin = new Float64Array(3);
  hubs.forEach((h, q) => { spin[q] = set.v[2] / h.r; });
  let next = 0, still = 0, e0 = body.kinetic(), carts = obstacles.filter(o => o.mass < Infinity && !o.stops); film.energy = { start: e0 + carts.reduce((s, o) => s + o.mass * (o.v[0] ** 2 + o.v[2] ** 2) / 2, 0) };

  const steps = Math.round(end * RATE);
  for (let s = 0; s <= steps; s++) {
    const t = s * dt;
    if (t >= next - 1e-9) {
      film.times.push(t); film.frames.push(Float32Array.from(x)); film.spins.push(Float32Array.from(turn)); film.things.push(obstacles.map(o => [...o.at, o.yaw]).flat()); film.fronts.push(obstacles.map(o => (o.front ? Float32Array.from(o.front) : null)));
      if (scrape.length) film.marks.push(...scrape.splice(0));
      next = t + (t < (id === 'krail' ? 0.45 : 0.3) - 1e-9 ? FINE : COARSE);
      if (t > 0.6) { let fast = 0; for (let i = 0; i < shell; i++) fast = Math.max(fast, v[i * 3] ** 2 + v[i * 3 + 1] ** 2 + v[i * 3 + 2] ** 2); still = fast < 0.02 ? still + 1 : 0; if (still > 20) break; }
    }
    const brake = t < 0.03 ? set.brakes ?? 0.01 : set.brakes ?? (t > (set.brakesFrom ?? 0.1) ? 0.55 : 0.02);
    step(t, s, { obstacles, brake, each: set.each, scrape });
    for (const q of body.tears) { const sp = body.spec[q]; film.torn.push({ t, a: body.A[q] / 3, b: body.B[q] / 3, joint: sp.joint, glass: sp.glass }); }
    body.tears.length = 0;
    hubs.forEach((h, q) => { if (h.load > 100) spin[q] += ((h.roll * h.side || 0) / h.r - spin[q]) * Math.min(1, dt * 60 * (1 - Math.min(0.99, brake))); turn[q] += spin[q] * dt; });
    cabin.fill(0); for (const i of feet) for (let a = 0; a < 3; a++) cabin[a] += v[i * 3 + a] / feet.length;
    pulse.v.push(cabin[0], cabin[1], cabin[2]);
  }
  film.torn.forEach(q => { if (q.glass) film.glass.push(q); });
  film.energy.bent = body.work; film.energy.shaken = body.lost; film.energy.end = body.kinetic(); film.long = film.times.at(-1); film.pulse = pulse; film.told = tell(film, built); delete film.pulse;
  return film;
}

/** What the instruments say: g-force on the cabin floor through the filter of the rules (about 100 Hz), change of speed, how much shorter the car is. */
function tell(film, built) {
  const v = film.pulse.v, n = v.length / 3, dt = 1 / RATE, axes = [0, 1, 2].map(a => { const g = new Float32Array(n); for (let i = 1; i < n; i++) g[i] = (v[i * 3 + a] - v[(i - 1) * 3 + a]) / dt / G; const wd = 2 * Math.PI * 60 * 2.0775, wa = Math.sin(wd * dt / 2) / Math.cos(wd * dt / 2), b0 = wa * wa / (1 + Math.SQRT2 * wa + wa * wa), a1 = -2 * (wa * wa - 1) / (1 + Math.SQRT2 * wa + wa * wa), a2 = (-1 + Math.SQRT2 * wa - wa * wa) / (1 + Math.SQRT2 * wa + wa * wa);
    const run = list => { let [x1, x2, y1, y2] = [0, 0, 0, 0]; return list.map(x => { const y = b0 * (x + 2 * x1 + x2) + a1 * y1 + a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }); }; return run(run(g).reverse()).reverse(); });
  const every = Math.round(RATE / 1000), trace = { t: [], x: [], y: [], z: [], v: [] };
  let peak = 0, peakAt = 0;
  for (let i = 0; i < n; i++) { const g = Math.hypot(axes[0][i], axes[2][i]); if (g > peak) { peak = g; peakAt = i * dt; } if (i % every === 0) { trace.t.push(i * dt); trace.x.push(axes[0][i]); trace.y.push(axes[1][i]); trace.z.push(axes[2][i]); trace.v.push(Math.hypot(v[i * 3], v[i * 3 + 2])); } }
  let change = 0; for (let i = 0; i < n; i++) change = Math.max(change, Math.hypot(v[i * 3] - v[0], v[i * 3 + 2] - v[2]));
  // how far the front, back or side has come toward the middle of the cabin, along the car as it now stands
  // Three axes from the sills: in a hit from the side those of the far side, with the roof above them, because the near ones move.
  const by = built.by, side = film.id === 'side' || film.id === 'pole', unit = q => { const l = Math.hypot(...q) || 1; return q.map(k => k / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const frame = p => {
    const at = n2 => [0, 1, 2].map(a => p[by(n2) * 3 + a]), mid = (a, b) => a.map((q, i) => (q + b[i]) / 2), less = (a, b) => a.map((q, i) => q - b[i]), rear = side ? at('sill3R') : mid(at('sill3L'), at('sill3R')), nose = side ? at('sill0R') : mid(at('sill1L'), at('sill1R')), ez = unit(less(nose, rear));
    const ex = unit(cross(side ? less(at('roofBR'), at('sill2R')) : cross(ez, less(at('sill2L'), at('sill2R'))), ez)), ey = cross(ez, ex); return i => { const q = [0, 1, 2].map(a => p[i * 3 + a] - rear[a]); return [ex, ey, ez].map(e => e[0] * q[0] + e[1] * q[1] + e[2] * q[2]); };
  };
  const from = frame(film.rest), what = { side: [0, -1, /^door|^shell/], pole: [0, -1, /^door|^shell/], rear: [2, 1, /^shell/], flip: [1, -1, /^shell/] }[film.id] || [2, -1, /^shell/];
  // Not the single worst point: the mean of the quarter that has moved furthest. What has been torn off and lies elsewhere does not count.
  let most = 0, last = 0; const start = [], list = [];
  const old = Float32Array.from(built.home.flat()), at0 = built.mould.same ? from : frame(old);
  const chosen = side ? p => p[0] > 1.25 && p[1] < 0.75 && Math.abs(p[2] - 0.9) < 0.8 : film.id === 'rear' ? p => p[2] < -0.65 : film.id === 'flip' ? p => p[1] > 0.95 : p => p[2] > 2.7;
  for (let i = 0; i < film.n; i++) if (what[2].test(film.group[i]) && chosen(at0(i))) { list.push(i); start.push(from(i)); }
  // wall: the bar behind the bumper, so how much shorter the whole car is. side and pole: the middle of the door
  const named = { wall: ['beamF0', 'beamF33L', 'beamF33R', 'beamF60L', 'beamF60R'], side: ['doorL.11', 'doorL.21', 'doorL.31'], pole: ['doorL.21', 'doorL.31'] }[film.id];
  if (named) { list.length = start.length = 0; for (const q of named) { list.push(by(q)); start.push(from(by(q))); } }
  film.crush = []; const far = built.mould.same ? 0.9 : 1.2;
  for (const F of film.frames) { const now = frame(F), moved = list.map((i, j) => (now(i)[what[0]] - start[j][what[0]]) * what[1]).filter(d => Math.abs(d) < far).sort((p, q) => q - p), top = named ? moved : moved.slice(0, Math.max(1, Math.ceil(moved.length / 4))), d = Math.max(0, top.reduce((p, q) => p + q, 0) / (top.length || 1)); film.crush.push(d); most = Math.max(most, d); last = d; }
  let len = 0; for (let i = 0; i < trace.x.length; i++) if (Math.hypot(trace.x[i], trace.z[i]) > 5) len = trace.t[i];
  return { trace, peak, peakAt, change, most, last, over: len, start: Math.hypot(v[0], v[2]), end: Math.hypot(v[(n - 1) * 3], v[(n - 1) * 3 + 2]) };
}
