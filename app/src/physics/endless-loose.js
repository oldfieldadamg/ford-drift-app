// What gives way in the endless modes: trees by the width of their trunk, posts, signs, and the sheds, carts and cairns of the old mines. The ground there is made cell by cell and forgotten again, so what a truck has broken is remembered here. How things let go: smash.js.
import { CELL, METRE } from './endless-kit.js';
import { KINDS, treeHold } from './smash.js';

/** How wide a trunk is as a share of the tree's height, from the files of the trees (tools/trees/trunks.mjs); a test compares them. */
export const TRUNK = {
  trees: { pine: 0.0325, juniper: 0.0412, snag: 0.066 }, cascades: { douglasfir: 0.0236, hemlock: 0.0245, ponderosa: 0.0234, youngfir: 0.0264, oldfir: 0.0312 }, rockies: { engelmann: 0.0236, subalpinefir: 0.0236, aspen: 0.0149, youngspruce: 0.0264, youngaspen: 0.029 },
};
export const PIECES = { shed: ['shed', 2.67, 2.07, 3.09], cart: ['cart', 1.4, 0.68, 1.19], cairn: ['cairn', 0.73, 0.72, 1.14] }; // of the mines: kind, half sizes, height in metres
const THICK = 0.6, KEPT = 20000; // metres: no car breaks a thicker trunk; things remembered

/** usual: the set of the trees that name none. */
export function createLoose(usual) {
  const all = new Map();
  /** The one at this place, the same for as long as it matters. */
  function stand(kind, x, y, more) {
    const key = `${kind} ${Math.round(x)} ${Math.round(y)}`; let L = all.get(key);
    if (!L) {
      if (all.size >= KEPT) for (const [k, old] of all) { if (!old.gone) { all.delete(k); break; } }
      all.set(key, L = { kind, x, y, worn: 0, gone: false, ...more, hold: more.hold ?? KINDS[kind].hold });
    }
    return L;
  }
  const boxOf = L => ({ t: 1, x: L.x, z: L.y, hx: Math.max(L.hx, 1), hz: Math.max(L.hz, 1), c: Math.cos(L.yaw), s: Math.sin(L.yaw), r: Math.hypot(L.hx, L.hz) + 1, loose: L });
  return {
    get list() { return [...all.values()]; },
    /** All that a truck can hit in a cell of the map, as collide.js wants it. */
    solidOf({ solid, posts = [], signs = [] }) {
      const out = solid.map(({ x, z, r, tree, piece }) => {
        const o = { t: 0, x, z, r };
        if (tree) { const tall = tree.tall / METRE, d = tall * TRUNK[tree.set || usual][tree.kind]; if (d < THICK) o.loose = stand('tree', x, z, { r, tall: tree.tall, hold: treeHold(d), wide: d }); }
        else if (piece && PIECES[piece.name]) { const [kind, hx, hz, h] = PIECES[piece.name]; o.loose = piece.loose = stand(kind, piece.x * METRE, piece.z * METRE, { yaw: piece.a, hx: hx * METRE, hz: hz * METRE, h: h * METRE, piece }); }
        return o;
      });
      for (const p of posts) out.push(boxOf(p.loose = stand('stake', p.x * METRE, p.z * METRE, { yaw: -p.a, hx: 0.7, hz: 0.7, h: 12 })));
      for (const s of signs) out.push(boxOf(s.loose = stand('sign', s.x * METRE, s.z * METRE, { yaw: -s.a, hx: 0.5, hz: s.wide / 2 * METRE, h: (s.lines ? 1.8 : 1.5) * METRE })));
      return out;
    },
    cellOf: L => [Math.floor(L.x / METRE / CELL), Math.floor(L.y / METRE / CELL)],
  };
}
