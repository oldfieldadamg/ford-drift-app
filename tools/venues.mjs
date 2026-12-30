// Places our own scenery (tools/scenery/) on the tracks and writes app/data/venues/<track>.json: what stands where, and what of it a car can hit.
//   node tools/venues.mjs [track ...]   after a change to the pieces or to the plans below; without names all of them
// Nothing stands on or close to any part of a track, in another solid thing, or in another piece. Which pieces belong to which region, and after which photos: docs/own-scenery.md.
import fs from 'node:fs';
import { onTrail, placeAt } from '../app/src/physics/rock-trail.js';
import { joinSolid } from '../app/src/core/join-solid.js';
import { inPolygon, laneEdge, pairs } from '../app/src/physics/circuit.js';
import * as ground from '../app/src/physics/park.js';
import { openGround } from '../app/src/physics/park-door.js';
import { createState } from '../app/src/physics/state.js';
import { elevAt } from '../app/src/physics/terrain.js';
import { edgeAt } from '../app/src/physics/survey.js';
import { prepTrack, trackQuery } from '../app/src/physics/track.js';
import { mulberry } from '../app/src/physics/util.js';
import * as countryside from '../app/src/world/build/countryside.js';
import { openPark, openSurveyed } from '../app/src/world/build/door.js';
import { PIECES } from '../app/src/world/build/event.js';
import { NEAR_YARD } from '../app/src/world/build/burnyard.js';
import { NEAR_SPEEDWAY } from '../app/src/world/build/speedway.js';
import { PIECES as TODAY } from '../app/src/world/build/today.js';
import { buildWorld } from '../app/src/world/build/scene.js';
import { besideCreek } from '../app/src/world/build/rockies.js';
import * as park from '../app/src/world/build/park.js';
import * as surveyed from '../app/src/world/build/surveyed.js';

openGround(ground);
openPark(park);
openSurveyed(surveyed);

const METRE = 10.17, START_SPOT = 8, // metres along the Sandstone Trail
  file = name => new URL(`../app/data/${name}`, import.meta.url), json = name => JSON.parse(fs.readFileSync(file(name)));
const info = Object.fromEntries(['desert', 'circuit', 'jp', 'gb', 'eu', 'us', 'rockies'].flatMap(s => Object.entries(json(`scenery/${s}.json`).models).filter(([n]) => !n.endsWith('.far')).map(([n, m]) => [`${s}/${n}`, m])));

// ---- what belongs where

