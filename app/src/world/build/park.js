// The look of the off-road park: grass, forest, a grey mountain and red sandstone, the trails with their posts and boards, and the base camp. Its ground and trails: physics/park.js.
import { loose } from './capture.js';
import { SIGNS } from '../../physics/park.js';
import { noise } from '../../physics/rock-trail.js';
import { AREA, DEEP, GRIP, HIGH, inLab, LONG, ROAD, ROWS, stripAt, WIDE } from '../../physics/surface-lab.js';
import { clamp } from '../../physics/util.js';
import { board } from './proving-ground.js';
import { FIELD } from '../../physics/east.js';
import { ROCKIES_FROM } from '../../physics/rockies.js';
import { buildRockies, rockyGrass, rockyLook } from './rockies.js';
export { createStreams } from '../../render/streams.js';
export { SQUARES } from '../../../data/park-squares.js';
import { waymarks } from './waymarks.js';
import { trailMark } from '../trail-marks.js';
import { buildRidge, floorOf, FROM, trailOf, whiten } from './ridge.js';
import { inRiver } from '../../physics/river.js';
import { buildRiver, shoreLook } from './river.js';
import { sandstone } from './rock-trail.js';

const METRE = 10.17, CAMP = [560, 706, 74, 40]; // CAMP: middle and half its size, metres
const GRASS = [0.33, 0.42, 0.18], DRY = [0.55, 0.52, 0.28], FLOOR = [0.27, 0.26, 0.15], EARTH = [0.5, 0.39, 0.26], SAND = [0.74, 0.55, 0.4], GRANITE = [0.6, 0.585, 0.56], DARK = [0.42, 0.41, 0.39], BASALT = [0.41, 0.4, 0.385], ANDESITE = [0.435, 0.42, 0.4]; // the Cascades are dark volcanic rock; anything lighter counts as snow there, see photo-shader.js
const MUD = [0.2, 0.14, 0.09], SLOP = [0.15, 0.1, 0.063], SOUP = [0.12, 0.08, 0.05], SHORE = [0.36, 0.3, 0.2], BED = [0.4, 0.37, 0.28], GRAVEL = [0.6, 0.55, 0.46], WOOD = [0.4, 0.28, 0.17], WHITE = [0.93, 0.92, 0.88], WASHED = [0.56, 0.36, 0.25], DUNE = [0.86, 0.76, 0.59], SAGE = [0.42, 0.47, 0.34], JUNIPER = [0.27, 0.32, 0.18];
const LAB = { dirt: [0.45, 0.33, 0.21], gravel: [0.58, 0.56, 0.53], firm: [0.76, 0.63, 0.45], sugar: [0.9, 0.83, 0.7], mud: MUD, bog: SLOP, shallow: MUD }, PAD = [0.52, 0.45, 0.35]; // the strips of the Surface Lab, and the ground between them
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const screen = text => [1, 3, 5].map(i => parseInt(text.slice(i, i + 2), 16) / 255);
const inCamp = (x, z, over = 0) => Math.hypot((x - CAMP[0]) / (CAMP[2] + over), (z - CAMP[1]) / (CAMP[3] + over));

