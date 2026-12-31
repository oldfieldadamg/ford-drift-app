// The minimap: close up with the road ahead in blue ("follow", the default), the whole track with north up ("north"), or turned with the car ("rotate").
import { PLAN } from '../physics/surface-lab.js';
import { isFinished } from '../physics/trip.js';
import { clamp } from '../physics/util.js';

const PICTURE = 512, EVERY = 40; // milliseconds between two drawings
const rgb = c => `rgb(${c.map(v => Math.round(v * 255)).join()})`;

/** The road as lines: the track, then its shortcuts. */
const linesOf = T => [T.open ? T.pts : [...T.pts, T.pts[0]], ...(T.br || []).map(b => b.pts || b).filter(l => Array.isArray(l) && Array.isArray(l[0]))];

function nearest(T, x, y) {
  let best = Infinity, at = 0;
  T.pts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < best) { best = d; at = i; } });
  return at;
}

/** Which kind to draw. */
export const mapMode = mode => (['north', 'rotate', 'off'].includes(mode) ? mode : 'follow');

/** The close-up map. ahead: how far it reaches, more the faster the car goes, in game units. at: where the car sits, as shares of the map: away from where it is going, which in a slide is not where it points, so that most of the map shows what comes next. view: the heading that is up. */
export function framing({ vx, vy }, view) {
  const speed = Math.hypot(vx, vy), turn = Math.atan2(vy, vx) - view, k = 0.14 * clamp(speed / 270, 0, 1); // all of it from 60 mph on
  return { ahead: clamp(650 + speed * 2.4, 650, 2800), at: [0.5 - Math.sin(turn) * k, 0.58 + Math.cos(turn) * k] };
}

