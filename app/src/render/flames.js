// Flames from the exhausts while boosting.
import { AdditiveBlending, BufferAttribute, ConeGeometry, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** length: of the car, whose model has its middle at 0 and points to +X. */
export function createFlames(length) {
  const cone = (radius, long, z, colour) => {
    const g = new ConeGeometry(radius, long, 8, 1, true).rotateZ(Math.PI / 2).translate(-long / 2, 2.8, z), n = g.attributes.position.count;
    return g.setAttribute('color', new BufferAttribute(new Float32Array(Array.from({ length: n }, () => colour).flat()), 3));
  };
  const geometry = mergeGeometries([-6, 6].flatMap(z => [cone(1.3, 16, z, [1, 0.26, 0.01]), cone(0.7, 9, z, [1, 0.88, 0.45])]));
  const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const mesh = new Mesh(geometry, material);
  mesh.position.x = -length / 2 + 0.5;
  mesh.visible = false;
  mesh.renderOrder = 2;
  return {
    mesh,
    update(on) { mesh.visible = !!on; if (on) mesh.scale.x = 0.8 + Math.random() * 0.7; },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
