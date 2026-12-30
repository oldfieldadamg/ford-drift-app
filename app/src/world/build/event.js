// Michigan Central on the day of the drift event: the pits on the two park roads, who drives and who watches, trailers, poles with wires. Places after the drone films of 2013 and 2014, see docs/michigan-central.md.
// Tents, motorhomes and toilets are pieces of the venue file (PIECES). Everything here is built flat, chunks.add() lifts it. Called by central.js.
import { elevAt } from '../../physics/terrain.js';
import { mulberry } from '../../physics/util.js';
import { capBeg, capEnd, parkCar } from './capture.js';

const M = 10.17, PLAIN = 0, FLAT = 6, METAL = 10;
/** The curbs of the two park roads as traced: [east, north] in m, from the course to Michigan Avenue. */
const ROADS = { ww: [[-2, 62], [0, 68], [10, 94], [16, 112], [30, 148], [46, 188]], we: [[11, 56], [18, 80], [25, 102], [34, 127], [50, 163], [58, 182]], ew: [[40, 60], [43, 66], [50, 88], [60, 115], [70, 148], [80, 176]], ee: [[50, 50], [54, 62], [65, 90], [76, 122], [87, 156]] };
const INWARD = { ww: 1, we: -1, ew: 1, ee: -1 }; // the side of the road, east or west of the curb
/** Beside a curb: at north n, off m onto the road. Returns [east, north, direction of the road east, north]. */
export function beside(curb, n, off) {
  const l = ROADS[curb]; let i = 1; while (i < l.length - 1 && l[i][1] < n) i++;
  const [a, b] = [l[i - 1], l[i]], k = (n - a[1]) / (b[1] - a[1]), s = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], o = off * INWARD[curb];
  return [a[0] + (b[0] - a[0]) * k + d[1] * o, n - d[0] * o, ...d];
}

