// A soft body: points with mass, joined by beams. A beam is a spring until its force passes what the metal can carry. Then it stays shorter or longer (it yields), and pulled too far it tears.
// SI units: metres, kilograms, seconds, newtons. How it works, with the formulas and where the figures come from: docs/crash.md.

/** Steps a second. A beam needs about eight steps for one swing of its points, so this says how stiff beams may be. */
export const RATE = 4000;
const G = 9.81, FOLDED = 0.32; // share of its length at which a crushed beam is a solid packet

/** elastic: share of its length by which a beam may give before it folds, where its strength asks for more than the step can follow. */
export function createSoft({ elastic = 0.02 } = {}) {
  const at = [], mass = [], names = [], a = [], b = [], spec = [], solids = [], calms = [];
  return {
    names,
    /** A point. Returns its number. */
    point(name, x, y, z, m) { at.push(x, y, z); mass.push(m); names.push(name); return mass.length - 1; },
    get count() { return mass.length; },
    at: i => [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]],
    addMass(i, m) { mass[i] += m; },
    /**
     * A beam. crush: force at which it folds, N. pull: force at which it stretches (crush if missing). tear: by how much of its length it can be stretched before it tears.
     * soft: stiffness in N/m for springs; otherwise it follows from crush and give, the share of its length at which it yields. stiff: cast iron and axles, whose strength is not cut to what their stiffness allows. gap: only pushes, once shorter than this share of its length.
     */
    beam(i, j, s) { a.push(i); b.push(j); spec.push(s); return a.length - 1; },
    get beams() { return a.length; },
    ends: q => [a[q], b[q]], spec: q => spec[q],
    /** Points of one solid piece, such as an engine block: they move and turn together and never bend. */
    solid(list) { solids.push(list); },
    /** Lets what shakes come to rest: points, rate: share of the shaking lost in a second, cap: the most it slows them, m/s2. on: { rate, cap, beams }: the same for the whole piece against the first list, while one of its joints (beams) still holds. */
    calm(points, rate, cap, on) { calms.push({ points, rate, cap, on }); },
    ready: () => solver(at, mass, a, b, spec, solids, calms, elastic),
  };
}

const EVERY = 4; // steps between two looks at the shaking

