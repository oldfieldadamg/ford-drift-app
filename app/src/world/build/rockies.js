// The look of the Rocky Mountains behind the off-road park: banded volcanic cliffs over red beds, talus, tundra and spruce forest, golden aspens, the roads, creeks and waterfalls. What lies on the trails: physics/rockies.js; the ground: tools/park/rockies.py; the mine buildings: tools/venues.mjs.
import { noise } from '../../physics/rock-trail.js';
import { ROCKIES, ROCKIES_FROM } from '../../physics/rockies.js';
import { clamp } from '../../physics/util.js';

const METRE = 10.17;
const TUNDRA = [0.33, 0.425, 0.18], STRAW = [0.53, 0.475, 0.28], RUST = [0.47, 0.36, 0.22], NEEDLES = [0.25, 0.25, 0.14], MOSS = [0.25, 0.34, 0.125];
const VOLCANIC = [0.41, 0.385, 0.375], DUSK = [0.29, 0.27, 0.27], TAN = [0.52, 0.46, 0.4], REDBED = [0.55, 0.36, 0.265], OCHRE = [0.58, 0.44, 0.3], TALUS = [0.485, 0.45, 0.405], STREAK = [0.22, 0.205, 0.195];
const ROAD = { canyon: [0.55, 0.485, 0.4], veil: [0.55, 0.475, 0.385], steps: [0.445, 0.405, 0.365], falls: [0.45, 0.38, 0.3] }, WET = [0.215, 0.2, 0.18], COBBLE = [0.42, 0.4, 0.37];
const GOLD = [1.18, 1.02, 0.72], GREEN = [0.8, 1, 0.72], FIR = [1.04, 1.06, 1.04];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const mine = new Set(ROCKIES.map(t => t.id));

/** Layers of old lava and ash, as in the walls above Telluride: red beds in the valley, tan and dark bands above. h: metres. steep: 0 to 1. */
function strata(x, z, h, steep) {
  const t = h + 7 * noise(x / 130, z / 130, 111) + 1.2 * noise(x / 17, z / 17, 112), band = noise(t / 9, 3.7, 113) + 0.55 * noise(t / 2.6, 9.1, 114), low = ease((190 - h + 40 * noise(x / 160, z / 160, 115)) / 60), rust = ease((noise(x / 95, h / 30, 116) + 0.3 * noise(x / 21, z / 21, 117) - 0.3) * 2.2);
  let c = band > 0 ? mix(VOLCANIC, TAN, clamp(band * 1.1, 0, 0.85)) : mix(VOLCANIC, DUSK, clamp(-band * 1.2, 0, 0.8));
  c = mix(c, OCHRE, rust * 0.55); c = mix(c, times(REDBED, 1 + 0.2 * band), low * 0.85);
  return mix(c, mix(VOLCANIC, TAN, 0.15 + 0.3 * rust), 0.75 * steep * (1 - low)); // on the walls the squares of the ground are too large for the layers: photo-shader.js draws them there
}

/** Where the creeks run: how far a point is from the nearest one, in metres, up to 16. */
const beds = new WeakMap();
export function besideCreek(park, x, z) {
  let near = beds.get(park);
  if (!near) {
    const cells = new Map();
    for (const flat of park.creeks) for (let i = 0; i < flat.length; i += 2) { const p = [flat[i] / 100, flat[i + 1] / 100]; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const k = (Math.floor(p[0] / 16) + a) * 1024 + Math.floor(p[1] / 16) + b; cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); } }
    beds.set(park, near = cells);
  }
  let d = 256; for (const p of near.get(Math.floor(x / 16) * 1024 + Math.floor(z / 16)) || []) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2);
  return Math.sqrt(d);
}