const nobori = Array.from({ length: 10 }, (_, k) => `jp/nobori-${k + 1}`), food = ['jp/nobori-8', 'jp/nobori-9'];
/** pits: the building's team lorries. big: once, near the start. near: small things close to the barriers. far: what stands along the lap, one after the other. camp: groups. row: a line of banners along the straights. */
const REGIONS = {
  jp: { post: 'jp/post', flags: 'jp/flags', big: ['jp/crown', 'jp/score', 'circuit/screen'], stalls: ['jp/yatai-1', 'jp/yatai-2', 'jp/yatai-3', 'jp/vending-2'], row: nobori,
    far: ['jp/vending-1', 'jp/kei-1', 'jp/yatai-1', 'circuit/canopy-white', 'jp/flag', 'jp/vending-2', 'circuit/scaffold', 'jp/kei-2', 'jp/yatai-3', 'circuit/canopy-blue', 'jp/flag', 'jp/yatai-2', 'circuit/loos'], camp: ['circuit/canopy-red', 'jp/kei-1', 'circuit/canopy-blue', 'jp/kei-2', 'circuit/canopy-white', 'jp/vending-1'] },
  gb: { post: 'gb/post', flags: 'gb/flags', big: ['gb/rotunda', 'circuit/screen', 'gb/marquee'], stalls: ['gb/burger', 'gb/icecream', 'circuit/loos', 'gb/burger'], row: ['gb/rails'], step: 9.05,
    far: ['gb/picnic', 'gb/burger', 'gb/flag', 'gb/picnic', 'circuit/scaffold', 'gb/bus', 'gb/picnic', 'gb/icecream', 'gb/marquee', 'gb/flag', 'gb/picnic', 'circuit/loos'], camp: ['gb/caravan-1', 'gb/picnic', 'gb/caravan-2', 'circuit/canopy-blue', 'gb/caravan-1'] },
  eu: { post: 'eu/post', flags: 'eu/flags', big: ['eu/pagodas', 'circuit/screen', 'eu/pagodas'], stalls: ['eu/wagon', 'eu/waffles', 'circuit/loos'], row: null,
    far: ['eu/dome-1', 'eu/flag', 'circuit/scaffold', 'eu/camper-1', 'eu/wagon', 'eu/dome-2', 'eu/flag', 'eu/dome-3', 'circuit/loos', 'eu/pagodas', 'eu/camper-2'], camp: ['eu/dome-1', 'eu/camper-1', 'eu/dome-2', 'eu/dome-3', 'eu/camper-2', 'eu/dome-1', 'eu/dome-2'] },
  us: { post: 'us/post', flags: 'us/flags', big: ['us/watertower', 'circuit/screen', 'us/bleacher', 'us/bleacher'], stalls: ['us/foodtruck', 'us/foodtruck-2', 'circuit/loos', 'us/golf'], row: null,
    far: ['us/tailgate-1', 'us/billboard-1', 'us/bleacher', 'us/flag', 'us/coach-1', 'circuit/scaffold', 'us/tailgate-2', 'us/billboard-2', 'us/golf', 'us/bleacher', 'us/coach-2', 'us/foodtruck-2', 'us/billboard-3', 'circuit/loos'], camp: ['us/coach-1', 'us/tailgate-1', 'us/classc', 'us/coach-2', 'us/tailgate-2', 'circuit/canopy-black'] },
};
const WAFFLES = REGIONS.eu.far.map((n, k) => (n === 'eu/wagon' ? 'eu/frites' : k === 9 ? 'eu/waffles' : n)); // Belgium and the Netherlands: no bratwurst
const CARS = { jp: ['jp/kei-1', 'jp/kei-2'], gb: ['gb/caravan-1', 'gb/bus'], eu: ['eu/camper-1', 'eu/camper-2'], us: ['us/tailgate-1', 'us/tailgate-2', 'us/coach-1'] }, PLACES = JSON.parse(fs.readFileSync(new URL('circuits/places.json', import.meta.url)));
const only = (region, more = {}) => ({ region, ...more });
export const TRACKS = {
  suzuka: only('jp', { country: 'suzuka', big: ['jp/ferris', 'jp/score', 'circuit/screen'] }), tsukuba: only('jp', { country: 'kanto', big: ['jp/crown', 'jp/score'] }), ebisukita: only('jp', { country: 'fukushima', big: ['jp/crown'] }), ebisunishi: only('jp', { country: 'fukushima', big: ['circuit/screen'] }),
  brands: only('gb', { country: 'kent' }), lydden: only('gb', { country: 'kent', big: ['gb/marquee', 'gb/bus'] }),
  spa: only('eu', { country: 'ardennes', far: WAFFLES, flags: ['be', 'de'], stalls: ['eu/frites', 'eu/waffles', 'circuit/loos'] }), zandvoort: only('eu', { country: 'dunes', far: WAFFLES, flags: ['nl', 'orange'], big: ['eu/concrete', 'eu/pagodas', 'circuit/screen'], stalls: ['eu/frites', 'eu/waffles', 'circuit/loos'] }),
  nurb: only('eu', { country: 'eifel', flags: ['de', 'de'] }), rbring: only('eu', { country: 'styria', flags: ['at', 'de'], big: ['eu/alp', 'eu/pagodas', 'circuit/screen'] }),
  laguna: only('us', { country: 'monterey' }), roadatlanta: only('us', { country: 'georgia' }), fair: only('us', { step: 0.7 }), depot: only('us', { step: 0.7 }), ridge: only('us', { step: 0.7 }), ddc: only('us', { country: 'dearborn', bare: true }), mcentral: only('us', { country: 'corktown', central: true }), mctoday: only('us', { country: 'corktown', central: true }), burnyard: only('us', { country: 'irwindale', yard: true }), irwindale: only('us', { country: 'irwindale', speedway: true }), m1concourse: only('us', { country: 'pontiac', bare: true }),
  motorland: { region: 'jp', country: 'aomori', motorland: true }, ebisuminami: { region: 'jp', minami: true }, rocktrail: { region: 'desert', desert: true }, park: { region: 'desert', rockies: true },
};

// ---- finding room

const sim = createState({ save: undefined, colliders: {}, real: Object.fromEntries(fs.readdirSync(file('tracks/')).filter(n => n.startsWith('survey-')).map(n => [n.slice(7, -5), json(`tracks/${n}`)])), touge: { areas: {}, tracks: {} }, random: () => 0.5, now: () => 0, input: () => ({}), ghost: () => null, emit() {} });

