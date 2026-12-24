// The minimap: the whole track with north up ("north"), turned with the car ("rotate"), or close up with the road ahead in blue ("follow").
import { PLAN } from '../physics/surface-lab.js';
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

/** Which kind to draw. auto: follow on hills and very long tracks. */
export function mapMode(mode, T, size) {
  if (['north', 'rotate', 'follow', 'off'].includes(mode)) return mode;
  return T.elev || T.theme === 'touge' || size > 9000 ? 'follow' : 'north';
}

export function createMinimap(canvas) {
  const g = canvas.getContext('2d');
  let T, lines, mode = 'off', picture, x0, y0, scale, reach, px, dots, last = 0;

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
  /** The whole track, drawn once. */
  function paint(size) {
    picture = document.createElement('canvas');
    picture.width = picture.height = PICTURE;
    const c = picture.getContext('2d'), u = size / PICTURE, w = Math.max(10 * u, T.width);
    c.scale(1 / u, 1 / u);
    c.translate(-x0, -y0);
    if (T.area) { c.fillStyle = '#3a4150'; c.strokeStyle = '#e9eef7'; c.lineWidth = 8 * u; c.beginPath(); c.rect(T.area.x0, T.area.z0, T.area.x1 - T.area.x0, T.area.z1 - T.area.z0); c.stroke(); c.fill(); }
    roads(c, lines, [['rgba(0,0,0,.55)', w + 10 * u], ['#e9eef7', w + 4 * u], ['#3a4150', w]]);
    if (T.park) lab(c, w);
    T.park?.trails.forEach((t, i) => roads(c, [lines[i]], [[t.colour, w * 0.7]]));
    ends(c, T.width / 2 + 12, Math.max(5 * u, w * 0.45));
  }
  function frame() {
    g.beginPath();
    if (mode === 'rotate') g.arc(px / 2, px / 2, px / 2 - 1, 0, Math.PI * 2); else g.roundRect(1, 1, px - 2, px - 2, px * 0.14);
  }
  return {
    /** track: sim.track. small: on a phone. */
    start(track, { mode: wish, small }) {
      T = track;
      canvas.hidden = !T || T.pad || T.dragStrip || wish === 'off';
      if (canvas.hidden) { mode = 'off'; return; }
      lines = linesOf(T);
      const A = T.area, all = [...lines.flat(), ...(A ? [[A.x0, A.z0], [A.x1, A.z1]] : [])], pad = T.width * 0.8, [xs, ys] = [0, 1].map(j => all.reduce(([a, b], p) => [Math.min(a, p[j]), Math.max(b, p[j])], [Infinity, -Infinity]));
      const size = Math.max(xs[1] - xs[0], ys[1] - ys[0]) + pad * 2;
      x0 = (xs[0] + xs[1] - size) / 2;
      y0 = (ys[0] + ys[1] - size) / 2;
      mode = mapMode(wish, T, size);
      if (mode !== 'follow') paint(size);
      dots = Math.min(2, window.devicePixelRatio || 1);
      px = Math.round((small ? 84 : 176) * dots);
      canvas.width = canvas.height = px;
      scale = px / size;
      reach = undefined;
      last = 0;
    },
    /** dots: [{ x, y, colour }], ghost: { x, y } or null, view: the camera's heading. */
    draw(state, { dots: others = [], ghost, view = state.a }) {
      const now = performance.now();
      if (mode === 'off' || now - last < EVERY) return;
      last = now;
      const { x, y, a } = state;
      let k = scale;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, px, px);
      g.save();
      frame();
      g.clip();
      g.fillStyle = 'rgba(6,12,24,.64)';
      g.fillRect(0, 0, px, px);
      if (mode === 'follow') { // the car sits low, so most of the map is the road ahead
        const want = clamp(650 + Math.hypot(state.vx, state.vy) * 2.4, 650, 2800);
        reach = reach ? reach + (want - reach) * 0.08 : want;
        k = px * 0.6 / reach;
        g.translate(px / 2, px * 0.7);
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
      if (mode === 'follow') {
        const near = lines.flatMap(line => { // only the parts that can be seen
          const parts = [];
          let part;
          for (const p of line) { if (Math.hypot(p[0] - x, p[1] - y) < reach * 1.7) (part ||= parts[parts.push([]) - 1]).push(p); else part = undefined; }
          return parts;
        });
        const w = Math.max(T.width, 7 * u), n = T.pts.length, from = nearest(T, x, y), count = Math.ceil(reach * 1.25 / Math.max(1, T.len / n));
        roads(g, near, [['rgba(0,0,0,.6)', w + 6 * u], ['#59627a', w + 2.5 * u], ['#323949', w]]);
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
      frame();
      g.lineWidth = 1.5 * dots;
      g.strokeStyle = 'rgba(80,130,220,.55)';
      g.stroke();
    },
  };
}
