// What goes under, beside and on top of a truck: sliders, skid plates, snorkel, rack, light bar, tent and traction boards, as shapes that follow truck-mounts.js. Sizes of real ones, with sources, in docs/accessories.md.
import { sliders as tubesOf } from '../../physics/truck-mounts.js';
import { mix } from '../wheels/kit.js';
import { bent, folded, LIGHT, METAL } from './build.js';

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

/** Beside the windscreen up to the roof: a wide flat duct that turns into a tube, and the head with its mesh, which looks ahead. */
export function snorkel(s, m) {
  const { wing, foot, head } = m.intake, r = 40, out = 30;
  const path = [[wing[0], wing[1], wing[2] - 12], [wing[0] - 120, wing[1] + 14, wing[2] + out * 0.8], [foot[0] + 90, foot[1] - 28, foot[2] + out], [foot[0] - 40, foot[1] + 40, foot[2] + out - 6], [head[0], head[1], head[2] + out]];
  s.tube(bent(path, 190, 10), r, { seg: 20, wide: 1.25, square: 5, grow: t => (t < 0.06 ? 0.72 : 1) });
  const [x, y, z] = [head[0], head[1], head[2] + out], up = [head[0] - foot[0], head[1] - foot[1], 0], l = Math.hypot(...up), u = up.map(v => v / l);
  s.round([x - u[0] * 26, y - u[1] * 26, z], u, [[r + 13, 0], [r + 14, 3], [r + 14, 14], [r + 13, 17]], { seg: 20, kind: METAL, color: 'alu' });
  s.tube(bent([[x, y, z], [x + u[0] * 80, y + u[1] * 80, z], [x + u[0] * 80 + 105, y + u[1] * 80 + 34, z]], 62, 8), 46, { seg: 20, square: 4, wide: 1.12, grow: t => 1 + 0.32 * t, ends: false });
  const mouth = [x + u[0] * 80 + 103, y + u[1] * 80 + 33, z];
  s.round(mouth, [1, 0.32, 0], [[58, 0], [0, 0]], { seg: 20, color: 'dark' });
  for (let k = -3; k <= 3; k++) { const h = Math.sqrt(Math.max(0, 1 - (k / 3.7) ** 2)) * 55; for (const [a, b] of [[[0, k * 15, -h], [0, k * 15, h]], [[0, -h, k * 15], [0, h, k * 15]]]) s.tube([a, b].map(p => [mouth[0] + 2 - p[1] * 0.32, mouth[1] + p[1], z + p[2]]), 2.2, { seg: 4, ends: false }); }
}

/** An aluminium tray of slats in a frame, on feet: low ones along the roof, or posts on the rails of a bed. */
export function rack(s, m) {
  const { from, to, y, half, high, on } = m.carrier, base = y + high, tall = 50;
  s.both(() => {
    s.sheet([from + 45, to - 45].map(x => folded([[half - 34, base + 4], [half, base], [half, base + tall], [half - 34, base + tall - 6]], 4).map(([w, h]) => [x, h, w])));
    s.sheet([from, from + 6, to - 6, to].map((x, i) => { const w = half - (i % 3 ? 0 : 6); return [[w - 45, base], [w - 2, base], [w, base + 3], [w, base + tall - 3], [w - 2, base + tall], [w - 45, base + tall]].map(([z, h]) => [x, h, z]); }));
  });
  for (const x of [from, to - 40]) s.box(x, x + 40, base, base + tall, -half, half, { edge: 5 });
  const n = Math.round((to - from) / 215);
  for (let k = 1; k < n; k++) { const x = mix(from + 20, to - 20, k / n); s.box(x - 38, x + 38, base + 16, base + tall - 4, -half + 20, half - 20, { edge: 4 }); s.box(x - 6, x + 6, base + tall - 5, base + tall - 3.4, -half + 40, half - 40, { edge: 0.5, color: 'dark' }); }
  s.both(() => {
    if (on === 'bed') for (const x of [from + 60, to - 130]) { // posts with a foot on the rail and a brace
      s.box(x, x + 70, y + 8, base, half - 46, half - 4, { edge: 5 });
      s.box(x - 45, x + 115, y, y + 12, half - 60, half + 30, { edge: 3 });
      const way = x < (from + to) / 2 ? 1 : -1, c = x + 35;
      s.tube([[c + way * 25, base - 90, half - 25], [c + way * 190, base + 4, half - 25]], 14, { seg: 8, square: 8 });
    } else for (let k = 0, feet = Math.round((to - from) / 600); k <= feet; k++) { // clamps in the gutter, as wide as a hand
      const x = mix(from + 130, to - 200, k / feet), z = half - 26;
      s.sheet([x, x + 95].map(v => folded([[z + 16, base + 14], [z + 22, base - high * 0.45], [z + 6, y - 34], [z - 6, y - 40]], 4).map(([w, h]) => [v, h, w])));
      s.sheet([x, x + 95].map(v => folded([[z - 6, y - 40], [z, base - high * 0.4], [z - 14, base + 10]], 4).map(([w, h]) => [v, h, w])));
      s.sheet([[[x, base + 14, z + 16], [x, base - high * 0.45, z + 22], [x, y - 34, z + 6]], [[x, base + 10, z - 14], [x, base - high * 0.4, z], [x, y - 40, z - 6]]]);
    }
  });
}

