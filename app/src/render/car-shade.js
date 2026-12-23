// The shade under the other cars, so that they stand on the road and do not float: one draw for all of them, and it reads no pictures.
// The player's own is in world/surface.js, which the other cars cannot use: every point of the ground would have to look at every car.
import { BufferAttribute, BufferGeometry, CustomBlending, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, SrcColorFactor, Vector3, ZeroFactor } from 'three';

const SOFT = 7, FAR = 1600; // how far the shade reaches past the car, and from where on it cannot be seen

export function createCarShade(most = 16) {
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(Float32Array.of(-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5), 3)).setIndex([0, 1, 2, 0, 2, 3]);
  const material = new ShaderMaterial({
    // what is there already, made darker: the road keeps its pattern
    transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: 2,
    vertexShader: `varying vec2 at; varying vec2 hw; varying float far;
void main() {
  hw = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz)) * 0.5; // the square, half its length and width
  at = position.xz * 2.0 * hw;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  far = gl_Position.w;
}`,
    fragmentShader: `varying vec2 at; varying vec2 hw; varying float far;
void main() {
  float past = length(max(abs(at) - (hw - ${SOFT.toFixed(1)}) * vec2(0.9, 0.82), 0.0)) - 1.0;
  gl_FragColor = vec4(vec3(1.0 - 0.45 * (1.0 - smoothstep(-3.0, ${SOFT.toFixed(1)}, past)) * (1.0 - smoothstep(${(FAR / 2).toFixed(1)}, ${FAR.toFixed(1)}, far))), 1.0);
}`,
  });
  const mesh = new InstancedMesh(geometry, material, most), m = new Matrix4(), place = new Vector3(), turn = new Quaternion(), angles = new Euler(0, 0, 0, 'YZX'), size = new Vector3(1, 1, 1);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false; // the cars are all over the track
  mesh.renderOrder = 0.4; // under tyre marks and smoke
  mesh.count = 0;
  mesh.visible = false;
  return {
    mesh,
    /** list: [{ pose, dims: { len, wid } }]. at: the player's pose. */
    update(list, at) {
      let n = 0;
      for (const { pose, dims } of list) {
        if (n === most || !dims || pose.rolling || Math.hypot(pose.x - at.x, pose.y - at.y) > FAR) continue;
        turn.setFromEuler(angles.set(pose.gr, -pose.a, pose.gp));
        mesh.setMatrixAt(n++, m.compose(place.set(pose.x, pose.z + 0.3, pose.y), turn, size.set(dims.len + SOFT * 2, 1, dims.wid + SOFT * 2)));
      }
      mesh.count = n;
      mesh.visible = n > 0;
      if (n) mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { geometry.dispose(); material.dispose(); mesh.dispose(); },
  };
}
