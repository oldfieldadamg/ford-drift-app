// The snorkel, after Mishimoto's Borne: a box that lies on the wing, a duct along the pillar of the windscreen, and on a clamp the head that looks ahead. Its way is measured on each truck (intake in truck-mounts.js), so that it lies against the body.
import { METAL } from './build.js';

export function snorkel(s, m) {
  const { side, duct, brace, rib, foot } = m.intake, [x, y, z] = duct.at(-1);
  s.only(side, () => {
    s.loft(duct);
    if (foot) s.loft(foot, { steps: 4, seg: 32 });
    if (rib) s.loft(duct.slice(0, rib).map(([a, b, c, w, d], k) => [a - (k ? 0 : 30), b - w * 0.34, c + 6, w * 0.4, d, 7]), { seg: 16 }); // the raised band along the box
    s.box(brace[0] - 24, brace[0] + 24, brace[1] - 16, brace[1] + 16, brace[2] - 14, z, { edge: 4 });
    // The clamp and the head
    s.round([x, y - 8, z], [0, 1, 0], [[50, 0], [53, 1], [53, 13], [50, 14]], { seg: 24, kind: METAL, color: 'alu' });
    s.round([x + 6, y - 1, z + 54], [1, 0, 0], [[5, -14], [5, 14], [0, 14]], { seg: 6, kind: METAL, color: 'steel' });
    const rows = s.loft([[x, y + 2, z, 52, 52, 2], [x - 2, y + 40, z, 54, 55, 2.1], [x + 10, y + 84, z, 60, 60, 2.6], [x + 54, y + 116, z, 66, 71, 3.4], [x + 118, y + 122, z, 64, 78, 4.6]], { ends: false, seg: 28 });
    const rim = rows.at(-1), mid = [0, 1, 2].map(j => rim.slice(1).reduce((t, p) => t + p[j], 0) / (rim.length - 1)), inside = rim.map(p => [p[0] - 16, mid[1] + (p[1] - mid[1]) * 0.9, mid[2] + (p[2] - mid[2]) * 0.9]);
    s.sheet([rim, rim.map((p, k) => [p[0], inside[k][1], inside[k][2]])]);
    s.sheet([rim.map((p, k) => [p[0], inside[k][1], inside[k][2]]), inside]);
    s.sheet([inside, inside.map(() => [mid[0] - 16, mid[1], mid[2]])], { color: 'dark' });
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { // honeycomb
      const dz = i * 18, dy = j * 20 + (i % 2 ? 10 : 0);
      if (Math.abs(dz) < 62 && Math.abs(dy) < 50) s.round([mid[0] - 7, mid[1] + dy, mid[2] + dz], [1, 0, 0], [[9.4, 0], [11.6, 3], [11.6, -3]], { seg: 6 });
    }
  });
}
