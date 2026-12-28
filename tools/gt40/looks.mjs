// The fine surfaces of the GT40's cabin: which pattern (tools/cloth-race.py), how large a square of it is, which colour. A piece of kit.mjs gets its places in the pattern here.
import { Matrix4, Vector3 } from 'three';
import { RACE, TILES } from '../../app/src/core/cloth-kinds.js';

const grey = (v, b = 1.06) => [v, v, v * b];
/** m: the pattern. tile: metres in a square of it. col: on the screen. */
export const LOOK = {
  nylon: { m: RACE.nylon, tile: 0.03, col: grey(0.17, 1) }, pucker: { m: RACE.pucker, tile: 0.17, col: grey(0.17, 1) }, rolled: { m: RACE.nylon, tile: 0.03, col: grey(0.16) },
  satin: { m: RACE.satin, tile: 0.3, col: grey(0.115, 1) }, gloss: { m: RACE.satin, tile: 0.42, col: grey(0.1, 1) }, olive: { m: RACE.satin, tile: 0.3, col: [0.42, 0.45, 0.425] }, red: { m: RACE.satin, tile: 0.2, col: [0.72, 0.1, 0.07] },
  worn: { m: RACE.worn, tile: 0.09, col: grey(0.27, 1.0) }, alu: { m: RACE.brushed, tile: 0.12, col: grey(0.9, 1.01) }, bright: { m: RACE.brushed, tile: 0.12, col: grey(0.94, 1) }, steel: { m: RACE.brushed, tile: 0.1, col: grey(0.75, 1.01) }, chrome: { m: RACE.brushed, tile: 0.2, col: grey(0.78, 1.02) }, dull: { m: RACE.brushed, tile: 0.1, col: grey(0.45, 1) }, brass: { m: RACE.brushed, tile: 0.06, col: [0.82, 0.68, 0.36] },
  wood: { m: RACE.wood, tile: 0.13, col: [0.8, 0.56, 0.35] }, grit: { m: RACE.grit, tile: 0.05, col: grey(0.12, 1) }, mat: { m: RACE.grit, tile: 0.06, col: grey(0.1, 1) }, knob: { m: RACE.satin, tile: 0.1, col: [0.85, 0.16, 0.08] }, yellow: { m: RACE.satin, tile: 0.1, col: [0.93, 0.66, 0.15] }, ivory: { m: RACE.satin, tile: 0.1, col: [0.85, 0.83, 0.76] },
  lining: { m: RACE.grit, tile: 0.045, col: grey(0.12, 1) }, fleece: { m: RACE.grit, tile: 0.035, col: grey(0.15, 1) }, belt: { m: RACE.webbing, tile: 0.05, col: grey(0.19, 0.99) }, blue: { m: RACE.webbing, tile: 0.05, col: [0.12, 0.26, 0.5] }, pads: { m: RACE.nylon, tile: 0.03, col: grey(0.17, 0.99) },
};
const START = 8, fit = v => (v + START) / TILES; // a little into the room for repeats, so that nothing is below 0
/** Puts a look on a piece whose places are in repeats already. */
const worn = (p, look, uv) => {
  for (const q of uv) if (q.some(v => v < -START || v > TILES - START)) throw new Error(`${p.node}: a pattern repeats too often: ${q}`);
  return { ...p, mat: look.m, col: look.col, shown: undefined, tiles: true, uv: uv.map(q => q.map(fit)) };
};

/** For boxes, plates and other odd shapes: the pattern comes from the side that a triangle faces. at: the piece's own directions; its x runs along the brush marks. turn: across instead. */
export function clad(p, look, at, turn = false) {
  const back = at ? (Array.isArray(at) ? new Matrix4().makeTranslation(...at) : at).clone().invert() : new Matrix4(), v = new Vector3(), pos = p.pos.map(q => v.set(...q).applyMatrix4(back).toArray()), low = [0, 1, 2].map(j => pos.reduce((m, q) => Math.min(m, q[j]), 9));
  const out = { ...p, pos: [], nor: [], uv: [], idx: [] }, known = new Map(), uv = [];
  for (let k = 0; k < p.idx.length; k += 3) {
    const t = [p.idx[k], p.idx[k + 1], p.idx[k + 2]], e = pos[t[1]].map((q, j) => q - pos[t[0]][j]), f = pos[t[2]].map((q, j) => q - pos[t[0]][j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]].map(Math.abs), a = n.indexOf(Math.max(...n));
    for (const i of t) {
      const key = `${i}|${a}`;
      if (!known.has(key)) { known.set(key, out.pos.length); out.pos.push(p.pos[i]); out.nor.push(p.nor[i]); const [x, y, z] = pos[i].map((q, j) => (q - low[j]) / look.tile), c = a === 2 ? [x, y] : a === 1 ? [x, z] : [z, y]; uv.push(turn ? c.reverse() : c); }
      out.idx.push(known.get(key));
    }
  }
  return worn({ ...out, idx: Uint32Array.from(out.idx) }, look, uv);
}
/** For what was turned on a lathe (kit's round): brush marks run around it. at: as it was given to round. R: a typical radius. */
export function spun(p, look, at, R = 0.02) {
  const back = (Array.isArray(at) ? new Matrix4().makeTranslation(...at) : at).clone().invert(), v = new Vector3(), n = Math.max(1, Math.round(2 * Math.PI * R / look.tile));
  return worn(p, look, p.pos.map((q, i) => { v.set(...q).applyMatrix4(back); return [p.uv[i][0] * n, (Math.hypot(v.x, v.y) + Math.abs(v.z)) / look.tile]; }));
}
/** For pipes and rings: long: metres along them, r: of the pipe. */
export const wound = (p, look, long, r, turn = false) => { const a = Math.max(1, Math.round(long / look.tile)), b = Math.max(1, Math.round(2 * Math.PI * r / look.tile)); return worn(p, look, p.uv.map(([u, w]) => (turn ? [w * b, u * a] : [u * a, w * b]))); };
/** For kit's sheet: its places are shares of rows and columns; wide and high: metres (or repeats: squares true). */
export const laid = (p, look, wide, high, squares = false) => { const k = squares ? 1 : look.tile; return worn(p, look, p.uv.map(([u, w]) => [u * wide / k, w * high / k])); };
/** Places worked out by the caller, in repeats. */
export const placed = (p, look, f) => worn(p, look, p.uv.map((q, i) => f(q, p.pos[i])));
