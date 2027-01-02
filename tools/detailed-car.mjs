// What the scripts for the most detailed cars share (tools/porsche-turbo.mjs, tools/bmw-525i.mjs): from the pieces of a .glb file to the parts of a model in the game.
// A "bit" is a piece of one look: { node, mat, col: [r, g, b] of the screen, 0 to 1, or cols: one for each point, pos, nor, idx, uv, tiles, panel, keep }. Flat lists, metres.
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { CLOTHS, TILES } from '../app/src/core/cloth-kinds.js';
import { withPoints } from '../app/src/core/lighter.js';
import { shellsOf } from './glb-full.mjs';
import { viewer } from './seen.mjs';

export const PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10, PICTURE = 11, COAT = 12, RELIEF = 15, CLOTH = CLOTHS; // CLOTH.leather and so on, see app/src/core/cloth-kinds.js
/** Game units in a metre: a speed of 1 is 0.22 mph. */
export const K = 0.22 ** -1 / 0.44704;
export const ready = MeshoptSimplifier.ready;

/** Lowest and highest corner of points, or of some triangles of them. */
export function box(pos, idx) {
  const low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
  for (let k = 0; k < (idx || pos).length; k++) for (let j = 0; j < (idx ? 3 : 1); j++) { const v = pos[idx ? idx[k] * 3 + j : k], a = idx ? j : k % 3; if (v < low[a]) low[a] = v; if (v > high[a]) high[a] = v; }
  return { low, high, mid: low.map((v, j) => (v + high[j]) / 2), size: low.map((v, j) => high[j] - v) };
}

/** Only these triangles of a bit, with only the points they use. */
export function only(bit, idx) {
  const now = new Map(), used = [], list = Uint32Array.from(idx, i => { if (!now.has(i)) { now.set(i, used.length); used.push(i); } return now.get(i); });
  const pick = (a, n) => { const out = new a.constructor(used.length * n); used.forEach((i, k) => { for (let j = 0; j < n; j++) out[k * n + j] = a[i * n + j]; }); return out; };
  return { ...bit, idx: list, pos: pick(bit.pos, 3), nor: pick(bit.nor, 3), ...(bit.uv && { uv: pick(bit.uv, 2) }), ...(bit.cols && { cols: pick(bit.cols, 3) }) };
}

/**
 * A piece of the file cut up by look. rule({ low, high, mid, size, count }) gets each loose part of it and returns a look, nothing (left out), or a function ({ c, n }) => look for each triangle.
 * A look: { mat, col, name?, panel?, keep?, tile?: 0 or 1 (which of the file's two sets of places holds the pattern), dense?, shown? }.
 */
export function cut(piece, rule) {
  const shell = shellsOf(piece), lists = new Map(), { pos, nor, idx } = piece, out = new Map();
  shell.forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(t); });
  const put = (look, t, base) => {
    if (!look) return;
    const key = JSON.stringify(look) + (look.tile === undefined ? '' : base.join());
    if (!out.has(key)) out.set(key, { look, idx: [], base });
    out.get(key).idx.push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]);
  };
  for (const tris of lists.values()) {
    const corners = tris.flatMap(t => [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]]), b = box(pos, corners), look = rule({ ...b, count: tris.length });
    if (typeof look !== 'function') { put(look, tris[0], baseOf(piece, look, corners)); if (look) out.get(JSON.stringify(look) + (look.tile === undefined ? '' : baseOf(piece, look, corners).join())).idx.push(...corners.slice(3)); continue; }
    for (const t of tris) {
      const v = [0, 1, 2].map(j => idx[t * 3 + j]), l = look({ c: [0, 1, 2].map(j => v.reduce((s, i) => s + pos[i * 3 + j], 0) / 3), n: [0, 1, 2].map(j => v.reduce((s, i) => s + nor[i * 3 + j], 0) / 3) });
      put(l, t, baseOf(piece, l, corners));
    }
  }
  return [...out.values()].map(({ look, idx: list, base }) => {
    const bit = only({ node: piece.node, mat: look.mat, col: look.col, panel: look.panel, keep: look.keep, shown: look.shown, name: look.name, part: look.part, uv: piece.uv[look.tile ?? 0], cols: piece.cols, pos, nor }, list);
    if (look.tile !== undefined) { bit.tiles = true; bit.uv = bit.uv.map((v, i) => (v * (look.dense || 1) - base[i % 2]) / TILES); }
    return bit;
  });
}
/** Whole repeats of a pattern to take off, so that the places of a loose part begin near 0. */
function baseOf({ uv }, look, corners) {
  if (look?.tile === undefined) return [0, 0];
  const at = uv[look.tile], by = look.dense || 1;
  return [0, 1].map(a => { let low = 1e9, high = -1e9; for (const i of corners) { const v = at[i * 2 + a] * by; if (v < low) low = v; if (v > high) high = v; } if (high - Math.floor(low) > TILES) console.log(`  a pattern repeats ${(high - low).toFixed(0)} times, room for ${TILES}: ${look.name}`); return Math.floor(low); });
}

