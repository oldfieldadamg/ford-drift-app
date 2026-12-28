// The colours of the endless ground, what grows on it, and the logs, stones and posts that stand there. Colours as in the off-road park (build/park.js, ridge.js), which were matched to photos.
import { MeshB } from '../build/mesh.js';
import { createChunks } from '../build/chunks.js';
import { BARK, CUT, floorOf, GREY, tube } from '../build/ridge.js';
import { sandstone } from '../build/rock-trail.js';
import { mileSign } from '../build/waymarks.js';
import { trailMark } from '../trail-marks.js';
import { clamp, mulberry } from '../../physics/util.js';

const METRE = 10.17, UP = 0.3;
const DUNE = [0.75, 0.635, 0.465], BLOWN = [0.68, 0.55, 0.38], FIRM = [0.6, 0.495, 0.36]; // loose sand, where the wind takes it away, and the hard flats
const LOAM = [0.35, 0.265, 0.185], SAND = [0.74, 0.55, 0.4], TAN = [0.66, 0.53, 0.38], PALE = [0.72, 0.61, 0.45], STRAW = [0.6, 0.53, 0.33], WASH = [0.8, 0.68, 0.5], SLOP = [0.15, 0.1, 0.063], ANDESITE = [0.435, 0.42, 0.4], DARK = [0.3, 0.29, 0.28], DORMANT = [0.39, 0.345, 0.235];
const SOFT = [0.75, 0.775, 0.815], PACKED = [0.71, 0.74, 0.785], ICE = [0.56, 0.66, 0.74], TREAD = [0.63, 0.645, 0.665], SNOWY = [0.75, 0.775, 0.815], WOOD = [0.42, 0.3, 0.19], MARK = [0.85, 0.16, 0.1];
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], times = (c, k) => [c[0] * k, c[1] * k, c[2] * k], ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const looks = {
  endlessdunes: ({ firm, bumps, parts }) => (x, z, high, flat) => {
    const hard = firm(x, z), steep = ease((0.93 - flat) * 9); // the lee side, where sand slides, is smooth and light
    let c = mix(mix(DUNE, BLOWN, 0.55 * ease(0.5 + bumps(x / 26, z / 26, 101)) * (1 - steep)), FIRM, 0.8 * hard);
    if (hard) c = mix(c, STRAW, 0.35 * hard * ease(bumps(x / 9, z / 9, 102) * 2));
    const { whoops } = parts(x, z);
    return times(c, (1 + 0.045 * bumps(x / 4, z / 4, 103)) * (1 - 0.35 * Math.max(0, 0.12 - whoops) * (whoops > 0.002 ? 1 : 0)));
  },
  endlesstrail: land => (x, z, high, flat) => {
    const { bumps } = land, p = land.near(x, z), on = land.lies(p), c = land.country(x, z);
    let colour = [0, 0, 0]; const add = (own, k) => { for (let i = 0; i < 3; i++) colour[i] += own[i] * k; };
    if (c.forest || c.snow) { const floor = floorOf(x, z, 0.85); add(floor, c.forest); if (c.snow) add(mix(floor, DORMANT, 0.6), c.snow); }
    if (c.desert) add(mix(mix(TAN, PALE, 0.5 + 0.5 * bumps(x / 30, z / 30, 104)), STRAW, 0.7 * ease(bumps(x / 7, z / 7, 105) * 1.6)), c.desert);
    const bare = land.bare(x, z, p, c, on);
    if (c.rock) add(mix(times(SAND, 1 + 0.07 * bumps(x / 4, z / 4, 106)), sandstone(x * METRE, z * METRE, high * METRE, flat), clamp(bare / c.rock, 0, 1)), c.rock);
    const wheel = Math.exp(-(((Math.abs(p.y) - 0.86) / 0.36) ** 2));
    if (!p.far && p.d < land.half + 2) {
      const way = ease((land.half + 0.4 * bumps(p.s / 3, p.y / 2, 107) - p.d) / 1.5), earth = [0, 0, 0]; [[LOAM, c.forest + c.snow], [times(SAND, 0.92), c.rock], [times(TAN, 0.9), c.desert]].forEach(([e, k]) => { for (let i = 0; i < 3; i++) earth[i] += e[i] * k; });
      colour = mix(colour, times(earth, (1 - 0.17 * wheel) * (1 + 0.1 * bumps(p.s / 2, p.y, 108))), way * (1 - bare));
      if (bare) colour = times(colour, 1 - 0.3 * wheel * bare * way); // rubber, where the wheels go
    }
    if (on) {
      if (on.sand) colour = mix(colour, WASH, on.sand * ease((5 - p.d) / 2));
      if (on.rock) colour = mix(colour, mix(c.rock + c.desert > 0.5 ? times(SAND, 0.78) : ANDESITE, c.rock + c.desert > 0.5 ? [0.45, 0.3, 0.23] : DARK, 0.65 - 0.55 * on.id), on.rock * 0.9);
      if (on.face && p.d < land.half + 3) colour = mix(colour, c.forest + c.snow > 0.5 ? [0.25, 0.18, 0.12] : [0.4, 0.26, 0.19], on.face * 0.7);
      if (on.worn) colour = times(colour, 1 - 0.25 * on.worn);
      if (on.mud) colour = mix(colour, SLOP, on.mud * ease((4.5 - p.d) / 1.5));
    }
    if (c.snow > 0.3 && !(on?.mud > 0.5)) {
      const { soil, deep } = land.snow(p, on), cover = ease((c.snow - 0.5) * 4 + 0.5 + 0.5 * bumps(x / 5, z / 5, 109)), lies = cover * (soil === 'ice' ? 1 : ease((deep - 0.035 + 0.05 * bumps(x / 1.6, z / 1.6, 110) + 0.04 * bumps(x / 5, z / 5, 111)) / 0.07 + (soil === 'packed' ? 0.5 : 0)));
      const own = soil === 'ice' ? mix(ICE, PACKED, clamp(0.25 + 0.5 * bumps(x / 2.2, z / 2.2, 112), 0, 0.7)) : soil === 'packed' ? mix(PACKED, TREAD, wheel * 0.75) : mix(PACKED, SOFT, ease(deep / 0.15));
      colour = mix(colour, times(own, 1 + 0.02 * bumps(x / 9, z / 9, 113)), lies * (1 - 0.85 * (on?.rock || 0)));
    }
    if (!p.far && p.d < land.half + 3.4 && bare < 0.5 && !(on?.rock > 0.5 || on?.sand > 0.5)) colour.mark = trailMark(p.y, land.half);
    return colour;
  },
};
/** (x, z, high, flat) => [r, g, b]: metres; flat: 1 on the level, 0 on a wall. */
export const lookOf = land => looks[land.id](land);

