// A three-point belt: webbing that stretches, lies on the dummy, rubs on it, and runs through the ring above the shoulder and the tongue at the buckle. At the ring sits a retractor that locks; modern cars pull the slack in at the start (pretensioner) and let webbing out above a certain pull (load limiter).
// The webbing is a chain of points. Sources and own choices: docs/dummy.md.
import { SKIN, outside } from './skin.js';

export const WEB = { stiff: 1.1e5, step: 0.045, kg: 0.03, thick: 0.004, hard: 6e4, flesh: 0.035, bone: 3e5, mu: 0.3, anchor: 2.2e4, wide: 0.047, ribs: 0.35 }; // N for doubling its length (10% at 11 kN); m between points; kg a point; m; N/m of a point on the dummy's flesh, which is this thick, m, and on what is under it, so that a hard pull does not go through; friction; N at which the floor around an anchor gives way, the 5,000 lb that FMVSS 210 asks of it; m; the share of a pull on the chest that the breastbone feels: the shoulder takes the rest
/** ring, tongue: how much more pull the side that is being pulled over needs. spool: N/m of the webbing left on the spool, which also winds tighter. slack: N, the retractor's spring. */
const RUN = { ring: 1.33, tongue: 1.25, spool: 6.2e4, slack: 15 };
export const MODERN = { fires: 0.006, pulls: 0.08, within: 0.008, upTo: 1700, limit: 2400 }; // s after the sensor; m; s; N; N: with the ring's friction 3.2 kN (720 lb) between ring and shoulder, where it is measured

