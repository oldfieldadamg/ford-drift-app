// Ground measured from the air: real heights on a fine grid along the road and a coarse one around it, and where the asphalt ends.
// The road is not levelled: its slope and camber are the measured ones, for the tyres and for the picture alike.
import { clamp } from './util.js';

const numbers = (text, Type) => { const s = atob(text), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Type(u.buffer); };

/** A grid from the file: { x0, z0, G: size of a cell, nx, nz, d }. height = base + step * d. steps: d only says how much higher each point is than the one before it, and the first of a row than the one above; 2: in two bytes, for cliffs. */
export function readGrid({ d, base = 0, step = 1, steps, ...grid }) {
  if (steps) {
    const by = numbers(d, steps > 1 ? Int16Array : Int8Array), h = new Float32Array(by.length), { nx } = grid;
    for (let i = 0, all = 0, first = 0; i < h.length; i++) { all = i % nx ? all + by[i] : first += by[i]; h[i] = base + step * all; }
    return { ...grid, h };
  }
  const from = numbers(d, Int16Array), h = new Float32Array(from.length);
  for (let i = 0; i < h.length; i++) h[i] = base + step * from[i];
  return { ...grid, h };
}

/** Height between the points without edges (quadratic B-spline): with straight lines a wheel would feel a kink every metre. */
export function smoothAt({ x0, z0, G, nx, nz, h }, x, z) {
  const fx = clamp((x - x0) / G, 1, nx - 2), fz = clamp((z - z0) / G, 1, nz - 2), i = Math.min(nx - 2, Math.round(fx)), j = Math.min(nz - 2, Math.round(fz)), u = fx - i, v = fz - j;
  const a0 = (0.5 - u) ** 2 / 2, a1 = 0.75 - u * u, a2 = (0.5 + u) ** 2 / 2, k = j * nx + i;
  const row = q => h[q - 1] * a0 + h[q] * a1 + h[q + 1] * a2;
  return row(k - nx) * (0.5 - v) ** 2 / 2 + row(k) * (0.75 - v * v) + row(k + nx) * (0.5 + v) ** 2 / 2;
}

const inside = ({ x0, z0, G, nx, nz }, x, z) => Math.min(x - x0, z - z0, x0 + (nx - 1) * G - x, z0 + (nz - 1) * G - z);

/** T.survey: { fine, wide, far } as in the file, from the finest to the widest (far: may be missing), over: what comes on top of wide near the road of a circuit (tools/circuits/), 0 elsewhere, also: more fine ones, for other places, and edge: { x0, z0, G, nx, nz, d }, how far each point is from the edge of the asphalt, in 1/10 m (or steps of `step` units), minus on the asphalt. Returns what terrain.js wants as T.elev. */
export function surveyElev(T) {
  const [fine, wide, far] = ['fine', 'wide', 'far'].map(name => T.survey[name] && readGrid(T.survey[name]));
  const within = (grid, over, around) => (x, z) => { // over: this far inside its border a grid gives way to the wider one
    const near = inside(grid, x, z);
    if (near <= 0) return around(x, z);
    if (near >= over) return smoothAt(grid, x, z);
    const k = near / over;
    return smoothAt(grid, x, z) * k + around(x, z) * (1 - k);
  };
  const over = T.survey.over && readGrid(T.survey.over), low = far ? within(wide, 4 * wide.G, (x, z) => smoothAt(far, x, z)) : (x, z) => smoothAt(wide, x, z), hills = over ? (x, z) => low(x, z) + (inside(over, x, z) > 0 ? smoothAt(over, x, z) : 0) : low;
  if (!fine) return { f: hills, raw: hills, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 };
  const f = [fine, ...(T.survey.also || []).map(readGrid)].reduce((around, grid) => within(grid, 4 * grid.G, around), hills);
  return { f, raw: f, x0: 0, z0: 0, G: 16, nx: 0, nz: 0 };
}

/** Distance to the edge of the asphalt in game units, minus on it. Infinity where it is too far to be on the map. T.survey.exact: a formula for it instead of a map (proving.js). */
export function edgeAt(T, x, z) {
  return T.survey.exact ? T.survey.exact(x, z) : mapEdge(T, x, z);
}
/** The same, always from the map in T.survey.edge. */
export function mapEdge(T, x, z) {
  const E = T.survey.grid ||= { ...T.survey.edge, d: numbers(T.survey.edge.d, Int8Array) };
  const fx = (x - E.x0) / E.G, fz = (z - E.z0) / E.G, i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= E.nx - 1 || j >= E.nz - 1) return Infinity;
  const u = fx - i, v = fz - j, k = j * E.nx + i, d = E.d, s = (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + E.nx] * (1 - u) + d[k + E.nx + 1] * u) * v;
  return s > 125 ? Infinity : s * (E.step || 1.017);
}

/** How hard the ground presses on each wheel against standing still: less over a crest, more in a dip and where a slope catches a wheel. For tarmac, where the tyres work out the weight shift of driving themselves. */
export const pressOf = c => (c.wheels && !c.air ? c.wheels.map(w => clamp(+w.load || 0, 0, 2)) : null);
export const pressMean = c => { const p = pressOf(c); return p ? (p[0] + p[1] + p[2] + p[3]) / 4 : 1; };
