// Sparks and chips where the car scrapes. Sparks come from three things only (Adam, Dec 24): a car on its side or roof that slides on asphalt, the bottom of a truck on rock, and a concrete barrier. Chips fly off rock too.
// Only for the eye: nothing here touches the driving. What is measured and what is our own choice: docs/soft-ground.md.
import { emitClod } from './events.js';
import { obstacleAt } from './proving.js';
import { groundAt } from './soil.js';
import { ONE_G, terrainAt } from './terrain.js';
import { clamp, mulberry } from './util.js';

const METRE = 1 / (0.22 * 0.44704), SPARKS = 1, JOULE = 60, MOST = 500, MASS = 1700; // game units in a metre, as in low-range.js. m/s: below this rubbing steel hardly strikes any. Work of the rubbing for one spark. Sparks a second. kg, a middling car
export const ROCKY = 0.35; // how much of its speed into bare rock a stone comes back with
const GREY = [0.5, 0.47, 0.43], RED = [0.66, 0.46, 0.35];

const own = c => c.chips ||= { random: mulberry(11), chips: 0, sparks: 0, t: 0 };
/** The clock that lumps, chips and sparks fly by. Where there is soft ground it is the soil's. */
export const clockOf = c => c.soil?.t ?? c.chips?.t ?? 0;

/** Makes what is owed: chips and sparks from one place. at: { x, y, h: the ground there, up: how far above it }, units. v: how the car slides there along the map, m/s. away: more speed for sparks, off a wall. */
function throwOff(sim, c, T, { x, y, h, up }, [vx, vy], away = [0, 0]) {
  const S = own(c), rnd = S.random, fast = Math.hypot(vx, vy);
  if (S.chips < 1 && S.sparks < 1) return;
  const high = (dx, dy) => terrainAt(T, x + dx, y + dy, c.gi).h, slope = [high(4, 0) - high(-4, 0), high(0, 4) - high(0, -4)].map(v => clamp(v / 8, -1, 1));
  const from = up * (0.6 + 0.8 * rnd()), fly = (px, py, ph, more) => { // speeds in m/s along the map and up
    const vh = Math.max(0.3, ph) * METRE, rise = vh - slope[0] * px * METRE - slope[1] * py * METRE;
    emitClod(sim, { t: clockOf(c), x: x + (rnd() - 0.5) * 2, y: y + (rnd() - 0.5) * 2, h: h + from, vx: px * METRE, vy: py * METRE, vh, land: clamp((rise + Math.sqrt(Math.max(0, rise * rise + 2 * ONE_G * from))) / ONE_G, 0.05, 2), turn: rnd(), slope, bounce: ROCKY, ...more });
  };
  for (; S.chips >= 1; S.chips--) {
    const k = 0.2 + 0.6 * rnd(), way = rnd() * 6.283, wide = 0.3 + 0.9 * rnd();
    fly(vx * k + Math.cos(way) * wide, vy * k + Math.sin(way) * wide, 0.5 + 1.8 * rnd(), { size: 0.06 + 0.2 * rnd() ** 3, tint: T.rocks || T.park || T.endless ? RED : GREY });
  }
  for (; S.sparks >= 1; S.sparks--) {
    const k = 0.7 * rnd(), way = rnd() * 6.283, wide = rnd() * Math.min(0.7 * fast, 3), off = rnd(); // torn off the moving steel, and soon behind it
    fly(vx * k + Math.cos(way) * wide + away[0] * off, vy * k + Math.sin(way) * wide + away[1] * off, 0.2 + rnd() * (0.8 + Math.min(0.4 * fast, 3)), { size: 0.13, hot: 0.25 + 0.55 * rnd(), tint: GREY });
  }
}

/** A truck in the crawling model on bare rock. s: from createCrawler(). Reads and clears what its steel did since the last call (s.rub), and how hard it hit (s.knock, which low-range.js clears). */
export function scrape(sim, c, T, s, dt) {
  const { rub, knock } = s, { power } = rub, S = own(c);
  S.t += dt;
  if (!(power > 0)) return;
  rub.power = 0;
  const x = rub.x * METRE, y = -rub.y * METRE, on = terrainAt(T, x, y, c.gi);
  const under = groundAt(sim, T, x, y, on);
  if (under.deep > 0 || under.wood || on.ty === 'water' || T.water?.depth(rub.x, -rub.y) > 0 || !T.rocks && !T.park && !T.endless && T.course && obstacleAt(x, y)?.on.kind !== 'rocks') return; // nor on the logs of the proving ground
  S.chips = Math.min(12, S.chips + power / 500 * dt + (knock > 0.5 ? knock * 4 : 0));
  if (rub.under && Math.hypot(rub.vx, rub.vy, rub.vz) > SPARKS) S.sparks = Math.min(12, S.sparks + Math.min(power / JOULE, MOST) * dt);
  throwOff(sim, c, T, { x, y, h: rub.z * METRE, up: 0.4 }, [rub.vx, -rub.vy]);
}

/** Notes that the player's car scrapes asphalt or a concrete barrier in this step; the hardest place counts. lost: what friction takes there, force x way for each unit of mass; all in game units. nx, ny: off the wall. */
export function grinds(c, lost, x, y, up, vx, vy, nx = 0, ny = 0) {
  const work = MASS * lost / METRE ** 2; // J
  if (work > (c.grind?.work || 0)) c.grind = { work, x, y, up, vx, vy, nx, ny };
}
/** From -0.5 to 0.5: now here, now there along the car. */
export const somewhere = c => own(c).random() - 0.5;
/** Once per step, for every car: sparks from what grinds() noted. */
export function strike(sim, c, T, dt) {
  const S = own(c), g = c.grind;
  S.t += dt;
  if (!g) return;
  c.grind = undefined;
  if (Math.hypot(g.vx, g.vy) < SPARKS * METRE) return;
  S.sparks = Math.min(12, S.sparks + Math.min(g.work / JOULE, Math.max(1, MOST * dt)));
  throwOff(sim, c, T, { x: g.x, y: g.y, h: terrainAt(T, g.x, g.y, c.gi).h, up: g.up }, [g.vx / METRE, g.vy / METRE], [g.nx * 2.5, g.ny * 2.5]);
}