function yard(key, country) {
  const T = prepTrack(sim, key), n = T.pts.length, hw = T.width / 2, world = buildWorld({ key, track: T, pad: sim.SKID, zones: true, dressed: country && { country }, countryside }), rnd = mulberry(key.length * 131 + n), solid = joinSolid(json(`colliders/${key}.json`), { b: [], c: world.woods || [], city: world.city });
  const at = (i, along, across) => { i = T.open ? Math.max(0, Math.min(n - 1, Math.round(i))) : ((Math.round(i) % n) + n) % n; const p = T.pts[i], t = T.tan[i], q = T.nrm[i]; return [p[0] + t[0] * along + q[0] * across, p[1] + t[1] * along + q[1] * across, t, q]; };
  const cells = new Map(), CELL = 120, key2 = (x, y) => Math.floor(x / CELL) * 65536 + Math.floor(y / CELL);
  const block = (x, y, hx, hy, a, room) => { const r = Math.hypot(hx, hy) + 40, b = { x, y, hx: hx + room, hy: hy + room, c: Math.cos(a), s: Math.sin(a) }; for (let u = Math.floor((x - r) / CELL); u <= Math.floor((x + r) / CELL); u++) for (let v = Math.floor((y - r) / CELL); v <= Math.floor((y + r) / CELL); v++) { const k = u * 65536 + v; cells.has(k) ? cells.get(k).push(b) : cells.set(k, [b]); } };
  for (const [x, y, hx, hy, a] of solid.b) block(x, y, hx, hy, a, 6);
  for (const [x, y, r] of solid.c) block(x, y, r, r, 0, 9);
  for (const p of solid.props) block(p.x, p.y, Math.max(p.hx, 4), Math.max(p.hz, 4), p.yaw, 5);
  for (const p of world.people) block(p.x, p.z, 4, 4, 0, 3);
  const hit = (x, y) => (cells.get(key2(x, y)) || []).some(b => { const dx = x - b.x, dy = y - b.y; return Math.abs(dx * b.c - dy * b.s) < b.hx && Math.abs(dx * b.s + dy * b.c) < b.hy; });
  const venue = { ...(country && { country, city: world.city }), names: [], things: [], b: [], c: [...(world.woods || [])] }, name = n1 => { const k = venue.names.indexOf(n1); return k < 0 ? venue.names.push(n1) - 1 : k; }, round = (v, k = 1) => Math.round(v * 10 ** k) / 10 ** k;
  const height = T.elev ? (x, y) => elevAt(T, x, y) : () => 0;
  const away = T.survey && !T.rocks ? (x, y) => edgeAt(T, x, y) : (x, y, m) => trackQuery(sim, T, x, y, hw + m + 1).d - hw; // how far from the asphalt, at least up to m
  /** Puts a piece with its middle at x, y, its front turned by a. room: how far from the asphalt. track: how far from the track itself, for what stands on asphalt. slope: most difference of height under it, in metres. Returns whether there was room. */
  function put(what, x, y, a, { size = 1, room = 88, slope = 0.6, sink = 0, force = false, free = false, tight = 0, track = 0 } = {}) {
    const m = info[what], k = size * METRE, [x0, x1, z0, z1] = m.wide.map(v => v * k), c = Math.cos(a), s = Math.sin(a), hs = [];
    const spot = (u, v) => [x + u * c + v * s, y - u * s + v * c], fine = Math.max(11, (x1 - x0) / 60), nu = Math.max(1, Math.ceil((x1 - x0) / fine)), nv = Math.max(1, Math.ceil((z1 - z0) / fine));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const [px, py] = spot(x0 + (x1 - x0) * i / nu, z0 + (z1 - z0) * j / nv);
      if (!force && (away(px, py, room) < room || track && trackQuery(sim, T, px, py, hw + track + 1).d < hw + track || !free && hit(px, py))) return false;
      if (T.elev) hs.push(height(px, py));
    }
    const low = hs.length ? Math.min(...hs) : 0;
    if (hs.length && !force && Math.max(...hs) - low > slope * METRE) return false;
    const z = hs.length ? low - sink * METRE : 0, thing = [name(what), round(x), round(y), round(a, 3)];
    if (size !== 1 || z) thing.push(round(size, 2)); if (z) thing.push(round(z));
    venue.things.push(thing);
    if (!free) { const [mx, my] = spot((x0 + x1) / 2, (z0 + z1) / 2); block(mx, my, (x1 - x0) / 2 - tight, (z1 - z0) / 2, a, 5); }
    for (const [bx, by, hx, hy, t] of m.boxes) { const [px, py] = spot(bx * k, -by * k); venue.b.push([px, py, hx * k, hy * k, a + t].map(v => round(v, 2))); }
    for (const [bx, by, r] of m.rounds) { const [px, py] = spot(bx * k, -by * k); venue.c.push([round(px, 2), round(py, 2), round(r * k, 2)]); }
    return true;
  }
  const beside = (what, i, along, across, more = {}) => { const [x, y, , q] = at(i, along, across), side = Math.sign(across), d = [-q[0] * side, -q[1] * side]; return put(what, x, y, Math.atan2(d[0], d[1]) + (more.turn || 0), more); }; // looks at the road
  return { lane: T.circuit && laneEdge(T), props: solid.props, T, n, hw, world, rnd, at, put, beside, venue, height, away, hit };
}

// ---- the plans

