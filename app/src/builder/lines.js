// Geometry of the drawing, 900 x 600: fitting lines into it, making points to drag, finding what was tapped.
import { spline, splineOpen, splineX, trkLen, trkRes } from '../physics/track-gen.js';
import { clamp } from '../physics/util.js';

export const SIZE = [900, 600];
export const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const tenth = p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

/** A function that brings any coordinates into the drawing. */
export function fitInto(points) {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [x, y] of points) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const s = Math.min(820 / Math.max(x1 - x0, 1e-9), 520 / Math.max(y1 - y0, 1e-9));
  return ([x, y]) => [450 + (x - (x0 + x1) / 2) * s, 300 + (y - (y0 + y1) / 2) * s];
}
/** A dense line as evenly spaced points that can be dragged. */
export function toHandles(line, open) {
  if (line.length < 2) return line.slice();
  const long = trkLen(line, open), n = clamp(Math.round(long / 52), open ? 3 : 6, 100);
  return trkRes(line, long / n, open).map(tenth);
}
/** The curve through points. */
export const curve = (points, closed) => (points.length < 3 ? points.slice() : closed ? spline(points) : splineOpen(points));

/** The place on a line that is nearest to p: { p, d }, or null. */
export function onLine(line, p) {
  let best = null, d = Infinity;
  for (const c of line) { const e = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2; if (e < d) { d = e; best = c; } }
  return best && { p: [best[0], best[1]], d: Math.sqrt(d) };
}
/** The point nearest to p within r: { b, i }, b: number of the route, -1 for the road. Points close together catch less, so the line between them can still be tapped. */
export function hitPoint({ pts, branches }, p, r) {
  let best = null, least = Infinity;
  [...branches, pts].forEach((list, n) => list.forEach((q, i) => {
    const d = far(q, p), next = Math.min(...[list[i - 1], list[i + 1]].filter(Boolean).map(o => far(o, q)), 1e9);
    if (d < Math.max(6, Math.min(r, next * 0.34)) && d < least) { least = d; best = { b: n === branches.length ? -1 : n, i }; }
  }));
  return best;
}
/** The line that was tapped: { b, seg }, a new point goes after point seg. */
export function hitLine({ pts, branches, closed, open }, p, r) {
  let best = null, least = Infinity;
  const look = (list, loop, b) => {
    if (list.length < 2) return;
    const X = splineX(list.length >= 3 ? list : list.concat([list.at(-1)]), !loop);
    let near = r * r, at = -1;
    X.pts.forEach((q, k) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < near) { near = d; at = k; } });
    if (at >= 0 && near < least) { least = near; best = { b, seg: Math.min(X.seg[at], list.length - (loop ? 1 : 2)) }; }
  };
  if (closed) look(pts, !open, -1);
  branches.forEach((b, i) => look(b, false, i));
  return best;
}