/** For parkLook(): the colour of the ground at x, z (metres). h: its height, metres. flat: 1 on the level, 0 on a wall. p, on: near() and lies() of park.js there. */
export function rockyLook(park, x, z, h, flat, p, on) {
  const steep = clamp((0.86 - flat) / 0.3, 0, 1), wood = park.grows('trees', x, z), ledge = ease((flat - 0.66) * 7) * ease((noise(x / 19, z / 19, 131) + 0.5 * noise(x / 6, z / 6, 132) + 0.25) * 2.2) * ease((760 - h) / 200), stone = Math.max(park.bare(x, z), ease((0.74 - flat) * 7)) * (1 - 0.8 * ledge), talus = ease((park.grows('talus', x, z) - 0.42 + 0.2 * noise(x / 4, z / 4, 119)) * 4 + 0.5), high = ease((h - 560) / 220);
  let c = mix(TUNDRA, STRAW, clamp(0.3 + 0.25 * high + 0.5 * noise(x / 33, z / 33, 120) + 0.25 * noise(x / 6, z / 6, 121), 0, 1));
  c = mix(c, RUST, clamp(high * 0.5 * (0.4 + noise(x / 14, z / 14, 122)), 0, 0.6)); // alpine avens and blueberry turn red in the fall
  c = mix(c, mix(NEEDLES, MOSS, clamp(0.62 + 0.7 * noise(x / 5, z / 5, 123), 0, 1)), 0.85 * ease(wood * 1.6 - 0.25));
  c = mix(c, times(mix(TALUS, strata(x, z, h, 0), 0.4), 1 + 0.12 * noise(x / 2, z / 2, 124)), talus);
  c = mix(c, strata(x, z, h, steep), stone);
  const creek = besideCreek(park, x, z);
  if (creek < 9) c = mix(c, mix(WET, COBBLE, clamp(0.5 + 0.6 * noise(x / 0.9, z / 0.9, 125) + 0.3 * noise(x / 4, z / 4, 126), 0, 1)), ease((6.5 - creek + 2 * noise(x / 3, z / 3, 127)) / 3) * 0.85);
  if (mine.has(p.trail?.id) && p.d < p.trail.half + 3) {
    const wheel = Math.exp(-(((Math.abs(p.y) - 0.88) / 0.36) ** 2)), way = ease((p.trail.half + 0.4 * noise(p.s / 3, p.y / 2, 128) - p.d) / 1.6), shale = on?.shale || 0;
    c = mix(c, times(mix(ROAD[p.trail.id], strata(x, z, h, 0), 0.22 + 0.3 * shale), (1 - 0.15 * wheel) * (1 + 0.1 * noise(p.s / 1.7, p.y, 129))), way);
    if (on?.bed) c = mix(c, mix(WET, COBBLE, clamp(0.45 + 0.6 * noise(p.s / 0.9, p.y / 0.7, 130), 0, 1)), on.bed);
    if (on?.rock) c = mix(c, mix(strata(x, z, h, 0), DUSK, 0.65 - 0.6 * on.id), on.rock * 0.9);
    if (on?.face) c = mix(c, STREAK, on.face * 0.8);
  }
  return c;
}

/** What grows on the ground there, for parkGrass(): grass, tufts and flowers. off: metres from the edge of the trail. */
export function rockyGrass(park, x, z, chance, off) {
  const wood = park.grows('trees', x, z), patch = noise(x / 7, z / 7, 51), low = clamp(0.4 + off * 0.35, 0.4, 1);
  if (park.grows('talus', x, z) > 0.35 || besideCreek(park, x, z) < 3.2 || chance > 0.8 - 0.55 * wood + 0.35 * patch) return;
  if (chance < 0.09 && wood < 0.4 && off > 0.5 && noise(x / 13, z / 13, 52) > -0.1) return { kind: 2, high: 4.2, tint: [1, 1, 1] };
  const c = mix(TUNDRA, STRAW, clamp(0.4 + 0.5 * noise(x / 33, z / 33, 120), 0, 1));
  return chance < 0.3 ? { kind: 1, high: (4.4 + 2 * patch) * low, tint: times(mix(c, STRAW, 0.15), 1.15 - 0.55 * wood) } : { kind: 0, high: (3 + 2 * patch) * low, tint: times(c, 1.05 - 0.45 * wood) };
}

