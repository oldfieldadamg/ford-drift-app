// A soft body: points with mass, joined by beams. A beam is a spring until its force passes what the metal can carry. Then it stays shorter or longer (it yields), and pulled too far it tears.
// SI units: metres, kilograms, seconds, newtons. How it works, with the formulas and where the figures come from: docs/crash.md.

/** Steps a second. A beam needs about eight steps for one swing of its points, so this says how stiff beams may be. */
export const RATE = 4000;
const G = 9.81, FOLDED = 0.32; // share of its length at which a crushed beam is a solid packet

export function createSoft() {
  const at = [], mass = [], names = [], a = [], b = [], spec = [];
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
    ready: () => solver(at, mass, a, b, spec),
  };
}

function solver(at, mass, from, to, spec) {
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
    if (!spec[q].soft && !spec[q].gap && !spec[q].stiff) { const share = Math.min(crush[q], pull[q]) / k[q] / Math.max(0.3, rest[q]), most = 0.02; if (share > most) { crush[q] *= most / share; pull[q] *= most / share; } }
    c[q] = spec[q].damp ?? 2 * (0.15) * Math.sqrt(k[q] / (w[i] + w[j]));
    if (spec[q].preload) rest[q] += spec[q].preload / k[q];
    first[q] = Math.max(first[q], rest[q]);
  }
  let torn = 0, work = 0, lost = 0;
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
      for (let i = 0; i < n; i++) { const g = w[i] * dt, p = i * 3; for (let a = p; a < p + 3; a++) { v[a] += f[a] * g; x[a] += v[a] * dt; } }
    },
    kinetic() { let e = 0; for (let i = 0; i < n; i++) e += (v[i * 3] ** 2 + v[i * 3 + 1] ** 2 + v[i * 3 + 2] ** 2) / w[i] / 2; return e; },
  };
  return self;
}
