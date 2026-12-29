// The Endless Rockies: mountains to roam without a finish, with trails that branch off at junctions and wait to be found. The bare mountains: endless-rockies-land.js. The trails: endless-network.js. What is found and kept: roam.js. How it is joined to the game: endless.js.
// Metres. Numbers and where they come from: docs/endless.md.
import { CELL, createChance, ease, METRE } from './endless-kit.js';
import { createNetwork, HALF, NET } from './endless-network.js';
import { createMountains, elevation, TREELINE } from './endless-rockies-land.js';
import { GRIP } from './surface-lab.js';
import { clamp } from './util.js';

const LOG = 0.5, MIDDLE = 7000; // grip on wood, as in the park; the run begins near here, not in the middle of the map, because a graphics card's numbers get coarser with the distance from its corner
const ASPENS = 420; // up to here aspens grow, then spruce and fir

/** at: [i, j], the junction where the truck was last. */
export function createRockies(seed, wide, at) {
  const chance = createChance(seed), { luck, bumps } = chance, bare = createMountains(seed).height, net = createNetwork(chance, bare, TREELINE, wide), { around, place } = net;
  const slopeAt = (x, z) => net.slope(x, z, 3);
  /** What grows and lies at a point, 0 to 1 each: { wood: trees at all, aspen: of those, meadow, alpine: above the trees, talus: loose rock, snow }. h: height there, steep: rise over run. */
  function zone(x, z, h, steep) {
    const line = TREELINE + 55 * bumps(x / 210, z / 210, 401) + 18 * bumps(x / 40, z / 40, 402), alpine = ease((h - line + 45) / 90), low = 1 - ease((h - ASPENS - 120 * bumps(x / 300, z / 300, 403)) / 140);
    const open = ease((bumps(x / 150, z / 150, 404) + 0.4 * bumps(x / 45, z / 45, 405) - 0.12) * 3) * (1 - ease((steep - 0.35) * 4)), rock = ease((steep - 0.72 + 0.16 * bumps(x / 14, z / 14, 406)) * 5);
    const wood = (1 - alpine) * (1 - open) * (1 - rock), snow = ease((h - TREELINE - 40) / 160) * ease((bumps(x / 90, z / 55, 407) + 0.35 * bumps(x / 22, z / 22, 408) - 0.42) * 7) * (1 - ease((steep - 0.75) * 5));
    return { wood, aspen: low * ease((bumps(x / 125, z / 125, 409) + 0.25) * 4), meadow: open * (1 - alpine), alpine, talus: Math.max(rock, alpine * ease((bumps(x / 60, z / 60, 410) - 0.15) * 4) * 0.9), snow };
  }

  // ---- heights
  const shoulder = d => 1 - ease((d - HALF - 1.2) / 4.5), JOIN = 6;
  /** Of the road at a point beside or on it: where two meet they become one. alone: how much the nearest has the place for itself. */
  function road(near) {
    if (near.length < 2 || near[1].d > HALF + JOIN) return { h: near[0].h, alone: 1 };
    let sum = 0, all = 0; for (const p of near) { const w = 1 - ease((p.d - HALF) / JOIN) + 1e-6; sum += p.h * w; all += w; }
    return { h: sum / all, alone: ease((near[1].d - HALF) / JOIN) };
  }
  const rough = (x, z) => 0.16 * bumps(x / 4.5, z / 4.5, 411) + 0.3 * bumps(x / 11, z / 11, 412);
  function heightOf(x, z, wood, wait) {
    const { near, LO, HI, dl, dh } = around(x, z, wait), p = near[0];
    if (!p) return bare(x, z) + rough(x, z);
    const on = 1 - ease((p.d - HALF) / 1.5); let h = 0;
    if (on < 1) { const own = bare(x, z) + rough(x, z) * ease((p.d - HALF) / 6); h = (LO <= HI ? clamp(own, LO, HI) : (LO * dh + HI * dl) / (dl + dh || 1)) * (1 - on); }
    const k = shoulder(p.d);
    if (on > 0 || k > 0) {
      const { h: way, alone } = road(near); h += (way + 0.03 * (bumps(x / 2.2, z / 2.2, 80) + 0.35 * bumps(x / 0.7, z / 0.7, 81))) * on;
      if (k > 0 && alone > 0) { const on2 = p.trail.obstacles.lies(p.s, p.y); h += (on2.h - (wood ? 0 : on2.log)) * k * alone; }
    }
    return h;
  }
  const FAR = { far: true, d: 99, s: 0, y: 0, k: 0 }, nearest = (x, z, wait) => around(x, z, wait).near[0] || { ...FAR, x, z };
  const lies = p => (p.trail && shoulder(p.d) > 0 && road(around(spotX, spotZ).near).alone > 0.5 ? p.trail.obstacles.lies(p.s, p.y) : null); let spotX = 0, spotZ = 0;
  const near = (x, z) => { spotX = x; spotZ = z; return nearest(x, z); };

  // ---- where a run begins: at a junction low in a valley with several ways to go
  const exits = (i, j) => net.wanted(net.node(i, j).x, net.node(i, j).z, 10).filter(q => q.p.a === net.node(i, j) || q.p.b === net.node(i, j)).length;
  const home = () => { const c = Math.round(MIDDLE / NET); let best, most = -Infinity; for (let i = c - 2; i <= c + 2; i++) for (let j = c - 2; j <= c + 2; j++) { const n = net.node(i, j), v = Math.min(4, exits(i, j)) * 90 - n.h; if (v > most) { most = v; best = n; } } return best; };
  /** Facing the easiest way out of a junction. */
  function from({ x, z }) {
    net.need(x, z); let best; for (const t of net.trails.values()) if (t) for (const end of [0, 1]) { const n = end ? t.b : t.a; if (Math.hypot(n.x - x, n.z - z) < 1 && !(end && t.end) && (!best || t.rated < best.t.rated)) best = { t, end }; }
    if (!best) return [x, z, 0];
    const { t, end } = best, [u, v, way] = place(t, end ? t.long - 7 : 7); return [u, v, end ? way + Math.PI : way];
  }
  const start = from(at ? net.node(...at) : home());
  let stuck = null, left = [0, 0];
  /** Everything a cell of the map has to do with trails: which points of theirs lie in it. */
  const inCell = (i, j) => ([x, z]) => Math.floor(x / CELL) === i && Math.floor(z / CELL) === j;

  return {
    roam: true, start, startFrom: at => from(net.node(...at)), half: HALF, hint: 'Follow any trail. Signs at the junctions say where they go', height: (x, z) => heightOf(x, z, true, true), drawn: (x, z) => heightOf(x, z, false, true), far: (x, z) => heightOf(x, z, false, false),
    near, zone, bumps, luck, lies, place, net, treeline: TREELINE, elevation, slopeAt, nearest,
    /** For what is the same on all endless ground: how much woods and snow. */
    country(x, z) { const h = bare(x, z), q = zone(x, z, h, slopeAt(x, z)); return { forest: Math.max(q.wood, q.meadow), rock: q.alpine, desert: 0, snow: q.snow }; },
    ahead: (x, z, far, ms) => net.ahead(x, z, far, ms),
    edge: (x, z) => near(x, z).d - HALF,
    ground(x, z) {
      const p = near(x, z), on = shoulder(p.d) > 0.5 ? lies(p) : null, h = bare(x, z);
      if (on?.mud > 0.5) return { soil: 'bog', deep: 0.25 * on.mud, grip: GRIP.bog };
      if (on?.wood) return { soil: 'loam', deep: 0, grip: LOG, wood: true };
      if (on?.rock > 0.4) return { soil: 'gravel', deep: 0, grip: GRIP.rock };
      if (p.d < HALF + 0.5) return h > TREELINE - 60 || p.trail.kind === 'shelf' ? { soil: 'gravel', deep: 0.02, grip: GRIP.gravel } : { soil: 'loam', deep: on?.worn > 0.5 ? 0.06 : 0.02, grip: GRIP.dirt };
      const q = zone(x, z, h, slopeAt(x, z));
      if (q.snow > 0.5) return { soil: 'snow', deep: 0.22, grip: 0.28 };
      return q.talus > 0.5 ? { soil: 'gravel', deep: 0.05, grip: GRIP.gravel } : { soil: 'loam', deep: 0.035, grip: GRIP.dirt };
    },
    /** For the map: the trails around a place, all in game units: [{ trail, line }]. */
    ways(x, y, reach) {
      const u = x / METRE, v = y / METRE, r = reach / METRE, out = [];
      for (const t of net.trails.values()) {
        if (!t) continue;
        t.box ||= [Math.min(...t.x), Math.max(...t.x), Math.min(...t.z), Math.max(...t.z)];
        if (t.box[0] > u + r || t.box[1] < u - r || t.box[2] > v + r || t.box[3] < v - r) continue;
        out.push({ trail: t, line: t.line ||= Array.from({ length: Math.ceil(t.n / 2) + 1 }, (_, k) => { const i = Math.min(t.n - 1, k * 2); return [t.x[i] * METRE, t.z[i] * METRE]; }) });
      }
      return out;
    },
    /** On its wheels where it lies, if that is a place to stand. On a trail in an obstacle: in front of it, and the second time past it. Anywhere else, or when that was not enough: on the nearest trail. */
    back(x, z, a) {
      let p = near(x, z); const again = Math.hypot(x - left[0], z - left[1]) < 12;
      if (p.d > HALF + 3 && !again && slopeAt(x, z) < 0.3) { left = [x, z]; return [x, z, a]; }
      if (p.far) { let least = Infinity; for (const t of net.trails.values()) if (t) for (let k = 0; k < t.n; k += 3) { const d = Math.hypot(t.x[k] - x, t.z[k] - z); if (d < least) { least = d; p = { trail: t, s: k * t.step }; } } }
      if (!p.trail) return [x, z, a];
      const t = p.trail, o = t.obstacles.at(p.s); let s = clamp(p.s, 4, t.long - 4);
      if (o) { const [, , way] = place(t, p.s), on = Math.cos(way - a) >= 0, first = on ? o.s - 5 : o.s + o.long + 5, past = on ? o.s + o.long + 4 : o.s - 4; s = clamp(o === stuck ? past : first, 4, t.long - 4); stuck = o; }
      const [u, v, way] = place(t, s); left = [u, v];
      return [u, v, Math.cos(way - a) < 0 ? way + Math.PI : way];
    },
    /** A drawing for the menu: the trails around the start. */
    card() {
      const R = 1300; while (net.ahead(start[0], start[1], R, 100)); const lines = [];
      for (const t of net.trails.values()) if (t) { let part = []; for (let k = 0; k < t.n; k += 4) { if (Math.max(Math.abs(t.x[k] - start[0]), Math.abs(t.z[k] - start[1])) < R) part.push([t.x[k], t.z[k]]); else if (part.length) { lines.push(part); part = []; } } if (part.length > 4) lines.push(part); }
      lines.sort((p, q) => q.length - p.length); return [lines[0], lines.slice(1).filter(l => l.length > 4)];
    },
    fill(i, j) {
      const trees = [], solid = [], rocks = [], logs = [], signs = [], marks = [], x0 = i * CELL, z0 = j * CELL, mid = nearest(x0 + CELL / 2, z0 + CELL / 2), WAYSIDE = mid.d < 72, SIDE = 9, GAP = CELL / SIDE;
      const put = (set, kind, x, z, tall, tint, bush, k, y = heightOf(x, z, true, true)) => trees.push({ set, x: x * METRE, y: y * METRE - (bush ? 0.07 * tall * METRE : 0.5), z: z * METRE, kind, tall: tall * METRE, turn: luck(i, j, k + 5) * 6.283, tint: [...tint.map(v => v * (0.86 + 0.3 * luck(i, j, k + 7))), 0], bush, rank: luck(i, j, k + 6) });
      for (let a = 0; a < SIDE; a++) for (let b = 0; b < SIDE; b++) { // trees
        const k = 1000 + (a * SIDE + b) * 10, x = x0 + (a + 0.05 + 0.9 * luck(i, j, k)) * GAP, z = z0 + (b + 0.05 + 0.9 * luck(i, j, k + 1)) * GAP, h = bare(x, z); if (h > TREELINE + 110) continue;
        const pick = luck(i, j, k + 2), which = luck(i, j, k + 3), size = luck(i, j, k + 4), q = zone(x, z, h, slopeAt(x, z)); if (pick > 0.62 * q.wood * (0.8 + 0.5 * bumps(x / 38, z / 38, 84)) + 0.02 * q.meadow) continue;
        if (nearest(x, z).d < HALF + 1.6 + size * 0.8) continue;
        const high = clamp(1 - ease((h - TREELINE + 170) / 190) * 0.75, 0.25, 1); let r = 3.2; // near the treeline they stay small, bent by the wind
        if (which > 0.97) put('trees', 'snag', x, z, (7 + size * 9) * high, [1, 1, 1], false, k);
        else if (q.aspen > 0.5 && which < 0.86) { const gold = ease((bumps(x / 52, z / 52, 413) + 0.35) * 5); put('trees', 'aspen', x, z, 9 + size * 8, [0.95 + 0.85 * gold, 1.05 + 0.2 * gold, 0.8 - 0.45 * gold], false, k); r = 2.4; } // a whole grove is one plant, and turns gold on the same day
        else if (which < 0.3) put('cascades', 'youngfir', x, z, (3 + size * 7) * high, [1.02, 1.08, 1.12], false, k);
        else put('trees', which < 0.42 && h < ASPENS ? 'pine' : 'spruce', x, z, (11 + size * 14) * high, [0.86, 0.95, 0.98], false, k);
        solid.push({ x: x * METRE, z: z * METRE, r });
      }
      if (WAYSIDE) for (let q = 0; q < 40; q++) { // bushes
        const k = 3000 + q * 10, x = x0 + luck(i, j, k) * CELL, z = z0 + luck(i, j, k + 1) * CELL, d = nearest(x, z).d; if (d < HALF + 0.6 || d > 40) continue;
        const h = bare(x, z), c = zone(x, z, h, slopeAt(x, z)), which = luck(i, j, k + 2), size = luck(i, j, k + 3); if (c.talus > 0.5) continue;
        if (c.alpine > 0.5) { if (which < 0.35) put('cascades', 'huckleberry', x, z, 0.3 + size * 0.35, [1.5, 0.75, 0.5], true, k); } // willow and huckleberry, red in autumn
        else if (c.wood > 0.4) { if (which < 0.3) put('cascades', 'fern', x, z, 0.4 + size * 0.5, [1.25, 1.1, 0.7], true, k); else if (which < 0.75) put('cascades', 'huckleberry', x, z, 0.5 + size * 0.7, which < 0.55 ? [1.4, 0.8, 0.55] : [1, 1.05, 0.9], true, k); }
        else if (which < 0.45) put('trees', which < 0.25 ? 'sage' : 'shrub', x, z, 0.4 + size * 0.6, [1.25, 1.15, 0.85], true, k);
      }
      for (let q = 0; q < (WAYSIDE ? 22 : 7); q++) { // rocks. The big ones stop a truck
        const k = 5000 + q * 10, x = x0 + luck(i, j, k) * CELL, z = z0 + luck(i, j, k + 1) * CELL, d = nearest(x, z).d, h = bare(x, z), c = zone(x, z, h, slopeAt(x, z)), size = luck(i, j, k + 2);
        if (luck(i, j, k + 3) > 0.25 + 0.75 * Math.max(c.talus, c.alpine * 0.6)) continue;
        const r = (d < 45 ? 0.14 : 0.6) + size ** 4 * (c.talus > 0.5 ? 2.2 : 1.6); if (d < HALF + 0.7 + r) continue;
        rocks.push({ x, z, r, tall: r * (0.6 + 0.45 * luck(i, j, k + 4)), turn: luck(i, j, k + 5) * 6.283, dark: c.wood > 0.4 ? 1 : 0, warm: h > TREELINE - 100 ? ease(bumps(x / 170, z / 170, 414) * 3) : 0, k });
        if (r > 0.5) solid.push({ x: x * METRE, z: z * METRE, r: r * 0.8 * METRE });
      }
      const mine = inCell(i, j), seen = new Set();
      for (const { trail: t } of mid.far ? [] : net.around(x0 + CELL / 2, z0 + CELL / 2).near) {
        const beside = (s, y) => { const [x, z, a] = place(t, s); return [x - Math.sin(a) * y, z + Math.cos(a) * y, a]; };
        for (let s = 0; s < t.long; s += 8) {
          const [px, pz] = place(t, s); if (px < x0 - 20 || px > x0 + CELL + 20 || pz < z0 - 20 || pz > z0 + CELL + 20) continue;
          for (const o of t.obstacles.around(s)) {
            if (seen.has(o)) continue; seen.add(o);
            for (const l of o.bars || []) if (mine(beside(o.s + l.s, l.mid))) logs.push({ ...l, points: Array.from({ length: l.root ? 6 : 2 }, (_, k, m = l.root ? 5 : 1) => { const y = l.mid + (k / m - 0.5) * l.long; return beside(o.s + (l.root ? l.s + (y - l.mid) * l.turn + l.wavy * bumps(y * 1.3, l.s, 88) : l.s + (y - l.mid) * l.turn), y); }) });
          }
        }
        // signs with the trail's name where it leaves a junction, and the height above the sea on a pass and at a place to look out from
        const sign = (s, y, lines, turned) => { const [x, z, a] = beside(s, y); if (mine([x, z])) { signs.push({ x, z, a: turned ? a + Math.PI : a, lines }); solid.push({ x: x * METRE, z: z * METRE, r: 2 }); } }, about = `RATED ${t.rated}  ${(t.long / 1609.344).toFixed(1)} MI`;
        sign(17, HALF + 1.2, [t.name.toUpperCase(), about]);
        if (!t.end) sign(t.long - 17, -HALF - 1.2, [t.name.toUpperCase(), about], true);
        const top = t.end ? t.long - 3 : t.top * t.step; if (t.kind === 'pass' && top > 60 && top < t.long - 60 || t.kind === 'view') sign(top, HALF + 1.4, [t.name.toUpperCase(), `ELEV ${Math.round(elevation(place(t, top)[3])).toLocaleString('en-US')} FT`]);
        if (t.end) { const e = beside(t.long - 2, 0); if (mine(e)) marks.push({ x: e[0], z: e[1], a: e[2], kind: t.end, k: t.key }); }
      }
      return { trees, solid, rocks, logs, posts: [], signs, marks };
    },
  };
}
