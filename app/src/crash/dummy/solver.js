// Rigid bodies held together by stiff joints: the bones of the crash test dummy. Every joint is a very hard spring with a damper, so the force in it is what the load cell of a real dummy reads.
// Metres, kilograms, seconds, newtons. x to the left, y up, z forward, as in the crash lab. A body has its middle (P), its turn (Q: x, y, z, w), speed (V) and turning speed (W, in the world).
const MOST = 40;

/** The rotation of a quaternion as nine numbers, by rows. */
export function matrixOf(Q, i, R, o) {
  const x = Q[i], y = Q[i + 1], z = Q[i + 2], w = Q[i + 3], xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z;
  R[o] = 1 - 2 * (yy + zz); R[o + 1] = 2 * (xy - wz); R[o + 2] = 2 * (xz + wy); R[o + 3] = 2 * (xy + wz); R[o + 4] = 1 - 2 * (xx + zz); R[o + 5] = 2 * (yz - wx); R[o + 6] = 2 * (xz - wy); R[o + 7] = 2 * (yz + wx); R[o + 8] = 1 - 2 * (xx + yy);
}
export const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const back = q => [-q[0], -q[1], -q[2], q[3]];
/** A turn by an angle around an axis. */
export const turned = (axis, a) => { const s = Math.sin(a / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(a / 2)]; };
export const rotate = (q, v) => { const t = times(times(q, [v[0], v[1], v[2], 0]), back(q)); return [t[0], t[1], t[2]]; };
/** The turn that brings the axes of the world onto three axes at right angles. */
export function turnOf(x, y, z) {
  const t = x[0] + y[1] + z[2]; let q;
  if (t > 0) { const s = 2 * Math.sqrt(t + 1); q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
  return q;
}

export function createSolver({ dt, gravity = 9.81 }) {
  const P = new Float64Array(MOST * 3), Q = new Float64Array(MOST * 4), V = new Float64Array(MOST * 3), W = new Float64Array(MOST * 3), F = new Float64Array(MOST * 3), T = new Float64Array(MOST * 3), A = new Float64Array(MOST * 3), R = new Float64Array(MOST * 9), light = new Float64Array(MOST), I = new Float64Array(MOST * 3), names = [], joints = []; let n = 0;
  const self = {
    P, Q, V, W, F, T, A, R, I, light, names, joints, dt, gravity,
    get n() { return n; },
    /** A new body; returns its number. inertia: around its own axes, kg m². */
    body({ name, mass, inertia, at, q = [0, 0, 0, 1] }) { const b = n++; names.push(name); P.set(at, b * 3); Q.set(q, b * 4); light[b] = mass > 0 ? 1 / mass : 0; I.set(inertia, b * 3); matrixOf(Q, b * 4, R, b * 9); return b; },
    /** From now on something else says where this body is and how fast. */
    hold(b) { light[b] = 0; },
    mass: b => (light[b] ? 1 / light[b] : Infinity),
    ready() { for (let b = 0; b < n; b++) matrixOf(Q, b * 4, R, b * 9); },
    /** A place of a body, given in the body, in the world. */
    out(b, p) { const o = b * 9, i = b * 3; return [P[i] + R[o] * p[0] + R[o + 1] * p[1] + R[o + 2] * p[2], P[i + 1] + R[o + 3] * p[0] + R[o + 4] * p[1] + R[o + 5] * p[2], P[i + 2] + R[o + 6] * p[0] + R[o + 7] * p[1] + R[o + 8] * p[2]]; },
    /** A place of the world, given in the body. */
    into(b, p) { const o = b * 9, i = b * 3, x = p[0] - P[i], y = p[1] - P[i + 1], z = p[2] - P[i + 2]; return [R[o] * x + R[o + 3] * y + R[o + 6] * z, R[o + 1] * x + R[o + 4] * y + R[o + 7] * z, R[o + 2] * x + R[o + 5] * y + R[o + 8] * z]; },
    /** How fast a place (in the world) of a body moves. */
    speed(b, x, y, z, to) { const i = b * 3, rx = x - P[i], ry = y - P[i + 1], rz = z - P[i + 2]; to[0] = V[i] + W[i + 1] * rz - W[i + 2] * ry; to[1] = V[i + 1] + W[i + 2] * rx - W[i] * rz; to[2] = V[i + 2] + W[i] * ry - W[i + 1] * rx; return to; },
    /** Pushes on a body at a place of the world. */
    push(b, x, y, z, fx, fy, fz) { const i = b * 3, rx = x - P[i], ry = y - P[i + 1], rz = z - P[i + 2]; F[i] += fx; F[i + 1] += fy; F[i + 2] += fz; T[i] += ry * fz - rz * fy; T[i + 1] += rz * fx - rx * fz; T[i + 2] += rx * fy - ry * fx; },
    /**
     * Joins two bodies at a place of the world. k: how hard the joint is, N/m. bend: how it resists turning away from how the two stand now (or from `rest`, the turn of b seen from a):
     * { up: [x, y, z], down: [x, y, z]: N m per radian in either direction; more: the same per cubed radian; damp: N m s; give: share of the spring's moment that is gone on the way back, as in rubber; rub: N m of friction; least, most: where the stops are, radians; stop: how hard they are }
     */
    join({ name, a, b, at, k, damp = 0.35, bend, rest }) {
      const qa = [...Q.subarray(a * 4, a * 4 + 4)], qb = [...Q.subarray(b * 4, b * 4 + 4)], pa = self.into(a, at), pb = self.into(b, at);
      const easy = (o, p) => light[o] + (p[0] ** 2 + p[1] ** 2 + p[2] ** 2) * (light[o] ? 1 / Math.max(...I.subarray(o * 3, o * 3 + 3)) : 0), all = v => (v === undefined ? [0, 0, 0] : typeof v === 'number' ? [v, v, v] : v), up = all(bend.up);
      const j = { name, a, b, pa: Float64Array.from(pa), pb: Float64Array.from(pb), k, c: 2 * damp * Math.sqrt(k / (easy(a, pa) + easy(b, pb))), rest: Float64Array.from(back(rest || times(back(qa), qb))), up: Float64Array.from(up), down: Float64Array.from(bend.down ? all(bend.down) : up), more: Float64Array.from(all(bend.more)), damp: Float64Array.from(all(bend.damp)), give: (bend.give || 0) / 2, rub: bend.rub || 0, least: Float64Array.from(all(bend.least ?? -9)), most: Float64Array.from(all(bend.most ?? 9)), stop: bend.stop || 0, force: new Float64Array(3), moment: new Float64Array(3), turn: new Float64Array(3) };
      joints.push(j); return j;
    },
    /** Starts a step: weight, and what the joints do. After it everything else may push. */
    begin() {
      for (let b = 0; b < n; b++) { const i = b * 3; matrixOf(Q, b * 4, R, b * 9); F[i] = F[i + 2] = 0; F[i + 1] = light[b] ? -gravity / light[b] : 0; T[i] = T[i + 1] = T[i + 2] = 0; }
      for (const j of joints) {
        const { a, b, pa, pb, force, moment, turn } = j, ia = a * 3, ib = b * 3, ra = a * 9, rb = b * 9;
        const ax = R[ra] * pa[0] + R[ra + 1] * pa[1] + R[ra + 2] * pa[2], ay = R[ra + 3] * pa[0] + R[ra + 4] * pa[1] + R[ra + 5] * pa[2], az = R[ra + 6] * pa[0] + R[ra + 7] * pa[1] + R[ra + 8] * pa[2];
        const bx = R[rb] * pb[0] + R[rb + 1] * pb[1] + R[rb + 2] * pb[2], by = R[rb + 3] * pb[0] + R[rb + 4] * pb[1] + R[rb + 5] * pb[2], bz = R[rb + 6] * pb[0] + R[rb + 7] * pb[1] + R[rb + 8] * pb[2];
        const vx = V[ib] + W[ib + 1] * bz - W[ib + 2] * by - V[ia] - W[ia + 1] * az + W[ia + 2] * ay, vy = V[ib + 1] + W[ib + 2] * bx - W[ib] * bz - V[ia + 1] - W[ia + 2] * ax + W[ia] * az, vz = V[ib + 2] + W[ib] * by - W[ib + 1] * bx - V[ia + 2] - W[ia] * ay + W[ia + 1] * ax;
        const fx = -j.k * (P[ib] + bx - P[ia] - ax) - j.c * vx, fy = -j.k * (P[ib + 1] + by - P[ia + 1] - ay) - j.c * vy, fz = -j.k * (P[ib + 2] + bz - P[ia + 2] - az) - j.c * vz; // on b
        force[0] = fx; force[1] = fy; force[2] = fz;
        F[ib] += fx; F[ib + 1] += fy; F[ib + 2] += fz; F[ia] -= fx; F[ia + 1] -= fy; F[ia + 2] -= fz;
        T[ib] += by * fz - bz * fy; T[ib + 1] += bz * fx - bx * fz; T[ib + 2] += bx * fy - by * fx; T[ia] -= ay * fz - az * fy; T[ia + 1] -= az * fx - ax * fz; T[ia + 2] -= ax * fy - ay * fx;
        // ---- how far b is turned, seen from a: conj(qa) qb conj(rest)
        const oa = a * 4, ob = b * 4, x1 = -Q[oa], y1 = -Q[oa + 1], z1 = -Q[oa + 2], w1 = Q[oa + 3], x2 = Q[ob], y2 = Q[ob + 1], z2 = Q[ob + 2], w2 = Q[ob + 3];
        const x3 = w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, y3 = w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, z3 = w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w3 = w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2, [x4, y4, z4, w4] = j.rest;
        let qx = w3 * x4 + x3 * w4 + y3 * z4 - z3 * y4, qy = w3 * y4 - x3 * z4 + y3 * w4 + z3 * x4, qz = w3 * z4 + x3 * y4 - y3 * x4 + z3 * w4, qw = w3 * w4 - x3 * x4 - y3 * y4 - z3 * z4; if (qw < 0) { qx = -qx; qy = -qy; qz = -qz; qw = -qw; }
        const s = Math.sqrt(qx * qx + qy * qy + qz * qz), h = s > 1e-9 ? 2 * Math.atan2(s, qw) / s : 2; turn[0] = qx * h; turn[1] = qy * h; turn[2] = qz * h;
        const wx = W[ib] - W[ia], wy = W[ib + 1] - W[ia + 1], wz = W[ib + 2] - W[ia + 2], sp = [R[ra] * wx + R[ra + 3] * wy + R[ra + 6] * wz, R[ra + 1] * wx + R[ra + 4] * wy + R[ra + 7] * wz, R[ra + 2] * wx + R[ra + 5] * wy + R[ra + 8] * wz], still = j.rub / (0.4 + Math.sqrt(wx * wx + wy * wy + wz * wz));
        for (let q = 0; q < 3; q++) { const t = turn[q], K = t > 0 ? j.up[q] : j.down[q], over = t > j.most[q] ? t - j.most[q] : t < j.least[q] ? t - j.least[q] : 0, way = j.give ? 1 - j.give + j.give * Math.tanh(t > 0 ? sp[q] / 1.5 : -sp[q] / 1.5) : 1; moment[q] = -((K * t + j.more[q] * t * t * t) * way + j.damp[q] * sp[q] + still * sp[q]); if (over) moment[q] -= j.stop * over + (sp[q] * over > 0 ? j.stop * 0.01 * sp[q] : 0); } // on b, seen from a
        const mx = R[ra] * moment[0] + R[ra + 1] * moment[1] + R[ra + 2] * moment[2], my = R[ra + 3] * moment[0] + R[ra + 4] * moment[1] + R[ra + 5] * moment[2], mz = R[ra + 6] * moment[0] + R[ra + 7] * moment[1] + R[ra + 8] * moment[2];
        T[ib] += mx; T[ib + 1] += my; T[ib + 2] += mz; T[ia] -= mx; T[ia + 1] -= my; T[ia + 2] -= mz;
      }
    },
    /** Ends it: everything moves on by dt. */
    end() {
      for (let b = 0; b < n; b++) {
        const m = light[b]; if (!m) continue; const i = b * 3, o = b * 9, q = b * 4;
        A[i] = F[i] * m; A[i + 1] = F[i + 1] * m; A[i + 2] = F[i + 2] * m; V[i] += A[i] * dt; V[i + 1] += A[i + 1] * dt; V[i + 2] += A[i + 2] * dt; P[i] += V[i] * dt; P[i + 1] += V[i + 1] * dt; P[i + 2] += V[i + 2] * dt;
        // turning, around the body's own axes, with what a spinning body does by itself (Euler)
        let ux = R[o] * W[i] + R[o + 3] * W[i + 1] + R[o + 6] * W[i + 2], uy = R[o + 1] * W[i] + R[o + 4] * W[i + 1] + R[o + 7] * W[i + 2], uz = R[o + 2] * W[i] + R[o + 5] * W[i + 1] + R[o + 8] * W[i + 2];
        const tx = R[o] * T[i] + R[o + 3] * T[i + 1] + R[o + 6] * T[i + 2], ty = R[o + 1] * T[i] + R[o + 4] * T[i + 1] + R[o + 7] * T[i + 2], tz = R[o + 2] * T[i] + R[o + 5] * T[i + 1] + R[o + 8] * T[i + 2], a = I[i], c = I[i + 1], d = I[i + 2], ox = ux, oy = uy, oz = uz;
        ux += (tx - (d - c) * oy * oz) / a * dt; uy += (ty - (a - d) * oz * ox) / c * dt; uz += (tz - (c - a) * ox * oy) / d * dt;
        const wx = W[i] = R[o] * ux + R[o + 1] * uy + R[o + 2] * uz, wy = W[i + 1] = R[o + 3] * ux + R[o + 4] * uy + R[o + 5] * uz, wz = W[i + 2] = R[o + 6] * ux + R[o + 7] * uy + R[o + 8] * uz, h = dt / 2, x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3];
        const nx = x + h * (wx * w + wy * z - wz * y), ny = y + h * (wy * w + wz * x - wx * z), nz = z + h * (wz * w + wx * y - wy * x), nw = w - h * (wx * x + wy * y + wz * z), l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw); Q[q] = nx * l; Q[q + 1] = ny * l; Q[q + 2] = nz * l; Q[q + 3] = nw * l;
      }
    },
  };
  return self;
}
