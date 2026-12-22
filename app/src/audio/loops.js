// Makes the engine loops: a short piece of steady revs that repeats without a seam. Plain numbers, so it runs in Node.
import { mulberry } from '../physics/util.js';

/** One loop of engine E (from ENGINES) at these revs. load: 1 on the gas, 0 off it. rate: samples per second. Returns [left, right]. */
export function engineLoop(E, rpm, load, rate) {
  const T = 120 / rpm, cycles = Math.max(2, Math.ceil(0.5 / T)), length = Math.round(cycles * T * rate), warm = Math.round(3 * T * rate), total = length + warm;
  const on = load > 0.5, gap = T / E.cyl, random = mulberry(E.cyl * 7919 + Math.round(E.red) + (on ? 17 : 3));
  // Every cylinder fires in turn: a sharp pulse and a little noise into the pipe of its bank.
  const fall = Math.min(gap * (on ? 0.33 : 0.22), 0.007), rise = fall * 0.16, P = Math.min(4096, Math.round(Math.min(gap * 1.6, 0.03) * rate));
  const cylinders = Array.from({ length: E.cyl }, (_, k) => {
    const gain = (1 + E.rough * (random() * 2 - 1) * (on ? 1 : 2.4)) * (E.banks[k] ? 0.86 : 1), late = (random() * 2 - 1) * E.rough * 0.09 * gap;
    return { gain, late, noise: Float32Array.from({ length: P }, () => random() * 2 - 1) };
  });
  const loud = on ? 1 : 0.33, noisy = on ? 0.55 : 0.3, pulse = new Float32Array(P), hiss = new Float32Array(P);
  for (let j = 0; j < P; j++) { const t = j / rate; pulse[j] = Math.exp(-t / fall) - Math.exp(-t / rise); hiss[j] = Math.exp(-t / (fall * 0.8)); }
  const pipes = [new Float32Array(total + 4096), new Float32Array(total + 4096)];
  for (let cycle = 0; cycle * T * rate < total; cycle++) cylinders.forEach(({ gain, late, noise }, k) => {
    const at = Math.round((cycle * T + k * gap + late + 0.0005) * rate), x = pipes[E.banks[k]], a = loud * gain, n = noisy * gain;
    if (at >= total) return;
    for (let j = 0; j < P && at + j < x.length; j++) x[at + j] += a * pulse[j] + n * noise[j] * hiss[j];
  });
  // The pipe: three resonances, and a low body.
  const out = pipes.map((x, bank) => {
    const y = new Float32Array(total);
    for (const [hz, Q, gain] of E.res) {
      const w = 2 * Math.PI * Math.min(hz * (bank ? E.det : 1) * (on ? 1 : 0.96), rate * 0.45) / rate, al = Math.sin(w) / (2 * Q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < total; i++) {
        const v = b0 * x[i] - b0 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
        y[i] += v * gain;
      }
    }
    const c = Math.exp(-2 * Math.PI * (on ? 260 : 180) / rate);
    let low = 0;
    for (let i = 0; i < total; i++) { low = low * c + x[i] * (1 - c); y[i] += low * 1.6; }
    return y;
  });
  // Both ears hear both banks. The same loudness at all revs, softly clipped.
  const single = E.banks.every(v => v === 0), left = new Float32Array(length), right = new Float32Array(length);
  let power = 0;
  for (let i = 0; i < length; i++) {
    const a = out[0][i + warm], b = single ? a : out[1][i + warm];
    left[i] = a * 0.82 + b * 0.38; right[i] = b * 0.82 + a * 0.38;
    power += left[i] ** 2 + right[i] ** 2;
  }
  const drive = E.drive * (on ? 1 : 0.6), gain = (on ? 0.24 : 0.13) / (Math.sqrt(power / (2 * length)) || 1) * drive, top = Math.tanh(drive);
  for (const ear of [left, right]) for (let i = 0; i < length; i++) ear[i] = Math.tanh(ear[i] * gain) / top;
  return [left, right];
}

/** Makes a recording repeat without a seam: its end fades into its start. channels: Float32Arrays of equal length. */
export function seamless(channels, rate) {
  const L = channels[0].length, fade = Math.min(Math.round(0.08 * rate), Math.floor(L / 4));
  if (fade < 16) return channels;
  return channels.map(a => {
    const out = a.slice(0, L - fade);
    for (let i = 0; i < fade; i++) { const t = i / fade * Math.PI / 2; out[i] = a[i] * Math.sin(t) + a[L - fade + i] * Math.cos(t); }
    return out;
  });
}
