// What an exhaust does to the sound, as numbers: the engine runs unheard at full gas, and its sound is split into bands. In a worker on the page (measuring.js), and in Node for the tests and tables.
const RATE = 48000, N = 8192, none = () => 8;
export const BANDS = Array.from({ length: 25 }, (_, i) => 31.5 * 2 ** (i / 3)); // thirds of an octave, 31.5 Hz to 8 kHz
const BASS = 8; // bands up to 160 Hz
export const SHARES = [0.35, 0.5, 0.65, 0.8, 0.92]; // of the redline

export function engine(module, { engine: at, settings, cabin }, mic = 0) {
  const w = new WebAssembly.Instance(module, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports;
  w._initialize();
  w.begin(RATE, at, ...settings);
  if (cabin) w.cabin(cabin);
  w.mic(mic);
  return w;
}
export const stockOf = w => Array.from(new Float64Array(w.memory.buffer, w.exhaust(), 80));
export function hang(w, sheet) { new Float64Array(w.memory.buffer, w.exhaust(), 80).set(sheet.slice(0, 80)); w.refit(); }

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, half = len >> 1;
    for (let k = 0; k < half; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += len) { const j = i + half, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
  }
}
/** How strongly the ear takes each pitch (A-weighting), as power. */
const ear = f => { const q = f * f, a = 1.2589 * 12194 ** 2 * q * q / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2)); return a * a; };
const db = p => 10 * Math.log10(p + 1e-12);

/** The sound at these revs: { bands: power in each band, loud: power as the ear takes it, all: power, deep: loud, each pitch times its logarithm }. */
export function listen(w, rpm, gas = 1, settle = 0.35) {
  const run = n => { for (let i = 0; i < n; i++) w.render(128, rpm, gas, 0); };
  run(Math.round(settle * RATE / 128));
  const power = new Float64Array(N / 2), pieces = 2;
  for (let p = 0; p < pieces; p++) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i += 128) { const x = new Float32Array(w.memory.buffer, w.render(128, rpm, gas, 0), 256); for (let j = 0; j < 128; j++) { const win = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + j) / N); re[i + j] = x[2 * j] * win; im[i + j] = x[2 * j + 1] * win; } } // both ears in one: their powers add up over the mirrored halves
    fft(re, im);
    for (let k = 1; k < N / 2; k++) power[k] += (re[k] ** 2 + im[k] ** 2 + re[N - k] ** 2 + im[N - k] ** 2) / (N * N * pieces);
  }
  const bands = BANDS.map(() => 0);
  let loud = 0, all = 0, deep = 0;
  for (let k = 1; k < N / 2; k++) {
    const f = k * RATE / N, b = Math.round(Math.log2(f / 31.5) * 3);
    if (f < 28 || f > 9000) continue;
    if (b >= 0 && b < bands.length) bands[b] += power[k];
    loud += power[k] * ear(f); all += power[k]; deep += power[k] * ear(f) * Math.log(f);
  }
  return { bands, loud, all, deep };
}

/**
 * At full gas over the whole range of revs: { bands: dB in each band, loud: dB, bass: dB below 180 Hz, tone: Hz, the middle of the pitches as the ear takes them }.
 * loud is what comes out of the game, whose recorder evens out loud and quiet: 10 dB become 4.5. REAL undoes that.
 */
export function measure(w, red) {
  const all = SHARES.map(s => listen(w, s * red)), sum = key => all.reduce((t, x) => t + x[key], 0) / all.length;
  return { bands: BANDS.map((_, b) => db(all.reduce((t, x) => t + x.bands[b], 0) / all.length)), loud: db(sum('loud')), bass: db(all.reduce((t, x) => t + x.bands.slice(0, BASS).reduce((a, b) => a + b, 0), 0) / all.length), tone: Math.exp(all.reduce((t, x) => t + x.deep / x.loud, 0) / all.length) };
}
export const REAL = 1 / 0.45;