/** A bit moved by f(x, y, z) => [x, y, z], and its directions by g. */
export function moved(bit, f, g) {
  const pos = new Float32Array(bit.pos.length), nor = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) { pos.set(f(bit.pos[i], bit.pos[i + 1], bit.pos[i + 2]), i); nor.set(g(bit.nor[i], bit.nor[i + 1], bit.nor[i + 2]), i); }
  return { ...bit, pos, nor };
}

/** Fewer triangles. share: of all; error: how far a surface may move at most, in metres. hold: the outline of the bit stays, for skins that meet others. */
export function thin(bit, share, { error = 0.002, hold = false, rough = false } = {}) {
  const count = bit.idx.length / 3;
  if (share >= 1 || count < 12) return bit;
  const w = weld(bit), target = Math.min(Math.max(2, Math.round(count * share)) * 3, w.idx.length), { size } = box(bit.pos), scale = Math.max(...size) || 1;
  if (rough) return only(w, MeshoptSimplifier.simplifySloppy(w.idx, w.pos, 3, null, target, error / scale)[0]);
  return only(w, MeshoptSimplifier.simplifyWithAttributes(w.idx, w.pos, 3, w.nor, 3, [0.6, 0.6, 0.6], null, target, error / scale, hold ? ['LockBorder'] : [])[0]);
}
/** A bit without its loose parts smaller than this, in metres. */
export function chunky(bit, least) {
  const lists = new Map();
  shellsOf(bit).forEach((r, t) => { if (!lists.has(r)) lists.set(r, []); lists.get(r).push(bit.idx[t * 3], bit.idx[t * 3 + 1], bit.idx[t * 3 + 2]); });
  const idx = [...lists.values()].filter(l => Math.max(...box(bit.pos, l).size) >= least).flat();
  return idx.length ? only(bit, idx) : undefined;
}
/** Points that are the same in every way become one, or a surface falls apart when it loses triangles. */
export function weld(bit) {
  const ids = new Map(), first = [], at = new Uint32Array(bit.pos.length / 3);
  for (let i = 0; i < at.length; i++) {
    const k = [0, 1, 2].map(j => Math.round(bit.pos[i * 3 + j] * 2e4)).join() + '|' + [0, 1, 2].map(j => Math.round(bit.nor[i * 3 + j] * 24)).join() + (bit.uv && (bit.tiles || bit.shown) ? `|${Math.round(bit.uv[i * 2] * 32000)},${Math.round(bit.uv[i * 2 + 1] * 32000)}` : '') + (bit.cols ? `|${bit.cols.slice(i * 3, i * 3 + 3)}` : '');
    if (!ids.has(k)) { ids.set(k, first.length); first.push(i); }
    at[i] = first[ids.get(k)];
  }
  const idx = [];
  for (let t = 0; t < bit.idx.length; t += 3) { const [a, b, c] = [at[bit.idx[t]], at[bit.idx[t + 1]], at[bit.idx[t + 2]]]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
  return only(bit, idx);
}

/** What can be seen of the bits. look(viewer) looks from wherever it wants. all: bits that hide others. always(bit): stays whatever is seen. */
export function seenOnly(bits, look, { grow = 1, always = () => false } = {}) {
  const total = bits.reduce((n, b) => n + b.pos.length, 0), pos = new Float32Array(total), idx = new Uint32Array(bits.reduce((n, b) => n + b.idx.length, 0)), clear = new Uint8Array(idx.length / 3);
  let p = 0, i = 0;
  for (const b of bits) { pos.set(b.pos, p); if (b.mat === GLASS) clear.fill(1, i / 3, (i + b.idx.length) / 3); for (const v of b.idx) idx[i++] = v + p / 3; p += b.pos.length; }
  const v = viewer(pos, idx, clear);
  look(v);
  const seen = v.grown(grow);
  let t = 0;
  return bits.flatMap(b => { const from = t, n = b.idx.length / 3; t += n; if (always(b)) return [b]; const list = []; for (let k = 0; k < n; k++) if (seen[from + k]) list.push(b.idx[k * 3], b.idx[k * 3 + 1], b.idx[k * 3 + 2]); return list.length ? [only(b, list)] : []; });
}

/** Bits as one part of the game's model. place: from metres in the file to the game's units; its directions stay. centre: of the part. Panels come one after the other. Returns { part, panels: { [name]: [from, to] } }. */
export function assemble(name, bits, place, centre) {
  const pos = [], nor = [], col = [], mat = [], uv = [], idx = [], panels = {}, order = [...new Set(bits.map(b => b.panel || ''))].sort(), tint = v => Math.round(Math.min(1, Math.max(0, v)) * 255);
  const plan = {}; // which triangles belong to a panel, before points are dropped
  for (const panel of order) {
    const from = idx.length / 3;
    for (const raw of bits.filter(b => (b.panel || '') === panel)) {
      const b = weld(raw), start = mat.length;
      for (let i = 0; i < b.pos.length / 3; i++) {
        const q = place(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]), l = Math.hypot(b.nor[i * 3], b.nor[i * 3 + 1], b.nor[i * 3 + 2]) || 1;
        for (let j = 0; j < 3; j++) { pos.push(q[j] - centre[j]); nor.push(Math.round(b.nor[i * 3 + j] / l * 127)); col.push(b.cols ? b.cols[i * 3 + j] : tint(b.col[j])); }
        mat.push(b.mat);
        uv.push(...[0, 1].map(j => (b.tiles || b.shown ? Math.round(Math.min(1, Math.max(0, b.uv[i * 2 + j])) * 65535) : 0)));
      }
      for (const i of b.idx) idx.push(start + i);
    }
    if (panel) panels[panel] = plan[panel] = [from, idx.length / 3];
  }
  let sc = 0;
  for (const v of pos) sc = Math.max(sc, Math.abs(v));
  sc /= 32000;
  const list = Uint32Array.from(idx), part = { name, c: name === 'body' ? centre : [0, 0, 0], sc, pos: Int16Array.from(pos, v => Math.round(v / sc)), nor: Int8Array.from(nor), col: Uint8Array.from(col), mat: Uint8Array.from(mat), idx: list, ...(uv.some(v => v) && { uv: Uint16Array.from(uv) }) };
  return { part: withPoints(part, list), panels };
}

