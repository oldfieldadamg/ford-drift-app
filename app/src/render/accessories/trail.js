// What goes under a truck: sliders and skid plates, as shapes that follow truck-mounts.js. Sizes of real ones, with sources, in docs/accessories.md.
import { sliders as tubesOf } from '../../physics/truck-mounts.js';
import { mix } from '../wheels/kit.js';
import { bent, folded, METAL } from './build.js';

export function sliders(s, m) {
  const { sill } = m, { y, z, out, r, thin } = tubesOf(m), { from, to } = sill, kick = 170, [fz, fy] = sill.frame;
  s.both(() => {
    s.tube([[from, y, z], [to, y, z]], r, { seg: 14 });
    s.tube(bent([[from + 60, y, z + 8], [from + 60 + kick, y + 12, out], [to - 60 - kick, y + 12, out], [to - 60, y, z + 8]], 120), thin, { seg: 14 });
    const n = Math.max(3, Math.round((to - from) / 480));
    for (let k = 0; k < n; k++) {
      const x = mix(from + 200, to - 200, k / (n - 1));
      s.tube([[x, y + 4, z], [x, y + 11, out]], 15, { seg: 10, ends: false });
      s.tube([[x + 40, y, z - 5], [x + 40, fy, fz]], 26, { seg: 8, square: 8 });
      s.box(x - 10, x + 90, fy - 55, fy + 55, fz - 6, fz + 4, { edge: 2 });
    }
    // The plate to step on, folded and with holes for grip
    const a = from + 60 + kick, b = to - 60 - kick, top = y + 26, wide = out - z;
    s.sheet([a, b].map(x => folded([[z - 6, top - 6], [z + 6, top], [out - 8, top + 10], [out + 4, top + 2]], 3).map(([w, h]) => [x, h, w])));
    for (let k = 0; k < Math.floor((b - a) / 62); k++) s.round([a + 40 + k * 62, top + 5.4 + (k % 2 ? 1.4 : -1.2), z + wide * (k % 2 ? 0.66 : 0.34)], [0, 1, -0.08], [[14, 0], [11, 3], [0, 3.2]], { seg: 8, color: 'dark' });
  });
}

export function skids(s, m) {
  const { line, wide } = m.belly, w = wide / 2;
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]], lap = 25, d = (b[0] - a[0]) || 1, at = x => mix(a[1], b[1], (x - a[0]) / d) - 14, x0 = a[0] - (k ? 6 : 0), x1 = b[0] - lap;
    s.sheet([x0, x0 - 6, x1 + 6, x1].map((x, i) => { const y = at(x) + (i === 0 || i === 3 ? 5 : 0); return folded([[-w - 34, y + 46], [-w, y], [w, y], [w + 34, y + 46]], 8).map(([z, h]) => [x, h, z]); }), { kind: METAL, color: 'steel' });
    for (const x of [mix(x0, x1, 0.12), mix(x0, x1, 0.88)]) for (const z of [-0.82, -0.3, 0.3, 0.82]) s.round([x, at(x) - 0.5, z * w], [0, -1, 0], [[17, 0], [12, 5], [0, 5.5]], { seg: 8, color: 'dark' });
    for (const t of [0.35, 0.5, 0.65]) { const x = mix(x0, x1, t); for (const z of [-0.55, 0.55]) s.box(x - 11, x + 11, at(x) - 1.5, at(x) + 1, z * w - 60, z * w + 60, { color: 'dark', edge: 0.5 }); } // slots that let mud and water out
  }
}
