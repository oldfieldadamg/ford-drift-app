import fs from 'fs'; import { pull } from './src/drive.js';
const sets = JSON.parse(fs.readFileSync(process.argv[2])), none = () => 8, code = new WebAssembly.Module(fs.readFileSync('/tmp/ab/site/firing.wasm'));
const N = 64, fir = Array.from({ length: N }, (_, i) => { const x = i - (N - 1) / 2, w = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)) + 0.08 * Math.cos(4 * Math.PI * i / (N - 1)); return Math.sin(Math.PI * x / 4 * 0.92) / (Math.PI * x) * w; });
sets.forEach(({ id, t }) => {
  const w = new WebAssembly.Instance(code, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports; w._initialize(); t.forEach((v, i) => w.tweak(i, v));
  w.begin(48000, 0, 0.009, 0.002, 0.25, 0.0054);
  pull().forEach((d, k) => { const lead = 0.5, n = Math.round((d.seconds + lead) * 375), x = new Float32Array(n * 128);
    for (let i = 0; i < n; i++) { const [rpm, gas] = d.at(Math.max(0, i / 375 - lead)), a = new Float32Array(w.memory.buffer, w.render(128, rpm, gas, 0), 256); for (let j = 0; j < 128; j++) x[i * 128 + j] = (a[2 * j] + a[2 * j + 1]) / 2; }
    const from = Math.round(lead * 48000), y = new Float32Array(Math.floor((x.length - from - N) / 4)); for (let i = 0; i < y.length; i++) { let s = 0; for (let j = 0; j < N; j++) s += fir[j] * x[from + i * 4 + j]; y[i] = s; }
    fs.writeFileSync(`/tmp/ab/fit-${id}-${k}.f32`, y); });
});
