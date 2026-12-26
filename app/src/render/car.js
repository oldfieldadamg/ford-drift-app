// The car on screen: body, wheels and calipers, moved by a pose from pose.js.
import { CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { createFlames } from './flames.js';
import { partGeometry, place, shadowGeometry } from './car-mesh.js';
import { materialsFor } from './car-pictures.js';
import { COVER, hullOf } from './cover.js';
import { GLASS, PAINT } from './materials.js';
import { toGeometry } from '../world/objects.js';
import { createTyres } from './tyre.js';
import { SLICKS, TYRES, tyreIn, withoutSpare } from './tyre-fit.js';
import { wheelGeometry, wheelLayout } from './wheels.js';

const WHEEL = 3.74; // the wheel radius the physics turns spin with
const ROLL_AT = 3, METRE = 10.17; // height the body rolls and pitches around
const move = new Matrix4(), TURNED = new Matrix4().makeRotationY(Math.PI), way = new Vector3();
const clampSpin = turn => Math.min(1, Math.max(0, (turn - 12) / 28)); // rad/s: from here the eye sees less and less of the tread

/** model: { id, meta, buffer, picture } from load.js; without an id it keeps its own tyres. kinds: from carMaterials(). inside: what is seen through the windows, from insideOf(), with the material for it. Returns { group, dress(looks), update(pose, state), dispose() }. */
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
  const shape = (p, keep) => { const s = partGeometry(buffer, p, keep); used.push(s.geometry); return s; };
  const mesh = (p, keep) => {
    const s = shape(p, keep), m = place(new Mesh(s.geometry, s.materials.map(k => (k === PAINT ? kinds.trim : drawn.of(k)))), p);
    m.receiveShadow = true;
    return m;
  };
  const casts = (geometry, parent) => { const m = new Mesh(geometry, caster); m.castShadow = true; m.layers.enable(COVER); parent.add(m); used.push(geometry); return m; };

  const fit = TYRES[model.id], bodyShape = shape(parts.body, fit?.spare && withoutSpare(model, fit.spare)), shell = place(new Mesh(bodyShape.geometry), parts.body);
  shell.receiveShadow = true;
  shell.renderOrder = 1.5; // clear windows go over tyre marks and under smoke
  inner.add(shell);
  const solid = place(casts(shadowGeometry(bodyShape, parts.body), inner), parts.body), open = place(new Mesh(shadowGeometry(bodyShape, parts.body, 0.6, GLASS), caster), parts.body); // open: what hides the dust behind the car, if one can see through the windows
  open.layers.set(COVER);
  inner.add(open);
  used.push(open.geometry);

  let spare; // on the back door: the same tyre, with nothing to carry
  if (fit?.spare) {
    const { x, y, z, r, half } = fit.spare;
    spare = createTyres(fit.kind, fit.spare, kinds.tyre(fit.kind), [0]);
    spare.set(0, move.makeRotationY(-Math.PI / 2).setPosition(x, y, z), false, way.set(0, 1, 0), 0, { side: 0, fore: 0 }, 0.2, 0);
    spare.done();
    inner.add(spare.mesh);
    casts(new CylinderGeometry(r, r, 2 * half, 24).rotateZ(Math.PI / 2).translate(x, y, z), inner);
    used.push(spare);
  }

  const cabin = new Group(), steering = new Group();
  steering.matrixAutoUpdate = false;
  cabin.name = 'cabin';
  if (inside) {
    for (const [a, parent] of [[inside.solid, cabin], [inside.wheel, steering]]) { const m = new Mesh(toGeometry(a), inside.material); m.receiveShadow = true; parent.add(m); used.push(m.geometry); }
    cabin.add(steering);
    inner.add(cabin);
  }

  const wheels = meta.wheels.map((w, i) => {
    const tyre = fit && tyreIn(model, i, fit); // its own tyre comes off
    const hub = new Group(), turning = new Group(), caliper = new Group(), hidden = casts(new CylinderGeometry(w.r, w.r, w.width || w.r * 0.84, 16).rotateX(Math.PI / 2), hub);
    if (parts[`wheel${i}`]) turning.add(mesh(parts[`wheel${i}`], tyre?.keep));
    if (parts[`cal${i}`]) caliper.add(mesh(parts[`cal${i}`])); // calipers steer but do not spin
    hub.add(turning, caliper);
    tipped.add(hub);
    return { hub, turning, caliper, hidden, tyre, front: !!w.front, x: w.x, z: w.z, of: (w.front ? 0 : 2) + (w.z > 0 ? 0 : 1) }; // of: its number in the physics
  });

  const flames = createFlames(meta.dims.len);
  inner.add(flames.mesh);
  used.push(flames);

  let clear = false, layout, custom = false, tyres = [], styled = []; // styled: wheels from the garage, each part drawn once for all four
  function strip() {
    for (const m of styled) { tipped.remove(m); m.geometry.dispose(); m.dispose(); }
    styled = [];
    for (const t of tyres) { tipped.remove(t.mesh); t.dispose(); }
    tyres = [];
  }
  /** The game's own tyres, one set for each size there is on the car. */
  function addTyres(sizes) {
    const kind = fit?.kind || 'road', key = s => Object.values(s).map(v => v.toFixed(2)).join();
    for (const k of new Set(sizes.map(key))) {
      const on = sizes.flatMap((s, i) => (key(s) === k ? [i] : [])), t = createTyres(kind, sizes[on[0]], kinds.tyre(kind), on);
      tipped.add(t.mesh);
      tyres.push(t);
    }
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
    group, inner, wheels, hull: hullOf(buffer, parts.body, meta),
    /** Sizes of its tyres in metres, by the wheel's number in the physics: [{ width, side, rim }]. None if it has tyres of its own, which stay stiff. */
    get tyres() {
      if (tyres.length) return [0, 1, 2, 3].map(k => { const { r, rim, half } = tyres.find(t => t.on.some(i => wheels[i].of === k)).size; return { width: 2 * half / METRE, side: (r - rim) / METRE, rim: 2 * rim / METRE }; });
    },
    /** look: from lookOf(). ride: height setting in millimetres. paint, finish: '#rrggbb'. builtin: the Mustang. clearGlass: see-through windows, if there is something to see. */
    dress({ look, ride = 0, paint, finish, builtin = false, clearGlass = false }) {
      kinds.dress({ paint, finish, look, size: meta.dims, body: parts.body, room: inside?.room });
      clear = clearGlass && (!builtin || !!inside);
      if (clear) solid.layers.disable(COVER); else solid.layers.enable(COVER);
      open.visible = clear;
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
      if (!wheels.length) return;
      const own = i => layout.w[i], rubber = !SLICKS.includes(model.id); // the F1 car's tyres have no tread
      if (!custom) { if (wheels.every(w => w.tyre)) addTyres(wheels.map(({ tyre: t }, i) => ({ r: t.r * own(i).s, rim: t.rim * own(i).s, half: t.half * own(i).ws, bead: t.bead * own(i).ws }))); return; }
      const all = wheels.map((_, i) => i);
      addStyled(look.wStyle, 0, all, i => layout.w[i].r * layout.w[i].k);
      const share = i => Math.round(layout.w[i].k * 50) / 50;
      if (rubber) addTyres(all.map(i => ({ r: own(i).r, rim: own(i).r * share(i), half: own(i).hw * 1.03, bead: own(i).hw * 0.93 })));
      else for (const k of new Set(all.map(share))) addStyled('tyre', k, all.filter(i => share(i) === k), i => layout.w[i].r);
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
      if (spare) spare.mesh.visible = !state.inside;
      cabin.visible = clear && !state.inside;
      if (inside) steering.matrix.makeTranslation(...inside.at).multiply(move.makeRotationZ(inside.tilt)).multiply(move.makeRotationX(pose.vsteer * inside.lock));
      for (const m of [...styled, ...tyres.map(t => t.mesh)]) m.visible = wheelsSeen;
      for (const w of wheels) { w.turning.visible = wheelsSeen && !custom; w.caliper.visible = wheelsSeen; }
      const soft = tyres.length > 0, low = i => (soft && !pose.own ? pose[`give${i}`] || 0 : 0); // tyres that give way let the car down; crawler.js has that in the height of its hubs
      body.position.y = ROLL_AT + layout.ride + pose.heave - (low(0) + low(1) + low(2) + low(3)) / 4;
      body.rotation.set(pose.roll, 0, pose.pitch);
      wheels.forEach((w, i) => {
        w.hub.position.y = layout.w[i].y - low(w.of) + (pose.own ? pose[`hub${w.of}`] : w.x > 0 === w.z < 0 ? pose.twist : -pose.twist); // the suspension, on uneven ground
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
      for (const t of tyres) {
        t.on.forEach((i, n) => {
          const w = wheels[i], k = w.of, left = w.z < 0, steer = w.hub.rotation.y, c = Math.cos(steer), s = Math.sin(steer), nx = pose[`nx${k}`] || 0, nz = pose[`nz${k}`] || 0, ny = Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)), side = pose[`side${k}`] || 0, fore = pose[`fore${k}`] || 0;
          w.hub.updateMatrix();
          way.set(nx * c - nz * s, ny, nx * s + nz * c); // from the car's directions into the wheel's
          move.makeTranslation(0, 0, custom ? 0 : (w.tyre.middle * layout.w[i].ws)).premultiply(w.hub.matrix);
          t.set(n, left ? move.multiply(TURNED) : move, left, way, pose[`give${k}`] || 0, { side, fore }, w.turning.rotation.z, clampSpin(pose.sp / t.size.r));
        });
        t.done();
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
