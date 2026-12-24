// Steel on bare rock: skid plates, bumpers and sills of a truck in the crawling model knock chips off the rock, and strike sparks when they slide fast enough. Only for the eye: nothing here touches the driving.
// What is measured and what is our own choice: docs/soft-ground.md.
import { emitClod } from './events.js';
import { groundAt } from './soil.js';
import { ONE_G, terrainAt } from './terrain.js';
import { clamp, mulberry } from './util.js';

const METRE = 1 / (0.22 * 0.44704), SPARKS = 1; // game units in a metre, as in low-range.js. m/s: below this rubbing steel hardly strikes any
export const ROCKY = 0.35; // how much of its speed into bare rock a stone comes back with
const GREY = [0.5, 0.47, 0.43], RED = [0.66, 0.46, 0.35];

/** s: from createCrawler(). Reads and clears what its steel did since the last call (s.rub), and how hard it hit (s.knock, which low-range.js clears). Emits "clod" for each chip and spark. */
export function scrape(sim, c, T, s, dt) {
  const { rub, knock } = s, { power } = rub;
  if (!(power > 0)) return;
  rub.power = 0;
  const own = c.chips ||= { random: mulberry(11), chips: 0, sparks: 0 }, rnd = own.random, x = rub.x * METRE, y = -rub.y * METRE, on = terrainAt(T, x, y, c.gi);
  if (groundAt(sim, T, x, y, on).deep > 0 || on.ty === 'water' || T.water?.depth(rub.x, -rub.y) > 0) return;
  const fast = Math.hypot(rub.vx, rub.vy, rub.vz), h = rub.z * METRE + 0.4;
  own.chips = Math.min(12, own.chips + power / 500 * dt + (knock > 0.5 ? knock * 4 : 0));
  own.sparks = Math.min(24, own.sparks + (fast > SPARKS ? power / 60 * dt : 0));
  if (own.chips < 1 && own.sparks < 1) return;
  const high = (dx, dy) => terrainAt(T, x + dx, y + dy, c.gi).h, slope = [high(4, 0) - high(-4, 0), high(0, 4) - high(0, -4)].map(v => clamp(v / 8, -1, 1));
  /** speeds in m/s along the map and up. */
  const fly = (vx, vy, vh, more) => {
    const rise = Math.max(0.3, vh) * METRE - slope[0] * vx * METRE - slope[1] * vy * METRE;
    emitClod(sim, { t: c.soil?.t || 0, x: x + (rnd() - 0.5) * 2, y: y + (rnd() - 0.5) * 2, h, vx: vx * METRE, vy: vy * METRE, vh: Math.max(0.3, vh) * METRE, land: clamp((rise + Math.sqrt(Math.max(0, rise * rise + 2 * ONE_G * 0.4))) / ONE_G, 0.05, 2), turn: rnd(), slope, ...more });
  };
  for (; own.chips >= 1; own.chips--) {
    const k = 0.2 + 0.6 * rnd(), way = rnd() * 6.283, wide = 0.3 + 0.9 * rnd();
    fly(rub.vx * k + Math.cos(way) * wide, -rub.vy * k + Math.sin(way) * wide, 0.5 + 1.8 * rnd(), { size: 0.06 + 0.2 * rnd() ** 3, bounce: ROCKY, tint: T.rocks || T.park ? RED : GREY });
  }
  for (; own.sparks >= 1; own.sparks--) {
    const k = 0.7 * rnd(), way = rnd() * 6.283, wide = rnd() * 0.7 * fast; // torn off the moving plate, and soon behind it
    fly(rub.vx * k + Math.cos(way) * wide, -rub.vy * k + Math.sin(way) * wide, 0.2 + rnd() * (0.8 + 0.4 * fast), { size: 0.13, bounce: ROCKY, hot: 0.25 + 0.55 * rnd(), tint: GREY });
  }
}
