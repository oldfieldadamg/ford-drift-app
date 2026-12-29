// What lies across the Endless Trail: chosen by the kind of country, closer together and bigger the further the truck has come. The sizes are those of the park's trails, which come from real ones (docs/offroad-park.md); how they are mixed is our own (docs/endless.md).
// Metres; s along the trail, y to the right of its middle.
import { between, ease, mix } from './endless-kit.js';
import { clamp } from './util.js';

const FIRST = 45, FULL = 6500, WHEEL = 0.84; // where the first one lies, after which way they are as hard as they get, and from the middle of a truck to its wheels
const bend = t => (t <= -2.5 ? 0 : t < 2.5 ? (t + 2.5) ** 2 / 10 : t); // a change of grade over 5 m, so that no truck touches with its middle

/** One log or root: s, r: radius, sunk: how much of it is in the ground, long, mid: its middle beside the trail's, turn: rise of s for each metre to the right. */
const log = (q, k, s, r, more = {}) => ({ s, r, sunk: r * (0.35 + 0.4 * q(k + 1)), long: 5.5 + 3 * q(k + 2), mid: (q(k + 3) - 0.5) * 1.4, turn: (q(k + 4) - 0.5) * 0.7, wavy: 0, ...more });
const many = (n, f) => Array.from({ length: Math.round(n) }, (_, k) => f(k));