/** For measured.js: { colour, m, trail } of the ground. high: its height in game units. flat: 1 on the level, 0 on a wall. */
export function parkLook(park, px, pz, high, flat) {
  const x = px / METRE, z = pz / METRE, red = ease((park.grows('red', x, z) - 0.5 + 0.12 * noise(x / 3, z / 3, 12)) * 5 + 0.5), bare = park.bare(x, z), p = park.near(x, z), on = park.lies(p), dune = ease((park.grows('sand', x, z) - 0.5 + 0.1 * noise(x / 4, z / 4, 23)) * 4 + 0.5);
  let colour = mix(mix(GRASS, DRY, clamp(0.45 + 0.4 * noise(x / 24, z / 24, 13) + 0.25 * noise(x / 5, z / 5, 14), 0, 1)), FLOOR, 0.75 * ease(park.grows('trees', x, z) * 1.5 - 0.2));
  const east = ease((x - FROM - 20) / 90); // Timber Ridge
  if (east) colour = mix(colour, floorOf(x, z, park.grows('trees', x, z)), east);
  colour = mix(colour, times(SAND, 1 + 0.07 * noise(x / 4, z / 4, 15)), red);
  if (bare) colour = mix(colour, mix(mix(x > FROM ? BASALT : GRANITE, x > FROM ? times(DARK, 0.72) : DARK, clamp(0.35 + 0.45 * noise(x / 6, z / 6, 16) + 0.3 * noise(x / 1.6, z / 1.6, 17) + (0.8 - flat), 0, 1)), sandstone(px, pz, high, flat), red), bare);
  if (dune) colour = mix(colour, times(DUNE, 1 + 0.05 * noise(x / 30, z / 30, 24) + 0.03 * noise(x / 3, z / 3, 25)), dune);
  const rocky = park.high(x, z), camp = inCamp(x, z);
  if (rocky) colour = mix(colour, rockyLook(park, x, z, high / METRE, flat, p, on), rocky); // the Rocky Mountains
  if (camp < 1.15) colour = mix(colour, GRAVEL, ease((1.05 - camp) * 6 + 0.3 * noise(x / 3, z / 3, 18)) * 0.85);
  if (p.trail && p.d < p.trail.half + 3 && rocky < 0.5) {
    const { half } = p.trail, wheel = Math.exp(-(((Math.abs(p.y) - 0.88) / 0.34) ** 2)), way = ease((half + 0.4 * noise(p.s / 3, p.y / 2, 19) - p.d) / 1.8) * (1 - dune); // wind covers every track on the dunes
    const earth = mix(mix(EARTH, SAND, red), GRASS, p.trail.lap ? 0.3 * Math.exp(-((p.y / 0.35) ** 2)) + 0.45 * ease((p.d - 2.2) / 1.6) : 0);
    colour = east > 0.5 ? trailOf(colour, p, on, way) : mix(colour, times(earth, 1 - 0.17 * wheel), way * (1 - bare));
    if (bare) colour = times(colour, 1 - (0.22 + 0.36 * (on?.worn || 0) * (0.7 + 0.3 * noise(p.s / 1.5, p.y * 2, 26))) * wheel * bare * way); // rubber, where the wheels go; black on the walls of Hell's Gate
  }
  if (on?.rock && rocky < 0.5) colour = mix(colour, mix(red > 0.5 ? times(SAND, 0.75) : x > FROM ? ANDESITE : GRANITE, x > FROM ? times(DARK, 0.72) : DARK, 0.7 - 0.6 * on.id), on.rock * 0.9);
  if (on?.face && rocky < 0.5 && p.d < p.trail.half + 3) colour = mix(colour, east ? [0.25, 0.18, 0.12] : [0.36, 0.22, 0.16], on.face * (on.worn ? 0.95 : 0.75));
  if (on?.mud) colour = mix(colour, SLOP, on.mud);
  if (on?.earth) colour = mix(colour, WASHED, 0.85 * on.earth * (1 - on.rock)); // over the last climb of the Sandstone Trail
  if (inRiver(x, z)) colour = shoreLook(colour, x, z, p.trail && p.d < p.trail.half);
  if (east && !(on?.mud > 0.5)) colour = whiten(colour, park, x, z, p, on);
  const lab = inLab(x, z);
  if (lab > 0) {
    const at = stripAt(x, z);
    colour = mix(colour, times(PAD, 1 + 0.08 * noise(x / 3, z / 3, 20)), ease(lab * 1.6 - 0.3 + 0.2 * noise(x / 2, z / 2, 21)));
    if (at) colour = mix(colour, at.strip.id === 'rock' ? sandstone(px, pz, high, flat) : at.strip.id === 'wetRock' ? times(sandstone(px, pz, high, flat), 0.5) : times(at.strip.id === 'deepbog' ? mix([0.29, 0.21, 0.135], SOUP, ease((HIGH - 0.17 - high / METRE) / 0.2)) : LAB[at.strip.id] || BED, 1 + 0.06 * noise(x / 2.5, z / 2.5, 22)), ease(at.in / 0.8 + 0.2));
    return { colour, m: 11 };
  }
  const trail = p.trail && p.d < p.trail.half + 3.4 && bare < 0.5 && dune < 0.3 && camp > 1 && !(on?.bed > 0.5 || on?.rock > 0.5) ? { id: p.trail.id, s: p.s, mark: trailMark(p.y, p.trail.half) } : undefined;
  const under = park.level - high / METRE;
  if (under > -0.6 && z > 632 && x < 440 && x > 100) { colour = mix(colour, SHORE, ease((under + 0.5) / 0.4)); if (under > 0) colour = mix(colour, BED, ease(under / 0.1)); }
  return { colour, m: 11, trail };
}

