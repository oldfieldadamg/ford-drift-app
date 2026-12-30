// What the readings of the dummy mean: the injury figures and limits of the American rule (49 CFR 571.208) and the risks behind NHTSA's stars (73 FR 40016, 2008).

/** A filter of the kind the rule asks for (SAE J211, channel frequency class cfc): Butterworth, run forward and back so that nothing comes late. */
export function filtered(list, dt, cfc) {
  const w = Math.tan(2 * Math.PI * cfc * 2.0775 * dt / 2), d = 1 + Math.SQRT2 * w + w * w, a0 = w * w / d, b1 = -2 * (w * w - 1) / d, b2 = (-1 + Math.SQRT2 * w - w * w) / d;
  const run = x => { const y = new Float64Array(x.length); let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0]; for (let i = 0; i < x.length; i++) { const v = a0 * (x[i] + 2 * x1 + x2) + b1 * y1 + b2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  return run(run(Float64Array.from(list)).reverse()).reverse();
}
