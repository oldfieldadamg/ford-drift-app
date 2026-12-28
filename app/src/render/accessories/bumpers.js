// Steel bumpers and the winch between them and the truck, as shapes that follow truck-mounts.js. Modelled on photos of ARB's Summit for the Bronco, Bodyguard's Freedom for the Raptor and WARN's ZEON (docs/accessories.md).
import { along, backBumper, frontBumper } from '../../physics/truck-mounts.js';
import { mix } from '../wheels/kit.js';
import { bent, folded, LIGHT, METAL } from './build.js';

/** A shackle that hangs in a lug on the bumper. way: 1 at the front, -1 at the back. */
function shackle(s, x, y, z, way) {
  const at = (a, b, w) => [x + way * a, y + b, z + w];
  s.plate([[-60, -45], [30, -45], [62, -28], [74, 0], [62, 28], [30, 45], [-60, 45]], 24, at);
  const eye = [x + way * 45, y, z], foot = 26;
  s.round([eye[0], eye[1], eye[2] - 42], [0, 0, 1], [[0, 0], [15, 0], [15, 12], [11, 12], [11, 72], [15, 72], [15, 84], [0, 84]], { seg: 10, kind: METAL, color: 'steel' });
  s.tube(bent([[eye[0], eye[1], eye[2] - foot], [eye[0] + way * 18, eye[1] - 45, eye[2] - 36], [eye[0] + way * 30, eye[1] - 92, eye[2]], [eye[0] + way * 18, eye[1] - 45, eye[2] + 36], [eye[0], eye[1], eye[2] + foot]], 34), 10, { seg: 8, color: 'red' });
}
/** A round lamp that looks along dir. */
function lamp(s, at, dir, r, color = 'lens') {
  s.round(at, dir, [[r + 13, -25], [r + 13, 5], [r + 9, 8], [r, 8], [r - 1, -4]], { seg: 20 });
  s.round(at, dir, [[r, -4], [r * 0.7, 1], [0, 3]], { seg: 20, kind: LIGHT, color });
}
/** A square lamp in a wing: its frame and two or more small lamps in it. from, to: corners [x, y, z] of a line along the wing, high: half its height. */
function window_(s, from, to, high, cubes) {
  const at = (t, y, out) => { const l = Math.hypot(to[0] - from[0], to[2] - from[2]), nx = Math.abs(to[2] - from[2]) / l, nz = (from[0] - to[0]) / l * Math.sign(to[2] - from[2]); return [mix(from[0], to[0], t) + nx * out, mix(from[1], to[1], t) + y, mix(from[2], to[2], t) + nz * out]; };
  const edge = 9 / Math.hypot(to[0] - from[0], to[2] - from[2]);
  s.quad(at(0, -high, 2), at(1, -high, 2), at(1, high, 2), at(0, high, 2), { color: 'dark' });
  for (const [t0, t1, a, b] of [[-edge, 1 + edge, high, high + 9], [-edge, 1 + edge, -high - 9, -high], [-edge, 0, -high, high], [1, 1 + edge, -high, high]]) s.sheet([[at(t0, a, 1), at(t0, b, 1)], [at(t0, a, 8), at(t0, b, 8)], [at(t1, a, 8), at(t1, b, 8)], [at(t1, a, 1), at(t1, b, 1)]]);
  for (let k = 0; k < cubes; k++) {
    const m = (k + 0.5) / cubes, w = 0.42 / cubes, h = high * 0.84;
    s.quad(at(m - w, -h, 5), at(m + w, -h, 5), at(m + w, h, 5), at(m - w, h, 5), { kind: LIGHT, color: 'lens' });
  }
}

