// A dirt skid pad beside the road: packed ground, the circles to drive and the slalom's line. Its cones are objects, see physics/props.js.
import { RINGS } from '../../physics/dirt-test.js';

export function buildDirtPad(X) {
  const { x0, z0, x1, z1 } = X.T.area, { main, asp } = X, tile = 200, up = [0, 1, 0], [cx, cz] = X.T.middle;
  for (let x = x0; x < x1; x += tile) for (let z = z0; z < z1; z += tile) {
    const xb = Math.min(x1, x + tile), zb = Math.min(z1, z + tile);
    main.quad([x, 0.3, z], [xb, 0.3, z], [xb, 0.3, zb], [x, 0.3, zb], asp, 11, up);
  }
  const ring = (r, half, colour, y) => {
    const n = Math.round(r / 7);
    for (let k = 0; k < n; k++) {
      const p = (at, far) => [cx + Math.cos(at / n * 2 * Math.PI) * far, y, cz + Math.sin(at / n * 2 * Math.PI) * far];
      main.quad(p(k, r - half), p(k + 1, r - half), p(k + 1, r + half), p(k, r + half), colour, y > 0.35 ? 8 : 11, up);
    }
  };
  for (const r of RINGS) { ring(r + 45, 26, asp.map(v => v * 0.8), 0.33); ring(r, 2.5, [0.92, 0.92, 0.92], 0.36); }
}
