// The car on screen: body, wheels and calipers, moved by a pose from pose.js.
import { CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial } from 'three';
import { createFlames } from './flames.js';
import { partGeometry, place, shadowGeometry } from './car-mesh.js';
import { materialsFor } from './car-pictures.js';
import { GLASS, PAINT } from './materials.js';
import { toGeometry } from '../world/objects.js';
import { wheelGeometry, wheelLayout } from './wheels.js';

const WHEEL = 3.74; // the wheel radius the physics turns spin with
const ROLL_AT = 3; // height the body rolls and pitches around
const move = new Matrix4();

/** model: { meta, buffer, picture } from load.js. kinds: from carMaterials(). inside: what is seen through the windows, from insideOf(), with the material for it. Returns { group, dress(looks), update(pose, state), dispose() }. */
export function createCar(model, kinds, inside) {
  const { meta, buffer } = model, drawn = materialsFor(model, kinds);
  const group = new Group(), tipped = new Group(), body = new Group(), inner = new Group(), used = [];
  group.rotation.order = 'YZX'; // heading, then slope along and across the car
  body.rotation.order = 'XZY';
  group.add(tipped);
  tipped.add(body);
  body.add(inner);
  inner.position.y = -ROLL_AT;

  const caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });
  used.push(caster);
  const parts = Object.fromEntries(meta.parts.map(p => [p.name, p]));
  const shape = p => { const s = partGeometry(buffer, p); used.push(s.geometry); return s; };
  const mesh = p => {
    const s = shape(p), m = place(new Mesh(s.geometry, s.materials.map(k => (k === PAINT ? kinds.trim : drawn.of(k)))), p);
    m.receiveShadow = true;
    return m;
  };
  const casts = (geometry, parent) => { const m = new Mesh(geometry, caster); m.castShadow = true; parent.add(m); used.push(geometry); return m; };

  const bodyShape = shape(parts.body), shell = place(new Mesh(bodyShape.geometry), parts.body);
  shell.receiveShadow = true;
  shell.renderOrder = 1.5; // clear windows go over tyre marks and under smoke
  inner.add(shell);
  place(casts(shadowGeometry(bodyShape, parts.body), inner), parts.body);

  const cabin = new Group(), steering = new Group();
  steering.matrixAutoUpdate = false;
  cabin.name = 'cabin';
  if (inside) {
    for (const [a, parent] of [[inside.solid, cabin], [inside.wheel, steering]]) { const m = new Mesh(toGeometry(a), inside.material); m.receiveShadow = true; parent.add(m); used.push(m.geometry); }
    cabin.add(steering);
    inner.add(cabin);
  }

  const wheels = meta.wheels.map((w, i) => {
    const hub = new Group(), turning = new Group(), caliper = new Group(), hidden = casts(new CylinderGeometry(w.r, w.r, w.width || w.r * 0.84, 16).rotateX(Math.PI / 2), hub);
    if (parts[`wheel${i}`]) turning.add(mesh(parts[`wheel${i}`]));
    if (parts[`cal${i}`]) caliper.add(mesh(parts[`cal${i}`])); // calipers steer but do not spin
    hub.add(turning, caliper);
    tipped.add(hub);
    return { hub, turning, caliper, hidden, front: !!w.front, x: w.x, z: w.z, of: (w.front ? 0 : 2) + (w.z > 0 ? 0 : 1) }; // of: its number in the physics
  });

  const flames = createFlames(meta.dims.len);
  inner.add(flames.mesh);
  used.push(flames);

  let clear = false, layout, custom = false, styled = []; // styled: wheels from the garage, each part drawn once for all four
  function strip() {
    for (const m of styled) { tipped.remove(m); m.geometry.dispose(); m.dispose(); }
    styled = [];
  }
  function addStyled(style, share, on, size) {
    const { geometry, materials } = wheelGeometry(style, share);
    const m = new InstancedMesh(geometry, materials.map(k => (k === PAINT ? kinds.rim : kinds[k])), on.length);
    m.frustumCulled = false; // it is wherever the car is
    m.receiveShadow = true;
    m.userData = { on, size };
    tipped.add(m);
    styled.push(m);
  }

  return {
    group,
    /** look: from lookOf(). ride: height setting in millimetres. paint, finish: '#rrggbb'. builtin: the Mustang. clearGlass: see-through windows, if there is something to see. */
    dress({ look, ride = 0, paint, finish, builtin = false, clearGlass = false }) {
      kinds.dress({ paint, finish, look, size: meta.dims, body: parts.body, room: inside?.room });
      clear = clearGlass && (!builtin || !!inside);
      shell.material = bodyShape.materials.map(k => (k === GLASS && clear ? kinds.clear : drawn.of(k)));
      layout = wheelLayout(meta.wheels, look, { builtin, ride });
      custom = look.wStyle !== 'stock';
      strip();
      wheels.forEach((w, i) => {
        const { y, s, ws, cs } = layout.w[i];
        w.hub.position.set(w.x, y, w.z);
        w.turning.scale.set(s, s, ws);
        w.hidden.scale.set(s, s, ws);
        w.caliper.scale.set(cs, cs, 1);
      });
      if (!custom || !wheels.length) return;
      const all = wheels.map((_, i) => i);
      addStyled(look.wStyle, 0, all, i => layout.w[i].r * layout.w[i].k);
      const share = i => Math.round(layout.w[i].k * 50) / 50;
      for (const k of new Set(all.map(share))) addStyled('tyre', k, all.filter(i => share(i) === k), i => layout.w[i].r);
    },
    /** state: { lock: front wheel angle at full steering, hand, braking, boosting, cgHeight, inside: seen from the driver's seat, open: a car with open wheels, whose driver sees them } */
    update(pose, state) {
      group.position.set(pose.x, pose.z, pose.y);
      group.rotation.set(pose.gr, -pose.a, pose.gp);
      tipped.matrixAutoUpdate = false;
      tipped.matrix.identity();
      if (pose.rolling) { // around the centre of gravity
        tipped.matrix.makeRotationX(pose.phi).setPosition(0, pose.yc - state.cgHeight * Math.cos(pose.phi), -state.cgHeight * Math.sin(pose.phi));
      }
      const wheelsSeen = !state.inside || state.open; // the shadows stay
      shell.visible = !state.inside;
      cabin.visible = clear && !state.inside;
      if (inside) steering.matrix.makeTranslation(...inside.at).multiply(move.makeRotationZ(inside.tilt)).multiply(move.makeRotationX(pose.vsteer * inside.lock));
      for (const m of styled) m.visible = wheelsSeen;
      for (const w of wheels) { w.turning.visible = wheelsSeen && !custom; w.caliper.visible = wheelsSeen; }
      body.position.y = ROLL_AT + layout.ride + pose.heave;
      body.rotation.set(pose.roll, 0, pose.pitch);
      wheels.forEach((w, i) => {
        w.hub.position.y = layout.w[i].y + (pose.own ? pose[`hub${w.of}`] : w.x > 0 === w.z < 0 ? pose.twist : -pose.twist); // the suspension, on uneven ground
        if (w.front) w.hub.rotation.y = -pose.vsteer * state.lock;
        w.turning.rotation.z = pose.own ? -pose[`turn${w.of}`] : -(w.front || !state.hand ? pose.spin : pose.spinR) * (WHEEL / layout.w[i].r);
      });
      for (const m of styled) {
        m.userData.on.forEach((i, n) => {
          const w = wheels[i], size = m.userData.size(i);
          w.hub.updateMatrix();
          m.setMatrixAt(n, move.makeRotationZ(w.turning.rotation.z).scale({ x: size, y: size, z: layout.w[i].hw * (w.z < 0 ? -1 : 1) }).premultiply(w.hub.matrix));
        });
        m.instanceMatrix.needsUpdate = true;
      }
      flames.update(state.boosting && !state.inside);
      kinds.setBrake(state.braking);
    },
    dispose() {
      strip();
      for (const thing of used) thing.dispose();
      drawn.dispose(true);
    },
  };
}