function circuit(key, plan) {
  const Y = yard(key, plan.country), { T, n, hw, world, rnd, beside, venue } = Y, R = { ...REGIONS[plan.region], ...plan }, flags = typeof R.flags === 'string' ? R.flags : REGIONS[plan.region].flags, long = T.pts.length * 10;
  const deep = what => info[what].wide[3] * METRE, tryNear = (what, i, side, from, to, step = 25, more) => { for (let o = from; o <= to; o += step) if (beside(what, i, 0, side * (hw + o + deep(what)), more)) return true; return false; };
  if (world.pits) { // the pit building takes the place of the plain one, its front where that had its own
    const [x, y, yaw, side] = world.pits, i = T.pts.reduce((b, p, k) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(T.pts[b][0] - x, T.pts[b][1] - y) ? k : b), 0), q = T.nrm[i], a = Math.atan2(-q[0] * side, -q[1] * side), back = 5 * METRE - 23;
    const big = what => { const w = info[what].wide, k = METRE; for (let u = w[0] * k; u <= w[1] * k; u += 12) for (const v of [w[2] * k, w[3] * k]) { const px = x + q[0] * side * back + u * Math.cos(a) + v * Math.sin(a), py = y + q[1] * side * back - u * Math.sin(a) + v * Math.cos(a); if (Y.away(px, py, 96) < 96) return false; } return true; };
    const what = ['circuit/pits', 'circuit/pits-4'].find(big) || 'circuit/pits-4';
    Y.put(what, x + q[0] * side * back, y + q[1] * side * back, a, { force: true });
    { const w = info[what].wide.map(v => v * METRE), px = x + q[0] * side * back, py = y + q[1] * side * back; venue.gone = Y.props.filter(p => { const dx = p.x - px, dy = p.y - py, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a); return p.kind !== 'hoard' && u > w[0] - 30 && u < w[1] + 30 && v > w[2] - 30 && v < w[3] + 45; }).map(p => [Math.round(p.x), Math.round(p.y)]); }
    for (let k = 0, put = 0; k < 14 && put < 6; k++) put += beside(k % 2 ? 'circuit/lorry' : 'circuit/lorry-dark', i, -190 + k * 34, side * (hw + 175 + 170), { turn: Math.PI / 2 }); // the lorries behind it
  }
  const start = Math.floor(n * 0.015) + 12, near = (what, more) => { for (let k = 0; k < 90; k++) for (const side of [1, -1]) if (tryNear(what, start + (k % 2 ? -1 : 1) * k * 4, side, 105, 330, 32, more)) return true; return false; };
  if (!world.pits && plan.country) near('circuit/pits') || near('circuit/pits-4'); // no plain one there: wherever there is room
  beside(flags, start + 6, 0, hw + 100) || beside(flags, start + 6, 0, -hw - 100) || near(flags);
  R.big.forEach(what => near(what) || console.log(`  ${key}: no room for ${what}`));
  R.stalls.forEach(what => near(what));
  // marshals: on the outside just before each corner
  let last = -999;
  for (let i = 30; i < n - 20; i++) if (Math.abs(T.kap[i]) > 1 / 900 && Math.abs(T.kap[i - 1]) <= 1 / 900 && i - last > 70) for (const side of T.kap[i] > 0 ? [-1, 1] : [1, -1]) if (tryNear(R.post, i - 4, side, 94, 150, 14)) { last = i; break; }
  // banners in rows along the straights
  if (R.row) {
    const step = (R.step > 3 ? R.step : 2.3) * METRE, count = R.step > 3 ? 14 : 12; let turnOf = 0;
    for (let i = 24, end = 0; i < n - 20; i += 4) {
      if (i < end) continue;
      let straight = true; for (let k = 0; k < count * step / 10; k += 5) straight &&= Math.abs(T.kap[(i + k) % n]) < 1 / 2600;
      if (!straight) continue;
      const side = turnOf++ % 2 ? 1 : -1, off = R.step > 3 ? 138 : 96; let put = 0;
      for (let k = 0; k < count; k++) { const what = R.row[(turnOf * 3 + (R.step > 3 ? 0 : Math.floor(k / 3) * 3 + k % 2)) % R.row.length]; put += beside(what, i + Math.floor(k * step / 10), (k * step) % 10, side * (hw + off), { room: 84, size: R.step > 3 ? 1 : 1.15, tight: 6 }); }
      end = i + (put ? 130 : 20);
    }
  }
  // the rest along the lap
  let k = Math.floor(rnd() * 5);
  for (let s = 260; s < long - 200; s += (R.step < 3 ? R.step : 1) * (300 + rnd() * 190)) {
    const what = R.far[k % R.far.length], first = rnd() < 0.5 ? 1 : -1;
    for (const side of [first, -first]) if (tryNear(what, s / 10, side, 100 + rnd() * 30, 260, 28, { turn: (rnd() - 0.5) * 0.3 })) { k++; break; }
  }
  // camps
  for (let s = 900; s < long - 600; s += 1900 + rnd() * 900) {
    const side = rnd() < 0.5 ? 1 : -1, k0 = Math.floor(rnd() * 5);
    for (let c = 0; c < 9; c++) beside(R.camp[(k0 + c) % R.camp.length], s / 10 + (c % 4) * 14 + rnd() * 3, 0, side * (hw + 260 + Math.floor(c / 4) * 125 + rnd() * 20), { turn: (rnd() - 0.5) * 0.7 });
  }
  return Y;
}