const TUFT = [0.75, 0.78, 0.48], DRY = [0.86, 0.74, 0.47], ONE = [1, 1, 1];
/** What grows at a point (game units), for render/grass.js. chance: 0 to 1, always the same at the same point. */
export const grassOf = land => (px, pz, chance) => {
  const x = px / METRE, z = pz / METRE, { bumps } = land;
  if (!land.country) { const p = land.parts(x, z); return p.big < 1.4 && p.small < 0.7 && p.whoops < 0.02 && chance < 0.55 * bumps(x / 16, z / 16, 115) + 0.35 * bumps(x / 55, z / 55, 116) - 0.12 ? { kind: 1, high: 7, tint: TUFT } : undefined; }
  const p = land.near(x, z), off = p.d - land.half; if (off < -0.1) return undefined;
  const c = land.country(x, z), low = clamp(0.35 + off * 0.35, 0.35, 1), many = 0.35 * bumps(x / 9, z / 9, 117); if (c.snow > 0.3) return undefined;
  if (c.forest > 0.5) return chance < 0.42 + many ? chance < 0.03 ? { kind: 2, high: 5, tint: ONE } : { kind: chance < 0.3 ? 1 : 0, high: (3.6 + 4 * chance) * low, tint: chance < 0.2 ? [0.34, 0.4, 0.2] : chance < 0.4 ? [0.24, 0.37, 0.17] : [0.3, 0.42, 0.2] } : undefined;
  if (c.rock > 0.5 && land.bare(x, z, p, c) > 0.25) return undefined;
  return chance < (c.rock > 0.5 ? 0.09 : 0.2) + many * 0.7 ? { kind: 1, high: (4 + 3 * chance) * low, tint: DRY } : undefined;
};

