// Which of the solid things of a track can come loose: the lists `loose` and `fell` of its collider file (tools/loose.mjs), joined to what a car can hit. How they let go: smash.js.
//   loose: [kind, x, y, yaw, half length, half depth, height, [its boxes], [its round things], thing of the venue, or -1: it is solid as wide as it looks, besides those] or, for a wall in pieces, [kind, box, how many pieces, middle of what is seen across it, its half depth, height, [pieces that stay]]
//   fell: { c: { [round thing]: [trunk in cm, height] }, t: [[cm, height] or 0 for each of the trunks] }
import { looseOf } from '../core/join-solid.js';
import { KINDS, treeHold } from './smash.js';

const LONG = 600, PIECE = 290; // units: up to this half length a wall was solid in v4.8; longer ones of real circuits are cut

export const isRow = l => l.length < 8; // [kind, box, pieces, off, depth, height, stays]
/** The pieces of a wall [x, y, half length, half depth, turn]: middle and turn of each, off: moved across it. */
export function slicesOf([x, z, hx, hz, ry], n, off = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return Array.from({ length: n }, (_, k) => { const u = (2 * k + 1 - n) * hx / n; return { x: x + u * c + off * s, z: z - u * s + off * c, hx: hx / n, hz, ry, c, s }; });
}

/** R: the collider file. list, add(o, r): all solid things and how to put one on the map. */
export function hang(sim, T, R, list, add) {
  const on = !sim.as48, rows = new Map(), boxes = new Map(), rounds = new Map(), own = [], fell = on && R.fell;
  T.breaks = [];
  const stand = (kind, more) => { const L = { kind, hold: KINDS[kind].hold, worn: 0, gone: false, ...more }; T.breaks.push(L); return L; };
  const solid = (o, r) => { list.push(o); add(o, r); return o; };
  if (on) for (const l of looseOf(R)) {
    if (isRow(l)) { rows.set(l[1], l); continue; }
    const [kind, x, y, yaw, hx, hz, h, b = [], c = [], thing] = l, L = stand(kind, { x, y, yaw, hx, hz, h, thing });
    for (const n of b) boxes.set(n, L);
    for (const n of c) rounds.set(n, L);
    if (!b.length && !c.length || thing === -1 || kind === 'railfence') own.push(L); // of a fence of rails only the posts were solid
  }
  const tree = (o, t) => { if (t) { const [cm, tall] = t, L = { kind: 'tree', hold: treeHold(cm / 100), wide: cm / 100, worn: 0, gone: false, x: o.x, y: o.z, r: o.r, tall }; T.breaks.push(L); o.loose = L; } };
  return {
    /** A wall in pieces; says whether that was one. */
    slices(n, box, concrete) {
      const row = rows.get(n), [, , hx, hz] = box;
      if (row) {
        const [kind, , many, off, deep, h, stays = []] = row, seen = slicesOf(box, many, off);
        slicesOf(box, many).forEach((p, k) => solid({ t: 1, ...p, concrete: false, ...(!stays.includes(k) && { loose: stand(kind, { x: seen[k].x, y: seen[k].z, yaw: p.ry, hx: p.hx, hz: deep, h, off }) }) }, Math.hypot(p.hx, hz)));
      } else if (on && T.circuit && hx > LONG && hz < 60) for (const p of slicesOf(box, Math.ceil(hx / PIECE))) solid({ t: 1, ...p, concrete }, Math.hypot(p.hx, hz));
      else return false;
      return true;
    },
    box(n, o) { const L = boxes.get(n); if (L) o.loose = L; },
    round(n, o) { const L = rounds.get(n); if (L) o.loose = L; else tree(o, fell?.c?.[n]); },
    trunk(n, o) { tree(o, fell?.t?.[n]); },
    /** What stands there and stopped nobody up to now: small signs, stakes, shrubs. */
    rest() { for (const L of own) solid({ t: 1, x: L.x, z: L.y, hx: Math.max(L.hx, 1), hz: Math.max(L.hz, 1), c: Math.cos(L.yaw), s: Math.sin(L.yaw), loose: L }, Math.hypot(L.hx, L.hz) + 1); },
  };
}