/** A plain tyre as large as the file's. The game puts its own on (render/tyre.js), measures it by this one, and shows this one far away. */
export function roundTyre(bit, share = 0.805) {
  const { low, high, mid: [cx, cy, cz] } = box(bit.pos), r = (high[1] - low[1]) / 2, half = (high[2] - low[2]) / 2, rim = r * share, ROUND = 28;
  const across = [[-0.86, rim], [-1, (rim + r) / 2], [-0.93, r * 0.965], [-0.8, r], [0.8, r], [0.93, r * 0.965], [1, (rim + r) / 2], [0.86, rim]], pos = [], nor = [], idx = [];
  for (let i = 0; i <= ROUND; i++) {
    const a = i / ROUND * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
    across.forEach(([u, d], k) => {
      const [before, after] = [across[Math.max(0, k - 1)], across[Math.min(across.length - 1, k + 1)]], along = (after[0] - before[0]) * half, up = after[1] - before[1], l = Math.hypot(along, up);
      pos.push(cx + d * s, cy + d * c, cz + u * half);
      nor.push(along / l * s, along / l * c, -up / l);
      if (i && k) { const n = i * across.length + k, m = n - across.length; idx.push(m - 1, n, m, m - 1, n - 1, n); }
    });
  }
  return { node: bit.node, mat: PLAIN, col: [0.05, 0.05, 0.053], pos: Float32Array.from(pos), nor: Float32Array.from(nor), idx: Uint32Array.from(idx) };
}

