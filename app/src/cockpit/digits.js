// Lit digits and lamps on the dials: small boxes in one draw. Seven strokes make a digit, as in the live game.
import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { lively } from '../render/finer.js';

const COLOURS = { amber: [1, 0.62, 0.12], white: [1, 1, 1], green: [0.15, 1, 0.3], red: [1, 0.12, 0.1], blue: [0.3, 0.45, 1], purple: [0.8, 0.3, 1], off: [0.07, 0.07, 0.08], orange: [1, 0.45, 0.05] };
const STROKES = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', N: 'ceg', R: 'eg', '-': 'g', ' ': '' };
// Where each stroke is: up and to the side as shares of the digit's size, and whether it stands.
const AT = { a: [0.5, 0], g: [0, 0], d: [-0.5, 0], f: [0.25, -0.5, true], b: [0.25, 0.5, true], e: [-0.25, -0.5, true], c: [-0.25, 0.5, true] };

export function createDigits(most = 70) {
  const changed = { value: 0 }; // 1 in the first picture with other digits, see finer.js
  const mesh = new InstancedMesh(new BoxGeometry(), lively(new MeshBasicMaterial(), changed), most), at = new Matrix4(), colours = Object.fromEntries(Object.entries(COLOURS).map(([k, c]) => [k, new Color().setRGB(...c, SRGBColorSpace)]));
  mesh.frustumCulled = false;
  mesh.count = 0;
  let sum = 0, shown = 0;
  mesh.onBeforeRender = () => { changed.value = sum === shown ? 0 : 1; shown = sum; };
  return {
    mesh,
    clear() { mesh.count = sum = 0; },
    /** A box around x, y, z, facing back to the driver: sx deep, sy high, sz wide. */
    lamp(x, y, z, sx, sy, sz, colour) {
      if (mesh.count >= most) return;
      mesh.setMatrixAt(mesh.count, at.makeScale(sx, sy, sz).setPosition(x, y, z));
      mesh.setColorAt(mesh.count++, colours[colour]);
      sum += mesh.count * (y * 7 + z * 13 + colours[colour].r * 3 + colours[colour].g * 5);
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    },
    /** Text of digits, N, R, - and spaces, h high, with its middle at y, z. */
    text(words, x, y, z, h, colour) {
      const w = h * 0.55, thick = h * 0.15;
      [...words].forEach((letter, k) => {
        const mid = z + (k - (words.length - 1) / 2) * w * 1.45;
        for (const s of STROKES[letter] || '') { const [up, aside, stands] = AT[s]; this.lamp(x, y + up * h, mid + aside * w, 0.03, stands ? h / 2 : thick, stands ? thick : w, colour); }
      });
    },
    dispose() { mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); },
  };
}
