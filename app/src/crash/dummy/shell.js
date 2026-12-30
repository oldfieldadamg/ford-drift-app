// The outside of the car for a dummy that leaves it: a closed skin of flat pieces between the frame points of the soft body, with a hole where each front window was. Whoever is out can only come back in through a hole, and then lies on the roof instead of in it.
// The frame points have the same numbers in every car of the lab (mould.js only stretches them): left, and the next one is its mirror image on the right.
const HALF = [ // name, how far the car's skin lies outside of the points (m), corners on the left or in the middle; t, m, f: on the door, halfway along its top, below that, and at its front
  ['roof', 0.02, 61, 69, 70, 63], ['roof', 0.02, 63, 70, 71, 65], ['roof', 0.02, 65, 71, 72, 67], ['windshield', 0.02, 59, 73, 69, 61], ['windshield', 0.02, 20, 36, 73, 59],
  ['rear window', 0.03, 67, 72, 74, 85], ['rear window', 0.03, 85, 74, 87], ['rear pillar', 0.04, 75, 65, 67, 81], ['rear pillar', 0.04, 81, 67, 85], ['tail', 0.1, 85, 87, 97, 102], ['tail', 0.1, 102, 97, 96, 104],
  ['side', 0.08, 20, 't', 'm', 'f'], ['side', 0.08, 'f', 'm', 44, 39, 33], ['side', 0.08, 't', 75, 77, 'm'], ['side', 0.08, 'm', 77, 49, 44], ['side', 0.06, 75, 81, 54, 49], ['side', 0.06, 81, 85, 98, 54], ['side', 0.06, 54, 98, 100], ['side', 0.06, 85, 102, 98], ['side', 0.06, 98, 102, 104, 100], ['side', 0.1, 20, 14, 25, 33], ['side', 0.1, 14, 12, 25],
  ['nose', 0.1, 12, 27, 22, 25], ['underbody', 0, 25, 0, 10, 33], ['underbody', 0, 33, 10, 41, 39], ['underbody', 0, 39, 41, 46, 44], ['underbody', 0, 44, 46, 51, 49], ['underbody', 0, 49, 51, 56, 54], ['underbody', 0, 54, 56, 93, 104],
];
const BELOW = [0, 10, 41, 46, 51, 56, 93], FRAME = [20, 59, 61, 63, 65, 75, 't'], MIDDLE = new Set([22, 27, 28, 32, 36, 53, 58, 69, 70, 71, 72, 73, 74, 87, 96, 97]), CLOSED = /^(roof|windshield|rear window|rear pillar)$/; // CLOSED: what holds from inside as well; the rest of the cabin has its own surfaces

