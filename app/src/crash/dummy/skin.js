// The outside of the dummy as a belt or an airbag feels it: smooth bodies whose distance and direction to any place are known by formula.
/** Each: part, box { at, half, round } or rod { a, b, r, r2 }, in the part's own axes. front: the ribs behind it give way. */
export const SKIN = [
  { part: 'thorax', at: [0, -0.002, 0.0155], half: [0.16, 0.15, 0.1105], round: 0.088, front: true }, { part: 'abdomen', at: [0, 0, 0.004], half: [0.15, 0.10, 0.108], round: 0.085 }, { part: 'pelvis', at: [0, -0.027, -0.002], half: [0.172, 0.123, 0.1], round: 0.05 },
  { part: 'thorax', a: [0.045, 0.150, -0.008], b: [0.152, 0.118, -0.016], r: 0.052 }, { part: 'thorax', a: [-0.045, 0.150, -0.008], b: [-0.152, 0.118, -0.016], r: 0.052 }, { part: 'thorax', a: [0, 0.14, -0.015], b: [0, 0.22, -0.012], r: 0.05 }, { part: 'neck1', a: [0, -0.02, 0], b: [0, 0.02, 0], r: 0.045 }, { part: 'neck2', a: [0, -0.02, 0], b: [0, 0.02, 0], r: 0.045 },
  { part: 'thighL', a: [0, 0.1, -0.012], b: [0, -0.2, 0], r: 0.075, r2: 0.06 }, { part: 'thighR', a: [0, 0.1, -0.012], b: [0, -0.2, 0], r: 0.075, r2: 0.06 }, { part: 'thighL', a: [0, 0.2, -0.015], b: [0, 0.1, -0.015], r: 0.05 }, { part: 'thighR', a: [0, 0.2, -0.015], b: [0, 0.1, -0.015], r: 0.05 }, // they leave a crease in front of the pelvis, where the lap belt lies
  { part: 'upperarmL', a: [0, 0.13, 0], b: [0, -0.13, 0], r: 0.05, r2: 0.043, arm: true }, { part: 'upperarmR', a: [0, 0.13, 0], b: [0, -0.13, 0], r: 0.05, r2: 0.043, arm: true }, { part: 'forearmL', a: [0, 0.11, 0], b: [0, -0.12, 0], r: 0.042, r2: 0.03, arm: true }, { part: 'forearmR', a: [0, 0.11, 0], b: [0, -0.12, 0], r: 0.042, r2: 0.03, arm: true }, { part: 'handL', a: [0, 0.02, 0], b: [0, -0.1, 0], r: 0.034, r2: 0.024, arm: true }, { part: 'handR', a: [0, 0.02, 0], b: [0, -0.1, 0], r: 0.034, r2: 0.024, arm: true },
  { part: 'head', a: [0, 0.034, -0.012], b: [0, 0.030, 0.026], r: 0.078, r2: 0.072, head: true }, { part: 'head', a: [0, -0.030, 0.043], b: [0, -0.074, 0.044], r: 0.055, r2: 0.036, head: true }, { part: 'neck3', a: [0, -0.02, 0], b: [0, 0.02, 0], r: 0.045 },
];

/** How far a place (in the part's axes) is outside of a shape; o gets the direction out, in o[0..2]. sunk: how far the ribs are in. */
export function outside(s, x, y, z, o, sunk = 0) {
  if (s.front && sunk) { const f = z < -0.02 ? 0 : z > 0.05 ? 1 : (z + 0.02) / 0.07, g = y > 0.13 ? 0 : y < 0.07 ? 1 : (0.13 - y) / 0.06; z += sunk * f * g; }
  if (s.half) {
    const { at, half, round } = s, px = x - at[0], py = y - at[1], pz = z - at[2], hx = half[0] - round, hy = half[1] - round, hz = half[2] - round, qx = Math.abs(px) - hx, qy = Math.abs(py) - hy, qz = Math.abs(pz) - hz;
    if (qx > 0 || qy > 0 || qz > 0) { const a = Math.max(0, qx), b = Math.max(0, qy), c = Math.max(0, qz), l = Math.sqrt(a * a + b * b + c * c); o[0] = px < 0 ? -a / l : a / l; o[1] = py < 0 ? -b / l : b / l; o[2] = pz < 0 ? -c / l : c / l; return l - round; }
    o[0] = o[1] = o[2] = 0; if (qx > qy && qx > qz) { o[0] = px < 0 ? -1 : 1; return qx - round; } if (qy > qz) { o[1] = py < 0 ? -1 : 1; return qy - round; } o[2] = pz < 0 ? -1 : 1; return qz - round;
  }
  const { a, b, r, r2 = r } = s, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let h = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; o[0] = dx / l; o[1] = dy / l; o[2] = dz / l; return l - r - (r2 - r) * h;
}