/** What grows at a point (game units), for render/grass.js. chance: 0 to 1, always the same at the same point. */
export function parkGrass(park) {
  const STRAW = [0.86, 0.74, 0.47], BEACH = [0.75, 0.78, 0.48], ONE = [1, 1, 1];
  return (px, pz, chance) => {
    const x = px / METRE, z = pz / METRE, red = park.grows('red', x, z), p = park.near(x, z), off = p.trail ? p.d - p.trail.half : 9;
    if (off < -0.2 && !(p.trail.lap && Math.abs(p.y) < 0.4 && chance < 0.35) || inLab(x, z) > 0.1 || inCamp(x, z) < 1 || park.bare(x, z) > 0.25 || park.depth(x, z) > 0 || park.grows('snow', x, z) > 0.12 || p.trail?.id === 'creek' && p.d < 4.4) return;
    const low = clamp(0.35 + off * 0.35, 0.35, 1);
    const dune = park.grows('sand', x, z);
    if (dune > 0.35) return chance < 0.3 * (1.1 - dune) + 0.35 * noise(x / 14, z / 14, 53) - 0.1 && off > 4 ? { kind: 1, high: 7, tint: BEACH } : undefined; // tufts of dune grass, most of them near the edge of the sand
    if (red > 0.5) return chance < 0.13 ? { kind: 1, high: 5.5 * low, tint: STRAW } : undefined;
    if (park.high(x, z) > 0.5) return rockyGrass(park, x, z, chance, off);
    const wood = park.grows('trees', x, z), patch = noise(x / 7, z / 7, 51);
    if (chance > 0.95 - 0.6 * wood + 0.25 * patch) return;
    if (chance < 0.05 && wood < 0.4 && off > 0.4 && noise(x / 16, z / 16, 52) > 0) return { kind: 2, high: 5, tint: ONE };
    if (x > FROM && wood > 0.3) return chance < 0.7 ? { kind: 1, high: (4.5 + 3.5 * patch + 3 * chance) * low, tint: chance < 0.25 ? [0.34, 0.4, 0.2] : [0.24, 0.37, 0.17] } : undefined; // between the big trees
    const { colour } = parkLook(park, px, pz, park.height(px, pz), 1);
    return chance < 0.12 + 0.12 * patch ? { kind: 1, high: 6.5 * low, tint: mix(times(colour, 1.35), STRAW, 0.35) } : { kind: 0, high: (3.6 + 2.2 * patch) * low, tint: times(colour, 1.32) };
  };
}

export function buildPark(X) {
  const { T, main, flat, rec, rnd } = X, { park } = T, boards = [], up = 0.42, ground = (x, z) => park.height(x, z), far = (x, z) => { if (inLab(x, z) > 0.1) return 0; const { trail, d } = park.near(x, z); return trail ? d - trail.half : 99; };
  const dry = (x, z) => park.depth(x, z) === 0 && park.grows('sand', x, z) < 0.3; // nothing stands in water or on the dunes
  rec.off++;
  for (const t of park.trails) {
    const colour = screen(t.colour), wild = t.rocky, flat = wild ? X.small : X.flat; // fewer posts in the mountains, and only seen from close by
    for (let s = t.closed ? 20 : 4, k = 0; s < t.length - 4; s += t.closed ? 36 : wild ? 30 : 22, k++) for (const side of t.closed || wild ? [k % 2 ? 1 : -1] : [-1, 1]) { // posts in the colour of the trail
      const [x, z] = park.placeAt(t.id, s, side * (t.half + 0.9)), h = ground(x, z);
      if (park.near(x / METRE, z / METRE).d < 3.6) continue;
      flat.box(x, h + 6, z, 1.1, 14, 1.1, WOOD, 0);
      flat.box(x, h + 11, z, 1.4, 3, 1.4, colour, 0);
    }
    if (!t.lap && !wild) for (let s = 40; s < t.length - 40; s += 5) { // painted dashes on the rock, as on the slickrock trails of Moab
      const n = 4, long = 0.9, wide = 0.07, [mx, mz] = park.placeAt(t.id, s);
      if (park.bare(mx / METRE, mz / METRE) < 0.6 || park.lies(park.near(mx / METRE, mz / METRE))?.face > 0.2) continue;
      for (let k = 0; k < n; k++) flat.quad(...[[k, -1], [k + 1, -1], [k + 1, 1], [k, 1]].map(([i, e]) => { const [x, z] = park.placeAt(t.id, s + long * i / n, e * wide); return [x, ground(x, z) + up, z]; }), WHITE, 8, [0, 1, 0]);
    }
  }
  for (const { trail, s, text } of SIGNS) { const [x, z, way] = park.placeAt(trail, s, park.trails.find(t => t.id === trail).half + 1.6); boards.push(board(X, x, z, way, text, 0.6)); }
  const [meadow, fins] = park.trails;
  for (const [s, turn, side] of [[2, 0, 1], [fins.length - 2, Math.PI, -1]]) { const [x, z, way] = park.placeAt('fins', s, side * (fins.half + 2)); boards.push(board(X, x, z, way + turn, [`RED FINS  ${turn ? 'END, BOTH WAYS OK' : 'RATED 5'}`, 'LOW RANGE AND A LOCKER'], 0.8)); }
  for (const [s, turn, side] of [[62, 0, 1], [98, Math.PI, -1]]) { const [x, z, way] = park.placeAt('meadow', s, side * (meadow.half + 1.8)); boards.push(board(X, x, z, way + turn, ["SAND DUNES AND HELL'S GATE", turn ? 'NEXT LEFT, SOUTH ROAD' : 'NEXT RIGHT, SOUTH ROAD'], 0.8)); }

  lab(X, boards, ground);
  buildRiver(X, ground, far);
  plants(X, { ground, far, dry });
  buildRidge(X, { boards, far: (x, z) => { const { trail, d } = park.near(x, z); return trail ? d - trail.half : 99; }, trunk: (x, z, way, r) => { X.trees.push({ x: x * METRE, y: ground(x * METRE, z * METRE) - 1, z: z * METRE, set: 'cascades', kind: 'oldfir', tall: 34 * METRE, turn: r * 40, tint: [1.12, 1.12, 1.06, 0], bush: false }); X.trunks.push([x * METRE, z * METRE, r * METRE]); } });
  camp(X, boards);
  buildRockies(X, { away: X.away, far: (x, z) => { const { trail, d } = park.near(x, z); return trail ? d - trail.half : 99; } });
  boards.push(...waymarks(X, SIGNS, (x, z) => { x /= METRE; z /= METRE; return far(x, z) > 0.9 && dry(x, z) && inCamp(x, z) > 1.1; }));
  rec.off--;
  X.boards = boards;
}