/** rest: the points at rest; group: what each belongs to; floor: height of the cabin's floor; fix(point): the number of the place that is a frame point; put(x, y, z, group): of any other place. Returns the pieces: { name, off, a, b, c (places, seen from outside), edge: which of its sides ab, bc, ca is the rim of a window, last: which is the border of what holds from inside } and the two windows. */
export function outline(rest, group, floor, fix, put) {
  const at = p => [rest[p * 3], rest[p * 3 + 1], rest[p * 3 + 2]], tris = [], low = at(33)[1], top = at(75)[1], mid = (at(20)[2] + at(75)[2]) / 2, door = { t: [at(75)[0], (at(20)[1] + top) / 2, mid], m: [at(77)[0], at(77)[1], mid], f: [at(77)[0], at(77)[1], at(20)[2] - 0.12] }, knots = new Map();
  const corner = (p, right) => { const key = `${p} ${right && !MIDDLE.has(p)}`; if (!knots.has(key)) { const own = door[p], n = right && !MIDDLE.has(p), w = own ? (n ? [-own[0], own[1], own[2]] : own) : at(n ? p + 1 : p); knots.set(key, [own ? put(...w, n ? 'doorR' : 'doorL') : fix(n ? p + 1 : p), w]); } return knots.get(key); };
  const windows = [false, true].map(right => FRAME.map(p => corner(p, right)[0])), rim = new Set(windows.flatMap(w => w.flatMap((p, i) => { const q = w[(i + 1) % w.length]; return [`${p},${q}`, `${q},${p}`]; })));
  const add = (name, off, corners) => { // corners: [place, where at rest]
    for (let i = 1; i < corners.length - 1; i++) {
      let t = [corners[0], corners[i], corners[i + 1]]; const [p, q, r] = t.map(c => c[1]), m = [0, 1, 2].map(a => (p[a] + q[a] + r[a]) / 3), u = q.map((v, a) => v - p[a]), w = r.map((v, a) => v - p[a]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (n[0] * m[0] + n[1] * (m[1] - (low + top) / 2) + n[2] * m[2] * 0.4 < 0) t = [t[0], t[2], t[1]];
      const [a, b, c] = t.map(k => k[0]); tris.push({ name, off, a, b, c, edge: [[a, b], [b, c], [c, a]].map(k => rim.has(k.join())) });
    }
  };
  const under = Math.max(0.03, at(46)[1] - floor + 0.03);
  for (const [name, off, ...p] of HALF) for (const right of [false, true]) add(name, off || under, p.map(k => corner(k, right)));
  BELOW.slice(1).forEach((p, i) => add('underbody', under, [corner(BELOW[i], false), corner(BELOW[i], true), corner(p, true), corner(p, false)]));
  // the hood is higher than the frame below it
  const hood = [...group.keys()].filter(i => group[i] === 'hood').map(at), far = Math.max(...hood.map(p => p[0])), front = Math.max(...hood.map(p => p[2])), back = Math.min(...hood.map(p => p[2]));
  const on = (x, z) => { const near = Math.min(...hood.map(p => Math.hypot(p[0] - x, p[2] - z))), p = [x, Math.max(...hood.filter(q => Math.hypot(q[0] - x, q[2] - z) < near + 0.02).map(q => q[1])), z]; return [put(...p, 'shell'), p]; }, rows = [back, (back + front) / 2, front].map(z => [-far, 0, far].map(x => on(x, z)));
  for (const j of [0, 1]) for (const i of [0, 1]) add('hood', 0.01, [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]]);
  for (const right of [false, true]) add('hood', 0.01, [corner(20, right), corner(36), rows[0][1], rows[0][right ? 0 : 2]]);
  const inner = tris.filter(s => CLOSED.test(s.name)), sides = s => [[s.a, s.b], [s.b, s.c], [s.c, s.a]].map(k => k.sort((p, q) => p - q).join()), count = new Map(); for (const s of inner) for (const k of sides(s)) count.set(k, (count.get(k) || 0) + 1);
  for (const s of inner) { s.holds = true; s.last = sides(s).map(k => count.get(k) < 2); }
  return { tris, windows };
}

/** Sheet metal seen from outside: it dents, and springs back a little. cap: N, as in cabins.js: the car does not feel the dummy. */
const PANEL = { k: 1e5, most: 3000, up: 2e4, deep: 0.08, hard: 3e5, mu: 0.35, back: 4, cap: 8000 }, TUBE = 0.03, OUT = 0.05, FAST = 25; // TUBE: m, half as thick as the frame around a window; OUT: m beyond a window's inside from which one is out; FAST: m/s, nothing nears the car's skin quicker

/**
 * Keeps every round place of the dummy on its side of the car's skin: inside, until it goes through a window. Trim, dash and roof lining (cabin.js) come first; the skin holds what they let through. cabin: of createCabin; balls: the round places.
 * Returns a step: (t, dt, press(b, N, normal, speed of the surface, friction, place), told(b, name, N, t)); b.away says who is out.
 */