/** The real circuits: only what stands there in reality, where the map says so or where the rules want it. Woods, walls, buildings and stands are in the track's own file. */
function mapped(key, plan) {
  const Y = yard(key, plan.country), { T, n, hw, rnd, at, put, beside, away, venue } = Y, R = { ...REGIONS[plan.region], ...plan }, P = PLACES[key], M = METRE, flags = typeof R.flags === 'string' ? R.flags : REGIONS[plan.region].flags;
  const behind = (what, i, side, from, to, more) => { for (let o = from; o <= to; o += 8) { const [x, y, , q] = at(i, 0, side * (hw + o)); if (away(x, y) < from - 4) continue; if (put(what, x, y, Math.atan2(-q[0] * side, -q[1] * side), { room: 40, slope: 0.9, sink: 0.05, ...more })) return true; } return false; };
  if (P.wheel.length) put('jp/ferris', ...P.wheel, 0.6, { force: true, sink: 0.3 });
  const start = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => (k % 2 ? 1 : -1) * k * 12);
  start.some(i => behind(flags, i, 1, 90, 420) || behind(flags, i, -1, 90, 420));
  if (plan.bare) return Y; // a test track: nobody watches
  // marshals: before each corner behind the barrier, and never more than 500 m apart
  let last = -999;
  for (let i = 10; i < n - 10; i++) {
    const m = (i - last) * T.len / n / M, corner = Math.abs(T.kap[i]) > 1 / 900 && Math.abs(T.kap[i - 1]) <= 1 / 900;
    if (corner && m > 140 || m > 450) for (const side of T.kap[i] > 0 ? [-1, 1] : [1, -1]) if (behind(R.post, i, side, 50, 330)) { last = i; break; }
  }
  start.some(i => behind('circuit/screen', i + 40, 1, 90, 420) || behind('circuit/screen', i + 40, -1, 90, 420));
  // lorries, tents and stalls: in the paddock, on the asphalt around the pits
  const land = T.circuit.map, lane = laneEdge(T, [1]), rows = [];
  for (let i = -70; i <= 110; i += 7) for (const side of [-1, 1]) for (let o = 250; o < 1500; o += 45) { const [x, y, t] = at(i, 0, side * (hw + o)); if (land.off(4, x, y) < -40 && lane(x, y) > 60) rows.push([x, y, Math.atan2(-t[1], t[0]), o]); }
  rows.sort((a, b) => a[3] - b[3]);
  const paddock = ['circuit/lorry', 'circuit/lorry-dark', 'circuit/lorry', 'circuit/canopy-white', 'circuit/lorry-dark', 'circuit/canopy-red', 'circuit/canopy-blue', ...R.stalls];
  let k = 0; for (const [x, y, a] of rows) { if (k > 21) break; k += put(paddock[k % paddock.length], x, y, a + Math.PI / 2, { room: -1e9, track: 70, slope: 1 }); }
  // camp sites and car parks, as many as the map has, the ones near the road first
  const fill = (rings, list, most, apart, more) => {
    const spots = [];
    for (const flat of rings) {
      const ring = pairs(flat), xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
      for (let x = Math.min(...xs); x < Math.max(...xs); x += apart) for (let y = Math.min(...ys); y < Math.max(...ys); y += apart) { const u = x + rnd() * apart * 0.5, v = y + rnd() * apart * 0.5; if (inPolygon(ring, u, v) && Y.lane(u, v) > 25) spots.push([u, v, away(u, v) + rnd() * 700]); }
    }
    let put1 = 0; for (const [x, y] of spots.sort((a, b) => a[2] - b[2])) { if (put1 >= most) break; put1 += put(list[Math.floor(rnd() * list.length)], x, y, rnd() * 6.28, { slope: 1.3, sink: 0.05, ...more }); }
    return put1;
  };
  fill(P.camp, R.camp, 70, 130);
  fill(P.park, CARS[plan.region], 40, 95, { room: 110 });
  // Japan: rows of nobori behind the stands and beside the start
  if (R.row && plan.region === 'jp') for (const from of [-34, 22]) for (const side of [-1, 1]) for (let q = 0; q < 10; q++) behind(R.row[(q + from + 40) % R.row.length], from + q * 2.4, side, 60, 300, { size: 1.1, slope: 1.4 });
  return Y;
}

function minami() { // on hills: only small things, where it is level
  const Y = yard('ebisuminami'), { T, n, rnd, at, put } = Y;
  let k = 0;
  const near = (what, i, side, more) => { for (let o = 20; o < 230; o += 6) { const [x, y, , q] = at(i, 0, side * (T.width / 2 + o)); if (Y.away(x, y) < 14) continue; if (put(what, x, y, Math.atan2(-q[0] * side, -q[1] * side), { room: 12, slope: 0.9, ...more })) return true; } return false; };
  for (const what of ['jp/flags', 'jp/yatai-1', 'jp/yatai-2', 'jp/yatai-3', 'jp/vending-2', 'jp/score']) for (let j = 0; j < 60; j++) if (near(what, (j % 2 ? -j : j) * 3, j % 4 < 2 ? 1 : -1)) break;
  for (let i = 8; i < n; i += 34) { const side = (i / 34 | 0) % 2 ? 1 : -1; for (let q = 0; q < 8; q++) near(nobori[(k + q) % 10], i + q * 2.4, side, { size: 1.1, slope: 1.4 }); k += 3; }
  for (let i = 20; i < n; i += 60) near(['jp/kei-1', 'circuit/canopy-blue', 'jp/vending-1', 'circuit/canopy-white', 'jp/kei-2', 'jp/post'][k++ % 6], i + rnd() * 20, rnd() < 0.5 ? 1 : -1);
  return Y;
}

