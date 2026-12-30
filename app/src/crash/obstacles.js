// What a car is crashed into. Each has a place, a direction and a speed, and says for a point how deep it is inside, which way is out and what holds it there.
// Metres; y up. Sizes and strengths come from the test rules: docs/crash.md.

const INCH = 0.0254;
/** Which way the sides of an obstacle point: columns are its x, y and z in the world. */
export const turned = (yaw = 0, roll = 0) => { const [c, s, a, b] = [Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)]; return [c * a, b, -s * a, -c * b, a, s * b, s, 0, c]; };

function body({ at, yaw = 0, roll = 0, mass = Infinity, spin = Infinity, v = [0, 0, 0], ...rest }) {
  const o = { at: [...at], yaw, roll, mass, spinMass: spin, v: [...v], w: 0, f: [0, 0, 0], torque: 0, rot: turned(yaw, roll), mu: 0.35, ...rest };
  /** The way from its middle to a point, along its own sides. */
  o.local = (x, y, z, out) => { const dx = x - o.at[0], dy = y - o.at[1], dz = z - o.at[2], R = o.rot; out[0] = R[0] * dx + R[1] * dy + R[2] * dz; out[1] = R[3] * dx + R[4] * dy + R[5] * dz; out[2] = R[6] * dx + R[7] * dy + R[8] * dz; return out; };
  o.push = (x, z, fx, fy, fz) => { o.f[0] += fx; o.f[1] += fy; o.f[2] += fz; o.torque += (z - o.at[2]) * fx - (x - o.at[0]) * fz; };
  return o;
}

/** A block of steel or concrete with rounded edges. half: half its sizes. */
export function block({ half, round = 0.02, ...rest }) {
  const o = body(rest), q = [0, 0, 0];
  o.shape = { kind: 'block', half, round }; o.reach = Math.hypot(...half);
  const [hx, hy, hz] = half.map(h => h - round);
  o.close = (x, y, z, by) => { o.local(x, y, z, q); return Math.abs(q[0]) < half[0] + by && Math.abs(q[1]) < half[1] + by && Math.abs(q[2]) < half[2] + by; };
  o.touch = (x, y, z, hit) => {
    o.local(x, y, z, q);
    const ex = Math.abs(q[0]) - hx, ey = Math.abs(q[1]) - hy, ez = Math.abs(q[2]) - hz;
    if (ex > round || ey > round || ez > round) return false;
    const sx = q[0] < 0 ? -1 : 1, sy = q[1] < 0 ? -1 : 1, sz = q[2] < 0 ? -1 : 1;
    if (ex > 0 || ey > 0 || ez > 0) { const a = ex > 0 ? ex : 0, b = ey > 0 ? ey : 0, c = ez > 0 ? ez : 0, far = Math.sqrt(a * a + b * b + c * c); hit.depth = round - far; if (hit.depth <= 0) return false; return world(o, a / far * sx, b / far * sy, c / far * sz, hit); }
    if (ez >= ex && ez >= ey) { hit.depth = round - ez; return world(o, 0, 0, sz, hit); }
    if (ex >= ey) { hit.depth = round - ex; return world(o, sx, 0, 0, hit); }
    hit.depth = round - ey; return world(o, 0, sy, 0, hit);
  };
  return o;
}
function world(o, a, b, c, hit) { const R = o.rot; hit.nx = R[0] * a + R[3] * b + R[6] * c; hit.ny = R[1] * a + R[4] * b + R[7] * c; hit.nz = R[2] * a + R[5] * b + R[8] * c; hit.most = Infinity; return true; }

/** Ground or a flat rock: everything on the far side of a face through at, n pointing out of it. */
export function face({ n, ...rest }) {
  const o = body({ mu: 0.6, ...rest }), deep = (x, y, z) => (o.at[0] - x) * n[0] + (o.at[1] - y) * n[1] + (o.at[2] - z) * n[2];
  o.shape = { kind: 'ground' }; o.reach = 1e3;
  o.close = (x, y, z, by) => deep(x, y, z) > -by;
  o.touch = (x, y, z, hit) => { const d = deep(x, y, z); if (d <= 0) return false; hit.depth = d; [hit.nx, hit.ny, hit.nz] = n; hit.most = Infinity; return true; };
  return o;
}

/** An upright steel pole. */
export function pole({ r = 5 * INCH, height = 3, ...rest }) {
  const o = body(rest);
  o.shape = { kind: 'pole', r, height }; o.reach = r + 0.05;
  o.close = (x, y, z, by) => { const dx = x - o.at[0], dz = z - o.at[2]; return dx * dx + dz * dz < (r + by) ** 2; };
  o.touch = (x, y, z, hit) => { const dx = x - o.at[0], dz = z - o.at[2], d = Math.sqrt(dx * dx + dz * dz); if (d >= r || d < 1e-6 || y > height) return false; hit.depth = r - d; hit.nx = dx / d; hit.ny = 0; hit.nz = dz / d; hit.most = Infinity; return true; };
  return o;
}