export function createBelt(solver, figure, cabin, { modern }) {
  const MAX = 72, X = new Float64Array(MAX * 3), V = new Float64Array(MAX * 3), F = new Float64Array(MAX * 3), L = new Float64Array(MAX), T = new Float64Array(MAX), was = new Float64Array(MAX), lag = new Float64Array(MAX), stuck = new Int8Array(MAX).fill(-1), hold = new Float64Array(MAX * 3), dt = solver.dt; let n = 0, b = 0;
  const skins = SKIN.filter(s => figure.of[s.part] !== undefined && !s.head && (!s.arm || s.part === 'upperarmL')).map(s => ({ ...s, body: figure.of[s.part], load: 0 })), near = Array.from({ length: MAX }, () => []), o = [0, 0, 0], sp = [0, 0, 0];
  const anchor = k => { const i = cabin.belt[k] * 3; return [cabin.pos[i], cabin.pos[i + 1], cabin.pos[i + 2]]; };
  // ---- how it is put on: over the left shoulder, across the chest, through the tongue at the right hip, across the hips
  {
    const on = (part, p) => solver.out(figure.of[part], p), way = [anchor('ring'), on('thorax', [0.10, 0.17, -0.03]), on('thorax', [0.075, 0.13, 0.11]), on('thorax', [0, 0, 0.14]), on('thorax', [-0.13, -0.13, 0.09]), anchor('buckle')], lap = [anchor('buckle'), on('pelvis', [-0.15, 0.03, 0.10]), on('pelvis', [0, 0.05, 0.12]), on('pelvis', [0.15, 0.03, 0.10]), anchor('end')];
    const string = list => { const d = [0]; for (let i = 1; i < list.length; i++) d.push(d[i - 1] + Math.hypot(...list[i].map((v, a) => v - list[i - 1][a]))); const m = Math.round(d.at(-1) / WEB.step), out = []; for (let k = 0; k <= m; k++) { const s = d.at(-1) * k / m; let i = 1; while (i < d.length - 1 && d[i] < s) i++; const q = (s - d[i - 1]) / (d[i] - d[i - 1]); out.push(list[i].map((v, a) => list[i - 1][a] + (v - list[i - 1][a]) * q)); } return out; };
    const one = string(way), two = string(lap); b = one.length - 1; for (const p of [...one, ...two.slice(1)]) X.set(p, n++ * 3);
    // out of the dummy, then as long as it is
    for (let r = 0; r < 60; r++) for (let i = 1; i < n - 1; i++) if (i !== b) for (const s of skins) { const q = solver.into(s.body, X.subarray(i * 3, i * 3 + 3)), e = outside(s, q[0], q[1], q[2], o); if (e < WEB.thick + 0.002) { const w = solver.out(s.body, [q[0] + o[0] * (WEB.thick + 0.002 - e), q[1] + o[1] * (WEB.thick + 0.002 - e), q[2] + o[2] * (WEB.thick + 0.002 - e)]); X.set(w, i * 3); } }
    for (let i = 0; i < n - 1; i++) L[i] = Math.hypot(X[i * 3 + 3] - X[i * 3], X[i * 3 + 4] - X[i * 3 + 1], X[i * 3 + 5] - X[i * 3 + 2]);
  }
  const insert = (i, share) => { // a new point on the piece between i and i + 1
    for (const [A, w] of [[X, 3], [V, 3], [hold, 3], [L, 1], [T, 1], [was, 1], [lag, 1], [stuck, 1]]) A.copyWithin((i + 2) * w, (i + 1) * w, n * w); near.splice(i + 1, 0, near.pop()); near[i + 1].length = 0; n++; if (i < b) b++;
    for (let a = 0; a < 3; a++) { X[(i + 1) * 3 + a] = X[i * 3 + a] + (X[(i + 2) * 3 + a] - X[i * 3 + a]) * share; V[(i + 1) * 3 + a] = V[i * 3 + a] + (V[(i + 2) * 3 + a] - V[i * 3 + a]) * share; } const l = L[i]; L[i] = l * share; L[i + 1] = l * (1 - share); T[i + 1] = T[i]; was[i + 1] = was[i]; lag[i + 1] = lag[i]; stuck[i + 1] = -1;
  }, remove = i => { L[i - 1] += L[i]; for (const [A, w] of [[X, 3], [V, 3], [hold, 3], [stuck, 1]]) A.copyWithin(i * w, (i + 1) * w, n * w); for (const A of [L, T, was, lag]) A.copyWithin(i, i + 1, n); near.push(near.splice(i, 1)[0]); n--; if (i < b) b--; };
  const spool = { out: 0, let: 0, pull: 0, locked: false, from: Infinity, pulled: 0 }, cells = { shoulder: 0, lap: 0, paid: 0 }; let tick = 0;
  const self = {
    X, speeds: V, get n() { return n; }, get buckle() { return b; }, cells, spool,
    lock() { spool.locked = true; }, fire(t) { spool.from = Math.min(spool.from, t + MODERN.fires); },
    /** A step at time t; between the solver's begin and end. slow: share of its speed that the webbing loses (while the dummy is being seated). */
    step(t, slow = 0) {
      for (const [k, i] of [['ring', 0], ['buckle', b], ['end', n - 1]]) { const q = cabin.belt[k] * 3; for (let a = 0; a < 3; a++) { X[i * 3 + a] = cabin.pos[q + a]; V[i * 3 + a] = cabin.vel[q + a]; } }
      F.fill(0, 0, n * 3); const c = 2 * 0.1 * Math.sqrt(WEB.stiff / WEB.step * WEB.kg);
      for (let i = 0; i < n - 1; i++) {
        const p = i * 3, dx = X[p + 3] - X[p], dy = X[p + 4] - X[p + 1], dz = X[p + 5] - X[p + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, e = l / L[i] - 1; if (e <= 0) { T[i] = was[i] = lag[i] = 0; continue; }
        const rate = ((V[p + 3] - V[p]) * dx + (V[p + 4] - V[p + 1]) * dy + (V[p + 5] - V[p + 2]) * dz) / l, de = Math.max(-1, Math.min(1, (e - was[i]) / 0.012)); lag[i] += de > 0 ? de * (1 - lag[i]) : de * (1 + lag[i]); was[i] = e; const pull = T[i] = WEB.stiff * e * (0.75 + 0.25 * lag[i]), f = Math.max(0, pull + c * rate) / l; // webbing gives back only about half of the work it took
        F[p] += f * dx; F[p + 1] += f * dy; F[p + 2] += f * dz; F[p + 3] -= f * dx; F[p + 4] -= f * dy; F[p + 5] -= f * dz;
      }
      // ---- the ring: webbing runs through it when the pull on one side beats the other and the friction
      {
        if (t >= spool.from) { spool.locked = true; if (t < spool.from + MODERN.within && spool.pull < MODERN.upTo && spool.pulled < MODERN.pulls) { const w = MODERN.pulls / MODERN.within * dt; spool.let -= w; spool.pulled += w; } }
        if (!spool.locked) { spool.pull = RUN.slack; } else { if (!spool.set) { spool.set = true; spool.let += spool.out - RUN.slack / RUN.spool; } spool.pull = Math.max(0, RUN.spool * (spool.out - spool.let)); if (modern && spool.pull > MODERN.limit) { spool.let += (spool.pull - MODERN.limit) / RUN.spool; spool.pull = MODERN.limit; } }
        const k1 = WEB.stiff / L[0], ks = spool.locked ? RUN.spool : 0, soon = T[0] > 0 ? T[0] + k1 * dt * Math.max(0, ((V[3] - V[0]) * (X[3] - X[0]) + (V[4] - V[1]) * (X[4] - X[1]) + (V[5] - V[2]) * (X[5] - X[2])) / Math.hypot(X[3] - X[0], X[4] - X[1], X[5] - X[2])) : 0; let go = 0; if (soon > spool.pull * RUN.ring) go = 1.6 * (soon - spool.pull * RUN.ring) / (k1 + ks * RUN.ring); /* what it will pull with at the next step, or a fast belt would stay 1.5 kN above the limiter */ else { const home = spool.pull * (spool.locked ? 0.6 : 1) / RUN.ring; if (T[0] < home) go = (T[0] - home) / (k1 + ks * 0.6 / RUN.ring); } // the wound webbing keeps a part, too
        go = Math.max(-0.0012, Math.min(0.0012, go * 0.5)); if (!spool.locked) go = Math.max(-1.5 * dt, go); if (go < 0 && L[0] + go < 0.01) go = 0; L[0] += go; spool.out += go; cells.paid = spool.out; if (L[0] > WEB.step * 1.5) insert(0, (L[0] - WEB.step) / L[0]); else if (L[0] < WEB.step * 0.45 && b > 4) remove(1);
      }
      // ---- the tongue at the buckle
      { const A = T[b - 1], B = T[b], ka = WEB.stiff / L[b - 1], kb = WEB.stiff / L[b]; let go = 0; if (A > B * RUN.tongue) go = (A - B * RUN.tongue) / (ka + kb * RUN.tongue); else if (B > A * RUN.tongue) go = -(B - A * RUN.tongue) / (kb + ka * RUN.tongue); go = Math.max(-0.0008, Math.min(0.0008, go * 0.5)); L[b - 1] += go; L[b] -= go;
        if (L[b - 1] > WEB.step * 1.5) insert(b - 1, WEB.step / L[b - 1]); else if (L[b - 1] < WEB.step * 0.45 && b > 4) remove(b - 1); if (L[b] > WEB.step * 1.5) insert(b, (L[b] - WEB.step) / L[b]); else if (L[b] < WEB.step * 0.45 && n - b > 5) remove(b + 1); }
      for (const i of [b, n - 2]) if (T[i] > WEB.anchor) L[i] += (T[i] - WEB.anchor) * L[i] / WEB.stiff * 0.5; // the floor bends around the anchor
      cells.shoulder = T[1]; cells.lap = T[n - 3];
      // ---- on the dummy
      if (tick++ % 40 === 0) for (let i = 1; i < n - 1; i++) { near[i].length = 0; for (let k = 0; k < skins.length; k++) { const s = skins[k], q = solver.into(s.body, X.subarray(i * 3, i * 3 + 3)); if (outside(s, q[0], q[1], q[2], o) < 0.07) near[i].push(k); } }
      const { P, R } = solver, sunk = figure.chest.d;
      for (let i = 1; i < n - 1; i++) {
        if (i === b) continue; const p = i * 3, x = X[p], y = X[p + 1], z = X[p + 2]; let best = 0, who = -1;
        for (const k of near[i]) {
          const s = skins[k], B = s.body, r = B * 9, h = B * 3, px = x - P[h], py = y - P[h + 1], pz = z - P[h + 2], lx = R[r] * px + R[r + 3] * py + R[r + 6] * pz, ly = R[r + 1] * px + R[r + 4] * py + R[r + 7] * pz, lz = R[r + 2] * px + R[r + 5] * py + R[r + 8] * pz, e = WEB.thick - outside(s, lx, ly, lz, o, sunk); if (e <= 0) continue;
          const nx = R[r] * o[0] + R[r + 1] * o[1] + R[r + 2] * o[2], ny = R[r + 3] * o[0] + R[r + 4] * o[1] + R[r + 5] * o[2], nz = R[r + 6] * o[0] + R[r + 7] * o[1] + R[r + 8] * o[2]; solver.speed(B, x, y, z, sp); const rx = V[p] - sp[0], ry = V[p + 1] - sp[1], rz = V[p + 2] - sp[2], vn = rx * nx + ry * ny + rz * nz, N = Math.max(0, WEB.hard * e + WEB.bone * Math.max(0, e - WEB.flesh) - 60 * vn);
          let fx = N * nx, fy = N * ny, fz = N * nz; const front = s.front ? WEB.ribs * Math.max(0, Math.min(1, (lz + 0.02) / 0.07)) * Math.max(0, Math.min(1, (0.13 - ly) / 0.06)) : 0;
          if (e > best) { best = e; who = k; }
          // friction: the webbing sticks where it lies until it is pulled hard enough to slide
          if (stuck[i] === k) { const hx = P[h] + R[r] * hold[p] + R[r + 1] * hold[p + 1] + R[r + 2] * hold[p + 2] - x, hy = P[h + 1] + R[r + 3] * hold[p] + R[r + 4] * hold[p + 1] + R[r + 5] * hold[p + 2] - y, hz = P[h + 2] + R[r + 6] * hold[p] + R[r + 7] * hold[p + 1] + R[r + 8] * hold[p + 2] - z, hn = hx * nx + hy * ny + hz * nz, tx = hx - hn * nx, ty = hy - hn * ny, tz = hz - hn * nz, l = Math.sqrt(tx * tx + ty * ty + tz * tz), want = 1.2e5 * l, f = l > 1e-9 ? Math.min(want, WEB.mu * N) / l : 0, cd = Math.min(20, WEB.mu * N / (0.02 + Math.abs(rx) + Math.abs(ry) + Math.abs(rz)));
            fx += f * tx - cd * (rx - vn * nx); fy += f * ty - cd * (ry - vn * ny); fz += f * tz - cd * (rz - vn * nz); if (want > WEB.mu * N * 1.05 + 1) { const m = 1 - WEB.mu * N / want; hold[p] -= m * (R[r] * tx + R[r + 3] * ty + R[r + 6] * tz); hold[p + 1] -= m * (R[r + 1] * tx + R[r + 4] * ty + R[r + 7] * tz); hold[p + 2] -= m * (R[r + 2] * tx + R[r + 5] * ty + R[r + 8] * tz); } }
          F[p] += fx; F[p + 1] += fy; F[p + 2] += fz; figure.load(B, x, y, z, -fx, -fy, -fz, front);
        }
        if (who !== stuck[i]) { stuck[i] = who; if (who >= 0) { const q = solver.into(skins[who].body, [x, y, z]); hold[p] = q[0]; hold[p + 1] = q[1]; hold[p + 2] = q[2]; } }
        const m = 1 / WEB.kg; V[p] += F[p] * m * dt; V[p + 1] += (F[p + 1] * m - solver.gravity) * dt; V[p + 2] += F[p + 2] * m * dt; if (slow) { V[p] *= 1 - slow; V[p + 1] *= 1 - slow; V[p + 2] *= 1 - slow; } X[p] += V[p] * dt; X[p + 1] += V[p + 1] * dt; X[p + 2] += V[p + 2] * dt;
      }
    },
    /** The webbing for the picture: places, evenly spaced; `one` of them from the ring to the buckle, `two` from there to its end. */
    drawn(one, two, to, at) { for (const [i0, i1, m] of [[0, b, one], [b, n - 1, two]]) { let all = 0; const d = [0]; for (let i = i0; i < i1; i++) { all += Math.hypot(X[i * 3 + 3] - X[i * 3], X[i * 3 + 4] - X[i * 3 + 1], X[i * 3 + 5] - X[i * 3 + 2]); d.push(all); } let i = 0; for (let k = 0; k < m; k++) { const s = all * k / (m - 1); while (i < d.length - 2 && d[i + 1] < s) i++; const q = Math.min(1, (s - d[i]) / (d[i + 1] - d[i] || 1)), p = (i0 + i) * 3; for (let a = 0; a < 3; a++) to[at + a] = X[p + a] + (X[p + 3 + a] - X[p + a]) * q; at += 3; } } },
  };
  return self;
}