/** How each is made. q(k): luck, 0 to 1. g: how hard, 0 to 1. land: the country, packed snow has little grip to climb a log. long: its length on the trail. */
const MAKE = {
  roots: (q, g) => { const long = 14 + 18 * q(1), n = long * 0.6; return { long, bars: many(n, k => { const r = mix(0.05, 0.08, g) * (0.45 + 0.55 * q(k * 7 + 10)); return { s: long * (k + q(k * 7 + 11)) / n, r, sunk: r * (0.7 + 0.6 * q(k * 7 + 12)), long: 2 + 3.4 * q(k * 7 + 13), mid: (q(k * 7 + 14) - 0.5) * 3, turn: (q(k * 7 + 15) - 0.5) * 1.9, wavy: 0.1 + 0.12 * q(k * 7 + 16), root: true }; }) }; },
  logs: (q, g, land) => { if (land === 'snow') g *= 0.2; const n = 1 + (q(1) < g) + (q(2) < g * 0.6); return { long: 2 + n * 3.4, bars: many(n, k => log(q, k * 9 + 10, 1.5 + k * 3.4, mix(0.11, 0.2, g) * (0.75 + 0.45 * q(k * 9 + 17)))) }; },
  corduroy: q => { const long = 9 + 7 * q(1); return { long, bars: many(long / 0.42, k => ({ s: k * 0.42, r: 0.115 + 0.02 * q(k * 5 + 10), sunk: 0.13, long: 4.6 + 0.5 * q(k * 5 + 11), mid: (q(k * 5 + 12) - 0.5) * 0.3, turn: (q(k * 5 + 13) - 0.5) * 0.05, wavy: 0 })) }; },
  mud: (q, g) => ({ long: 10 + 10 * q(1), deep: mix(0.18, 0.3, g) }),
  steps: (q, g) => { const n = 1 + Math.round(1.8 * q(1) + g), down = q(2) < 0.3; return { long: 3 + n * 7, down, steps: many(n, k => ({ s: 1.5 + k * 7 + (down ? 5 : 0), high: mix(0.16, 0.3, g) * (0.8 + 0.3 * q(k + 10)) })) }; },
  ledges: (q, g) => { const n = 1 + Math.round(2.2 * q(1) + g), down = q(2) < 0.25; return { long: 3 + n * 8, rock: true, down, steps: many(n, k => ({ s: 1.5 + k * 8 + (down ? 6 : 0), high: mix(0.24, 0.5, g) * (0.75 + 0.4 * q(k + 10)) })), low: q(3) < 0.5 ? -1 : 1 }; },
  stones: (q, g) => { const long = 18 + 16 * q(1); return { long, stones: many(long * 1.1, k => ({ s: long * q(k * 5 + 10), y: (q(k * 5 + 11) - 0.5) * 6.4, r: 0.28 + 0.34 * q(k * 5 + 12), high: mix(0.12, 0.26, g) * (0.5 + 0.6 * q(k * 5 + 13)), id: q(k * 5 + 14) })) }; },
  garden: (q, g) => { const n = 8 + 8 * q(1); return { long: n * 1.95 + 2, stones: many(n, k => ({ s: 1.4 + k * 1.95, y: (k % 2 ? 1 : -1) * (0.35 + 1.3 * q(k * 5 + 11)), r: 0.7 + 0.55 * q(k * 5 + 12), high: mix(0.2, 0.4, g) * (0.7 + 0.45 * q(k * 5 + 13)), id: q(k * 5 + 14) })) }; },
  moguls: (q, g) => ({ long: 18 + 12 * Math.round(q(1) * 1.4), high: mix(0.36, 0.62, g) }),
  slab: (q, g) => { const grade = mix(0.26, 0.42, g * (0.6 + 0.4 * q(1))), up = (2 + q(2)) / grade; return { long: up * 2 + 9, grade, up }; },
  ruts: (q, g) => ({ long: 28 + 34 * q(1), deep: mix(0.09, 0.19, g) }),
  lean: (q, g) => ({ long: 24 + 20 * q(1), rise: mix(0.09, 0.2, g) * (q(2) < 0.5 ? -1 : 1) }),
  ditch: (q, g) => ({ long: 6, turn: (q(1) - 0.5) * 1.2, deep: mix(0.26, 0.45, g), half: 1.2 + 0.4 * q(2) }),
  whoops: (q, g) => { const apart = 4.6 + q(1), n = 4 + Math.round(6 * q(2)); return { long: apart * n, apart, high: mix(0.2, 0.37, g) * (0.85 + 0.2 * q(3)) }; }, // desert race whoops: 4.4 m apart and 0.22 m high up to 5.6 m and 0.37 m (USGS OFR 90-23)
  tabletop: (q, g) => ({ long: 30, high: mix(0.7, 1.3, g) * (0.85 + 0.2 * q(1)), flat: 7 + 4 * q(2) }),
  wash: (q, g) => ({ long: 20 + 12 * q(1), deep: mix(0.5, 1.3, g) }),
  drifts: (q, g) => { const n = 1 + Math.round(1.6 * q(1)); return { long: n * 12 + 2, drifts: many(n, k => ({ s: 7 + k * 12, high: mix(0.28, 0.5, g) * (0.8 + 0.25 * q(k * 3 + 10)), half: 4.5 + 1.5 * q(k * 3 + 11) })) }; },
  deep: (q, g) => ({ long: 30 + 35 * q(1), snow: mix(0.18, 0.34, g) }),
  ice: q => ({ long: 14 + 16 * q(1) }),
};
export const COUNTRY = {
  forest: ['roots', 'logs', 'corduroy', 'mud', 'steps', 'stones', 'ruts', 'lean', 'ditch', 'roots', 'logs', 'mud'],
  rock: ['ledges', 'garden', 'moguls', 'slab', 'ledges', 'stones', 'lean', 'garden'],
  desert: ['whoops', 'tabletop', 'wash', 'ruts', 'ditch', 'stones', 'whoops', 'wash'],
  snow: ['drifts', 'deep', 'ice', 'logs', 'drifts', 'deep'],
};

