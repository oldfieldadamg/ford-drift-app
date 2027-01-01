// More parts for wheels: a flat star with sharp edges, raised bars, beads along an edge, and caps with a picture. No three.js here. Millimetres as in kit.js.
import { TAU, filled, rounded } from './kit.js';

const { sin, cos, tan, hypot, atan2, sqrt, max, min, abs, ceil } = Math;

/**
 * The machined face of a wheel: a flat star of n tapering spokes around the hub, made once for a share of the circle and turned and mirrored from there.
 * top: skin of its face, side: of its walls. unit: that share, from 0 to this angle, both of whose ends are lines of symmetry. first: where a spoke points, inside it or at its ends. r0: of the hole in the middle. r1: where the spokes end. wide: [half a spoke's width at the axle, how much less for each mm out].
 * valley: radius of the corner between two spokes. holes: round holes on the two lines: [{ a: 0 or unit, r, q: radius }]. h: height of the face. drop: of its walls. ends: whether the spokes' ends have a wall. turned: angle of the line 0.
 */
export function star(top, side, { n, unit, first = 0, r0, r1, wide: [w0, less], valley, holes = [], h, drop, draft = 0.03, ends = false, turned = 0, step = 5, Skin }) {
  const part = TAU / n, half = part / 2, low = Math.floor(-first / part) - 1, wt = w0 - less * r1, xt = sqrt(r1 * r1 - wt * wt), xv = w0 / (tan(half) + less), line = []; // around the whole star: tip, corner, valley, corner, tip
  for (let k = low; k <= ceil((unit - first) / part) + 1; k++) {
    const a = first + k * part, to = (x, y, q) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), q], arc = atan2(wt, xt);
    line.push(to(xv, -xv * tan(half), valley), to(xt, -wt, 0.01));
    for (const t of [-0.5, 0, 0.5]) line.push(to(r1 * cos(t * arc), r1 * sin(t * arc), 0.01));
    line.push(to(xt, wt, 0.01));
  }
  const dense = rounded(line, step).map(([x, y]) => ({ x, y, a: atan2(y, x), r: hypot(x, y) }));
  for (let k = 1; k < dense.length; k++) while (dense[k].a < dense[k - 1].a - 3) dense[k].a += TAU;
  const off = TAU * Math.round((first + (low - 0.5) * part - dense[0].a) / TAU); // the angles go on from the first spoke's
  for (const p of dense) p.a += off;
  const cut = a => { const k = dense.findIndex((p, i) => i > 0 && p.a >= a && dense[i - 1].a < a), [p, q] = [dense[k - 1], dense[k]], c = p.x * q.y - p.y * q.x, r = c / (cos(a) * (q.y - p.y) - sin(a) * (q.x - p.x)); return { x: r * cos(a), y: r * sin(a), r, a }; };
  let edge = [cut(0), ...dense.filter(p => p.a > 1e-4 && p.a < unit - 1e-4), cut(unit)];
  /** The way out along one of the two lines, around a hole on it: points as if the line were x and the star lay above it. */
  const way = (hole, end) => {
    const out = [[r0, 0]], go = x => { const m = ceil((x - out.at(-1)[0]) / (step * 2)), from = out.at(-1)[0]; for (let k = 1; k <= m; k++) out.push([from + (x - from) * k / m, 0]); };
    if (!hole) { go(end.r); return out; }
    go(hole.r - hole.q);
    const bitten = end.r < hole.r + hole.q, from = a => hypot(...(([x, y]) => [x - hole.r, y])(a)), local = p => (hole.a ? [p.r * cos(unit - p.a), p.r * sin(unit - p.a)] : [p.x, p.y]);
    let stop = 0.02;
    if (bitten) { // the hole cuts through the edge between two spokes
      const list = hole.a ? [...edge].reverse() : edge, k = list.findIndex(p => from(local(p)) > hole.q), [a, b] = [local(list[k - 1]), local(list[k])], da = from(a), db = from(b), t = (hole.q - da) / (db - da), at = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const rest = list.slice(k);
      edge = hole.a ? rest.reverse() : rest;
      stop = atan2(at[1], at[0] - hole.r);
    }
    for (let k = 1; k < 14; k++) { const t = Math.PI + (stop - Math.PI) * k / 13; out.push([hole.r + hole.q * cos(t), max(0, hole.q * sin(t))]); }
    if (!bitten) { out.pop(); out.push([hole.r + hole.q, 0]); go(end.r); out.pop(); }
    return out;
  };
  const ends2 = [cut(0), cut(unit)], near = way(holes.find(o => !o.a), ends2[0]), high = way(holes.find(o => o.a), ends2[1]).map(([x, y]) => { const r = hypot(x, y), a = unit - atan2(y, x); return [r * cos(a), r * sin(a)]; });
  const inner = [], m = max(2, ceil(r0 * unit / step));
  for (let k = m - 1; k > 0; k--) inner.push([r0 * cos(unit * k / m), r0 * sin(unit * k / m)]);
  const same = (p, q) => hypot(p[0] - q[0], p[1] - q[1]) < 0.03, outline = [...near, ...edge.map(p => [p.x, p.y]), ...high.reverse(), ...inner].filter((p, k, l) => !same(p, l.at(k - 1)));
  const face = new Skin(), walls = new Skin(), { points, tris } = filled(outline);
  for (const [x, y] of points) { face.p.push(x, y, h); face.n.push(0, 0, 1); }
  face.i.push(...tris);
  const at = edge.map(p => [p.x, p.y]), runs = [[]]; // walls: a new run at every sharp corner
  at.forEach((p, k) => {
    runs.at(-1).push(p);
    if (k === 0 || k === at.length - 1) return;
    const [a, b] = [at[k - 1], at[k + 1]], turn = abs(atan2((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])));
    if (turn > 0.6) runs.push([p]);
  });
  for (const run of runs) {
    if (run.length < 2 || !ends && run.every(p => hypot(...p) > r1 - 0.6)) continue;
    walls.sheet(run.map((p, k) => { const a = run[max(0, k - 1)], b = run[min(run.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; return [[0, 0], [0.5, 0.7], [0.5 + drop * draft, drop]].map(([out, down]) => [p[0] + nx * out, p[1] + ny * out, h - down]); }), { flip: true });
  }
  const turns = Math.round(TAU / unit / 2);
  for (let k = 0; k < turns; k++) for (const mirror of [false, true]) { top.add(face, turned + k * 2 * unit, mirror); side.add(walls, turned + k * 2 * unit, mirror); }
}

/** A raised bar with a flat top and steep sides between two points [x, y, height]. w0, w1: half its width at both ends. drop: how far its sides go down, and how far they spread there. ends: whether it is closed at the first end. turned: around the axle. */
export function bar(skin, a, b, { w0, w1 = w0, drop, spread = drop * 0.25, soft = 0.9, turned = 0, side = skin }) {
  const l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, c = cos(turned), s = sin(turned), tip = hypot(spread, drop), lean = [drop / tip, spread / tip];
  const row = (p, w) => [[w + spread, -drop], [w, -soft], [w - soft, 0], [soft - w, 0], [-w, -soft], [-w - spread, -drop]].map(([v, up]) => { const x = p[0] - uy * v, y = p[1] + ux * v; return [x * c - y * s, x * s + y * c, p[2] + up]; });
  const rows = [row(a, w0), row(b, w1)], out = [-(uy * c + ux * s), ux * c - uy * s], dir = [[...out.map(v => v * lean[0]), lean[1]], [0, 0, 1], [...out.map(v => -v * lean[0]), lean[1]]]; // light falls on its faces as if they were flat
  const normal = k => dir[k < 2 ? 0 : k < 4 ? 1 : 2];
  skin.sheet(rows.map(r => r.slice(1, 5)), { flip: true, fix: (m, r, k) => normal(k + 1) });
  side.sheet(rows.map(r => r.slice(0, 2)), { flip: true, fix: () => dir[0] });
  side.sheet(rows.map(r => r.slice(4, 6)), { flip: true, fix: () => dir[2] });
  const [foot] = rows; // its end
  side.sheet([foot.slice(0, 3), foot.slice(3).reverse()]);
}

/** A raised round edge along a line [[x, y], ...]. up: height of its foot at a point. */
export function bead(skin, line, { w, high, up, turned = 0, mirror = false, Skin }) {
  const one = new Skin();
  one.sheet(line.map((p, k) => { const a = line[max(0, k - 1)], b = line[min(line.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; return [[-w, -1], [-w * 0.8, high * 0.55], [-w * 0.3, high], [w * 0.3, high], [w * 0.8, high * 0.55], [w, -1]].map(([v, h]) => { const x = p[0] + nx * v, y = p[1] + ny * v; return [x, y, up(x, y) + h]; }); }));
  skin.add(one, turned, mirror);
}

/** A round picture, lying flat in the middle. */
export function badge(skin, { r, h, seg }) {
  skin.sheet(Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * TAU; return [0.01, r].map(q => [q * cos(a), q * sin(a), h]); }), { flip: true, fix: () => [0, 0, 1], uv: (k, t) => { const a = k / seg * TAU; return [0.5 + 0.5 * t * cos(a), 0.5 + 0.5 * t * sin(a)]; } });
}