function desert() {
  const Y = yard('rocktrail'), { T, rnd, put, height } = Y, M = METRE, pick = list => list[Math.floor(rnd() * list.length)], range = (n, name) => Array.from({ length: n }, (_, k) => `desert/${name}-${k + 1}`);
  const trail = (x, y) => onTrail(x, y).d, mid = [T.ww / 2, T.wh / 2], some = (list, count, reach, keep, more, tries = 14) => { for (let k = 0, done = 0; done < count && k < count * tries; k++) { const x = mid[0] + (rnd() * 2 - 1) * (T.ww / 2 + reach * M), y = mid[1] + (rnd() * 2 - 1) * (T.wh / 2 + reach * M); if (trail(x, y) < keep) continue; const m = typeof more === 'function' ? more() : more; done += put(pick(list), x, y, m?.a ?? rnd() * 6.28, { room: -1e9, ...m }); } };
  const by = (what, s, side, more = {}) => { const [x, y, way] = placeAt(s, side), to = side ? way - Math.PI / 2 * Math.sign(side) : way + Math.PI; return put(`desert/${what}`, x, y, Math.atan2(Math.cos(to), Math.sin(to)) + (more.turn || 0), { room: -1e9, slope: 2.2, sink: 0.05, force: !!more.force, ...more }); };
  // the settlement at the foot of the hill
  by('ranch', START_SPOT + 6, 0, { size: 1.75, force: true });
  const town = [['tank', 26, 22], ['pump', 12, -24], ['cabin-logs', 34, -24], ['pickup', 18, 15], ['wagon', 6, 17], ['tank-small', 48, 28], ['headframe', 70, -34], ['cart', 62, -20], ['cabin-stone', 92, 32], ['barrels', 28, -15], ['crates', 31, 13.5], ['trough', 13, 12.5], ['skull', 21, -8.5], ['skull', 120, 9]];
  for (const [what, s, side] of town) for (let k = 0; k < 24; k++) if (by(what, s + (k % 5 - 2) * 3, side * (1 + 0.12 * Math.floor(k / 5)), { slope: 1.4 + k * 0.1 })) { if (what === 'pump') { const t = Y.venue.things.at(-1); Y.venue.things.push([Y.venue.names.push('desert/pump-wheel') - 1, t[1] + 0.62 * M * Math.sin(t[3]), t[2] + 0.62 * M * Math.cos(t[3]), t[3], 1, Math.round(((t[5] || 0) + 9.62 * M) * 10) / 10]); } break; }
  // cliffs and rocks, near ones first; the big ones stand out in the plain
  const wide = Math.hypot(T.ww, T.wh) / 2;
  [['cliff-long', 0.62, 1.12, 1.1], ['cliff-nose', 2.4, 1.06, 1.1], ['cliff-broken', 3.6, 1.1, 1.15], ['arch', 1.55, 0.88, 1.3], ['fins', 4.5, 0.86, 1.2], ['balanced', 5.6, 0.8, 1.1], ['ledge', 5.1, 0.78, 1], ['spires', 0.1, 0.95, 1.2], ['cliff-long', 5.1, 1.7, 1.5], ['cliff-nose', 1.1, 1.75, 1.5], ['cliff-broken', 0, 1.75, 1.6], ['mesa', 1.9, 5.2, 1], ['mesa', 4.1, 6.4, 1.25], ['butte', 0.35, 4.4, 1], ['butte', 3.1, 4.8, 0.85], ['butte', 5.4, 5.4, 1.1], ['mesa', 6, 7.4, 1.1]].forEach(([what, a, far, size]) => {
    for (let k = 0; k < 14; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.09, x = mid[0] + Math.cos(b) * wide * far * (1 + k * 0.03), y = mid[1] + Math.sin(b) * wide * far * (1 + k * 0.03); if (trail(x, y) < 14 + info[`desert/${what}`].reach * size * 0.9) continue; if (put(`desert/${what}`, x, y, Math.atan2(mid[0] - x, mid[1] - y) + 0.3 * (rnd() - 0.5), { room: -1e9, size, slope: 14, sink: far > 4 ? 0 : 0.6 })) return; }
    console.log(`  rocktrail: no room for ${what}`);
  });
  some(['desert/goblins-1', 'desert/goblins-2'], 5, 30, 14, () => ({ slope: 1.5, sink: 0.2 }));
  some([...range(5, 'rocks'), 'desert/slabs'], 52, 45, 8, () => ({ size: 0.7 + rnd() * 0.9, slope: 2.4, sink: 0.15 }));
  // fences along the plain at the start, poles of the old telegraph line
  for (const side of [-7.5, 7.5]) for (let k = 0; k < 3; k++) { const [x, y, way] = placeAt(START_SPOT + 11 + k * 9, side); put(`desert/fence-${k % 2 + 1}`, x, y, -way, { room: -1e9, slope: 1.2, sink: 0.1 }); }
  for (let k = 0; k < 9; k++) put(`desert/pole-${k % 3 + 1}`, -260 + k * 42 * M, T.wh + 150 + 40 * Math.sin(k), 0.1, { room: -1e9, slope: 3 });
  // plants: junipers on the rock, cacti and bushes in the plain, more of them near the trail
  some(range(4, 'juniper'), 62, 60, 8, () => ({ size: 0.8 + rnd() * 0.7, slope: 2.6, sink: 0.12 })); some(range(2, 'snag'), 9, 40, 7, () => ({ slope: 2.2, sink: 0.1 }));
  some(range(4, 'saguaro'), 15, 70, 12, () => ({ size: 0.85 + rnd() * 0.35, slope: 1.2 })); some([...range(2, 'ocotillo'), ...range(2, 'cholla'), ...range(2, 'barrel'), ...range(3, 'pear')], 70, 45, 6.5, () => ({ size: 0.9 + rnd() * 0.5, slope: 1, sink: 0.03 }));
  some(range(4, 'sage'), 190, 45, 5.6, () => ({ size: 0.8 + rnd() * 0.7, slope: 1.3, sink: 0.04 })); some(range(3, 'yucca'), 60, 40, 5.6, () => ({ slope: 1, sink: 0.03 })); some(range(3, 'grass'), 190, 25, 5, () => ({ size: 0.9 + rnd() * 0.7, slope: 1 }));
  return Y;
}

