// How deep the drawn cabin still stands in the drawn dummy after everything has given way (src/give.js), in a whole crash: for app/test/dummy-cabin.test.js, and by itself as a table.
// node tools/crash-lab/clear.mjs [car|all] [test|all] [both|belt|none]; 5 to 15 s a crash. After a change to give.js, fitout.js, cabins.js or a car's file.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';
import { createBend } from '../../app/src/crash/bend.js';
import { GLASS, readCar } from '../../app/src/crash/car-file.js';
import { debris } from '../../app/src/crash/debris.js';
import { CABINS, wheelAt } from '../../app/src/crash/dummy/cabins.js';
import { ride } from '../../app/src/crash/dummy/ride.js';
import { crash } from '../../app/src/crash/run.js';
import { COLUMN, FAR, SEAT, fitOut } from './src/fitout.js';
import { TRUNK, far, giving, refine } from './src/give.js';
import { createRider, readDummy } from './src/rider.js';

const bin = n => new Uint8Array(gunzipSync(readFileSync(new URL(`./public/${n}.bin`, import.meta.url)))), GEARS = { both: [true, true], belt: [true, false], none: [false, false] };
const frame = ({ at, axis, side }) => new Matrix4().makeBasis(new Vector3(...side), new Vector3().crossVectors(new Vector3(...axis), new Vector3(...side)), new Vector3(...axis)).setPosition(...at);
export const carOf = id => { const raw = Object.assign(readCar(bin(id)), { id }), cab = CABINS[id]; return { raw, cab, car: refine(fitOut(raw, cab, cab.built ? readDummy(bin(`${id}-cabin`)) : null), cab) }; };
let dummy;
/** Returns the crash, the ride and for each moment of `at` (s) { t, deep: m that the deepest place of the cabin is inside the dummy, by: what it belongs to and where it is at rest, trunk: the same for head to hips only, gave: m that the most moved place gave way }. The steering wheel counts by itself (`wheel`): hands hold it. */
export function clearance({ raw, car, cab }, what, gear, at) {
  const film = crash(raw, what, { long: Math.max(...at) + 0.01 }), bend = createBend(car, film); debris(raw, film, createBend(raw, film), {}); const gone = n => film.bits[raw.parts.findIndex(p => p.bit === n)]?.gone ?? Infinity;
  const r = ride(film, { belt: GEARS[gear][0], bag: GEARS[gear][1], open: gone('FL Door Glass'), openR: gone('FR Door Glass') }), rider = createRider(dummy ??= readDummy(bin('dummy'))); rider.wear(r);
  const n = car.count, P = new Float32Array(n * 3), home = frame({ at: wheelAt(cab.wheel), axis: cab.wheel.axis, side: [1, 0, 0] }).invert();
  return { film, ride: r, seen: at.map(t => {
    const k = bend.show(t), steer = rider.show(t, film, cab, bend.place), D = bend.uniforms.uBend.value.image.data, S = steer && frame(steer).multiply(home).elements, bodies = rider.bulk(), Q = rider.seats(), F = r.body[Math.min(k, r.body.length - 1)].slice(3, 12), off = car.parts.map((_, i) => { const b = film.bits[i]; return b && (t >= b.gone || (b.path && t >= b.from)); }), out = { t, deep: 0, by: '', trunk: 0, wheel: 0, gave: 0 };
    const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const l of [bodies.a, bodies.b]) for (const q of l) if (q[3] > 0) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a] - q[3] - 0.15); hi[a] = Math.max(hi[a], q[a] + q[3] + 0.15); } const near = i => P[i * 3] > lo[0] && P[i * 3] < hi[0] && P[i * 3 + 1] > lo[1] && P[i * 3 + 1] < hi[1] && P[i * 3 + 2] > lo[2] && P[i * 3 + 2] < hi[2];
    for (let i = 0; i < n; i++) {
      const p = car.pos.subarray(i * 3, i * 3 + 3), h = car.held[i], o = P.subarray(i * 3, i * 3 + 3), set = (m, q, wide) => { for (let a = 0; a < 3; a++) o[a] = m[q + a] * p[0] + m[q + wide + a] * p[1] + m[q + 2 * wide + a] * p[2] + m[q + 3 * wide + a]; };
      if (h === COLUMN && S) set(S, 0, 4); else if (h === SEAT || h === FAR) set(Q, h === SEAT ? 0 : 12, 3);
      else { o.fill(0); for (let q = 0; q < 4; q++) { const w = bend.share[i * 4 + q] / 255, b = bend.at[i * 4 + q] * 12; if (w) for (let a = 0; a < 3; a++) o[a] += w * (D[b + a * 4] * p[0] + D[b + a * 4 + 1] * p[1] + D[b + a * 4 + 2] * p[2] + D[b + a * 4 + 3]); } }
      const layer = car.into[i * 4 + 3] / 127; if (!layer || !near(i)) continue; const w = [0, 1, 2].map(a => F[a] * car.into[i * 4] + F[3 + a] * car.into[i * 4 + 1] + F[6 + a] * car.into[i * 4 + 2]), l = Math.hypot(...w), s = giving(bodies, [...o], w.map(v => v / l), layer); for (let a = 0; a < 3; a++) o[a] += w[a] / l * s; out.gave = Math.max(out.gave, s);
    }
    for (let q = 0; q < car.idx.length; q += 3) {
      const [a, b, c] = car.idx.subarray(q, q + 3); if (car.kind[a] === GLASS || off[car.part[a]] || !(near(a) || near(b) || near(c))) continue;
      for (const [u, v, w] of [[1, 0, 0], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3, 1 / 3, 1 / 3]]) { const at = [0, 1, 2].map(j => P[a * 3 + j] * u + P[b * 3 + j] * v + P[c * 3 + j] * w), d = -far(bodies, ...at); if (d <= 0) continue; if (car.held[a] !== COLUMN) out.trunk = Math.max(out.trunk, -far(bodies, ...at, TRUNK)); if (car.held[a] === COLUMN) out.wheel = Math.max(out.wheel, d); else if (d > out.deep) { out.deep = d; out.by = `${['cabin', 'seat', 'wheel', 'carpet', 'other seat'][car.held[a]]} ${car.parts[car.part[a]].group} at ${[...car.pos.subarray(a * 3, a * 3 + 3)].map(e => e.toFixed(2)).join(' ')}`; } }
    }
    return out;
  }) };
}
if (process.argv[1].endsWith('clear.mjs')) {
  const [,, who = 'all', what = 'all', gear = 'both'] = process.argv, all = { wall: [0, 0.04, 0.06, 0.08, 0.1, 0.15], offset: [0, 0.06, 0.08, 0.1, 0.12, 0.16], small: [0, 0.06, 0.08, 0.1, 0.12, 0.16], side: [0, 0.02, 0.03, 0.04, 0.05, 0.07, 0.1, 0.2], pole: [0, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2], rear: [0, 0.05, 0.08, 0.1, 0.14, 0.2], krail: [0, 0.1, 0.2, 0.4, 0.8, 1.5], flip: [0, 0.6, 0.9, 1.2, 1.5, 2, 3] };
  for (const id of who === 'all' ? Object.keys(CABINS) : [who]) { const car = carOf(id); for (const t of what === 'all' ? Object.keys(all) : [what]) { const { seen } = clearance(car, t, gear, all[t]), w = seen.reduce((p, q) => (q.deep > p.deep ? q : p)); console.log(`${id} ${t} ${gear}: ${(w.deep * 100).toFixed(1)} cm at ${(w.t * 1000).toFixed(0)} ms, ${w.by}; head to hips ${(Math.max(...seen.map(s => s.trunk)) * 100).toFixed(1)} cm; steering wheel ${(Math.max(...seen.map(s => s.wheel)) * 100).toFixed(1)} cm; gives way up to ${(Math.max(...seen.map(s => s.gave)) * 100).toFixed(0)} cm`); } }
}
