// The driver's side of each car of the crash lab as the dummy feels it: looked up in the models, as they are drawn, by looking outward from the seat. Written into app/src/crash/dummy/linings.js.
// node tools/crash-lab/lining.mjs [--show]; 3 s. After a change to a car's file or to fitout.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GLASS, readCar } from '../../app/src/crash/car-file.js';
import { CABINS } from '../../app/src/crash/dummy/cabins.js';
import { BODY, fitOut } from './src/fitout.js';
import { readDummy } from './src/rider.js';

const HIGH = 0.05, LONG = 0.07, NEAR = 0.13; // m between two knots, up and along; how far in from the door something may stand to count: an armrest does, the dash does not
/** car: of fitOut(). on: d door, g its window, p center pillar, r roof rail, s sill and body, - nothing. */
export function lining(car, cab) {
  const { pos, idx, part, held } = car, { door, rail, pillar } = cab, from = cab.x + 0.12, y0 = cab.floor + 0.02, z0 = pillar.z - 0.12, ny = Math.round((rail.y + 0.11 - y0) / HIGH) + 1, nz = Math.round((door.z[1] + 0.1 - z0) / LONG) + 1, near = [];
  for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], g = car.parts[part[idx[t]]]; if (held[idx[t]] !== BODY || !/^(shell|doorL)$/.test(g.group) || /Mirror|Handle/.test(g.bit || '')) continue; if (Math.max(pos[a], pos[b], pos[c]) < from || Math.max(pos[a + 1], pos[b + 1], pos[c + 1]) < y0 - 0.1 || Math.max(pos[a + 2], pos[b + 2], pos[c + 2]) < z0 - 0.1 || Math.min(pos[a + 2], pos[b + 2], pos[c + 2]) > z0 + nz * LONG + 0.1) continue; near.push([a, b, c, g, car.kind[idx[t]]]); }
  /** The first hit of a ray that goes to the left at a height and a length. */
  const look = (y, z) => { let best = null; for (const [a, b, c, g, kind] of near) { const y1 = pos[a + 1], z1 = pos[a + 2], u1 = pos[b + 1] - y1, u2 = pos[b + 2] - z1, w1 = pos[c + 1] - y1, w2 = pos[c + 2] - z1, D = u1 * w2 - u2 * w1; if (Math.abs(D) < 1e-12) continue; const u = ((y - y1) * w2 - (z - z1) * w1) / D, w = (u1 * (z - z1) - u2 * (y - y1)) / D; if (u < 0 || w < 0 || u + w > 1) continue; const x = pos[a] + u * (pos[b] - pos[a]) + w * (pos[c] - pos[a]); if (x > from && (!best || x < best.x)) best = { x, g, kind }; } return best; };
  const x = [], on = [];
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
    const y = y0 + j * HIGH, z = z0 + k * LONG, seen = []; for (const e of [-0.3, 0, 0.3]) for (const f of [-0.3, 0, 0.3]) { const h = look(y + e * HIGH, z + f * LONG); if (h && h.x > door.x - NEAR) seen.push(h); }
    if (seen.length < 5) { x.push(0); on.push('-'); continue; }
    const glass = seen.filter(h => h.kind === GLASS && /Door Glass/.test(h.g.bit || '')).length > seen.length / 2, mine = seen.filter(h => (h.kind === GLASS) === glass), first = mine.length ? mine.reduce((p, q) => (q.x < p.x ? q : p)) : seen[0], doors = mine.filter(h => h.g.group === 'doorL').length;
    x.push(glass ? mine.reduce((s, h) => s + h.x, 0) / mine.length : first.x); on.push(glass ? 'g' : doors > mine.length / 2 ? 'd' : y > rail.y - 0.12 ? 'r' : z < pillar.z + 0.1 && y > door.low + 0.1 ? 'p' : 's');
  }
  // a lone thing that stands out, such as a stalk of the steering column, is no part of the side
  const was = x.slice(); for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { const i = j * nz + k; if (on[i] === '-') continue; const by = []; for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) if ((e || f) && j + e >= 0 && j + e < ny && k + f >= 0 && k + f < nz && on[(j + e) * nz + k + f] !== '-') by.push(was[(j + e) * nz + k + f]); by.sort((p, q) => p - q); const mid = by[by.length >> 1]; if (by.length > 4 && was[i] < mid - 0.05 && by.filter(v => v < was[i] + 0.03).length < 2) { x[i] = mid; if (on[i] === 's') on[i] = 'd'; } }
  return { y: [+y0.toFixed(3), HIGH, ny], z: [+z0.toFixed(3), LONG, nz], x: x.map(v => Math.round(v * 1000)), on: on.join('') };
}
if (process.argv[1].endsWith('lining.mjs')) {
  const all = {}; for (const id of Object.keys(CABINS)) {
    const bin = n => new Uint8Array(gunzipSync(readFileSync(new URL(`./public/${n}.bin`, import.meta.url)))), l = all[id] = lining(fitOut(readCar(bin(id)), CABINS[id], CABINS[id].built ? readDummy(bin(`${id}-cabin`)) : null), CABINS[id]);
    if (process.argv.includes('--show')) { console.log(id, 'z', l.z[0], 'to', (l.z[0] + LONG * (l.z[2] - 1)).toFixed(2)); for (let j = l.y[2] - 1; j >= 0; j--) console.log((l.y[0] + j * HIGH).toFixed(2), Array.from({ length: l.z[2] }, (_, k) => { const i = j * l.z[2] + k; return l.on[i] === '-' ? '    .' : l.on[i] + String(l.x[i]).padStart(4); }).join(' ')); }
  }
  writeFileSync(new URL('../../app/src/crash/dummy/linings.js', import.meta.url), `// Written by tools/crash-lab/lining.mjs from the models. What lies beside the driver, seen from the seat: y, z: [first, step, how many] in m; x: how far left, mm, row by row from the floor up and from the back to the front;\n// on: d door, g its window, p center pillar, r roof rail, s sill and body, - nothing.\nexport const LININGS = {\n${Object.entries(all).map(([id, l]) => `  ${id}: { y: ${JSON.stringify(l.y)}, z: ${JSON.stringify(l.z)}, on: '${l.on}',\n    x: ${JSON.stringify(l.x)} },`).join('\n')}\n};\n`);
}