/** How many metres of the real thing one repeat of a pattern covers. */
const REPEAT = { [CLOTH.leather]: 0.108, [CLOTH.holes]: 0.08, [CLOTH.rug]: 0.08, [CLOTH.suede]: 0.09, [CLOTH.mesh]: 0.05, [CLOTH.carbon]: 0.026, [CLOTH.belt]: 0.044, [CLOTH.tweed]: 0.036, [CLOTH.rib]: 0.0704, [CLOTH.nap]: 0.06 };
/** The pattern of a fine surface laid on from the nearest of three sides. fine: its size beside the usual one. */
export function clothed(b, fine = 1) {
  const wide = REPEAT[b.mat] * fine;
  if (!wide) return [b];
  const sides = [[], [], []], p = i => [b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]];
  for (let t = 0; t < b.idx.length; t += 3) { const [q, r, s] = [0, 1, 2].map(j => p(b.idx[t + j])), e = r.map((v, j) => v - q[j]), f = s.map((v, j) => v - q[j]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]].map(Math.abs); sides[n.indexOf(Math.max(...n))].push(b.idx[t], b.idx[t + 1], b.idx[t + 2]); }
  return sides.flatMap((idx, a) => {
    if (!idx.length) return [];
    const c = only(b, idx), [u, v] = [[2, 1], [0, 2], [0, 1]][a], { low } = box(c.pos), from = k => Math.floor(low[k] / wide);
    return [{ ...c, tiles: true, uv: Float32Array.from({ length: c.pos.length / 3 * 2 }, (_, i) => { const k = i % 2 ? v : u; return (c.pos[(i >> 1) * 3 + k] / wide - from(k)) / TILES; }) }];
  });
}

/** Pictures of the file as { width, height, data }, read by a browser. */
export async function pixels(page, bytes) {
  const { w, h, d } = await page.evaluate(async b => {
    const i = await createImageBitmap(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))])), c = new OffscreenCanvas(i.width, i.height), x = c.getContext('2d');
    x.drawImage(i, 0, 0);
    const data = x.getImageData(0, 0, i.width, i.height).data;
    let s = '';
    for (let k = 0; k < data.length; k += 32768) s += String.fromCharCode(...data.subarray(k, k + 32768));
    return { w: i.width, h: i.height, d: btoa(s) };
  }, Buffer.from(bytes).toString('base64'));
  return { width: w, height: h, data: Buffer.from(d, 'base64') };
}

/** The car from its right side, for the picture on a screen: triangles from far to near, each [x1, y1, x2, y2, x3, y3, shade], x to the front, y up, metres. look(bit): how light it is, or nothing to leave it out. */
export function sideView(bits, look) {
  const out = [];
  for (const b of bits) {
    const light = look(b);
    if (light === undefined) continue;
    for (let t = 0; t < b.idx.length; t += 3) {
      const v = [0, 1, 2].map(j => b.idx[t + j] * 3), z = v.reduce((n, i) => n + b.pos[i + 2], 0) / 3;
      if (z < 0.3) continue;
      const up = v.reduce((n, i) => n + b.nor[i + 1] / 127 ** +(Math.abs(b.nor[i + 1]) > 1.5), 0) / 3, side = v.reduce((n, i) => n + b.nor[i + 2] / 127 ** +(Math.abs(b.nor[i + 2]) > 1.5), 0) / 3;
      out.push([z, ...v.flatMap(i => [b.pos[i], b.pos[i + 1]]), light * (0.42 + 0.5 * Math.max(0, up) + 0.22 * Math.max(0, side) ** 3)]);
    }
  }
  return out.sort((a, b) => a[0] - b[0]).map(([, ...rest]) => rest.map(v => +v.toFixed(4)));
}