/** What the miners left in the Rocky Mountains of the off-road park. Each piece looks around its place for ground that has the slope it was made for, and keeps off the trails and the creeks. */
function rockies() {
  const Y = yard('park'), { T, venue, height, rnd } = Y, { park } = T, M = METRE, h = (x, z) => height(x * M, z * M) / M, round = (v, k = 1) => Math.round(v * 10 ** k) / 10 ** k, name = n => { n = `rockies/${n}`; const k = venue.names.indexOf(n); return k < 0 ? venue.names.push(n) - 1 : k; };
  const off = (x, z) => { const { trail, d } = park.near(x, z); return trail ? d - trail.half : 99; }, taken = venue.clear = [];
  /** drop: how far its ground falls from back to front. room: how far around the place to look. turn: only this way, or all of them. keep: from the trail. */
  function site(what, [x0, z0], { drop = 0, room = 20, turn, keep = 1.2, sink = 0.1, size = 1, most = 1.2, solid = true, stone = false } = {}) {
    const m = info[`rockies/${what}`], [a0, a1, b0, b1] = m.wide.map(v => v * size), spot = (x, z, a, u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
    let best = Infinity, at;
    for (let r = 0; r <= room; r += 2) for (let q = 0; q < (r ? 12 : 1); q++) for (const by of turn === undefined ? Array.from({ length: 16 }, (_, k) => k * Math.PI / 8) : [-0.3, -0.15, 0, 0.15, 0.3].map(v => v + turn)) {
      const x = x0 + r * Math.cos(q * 0.5236), z = z0 + r * Math.sin(q * 0.5236), rest = []; let free = true;
      if (taken.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + Math.max(a1, b1) + 1)) continue;
      for (let i = 0; i <= 4 && free; i++) for (let j = 0; j <= 4; j++) { const [px, pz] = spot(x, z, by, a0 + (a1 - a0) * i / 4, b0 + (b1 - b0) * j / 4); if (off(px, pz) < keep || besideCreek(park, px, pz) < 4) { free = false; break; } rest.push(h(px, pz) + drop * j / 4); }
      if (!free) continue;
      const low = Math.min(...rest), odd = Math.max(...rest) - low + r * 0.03; if (odd < best) { best = odd; at = [x, z, by, stone ? h(x, z) : drop ? rest.reduce((v, w) => v + w, 0) / rest.length - drop : low]; }
    }
    if (!at || best > most) { if (!stone) console.log(`  park: no room for ${what} near ${x0.toFixed()}, ${z0.toFixed()}: ${best.toFixed(1)} m uneven`); return; }
    const [x, z, a, y] = at, thing = [name(what), round(x * M), round(z * M), round(a, 3), round(size, 2), round((y - sink) * M)];
    venue.things.push(thing); taken.push([round(x), round(z), round(Math.max(a1, b1, -a0, -b0) + 1)]);
    if (solid) { for (const [bx, by, hx, hy, t] of m.boxes) { const [px, pz] = spot(x, z, a, bx * size, -by * size); venue.b.push([px * M, pz * M, hx * size * M, hy * size * M, a + t].map(v => round(v, 2))); } for (const [bx, by, r] of m.rounds) { const [px, pz] = spot(x, z, a, bx * size, -by * size); venue.c.push([px * M, pz * M, r * size * M].map(v => round(v, 2))); } }
    return [x, z, a];
  }
  const by = (id, s, y) => park.placeAt(id, s, y).slice(0, 2).map(v => v / M);
  for (const [what, at, more] of SITES) site(what, Array.isArray(at) ? at : by(...at.split(' ').map((v, i) => (i ? +v : v))), more);
  for (const t of park.trails) if (t.rocky && t.id === 'steps') for (let s = 40; s < t.length; s += 55) site('cairn', by(t.id, s, (s / 55 | 0) % 2 ? 3.4 : -3.4), { room: 3, keep: 0.5, solid: false, size: 0.8 + rnd() * 0.5, most: 1.6, stone: true });
  for (const t of park.trails) if (t.rocky && t.id !== 'canyon') for (let s = 25; s < t.length; s += 11) { const y = (rnd() < 0.5 ? -1 : 1) * (t.half + 2 + rnd() * 14), at = by(t.id, s, y), k = 1 + Math.floor(rnd() * 4); if (park.grows('talus', ...at) > 0.3 || park.bare(...at) > 0.4 || rnd() < 0.15) site(`rock-${k}`, at, { room: 0, turn: rnd() * 6.28, size: 0.7 + rnd() * 0.8, sink: 0.25, keep: 0.6, most: 5, stone: true, solid: k !== 4 }); }
  return Y;
}
/** [piece, "trail s y" or [x, z] in metres, how to look for ground]. The power house and the mines stand about where the real ones do. */
const SITES = [
  ['power-house', [2931, 1272], { room: 60, most: 6, sink: 0 }],
  ['mill', 'canyon 585 -34', { drop: 9, room: 60, most: 5 }], ['tram-tower', 'canyon 520 -26', { room: 16 }], ['shed', 'canyon 500 14', {}], ['boiler', 'canyon 540 11', { room: 8 }], ['orebin', 'canyon 640 16', { drop: 2, room: 24, most: 3 }],
  ['orebin', 'veil 250 12', { drop: 2, room: 24, most: 3.5 }], ['shed', 'veil 700 -10', { most: 2 }], ['cabin-logs', 'veil 1120 12', { room: 30, most: 2.2 }], ['tram-tower', 'veil 1480 14', { most: 4, room: 30 }],
  ['portal', 'steps 668 -8', { room: 16, most: 9, keep: 0.8 }], ['waste', 'steps 640 30', { drop: 14, room: 30, most: 10, keep: 1 }], ['cart', 'steps 655 -4', { room: 12, keep: 0.2, most: 1.8 }], ['shed', 'steps 585 -12', { room: 24, most: 2.6 }],
  ['miners-house', 'steps 165 14', { room: 50, most: 3 }], ['shaft-house', 'steps 225 -18', { room: 30, most: 3 }], ['headframe', 'steps 262 22', { room: 30, most: 3 }], ['boiler', 'steps 200 9', { room: 12 }], ['cabin-logs', 'steps 70 14', { room: 30, most: 2.4 }], ['tram-tower', 'steps 330 16', { room: 24, most: 4 }], ['waste', 'steps 250 -40', { drop: 9, room: 30, most: 7 }],
  ['cabin-logs', 'falls 300 14', { room: 30, most: 2.4 }], ['cart', 'falls 150 6', { room: 8 }],
];
/** Michigan Central: the pits of the drift event on the two park roads, by hand after the drone films. The list is in world/build/event.js, with the cars, trailers and people between them. */
function central(key) {
  const Y = yard(key, 'corktown'), [ox, oz] = Y.T.circuit.core.origin, at = (e, n) => [ox + (e - 0.29) * METRE, oz - (n + 0.57) * METRE];
  for (const [what, e, n, a] of key === 'mctoday' ? TODAY : PIECES) if (!put(what, ...at(e, n), a)) console.log(`  ${key}: no room for ${what} at ${e.toFixed(0)}, ${n.toFixed(0)}`);
  function put(what, x, y, a) { return Y.put(what, x, y, a, { room: -1e9, slope: 2, sink: 0.04 }); }
  return Y;
}