/** A post in the water, striped in feet, that shows its depth. wet: metres in the middle. */
function gauge(X, x, z, wet, level = X.T.park.level) {
  const { flat } = X;
  const foot = 0.3048 * METRE, low = (level - wet) * METRE, n = Math.ceil(wet / 0.3048) + 2;
  loose(X, 'stake', 0, () => { for (let k = 0; k < n; k++) flat.box(x, low + (k + 0.5) * foot, z, 1.5, foot, 1.5, k % 2 ? [0.93, 0.93, 0.9] : [0.8, 0.16, 0.12], 0); });
}

/** The Surface Lab: a board with name and grip at both ends of every strip, timber along its sides, and a sign where its road leaves the Meadow Loop. */
function lab(X, boards, ground) {
  const { flat, T } = X, middle = (AREA[0] + AREA[2]) / 2, put = (x, z, way, text, size) => boards.push(board(X, x * METRE, z * METRE, way, text, size));
  for (const { id, name, x, z, long, wide, wet, sign } of T.park.strips) {
    const text = [name.toUpperCase(), sign || `GRIP ${GRIP[id].toFixed(2)}`];
    for (const [end, way] of [[x - 1.5, 0], [x + long + 1.5, Math.PI]]) put(end, z - wide / 2 - 1.2, way, text, Math.abs(end - middle) < 40 ? 0.7 : 0.5);
    for (const side of [-1, 1]) for (let k = 0; k + 3 < long; k += 6) { const at = z + side * (wide / 2 + 0.15), l = Math.min(5.8, long - k), m = x + k + l / 2; flat.box(m * METRE, ground(m * METRE, at * METRE) + 0.4, at * METRE, l * METRE, 1.8, 1.8, times(WOOD, 0.85 + 0.3 * ((k / 6) % 2)), 0); }
    if (wet) for (const side of [-1, 1]) gauge(X, (x + long / 2) * METRE, (z + side * (wide / 2 - 1.1)) * METRE, wet); // how deep it is in the middle
  }
  const bog = T.park.strips.find(s => s.id === 'deepbog'); // beside the middle rut
  for (const on of [18, 30, 42]) for (const side of [-1, 1]) gauge(X, (bog.x + on) * METRE, (DEEP + side * 4.6) * METRE, 1.2, HIGH - 0.3);
  const [s, half] = [373, T.park.trails[0].half];
  for (const [by, turn, side] of [[-16, 0, 1], [16, Math.PI, -1]]) { const [x, z, way] = T.park.placeAt('meadow', s + by, side * (half + 1.8)); boards.push(board(X, x, z, way + turn, ['SURFACE LAB', by < 0 ? 'NEXT RIGHT: 11 SURFACES, 6 WATERS' : 'NEXT LEFT: 11 SURFACES, 6 WATERS'], 0.7)); }
  put(ROAD.x - ROAD.half - 3, AREA[1] - 8, Math.PI / 2, ['SURFACE LAB', 'ROCK ON THE RIGHT, SAND ON THE LEFT'], 0.8);
  put(ROAD.x - ROAD.half - 3, ROWS[3] + WIDE / 2 + 0.6, Math.PI / 2, ['WATER, 6 TO 66 INCHES', 'STRAIGHT ON: WADE RIGHT, FLOAT LEFT'], 0.7);
}