export function createMinimap(canvas) {
  const g = canvas.getContext('2d');
  let T, lines, mode = 'off', picture, grounds, x0, y0, scale, reach, at, px, dots, last = 0;

  const trace = (c, line) => { c.beginPath(); line.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  function across(c, i, half, colour, wide) { // a line over the road
    const p = T.pts[i], n = T.nrm[i];
    trace(c, [[p[0] + n[0] * half, p[1] + n[1] * half], [p[0] - n[0] * half, p[1] - n[1] * half]]);
    c.strokeStyle = colour;
    c.lineWidth = wide;
    c.stroke();
  }
  function ends(c, half, wide) {
    across(c, 4, half, '#ffffff', wide);
    if (T.open) across(c, T.pts.length - 6, half, '#ffd21f', wide);
  }
  function roads(c, list, looks) {
    c.lineJoin = c.lineCap = 'round';
    for (const [colour, wide] of looks) for (const line of list) { trace(c, line); c.strokeStyle = colour; c.lineWidth = wide; c.stroke(); }
  }
  /** The Surface Lab of the park: its road and its strips in their colours. */
  function lab(c, wide) {
    const M = 10.17;
    roads(c, [PLAN.road.map(p => p.map(v => v * M))], [['#e9eef7', wide * 0.5], ['#59627a', wide * 0.32]]);
    for (const [x, z, colour, long, wide] of PLAN.strips) { c.fillStyle = colour; c.fillRect(x * M, z * M, long * M, wide * M); }
  }
  function pad(c, u) { // the asphalt of an open test pad
    const A = T.area;
    c.fillStyle = '#3a4150';
    c.strokeStyle = '#e9eef7';
    c.lineWidth = 8 * u;
    c.beginPath();
    c.rect(A.x0, A.z0, A.x1 - A.x0, A.z1 - A.z0);
    c.stroke();
    c.fill();
  }
  /** All the asphalt of a proving ground, so that its crossovers show: one pixel for each 2 m, from the map of its edges. */
  function paved() {
    const { nx, nz, d } = T.survey.grid, all = Object.assign(document.createElement('canvas'), { width: nx, height: nz }), c = all.getContext('2d'), p = c.createImageData(nx, nz);
    for (let i = 0; i < d.length; i++) p.data.set([205, 214, 232, clamp(60 - d[i] * 6, 0, 115)], i * 4);
    c.putImageData(p, 0, 0);
    return all;
  }
  const ground = c => { if (!grounds) return; const { x0, z0, G, nx, nz } = T.survey.grid; c.drawImage(grounds, x0 - G / 2, z0 - G / 2, nx * G, nz * G); };
  /** The whole track, drawn once. */
  function paint(size) {
    picture = document.createElement('canvas');
    picture.width = picture.height = PICTURE;
    const c = picture.getContext('2d'), u = size / PICTURE, w = Math.max(10 * u, T.width);
    c.scale(1 / u, 1 / u);
    c.translate(-x0, -y0);
    if (T.area) pad(c, u);
    ground(c);
    roads(c, lines, [['rgba(0,0,0,.5)', 20 * u], ['#ffffff', 12 * u]]);
    if (T.park) lab(c, w);
    T.park?.trails.forEach((t, i) => roads(c, [lines[i]], [[t.colour, w * 0.7]]));
    ends(c, T.width / 2 + 12, Math.max(5 * u, w * 0.45));
  }
  return {
    /** track: sim.track. small: on a phone. */
    start(track, { mode: wish, small }) {
      T = track;
      canvas.hidden = !T || T.pad || T.endless && !T.endless.way && !T.endless.ways || T.dragStrip || wish === 'off';
      if (canvas.hidden) { mode = 'off'; return; }
      lines = linesOf(T);
      grounds = T.circuit?.grounds && T.survey.grid ? paved() : undefined;
      const A = T.area, all = [...lines.flat(), ...(A ? [[A.x0, A.z0], [A.x1, A.z1]] : [])], pad = T.width * 0.8, [xs, ys] = [0, 1].map(j => all.reduce(([a, b], p) => [Math.min(a, p[j]), Math.max(b, p[j])], [Infinity, -Infinity]));
      const size = Math.max(xs[1] - xs[0], ys[1] - ys[0]) + pad * 2;
      x0 = (xs[0] + xs[1] - size) / 2;
      y0 = (ys[0] + ys[1] - size) / 2;
      mode = T.endless ? 'follow' : mapMode(wish); // the whole of a trail without an end cannot be shown
      if (mode !== 'follow') paint(size);
      dots = Math.min(2, window.devicePixelRatio || 1);
      px = Math.round((small ? 84 : 176) * dots);
      canvas.width = canvas.height = px;
      canvas.classList.toggle('cut', mode !== 'north'); // the road goes on past the edge, so it fades there
      scale = px / size;
      reach = at = undefined;
      last = 0;
    },
    /** dots: [{ x, y, colour }], ghost: { x, y } or null, roam: what was found in the Rockies, view: the camera's heading. */
    draw(state, { dots: others = [], ghost, roam, view = state.a }) {
      const now = performance.now();
      if (mode === 'off' || now - last < EVERY) return;
      last = now;
      const { x, y, a } = state;
      let k = scale;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, px, px);
      g.save();
      if (mode === 'follow') {
        const want = framing(state, view);
        reach = reach ? reach + (want.ahead - reach) * 0.08 : want.ahead;
        at = at ? at.map((v, i) => v + (want.at[i] - v) * 0.15) : want.at;
        k = px * 0.6 / reach;
        g.translate(px * at[0], px * at[1]);
        g.rotate(-Math.PI / 2 - view);
        g.scale(k, k);
        g.translate(-x, -y);
      } else if (mode === 'rotate') {
        k *= 2.2;
        g.translate(px / 2, px / 2);
        g.rotate(-Math.PI / 2 - a);
        g.scale(k, k);
        g.translate(-x, -y);
      } else { g.scale(k, k); g.translate(-x0, -y0); }
      const u = 1 / k; // one pixel of the map in game units
      if (T.endless?.ways) { // the Rockies: trails that wait to be found are dashed, then white, and green when all of it was driven
        const found = roam?.found || {}, w = 3.2 * dots * u, all = T.endless.ways(x, y, reach * 1.7);
        for (const { trail, line } of all) { const known = Object.hasOwn(found, trail.key), done = known && isFinished(found[trail.key]); g.setLineDash(known ? [] : [2.2 * w, 2 * w]); if (known) roads(g, [line], [['rgba(0,0,0,.5)', w + 5 * u]]); roads(g, [line], [[done ? '#7fe08a' : known ? '#ffffff' : 'rgba(255,214,120,.85)', w]]); }
        g.setLineDash([]);
      } else if (T.endless) roads(g, [T.endless.way(x, y, reach * 1.7)], [['rgba(0,0,0,.5)', 3.5 * dots * u + 5 * u], ['#ffffff', 3.5 * dots * u]]);
      else if (mode === 'follow') {
        const near = lines.flatMap(line => { // only the parts that can be seen
          const parts = [];
          let part;
          for (const p of line) { if (Math.hypot(p[0] - x, p[1] - y) < reach * 1.7) (part ||= parts[parts.push([]) - 1]).push(p); else part = undefined; }
          return parts;
        });
        const w = Math.max(T.width * 0.5, 3.5 * dots * u), n = T.pts.length, from = nearest(T, x, y), count = Math.ceil(reach * 1.25 / Math.max(1, T.len / n));
        if (T.area) pad(g, u / 4);
        ground(g);
        roads(g, near, [['rgba(0,0,0,.5)', w + 5 * u], ['#ffffff', w]]);
        if (T.park) lab(g, w);
        if (T.park) T.park.trails.forEach((t, i) => roads(g, [lines[i]], [[t.colour, Math.max(T.width * 0.42, 3 * u)]])); // each trail in the colour of its posts
        else roads(g, [Array.from({ length: count }, (_, i) => T.pts[T.open ? Math.min(n - 1, from + i) : (from + i) % n])], [['rgba(120,190,255,.95)', Math.max(T.width * 0.42, 3 * u)]]);
        ends(g, T.width / 2 + 10 * u, 4 * u);
      } else g.drawImage(picture, x0, y0, px / scale, px / scale);
      const dot = (p, colour, r) => { g.beginPath(); g.arc(p.x, p.y, r * u, 0, Math.PI * 2); g.fillStyle = colour; g.fill(); g.lineWidth = 1.5 * u; g.strokeStyle = 'rgba(0,0,0,.8)'; g.stroke(); };
      if (ghost) dot(ghost, 'rgba(160,220,255,.6)', 3.5 * dots);
      for (const o of others) dot(o, rgb(o.colour), 4.2 * dots);
      const s = 7 * dots * u;
      g.translate(x, y);
      g.rotate(a);
      trace(g, [[s * 1.3, 0], [-s * 0.9, s * 0.85], [-s * 0.45, 0], [-s * 0.9, -s * 0.85]]);
      g.closePath();
      g.fillStyle = '#ffc83d';
      g.fill();
      g.lineWidth = 1.6 * u;
      g.strokeStyle = '#000';
      g.stroke();
      g.restore();
      if (mode === 'follow') { // 100 m
        const long = 1000 * k, right = px - 10 * dots, low = px - 9 * dots;
        if (long > 12 && long < px * 0.6) {
          g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.75)';
          g.lineWidth = 1.5 * dots;
          trace(g, [[right - long, low], [right, low]]);
          g.stroke();
          g.font = `${9 * dots}px sans-serif`;
          g.textAlign = 'right';
          g.fillText('100 m', right, low - 4 * dots);
        }
      }
    },
  };
}