/** MotorLand SP on a drift day: vending machines at the club house, two canopies, banners at the gate and behind the pit wall. [piece, x, z, turn], places in units of its map. */
function motorland() {
  const Y = yard('motorland', 'aomori'), put = (what, x, z, a, more) => Y.put(what, x, z, a, { room: -1e9, slope: 1.6, sink: 0.03, ...more }) || (console.log(`  motorland: no room for ${what} at ${x}, ${z}`), false);
  put('jp/vending-2', 541, 2257, 0.146, { free: true }); put('circuit/loos', 612, 2640, 3.2); put('jp/kei-1', 860, 2662, 0.3); put('circuit/canopy-blue', 745, 2330, 0.25); put('circuit/canopy-white', 640, 2425, 0.2);
  for (let k = 0; k < 6; k++) put(nobori[(k * 3 + 1) % 10], 716 + k * 14.5, 2100 + k * 62, 1.35 + 0.2 * (k % 2), { size: 0.86 }); for (let k = 0; k < 4; k++) put(nobori[(k * 3 + 2) % 10], 268 + k * 11, 2672 + k * 1.5, 2.9, { size: 0.86 });
  return Y;
}

/** The Burn Yard: what the aerial pictures of 2020 show around it. [piece, east, north, turn] as traced on the picture, 3.2 m and 14 m from the map. */
function burnYard() {
  const Y = yard('burnyard', 'irwindale'), [ox, oz] = Y.T.circuit.core.origin;
  for (const [what, e, n, a] of NEAR_YARD) if (!Y.put(what, ox + (e - 3.2) * METRE, oz - (n - 14) * METRE, a, { room: -1e9, slope: 2, sink: 0.04 })) console.log(`  burnyard: no room for ${what} at ${e}, ${n}`);
  return Y;
}

/** Irwindale Speedway: a little of what an event brings along, around what world/build/speedway.js draws itself. */
function speedway() {
  const Y = yard('irwindale', 'irwindale'), [ox, oz] = Y.T.circuit.core.origin;
  for (const [what, e, n, a] of NEAR_SPEEDWAY) if (!Y.put(what, ox + e * METRE, oz - n * METRE, a, { room: -1e9, slope: 2, sink: 0.04 })) console.log(`  irwindale: no room for ${what} at ${e}, ${n}`);
  return Y;
}

const asked = process.argv.slice(2);
fs.mkdirSync(file('venues'), { recursive: true });
for (const [key, plan] of Object.entries(TRACKS)) {
  if (asked.length && !asked.includes(key)) continue;
  const { venue } = plan.desert ? desert() : plan.rockies ? rockies() : plan.minami ? minami() : plan.motorland ? motorland() : plan.central ? central(key) : plan.yard ? burnYard() : plan.speedway ? speedway() : sim.TRACK_DEFS[key].circuit ? mapped(key, plan) : circuit(key, plan), sets = [...new Set(venue.names.map(n => n.split('/')[0]))], out = { region: plan.region, sets: plan.rockies ? sets : plan.region === 'desert' ? ['desert'] : [...new Set([...sets, plan.region])], ...(Array.isArray(plan.flags) && { flags: { eu1: plan.flags[0], eu2: plan.flags[1] } }), ...venue };
  fs.writeFileSync(file(`venues/${key}.json`), `${JSON.stringify(out)}\n`);
  const count = {}; for (const [k] of venue.things) count[venue.names[k]] = (count[venue.names[k]] || 0) + 1;
  console.log(`${key}: ${venue.things.length} pieces, ${venue.b.length} boxes and ${venue.c.length} round things to hit`);
}