const S13 = 'nissan_silvia_s13_1992', E34 = 'bmw_525i_e34_1990', AE = 'toyota_ae86_trueno', COUPE = 'toyota_ae86_trueno_coupe_beams', GT = 'mustang';
const RED = [0.66, 0.08, 0.08], WHITE = [0.9, 0.9, 0.88], BLACK = [0.07, 0.07, 0.08], BLUE = [0.1, 0.25, 0.55], TEAL = [0.08, 0.36, 0.38], ORANGE = [0.9, 0.36, 0.07], SILVER = [0.66, 0.68, 0.7], YELLOW = [0.88, 0.68, 0.08], GREEN = [0.16, 0.36, 0.2], BEIGE = [0.62, 0.56, 0.46], NAVY = [0.1, 0.15, 0.28], GREY = [0.36, 0.38, 0.4], WINE = [0.32, 0.06, 0.09];
/** [car, curb, north, metres from the curb, turned away from the road in radians, colour]. Drift cars stand in the west road, those who came by car and the tow cars in the east one. */
const PARKED = [
  [S13, 'we', 65, 1.6, 0.06, WHITE], [GT, 'we', 79, 1.7, 0, RED], [S13, 'we', 85.5, 1.6, Math.PI, ORANGE], [E34, 'we', 92, 1.7, 0.05, TEAL], [S13, 'we', 105, 1.8, 0.1, SILVER], ['ford_f100_1970', 'we', 119, 1.5, 0, TEAL], [COUPE, 'we', 126, 1.7, Math.PI, WHITE], ['chevrolet_s10_1990', 'we', 143, 1.5, 0, BLACK], ['ford_crown_victoria_2005', 'we', 157, 1.4, Math.PI, SILVER], ['dodge_neon_2005', 'we', 169, 1.4, 0, BLUE],
  [S13, 'ww', 72.5, 2, 0.1, BLUE], [AE, 'ww', 79, 1.9, -0.05, WHITE], [E34, 'ww', 91, 1.9, Math.PI, BLACK], [S13, 'ww', 97.5, 1.8, 0, YELLOW], [GT, 'ww', 111, 1.7, 0.1, BLACK], [S13, 'ww', 131, 1.9, Math.PI + 0.1, WINE], ['chevrolet_s10_1990', 'ww', 137.5, 1.5, 0, BLUE], ['honda_accord_2007', 'ww', 152, 1.4, 0, NAVY], ['chevrolet_impala_2009', 'ww', 159, 1.4, 0, BLACK], ['chrysler_town_country_2005', 'ww', 172, 1.4, 0, SILVER],
  ['honda_crv_1999', 'ew', 68, 1.4, 0, WHITE], ['ford_f100_1970', 'ew', 75, 1.4, 0, NAVY], ['dodge_neon_2005', 'ew', 82, 1.4, 0, BLACK], ['ford_crown_victoria_2005', 'ew', 112.5, 1.4, 0, BLACK], ['honda_accord_2007', 'ew', 119, 1.4, Math.PI, SILVER], ['chrysler_300c_2005', 'ew', 131, 1.4, 0, GREY], ['chevrolet_impala_2009', 'ew', 146, 1.4, 0, RED],
  ['chrysler_town_country_2005', 'ee', 61, 1.6, Math.PI, WINE], ['honda_crv_1999', 'ee', 78.5, 1.4, 0, BLACK], ['chrysler_300c_2005', 'ee', 85, 1.4, 0, BLACK], ['chevrolet_impala_2009', 'ee', 92, 1.4, 0, SILVER], ['chevrolet_s10_1990', 'ee', 104, 1.4, 0, BEIGE], ['honda_accord_2007', 'ee', 124.3, 1.4, 0, WHITE], ['ford_crown_victoria_2005', 'ee', 143, 1.4, 0, NAVY], ['dodge_neon_2005', 'ee', 150, 1.4, 0, GREEN],
];
/** Elsewhere: [car, east, north, direction east, north, colour]. Along 17th and 16th Street, and two whose turn is next. */
const OTHERS = [['chevrolet_impala_2009', 128, 91, -0.37, 0.93, WHITE], ['chrysler_town_country_2005', 124, 102, -0.37, 0.93, BLUE], ['honda_accord_2007', 120.5, 113, -0.37, 0.93, BLACK], ['ford_crown_victoria_2005', 113, 133, -0.37, 0.93, WHITE], ['honda_crv_1999', -96, 128, 0.37, -0.93, SILVER], ['chrysler_300c_2005', -100, 138, 0.37, -0.93, WHITE], ['dodge_neon_2005', -103.7, 148, 0.37, -0.93, RED], ['chevrolet_s10_1990', -110.5, 166, 0.37, -0.93, BLACK], ['ford_f100_1970', -98.4, 64.5, -0.945, -0.327, BEIGE], ['chevrolet_impala_2009', -108.4, 61.1, -0.945, -0.327, GREY]];

