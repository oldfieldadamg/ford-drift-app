// Where the curbs are that a wheel can rattle over: the same strips that the picture draws (world/build/road.js, raceway.js, venue.js). They are only felt (feel/effects.js); the car drives over them as over asphalt.
import { pairs } from './circuit.js';
import { V4PU } from './drivetrain.js';
import { roadQuery } from './track.js';

const WIDE = 15, BEND = 1 / 1100; // as buildRoads() draws them: beside the inside of every bend that is tighter than this
const LOW = 0.32 / V4PU, PAINTED = 6, CELL = 60; // width of the concrete ones of a raceway and of those traced on Ebisu Minami; size of the squares they are looked up in

/** Has this track curbs beside its bends? Streets, mountain roads, dirt and proving grounds have none; Grange's are flat paint. */
const inBends = T => !T.pad && !T.dem && !T.endless && !T.cruise && T.surf !== 'dirt' && (T.circuit ? !T.circuit.core && !T.circuit.grounds : !T.survey);

/** Traced ones, as lines with a width, in squares: { at(x, y) } */
function traced(lines, wide) {
  const cells = new Map(), key = (i, j) => `${i},${j}`, r = wide / 2;
  for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]], span = k => [Math.floor((Math.min(a[k], b[k]) - r) / CELL), Math.floor((Math.max(a[k], b[k]) + r) / CELL)], [x0, x1] = span(0), [y0, y1] = span(1);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = key(x, y); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([a, b]); }
  }
  return (x, y) => (cells.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) || []).some(([a, b]) => {
    const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1)));
    return Math.hypot(a[0] + u * t - x, a[1] + v * t - y) <= r;
  });
}

function beside(T) {
  const hw = T.width / 2;
  return (x, y) => {
    const { d, md, mi } = roadQuery(null, T, x, y, Infinity);
    if (md < hw - 2 || md > hw + WIDE + 2 || d < md) return false; // d < md: another road is nearer, and no curb is drawn where roads meet
    const p = T.pts[mi], n = T.nrm[mi], side = (x - p[0]) * n[0] + (y - p[1]) * n[1], k = T.kap[mi];
    return Math.abs(k) > BEND && k * side > 0 && Math.abs(side) >= hw && Math.abs(side) <= hw + WIDE;
  };
}

/** Is there a curb under this point? T: a track that is ready to drive on. */
export function onCurb(T, x, y) {
  if (!T?.pts) return false;
  if (T.curbs?.of !== T.pts) {
    const low = T.circuit?.site?.curbs, painted = T.venue?.kerbs;
    T.curbs = { of: T.pts, at: low?.length ? traced(low.map(pairs), LOW) : painted?.length ? traced(painted, PAINTED) : inBends(T) ? beside(T) : () => false };
  }
  return T.curbs.at(x, y);
}
