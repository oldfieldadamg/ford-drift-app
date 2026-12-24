// node raw.mjs id seg out '{overrides}': the two pipes before noise and echo, 24 kHz mono floats
import fs from 'fs'; import { Engine } from './src/physics.js'; import { ENGINES } from './src/engines.js'; import { pull } from './src/drive.js';
const [id, seg, file, more] = process.argv.slice(2), D = { ...ENGINES[id], noise: 0, edge: 0, ...JSON.parse(more || '{}') };
if (D.lengths) D.pipes = D.pipes.map((p, i) => ({ ...p, length: D.lengths[i] * 0.0254 }));
const e = new Engine(D, 48000, { fine: 4 }), d = pull()[seg], n = Math.round((d.seconds + 0.6) * 48000), out = new Float32Array(n * 2), pair = [0, 0];
e.gas = 1; for (let i = 0; i < n; i++) { e.rpm = d.at(i / 48000 - 0.6)[0]; e.next(pair); out[2 * i] = pair[0]; out[2 * i + 1] = pair[1]; }
fs.writeFileSync(file, out.subarray(Math.round(0.6 * 96000)));