const C = 'circuit/canopy-', curbed = [
  [`${C}blue`, 'ww', 66.6, -1.7], [`${C}white`, 'ww', 70.4, -1.7, 0.03], [`${C}black`, 'ww', 75.6, -2.2, -0.05], [`${C}white`, 'ww', 82, -7, 0.2], [`${C}blue`, 'ww', 92, -2.3], [`${C}white`, 'ww', 113.5, -2.6, 0.1], [`${C}black`, 'ww', 131, -2.2], [`${C}blue`, 'ww', 141, -2.4, -0.1], [`${C}white`, 'ww', 155, -2.3], [`${C}red`, 'ww', 158.4, -2.3],
  [`${C}black`, 'we', 82, -2.4, 0.06], [`${C}white`, 'we', 99, -2.3], [`${C}white`, 'we', 113, -2.6, -0.1], [`${C}blue`, 'we', 133, -2.6, 0.08], [`${C}black`, 'we', 148, -2.4],
  ['us/classc', 'we', 72.3, 1.35], ['us/coach-1', 'ew', 90.6, 1.5], ['us/coach-2', 'ee', 133.6, 1.5], ['us/classc', 'ee', 98.6, 1.35], ['us/classc', 'ww', 145, 1.35], ['us/foodtruck', 'we', 176.5, 1.4], ['us/golf', 'ww', 63.6, -3.2, 1.2],
];
/** The pieces of the venue file: [name, east, north, turned], placed by tools/venues.mjs. Above: [name, curb, metres north, metres from the curb onto the road, turned]. */
export const PIECES = [...curbed.map(([what, curb, n, off, turn = 0]) => { const [e, k] = beside(curb, n, off), [e1, k1] = beside(curb, n, off + 1); return [what, e, k, Math.atan2(e1 - e, k - k1) + turn]; }), ['circuit/loos', 45.5, 127, 1.2], ['circuit/loos', 47, 131.4, 1.2], ['circuit/loos', 61, 156, 1.2]];
const LONG = { 'us/coach-1': 5.2, 'us/coach-2': 5.2, 'us/classc': 3, 'us/foodtruck': 3.6, 'circuit/loos': 1.2 };

