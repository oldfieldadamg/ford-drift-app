// The asphalt in front of the shops of a town (T.cruise), which the map does not have: from the wall to a strip of grass beside the road. Written into app/data/tracks/survey-<id>.json as paved land with a third entry "front"; those of an earlier run are replaced.
// node tools/circuits/forecourts.mjs woodward, 3 s; after circuits.py, before solid.mjs. On street photos nearly every shop has one; which few have a lawn is our own choice.
import fs from 'node:fs';
import { pairs } from '../../app/src/physics/circuit.js';
import { createSim } from '../../app/src/physics/sim.js';
import { roadQuery } from '../../app/src/physics/track.js';
import { shopOf } from '../../app/src/world/build/town-shops.js';
import { hash } from '../../app/src/world/build/woods.js';
import { data } from '../../app/test/load.js';

const M = 10.17, VERGE = 2.6 * M, DEEP = 21 * M, id = process.argv[2] || 'woodward', file = new URL(`../../app/data/tracks/survey-${id}.json`, import.meta.url), track = JSON.parse(fs.readFileSync(file));
const sim = createSim(data); sim.start({ car: 'mustang', track: id, mode: 'ta', practice: true });
const T = sim.track, X = { T, hw: T.width / 2 }, land = track.circuit.land.filter(l => l[2] !== 'front'), had = land.length;
for (const [, kind, flat] of T.circuit.buildings) {
  const p = pairs(flat), n = p.length, area = p.reduce((v, a, i) => v + a[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * a[1], 0), turn = area > 0 ? 1 : -1, shop = Math.abs(area) / 2 / M ** 2 > 90 && shopOf(X, p, kind, turn);
  if (!shop || hash(...p[0], 231) < 0.1) continue;
  for (const i of shop.edges) {
    const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = [(b[1] - a[1]) / l * turn, -(b[0] - a[0]) / l * turn], P = (u, o) => [a[0] + t[0] * u + q[0] * o, a[1] + t[1] * u + q[1] * o], from = -3 * M, to = l + 3 * M;
    // as deep as the road lets it, at either end of the wall
    const deep = u => { let o = 0; while (o < DEEP && roadQuery(null, T, ...P(u, o + 4), 600).d - X.hw > VERGE) o += 4; return o; }, m = Math.max(1, Math.round((to - from) / (15 * M))), out = Array.from({ length: m + 1 }, (_, k) => { const u = from + (to - from) * k / m; return P(u, deep(u)); });
    if (Math.max(deep(from), deep(to)) < 5 * M) continue;
    land.push(['paved', [[P(from, -8), P(to, -8), ...out.reverse()].flat().map(Math.round)], 'front']);
  }
}
track.circuit.land = land;
fs.writeFileSync(file, JSON.stringify(track));
console.log(`${id}: ${land.length - had} forecourts beside ${had} lots`);