/** Trees and stones, and X.streams for render/streams.js. away: metres to the next trail, roughly; far: from its edge. */
export function buildRockies(X, { away, far }) {
  const { T, rnd } = X, { park } = T, [W, H] = [T.ww / METRE, T.wh / METRE], ground = (x, z) => park.height(x * METRE, z * METRE), drawn = (x, z) => T.survey.drawn(x * METRE, z * METRE) + 0.3;
  const put = (kind, x, z, tall, tint, bush = false) => { const k = 0.86 + rnd() * 0.3; X.trees.push({ x: x * METRE, y: ground(x, z) - (bush ? Math.min(1.9, 0.08 * tall * METRE) : 0.5), z: z * METRE, set: 'rockies', kind, tall: tall * METRE, turn: rnd() * 6.283, tint: [...times(tint, k), 0], bush }); };
  const clear = X.dressed?.clear || [], free = (x, z, least) => far(x, z) > least && besideCreek(park, x, z) > 3.5 && !clear.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r), level = (x, z) => { const h = ground(x, z); return 1 / Math.hypot(1, (ground(x + 1.5, z) - h) / 1.5 / METRE, (ground(x, z + 1.5) - h) / 1.5 / METRE); };
  for (const [gap, from, to] of [[5.4, 0, 60], [7.5, 60, 160], [11, 160, 360], [17, 360, 1200]]) for (let a = ROCKIES_FROM; a < W + 200; a += gap) for (let b = -200; b < H + 200; b += gap) {
    const x = a + (rnd() - 0.5) * gap * 0.95, z = b + (rnd() - 0.5) * gap * 0.95, k = rnd(), which = rnd(), size = rnd();
    if (park.high(x, z) < 0.5) continue;
    const grows = park.grows('trees', x, z); if (k > grows * 1.05 - 0.05) continue;
    const d = away(x, z); if (d < from || d >= to || !free(x, z, 2.5)) continue;
    const h = ground(x, z) / METRE, top = ease((h - 560) / 170), up = level(x, z); if (up < 0.62) continue; // nothing holds on to a cliff
    const grove = noise(x / 60, z / 60, 141) + 0.3 * noise(x / 15, z / 15, 142) > 0.02 + 0.9 * ease((h - 230) / 260), hold = d < 14;
    if (which < 0.05 * (1 + top) || h > 700) { put('krummholz', x, z, 0.8 + size * 1.4, FIR, true); continue; }
    if (grove) put(size < 0.2 ? 'youngaspen' : 'aspen', x, z, size < 0.2 ? 3 + size * 12 : 9 + size * 8, noise(x / 42, z / 42, 143) > -0.35 ? mix(GOLD, [1.25, 0.86, 0.5], clamp(noise(x / 25, z / 25, 144), 0, 0.7)) : GREEN);
    else put(which < 0.55 ? 'engelmann' : which < 0.86 ? 'subalpinefir' : 'youngspruce', x, z, which > 0.86 ? 2.5 + size * 4 : (12 + size * size * 15) * (1 - 0.5 * top), FIR);
    if (hold) X.trunks.push([x * METRE, z * METRE, 4]);
  }
  const spots = (n, tries, wanted, then) => { for (let k = 0, placed = 0; placed < n && k < tries; k++) { const x = ROCKIES_FROM + rnd() * (W - ROCKIES_FROM), z = rnd() * H; if (!wanted(x, z)) continue; placed++; then(x, z); } }, by = (x, z) => park.high(x, z) > 0.6 && away(x, z) < 70 && park.grows('stone', x, z) < 0.4 && level(x, z) > 0.75;
  spots(900, 60000, (x, z) => { const d = besideCreek(park, x, z); return d > 3.6 && d < 14 && by(x, z) && free(x, z, 1); }, (x, z) => put('willow', x, z, 1 + rnd() * 1.6, rnd() < 0.5 ? [1.3, 1.05, 0.6] : [1, 1, 0.8], true));
  spots(1900, 70000, (x, z) => by(x, z) && free(x, z, 0.8) && noise(x / 9, z / 9, 145) > 0, (x, z) => { const k = rnd(); if (k < 0.7) put('cinquefoil', x, z, 0.5 + rnd() * 0.6, [1.05, 1, 0.8], true); else put('willow', x, z, 0.7 + rnd(), k < 0.85 ? [1.4, 0.9, 0.5] : [1, 1, 0.8], true); });
  stones(X, { far, drawn, level, away });
  X.streams = park.creeks.map(flat => stream(flat, (x, z) => drawn(x, z) / METRE));
}

