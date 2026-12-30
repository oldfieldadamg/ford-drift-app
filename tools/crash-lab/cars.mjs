// Makes the cars of the crash lab from the game's own models (app/data/models/): cut into panels along their gaps (cuts.mjs), with seats, dash, engine and bay put in (fittings.mjs), into tools/crash-lab/public/<id>.bin
//   node tools/crash-lab/cars.mjs [id ...]
// Metres in the file: x to the left, y up, z forward, 0 between the axles on the ground, as the coupe's (car.mjs).
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readPart } from '../../app/src/core/model.js';
import { furnish } from '../../app/src/cockpit/interiors/index.js';
import { CUTS } from './cuts.mjs';
import { fittings } from './fittings.mjs';
import { fine, writeCar } from './pack.mjs';

const LACQUER = 0, TRIM = 1, METAL = 2, GLASS = 3, LENS = 4, RUBBER = 5, CLOTH = 6;
const PAINT = 1, HEAD = 2, TAIL = 3, PANE = 4, LAMP = 40, INNER = 150; // LAMP: from here on what shines, core/lamp-jobs.js; INNER: how much light reaches the engine bay, of 255; materials of the game's models
/** Longest edge of a triangle on what folds, in metres; `grain` in cuts.mjs makes them longer for a large car. */
const FINE = [[/^(hood|fender|trunk)/, 0.055], [/^(door|bumper)/, 0.065], [/^shell/, 0.085], [/./, 9]];
const HOME = [[/Mirror/, 'door*'], [/Head|Tail|Wiper|Antenna|High|Muffler|Rear Spoiler/, 'shell'], [/Trunk Spoiler/, 'trunk'], [/Grille/, 'bumperF']];

const model = name => fs.readFileSync(new URL(`../../app/data/models/${name}`, import.meta.url));