export function createOutside(cabin, balls, squeeze) {
  const { skin: { tris, windows, panes }, pos, vel, curtain } = cabin, names = [...new Set(tris.map(s => s.name))], kinds = tris.map(s => names.indexOf(s.name)), o = [0, 0, 0], gap = new Float64Array(tris.length), rims = windows.map(w => w.map((p, i) => [p * 3, w[(i + 1) % w.length] * 3]));
  const whole = tris.map((_, i) => i), inside = whole.filter(i => tris[i].holds), all = balls.map(b => { b.away = false; return { b, near: [], look: 0, m: names.map(() => ({ deep: 0, F: 0 })), rim: { deep: 0, F: 0 }, best: names.map(() => null) }; }), rest = q => { for (const m of q.m) m.deep = m.F = 0; };
  const hold = (b, m, d, dt, n, v, name, told, press, t) => { const vn = (b.v[0] - v[0]) * n[0] + (b.v[1] - v[1]) * n[1] + (b.v[2] - v[2]) * n[2], N = squeeze(m, d, b.k, PANEL, dt) * Math.max(0.2, Math.min(1.5, 1 - 0.1 * vn)); if (N <= 0) return; press(b, N, ...n, ...v, PANEL.mu, b.at[0] - n[0] * b.r, b.at[1] - n[1] * b.r, b.at[2] - n[2] * b.r); told(b, name, N, t); };
  const frame = (q, w, t, dt, press, told) => {
    const { b } = q, [x, y, z] = b.at; let best = 1e9, A = 0, B = 0, f = 0;
    for (const [a, c] of rims[w]) { const ux = pos[c] - pos[a], uy = pos[c + 1] - pos[a + 1], uz = pos[c + 2] - pos[a + 2], g = Math.max(0, Math.min(1, ((x - pos[a]) * ux + (y - pos[a + 1]) * uy + (z - pos[a + 2]) * uz) / (ux * ux + uy * uy + uz * uz))), l = Math.hypot(x - pos[a] - g * ux, y - pos[a + 1] - g * uy, z - pos[a + 2] - g * uz); if (l < best) { best = l; A = a; B = c; f = g; } }
    const d = b.r + TUBE - best; if (d <= 0) { if (q.rim.deep) squeeze(q.rim, 0, b.k, PANEL, dt); return; }
    const n = [0, 1, 2].map(i => (b.at[i] - pos[A + i] - f * (pos[B + i] - pos[A + i])) / (best || 1)); hold(b, q.rim, d, dt, n, [0, 1, 2].map(i => vel[A + i] + f * (vel[B + i] - vel[A + i])), 'window frame', told, press, t);
  };
  /** Does a place, seen straight through window k, lie within its frame? u, v: along the window's height and length from its middle. */
  const through = (k, s, u, v) => { let odd = false; for (const [a, c] of rims[k]) { const on = (p, w) => (pos[p] - s.at[0]) * w[0] + (pos[p + 1] - s.at[1]) * w[1] + (pos[p + 2] - s.at[2]) * w[2], u0 = on(a, s.e), v0 = on(a, s.f), u1 = on(c, s.e), v1 = on(c, s.f); if (v0 > v !== v1 > v && u < u0 + (v - v0) / (v1 - v0) * (u1 - u0)) odd = !odd; } return odd; };
  return (t, dt, press, told) => {
    for (const q of all) {
      const { b } = q, x = b.at[0], y = b.at[1], z = b.at[2]; let by = -1;
      for (let k = 0; k < 2; k++) { // through a window, out or in
        const s = panes[k], dx = x - s.at[0], dy = y - s.at[1], dz = z - s.at[2], h = dx * s.n[0] + dy * s.n[1] + dz * s.n[2]; if (h > 0.02 && (!b.away || h > 0.3)) continue;
        if (h < -0.4 || !through(k, s, dx * s.e[0] + dy * s.e[1] + dz * s.e[2], dx * s.f[0] + dy * s.f[1] + dz * s.f[2])) continue;
        if (k === 0 && !b.away && curtain && t >= curtain.from) { const c = curtain, ex = x - c.at[0], ey = y - c.at[1], ez = z - c.at[2]; if (Math.abs(ex * c.e[0] + ey * c.e[1] + ez * c.e[2]) < c.u && Math.abs(ex * c.f[0] + ey * c.f[1] + ez * c.f[2]) < c.v) continue; } // behind the curtain airbag
        if (t < s.until) { if (h < -OUT) s.until = t; else continue; } // it broke the window itself
        const was = b.away; if (h < -OUT) b.away = true; else if (h > 0) b.away = false; if (was !== b.away) { q.look = 0; q.near.length = 0; } by = k;
      }
      if (by >= 0 && !b.away) { frame(q, by, t, dt, press, told); q.look = 0; rest(q); continue; } q.rim.deep = q.rim.F = 0;
      if (t >= q.look) {
        const list = b.away ? whole : inside; let least = 1e9; for (const i of list) { const s = tris[i], a = s.a * 3, c = s.b * 3, e = s.c * 3; nearest(pos, a, c, e, x, y, z, o); const dx = x - pos[a] * o[0] - pos[c] * o[1] - pos[e] * o[2], dy = y - pos[a + 1] * o[0] - pos[c + 1] * o[1] - pos[e + 1] * o[2], dz = z - pos[a + 2] * o[0] - pos[c + 2] * o[1] - pos[e + 2] * o[2]; gap[i] = Math.sqrt(dx * dx + dy * dy + dz * dz); if (gap[i] < least) least = gap[i]; }
        const free = least - (b.away ? b.r + 0.1 : b.r * 0.4); q.near.length = 0; if (free > 0.015) { q.look = t + free / FAST; rest(q); } else { q.look = t + 0.001; for (const i of list) if (gap[i] < least + 0.05) q.near.push(i); }
      }
      if (!q.near.length) continue;
      q.best.fill(null); let first = null; // the nearest piece of each part of the car; on an edge the piece that is looked at most squarely says which side one is on
      for (const i of q.near) {
        const s = tris[i], a = s.a * 3, c = s.b * 3, e = s.c * 3, on = nearest(pos, a, c, e, x, y, z, o), dx = x - pos[a] * o[0] - pos[c] * o[1] - pos[e] * o[2], dy = y - pos[a + 1] * o[0] - pos[c + 1] * o[1] - pos[e + 1] * o[2], dz = z - pos[a + 2] * o[0] - pos[c + 2] * o[1] - pos[e + 2] * o[2], l = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const ux = pos[c] - pos[a], uy = pos[c + 1] - pos[a + 1], uz = pos[c + 2] - pos[a + 2], wx = pos[e] - pos[a], wy = pos[e + 1] - pos[a + 1], wz = pos[e + 2] - pos[a + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, h = (nx * dx + ny * dy + nz * dz) / L, k = kinds[i], old = q.best[k];
        const closer = v => !v || l < v.l - 1e-6 || (l < v.l + 1e-6 && Math.abs(h) > Math.abs(v.h)); if (!closer(old) && !closer(first)) continue;
        const one = { l, h, rim: on >= 0 && (b.away ? s.edge : s.last)[on], s, n: [nx / L, ny / L, nz / L], d: [dx, dy, dz], g: [o[0], o[1], o[2]] }; if (closer(old)) q.best[k] = one; if (closer(first)) first = one;
      }
      const dir = b.away ? 1 : -1, wrong = first.h * dir < 0 && !first.rim, r = b.away ? b.r : b.r * 0.4; // inside, the lining has the first say
      for (let k = 0; k < names.length; k++) {
        const e = q.best[k], m = q.m[k]; if (!e || (wrong ? e !== first : e.h * dir < 0 || (e.rim && !b.away))) { m.deep = m.F = 0; continue; }
        const { s } = e, off = !b.away ? 0 : e.rim ? TUBE + (s.off - TUBE) * Math.min(1, Math.abs(e.h) / (e.l || 1)) : s.off, d = wrong ? r + off + e.l : r + off - e.l; if (d <= 0) { if (m.deep) squeeze(m, 0, b.k, PANEL, dt); continue; }
        const n = e.l < 0.01 ? e.n.map(v => v * dir) : e.d.map(v => (wrong ? -v : v) / e.l); hold(b, m, d, dt, n, [0, 1, 2].map(j => vel[s.a * 3 + j] * e.g[0] + vel[s.b * 3 + j] * e.g[1] + vel[s.c * 3 + j] * e.g[2]), s.name === 'side' ? 'side of the car' : s.name, told, press, t);
      }
    }
  };
}

/** The place of a triangle that is nearest to a point (Ericson, Real-Time Collision Detection, 5.1.5). a, b, c: where its corners begin in pos. Returns the shares of its corners in o, and which side it lies on: 0 ab, 1 bc, 2 ca, -1 none. */
export function nearest(pos, a, b, c, x, y, z, o) {
  const abx = pos[b] - pos[a], aby = pos[b + 1] - pos[a + 1], abz = pos[b + 2] - pos[a + 2], acx = pos[c] - pos[a], acy = pos[c + 1] - pos[a + 1], acz = pos[c + 2] - pos[a + 2], apx = x - pos[a], apy = y - pos[a + 1], apz = z - pos[a + 2];
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; if (d1 <= 0 && d2 <= 0) { o[0] = 1; o[1] = o[2] = 0; return 0; }
  const bpx = x - pos[b], bpy = y - pos[b + 1], bpz = z - pos[b + 2], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) { o[1] = 1; o[0] = o[2] = 0; return 0; }
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); o[0] = 1 - v; o[1] = v; o[2] = 0; return 0; }
  const cpx = x - pos[c], cpy = y - pos[c + 1], cpz = z - pos[c + 2], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) { o[2] = 1; o[0] = o[1] = 0; return 1; }
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); o[0] = 1 - w; o[1] = 0; o[2] = w; return 2; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); o[0] = 0; o[1] = 1 - w; o[2] = w; return 1; }
  const k = 1 / (va + vb + vc); o[1] = vb * k; o[2] = vc * k; o[0] = 1 - o[1] - o[2]; return -1;
}
