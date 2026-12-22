// Collects many flat or boxy pieces into one geometry, so a whole pad is a few draw calls.
import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, SRGBColorSpace } from 'three';

const box = new BoxGeometry(1, 1, 1).toNonIndexed(), P = box.getAttribute('position').array, N = box.getAttribute('normal').array;

export function createShapes() {
  const position = [], normal = [], color = [], c = new Color();
  const tint = ([r, g, b], n) => { c.setRGB(r, g, b, SRGBColorSpace); for (let i = 0; i < n; i++) color.push(c.r, c.g, c.b); };
  return {
    /** Four corners [x, y, z] of a flat piece facing up. */
    quad(a, b, d, e, col) {
      const up = (b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]) > 0;
      position.push(...(up ? [a, b, d, a, d, e] : [a, d, b, a, e, d]).flat());
      for (let i = 0; i < 6; i++) normal.push(0, 1, 0);
      tint(col, 6);
    },
    /** A box around (x, y, z), turned by yaw like the colliders. */
    box(x, y, z, w, h, d, col, yaw = 0) {
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      for (let i = 0; i < P.length; i += 3) {
        const px = P[i] * w, pz = P[i + 2] * d;
        position.push(x + px * cos + pz * sin, y + P[i + 1] * h, z - px * sin + pz * cos);
        normal.push(N[i] * cos + N[i + 2] * sin, N[i + 1], -N[i] * sin + N[i + 2] * cos);
      }
      tint(col, P.length / 3);
    },
    geometry() {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(position, 3));
      g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
      g.setAttribute('color', new Float32BufferAttribute(color, 3));
      return g;
    },
  };
}