/** 50 inches of LEDs in two rows. on a roof rack in front of it, otherwise above the windscreen. */
export function bar(s, m, has) {
  const half = 635, high = 109, deep = 68, roofed = has('rack') && m.carrier.on === 'roof';
  const x = roofed ? m.carrier.to + 14 : m.roof.screen[0] - 6, y = roofed ? m.carrier.y + m.carrier.high - 30 : m.roof.screen[1] + 48;
  s.box(x, x + deep, y, y + high, -half, half, { edge: 8 });
  for (let k = 0; k < 7; k++) s.box(x - 12, x + 4, y + 12 + k * 13, y + 17 + k * 13, -half + 40, half - 40, { edge: 1.5 }); // cooling fins
  s.quad([x + deep + 0.6, y + 10, -half + 14], [x + deep + 0.6, y + 10, half - 14], [x + deep + 0.6, y + high - 10, half - 14], [x + deep + 0.6, y + high - 10, -half + 14], { color: 'dark' });
  for (let k = 0; k < 15; k++) for (const row of [0, 1]) {
    const z = mix(-half + 56, half - 56, k / 14), c = y + 31 + row * 47;
    s.round([x + deep + 1, c, z], [1, 0, 0], [[21, 0], [21, 2], [13, 3.4], [0, 4]], { seg: 10, kind: LIGHT, color: 'lens' });
  }
  s.both(() => {
    const at = (a, b, w) => [x + a, y + b, half + 7 + w], foot = roofed ? -10 : -56;
    s.plate([[4, 80], [52, 80], [56, 40], [40, foot], [-34, foot - 4], [-34, foot + 14], [-4, 40]], 8, at);
    s.round([x + 30, y + 55, half + 10], [0, 0, 1], [[14, 0], [14, 9], [0, 9]], { seg: 6, kind: METAL, color: 'steel' });
  });
}

/** A folded rooftop tent, 85 x 50 x 6.5 in: along the roof, or across a short bed. */
export function tent(s, m) {
  const { from, to, y, high } = m.carrier, lies = to - from > 2100, [long, wide] = lies ? [2159, 1270] : [1270, 2159], x = (from + to) / 2 - long / 2, base = y + high + 52;
  s.box(x + 20, x + long - 20, base, base + 74, -wide / 2 + 20, wide / 2 - 20, { edge: 8, color: 'shell' });
  s.box(x + 26, x + long - 26, base + 74, base + 88, -wide / 2 + 26, wide / 2 - 26, { edge: 2, color: 'cloth' });
  const lid = (e, h) => { const [a, b, c, d] = [x + e, x + long - e, -wide / 2 + e, wide / 2 - e], q = 70; return [[a + q, c], [b - q, c], [b, c + q], [b, d - q], [b - q, d], [a + q, d], [a, d - q], [a, c + q], [a + q, c]].map(([u, w]) => [u, h, w]); };
  s.sheet([lid(8, base + 86), lid(0, base + 92), lid(0, base + 122), lid(10, base + 140), lid(70, base + 158), lid(120, base + 163), lid(121, base + 163)], { color: 'shell' });
  const flat = lid(120, base + 163); s.sheet([flat, flat.map(() => [x + long / 2, base + 165, 0])], { color: 'shell' });
  for (const k of [-1, 0, 1]) if (lies) s.box(x + 200, x + long - 200, base + 160, base + 168, k * 260 - 16, k * 260 + 16, { edge: 3, color: 'shell' }); else s.box(x + long / 2 + k * 260 - 16, x + long / 2 + k * 260 + 16, base + 160, base + 168, -wide / 2 + 200, wide / 2 - 200, { edge: 3, color: 'shell' });
  for (const k of [-0.3, 0.3]) s.both(() => (lies ? s.box(x + long / 2 + k * long - 18, x + long / 2 + k * long + 18, base + 50, base + 118, wide / 2 - 4, wide / 2 + 8, { edge: 2, kind: METAL, color: 'steel' }) : s.box(x + long / 2 + k * long - 18, x + long / 2 + k * long + 18, base + 50, base + 118, wide / 2 - 4, wide / 2 + 8, { edge: 2, kind: METAL, color: 'steel' })));
}

/** Two boards to drive out of sand on, 1150 x 330 x 85 mm together: flat on the roof, or upright beside the tent or the posts of a bed rack. */
export function boards(s, m, has) {
  const { from, to, y, high, half } = m.carrier, bed = m.carrier.on === 'bed', up = bed || has('tent'), x0 = up ? (from + to) / 2 - 575 : Math.min(to - 1330, (from + to) / 2 - 100), base = y + high + 52, z0 = up ? half + 8 : half - 390;
  const at = up ? (u, v, w) => [x0 + u, (bed ? y + 10 : base - 60) + v, z0 + w] : (u, v, w) => [x0 + u, base + w, z0 + v];
  for (const k of [0, 1]) {
    const w = 6 + k * 40, row = (v, h) => Array.from({ length: 21 }, (_, i) => { const u = i * 57.5, end = Math.min(1, Math.min(u, 1150 - u) / 90); return at(u, 165 + (v - 165) * (0.82 + 0.18 * end), w + h); });
    s.sheet([[0, 0], [4, 26], [40, 28], [44, 10], [286, 10], [290, 28], [326, 26], [330, 0]].map(([v, h]) => row(v, h)), { color: 'orange' });
    if (k) for (let i = 2; i < 19; i++) for (let j = 0; j < 5; j++) { const [u, v] = [i * 57.5 + (j % 2 ? 14 : -14), 68 + j * 48], o = at(u, v, w + 10), q = at(u, v, w + 11); s.round(o, [q[0] - o[0], q[1] - o[1], q[2] - o[2]], [[13, 0], [7, 14], [0, 14]], { seg: 5, color: 'orange' }); }
  }
  for (const u of [260, 890]) { const c = at(u, 165, 0), t = at(u, 165, 96); s.tube([c, t], 9, { seg: 8, kind: METAL, color: 'steel' }); s.round(t, [t[0] - c[0], t[1] - c[1], t[2] - c[2]], [[34, 0], [34, 9], [0, 9]], { seg: 8, color: 'dark' }); }
}
