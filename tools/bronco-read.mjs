// Reads the Bronco's file for tools/bronco.mjs: in metres, one side of every surface, and which pieces are part of a wheel.
import { readGlb, shellsOf } from './glb-full.mjs';
import { box, moved, only } from './detailed-car.mjs';
import { outward } from './outward.mjs';

/** Units of the game in a metre of this car (app/src/physics/tyre-size.js), and where the file lies in the game: measured on the game's earlier copy, so that size, wheels and mounts stay. */
export const K = 10.44, HUBS = [1.568, -1.296], HIGH = [0.4364, 0.466];
const S = 6.5573 / K, MIDDLE = 1.6668;

/** on: wheel0 to wheel3, cal0 to cal3 (they steer, but do not turn) or axle, for pieces that move with the wheels. */
export function readBronco(path) {
  const file = readGlb(path), out = [], placed = file.pieces.map(p => moved(p, (x, y, z) => [(z * 6.5573 + 23.839) / K, y * S, (MIDDLE - x) * S], (x, y, z) => [z, y, -x])), turned = outward(placed);
  for (const [n, raw] of file.pieces.entries()) {
    const look = file.materials.find(m => m.name === raw.material), kind = raw.material.replace(/^.*Wildtrak_/, '').replace(/^vehicle_generic_/, '').replace(/^ford_bronco.*logo$/, 'logo');
    const p = { ...raw, look, kind, ...turned[n] }, lists = new Map(), groups = new Map();
    shellsOf(p, 1e-5).forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(t); });
    for (const tris of lists.values()) {
      const idx = tris.flatMap(t => [p.idx[t * 3], p.idx[t * 3 + 1], p.idx[t * 3 + 2]]), { mid, low, high } = box(p.pos, idx), front = mid[0] > 0, hub = [front ? HUBS[0] : HUBS[1], front ? HIGH[0] : HIGH[1]];
      let on, far = 0;
      for (const i of idx) far = Math.max(far, Math.hypot(p.pos[i * 3] - hub[0], p.pos[i * 3 + 1] - hub[1]));
      const side = Math.abs(mid[2]), w = (front ? 0 : 2) + (mid[2] > 0 ? 1 : 0);
      if (far < 0.47) {
        const inner = mid[2] > 0 ? low[2] : -high[2], centred = Math.hypot(mid[0] - hub[0], mid[1] - hub[1]) < 0.02;
        if (centred && side > 0.7 || inner > 0.84 && kind === 'black') on = `wheel${w}`;
        else if (inner > (front ? 0.48 : 0.72)) on = `cal${w}`;
        else if (!front) on = 'axle';
      }
      const k = on ? `${on} ${/^wheel/.test(on) ? tris[0] : ''}` : ''; // a wheel's pieces one by one, so that tyre and rim can be told apart
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(...idx);
    }
    for (const [on, idx] of groups) out.push({ ...only({ ...p, uv: p.uv[0] }, idx), on: on.split(' ')[0] || undefined });
  }
  return { ...file, pieces: out.map(p => ({ ...p, uv: [p.uv] })) };
}
