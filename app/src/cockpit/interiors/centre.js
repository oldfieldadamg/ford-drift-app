// The screen in the middle of the dash, as a thing in the car. What is on it comes later: centre-screen.js.
import { BufferAttribute, BufferGeometry, CanvasTexture, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { finer } from '../../render/finer.js';

export const W = 768, H = 432;

/** centre: { frame: from kit.js, w, h }. canvas: () => a canvas element. */
export function centreScreen(id, { frame, w, h }, canvas = () => document.createElement('canvas')) {
  const paper = canvas(), g = new BufferGeometry();
  Object.assign(paper, { width: W, height: H });
  g.setAttribute('position', new BufferAttribute(Float32Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => frame.at(a * w / 2, b * h / 2, 0.01))), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const map = Object.assign(new CanvasTexture(paper), { colorSpace: SRGBColorSpace, anisotropy: 4 }), mesh = new Mesh(g, finer(new MeshBasicMaterial({ map, color: 0xd8d8d8 })));
  mesh.frustumCulled = false;
  import('./centre-screen.js').then(m => { m.SCREENS[id](paper.getContext('2d')); map.needsUpdate = true; }, console.info); // until then it is black, as if it were off
  mesh.userData.dispose = () => { map.dispose(); mesh.material.dispose(); };
  return mesh;
}