/** The logs, stones and posts of a cell, as points for ground.js. */
export function propsOf(land) {
  const drawn = land.drawn || land.height;
  return (i, j) => {
    const { logs, posts, rocks, signs = [] } = land.cell(i, j), mesh = new MeshB();
    for (const l of logs) {
      const pts = l.points.map(([x, z], k) => [x, drawn(x, z) + UP / METRE + l.r - l.sunk - (l.root && (k === 0 || k === l.points.length - 1) ? l.r * 1.4 : 0), z]), old = land.luck(Math.round(l.points[0][0] * 9), Math.round(l.points[0][1] * 9), 118);
      if (!l.root) { const [[x0, , z0], [x1, , z1]] = pts, at = k => { const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; return drawn(x, z); }, a = at(0.36), b = at(0.64); pts.forEach((p, k) => { p[1] = (k ? b + (b - a) * 0.36 / 0.28 : a - (b - a) * 0.36 / 0.28) + UP / METRE + l.r - l.sunk; }); } // a log does not bend: straight through its height where the wheels cross it
      tube(mesh, pts, l.r * (l.root ? 0.9 : 1), l.r * (l.root ? 0.65 : 0.92), mix(BARK, GREY, old * (l.root ? 0.3 : 0.8)), l.root ? { sides: 5 } : { sides: 9, cap: CUT, top: l.white ? SNOWY : undefined });
    }
    for (const { x, z, a } of posts) { const px = x * METRE, pz = z * METRE, h = drawn(x, z) * METRE; mesh.box(px, h + 5, pz, 1.1, 14, 1.1, WOOD, 0, -a); mesh.box(px, h + 10.4, pz, 1.4, 3, 1.4, MARK, 0, -a); }
    for (const s of signs) mileSign(mesh, METRE, s, drawn(s.x, s.z));
    for (const { x, z, r, tall, red, white, k } of [...rocks].sort((a, b) => b.r - a.r)) {
      const rnd = mulberry(k * 7919 + i * 31 + j), R = r * METRE, h = drawn(x, z) * METRE, shade = 0.85 + 0.3 * rnd(), colour = red ? mix([0.63, 0.41, 0.3], [0.79, 0.61, 0.48], rnd() * 0.6) : times(ANDESITE, white ? 0.8 : shade);
      if (r > 0.3) { mesh.blob(x * METRE, h + tall * METRE * 0.35, z * METRE, R * 1.1, tall * METRE, R, 7, colour, 9, rnd); continue; }
      const turn = rnd() * 6.283, ring = [0, 1, 2, 3].map(q => { const a = turn + q * 1.571, w = R * (0.7 + rnd() * 0.6); return [x * METRE + Math.cos(a) * w, h - R * 0.3, z * METRE + Math.sin(a) * w]; }), top = [x * METRE + (rnd() - 0.5) * R * 0.6, h + R * (0.6 + rnd() * 0.4), z * METRE + (rnd() - 0.5) * R * 0.6];
      for (let q = 0; q < 4; q++) mesh.tri(ring[(q + 1) % 4], ring[q], top, times(colour, 0.9 + 0.2 * (q % 2)), 9);
    }
    if (!mesh.a.length) return undefined;
    const chunks = createChunks(1e9); chunks.add(mesh.a);
    return Object.values(chunks.done())[0];
  };
}
