// Noise cut into half octaves, once: what every clang, crack and echo here is put together from.
import { fft } from './fft.js';
export const SR = 32000, BANDS = Array.from({ length: 18 }, (_, i) => 31.5 * 2 ** (i / 2)); // Hz: 31.5 to 11,400
export const dice = seed => { let s = seed * 48271 % 2147483647; return () => (s = s * 48271 % 2147483647) / 2147483647; };
/** [band][sample], n samples (a power of two), each band as loud as a rms of 1. seed: another noise. */
export function noise(n, seed) {
  const rnd = dice(seed), re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) re[i] = rnd() + rnd() + rnd() - 1.5; fft(re, im);
  const out = []; for (let b = 0; b < BANDS.length; b += 2) { // two bands in one transform: one becomes the real part, the other the imaginary
    const x = new Float64Array(n), y = new Float64Array(n); for (const [k, turn] of [[b, false], [b + 1, true]]) { const f = BANDS[k]; for (let i = Math.max(1, Math.ceil(f * 2 ** -0.25 * n / SR)); i <= f * 2 ** 0.25 * n / SR && i < n / 2; i++) for (const j of [i, n - i]) { x[j] += turn ? -im[j] : re[j]; y[j] += turn ? re[j] : im[j]; } }
    fft(x, y, true); for (const l of [x, y]) { let e = 0; for (const v of l) e += v * v; const k = 1 / Math.sqrt(e / n || 1); out.push(Float32Array.from(l, v => v * k)); } }
  return out;
}