/** Half the width of a K-rail (New Jersey shape, 32 in high, 24 in at the foot, 6 in at the top) at a height. */
export const KRAIL = { high: 32 * INCH, long: 20 * 12 * INCH, profile: [[0, 12], [3, 12], [13, 5], [32, 3]].map(p => p.map(v => v * INCH)), mass: 3540 };
let steep = 0; // how fast it gets narrower at the height asked for last
function spot(y) { const p = KRAIL.profile; let i = 1; while (i < p.length - 1 && y > p[i][0]) i++; steep = (p[i][1] - p[i - 1][1]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + ((y < 0 ? 0 : y) - p[i - 1][0]) * steep; }
/** One 20-foot piece of K-rail; its length lies along its z. free: it stands on the road by its weight and can slide. */
export function krail({ free = true, ...rest }) {
  const L = KRAIL.long, o = body({ mass: free ? KRAIL.mass : Infinity, spin: free ? KRAIL.mass * (L * L + 0.2) / 12 : Infinity, mu: 0.3, ...rest }), q = [0, 0, 0];
  o.shape = { kind: 'krail' }; o.reach = L / 2 + 0.4; o.slides = 0.45;
  o.close = (x, y, z, by) => { o.local(x, y, z, q); return y < KRAIL.high + by && Math.abs(q[0]) < 0.31 + by && Math.abs(q[2]) < L / 2 + by; };
  o.touch = (x, y, z, hit) => {
    if (y > KRAIL.high) return false;
    o.local(x, y, z, q);
    if (Math.abs(q[2]) > L / 2) return false;
    const wide = spot(y), slope = steep, over = wide - Math.abs(q[0]);
    if (over <= 0) return false;
    const c = 1 / Math.hypot(1, slope), side = over * c, top = KRAIL.high - y;
    if (top < side) { hit.depth = top; return world(o, 0, 1, 0, hit); }
    hit.depth = side; return world(o, q[0] < 0 ? -c : c, -slope * c, 0, hit);
  };
  return o;
}
/** Pins and loops between neighbours of a row: a little play, then steel. */
export function pinRow(list) {
  const PLAY = 0.012, K = 4e6, C = 6e4;
  return () => { for (let i = 1; i < list.length; i++) for (const side of [-0.12, 0.12]) {
    const [a, b] = [list[i - 1], list[i]], L = KRAIL.long / 2, ends = [[a, L], [b, -L]].map(([o, z]) => { const R = o.rot, x = R[0] * side + R[6] * z, zz = R[2] * side + R[8] * z; return { o, x: o.at[0] + x, z: o.at[2] + zz, vx: o.v[0] + o.w * zz, vz: o.v[2] - o.w * x }; });
    const dx = ends[1].x - ends[0].x, dz = ends[1].z - ends[0].z, d = Math.hypot(dx, dz); if (d < PLAY) continue;
    const ux = dx / d, uz = dz / d, F = Math.min(4e5, Math.max(0, K * (d - PLAY) + C * ((ends[1].vx - ends[0].vx) * ux + (ends[1].vz - ends[0].vz) * uz)));
    a.push(ends[0].x, ends[0].z, F * ux, 0, F * uz); b.push(ends[1].x, ends[1].z, -F * ux, 0, -F * uz);
  } };
}

/**
 * Aluminium honeycomb on a stiff back: it is crushed at a constant pressure and stays so. Blocks: [from height, to height, front, pressure in Pa], front: how far it stands out from its back plate.
 * Its face looks along its own -z. The back plate is at z = 0.
 */
export function honeycomb({ wide, blocks, cell = 0.06, ...rest }) {
  const o = body({ mu: 0.35, ...rest }), q = [0, 0, 0], nx = Math.round(wide / cell), low = Math.min(...blocks.map(b => b[0])), high = Math.max(...blocks.map(b => b[1])), ny = Math.ceil((high - low) / cell - 1e-6);
  const front = new Float32Array(nx * ny), stands = new Float32Array(nx * ny), hard = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const [a, b, out, p] of blocks) { const y = low + (j + 0.5) * cell; if (y > a && y < b && out >= stands[j * nx + i]) { stands[j * nx + i] = front[j * nx + i] = out; hard[j * nx + i] = p; } }
  o.shape = { kind: 'honeycomb', wide, blocks, nx, ny, cell, low, stands }; o.front = front; o.reach = Math.hypot(wide / 2, Math.max(...blocks.map(b => b[2])) + 0.3);
  const K = 6e5, deepest = Math.max(...blocks.map(b => b[2]));
  o.close = (x, y, z, by) => { o.local(x, y, z, q); return Math.abs(q[0]) < wide / 2 + by && y > low - by && y < high + by && q[2] > -deepest - by && q[2] < 0.6; };
  o.touch = (x, y, z, hit, area = 0.008) => {
    o.local(x, y, z, q);
    const i = Math.floor((q[0] + wide / 2) / cell), j = Math.floor((y - low) / cell);
    if (i < 0 || j < 0 || i >= nx || j >= ny || q[2] > 0.5) return false;
    const k = j * nx + i, depth = q[2] + front[k];
    if (depth <= 0) return false;
    if (front[k] > 0.03) { const most = hard[k] * area, over = depth - most / K; if (over > 0) front[k] = Math.max(0.03, front[k] - over); hit.depth = Math.min(depth, most / K); world(o, 0, 0, -1, hit); hit.k = K; hit.most = most * 1.1; return true; }
    hit.depth = depth; return world(o, 0, 0, -1, hit);
  };
  return o;
}
export const PSI = 6894.76;
/** The moving barrier of FMVSS 214 and 301: 3,015 lb, a face of honeycomb of 45 psi with a bumper of 245 psi in front of it. */
export const cart = rest => honeycomb({ wide: 66 * INCH, mass: 1368, spin: 2572, blocks: [[11 * INCH, 33 * INCH, 15 * INCH, 45 * PSI], [13 * INCH, 21 * INCH, 19 * INCH, 245 * PSI]].map(b => [b[0] - (rest.lower || 0), b[1] - (rest.lower || 0), b[2], b[3]]), rolls: 0, ...rest });