/** game: for the damage while driving (tools/damage.mjs): with the game's materials and shade, without wheels, coarser. */
export function make(id, plan, game) {
  const meta = JSON.parse(model(`${id}.json`)), zip = model(`${id}.bin`), bytes = zip[0] === 0x1f ? gunzipSync(zip) : zip, buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), { scale: S } = plan;
  const mid = (Math.max(...meta.wheels.map(w => w.x)) + Math.min(...meta.wheels.map(w => w.x))) / 2, parts = [], ids = new Map(), out = { pos: [], nor: [], col: [], kind: [], part: [], idx: [], ...(game && { mat: [], shut: [] }) }, told = {};
  const partOf = (group, bit = '') => { const key = `${group}|${bit}`; if (!ids.has(key)) { ids.set(key, parts.length); parts.push({ group, ...(bit && { bit }) }); } return ids.get(key); };
  /** Triangles into the file. list: [{ p: three corners, n: three directions, look: [kind, r, g, b] }] in units of the model. */
  function put(group, bit, list) {
    const soup = new Map(); for (const t of list) { const k = t.look.join(); if (!soup.has(k)) soup.set(k, { look: t.look, pos: [], nor: [], ext: [], wide: game ? 4 : 0, idx: [], seen: new Map() }); const s = soup.get(k); for (let j = 0; j < 3; j++) { const at = [-t.p[j][2] * S, t.p[j][1] * S, (t.p[j][0] - mid) * S], n = [-t.n[j][2], t.n[j][1], t.n[j][0]], key = [...at.map(v => Math.round(v * 2e4)), ...n.map(v => Math.round(v * 40)), ...(game ? t.e[j].map(v => Math.round(v / 6)) : [])].join(); if (!s.seen.has(key)) { s.seen.set(key, s.pos.length / 3); s.pos.push(...at); s.nor.push(...n); if (game) s.ext.push(...t.e[j]); } s.idx.push(s.seen.get(key)); } }
    const part = partOf(group, bit), long = FINE.find(([re]) => re.test(group))[1] * (game ? game.grain : plan.grain || 1);
    for (const { look, ...rest } of soup.values()) { const b = fine(rest, long), from = out.kind.length; for (let i = 0; i < b.pos.length / 3; i++) { const l = Math.hypot(b.nor[i * 3], b.nor[i * 3 + 1], b.nor[i * 3 + 2]) || 1; out.pos.push(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]); for (let a = 0; a < 3; a++) out.nor.push(Math.round(b.nor[i * 3 + a] / l * 127)); out.kind.push(look[0]); out.part.push(part); if (game) { out.mat.push(look[1]); out.shut.push(Math.round(b.ext[i * 4])); out.col.push(...b.ext.slice(i * 4 + 1, i * 4 + 4).map(Math.round)); } else out.col.push(look[1], look[2], look[3]); } for (let k = 0; k < b.idx.length; k += 3) { const [p, q, r] = [b.idx[k], b.idx[k + 1], b.idx[k + 2]]; if (p !== q && q !== r && p !== r) out.idx.push(from + p, from + q, from + r); } }
    told[group] = (told[group] || 0) + list.length;
  }

  // ---- the body, triangle by triangle
  const lamps = game && meta.parts.find(p => p.name === 'lamps'), body = [...trianglesOf(readPart(buffer, meta.parts.find(p => p.name === 'body')), [0, 0, 0], game?.shade), ...(lamps ? trianglesOf(readPart(buffer, lamps), [0, 0, 0], game.shade.map(() => 0)) : [])], pieces = connected(body), inBox = ([x0, x1, y0, y1, z0, z1], [a0, b0, c0], [a1, b1, c1] = [a0, b0, c0]) => { const z = c0 * c1 < 0 ? [0, Math.max(-c0, c1)] : [Math.min(Math.abs(c0), Math.abs(c1)), Math.max(Math.abs(c0), Math.abs(c1))]; return a0 >= x0 && a1 <= x1 && b0 >= y0 && b1 <= y1 && z[0] >= z0 && z[1] <= z1; };
  const count = new Map(); for (const t of body) if (t.mat === PAINT) count.set(t.col.join(), (count.get(t.col.join()) || 0) + 1); const paint = [...count].sort((a, b) => b[1] - a[1])[0][0];
  const kindOf = t => { const [r, g, b] = t.col; if (t.mat === PAINT) return t.col.join() === paint || plan.also === t.col.join() ? [LACQUER, ...plan.paint] : [LACQUER, r, g, b]; if (t.mat === HEAD) return [LENS, Math.max(r, 150), Math.max(g, 153), Math.max(b, 156)]; if (t.mat === TAIL) return [LENS, 170, 12, 14]; if (t.mat === PANE) return [GLASS, 30, 38, 36]; return [Math.min(r, g, b) > 105 ? METAL : TRIM, r, g, b]; };
  const jobs = new Map(), send = (group, bit, t) => { const key = `${group}|${bit}`; if (!jobs.has(key)) jobs.set(key, { group, bit, list: [] }); jobs.get(key).list.push(t); };
  const wheels = ['L', 'R'].flatMap((_, k) => meta.wheels.filter(w => Boolean(w.front) === !k).sort((a, b) => a.z - b.z)); // front left, front right, rear left, rear right
  for (const t of body) {
    t.look = kindOf(t); const c = middle(t.p), piece = pieces.get(t), side = c[2] < 0 ? 'L' : 'R', name = n => n.replace('*', side), shines = t.mat >= LAMP, allowed = q => !q.only || q.only.includes(shines ? PAINT : t.mat) || (shines && /Light|Lens/.test(q.bit));
    let bit = '', home = '';
    if (t.mat === PANE) { const flank = Math.abs(t.n[0][2]) > Math.abs(t.n[0][0]) * 1.2, q = plan.glass.find(g => flank === g[0].includes('*') && inBox(g[1], c)); if (q) { bit = q[0].replace('*', side); home = q[2] || 'shell'; } }
    if (!bit) { const q = plan.bits.find(b => allowed(b) && (!/Mirror/.test(b.bit) || t.mat !== PANE) && (b.whole ? inBox(b.box, piece.low, piece.high) : inBox(b.box, c))); if (q) { bit = q.bit.replace('* Mirror', `F${side} Mirror`).replace('*', side); home = HOME.find(([re]) => re.test(bit))?.[1] || ''; if (/Lens|Light/.test(bit) && t.mat === PANE) t.look = [LENS, 190, 194, 198]; } }
    if (t.look[0] === GLASS && !bit) t.look = [LENS, 60, 62, 64];
    if (game) t.look = [t.look[0], t.mat];
    if (home) { send(name(home), bit, t); continue; }
    if (!bit) { const w = wheels.findIndex(q => Math.hypot(piece.mid[0] - q.x, piece.mid[1] - q.y) < q.r * 0.75 && Math.abs(piece.mid[2] - q.z) < 2.4 && piece.high[0] - piece.low[0] < q.r * 1.5 && piece.high[1] < q.y + q.r); if (w >= 0) { send(`hub${w}`, '', t); continue; } if (plan.axle && Math.hypot(piece.mid[0] - wheels[2].x, piece.mid[1] - wheels[2].y) < 2 && piece.high[0] - piece.low[0] < 5) { send('axle', '', t); continue; } }
    // the first cut that takes it, the rest goes on to the next
    let rest = [t];
    for (const cut of plan.cuts) {
      if (!rest.length) break; if (!allowed(cut)) continue;
      if (cut.box) { rest = rest.filter(q => { const hit = cut.whole ? inBox(cut.box, piece.low, piece.high) : inBox(cut.box, middle(q.p)); if (hit) send(name(cut.group), bit, q); return !hit; }); continue; }
      const next = []; for (const q of rest) { if (q.p.every(v => Math.abs(v[2]) < (cut.wide || 0)) || q.p.every(v => v[1] < (cut.high ?? -99))) { next.push(q); continue; } for (const s of clip(q, cut)) { const m = middle(s.p); if (Math.abs(m[2]) >= (cut.wide || 0) && m[1] >= (cut.high ?? -99) && inside(cut.poly, ...flat(cut, m))) send(cut.group.replace('*', m[2] < 0 ? 'L' : 'R'), bit, s); else next.push(s); } }
      rest = next;
    }
    for (const q of rest) send('shell', bit, q);
  }
  for (const { group, bit, list } of jobs.values()) put(group, bit, list);
  // ---- wheels and brakes
  if (!game) meta.parts.forEach(p => { const m = p.name.match(/^(wheel|cal)(\d)$/); if (!m) return; const w = meta.wheels[+m[2]], k = wheels.indexOf(w), list = trianglesOf(readPart(buffer, p), [w.x, w.y, w.z]); for (const t of list) { const r = middle(t.p.map(q => [Math.hypot(q[0] - w.x, q[1] - w.y), 0, 0]))[0]; t.look = m[1] === 'wheel' && t.mat !== 10 && r > w.r * plan.rim ? [RUBBER, 17, 17, 18] : kindOf(t); if (t.look[0] === GLASS || t.look[0] === LENS) t.look = [TRIM, ...t.col]; } put(`${m[1] === 'wheel' ? 'wheel' : 'hub'}${k}`, '', list); });
  // ---- what the model does not have
  for (const { group, bit, list } of fittings(id, { S, mid, game })) { if (game) for (const t of list) { t.e = t.p.map(() => [255 - INNER, ...t.look.slice(1)]); t.look = [t.look[0], 0]; } put(group, bit, list); }
  const size = writeCar(game ? new URL(`../../app/data/damage/${id}-bent.bin`, import.meta.url) : new URL(`public/${id}.bin`, import.meta.url), out, parts, { id, single: true, scale: 10000, ...(game && { game: true, unit: S, mid }) });
  console.log(id, out.kind.length, 'points', out.idx.length / 3, 'triangles', size.toFixed(2), 'MB', JSON.stringify(told)); console.log(parts.map(p => p.group + (p.bit ? ':' + p.bit : '')).join(' | ')); void CLOTH;
}

