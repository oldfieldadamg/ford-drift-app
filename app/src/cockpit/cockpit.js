// The view from the driver's seat: the car's own interior if its 3D model has one, with working dials added, or a general cockpit with dials and mirrors.
// It is drawn over the finished picture, with its own depth, so that it never sticks into walls.
import { Box3, BufferAttribute, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { clamp } from '../physics/util.js';
import { partGeometry, place } from '../render/car-mesh.js';
import { materialsFor } from '../render/car-pictures.js';
import { INCH } from '../render/driver-view.js';
import { GLASS, LINEAR, PAINT, PLAIN, carMaterials } from '../render/materials.js';
import { finer, likeCanvas, lively, SHOWS_CANVAS } from '../render/finer.js';
import { readPose } from '../render/pose.js';
import { bringDriver, driveOf } from '../driver/door.js';
import { gearOf } from '../ui/readouts.js';
import { MeshB } from '../world/build/mesh.js';
import { toGeometry } from '../world/objects.js';
import { createSurfaces } from '../world/surface.js';
import { createCabins } from './cabin-model.js';
import { createDice } from './dice.js';
import { createDigits } from './digits.js';
import { HIGH, WIDE, gaugePlaces, hasScreen, screenPlace } from './gauge-places.js';
import { createGauges, discs, reading, screen } from './gauges.js';
import { findInterior } from './interior.js';
import { centreScreen } from './interiors/centre.js';
import { clothMesh, sorted } from './interiors/fine.js';
import { interiorOf, planOf } from './interiors/index.js';
import { ownMirrors } from './own-mirrors.js';
import { mirrorsOf, seatFor, sideOf } from './seat.js';
import { cockpitShapes, dialShapes, v32Torus } from './shapes.js';

const MPH = 0.22, AIR = 3; // height the body rolls and pitches around, as in render/car.js
const turn = new Matrix4(), at = new Matrix4();

/** Where the driver's cabin is. It leans a little less than the body does. */
export function cabinMatrix(pose, cgHeight, out = new Matrix4()) {
  out.makeTranslation(pose.x, pose.z, pose.y).multiply(turn.makeRotationY(-pose.a)).multiply(turn.makeRotationZ(pose.gp)).multiply(turn.makeRotationX(pose.gr));
  if (pose.rolling) out.multiply(turn.makeTranslation(0, pose.yc, 0)).multiply(turn.makeRotationX(pose.phi)).multiply(turn.makeTranslation(0, -cgHeight, 0));
  return out.multiply(turn.makeTranslation(0, AIR + pose.heave, 0)).multiply(turn.makeRotationX(pose.roll * 0.8)).multiply(turn.makeRotationZ(pose.pitch * 0.8)).multiply(turn.makeTranslation(0, -AIR, 0));
}

/** The box around something in its own directions, a little larger. */
export function boxOf(thing, out = new Box3(), inner = new Matrix4()) {
  if (thing.geometry) { if (!thing.geometry.boundingBox) thing.geometry.computeBoundingBox(); out.union(thing.geometry.boundingBox.clone().applyMatrix4(inner)); }
  for (const c of thing.children) { if (c.matrixAutoUpdate) c.updateMatrix(); boxOf(c, out, inner.clone().multiply(c.matrix)); }
  return out;
}

/** The eyes look a little to where the car slides. cam.head is kept between frames. */
export function driverView(cam, pose, eye, cabin, dt) {
  const e = cabin.elements, along = pose.vx * e[0] + pose.vy * e[2], across = pose.vx * e[8] + pose.vy * e[10];
  const want = Math.hypot(pose.vx, pose.vy) > 60 && along > -20 ? clamp(Math.atan2(across, Math.max(along, 1)), -1.1, 1.1) * 0.5 : 0, head = cam.head = (cam.head || 0) + (want - (cam.head || 0)) * Math.min(1, 4 * dt);
  const out = p => new Vector3(...p).applyMatrix4(cabin).toArray();
  return { eye: out(eye), target: out([eye[0] + 100 * Math.cos(head), eye[1] - 6, eye[2] + 100 * Math.sin(head)]), up: [e[4], e[5], e[6]] };
}

/** scene: the renderer's cabin scene, which has light of its own. canvas: () => a canvas to draw dials on, if not the page's. files: see createCabins(). most: points across the dials, for a small screen. prepare(group): makes the shaders of a part of the cabin without holding up the pictures. */
export function createCockpit(scene, canvas, files, { most, prepare } = {}) {
  const surfaces = createSurfaces({ cabin: true }), kinds = carMaterials(null), cabins = createCabins(kinds, files), dice = createDice(), digits = createDigits(), pose = {}, stepAt = new Matrix4();
  Object.assign(kinds.trim, { clearcoat: 0.25, envMapIntensity: 0.3 }); // the bonnet of the plain cockpit is one flat piece: a full reflection would hide its colour
  const windows = new MeshBasicMaterial({ color: 0x05070a, transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }), twice = Object.assign(windows.clone(), { opacity: 0.05 }); // twice: for models that have every window twice
  const frame = new Group(), targets = {}, found = new WeakMap(); // found: the interior of a model, or null
  frame.matrixAutoUpdate = false;
  scene.add(frame);
  let now, key, looks, gauges, time = 0, turnOf = 0;

  const solid = (a, material = surfaces.shape) => { const m = new Mesh(toGeometry(a), material); m.frustumCulled = false; return m; };
  const pair = a => { const m = new InstancedMesh(toGeometry(a), surfaces.shape, 2); m.frustumCulled = false; return m; };
  const packed = (model, part, keep) => { // some triangles of the body, as they are in the model
    const { geometry, materials } = partGeometry(model.buffer, part, keep), m = place(new Mesh(geometry, materials.map(now.drawn.of)), part);
    geometry.setAttribute('color', new BufferAttribute(Uint16Array.from(new Uint8Array(model.buffer, part.col, part.v * 3), c => LINEAR[Math.round(25.5 + c * 0.9)]), 3, true)); // pure black would look like a hole
    m.frustumCulled = false;
    return m;
  };

  function hangDice(shapes) {
    now.dice = shapes.dice.map(a => solid(a));
    now.string = pair(shapes.string);
    frame.add(...now.dice, now.string);
  }
  function hangGauges(face, geometry) {
    now.gauges = gauges ||= createGauges(canvas, most);
    now.top = face?.top;
    gauges.face(face);
    gauges.mesh.geometry = geometry;
    frame.add(gauges.mesh);
  }
  /** The dials of a real car, whose drawing code comes a moment later. now.soon: when they hang. */
  function hangFace(id, geometry) {
    const mine = now;
    now.soon = import('./gauge-faces.js').then(m => m.faceOf(id)).then(face => { if (now === mine) hangGauges(face, geometry); }).catch(e => { mine.soon = undefined; console.info('No working dials', e); });
  }
  const hangScreen = (id, place) => hangFace(id, screen(place));
  function own(model, inside, id) {
    now.drawn = materialsFor(model, kinds);
    const at = screenPlace(id), places = !at && gaugePlaces(id, model, inside);
    if (at) hangScreen(id, at); else if (places) hangGauges(undefined, discs(places));
    const part = model.meta.parts.find(p => p.name === 'body'), kind = new Uint8Array(model.buffer, part.mat, part.v), idx = new Uint32Array(model.buffer, part.idx, part.t * 3);
    const isGlass = i => kind[idx[i * 3]] === GLASS, { wheel } = inside, turns = i => !!wheel?.tris.has(i);
    frame.add(packed(model, part, i => !isGlass(i) && !turns(i)));
    const glass = packed(model, part, isGlass);
    glass.material = windows;
    glass.renderOrder = 2;
    frame.add(glass);
    const mirrors = ownMirrors(id, model, inside.eye);
    if (mirrors) hangMirrors(mirrors.list, mirrors.geometry);
    now.wheel = new Group();
    now.wheel.matrixAutoUpdate = false;
    if (!wheel) return;
    const rim = packed(model, part, turns);
    rim.position.sub(new Vector3(...wheel.at));
    now.wheel.add(rim);
    if (wheel.rim) {
      const b = new MeshB(), [x, y, z] = wheel.axis;
      v32Torus(b, 1.75, 0.2, [0.05, 0.05, 0.055], 0);
      const ring = solid(b.a);
      ring.matrixAutoUpdate = false;
      ring.matrix.makeRotationZ(Math.atan2(y, Math.hypot(x, z))).multiply(turn.makeRotationY(-Math.atan2(z, x))).multiply(turn.makeScale(1, wheel.rim / 1.75, wheel.rim / 1.75));
      now.wheel.add(ring);
    }
    const axis = new Vector3(...wheel.axis).normalize();
    now.steer = by => now.wheel.matrix.makeRotationAxis(axis, by * now.q.lock).setPosition(...wheel.at);
    frame.add(now.wheel);
  }
  function hangMirrors(list, glass) { // glass: a geometry or a shape for each
    now.mirrors = list;
    for (const m of list) {
      targets[m.id] ||= likeCanvas(4, 4);
      targets[m.id].setSize(...m.res);
      m.glass = new Mesh(glass[m.id].isBufferGeometry ? glass[m.id] : toGeometry(glass[m.id], true), lively(finer(Object.assign(new MeshBasicMaterial({ map: targets[m.id].texture, side: DoubleSide, color: 0xe8e8e8 }), SHOWS_CANVAS)), { value: 0.5 }));
      m.glass.frustumCulled = m.glass.visible = false;
      frame.add(m.glass);
    }
  }
  /** A shape with leather and the like. */
  function dressed(a) {
    const { rest, cloth } = sorted(a);
    return cloth ? [solid(rest), clothMesh(cloth, kinds[PLAIN], cabins.cloth)] : [solid(rest)];
  }
  /** An interior drawn by hand in the car's own body: see interiors/. */
  function drawn(model, made, id) {
    const { q } = now, part = model.meta.parts.find(p => p.name === 'body'), glass = packed(model, part, made.shell.glass);
    glass.material = twice;
    glass.renderOrder = 2;
    now.wheel = solid(made.wheel);
    now.wheel.matrixAutoUpdate = false;
    now.steer = by => now.wheel.matrix.makeTranslation(...q.wheel).multiply(turn.makeRotationZ(q.tilt)).multiply(turn.makeRotationX(by * q.lock));
    now.centre = centreScreen(id, made.centre, canvas);
    hangScreen(id, { ...made.gauges, h: made.gauges.w * HIGH / WIDE });
    hangMirrors(made.mirrors, made.glass);
    frame.add(packed(model, part, made.shell.outside), solid(made.shell.lining), ...dressed(made.cab), now.wheel, now.centre, glass);
  }
  /** A cabin that is a model of its own: see cabin-model.js. */
  function detailed(cabin, id) {
    const { wheel, ...made } = cabins.build(cabin, twice), axis = new Vector3(...cabin.meta.wheel.axis).normalize();
    now.drawn = made;
    hangFace(id, made.gauges);
    if (made.mirrors) hangMirrors(made.mirrors.list, made.mirrors.geometry);
    now.wheel = new Group();
    now.wheel.matrixAutoUpdate = false;
    now.wheel.add(wheel);
    if (made.casters) { const [still, turning] = made.casters; turning.position.set(0, 0, 0); now.wheel.add(turning); frame.add(made.lens, still); }
    now.steer = by => now.wheel.matrix.makeRotationAxis(axis, by * now.q.lock).setPosition(...cabin.meta.wheel.at);
    frame.add(made.still, made.glass, now.wheel);
  }
  function general(q, shapes, id) {
    if (!q.open && hasScreen(id)) hangScreen(id, screenPlace(id, q)); // a real car's screen in the standard dash
    now.wheel = solid(shapes.wheel);
    now.wheel.matrixAutoUpdate = false;
    now.steer = by => now.wheel.matrix.makeTranslation(...q.wheel).multiply(turn.makeRotationZ(q.tilt)).multiply(turn.makeRotationX(by * q.lock));
    hangMirrors(mirrorsOf(q), shapes.glass);
    frame.add(solid(shapes.cab), solid(shapes.bonnet, kinds.trim), now.wheel);
    (q.open ? now.wheel : frame).add(digits.mesh);
  }
  /** The driver's own arms at this wheel. They come a moment later, or never without a connection. */
  let driver, seated, controls, wanted, coming;
  function fetchDriver() {
    if (!wanted || coming) return;
    coming = bringDriver(kinds, { ...wanted, view: 'seat' }).then(made => { driver = made; seatDriver(); }).catch(e => { coming = undefined; console.info('No driver', e); });
  }
  function seatDriver() {
    seated = controls = undefined;
    if (!driver || !now?.steer) return;
    const rim = driver.findRim(now.wheel, now.steer);
    if (rim.points < 20) return;
    const { eye } = now, door = eye[2] > 0 ? 1 : -1, still = m => m.isMesh && !m.isInstancedMesh && m !== gauges?.mesh, around = { children: frame.children.filter(c => c !== now.wheel) };
    controls = driver.controlsOf(now.id, rim, around, still);
    driver.figure.sit(rim, eye, { room: driver.roomIn(around, still, eye, now.wheel.matrix.elements.slice(12, 15), door), lever: controls.lever, bar: controls.bar });
    seated = driver.figure;
    seated.cushion(driver.cushionOver(frame, seated.thighs()));
    seated.feet(driver.floorUnder(frame, seated.ankles()));
    frame.add(seated.group);
  }
  function clear() {
    driver?.figure.group.removeFromParent();
    digits.mesh.removeFromParent();
    frame.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); });
    for (const m of now?.mirrors || []) m.glass.material.dispose();
    now?.drawn?.dispose();
    now?.centre?.userData.dispose();
    frame.clear();
  }

  function dials(red) { // the faces depend on the engine
    if (now.dials?.red === red) return now.dials;
    for (const m of now.dials?.meshes || []) { frame.remove(m); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }
    const d = dialShapes(now.q, red);
    now.dials = { ...d, red, needles: pair(d.needle) };
    now.dials.meshes = [solid(d.mesh), now.dials.needles];
    frame.add(...now.dials.meshes);
    return now.dials;
  }
  function swing() {
    if (!dice.dice) return;
    dice.dice.forEach((d, i) => {
      const x = d.L * Math.sin(d.f), z = d.L * Math.sin(d.s), y = -Math.sqrt(Math.max(0.01, d.L * d.L - x * x - z * z)), [ax, ay, az] = now.anchor, by = [ax + x, ay + y, az + (i ? 0.35 : -0.35) + z];
      const m = now.dice[i], up = new Vector3(-x, -y, -z).divideScalar(d.L), side = new Vector3(1, 0, 0), long = d.L - 0.28;
      m.matrixAutoUpdate = false;
      m.matrix.makeTranslation(...by).multiply(turn.makeRotationY(d.sp + i * 0.7)).multiply(turn.makeRotationX(-d.s * 0.6)).multiply(turn.makeRotationZ(d.f * 0.6));
      side.addScaledVector(up, -side.dot(up)).normalize();
      at.makeBasis(side, up.clone().multiplyScalar(long), up.clone().cross(side)).setPosition(by[0] + up.x * 0.28, by[1] + up.y * 0.28, by[2] + up.z * 0.28);
      now.string.setMatrixAt(i, at);
    });
    now.string.instanceMatrix.needsUpdate = true;
  }
  function read(c, { rpm, red }) {
    const { q } = now, gear = gearOf(c), mph = Math.round(c.sp * MPH);
    digits.clear();
    if (!q.open) {
      const d = dials(red), angle = share => d.A0 + (d.A1 - d.A0) * clamp(share, 0, 1);
      d.needles.setMatrixAt(0, at.makeRotationX(angle(rpm / 1000 / d.max)).setPosition(d.x, d.y, d.zt));
      d.needles.setMatrixAt(1, at.makeRotationX(angle(mph / 220)).setPosition(d.x, d.y, d.zs));
      d.needles.instanceMatrix.needsUpdate = true;
      digits.text(gear, d.x, d.y + 0.02, q.ez, 0.3, 'amber');
      if (rpm >= red * 0.96 && Math.floor(time * 11) % 2) digits.text('-', d.x, d.y + 0.42, q.ez, 0.2, 'red'); // time to shift
      return;
    }
    const limit = rpm >= red * 0.975, on = limit ? 15 : Math.round(clamp((rpm / red - 0.62) / 0.35, 0, 1) * 15), blink = Math.floor(time * 14) % 2;
    for (let i = 0; i < 15; i++) digits.lamp(-0.15, 0.53, -0.84 + i * 0.12, 0.04, 0.09, 0.08, limit ? (blink ? 'purple' : 'off') : i >= on ? 'off' : i < 5 ? 'green' : i < 10 ? 'red' : 'blue');
    digits.text(gear, -0.16, 0.12, 0, 0.42, 'white');
    digits.text(String(Math.min(mph, 999)).padStart(3, ' '), -0.16, 0.26, -0.38, 0.13, 'green');
    digits.text(String(Math.min(99, Math.round(c.slip || 0))).padStart(2, ' '), -0.16, 0.26, 0.4, 0.13, c.drifting ? 'orange' : 'white');
  }
  /** One mirror a frame, in turn: one that has not been drawn yet, or else the next in view. */
  function mirror(view, aspect) {
    const { eye: head, mirrors } = now, half = Math.atan(Math.tan(view.fov * Math.PI / 360) * aspect) + 0.12, seen = mirrors.filter(m => Math.abs(Math.atan2(m.p[2] - head[2], m.p[0] - head[0]) - view.head) < half);
    if (!seen.length) return undefined;
    const m = seen.find(x => !x.glass.visible) || seen[++turnOf % seen.length], out = p => new Vector3(...p).applyMatrix4(frame.matrix), eye = out(m.cam), l = Math.hypot(...m.dir), up = frame.matrix.elements;
    m.glass.visible = true;
    return { target: targets[m.id], eye: eye.toArray(), look: out(m.cam.map((v, i) => v + m.dir[i] / l * 100)).toArray(), up: [up[4], up[5], up[6]], fov: m.fov };
  }

  return {
    /** The seat of this car. car: sim.state.car, model: what is on the screen. general: never the car's own interior. Built when it is first needed. */
    use(car, model, onlyGeneral) {
      const large = !onlyGeneral && model.id && cabins.has(model.id), file = large && cabins.get(model.id), cabin = file && cabins.ready(file, twice, prepare) && file; // until its cabin has come, a car that has one shows the general cockpit
      const next = [!!cabin, car.id, car.name, car.kind, car.len, car.wid, car.h, sideOf(car), !!onlyGeneral].join('|');
      if (now?.model === model && key === next) return now;
      clear();
      key = next;
      const seat = seatFor(car), shapes = cockpitShapes(seat), plan = !onlyGeneral && !large && planOf(car.id), made = plan && interiorOf(plan, model, seat), q = made?.q || seat;
      if (!q.open && !onlyGeneral && !large && !made && !found.has(model)) found.set(model, findInterior(model, q, sideOf(car) === 'right') || null);
      const inside = cabin ? cabin.meta : !q.open && !onlyGeneral && !large && !made && found.get(model);
      now = { model, id: !onlyGeneral && (cabin || made || inside) && car.id, q, own: !!inside, open: q.open, eye: inside ? inside.eye : [q.ex, q.ey, q.ez], anchor: inside ? inside.anchor : q.anchor };
      if (cabin) detailed(cabin, model.id); else if (made) { now.drawn = materialsFor(model, kinds); drawn(model, made, car.id); } else if (inside) own(model, inside, car.id); else general(q, shapes, car.id);
      if (!q.open && !cabin) hangDice(shapes); // they would hide a real car's screens
      seatDriver(); fetchDriver();
      if (looks) kinds.dress({ ...looks, body: model.meta.parts.find(p => p.name === 'body'), size: model.meta.dims, lined: model.meta.lined });
      return now;
    },
    /** Resolves when the cabin that is being made ready is. */
    get coming() { return cabins.coming; },
    /** Fetches the cabin of this car, if it has one of its own, before it is needed. */
    prepare(id) { if (cabins.has(id)) cabins.get(id); },
    /** Paint and stripes: { paint, finish, look }. */
    dress(next) { looks = next; if (now) kinds.dress({ ...looks, body: now.model.meta.parts.find(p => p.name === 'body'), size: now.model.meta.dims, lined: now.model.meta.lined }); },
    light(sky, env) { surfaces.light(sky, 0); kinds.setEnv(env); },
    /** For moveCamera: eye, target and up. higher: the player's own height, in inches. */
    look: (cam, seen, cgHeight, dt, higher = 0) => driverView(cam, seen, [now.eye[0], now.eye[1] + higher * INCH, now.eye[2]], cabinMatrix(seen, cgHeight, frame.matrix), dt),
    /** After each step of the physics. */
    step(dt, state, cgHeight, shake) {
      const e = cabinMatrix(readPose(state, pose), cgHeight, stepAt).elements;
      dice.step(dt, state, [e[0], e[1], e[2]], [e[8], e[9], e[10]], shake);
    },
    /** Sets everything for one picture. engine: { rpm, red }. wheel: how far the steering wheel is turned, from render/steering-wheel.js. Returns what the renderer has to do: { mirror, far, at: where the cabin is, wheel: the steering wheel in it, { matrix, from, to }, shaded: the middle of a cabin that has shadows of its own }. */
    draw(state, view, { engine, wheel, mirrors, aspect }, dt) {
      time += dt;
      now.steer?.(wheel);
      if (seated) { seated.steer(wheel, dt, controls.drive(driveOf(state, engine.rpm / engine.red), dt)); }
      now.drawn?.into?.(frame.matrix);
      if (now.dice) swing();
      now.gauges?.show(reading(engine, state.sp * MPH, gearOf(state), now.top), dt);
      if (!now.gauges && !now.own && !now.soon) read(state, engine);
      if (!mirrors) for (const m of now.mirrors || []) m.glass.visible = false;
      if (now.wheel && now.round?.held !== !!seated) { const held = !!seated, { min, max } = boxOf(now.wheel).expandByScalar(held ? 0.2 : 0.05); now.round = { matrix: now.wheel.matrix, from: min, to: max, held }; } // with room for the fingers around the rim
      if (now.round) seated?.freshen(now.round);
      return { far: now.own ? 2000 : 400, at: frame.matrix, wheel: now.round, shaded: now.drawn?.casters && new Vector3(2.2, 6.6, 0).applyMatrix4(frame.matrix).toArray(), mirror: mirrors && now.mirrors ? mirror(view, aspect) : undefined };
    },
    /** From now on a driver holds every wheel, fetched when somebody first looks out of a cockpit. options: see driver/figure.js. */
    seat(options) { wanted = options; if (now) fetchDriver(); },
    get now() { return now; }, // for the checks
    get driver() { return seated; },
  };
}
