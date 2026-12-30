// What the readings of the dummy mean: the injury figures and limits of the American rule (49 CFR 571.208) and the risks behind NHTSA's stars (73 FR 40016, 2008).

/** A filter of the kind the rule asks for (SAE J211, channel frequency class cfc): Butterworth, run forward and back so that nothing comes late. */
export function filtered(list, dt, cfc) {
  const w = Math.tan(2 * Math.PI * cfc * 2.0775 * dt / 2), d = 1 + Math.SQRT2 * w + w * w, a0 = w * w / d, b1 = -2 * (w * w - 1) / d, b2 = (-1 + Math.SQRT2 * w - w * w) / d;
  const run = x => { const y = new Float64Array(x.length); let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0]; for (let i = 0; i < x.length; i++) { const v = a0 * (x[i] + 2 * x1 + x2) + b1 * y1 + b2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  return run(run(Float64Array.from(list)).reverse()).reverse();
}

/** Head injury criterion: the largest (t2 - t1) times the mean acceleration (g) to the power 2.5, over at most `most` seconds. Returns { value, from, to }. */
export function hic(list, dt, most = 0.015) {
  const n = list.length, sum = new Float64Array(n + 1); for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + list[i]; const w = Math.round(most / dt), best = { value: 0, from: 0, to: 0 };
  for (let i = 0; i < n; i++) for (let k = Math.max(3, w >> 5); k <= w && i + k <= n; k += k < 20 ? 1 : 2) { const a = (sum[i + k] - sum[i]) / k, v = k * dt * a * a * Math.sqrt(a); if (v > best.value) { best.value = v; best.from = i * dt; best.to = (i + k) * dt; } }
  return best;
}

/** The most that lasts for 3 ms at a stretch. */
export function lasting(list, dt, time = 0.003) { const w = Math.round(time / dt); let best = 0; for (let i = 0; i + w <= list.length; i++) { let least = Infinity; for (let k = i; k < i + w; k++) { if (list[k] < least) least = list[k]; if (least <= best) break; } if (least > best) best = least; } return best; }

/** The limits of the American rule for this dummy (49 CFR 571.208, S6): HIC over 15 ms, g over 3 ms, mm, N, and the neck figure Nij. */
export const LIMITS = { hic: 700, chest: 60, sink: 63, femur: 10000, tension: 4170, compression: 4000, nij: 1 };
/** Neck load that counts as 1 by itself: N pulled, N pushed, N m bent forward, N m bent back. */
const NECK = { tension: 6806, compression: 6160, forward: 310, back: 135 };
export const nij = (Fz, My) => (Fz > 0 ? Fz / NECK.tension : -Fz / NECK.compression) + (My > 0 ? My / NECK.forward : -My / NECK.back);

/** Share of a normal distribution below x (Abramowitz and Stegun 26.2.17). */
const below = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = Math.exp(-x * x / 2) / 2.50662827 * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; }, curve = v => 1 / (1 + Math.exp(v));
/** The chance of a serious injury (AIS 3 or worse; thighs and knees AIS 2) that NHTSA reads from the figures of this dummy, and the stars of its frontal test: the risk of all together against 15%. sink in mm, forces in N. */
export function risks({ hic: h, nij: n, tension, compression, sink, femur }) {
  const head = h > 1 ? below((Math.log(h) - 7.45231) / 0.73998) : 0, neck = Math.max(curve(3.2269 - 1.9688 * n), curve(10.9745 - 2.375 * tension / 1000), curve(10.9745 - 2.375 * compression / 1000)), chest = curve(10.5456 - 1.568 * Math.max(0, sink) ** 0.4612), legs = curve(5.795 - 0.5196 * femur / 1000), joint = 1 - (1 - head) * (1 - neck) * (1 - chest) * (1 - legs), r = joint / 0.15;
  return { head, neck, chest, legs, joint, stars: r < 0.67 ? 5 : r < 1 ? 4 : r < 1.33 ? 3 : r < 2.67 ? 2 : 1 };
}

const top = l => { let k = 0; for (let i = 1; i < l.length; i++) if (l[i] > l[k]) k = i; return k; };
/** All figures of a ride (ride.js), filtered as the rule asks. */
export function measure({ cells: c }) {
  const dt = c.t[1] - c.t[0], f = (l, cfc) => filtered(l, dt, cfc), head = f(c.head, 1000), Z = f(c.neckZ, 600), M = f(c.neckM, 600), chest = f(c.chest, 180), sink = f(c.sink, 180), L = f(c.femurL, 600), R = f(c.femurR, 600), shoulder = f(c.shoulder, 60), lap = f(c.lap, 60), N = Z.map((z, i) => nij(z, M[i])), h = hic(head, dt), peak = (l, k = 1) => { const i = top(l); return { value: l[i] * k, at: c.t[i] }; }, down = Z.map(v => -v);
  const out = { hic: h.value, hicAt: [h.from, h.to], head: peak(head), chest: peak(chest), chest3: lasting(chest, dt), sink: peak(sink, 1000), tension: peak(Z), compression: peak(down), nij: peak(N), femurL: peak(L), femurR: peak(R), shoulder: peak(shoulder), lap: peak(lap), hips: peak(f(c.hips, 1000)), press: peak(c.press) };
  out.risk = risks({ hic: out.hic, nij: out.nij.value, tension: out.tension.value, compression: out.compression.value, sink: out.sink.value, femur: Math.max(out.femurL.value, out.femurR.value) }); return out;
}