function trianglesOf(p, [x, y, z], shade) { const list = [], at = i => [p.pos[i * 3] * p.sc + p.c[0] + x, p.pos[i * 3 + 1] * p.sc + p.c[1] + y, p.pos[i * 3 + 2] * p.sc + p.c[2] + z], n = i => [p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]]; for (let t = 0; t < p.idx.length; t += 3) { const v = [p.idx[t], p.idx[t + 1], p.idx[t + 2]]; list.push({ ...(shade && { e: v.map(i => [255 - shade[i], p.col[i * 3], p.col[i * 3 + 1], p.col[i * 3 + 2]]) }), p: v.map(at), n: v.map(n), mat: p.mat[v[0]], col: [p.col[v[0] * 3], p.col[v[0] * 3 + 1], p.col[v[0] * 3 + 2]] }); } return list; }
function middle(p) { return [0, 1, 2].map(a => (p[0][a] + p[1][a] + p[2][a]) / 3); }
/** Which triangles hang together, and how large each such piece is. */
function connected(list) {
  const seen = new Map(), up = [], find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, key = p => p.map(v => Math.round(v * 500)).join(), ids = list.map(t => t.p.map(p => { const k = key(p); if (!seen.has(k)) { seen.set(k, up.length); up.push(up.length); } return seen.get(k); }));
  for (const [a, b, c] of ids) { up[find(b)] = find(a); up[find(c)] = find(a); }
  const pieces = new Map(), of = new Map(); list.forEach((t, i) => { const r = find(ids[i][0]); if (!pieces.has(r)) pieces.set(r, { low: [99, 99, 99], high: [-99, -99, -99] }); const q = pieces.get(r); for (const p of t.p) for (let a = 0; a < 3; a++) { q.low[a] = Math.min(q.low[a], p[a]); q.high[a] = Math.max(q.high[a], p[a]); } of.set(t, q); });
  for (const q of pieces.values()) q.mid = q.low.map((v, a) => (v + q.high[a]) / 2); return of;
}
const flat = (cut, [x, y, z]) => (cut.view === 'side' ? [x, y] : cut.view === 'top' ? [x, -Math.abs(z)] : [-Math.abs(z), y]);
/** A trace ends on the middle line or is closed; either way the last point joins the first. */
function inside(poly, u, v) { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if ((b > v) !== (d > v) && u < (c - a) * (v - b) / (d - b) + a) hit = !hit; } return hit; }
/** Splits a triangle along the edges of the outline that pass through it. */
function clip(t, cut) {
  let list = [t]; const mirror = cut.view !== 'side', { poly } = cut;
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = poly[i], [c, d] = poly[(i + 1) % poly.length], [ex, ey] = [c - a, d - b], L = Math.hypot(ex, ey); if (L < 1e-6) continue; if (cut.view === 'top' && Math.abs(b) < 1e-6 && Math.abs(d) < 1e-6) continue;
    const next = [];
    for (const q of list) {
      if (mirror && q.p.some(v => v[2] < -1e-4) && q.p.some(v => v[2] > 1e-4)) { next.push(...split(q, q.p.map(v => v[2]))); continue; }
      const f = q.p.map(v => flat(cut, v)), side = f.map(([u, v]) => ((u - a) * ey - (v - b) * ex) / L), along = f.map(([u, v]) => ((u - a) * ex + (v - b) * ey) / L);
      if (Math.max(...side) < 0.004 || Math.min(...side) > -0.004 || Math.max(...along) < 0 || Math.min(...along) > L) { next.push(q); continue; }
      next.push(...split(q, side));
    }
    list = next;
  }
  return list;
}
function split(t, side) {
  const one = { p: [], n: [], e: [] }, two = { p: [], n: [], e: [] }, add = (o, p, n, e) => { o.p.push(p); o.n.push(n); if (e) o.e.push(e); }; // points on the one and on the other side
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3, [a, b] = [side[i], side[j]]; if (a >= 0) add(one, t.p[i], t.n[i], t.e?.[i]); if (a <= 0) add(two, t.p[i], t.n[i], t.e?.[i]);
    if (a * b < 0) { const k = a / (a - b), part = l => l && l[i].map((v, c) => v + (l[j][c] - v) * k), q = [part(t.p), part(t.n), part(t.e)]; add(one, ...q); add(two, ...q); }
  }
  const fan = o => o.p.slice(2).map((_, k) => ({ ...t, ...Object.fromEntries(Object.entries(o).filter(([, l]) => l.length).map(([key, l]) => [key, [l[0], l[k + 1], l[k + 2]]])) })); return [...fan(one), ...fan(two)];
}

if (process.argv[1]?.endsWith('cars.mjs')) for (const id of process.argv[2] ? process.argv.slice(2) : Object.keys(CUTS).filter(id => id !== 'ford_mustang_dark_horse_2024')) { await furnish(id); make(id, CUTS[id]); }
