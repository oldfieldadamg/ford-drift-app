// Skeletons of the animals, without a screen: poses from recorded movements, mixed and bent further by hand. The files come from tools/wildlife/make.py.
//
// At rest no bone is turned, and every turn is written in the axes of the animal: x forward, y up, z to its right. So bend(pose, 'Head', 'y', 0.5) turns the head to the left
// (from above, y up) whatever the bone looked like in its file.

const AXES = { x: 0, y: 1, z: 2 };

/** about: one animal from wildlife.json. data: the ArrayBuffer of wildlife.bin. */
export function createRig(about, data) {
  const n = about.bones.length, names = about.bones.map(b => b[0]), parent = Int16Array.from(about.bones, b => b[1] ?? -1), rest = Float32Array.from(about.bones.flatMap(b => b[2]));
  const clips = Object.fromEntries(Object.entries(about.clips).map(([name, c]) => [name, { ...c, turns: new Int16Array(data, c.at, c.n * n * 4), moves: new Int16Array(data, c.moves, c.n * 3) }]));
  const index = Object.fromEntries(names.map((name, i) => [name, i])), world = new Float32Array(n * 4), place = new Float32Array(n * 3);
  const bone = b => { const i = index[b]; if (i === undefined) throw new Error(`No bone ${b}`); return i; };

  const rig = {
    n, names, rest, clips,
    /** move: of the first bone, in metres. turns: a quaternion a bone. */
    pose() { const p = { move: new Float32Array(3), turns: new Float32Array(n * 4) }; for (let i = 3; i < n * 4; i += 4) p.turns[i] = 1; return p; },
    copy(to, from) { to.move.set(from.move); to.turns.set(from.turns); return to; },
    /** The pose of a movement at a point of it, 0 to 1. once: a movement that ends, so 1 is its last picture and not its first again. */
    sample(to, name, at, once = false) {
      const c = clips[name], t = once ? Math.min(1, Math.max(0, at)) * (c.n - 1) : (at - Math.floor(at)) * c.n, i = Math.min(c.n - 1, Math.floor(t)), j = once ? Math.min(c.n - 1, i + 1) : (i + 1) % c.n, f = t - i;
      for (let k = 0; k < 3; k++) to.move[k] = (c.moves[i * 3 + k] * (1 - f) + c.moves[j * 3 + k] * f) / 10000;
      const a = i * n * 4, b = j * n * 4, T = c.turns, q = to.turns;
      for (let k = 0; k < n * 4; k += 4) {
        const s = T[a + k] * T[b + k] + T[a + k + 1] * T[b + k + 1] + T[a + k + 2] * T[b + k + 2] + T[a + k + 3] * T[b + k + 3] < 0 ? -f : f, r = 1 - f;
        put(q, k, T[a + k] * r + T[b + k] * s, T[a + k + 1] * r + T[b + k + 1] * s, T[a + k + 2] * r + T[b + k + 2] * s, T[a + k + 3] * r + T[b + k + 3] * s);
      }
      return to;
    },
    /** Moves a pose towards another. only: a share for each bone, 0 to 1. */
    blend(to, other, by, only) {
      if (by <= 0) return to;
      if (!only || only[0]) for (let k = 0; k < 3; k++) to.move[k] += (other.move[k] - to.move[k]) * by * (only ? only[0] : 1);
      const q = to.turns, o = other.turns;
      for (let i = 0; i < n; i++) {
        const w = only ? by * only[i] : by, k = i * 4;
        if (!w) continue;
        const s = q[k] * o[k] + q[k + 1] * o[k + 1] + q[k + 2] * o[k + 2] + q[k + 3] * o[k + 3] < 0 ? -w : w, r = 1 - w;
        put(q, k, q[k] * r + o[k] * s, q[k + 1] * r + o[k + 1] * s, q[k + 2] * r + o[k + 2] * s, q[k + 3] * r + o[k + 3] * s);
      }
      return to;
    },
    /** Turns a bone further, about an axis of the bone before it. */
    bend(to, name, axis, angle) {
      if (!angle) return to;
      const k = bone(name) * 4, q = to.turns, h = Math.sin(angle / 2), c = Math.cos(angle / 2), a = AXES[axis], x = a === 0 ? h : 0, y = a === 1 ? h : 0, z = a === 2 ? h : 0;
      const qx = q[k], qy = q[k + 1], qz = q[k + 2], qw = q[k + 3];
      q[k] = c * qx + x * qw + y * qz - z * qy;
      q[k + 1] = c * qy + y * qw + z * qx - x * qz;
      q[k + 2] = c * qz + z * qw + x * qy - y * qx;
      q[k + 3] = c * qw - x * qx - y * qy - z * qz;
      return to;
    },
    /** Shares for blend(): the named bones and all that hang on them. */
    part(...from) { const out = new Float32Array(n), roots = from.map(bone); for (let i = 0; i < n; i++) if (roots.includes(i) || parent[i] >= 0 && out[parent[i]]) out[i] = 1; return out; },
    /** Matrices for the graphics card, sixteen numbers a bone. */
    matrices(p, out) {
      const q = p.turns;
      for (let i = 0; i < n; i++) {
        const k = i * 4, m = i * 3, up = parent[i], u = up * 4, v = up * 3;
        if (up < 0) { for (let e = 0; e < 4; e++) world[k + e] = q[k + e]; for (let e = 0; e < 3; e++) place[m + e] = rest[m + e] + (i ? 0 : p.move[e]); if (i) for (let e = 0; e < 3; e++) place[m + e] += p.move[e]; } else {
          const ax = world[u], ay = world[u + 1], az = world[u + 2], aw = world[u + 3], bx = q[k], by = q[k + 1], bz = q[k + 2], bw = q[k + 3];
          world[k] = aw * bx + ax * bw + ay * bz - az * by;
          world[k + 1] = aw * by - ax * bz + ay * bw + az * bx;
          world[k + 2] = aw * bz + ax * by - ay * bx + az * bw;
          world[k + 3] = aw * bw - ax * bx - ay * by - az * bz;
          const x = rest[m] - rest[v], y = rest[m + 1] - rest[v + 1], z = rest[m + 2] - rest[v + 2], tx = 2 * (ay * z - az * y), ty = 2 * (az * x - ax * z), tz = 2 * (ax * y - ay * x);
          place[m] = place[v] + x + aw * tx + ay * tz - az * ty;
          place[m + 1] = place[v + 1] + y + aw * ty + az * tx - ax * tz;
          place[m + 2] = place[v + 2] + z + aw * tz + ax * ty - ay * tx;
        }
        const x = world[k], y = world[k + 1], z = world[k + 2], w = world[k + 3], o = i * 16, rx = rest[m], ry = rest[m + 1], rz = rest[m + 2];
        const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - w * z), c = 2 * (x * z + w * y), d = 2 * (x * y + w * z), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - w * x), g = 2 * (x * z - w * y), h = 2 * (y * z + w * x), l = 1 - 2 * (x * x + y * y);
        out[o] = a; out[o + 1] = d; out[o + 2] = g; out[o + 3] = 0; out[o + 4] = b; out[o + 5] = e; out[o + 6] = h; out[o + 7] = 0; out[o + 8] = c; out[o + 9] = f; out[o + 10] = l; out[o + 11] = 0;
        out[o + 12] = place[m] - a * rx - b * ry - c * rz; out[o + 13] = place[m + 1] - d * rx - e * ry - f * rz; out[o + 14] = place[m + 2] - g * rx - h * ry - l * rz; out[o + 15] = 1;
      }
      return out;
    },
    /** Where a joint is, after matrices(): metres in the axes of the animal. */
    at(name, out = []) { const m = bone(name) * 3; for (let k = 0; k < 3; k++) out[k] = place[m + k]; return out; },
  };
  return rig;
}

function put(q, k, x, y, z, w) { const s = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1); q[k] = x * s; q[k + 1] = y * s; q[k + 2] = z * s; q[k + 3] = w * s; }