export function front(s, m) {
  const f = m.front, b = frontBumper(m), { face, bay, top, low, chin } = b, tip = f.tip[0], back = z => along(f.line, Math.min(z, f.line.at(-1)[0])) + 6, holeW = 180, h0 = b.hawse - 62, h1 = b.hawse + 62;
  // The middle: flat plates around the openings
  const slot = f.hoop ? [top - 100, top - 42] : [top - 98, top - 30], wide = bay - 40, plate = (z0, z1, y0, y1) => s.quad([face, y0, z0], [face, y0, z1], [face, y1, z1], [face, y1, z0]);
  const fold = low + 58;
  plate(-bay, bay, h1, slot[0]); plate(-bay, -holeW, h0, h1); plate(holeW, bay, h0, h1); plate(-bay, bay, fold, h0);
  plate(-bay, -wide, ...slot); plate(wide, bay, ...slot); plate(-bay, bay, slot[1], top - 14);
  for (const [z0, z1, y0, y1, deep] of [[-holeW, holeW, h0, h1, 150], [-wide, wide, ...slot, 70]]) for (const ring of [[[y0, z0], [y0, z1]], [[y0, z1], [y1, z1]], [[y1, z1], [y1, z0]], [[y1, z0], [y0, z0]]]) s.quad(...[[face, ...ring[0]], [face, ...ring[1]], [face - deep, ...ring[1]], [face - deep, ...ring[0]]], { color: 'coat' });
  s.quad([face - 150, h0 - 30, -bay + 30], [face - 150, h0 - 30, bay - 30], [face - 150, h1 + 20, bay - 30], [face - 150, h1 + 20, -bay + 30], { color: 'dark' });
  s.sheet([-bay, bay].map(z => folded([[face, top - 14], [face - 14, top], [back(0), top]]).map(([x, y]) => [x, y, z])));
  s.sheet([-bay, bay].map(z => folded([[face, fold], [chin, low], [chin - 170, low + 8]]).map(([x, y]) => [x, y, z])));
  if (f.hoop) for (const z of [-bay * 0.42, bay * 0.42]) s.box(face - 3, face + 2, low + 72, low + 92, z - 34, z + 34, { color: 'dark', edge: 1 }); // slots for the jack
  else mesh(s, face - 34, slot, wide);
  // The wings
  s.both(() => {
    const z = [bay, bay + (b.knee - bay) * 0.5, b.knee - 8, b.knee + 8, tip - 30, tip - 6, tip], share = v => (v - bay) / (tip - bay);
    const rows = z.map((v, k) => { const x = b.at(v) - (k === 6 ? 14 : 0), B = mix(low, b.ends, share(v)), inner = Math.max(f.tip[1] - 5, x - 210), T = top - (k === 6 ? 8 : 0); return folded([[Math.min(back(v), x - 40), T], [x - 14, T], [x, T - 14], [x, B + 58], [Math.max(x - 56, inner + 6), B], [inner, B + 14]]).map(([a, y]) => [a, y, v]); });
    s.sheet(rows);
    const end = rows.at(-1), mid = [0, 1, 2].map(j => (end[0][j] + end.at(-1)[j]) / 2); s.sheet([end, end.map(() => mid)]);
    if (f.hoop) {
      const v = bay + 118, x = b.at(v), dir = [1, 0, (b.at(bay) - b.at(b.knee)) / (b.knee - bay)], y = mix(low, b.ends, share(v)) + 130;
      lamp(s, [x, y, v], dir, 44);
      window_(s, [b.at(b.knee - 78), top - 62, b.knee - 78], [b.at(b.knee - 14), top - 62, b.knee - 14], 17, 1);
      window_(s, [b.at(b.knee + 18), top - 62, b.knee + 18], [b.at(tip - 38), top - 62, tip - 38], 17, 1);
    } else window_(s, [b.at(bay + 70), top - 118, bay + 70], [b.at(b.knee - 40), top - 92, b.knee - 40], 38, 3);
    shackle(s, face + 4, low + 105, bay - 95, 1);
  });
  // Plate under the nose, up to the truck's own
  const [gx, gy] = f.guard, x0 = chin - 60;
  if (x0 - gx > 60) {
    const w = bay * 0.72, at = (t, z) => [mix(x0, gx - 40, t), mix(low + 2, gy - 12, t) - 6, z];
    s.sheet([at(0, -w), at(0, w)].map((_, i) => [0, 0.5, 1].map(t => at(t, i ? w : -w))));
    for (const t of [0.25, 0.7]) for (let k = -3; k <= 3; k++) { const [x, y, z] = at(t, k * w / 4); s.round([x, y - 1, z], [0, -1, 0], [[13, 0], [0, 0.5]], { seg: 8, color: 'dark' }); }
  }
  if (!f.hoop) { // a low tube over the winch, against animals and posts
    s.tube(bent([[face - 50, top - 10, -bay * 0.62], [face - 45, top + 95, -bay * 0.5], [face - 45, top + 95, bay * 0.5], [face - 50, top - 10, bay * 0.62]], 80), 25, { seg: 14 });
    return;
  }
  // The hoop and the two folded uprights that carry it
  const G = f.grille + 12, r = 30, side = tip - 62, corner = [b.at(side) - 16, G - 6, side];
  const half = [[b.at(side) - 4, top - 12, side + 6], corner, [b.at(b.knee) - 8, G, b.knee - 4], [face - 72, G + 6, bay - 12]];
  s.tube(bent([...half, ...half.map(([x, y, z]) => [x, y, -z]).reverse()], 95, 7), r, { seg: 16 });
  s.both(() => s.plate([[face + 6, top - 92], [face + 6, top + 118], [face - 34, G + 26], [face - 58, G + 42], [face - 112, G + 40], [face - 106, G - 20], [face - 70, top + 60], [face - 70, top - 92]], 62, (a, c, w) => [a, c, bay - 24 + w], { edge: 5 }));
}
/** Hexagons in the opening for the radiator. */
function mesh(s, x, [y0, y1], wide) {
  s.quad([x - 12, y0, -wide], [x - 12, y0, wide], [x - 12, y1, wide], [x - 12, y1, -wide], { color: 'dark' });
  const step = 34, rise = 17;
  for (let row = 0; y0 + row * rise < y1; row++) {
    const y = y0 + row * rise, line = [];
    for (let k = 0; -wide + k * step / 2 <= wide; k++) line.push([x, Math.min(y1, y + ((k + row) % 2 ? rise * 0.62 : 0)), -wide + k * step / 2]);
    s.sheet([line, line.map(([a, b, c]) => [a, Math.min(y1, b + 5.5), c])]);
  }
}