/** What grows here and lies around. Trees and bushes go to render/trees.js, the ones beside a trail also stop a truck. */
function plants(X, { ground, far, dry }) {
  const { T, flat, rnd } = X, { park } = T, [W, H] = [ROCKIES_FROM, T.wh / METRE], trees = X.trees = [], solid = X.trunks = [], away = X.away = createAway(park);
  const PINE = [1, 1.02, 1], FIR = [1.12, 1.12, 1.06], GOLD = [1.05, 1.02, 0.95], GREEN = [0.66, 1, 0.72], put = (kind, x, z, tall, tint, grey = 0, bush = false) => { const k = 0.86 + rnd() * 0.3; trees.push({ x: x * METRE, y: ground(x * METRE, z * METRE) - (bush ? 0.07 * tall * METRE : 0.4), z: z * METRE, kind, tall: tall * METRE, turn: rnd() * 6.283, tint: [...times(tint, k), grey], bush }); };
  const fir = (...a) => { put(...a); trees[trees.length - 1].set = 'cascades'; };
  const free = (x, z, least) => far(x, z) > least && dry(x, z) && inCamp(x, z, 6) > 1 && !(x > FIELD[0] - 14 && x < FIELD[2] + 14 && z > FIELD[1] - 6 && z < FIELD[3] + 12);
  for (const [gap, from, to] of [[6, 0, 60], [8, 60, 180], [12, 180, 380], [18, 380, 900]]) for (let a = -260; a < W + 260; a += gap) for (let b = -260; b < H + 260; b += gap) { // the forest: pines and spruces, groves of aspens, now and then a dead one
    const x = a + (rnd() - 0.5) * gap * 0.95, z = b + (rnd() - 0.5) * gap * 0.95, k = rnd(), which = rnd(), size = rnd(), d = away(x, z), grows = park.high(x, z) > 0.5 ? 0 : park.grows('trees', x, z);
    if (d < from || d >= to || k > grows * 0.95 - 0.06 || !free(x, z, 2.6)) continue;
    if (x > FROM && rnd() < 0.42) continue; // big trees stand further apart
    if (x > FROM + 40 || x < W + 260 && x > FROM && size > 0.5) { // Timber Ridge: tall firs and hemlocks, with snow on them higher up
      const snow = park.grows('snow', x, z), heavy = snow > 0.42 ? 2 : snow > 0.16 ? 1.5 : 0;
      const kind = which < 0.4 ? 'douglasfir' : which < 0.62 ? 'hemlock' : which < 0.74 ? 'oldfir' : which < 0.84 ? (snow > 0.3 ? 'hemlock' : 'ponderosa') : 'youngfir';
      if (which > 0.97) put('snag', x, z, 9 + size * 12, [1, 1, 1], heavy); else fir(kind, x, z, kind === 'youngfir' ? 3 + size * 8 : kind === 'oldfir' ? 26 + size * 14 : 15 + size * 18, FIR, heavy);
      if (d < 14) solid.push([x * METRE, z * METRE, 4]);
      continue;
    }
    const grove = noise(x / 45, z / 45, 41) + 0.25 * noise(x / 12, z / 12, 42) > 0.42 + (grows > 0.8 ? 0.15 : 0);
    if (which < 0.02) put('snag', x, z, 7 + size * 6, [1, 1, 1]);
    else if (grove) put('aspen', x, z, 9 + size * 7, noise(x / 30, z / 30, 43) > -0.1 ? GOLD : GREEN);
    else put(which < 0.55 ? 'pine' : 'spruce', x, z, 11 + size * size * 13, PINE);
    if (d < 14) solid.push([x * METRE, z * METRE, 4]);
  }
  const spots = (n, tries, wanted, then) => { for (let k = 0, placed = 0; placed < n && k < tries; k++) { const x = rnd() * W, z = rnd() * H; if (!wanted(x, z)) continue; placed++; then(x, z); } };
  const red = (x, z) => park.grows('red', x, z), stone = (x, z) => park.grows('stone', x, z), wood = (x, z) => park.grows('trees', x, z);
  spots(420, 40000, (x, z) => red(x, z) > 0.8 && stone(x, z) < 0.45 && free(x, z, 3), (x, z) => { put('juniper', x, z, 2.2 + rnd() * 2.8, [1.15, 1.1, 1], 0.5); if (away(x, z) < 14) solid.push([x * METRE, z * METRE, 4]); }); // between the fins
  spots(210, 20000, (x, z) => red(x, z) < 0.4 && stone(x, z) < 0.2 && wood(x, z) > 0.12 && wood(x, z) < 0.6 && free(x, z, 3.4), (x, z) => { put('oak', x, z, 3 + rnd() * 3.5, rnd() < 0.3 ? [1.5, 0.85, 0.5] : [1, 1, 0.95]); if (away(x, z) < 14) solid.push([x * METRE, z * METRE, 4]); }); // where the forest ends
  const low = (x, z, least) => away(x, z) < 70 && stone(x, z) < 0.25 && free(x, z, least);
  spots(2300, 60000, (x, z) => red(x, z) > 0.55 && low(x, z, 0.7), (x, z) => put('sage', x, z, 0.5 + rnd() * 0.6, [1.4, 1.32, 1.12], 0.5, true));
  spots(5200, 90000, (x, z) => x > FROM && wood(x, z) > 0.3 && far(x, z) < 34 && low(x, z, 0.8) && park.grows('snow', x, z) < 0.3 && noise(x / 8, z / 8, 45) > -0.15, (x, z) => { const k = rnd(); if (k < 0.5) fir('fern', x, z, 0.5 + rnd() * 0.6, [1.05, 1.1, 0.95], 0, true); else if (k < 0.88) fir('huckleberry', x, z, 0.5 + rnd() * 0.9, k < 0.6 ? [1.3, 0.85, 0.6] : [1, 1.05, 0.9], 0, true); else fir('vinemaple', x, z, 1.6 + rnd() * 2.2, [1.1, 1.05, 0.8], 0, true); });
  spots(1400, 50000, (x, z) => x < FROM && red(x, z) < 0.5 && low(x, z, 1) && noise(x / 9, z / 9, 44) > -0.1, (x, z) => (rnd() < 0.6 ? put('shrub', x, z, 0.6 + rnd() * 0.9, rnd() < 0.15 ? [1.4, 0.85, 0.5] : [0.95, 1, 0.8], 0, true) : put('sage', x, z, 0.4 + rnd() * 0.5, [1.25, 1.25, 1], 0.5, true)));
  spots(330, 24000, (x, z) => far(x, z) > 2.4 && dry(x, z) && inCamp(x, z, 4) > 1 && park.grows('stone', x, z) > 0.12 && rnd() < 0.5, (mx, mz) => { // fallen rocks
    const x = mx * METRE, z = mz * METRE;
    const r = 4 + rnd() * rnd() * 24, red = park.grows('red', mx, mz) > 0.5;
    if (far(mx, mz) < 2.4 + r / 7) return;
    flat.blob(x, ground(x, z) + r * 0.2, z, r * 1.2, r * 0.75, r, 7, red ? mix([0.63, 0.41, 0.3], [0.79, 0.61, 0.48], rnd() * 0.6) : mix(GRANITE, DARK, rnd() * 0.7), 9, rnd);
  });
  spots(1800, 60000, (x, z) => { const d = far(x, z); return d > 0.2 && d < 25 && dry(x, z) && inCamp(x, z, 2) > 1 && rnd() < 0.15 + red(x, z) + stone(x, z); }, (mx, mz) => { // small stones beside the trails
    const x = mx * METRE, z = mz * METRE, r = 0.7 + rnd() * rnd() * 2.6, h = ground(x, z) + r * 0.25, turn = rnd() * 6.283, c = times(red(mx, mz) > 0.5 ? [0.72, 0.5, 0.38] : GRANITE, 0.75 + rnd() * 0.45), ring = [0, 1, 2, 3].map(q => { const a = turn + q * 1.571, w = r * (0.7 + rnd() * 0.6); return [x + Math.cos(a) * w, h - r * 0.4, z + Math.sin(a) * w]; }), top = [x + (rnd() - 0.5) * r * 0.6, h + r * (0.4 + rnd() * 0.4), z + (rnd() - 0.5) * r * 0.6];
    for (let q = 0; q < 4; q++) X.small.tri(ring[(q + 1) % 4], ring[q], top, times(c, 0.9 + 0.2 * (q % 2)), 9);
  });
  for (let k = 0; k < 260; k++) { // reeds around the lake
    const a = rnd() * 6.283, from = [262, 748];
    for (let r = 30; r < 170; r += 1) { const x = from[0] + Math.cos(a) * r, z = from[1] + Math.sin(a) * r * 0.55; if (!dry(x, z)) continue; if (far(x, z) > 3) for (let q = 0; q < 4; q++) { const px = (x + rnd() * 1.4) * METRE, pz = (z + rnd() * 1.4) * METRE; flat.cone(px, ground(px, pz) - 1, pz, 0.8 + rnd() * 0.7, 7 + rnd() * 9, 3, times(GRASS, 0.75 + rnd() * 0.6), 0); } break; }
  }
}

