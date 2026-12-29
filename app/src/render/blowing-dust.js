// Dust that gusts of wind lift off dry, open ground on dirt tracks, around the car. Only for the eye. Puffs in the form that createSmoke() in effects.js takes, so they go into its draw.
import { groundAt } from '../physics/soil.js';
import { terrainAt } from '../physics/terrain.js';
import { trackQuery } from '../physics/track.js';
import { mulberry } from '../physics/util.js';
import { THEMES } from '../world/themes.js';

const PALE = [0.95, 0.83, 0.66]; // the finest dust is paler than the soil it comes from
const MOST = 36, METRE = 10.17; // puffs in the air, and game units in a metre
const WIND = 6.5; // m/s, a little above the ground: about what it takes to lift dust from dry, disturbed soil. The direction stays the same for a run
const NEAR = 45, FAR = 240; // units from the car: nearer than this a puff would fill the picture, farther away nobody sees it

export function createBlowingDust(random = mulberry(23)) {
  let puffs = [], track, way = 0, calm = 1.5;
  /** The dusty soil at a point, if the wind reaches it: not on rock, mud or water, in a wood, or where grass holds it. */
  function open(sim, T, x, y, on) {
    if (x < 0 || y < 0 || x > T.ww || y > T.wh) return;
    const { soil, deep } = groundAt(sim, T, x, y, on), [red, green] = THEMES[T.theme].ground;
    if (!(deep > 0.01) || !soil.dusty) return;
    if (T.endless) { const { forest = 0, snow = 0 } = T.endless.country?.(x / METRE, y / METRE) || {}; return forest + snow < 0.4 ? soil : undefined; }
    if (T.park) return T.park.edge(x, y) < 0 || ['red', 'sand'].some(k => T.park.grows(k, x / METRE, y / METRE) > 0.5) ? soil : undefined;
    return red > green || trackQuery(sim, T, x, y).d < T.width / 2 ? soil : undefined;
  }
  /** A gust: some puffs in a row across the wind, one after the other. */
  function gust(sim, T, state) {
    const wind = WIND * METRE * (0.75 + 0.5 * random()), n = 8 + Math.floor(random() * 6), vx = Math.cos(way) * wind, vy = Math.sin(way) * wind;
    let cx, cy, tries = 12;
    do {
      const out = NEAR + random() * (FAR - NEAR), a = (sim.cam.yaw ?? state.a) + (random() - 0.5) * 2.4; // where the camera looks
      cx = state.x + Math.cos(a) * out; cy = state.y + Math.sin(a) * out;
    } while (!open(sim, T, cx, cy, terrainAt(T, cx, cy, state.gi)) && --tries);
    for (let i = 0; tries && i < n && puffs.length < MOST; i++) {
      const along = (random() - 0.5) * 90, across = i && (random() - 0.5) * 55, x = cx + Math.cos(way) * along - Math.sin(way) * across, y = cy + Math.sin(way) * along + Math.cos(way) * across;
      const on = terrainAt(T, x, y, state.gi), soil = open(sim, T, x, y, on);
      if (!soil) continue;
      const m = 2.6 + random() * 2, end = terrainAt(T, x + vx * m, y + vy * m, state.gi).h;
      puffs.push({ x, y, h: on.h, x0: x, y0: y, h0: on.h, h1: Math.max(end, on.h - 20), vx, vy, r: 7 + random() * 7, long: [Math.cos(way) * 2.2, Math.sin(way) * 2.2], m, l: -random() * 1.2, c: soil.tint.map((v, i) => v + (PALE[i] - v) * 0.6), thick: (1.2 + 0.6 * random()) * soil.dusty, a: 0 });
    }
  }
  return {
    /** blows: whether there is any now. Returns the puffs to draw. */
    update(sim, dt, blows) {
      const { track: T, state } = sim;
      if (T !== track) { track = T; puffs = []; way = random() * 6.283; }
      if (!blows) { puffs = []; return puffs; }
      if ((calm -= dt) < 0) { calm = 0.8 + random() * 2.2; gust(sim, T, state); }
      for (const p of puffs) {
        p.l += dt;
        const k = Math.max(0, p.l / p.m), t = Math.max(0, p.l);
        p.x = p.x0 + p.vx * t; p.y = p.y0 + p.vy * t;
        p.h = p.h0 + (p.h1 - p.h0) * k + p.r * (0.2 + 0.5 * k); // it grows and rises
        const near = Math.min(1, Math.max(0, (Math.hypot(p.x - state.x, p.y - state.y) - NEAR * 0.5) / (NEAR * 0.5)));
        p.a = p.l <= 0 ? 0 : p.thick * Math.min(1, k * 5) * near;
      }
      puffs = puffs.filter(p => p.l < p.m);
      return puffs.filter(p => p.a > 0);
    },
  };
}