/** L: from traced metres to units. */
export function buildEvent(X, L) {
  const { T, main, rec, person } = X, rnd = mulberry(20130817), HALF = [22, 9.5], taken = [];
  const free = (x, z, r) => taken.every(([a, b, d]) => (a - x) ** 2 + (b - z) ** 2 > (d + r) ** 2), yawOf = (e, n) => -Math.atan2(-n, e); // of a direction on the map
  // cars
  X.parked = [];
  const park = (id, e, n, de, dn, turn, colour) => { const [x, z] = L(e, n), a = Math.atan2(-dn, de) + turn; parkCar(X, { id, x, y: z, z: elevAt(T, x, z), a, steer: (rnd() - 0.5) * 0.5, colour }, ...HALF); for (const u of [-14, 0, 14]) taken.push([x + Math.cos(a) * u, z + Math.sin(a) * u, 10]); };
  for (const [id, curb, n, off, turn, colour] of PARKED) { const [e, m, de, dn] = beside(curb, n, off); park(id, e, m, de, dn, turn, colour); }
  for (const [id, e, n, de, dn, colour] of OTHERS) park(id, e, n, de, dn, 0, colour);
  // closed trailers: a box on two axles with a drawbar, the wedge in front
  const trailer = (e, n, de, dn, long, colour, tall = 2.5) => {
    const [x, z] = L(e, n), yaw = yawOf(de, dn), c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c], h = long * M / 2, w = 1.24 * M, y0 = 5, y1 = y0 + tall * M, nose = h + 0.9 * M, box = (u, y, v, a, b, d, col, m) => { const p = P(u, y, v); main.box(p[0], p[1], p[2], a, b, d, col, m, yaw); };
    const held = long < 10 && capBeg(X), side = (a, b, col = colour, m = PLAIN) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nv = -(b[0] - a[0]) / l, N = [nx * c + nv * s, 0, -nx * s + nv * c]; main.quad(P(b[0], y0, b[1]), P(a[0], y0, a[1]), P(a[0], y1, a[1]), P(b[0], y1, b[1]), col, m, N.map(v => -v)); };
    const ring = [[-h, -w], [h, -w], [nose, 0], [h, w], [-h, w]]; ring.forEach((p, i) => side(p, ring[(i + 1) % 5]));
    main.quad(P(-h, y1, -w), P(-h, y1, w), P(h, y1, w), P(h, y1, -w), colour, PLAIN, [0, 1, 0]); main.tri(P(h, y1, -w), P(h, y1, w), P(nose, y1, 0), colour, PLAIN, [0, 1, 0]);
    for (const v of [-w, w]) { box(0, y0 + 0.4, v, 2 * h, 0.9, 0.5, GREY, METAL); box(0, y1 - 0.4, v, 2 * h, 0.8, 0.5, SILVER, METAL); for (const u of [-5.2, 4.2]) { const p = P(u - h * 0.12, 3.5, v * 0.93); box(u - h * 0.12, 3.5, v * 0.96, 7, 2.8, 2.6, [0.06, 0.06, 0.06], PLAIN); box(u - h * 0.12, 3.5, v * 0.96, 2.8, 7, 2.6, [0.06, 0.06, 0.06], PLAIN); box(u - h * 0.12, 3.5, v * 0.96, 5.4, 5.4, 2.7, [0.06, 0.06, 0.06], PLAIN); box(u - h * 0.12, 3.5, v, 3, 3, 2.4, SILVER, METAL); } box(h * 0.62, y0 + 9.6, v * 1.005, 8, 18, 0.35, SILVER, METAL); } // sills, wheels, the door
    box(-h - 0.1, (y0 + y1) / 2, 0, 0.3, tall * M - 2, 0.4, GREY, METAL); box(-h - 0.15, y0 + 1.6, w * 0.8, 0.3, 1.2, 1.6, [0.6, 0.05, 0.05], FLAT); box(-h - 0.15, y0 + 1.6, -w * 0.8, 0.3, 1.2, 1.6, [0.6, 0.05, 0.05], FLAT);
    box(nose + 5, 3.8, 0, 12, 1, 1.2, BLACK, METAL); box(nose + 8, 2, 1.4, 0.9, 4, 0.9, BLACK, METAL);
    if (held) capEnd(X, held, x, z, 'camper', yaw); else rec.b.push([x, z, h + 5, w, yaw]); for (let u = -h; u <= h; u += 10) { const p = P(u, 0, 0); taken.push([p[0], p[2], 13]); }
  };
  const towed = (curb, n, off, long, colour, tall) => { const [e, m, de, dn] = beside(curb, n, off); trailer(e, m, de, dn, long, colour, tall); };
  towed('ee', 69.5, 1.8, 7.3, WHITE, 2.6); towed('ew', 104, 1.7, 8.5, WHITE); towed('ee', 114.5, 1.7, 6.1, BLACK); towed('ww', 121, 1.8, 6.1, WHITE); towed('ew', 138.6, 1.7, 5.5, SILVER, 2.2); towed('ww', 165.5, 1.7, 6.1, GREY);
  trailer(-27, -26.6, 0.95, -0.31, 14.6, WHITE, 3); // the long white one before the waiting room, on photos of 2014 and 2015
  // wooden poles with three wires, west of Vernor and along 16th Street
  const WOOD = [0.33, 0.27, 0.21], line = (places, tall) => { let was; for (const [e, n, de, dn] of places) { const [x, z] = L(e, n), yaw = yawOf(-dn, de), c = Math.cos(yaw), s = -Math.sin(yaw), h = tall * M, y = elevAt(T, x, z); main.lathe([[1.5, -2], [0.95, h], [0, h]], 7, WOOD, PLAIN, x, 0, z); main.box(x, h - 6, z, 24, 1.1, 0.9, WOOD, PLAIN, yaw); rec.c.push([x, z, 1.8]);
    const now = [-11, 4.5, 11].map(v => { main.lathe([[0.45, h - 5.4], [0.45, h - 4], [0, h - 4]], 5, [0.3, 0.36, 0.34], METAL, x + c * v, 0, z + s * v); return [x + c * v, h - 4, z + s * v, y]; });
    if (was) now.forEach((b, i) => { const a = was[i], K = 10, P = t => { const u = a[0] + (b[0] - a[0]) * t, v = a[2] + (b[2] - a[2]) * t; return [u, a[1] + a[3] + (b[1] + b[3] - a[1] - a[3]) * t - 12 * 4 * t * (1 - t) - elevAt(T, u, v), v]; }; for (let k = 0; k < K; k++) { const p = P(k / K), q = P((k + 1) / K); main.quad(p, q, [q[0], q[1] + 0.3, q[2]], [p[0], p[1] + 0.3, p[2]], [0.08, 0.08, 0.09], FLAT, [0, 1, 0]); } }); // the wires sag by 1.2 m
    was = now; } };
  line([[-132, 6, -0.4, 0.9], [-122, -24, -0.35, 0.94], [-116.5, -56, -0.2, 0.98]], 10.5); line([[-84.5, 88, -0.37, 0.93], [-97.5, 121, -0.37, 0.93], [-110, 153, -0.37, 0.93], [-122.5, 184, -0.37, 0.93]], 10);
  for (const [what, e, n, a] of PIECES) { const [x, z] = L(e, n), l = (LONG[what] || 0) * M; for (let u = -l; u <= l; u += 8) taken.push([x + u * Math.cos(a), z - u * Math.sin(a), what.includes('canopy') ? 23 : what.startsWith('us/co') ? 46 : what.startsWith('us') ? 40 : 20]); }
  // people: behind the fences, at the ends of the park roads, among the cars
  const stand = (e, n, le, ln, near = 4.6, job) => { const [x, z] = L(e, n), y = X.ground.y(x, z); if (Number.isNaN(y) || !free(x, z, near)) return null; const q = L(le, ln); person(x, z, 0, -Math.atan2(q[1] - z, q[0] - x) + (rnd() - 0.5) * 0.7, false, job); taken.push([x, z, near - 2]); return X.people.at(-1); };
  const crowd = (a, b, count, from, to, look) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 0; k < count; k++) { const u = rnd() * l, v = from + (to - from) * rnd() ** 1.7; stand(a[0] + d[0] * u - d[1] * v, a[1] + d[1] * u + d[0] * v, ...look); } };
  crowd([-38, 41.5], [-26, 46.5], 24, 0.9, 5, [-10, 30]); crowd([-26, 46.5], [-10, 58.5], 34, 0.9, 5, [0, 30]); crowd([-8, 59.5], [10.5, 57.5], 58, 1, 9, [5, 35]); // behind the bend around the garden
  crowd([13, 55.8], [31, 54.5], 26, 0.9, 5, [22, 30]); crowd([31, 54.5], [41.5, 66], 18, 0.9, 4, [40, 20]); crowd([42.5, 60], [53, 57], 24, 1, 7, [40, 20]);
  crowd([-53, 63], [-66, 92], 30, -5, -0.9, [-72, 55]); crowd([-99.8, 18], [-88, 68], 30, 0.9, 5, [-75, 45]); crowd([50, 42], [55, 26], 14, 0.5, 5, [30, 30]);
  for (let k = 0; k < 95; k++) { const curb = ['ww', 'we', 'ww', 'we', 'ew', 'ee'][k % 6], n = 66 + rnd() * 98, [e, m] = beside(curb, n, rnd() < 0.55 ? -0.6 - rnd() * 3 : 3.2 + rnd() * 3), q = beside(curb, n + (rnd() - 0.5) * 8, 1.5); stand(e, m, q[0], q[1]); }
  // marshals, a photographer, crew, medic and guard
  [[-46.5, 38.6, -58, 40], [-24.5, 21.6, -40, 20], [10, 39.4, 5, 50], [29.5, 28.4, 40, 36], [47.5, 12, 55, 5], [-64.6, 37, -55, 45], [-89.6, 60, -80, 60], [-10, 1.8, -20, 8], [23, -7, 10, 2], [60.5, -6, 50, 5], [-50, -5, -40, 8]].forEach(([e, n, le, ln], k) => stand(e, n, le, ln, 3, ['marshal', 'post', 'marshal', 'post', 'photo', 'marshal', 'crew', 'crew', 'medic', 'marshal', 'guard'][k]));
}