/** How far a point is from the nearest trail, in metres, quickly and to about 5 m. */
function createAway(park) {
  const points = park.trails.flatMap(t => t.pts.filter((_, i) => i % 24 === 0));
  const SIDE = 60, squares = new Map(); // for each square of the map the points that can be the nearest one there
  return (x, z) => {
    const i = Math.floor(x / SIDE), j = Math.floor(z / SIDE), k = i * 4096 + j; let own = squares.get(k);
    if (!own) { const far = points.map(p => Math.hypot(p[0] - (i + 0.5) * SIDE, p[1] - (j + 0.5) * SIDE)), most = Math.min(...far) + SIDE * 1.42; squares.set(k, own = points.filter((_, q) => far[q] <= most)); }
    let d = Infinity; for (const p of own) { const a = p[0] - x, b = p[1] - z; d = Math.min(d, a * a + b * b); } return Math.sqrt(d);
  };
}

/** The base camp beside the Meadow Loop: a gate, a signpost, canopies, tents, tables, a fire and people. */
function camp(X, boards) {
  const { T, main, flat, rec, rnd } = X, { park } = T, [cx, cz] = CAMP, ground = (x, z) => park.height(x, z), at = (x, z) => [(cx + x) * METRE, (cz + z) * METRE];
  // the gate over the road
  const [gx, gz, way] = park.placeAt('meadow', 10), c = Math.cos(way), s = Math.sin(way), reach = 62, h = park.height(gx, gz);
  for (const e of [-1, 1]) flat.cyl(gx - s * reach * e, h - 6, gz + c * reach * e, 3.2, 78, 8, WOOD, 0);
  flat.box(gx, h + 66, gz, 4, 5, reach * 2 + 14, times(WOOD, 0.8), 0, -way);
  for (const f of [-1, 1]) { // to be read from both sides
    const p = (across, y) => [gx + c * 2.4 * f + s * across * f, h + y, gz + s * 2.4 * f - c * across * f];
    boards.push({ text: ['RED FINS TRAIL PARK', f < 0 ? 'RED FINS 1/4 MILE, THEN AROUND' : 'BASE CAMP'], corners: [p(-38, 44), p(38, 44), p(38, 63), p(-38, 63)], normal: [c * f, 0, s * f] });
  }
  rec.off--;
  const canopy = (x, z, colour, wide = 15) => { const [px, pz] = at(x, z); loose(X, 'canopy', 0, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) main.cyl(px + a * wide, 0, pz + b * wide, 0.6, 24, 5, [0.8, 0.8, 0.82], 10); main.lathe([[wide * 1.5, 24], [0, 34]], 4, colour, 0, px, 0, pz); main.box(px, 7.2, pz + wide * 0.4, wide * 1.5, 0.8, 7, [0.9, 0.9, 0.88], 0);  }); };
  const table = (x, z, turn) => { const [px, pz] = at(x, z), n = Math.cos(turn), m = Math.sin(turn); loose(X, 'table', turn, () => { main.box(px, 4, pz, 17, 7, 6, WOOD, 0, turn); for (const e of [-1, 1]) main.box(px + m * 8 * e, 4.4, pz + n * 8 * e, 17, 0.8, 2.6, times(WOOD, 1.2), 0, turn);  }); };
  const tent = (x, z, turn, colour) => { const [px, pz] = at(x, z), n = Math.cos(turn), m = Math.sin(turn), q = (a, y, b) => [px + n * a - m * b, y, pz + m * a + n * b], r = 13; loose(X, 'tent', -turn, () => { const A = q(-r, 0, -10), B = q(r, 0, -10), C = q(r, 0, 10), D = q(-r, 0, 10), E = q(-r * 0.8, 15, 0), F = q(r * 0.8, 15, 0); main.quad(A, B, F, E, colour, 0); main.quad(C, D, E, F, times(colour, 0.85), 0); main.tri(B, C, F, times(colour, 0.7), 0); main.tri(D, A, E, times(colour, 0.7), 0); rec.c.push([px, pz, 10]);  }); };
  canopy(-34, -14, [0.1, 0.27, 0.62]); canopy(-14, -16, [0.93, 0.93, 0.92]); canopy(10, -14, [0.86, 0.36, 0.1]); canopy(34, -12, [0.93, 0.93, 0.92]);
  table(-24, 2, 0.3); table(-6, 0, -0.2); table(20, 3, 0.1); table(44, 4, 0.6);
  for (const [x, z, turn, k] of [[-46, 14, 0.4, 0], [-34, 20, -0.3, 1], [-20, 22, 0.2, 2], [-4, 24, 0.9, 0], [30, 22, -0.5, 1], [44, 18, 0.3, 2]]) tent(x, z, turn, [[0.9, 0.5, 0.12], [0.2, 0.42, 0.34], [0.24, 0.36, 0.62]][k]);
  const [fx, fz] = at(12, 14); for (let k = 0; k < 9; k++) main.blob(fx + Math.cos(k * 0.7) * 7, 1, fz + Math.sin(k * 0.7) * 7, 2.2, 1.8, 2.2, 5, DARK, 9, rnd);
  rec.c.push([fx, fz, 8]);
  for (let x = -62; x <= 62; x += 5) { if (Math.abs(x) < 9) continue; const [px, pz] = at(x, -30); if (park.edge(px, pz) < 18) continue; loose(X, 'railfence', 0, () => { main.box(px, 4.5, pz, 1.6, 11, 1.6, WOOD, 0); if (Math.abs(x + 5) >= 9 && x < 62) main.box(px + 2.5 * METRE, 7, pz, 5 * METRE, 1.6, 1, times(WOOD, 1.15), 0); }); } // a rail fence towards the road, with a way in
  rec.off++;
  for (let k = 0; k < 9; k++) { const [x, z] = at(12 + Math.cos(k * 0.75) * 1.9, 14 + Math.sin(k * 0.75) * 1.9); if (k % 2) X.person(x, z, 0, -k * 0.75 + Math.PI, false); }
  for (const [x, z, a] of [[-35, -18, 1.6], [-32, -10, 1.4], [-14, -11, 1.8], [-12, -20, 1.2], [9, -19, 1.7], [12, -9, 1.5], [33, -17, 1.6], [37, -8, 1.3], [-20, -25, 1.5], [-15, -26, 1.7], [22, -26, 1.6], [27, -25, 1.4], [-3, 4, 1], [22, 7, 2]]) X.person(...at(x, z), 0, a, false);
  X.crowd.push(at(0, 0));
  const [px, pz] = at(-52, -8), flags = [[0.05, 0.2, 0.6], [0.85, 0.2, 0.12], [0.95, 0.95, 0.95]].map((colour, k) => { const x = px + k * 14, h = ground(x, pz); flat.cyl(x, h, pz, 0.6, 62, 5, [0.85, 0.85, 0.87], 10); return [x + 0.6, h + 61, pz, colour]; });
  X.parked = [['ford_bronco_4dr_2022', -46, 3, 1.35, [0.8, 0.36, 0.1], 0], ['f150_raptor_r', -39, 4, 1.5, [0.16, 0.17, 0.19], 0.5], ['ford_bronco_4dr_2022', 4, -4, -1.2, [0.62, 0.66, 0.6], 0], ['f150_raptor_r', 30, 6, 0.4, [0.1, 0.25, 0.55], -0.6], ['ford_bronco_4dr_2022', 37, 7.5, 0.6, [0.75, 0.1, 0.08], 0], ['ford_bronco_4dr_2022', 53, -4, 2.6, [0.85, 0.85, 0.82], 0.7]]
    .map(([id, x, z, a, colour, steer]) => { const [px, pz] = at(x, z); return { id, x: px, y: pz, a, colour, steer }; });
  X.parked.push({ id: 'f150_raptor_r', x: 926 * METRE, y: 772 * METRE, a: -1.4, colour: [0.86, 0.86, 0.84], steer: 0 }); // at the Surface Lab
  X.parked.push(...X.guests);
  for (const p of X.parked) { p.z = ground(p.x, p.y); const long = p.id === 'f150_raptor_r' ? 30 : 23; loose(X, 'truck', -p.a, () => rec.b.push([p.x, p.y, long, 10.5, -p.a]), { box: [p.x, p.y, long, 10.5, 19] }); }
  X.camp = { fire: [fx, ground(fx, fz) + 1, fz], flags }; // they move: render/camp-life.js
}
