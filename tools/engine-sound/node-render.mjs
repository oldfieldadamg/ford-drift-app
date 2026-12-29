// Fast rendering without a browser: node node-render.mjs file.wasm car mic drive out.f32 [car mic drive out.f32 ...]; drive: 0 to 3 (pieces of the recording) or tour. Levels are worked out on the way.
import fs from 'fs'; import { pull, tour } from './src/drive.js';
const LIMITS = [{ idle: 700, red: 7000 }, { idle: 850, red: 7600 }, { idle: 900, red: 9000 }, { idle: 750, red: 7500 }, { idle: 1200, red: 8000 }, { idle: 850, red: 7000 }, { idle: 4000, red: 12000 }, { idle: 850, red: 7600 }, { idle: 650, red: 6600 }, { idle: 900, red: 7000 }, { idle: 700, red: 7200 }, { idle: 720, red: 6500 }, { idle: 850, red: 7500 }, { idle: 900, red: 7700 }], [, , file, ...jobs] = process.argv, none = () => 8, code = new WebAssembly.Module(fs.readFileSync(file)), known = {};
while (jobs.length) {
  const [car, mic, which, to] = jobs.splice(0, 4), w = new WebAssembly.Instance(code, { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports; w._initialize();
  if (!known[car]) { w.begin(48000, +car, 0, 0, 0, 0); known[car] = [0, 1, 2, 3].map(k => w.setting(k)); }
  w.begin(48000, +car, ...known[car]); w.mic(+mic);
  const d = which === 'tour' ? tour(LIMITS[car] || LIMITS[0]) : pull()[which], lead = which === 'tour' ? 0.3 : 0.8, n = Math.round((d.seconds + lead) * 375), skip = Math.round(lead * 375), out = new Float32Array((n - skip) * 256);
  for (let i = 0; i < n; i++) { const [rpm, gas] = d.at(Math.max(0, i / 375 - lead)), at = w.render(128, rpm, gas, 0); if (i >= skip) out.set(new Float32Array(w.memory.buffer, at, 256), (i - skip) * 256); }
  fs.writeFileSync(to, out);
}