/** WARN ZEON: motor and gears in two boxy housings, the drum with its rope between them, and the aluminium fairlead with the hook. */
export function winch(s, m) {
  const b = frontBumper(m), x = b.face - 95, y = b.hawse, z = 308; // 616 mm long
  s.both(() => {
    const ring = (r, z0) => Array.from({ length: 13 }, (_, k) => { const a = k / 12 * 2 * Math.PI; return [x + Math.max(-1, Math.min(1, Math.cos(a) * 1.25)) * r, y + Math.max(-1, Math.min(1, Math.sin(a) * 1.25)) * r, z0]; });
    s.sheet([ring(70, 122), ring(84, 128), ring(84, 150), ring(76, 158), ring(76, 270), ring(62, 304), ring(0, z)], { color: 'shell' });
    s.round([x, y, 112], [0, 0, 1], [[74, 0], [74, 8], [40, 8]], { seg: 20, color: 'dark' });
  });
  const turns = 24;
  s.round([x, y, -112], [0, 0, 1], Array.from({ length: turns * 2 + 1 }, (_, k) => [k % 2 ? 60 : 56, k * 224 / turns / 2]), { seg: 20, color: 'rope' });
  s.box(x - 40, x + 30, y + 72, y + 90, -150, 150, { color: 'shell', edge: 6 });
  // Fairlead
  const at = (a, c, w) => [b.face + 8 + w, y + c, a], out = [];
  for (const [cx, a0] of [[108, -90], [-108, 90]]) for (let k = 0; k <= 8; k++) { const a = (a0 + k * 22.5) * Math.PI / 180; out.push([cx + Math.cos(a) * 40, Math.sin(a) * 40]); }
  const ring = (inset, w) => { const o = out.map(([a, c]) => at(a * (1 - inset / 148), c * (1 - inset / 40), w)); return [...o, o[0]]; };
  s.sheet([ring(0, -8), ring(0, 5), ring(3, 8), ring(16, 9), ring(22, 3), ring(24, -20)], { kind: METAL, color: 'alu' });
  // Hook and strap, clipped to the shackle
  s.tube([[b.face - 30, y, 0], [b.face + 40, y - 3, 6]], 6, { seg: 8, color: 'rope' });
  s.tube(bent([[b.face + 38, y + 16, 8], [b.face + 40, y + 20, 45], [b.face + 40, y - 6, 70], [b.face + 40, y - 34, 45], [b.face + 40, y - 30, 14]], 26), 9, { seg: 8, kind: METAL, color: 'steel' });
  s.sheet([[b.face + 44, y - 26, 44], [b.face + 52, y - 80, 58], [b.face + 46, y - 140, 60]].map(([a, c, w]) => [[a, c, w - 15], [a, c, w + 15]]), { color: 'red' });
}

export function rear(s, m) {
  const r = m.back, b = backBumper(m), tip = r.tip[0], bay = r.rails + 90, back = z => along(r.line, Math.min(z, r.line.at(-1)[0])) - 6, share = z => Math.max(0, (z - bay) / (tip - bay));
  s.both(() => {
    const z = [0, 455, 460, 530, 535, bay, (bay + b.knee) / 2, b.knee - 8, b.knee + 8, tip - 25, tip - 5, tip];
    const rows = z.map((v, k) => { const x = b.at(v) + (k === 11 ? 12 : 0), T = b.top - b.sunk(v), B = Math.min(T - 70, mix(b.low, b.ends, share(v))), inner = Math.min(r.tip[1] + 5, x + 200); const wall = Math.max(back(v), x + 40); return folded([[wall, b.top + 4], [wall, T], [x + 12, T], [x, T - 12], [x, B + 45], [x + 50, B], [inner, B + 12]]).map(([a, y]) => [a, y, v]); });
    s.sheet(rows);
    const end = rows.at(-1), mid = [0, 1, 2].map(j => (end[0][j] + end.at(-1)[j]) / 2); s.sheet([end, end.map(() => mid)]);
    const step = (v, y) => [b.at(v) - 1, y, v];
    window_(s, step(bay + 40, b.top - 92), step(bay + 125, b.top - 92), 30, 1);
    for (let k = 0; k < 5; k++) { const v = bay - 40 + k * (tip - bay) / 5.5, x = b.at(v) + 30; s.box(x, x + 50, b.top, b.top + 4, v, v + 18, { color: 'dark', edge: 1 }); } // where one steps up
    shackle(s, b.face - 3, b.low + 72, r.rails - 20, -1);
  });
  // The receiver of the tow hitch
  const y = r.hitch, x = b.face + 45;
  for (const [y0, y1, z0, z1] of [[34, 44, -44, 44], [-44, -34, -44, 44], [-34, 34, -44, -34], [-34, 34, 34, 44]]) s.box(x - 30, x + 220, y + y0, y + y1, z0, z1, { edge: 1.5 });
  s.quad([x - 5, y - 34, -34], [x - 5, y - 34, 34], [x - 5, y + 34, 34], [x - 5, y + 34, -34], { color: 'dark' });
}
