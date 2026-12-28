// Where a cabin has windows: a small round picture, white where a ray from its middle gets out. app/src/render/race-cloth.js looks up in it what shiny surfaces inside can mirror.
import { rayTree } from './ray-tree.mjs';

const WIDE = 64, HIGH = 32, EACH = 4;
/** corners: of all triangles that hide something, nine numbers each, in the car's units. at: the middle; half: half the size of the box that stands for the cabin; reach: what is further away counts as outside. */
export function openness(corners, { at, half, reach }) {
  const tree = rayTree(corners), map = new Uint8Array(WIDE * HIGH);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) {
    let open = 0;
    for (let j = 0; j < EACH; j++) for (let i = 0; i < EACH; i++) {
      const a = ((x + (i + 0.5) / EACH) / WIDE - 0.5) * 2 * Math.PI, b = (y + (j + 0.5) / EACH) / HIGH * Math.PI;
      if (tree.hit(...at, Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a), reach) >= reach) open++;
    }
    map[y * WIDE + x] = Math.round(open / EACH ** 2 * 255);
  }
  return { at, half, wide: WIDE, high: HIGH, map: Buffer.from(map).toString('base64') };
}