function solver(at, mass, from, to, spec, solids, calms, elastic) {
  const n = mass.length, m = from.length, x = Float64Array.from(at), v = new Float64Array(n * 3), f = new Float64Array(n * 3), rest0 = Float64Array.from(at), w = Float64Array.from(mass, k => 1 / k);
  const A = Int32Array.from(from, i => i * 3), B = Int32Array.from(to, i => i * 3), first = new Float64Array(m), rest = new Float64Array(m), k = new Float64Array(m), c = new Float64Array(m), crush = new Float64Array(m), pull = new Float64Array(m), tear = new Float64Array(m), only = new Uint8Array(m), alive = new Uint8Array(m).fill(1);
  const dt = 1 / RATE, load = new Float64Array(n); // load: stiffness that hangs on each point
  for (let q = 0; q < m; q++) {
    const i = A[q], j = B[q], s = spec[q], L = Math.hypot(x[j] - x[i], x[j + 1] - x[i + 1], x[j + 2] - x[i + 2]);
    first[q] = rest[q] = L; crush[q] = s.crush ?? 1e9; pull[q] = s.pull ?? crush[q]; tear[q] = s.tear ?? 0.25;
    k[q] = s.soft ?? Math.max(crush[q], pull[q]) / ((s.give ?? 0.012) * L);
    if (s.gap) { only[q] = 1; rest[q] = L * s.gap; }
    load[i / 3] += k[q]; load[j / 3] += k[q];
  }
  // No beam may be stiffer than the step can follow: a point on springs k swings with sqrt(sum k / m).
  const swing = (RATE * (1.1)) ** 2;
  for (let q = 0; q < m; q++) {
    const i = A[q] / 3, j = B[q] / 3, limit = Math.min(1, swing / (2 * load[i] * w[i]), swing / (2 * load[j] * w[j]));
    k[q] *= limit;
    if (!spec[q].soft && !spec[q].gap && !spec[q].stiff) { const share = Math.min(crush[q], pull[q]) / k[q] / Math.max(0.3, rest[q]), most = elastic; if (share > most) { crush[q] *= most / share; pull[q] *= most / share; } }
    c[q] = spec[q].damp ?? 2 * (0.15) * Math.sqrt(k[q] / (w[i] + w[j]));
    if (spec[q].preload) rest[q] += spec[q].preload / k[q];
    first[q] = Math.max(first[q], rest[q]);
  }
  let torn = 0, work = 0, lost = 0, step = 0;
  const R = new Float64Array(9), S = new Float64Array(9), still = new Float64Array(n * 3);
  /** How points move as a whole: middle, speed and turning (3 numbers each) that hold the same momentum. */
  function whole(list, out) {
    let M = 0, cx = 0, cy = 0, cz = 0, vx = 0, vy = 0, vz = 0;
    for (const i of list) { const g = mass[i], p = i * 3; M += g; cx += g * x[p]; cy += g * x[p + 1]; cz += g * x[p + 2]; vx += g * v[p]; vy += g * v[p + 1]; vz += g * v[p + 2]; }
    cx /= M; cy /= M; cz /= M; vx /= M; vy /= M; vz /= M;
    let a = 0, b = 0, c = 0, d = 0, e = 0, h = 0, lx = 0, ly = 0, lz = 0; // inertia: a b c on the diagonal, d xy, e xz, h yz
    for (const i of list) { const g = mass[i], p = i * 3, rx = x[p] - cx, ry = x[p + 1] - cy, rz = x[p + 2] - cz, ux = v[p] - vx, uy = v[p + 1] - vy, uz = v[p + 2] - vz; a += g * (ry * ry + rz * rz); b += g * (rx * rx + rz * rz); c += g * (rx * rx + ry * ry); d -= g * rx * ry; e -= g * rx * rz; h -= g * ry * rz; lx += g * (ry * uz - rz * uy); ly += g * (rz * ux - rx * uz); lz += g * (rx * uy - ry * ux); }
    const A = b * c - h * h, B = e * h - d * c, C = d * h - e * b, det = a * A + d * B + e * C, E = a * c - e * e, F = d * e - a * h, H = a * b - d * d;
    out[0] = cx; out[1] = cy; out[2] = cz; out[3] = vx; out[4] = vy; out[5] = vz; out[6] = (A * lx + B * ly + C * lz) / det; out[7] = (B * lx + E * ly + F * lz) / det; out[8] = (C * lx + F * ly + H * lz) / det;
    return M;
  }
  /** Takes shaking out: slows each point toward the way its piece moves as a whole. Bent sheet, seals and hinges that rub do this on a real car. */
  function rest1() {
    const time = EVERY * dt;
    for (const q of calms) {
      const M = whole(q.points, R), hold = q.on && q.on.beams.some(j => alive[j]), part = 1 - Math.exp(-q.rate * time), slow = q.cap * time; let sx = 0, sy = 0, sz = 0;
      const Mb = hold ? whole(calms[0].points, S) : 0, part2 = hold ? 1 - Math.exp(-q.on.rate * time) : 0, slow2 = hold ? q.on.cap * time : 0; let tx = 0, ty = 0, tz = 0;
      for (const i of q.points) {
        const p = i * 3, g = mass[i], rx = x[p] - R[0], ry = x[p + 1] - R[1], rz = x[p + 2] - R[2], ux = R[3] + R[7] * rz - R[8] * ry, uy = R[4] + R[8] * rx - R[6] * rz, uz = R[5] + R[6] * ry - R[7] * rx;
        let dx = v[p] - ux, dy = v[p + 1] - uy, dz = v[p + 2] - uz, l = Math.sqrt(dx * dx + dy * dy + dz * dz), k = Math.min(part, slow / (l + 1e-9));
        dx *= k; dy *= k; dz *= k; v[p] -= dx; v[p + 1] -= dy; v[p + 2] -= dz; sx += g * dx; sy += g * dy; sz += g * dz; lost += g * l * l * k * (1 - k / 2);
        if (!hold) continue;
        const qx = x[p] - S[0], qy = x[p + 1] - S[1], qz = x[p + 2] - S[2]; dx = ux - S[3] - S[7] * qz + S[8] * qy; dy = uy - S[4] - S[8] * qx + S[6] * qz; dz = uz - S[5] - S[6] * qy + S[7] * qx;
        l = Math.sqrt(dx * dx + dy * dy + dz * dz); k = Math.min(part2, slow2 / (l + 1e-9)); dx *= k; dy *= k; dz *= k; v[p] -= dx; v[p + 1] -= dy; v[p + 2] -= dz; tx += g * dx; ty += g * dy; tz += g * dz; lost += g * l * l * k * (1 - k / 2);
      }
      sx /= M; sy /= M; sz /= M; for (const i of q.points) { v[i * 3] += sx; v[i * 3 + 1] += sy; v[i * 3 + 2] += sz; }
      if (hold) { tx /= Mb; ty /= Mb; tz /= Mb; for (const i of calms[0].points) { v[i * 3] += tx; v[i * 3 + 1] += ty; v[i * 3 + 2] += tz; } }
    }
  }
  const self = {
    n, x, v, f, w, mass: Float64Array.from(mass), rest0, A, B, first, rest, k, alive, crush, pull, spec, dt,
    /** Beams that tore in the last step, for glass, hinges and what falls off. */
    tears: [],
    get torn() { return torn; },
    /** Energy that has gone into bent metal, J. */
    get work() { return work; },
    /** Energy lost in the shaking of metal, J. */
    get lost() { return lost; },
    /** Forces of the beams into f. */
    forces() {
      f.fill(0);
      for (let i = 0; i < n; i++) f[i * 3 + 1] = -G / w[i];
      for (let q = 0; q < m; q++) {
        if (!alive[q]) continue;
        const i = A[q], j = B[q], dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
        if (only[q] && L > rest[q]) continue;
        const s = 1 / L, speed = ((v[j] - v[i]) * dx + (v[j + 1] - v[i + 1]) * dy + (v[j + 2] - v[i + 2]) * dz) * s;
        let F = k[q] * (L - rest[q]);
        if (F < 0) {
          const part = rest[q] / first[q], hold = crush[q] * (part < FOLDED ? 1 + (FOLDED - part) * 60 : 1); // a packet of folds is hard
          if (F < -hold) { const d = (F + hold) / k[q]; rest[q] += d; work -= d * hold; F = -hold; }
        } else if (F > pull[q]) {
          const d = (F - pull[q]) / k[q]; rest[q] += d; work += d * pull[q]; F = pull[q];
          if (rest[q] > first[q] * (1 + tear[q])) { alive[q] = 0; torn++; self.tears.push(q); continue; }
        }
        let D = c[q] * speed; const cap = 0.2 * Math.min(crush[q], 1e6) + 50; // damping of metal, never more than a fifth of what it carries
        D = D > cap ? cap : D < -cap ? -cap : D;
        lost += D * speed * dt;
        F = (F + D) * s;
        f[i] += F * dx; f[i + 1] += F * dy; f[i + 2] += F * dz;
        f[j] -= F * dx; f[j + 1] -= F * dy; f[j + 2] -= F * dz;
      }
    },
    move() {
      for (let i = 0; i < n; i++) { const g = w[i] * dt, p = i * 3; for (let a = p; a < p + 3; a++) v[a] += f[a] * g; }
      if (++step % EVERY === 0) rest1();
      // solid pieces: the same push and the same turning force as their points got, shared out so that nothing bends
      for (const list of solids) {
        whole(list, R); const [cx, cy, cz, vx, vy, vz, ox, oy, oz] = R, turn = Math.hypot(ox, oy, oz), a = turn * dt, s = turn > 1e-12 ? Math.sin(a) / turn : dt, c = turn > 1e-12 ? (1 - Math.cos(a)) / (turn * turn) : 0;
        for (const i of list) {
          const p = i * 3, rx = x[p] - cx, ry = x[p + 1] - cy, rz = x[p + 2] - cz, ux = oy * rz - oz * ry, uy = oz * rx - ox * rz, uz = ox * ry - oy * rx;
          v[p] = vx + ux; v[p + 1] = vy + uy; v[p + 2] = vz + uz;
          still[p] = cx + vx * dt + rx + s * ux + c * (oy * uz - oz * uy); still[p + 1] = cy + vy * dt + ry + s * uy + c * (oz * ux - ox * uz); still[p + 2] = cz + vz * dt + rz + s * uz + c * (ox * uy - oy * ux);
        }
      }
      for (let a = 0; a < n * 3; a++) x[a] += v[a] * dt;
      for (const list of solids) for (const i of list) for (let a = i * 3; a < i * 3 + 3; a++) x[a] = still[a];
    },
    kinetic() { let e = 0; for (let i = 0; i < n; i++) e += (v[i * 3] ** 2 + v[i * 3 + 1] ** 2 + v[i * 3 + 2] ** 2) / w[i] / 2; return e; },
  };
  return self;
}