/** What each does to the ground at u, metres from its start, and y. on: see lies() below. */
function shape(o, u, y, on, bumps) {
  const L = o.long, id = o.n;
  if (o.steps) for (const { s, high } of o.steps) {
    const over = (o.down ? s - u : u - s) - 0.35 * bumps(y * 0.8, s, 91 + id), back = o.rock ? 6.5 : 5.5;
    if (over < -2 || over > back + 2) continue;
    const step = ease(over / 0.24 + 0.5), low = o.rock && high > 0.33 ? 0.6 * ease((y * o.low - 0.7) / 0.9) : 0; // beside a high ledge there is an easier way
    on.h += high * (step * (1 - low) + low * ease(over / 2.6 + 0.5)) * (1 - ease((over - 1) / back));
    on.face = Math.max(on.face, 4 * step * (1 - step)); if (o.rock) on.rock = Math.max(on.rock, ease((over + 0.9) * 2) * (1 - ease((over - 3) / 1.5)));
  }
  if (o.stones) {
    let top = 0;
    for (const b of o.stones) {
      const a = u - b.s, c = y - b.y; if (a * a + c * c > b.r * b.r * 1.4) continue;
      const d = Math.sqrt(a * a + c * c) / b.r * (1 + 0.14 * bumps(u * 1.4 + b.s, y * 1.4, 4)); if (d >= 1) continue;
      const up = b.high * Math.min(1, (1 - d * d) * 1.5) * (1 + 0.08 * bumps(u * 2.2, y * 2.2, 5));
      if (up > top) { top = up; on.rock = Math.max(on.rock, ease((1 - d) * 5)); on.id = b.id; }
    }
    on.h += top;
  }
  if (o.bars) {
    let top = 0;
    for (const l of o.bars) {
      const out = Math.abs(y - l.mid) - l.long / 2; if (out > 0) continue;
      const v = (u - alongOf(l, y, bumps)) / Math.hypot(1, l.turn); if (Math.abs(v) < l.r) top = Math.max(top, (Math.sqrt(l.r * l.r - v * v) + l.r - l.sunk) * (l.root ? ease(-out / 0.8) : 1));
    }
    if (top > 0) { on.h += top; on.log = top; on.wood = top > 0.015 ? 1 : 0; }
  }
  switch (o.kind) {
    case 'mud': { const k = between(u, 0, L, 3.5); on.mud = k; on.h -= o.deep * k * (1 + 0.2 * bumps(u * 0.6, y * 0.7, 95)); break; }
    case 'moguls': on.h += between(u, 0, L, 4) * o.high / 2 * (1 + clamp(y / 0.7, -1, 1) * Math.sin(2 * Math.PI * u / 6)); on.bare = between(u, -2, L + 2, 2); break; // twice a Bronco's wheelbase from one to the next on the same side
    case 'slab': on.h += o.grade * (bend(u - 2.5) - bend(u - 2.5 - o.up) - bend(u - 6.5 - o.up) + bend(u - 6.5 - 2 * o.up)); on.bare = between(u, 0, L, 1.5); break;
    case 'ruts': { const k = between(u, 0, L, 6), w = Math.exp(-(((Math.abs(y + 0.12 * bumps(u * 0.3, 3, 92)) - WHEEL) / 0.26) ** 2)); on.h -= o.deep * w * k * (0.8 + 0.35 * bumps(u * 0.35, y > 0 ? 1 : 5, 93)); on.worn = w * k; break; }
    case 'lean': on.h += o.rise * clamp(y, -3.4, 3.4) * between(u, 0, L, 9); if (o.land === 'rock') on.bare = between(u, 2, L - 2, 2); break;
    case 'ditch': { const v = Math.abs((u - 3 - y * o.turn) / Math.hypot(1, o.turn)) / o.half; if (v < 1.6) { on.h += v < 1 ? -o.deep * (1 - v) ** 0.8 * (0.9 + 0.2 * bumps(y, 3, 94)) : 0.12 * o.deep * Math.sin((v - 1) / 0.6 * Math.PI); on.face = Math.max(on.face, 0.5 * ease(1.2 - v)); } break; }
    case 'whoops': on.h += o.high * between(u, 0, L, 3) * (0.5 - 0.5 * Math.cos(2 * Math.PI * u / o.apart)); break;
    case 'tabletop': { const up = 9; on.h += o.high * (u < up ? (u / up) ** 2 * (1.5 - 0.5 * u / up) : u < up + o.flat ? 1 : 1 - ease((u - up - o.flat) / (L - up - o.flat))) * (u > 0 && u < L ? 1 : 0); break; } // steepest at the lip
    case 'wash': { const k = Math.sin(clamp(u / L, 0, 1) * Math.PI) ** 2; on.h -= o.deep * k; on.sand = ease((k - 0.3) * 4); break; }
    case 'drifts': for (const d of o.drifts) { const v = (u - d.s - 0.5 * y) / d.half; if (Math.abs(v) < 1) on.drift = Math.max(on.drift, d.high * (1 - v * v) ** 2 * (0.9 + 0.15 * bumps(y * 0.7, d.s, 98))); } on.h += on.drift; break;
    case 'deep': on.snow = o.snow * between(u, 0, L, 7); break;
    case 'ice': on.ice = between(u, 0, L, 3); break;
    default:
  }
}
/** Where the middle of a log or root is at y, metres from the start of its obstacle. */
export const alongOf = (l, y, bumps) => l.s + (y - l.mid) * l.turn + (l.wavy ? l.wavy * bumps(y * 1.3, l.s, 88) : 0);

