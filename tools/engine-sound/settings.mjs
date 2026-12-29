// The levels and idle air of each car in Firing Order, worked out once instead of on the player's phone.
import fs from 'fs';
const none = () => 8, make = () => { const w = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('site/firing.wasm')), { wasi_snapshot_preview1: { fd_close: none, fd_seek: none, fd_write: none } }).exports; w._initialize(); return w; };
const out = {};
['mustang', 'ae86', 'gt3', 'darkhorse', 'mustanggt3', 'fordgt', 'rb22', 'ae86stock', 'corvette', 'gt40', 'turbos', 'bmw525i', 'silvia', 'beams'].forEach((id, i) => { const w = make(); w.begin(48000, i, 0, 0, 0, 0); out[id] = [0, 1, 2, 3].map(k => w.setting(k)); });
fs.writeFileSync('src/firing/settings.json', JSON.stringify(out, null, 1) + '\n'); console.log(out);
const w = make(); w.begin(48000, 0, ...out.mustang); const t = performance.now(); for (let i = 0; i < 48000 * 5 / 128; i++) w.render(128, 5000, 1, 0); console.log('Mustang at 5000 rpm, share of a core:', ((performance.now() - t) / 50).toFixed(1), '%');