/** Boulders below the walls and beside the trails, and small stones. */
function stones(X, { far, drawn, level, away }) {
  const { T, rnd } = X, { park } = T, rock = (x, z, r, c, fine) => X.small.blob(x * METRE, drawn(x, z) + r * 0.22 * METRE, z * METRE, r * 1.25 * METRE, r * 0.8 * METRE, r * METRE, fine, c, 9, rnd);
  for (const t of park.trails) if (mine.has(t.id)) for (let s = 6; s < t.length - 6; s += 1.6) {
    const y = (rnd() < 0.5 ? -1 : 1) * (t.half + 0.5 + rnd() * rnd() * 16), [a, b] = park.placeAt(t.id, s, y).map(v => v / METRE), size = rnd(), off = far(a, b);
    if (off < 0.35 || park.high(a, b) < 0.5) continue;
    const talus = park.grows('talus', a, b), up = level(a, b); if (up < 0.62 || talus < 0.25 && size < 0.62) continue;
    const r = off > 1.2 && size > 0.93 - 0.12 * talus ? 0.45 + rnd() * rnd() * 1.1 : 0.1 + rnd() * 0.16; if (off < r * 1.5) continue;
    const c = times(strata(a, b, drawn(a, b) / METRE, 0), 0.62 + rnd() * 0.36);
    if (r > 0.3) { rock(a, b, r, c, r > 0.8 ? 7 : 5); if (r > 0.6) X.rec.c.push([a * METRE, b * METRE, r * 0.95 * METRE].map(v => Math.round(v * 10) / 10)); continue; }
    const w = r * METRE, h = drawn(a, b), turn = rnd() * 6.283, ring = [0, 1, 2, 3].map(q => { const v = turn + q * 1.571, l = w * (0.9 + rnd() * 0.7); return [a * METRE + Math.cos(v) * l, h - w * 0.35, b * METRE + Math.sin(v) * l]; }), top = [a * METRE + (rnd() - 0.5) * w, h + w * 0.6, b * METRE + (rnd() - 0.5) * w];
    for (let q = 0; q < 4; q++) X.small.tri(ring[(q + 1) % 4], ring[q], top, times(c, 0.9 + 0.2 * (q % 2)), 9);
  }
}

const FALL = 0.9, LOW = 1.6; // steeper than this the water leaves the rock; it stays at least so far (metres) in front of it
/** A creek as a line of water: [[x, y, z, how wide, how steep: 0 calm, 1 falling free, sideways x, z], ...], metres. */
function stream(flat, high) {
  const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i] / 100, flat[i + 1] / 100]);
  const h = p.map(q => high(...q)); for (let i = 1; i < h.length; i++) h[i] = Math.min(h[i], h[i - 1]); // water does not run uphill
  const long = i => Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) || 1, drop = i => (h[i] - h[i + 1]) / long(i), way = i => { const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const out = [];
  for (let i = 0; i < p.length; i++) {
    let j = i; while (j < p.length - 1 && drop(j) > FALL) j++;
    const [c, s] = way(i), at = (x, y, z, wide, fast) => out.push([x, y, z, wide, fast, -s, c]);
    if (j - i >= 2 && h[i] - h[j] > 6) { // free fall from i to j: a parabola, never behind the rock
      const total = h[i] - h[j], n = Math.max(6, Math.round(total / 4)), dx = p[j][0] - p[i][0], dz = p[j][1] - p[i][1], l = Math.hypot(dx, dz), [ux, uz] = [dx / l, dz / l], reach = Math.min(l, 1.6 * Math.sqrt(2 * total / 9.81) + LOW);
      for (let k = 0; k <= n; k++) {
        const f = k / n, y = h[i] - total * f; let d = Math.max(l - reach, 0) * f + reach * Math.sqrt(f);
        while (d < l + 3 && high(p[i][0] + ux * d, p[i][1] + uz * d) > y - LOW * Math.min(1, f * 6)) d += 0.25; // out of the rock
        out.push([p[i][0] + ux * d, y + 0.15, p[i][1] + uz * d, 2.4 + (2.5 + total * 0.035) * f, 1, -uz, ux]);
      }
      i = j; continue;
    }
    at(p[i][0], h[i] + 0.1, p[i][1], 1.5 + 0.5 * noise(i / 5, 0, 151), clamp(drop(Math.min(i, p.length - 2)) * 1.3, 0.12, 0.8));
  }
  return out;
}