/** countryAt(s): the kind of country there. from: where the run begins. For the trails of the Endless Rockies, which end: kinds in place of COUNTRY, hard: 0 to 1, until: where nothing lies any more, gap: metres from one to the next. */
export function createObstacles({ luck, bumps }, countryAt, from, { kinds: byLand = COUNTRY, hard, until = Infinity, gap } = {}) {
  const all = [], near = new Map(), SQUARE = 16; // near: for every 16 m of the trail what reaches there
  let next = from + (gap ? gap * 0.4 * luck(0, 9, 60) : FIRST), before = '', last = '';
  function grow(to) {
    while (next < to) {
      const n = all.length, q = k => luck(n, k, 60), g = hard ? hard() : clamp((next - from) / FULL, 0, 1), land = countryAt(next), kinds = byLand[land];
      if (!kinds.length) { next += 6; continue; } // nothing lies there
      let k = 0, kind = kinds[0];
      do kind = kinds[Math.floor(luck(n, k++, 61) * kinds.length)]; while ((kind === last || kind === before) && k < 12);
      const o = { kind, land, n, s: next, ...MAKE[kind](q, g * (0.7 + 0.3 * q(0)), land) };
      if (next + o.long > until) { next = Infinity; return; }
      if (countryAt(next + o.long) !== land) { next += 12; continue; } // not across a border
      before = last; last = kind; all.push(o);
      for (let i = Math.floor((o.s - 3) / SQUARE); i <= Math.floor((o.s + o.long + 3) / SQUARE); i++) near.set(i, [...(near.get(i) || []), o]);
      next += o.long + (gap || mix(46, 16, g)) * (0.7 + 0.6 * q(5));
    }
  }
  const NONE = [], around = s => { if (s < from) return NONE; if (s + 200 > next) grow(s + 600); return near.get(Math.floor(s / SQUARE)) || NONE; };
  return {
    around, all, bumps,
    /** What lies at s, y: { h: above the bare trail, log: the part of h that is wood and drawn by itself, wood, rock: 0 to 1, how much of a stone, id: which, bare: rock without earth on it, face: on the front of a step, mud, sand, ice: 0 to 1, snow: m of loose snow, drift: m of it on top, worn: in a rut }. */
    lies(s, y) {
      const on = { h: 0, log: 0, wood: 0, rock: 0, id: 0.4, bare: 0, face: 0, mud: 0, sand: 0, ice: 0, snow: 0, drift: 0, worn: 0 };
      for (const o of around(s)) shape(o, s - o.s, y, on, bumps);
      return on;
    },
    /** The obstacle at s, or undefined. */
    at: s => around(s).find(o => s > o.s - 1 && s < o.s + o.long + 1),
  };
}
