// The rope of the winch while it is hooked on, with a strap around the tree or a spade in the ground. physics/winch.js has what it does. Loaded with the first pull.
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { frontBumper, MOUNTS } from '../../physics/truck-mounts.js';
import { UNIT } from './index.js';

const TRUNK = 0.6; // a truck bumps into a tree a little before its bark: this much of that circle is wood
const PIECES = 14, METRE = 1000 * UNIT, THICK = 0.075; // units: a little more than its real 9.5 mm, so that it does not flicker from far away
const UP = new Vector3(0, 1, 0), from = new Vector3(), to = new Vector3(), a = new Vector3(), b = new Vector3(), way = new Vector3(), size = new Vector3(), turn = new Quaternion(), move = new Matrix4();

export function createRope(kinds) {
  const group = new Group(), grey = kinds.other('winch-rope', { color: 0x8d949a, roughness: 0.6 }), yellow = kinds.other('winch-strap', { color: 0xd8b020, roughness: 0.8 }), steel = kinds.other('winch-spade', { color: 0xb03018, roughness: 0.5, metalness: 0.3 });
  const line = new InstancedMesh(new CylinderGeometry(THICK, THICK, 1, 7, 1, true), grey, PIECES), strap = new Mesh(new CylinderGeometry(1, 1, 0.8, 18, 1, true), yellow), spade = new Group();
  const blade = new Mesh(new BoxGeometry(0.2, 4.2, 5), steel), arm = new Mesh(new BoxGeometry(11.5, 0.7, 0.7), steel);
  blade.rotation.z = -0.7; blade.position.set(1.6, -0.6, 0); arm.position.set(-2.6, 0.5, 0); arm.rotation.z = 0.12;
  spade.add(blade, arm);
  line.frustumCulled = false;
  line.castShadow = strap.castShadow = true;
  group.add(line, strap, spade);
  group.visible = false;
  return {
    group,
    /** rope: of the run's state, or nothing. id: of the truck. body: the group its model is in. */
    update(rope, id, body) {
      group.visible = !!rope;
      if (!rope) return;
      const m = MOUNTS[id], n = frontBumper(m), { at } = rope;
      from.set((n.face + 30) * UNIT, n.hawse * UNIT, 0).applyMatrix4(body.matrixWorld);
      to.set(at.x * METRE, at.z * METRE, -at.y * METRE);
      way.copy(to).sub(from);
      const flat = Math.hypot(way.x, way.z) || 1, trunk = at.r * METRE * TRUNK;
      if (at.what === 'tree') { to.x += way.x / flat * (at.r * METRE - trunk); to.z += way.z / flat * (at.r * METRE - trunk); way.copy(to).sub(from); }
      const far = way.length(), loose = rope.load > 200 ? 0.004 * far : Math.min(2, 0.05 * far); // N. A rope without a pull hangs
      const point = (t, v) => v.copy(from).addScaledVector(way, t).setY(from.y + way.y * t - loose * 4 * t * (1 - t));
      for (let k = 0; k < PIECES; k++) {
        point(k / PIECES, a); point((k + 1) / PIECES, b);
        const long = a.distanceTo(b);
        turn.setFromUnitVectors(UP, size.copy(b).sub(a).divideScalar(long || 1));
        line.setMatrixAt(k, move.compose(a.add(b).multiplyScalar(0.5), turn, size.set(1, long, 1)));
      }
      line.instanceMatrix.needsUpdate = true;
      strap.visible = at.what === 'tree';
      spade.visible = at.what === 'spade';
      if (strap.visible) { strap.position.set(to.x + way.x / flat * trunk, to.y, to.z + way.z / flat * trunk); strap.scale.set(trunk, 1, trunk); }
      if (spade.visible) { spade.position.copy(to).addScaledVector(way.setY(0).divideScalar(flat), 7); spade.rotation.y = -Math.atan2(way.z, way.x); }
    },
    dispose() { for (const o of [line, strap, blade, arm]) o.geometry.dispose(); line.dispose(); },
  };
}
