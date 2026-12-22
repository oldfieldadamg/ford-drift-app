// The car on screen: body, wheels and calipers, moved by a pose from pose.js.
import { CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import { partGeometry, place, shadowGeometry } from './car-mesh.js';
import { carMaterials } from './materials.js';

const WHEEL = 3.74; // the wheel radius the physics turns spin with
const ROLL_AT = 3; // height the body rolls and pitches around

/** model: { meta, buffer } from load.js. Returns { group, update(pose, state), setPaint, setEnv }. */
export function createCar({ meta, buffer }, env) {
  const kinds = carMaterials(env), group = new Group(), tipped = new Group(), body = new Group(), inner = new Group();
  group.rotation.order = 'YZX'; // heading, then slope along and across the car
  body.rotation.order = 'XZY';
  group.add(tipped);
  tipped.add(body);
  body.add(inner);
  inner.position.y = -ROLL_AT;

  const caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });
  const parts = Object.fromEntries(meta.parts.map(p => [p.name, p]));
  const shape = p => partGeometry(buffer, p, p.name === 'body' && meta.tail);
  const mesh = (p, s = shape(p)) => {
    const m = place(new Mesh(s.geometry, s.materials.map(k => kinds[k] || kinds[0])), p);
    m.receiveShadow = true;
    return m;
  };
  const casts = (geometry, parent) => { const m = new Mesh(geometry, caster); m.castShadow = true; parent.add(m); return m; };

  const bodyShape = shape(parts.body);
  inner.add(mesh(parts.body, bodyShape));
  place(casts(shadowGeometry(bodyShape, parts.body), inner), parts.body);

  const wheels = meta.wheels.map((w, i) => {
    const hub = new Group(), turning = new Group();
    hub.position.set(w.x, w.y, w.z);
    turning.add(mesh(parts[`wheel${i}`]));
    hub.add(turning, mesh(parts[`cal${i}`])); // calipers steer but do not spin
    casts(new CylinderGeometry(w.r, w.r, w.width, 16).rotateX(Math.PI / 2), hub);
    tipped.add(hub);
    return { hub, turning, front: !!w.front, r: w.r };
  });

  return {
    group,
    setPaint: kinds.setPaint,
    setEnv: kinds.setEnv,
    /** state: { lock: front wheel angle at full steering, hand, braking, cgHeight } */
    update(pose, state) {
      group.position.set(pose.x, pose.z, pose.y);
      group.rotation.set(pose.gr, -pose.a, pose.gp);
      tipped.matrixAutoUpdate = false;
      tipped.matrix.identity();
      if (pose.rolling) { // around the centre of gravity
        tipped.matrix.makeRotationX(pose.phi).setPosition(0, pose.yc - state.cgHeight * Math.cos(pose.phi), -state.cgHeight * Math.sin(pose.phi));
      }
      body.position.y = ROLL_AT + pose.heave;
      body.rotation.set(pose.roll, 0, pose.pitch);
      for (const w of wheels) {
        if (w.front) w.hub.rotation.y = -pose.vsteer * state.lock;
        w.turning.rotation.z = -(w.front || !state.hand ? pose.spin : pose.spinR) * (WHEEL / w.r);
      }
      kinds.setBrake(state.braking);
    },
  };
}
