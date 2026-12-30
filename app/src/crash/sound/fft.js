// Fourier transform in place, for lengths that are powers of two.
const waves = new Map();
export function fft(re, im, back = false) {
  const n = re.length; let w = waves.get(n); if (!w) { w = { c: new Float64Array(n / 2), s: new Float64Array(n / 2) }; for (let i = 0; i < n / 2; i++) { w.c[i] = Math.cos(2 * Math.PI * i / n); w.s[i] = Math.sin(2 * Math.PI * i / n); } waves.set(n, w); }
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, f = n / l; for (let from = 0; from < n; from += l) for (let k = 0; k < h; k++) { const a = from + k, c = w.c[k * f], s = back ? w.s[k * f] : -w.s[k * f]; { const b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** The next power of two. */
export const roomFor = n => 2 ** Math.ceil(Math.log2(n));
