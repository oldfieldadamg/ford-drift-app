// Measures a sound the way the recordings were measured: how loud each octave is.
import { fft, roomFor } from './fft.js';
export const OCTAVES = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000];
/** dB of each octave of l between two times, s. */
export function octaves(l, from, to, sr) {
  const a = Math.round(from * sr), len = Math.round((to - from) * sr), n = roomFor(Math.max(4096, len)), re = new Float64Array(n), im = new Float64Array(n), out = {}; for (let i = 0; i < len; i++) re[i] = l[a + i] || 0; fft(re, im);
  for (const f of OCTAVES) { let s = 0; for (let i = Math.max(1, Math.ceil(f / Math.SQRT2 * n / sr)); i <= f * Math.SQRT2 * n / sr && i < n / 2; i++) s += re[i] ** 2 + im[i] ** 2; out[f] = 10 * Math.log10(2 * s / n / len + 1e-14); }
  return out;
}
