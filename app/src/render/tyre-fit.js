// Which tyre each car of the game wears, and where the tyre is in its model, so that it can be taken off and one of the game's own (tyre.js) put on. No three.js here.

/** kind: dirt or road. rim: how far the model's own rim reaches, front and back, as a share of the wheel's radius. half: of its tyre's width, game units, where other parts are in the way of measuring it. spare: a wheel on the back door, its tyre's middle and size, and where the door begins. A car that is not listed keeps its tyres: the F1 car runs on slicks, and what players bring is made in too many ways. */
export const TYRES = {
  ford_bronco_4dr_2022: { kind: 'dirt', rim: [0.5, 0.5], spare: { x: -22.47, y: 11.42, z: 0, r: 4.56, rim: 2.62, half: 1.6, bead: 1.35, inner: -20.75 } },
  f150_raptor_r: { kind: 'dirt', rim: [0.53, 0.53] },
  mustang: { kind: 'road', rim: [0.77, 0.755] },
  ford_mustang_dark_horse_2024: { kind: 'road', rim: [0.77, 0.755] },
  ford_shelby_gt500_2020: { kind: 'road', rim: [0.81, 0.81] },
  ford_mustang_mach1_2021: { kind: 'road', rim: [0.76, 0.76] },
  ford_mustang_gtd_2025: { kind: 'road', rim: [0.785, 0.785] },
  ford_gt_2017: { kind: 'road', rim: [0.835, 0.83] },
  ford_gt40_1968: { kind: 'road', rim: [0.64, 0.6] },
  chevrolet_corvette_c8: { kind: 'road', rim: [0.825, 0.825] },
  porsche_911_gt3rs_992_2023: { kind: 'road', rim: [0.8, 0.79] },
  porsche_911_turbo_s_2021: { kind: 'road', rim: [0.812, 0.812] },
  toyota_ae86_trueno: { kind: 'road', rim: [0.735, 0.735] },
  bmw_525i_e34_1990: { kind: 'road', rim: [0.64, 0.64] },
  toyota_ae86_trueno_coupe_beams: { kind: 'road', rim: [0.64, 0.64] },
  nissan_silvia_s13_1992: { kind: 'road', rim: [0.66, 0.66] },
  cartoon_sports_car_orig: { kind: 'road', rim: [0.675, 0.675] },
};
export const SLICKS = ['redbull_rb22_2026'];

/** The tyre of wheel i in a model. fit: from TYRES. Returns { rim: how far its rim reaches, out: how far the rim's edge that one sees is from the tyre's middle, middle: of the tyre along the axle, keep(triangle): what is left of the wheel }, in game units. */
export function tyreIn({ meta, buffer }, i, fit) {
  const part = meta.parts.find(p => p.name === `wheel${i}`), wheel = meta.wheels[i], r = wheel.r;
  if (!part) return undefined;
  const pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3), rim = fit.rim[wheel.x > 0 ? 0 : 1] * r;
  const far = new Float32Array(part.v), z = new Float32Array(part.v);
  for (let k = 0; k < part.v; k++) { far[k] = Math.hypot(pos[k * 3] * part.sc + part.c[0], pos[k * 3 + 1] * part.sc + part.c[1]); z[k] = pos[k * 3 + 2] * part.sc + part.c[2]; }
  const off = new Uint8Array(part.t);
  let low = Infinity, high = -Infinity, edge = 0;
  const outer = wheel.z < 0 ? -1 : 1;
  for (let t = 0; t < part.t; t++) {
    const p = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]], most = Math.max(...p.map(k => far[k]));
    if (most > rim + 0.012 * r) { off[t] = 1; for (const k of p) if (far[k] > 0.6 * rim + 0.4 * r) { low = Math.min(low, z[k]); high = Math.max(high, z[k]); } }
    else if (most > rim - 0.06 * r) for (const k of p) if (far[k] > rim - 0.06 * r) edge = Math.max(edge, outer * z[k]);
  }
  if (fit.half) { if (wheel.z < 0) high = low + 2 * fit.half; else low = high - 2 * fit.half; }
  const middle = (low + high) / 2, half = (high - low) / 2, out = edge - outer * middle;
  return { rim, middle, out: out > 0.5 * half ? out : half, keep: t => !off[t] };
}

/** What is left of the body when the spare wheel's own tyre is taken off: keep(triangle). */
export function withoutSpare({ meta, buffer }, { y, z, r, rim, inner }) {
  const part = meta.parts.find(p => p.name === 'body'), pos = new Int16Array(buffer, part.pos, part.v * 3), index = new Uint32Array(buffer, part.idx, part.t * 3);
  const at = (k, axis) => pos[k * 3 + axis] * part.sc + part.c[axis];
  return t => {
    let most = 0;
    for (let n = 0; n < 3; n++) { const k = index[t * 3 + n], far = Math.hypot(at(k, 1) - y, at(k, 2) - z); if (at(k, 0) > inner || far > r + 0.04) return true; most = Math.max(most, far); }
    return most < rim + 0.06;
  };
}
