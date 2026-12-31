// The driver as things to draw: suit, two gloves, two shoes and the helmet on the bones of body.js, in the player's outfit.
import { Bone, BufferAttribute, BufferGeometry, Group, MathUtils, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Skeleton, SkinnedMesh, Sphere, Vector3 } from 'three';
import { clamp } from '../physics/util.js';
import { LIVELY } from '../render/finer.js';
import { bindOf, createBody, matrixOf } from './body.js';
import { createHands } from './hands.js';
import { VISORS, outfit } from './look.js';
import { clothFor, helmetFor } from './materials.js';

const SCALE = 1.02; // the body in the file is 1.75 m tall, with the helmet's lining and shoes a little more fits the cars' seats
const SOLE = 0.85; // from the ankle down to where the heel of a raised foot stands
const OVER = 1.75, BACK = 2.3; // from the eyes to the top of the helmet, with a finger's width, and to its back
const SEES = 1.1, HIGHER = 2, NEARER = 0.6; // a driver looks over the top of the wheel by this much; how far one sits above the car's own view for that; how far the head comes forward from the headrest for arms that are bent as in a race car
const AHEAD = 1.4; // the camera of the cockpit stays where it was in v4.8, so there the body goes no higher, and only so far ahead of it that nobody looks into the suit's collar
const ACROSS = new Vector3(0, 0, 1), ALONG = new Vector3(1, 0, 0), UP = new Vector3(0, 1, 0);
const FLIP = new Matrix4().makeScale(1, 1, -1), ARM = / (UpperArm|Forearm|ForeTwist|Hand)$/;

const AROUND = new Sphere(new Vector3(2, 6, 0), 14);
/** The hands in front of the chest, one before the other: from the upper spine to the wrist, where the fingers point, where the back of the hand looks, and how much further than at rest each finger is bent. */
const UP_FRONT = [{ side: 'L', at: [4.1, -1.2, -1.7], along: [0.1, 0.5, 0.85], back: [1, 0.1, -0.15], bend: [0, 0.1, 0.15, 0.2, 0.25] }, { side: 'R', at: [3, -2.6, 1.8], along: [0.15, 0.2, -1], back: [1, 0.25, 0.1], bend: [0.1, 0.35, 0.4, 0.45, 0.5] }];
const made = new WeakMap(); // the file's shapes are made once for every driver on the screen
/** One of the file's shapes. mirrored: for the right side. arms: the bones of the arms, whose triangles come first then (userData.arms: how many corners). */
function shapeOf({ meta, near, far }, at, { mirrored, arms } = {}) {
  const buffer = at.near ? near : far;
  let all = made.get(meta); if (!all) made.set(meta, all = new Map());
  const key = `${at.near} ${at.pos} ${!!mirrored} ${!!arms}`;
  if (all.has(key)) return all.get(key);
  const g = new BufferGeometry(), from = new Int16Array(buffer, at.pos, at.v * 3), pos = new Float32Array(at.v * 3), nor = new Int8Array(buffer.slice(at.nor, at.nor + at.v * 3)), idx = new Uint16Array(buffer.slice(at.idx, at.idx + at.t * 6));
  for (let i = 0; i < pos.length; i++) pos[i] = from[i] * at.sc + at.c[i % 3];
  if (mirrored) {
    for (let i = 2; i < pos.length; i += 3) { pos[i] = -pos[i]; nor[i] = -nor[i]; }
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  }
  const put = (name, Type, offset, size, normalized) => { if (offset !== undefined) g.setAttribute(name, new BufferAttribute(new Type(buffer, offset, at.v * size), size, normalized)); };
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3, true));
  put('uv', Uint16Array, at.uv, 2, true); put('skinIndex', Uint8Array, at.bone, 4, false); put('skinWeight', Uint8Array, at.weight, 4, true);
  put('color', Uint8Array, at.col, 3, true); put('dim', Uint8Array, at.shade, 1, true); put('sort', Uint8Array, at.kind, 1, false);
  if (arms) {
    const bone = new Uint8Array(buffer, at.bone, at.v * 4), weight = new Uint8Array(buffer, at.weight, at.v * 4), first = [], rest = [];
    const share = i => { let s = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (arms.has(bone[k])) s += weight[k]; return s; };
    for (let i = 0; i < idx.length; i += 3) (share(idx[i]) + share(idx[i + 1]) + share(idx[i + 2]) > 380 ? first : rest).push(idx[i], idx[i + 1], idx[i + 2]);
    idx.set(first); idx.set(rest, first.length);
    g.userData.arms = first.length;
  }
  g.setIndex(new BufferAttribute(idx, 1));
  all.set(key, g);
  return g;
}

/**
 * file: from loadModel(). kinds: the materials of the cars where the driver is drawn (render/materials.js).
 * view: 'seat' for the driver's own view, who sees the arms closely, the rest of the body less so and no helmet; 'car' for the driver seen from outside, 'stand' for the one in the shop.
 * small: smaller pictures, for phones.
 */
export function createFigure(file, kinds, { view = 'car', small } = {}) {
  const { meta, paint, relief, surface } = file, group = new Group(), body = createBody(meta), hands = createHands(body, meta), bones = meta.bones.map(() => Object.assign(new Bone(), { matrixAutoUpdate: false, matrixWorldAutoUpdate: false }));
  const standing = view === 'stand', suitName = standing ? 'stand' : 'seat', where = { position: new Vector3(), scale: SCALE }, eye = new Vector3(...meta.eye), home = new Vector3();
  const fresh = view === 'seat' ? { suit: { value: 0 }, gloves: { value: 0 }, shoes: { value: 0 } } : {}; // how much of each is somewhere new in this picture, see lively() in render/finer.js
  const cloth = {
    suit: clothFor(kinds, 'suit', { cabin: !standing, rough: [0.88, 0.8, 0.8, 0.9], nap: 0.7, changed: fresh.suit }),
    gloves: clothFor(kinds, 'gloves', { cabin: !standing, rough: [0.92, 0.62, 0.62, 0.8], nap: 0.9, changed: fresh.gloves }),
    shoes: clothFor(kinds, 'shoes', { cabin: !standing, rough: [0.8, 0.6, 0.6, 0.65], nap: 0.4, changed: fresh.shoes }),
  }, helmet = view === 'seat' ? undefined : helmetFor(kinds);
  group.scale.setScalar(SCALE);

  function hang(part, level, material, { mirrored, arms, range } = {}) {
    const from = meta.parts[part], other = name => (mirrored ? name.replace(/^L /, 'R ') : name), list = from.bones.map(n => body.index.get(other(n)));
    const g = shapeOf(file, from[level], { mirrored, arms: arms && new Set(from.bones.flatMap((n, i) => (ARM.test(n) ? [i] : []))) });
    let shape = g;
    if (range) { shape = new BufferGeometry(); shape.setIndex(g.index); for (const [n, a] of Object.entries(g.attributes)) shape.setAttribute(n, a); if (range === 'arms') shape.setDrawRange(0, g.userData.arms); else shape.setDrawRange(g.userData.arms, g.index.count - g.userData.arms); }
    const m = new SkinnedMesh(shape, material), inverses = from.bind.map(n => { const b = bindOf(n); if (mirrored) b.premultiply(FLIP).multiply(FLIP); return b.invert(); });
    m.bindMode = 'detached';
    m.bind(new Skeleton(list.map(i => bones[i]), inverses), new Matrix4());
    m.frustumCulled = false; m.receiveShadow = true;
    m.castShadow = view !== 'seat' || part === 'seat'; // the driver's own gloves are 10,000 triangles, and their shadow lies under them
    m.boundingSphere = AROUND; // otherwise three.js would work it out from every point
    group.add(m);
    return m;
  }
  const near = view !== 'car';
  if (view === 'seat') { hang('seat', 'near', cloth.suit, { arms: true, range: 'arms' }); hang('seat', 'mid', cloth.suit, { arms: true, range: 'rest' }); } else hang(suitName, near ? 'near' : 'mid', cloth.suit);
  for (const mirrored of [false, true]) { hang('glove', near ? 'near' : 'mid', cloth.gloves, { mirrored }); if (view !== 'car') hang('shoe', view === 'stand' ? 'near' : 'mid', cloth.shoes, { mirrored }); }
  const head = new Group(); head.matrixAutoUpdate = false;
  if (helmet) {
    for (const piece of meta.helmet[near ? 'near' : 'far']) {
      const m = new Mesh(shapeOf(file, piece), helmet[{ shell: 'shell', visor: 'visor', strip: 'strip' }[piece.name] || 'trim']);
      m.name = piece.name; m.frustumCulled = false; m.castShadow = piece.name !== 'visor'; m.receiveShadow = true;
      if (piece.name === 'visor') m.renderOrder = 3;
      head.add(m);
    }
    group.add(head);
  }
  /** The bones of the body as the graphics card gets them. */
  function settle() {
    body.bones.forEach((b, i) => matrixOf(b, bones[i].matrixWorld));
    if (helmet) matrixOf(body.bones[body.index.get('Head')], head.matrix);
  }

  const places = bones.map(() => new Vector3()), kindOf = meta.bones.map(({ name }) => (/Hand|Finger/.test(name) ? 'gloves' : /Foot|Toe/.test(name) ? 'shoes' : 'suit')), turned = new Matrix4(), unturned = new Matrix4(), spot = new Vector3();
  let sure = false; // whether places and unturned are from the picture before
  const SUNK = 0.6; // how much of a thigh is above the cushion it lies on
  const lean = new Quaternion(), from = new Vector3(), to = new Vector3(), back = new Quaternion(), ahead = new Quaternion();
  const rise = { L: 0, R: 0 };
  let raised = 0; // how much higher both legs start than in the file, for a car whose cushion is that high
  /** Takes a foot up or down by turning the leg below its knee; the foot itself stays nearly as it was. */
  function lift(side, by) {
    const knee = body.at(`${side} Calf`, from), foot = body.at(`${side} Foot`, to), long = Math.hypot(foot.x - knee.x, foot.y - knee.y), was = Math.asin((foot.y - knee.y) / long), turn = Math.asin(clamp((foot.y + by - knee.y) / long, -1, 0)) - was;
    body.turn(`${side} Calf`, lean.setFromAxisAngle(ACROSS, turn));
    body.turn(`${side} Foot`, lean.setFromAxisAngle(ACROSS, -0.7 * turn));
  }
  /** Seated as in the file, or lying further back with the head held up. */
  function settled() {
    body.pose('seat');
    if (raised) for (const side of ['L', 'R']) body.shift(`${side} Thigh`, raised);
    for (const side of ['L', 'R']) if (rise[side]) lift(side, rise[side]);
    if (back.w !== 1) { body.turn('Pelvis', back); body.turn('Neck', ahead); }
    if (low.side || low.down) { body.turn('Spine', bow.setFromAxisAngle(ALONG, low.side)); body.turn('Spine', bow.setFromAxisAngle(ACROSS, -low.down)); }
  }
  const low = { side: 0, down: 0 }, duck = { side: 0, down: 0 }, bow = new Quaternion(), HEAD = new Vector3(-0.9, 0.2, 0), BALL = 1.45; // how far the driver leans to the middle of the car and forward under a roof that came down; the helmet as a ball: from the eyes to its middle, its radius
  const feet = { clutch: 0, gas: 0, brake: 0 }, stood = new Quaternion(), UPWARD = new Vector3(0.3, 1, 0);
  /** A foot moved from where it stands, forward, up and to the driver's right, its toes down by an angle. */
  function step(side, x, y, z, toes) {
    const bone = body.bones[body.index.get(`${side} Foot`)];
    stood.copy(bone.q);
    body.reach(`${side} Thigh`, `${side} Calf`, `${side} Foot`, body.at(`${side} Foot`, to).add(from.set(x, y, z)), UPWARD);
    body.turn(`${side} Foot`, lean.copy(bone.q).conjugate().premultiply(stood));
    body.turn(`${side} Foot`, lean.setFromAxisAngle(ACROSS, -toes));
  }
  /** The left foot has the clutch, the right one gas and brake. */
  function pedals({ clutch = 0, gas = 0, braking } = {}, dt) {
    const by = dt === undefined ? 1 : Math.min(1, 14 * dt);
    feet.clutch = clutch; feet.gas += ((braking ? 0 : gas) - feet.gas) * by; feet.brake += ((braking ? 1 : 0) - feet.brake) * by;
    if (feet.clutch > 0.01) step('L', 0.75 * feet.clutch, 0.1 * feet.clutch, 0.25 * feet.clutch, 0.12 * feet.clutch);
    if (feet.brake > 0.01) step('R', 0.35 * feet.brake, 0.25 * Math.sin(Math.PI * feet.brake), -0.75 * feet.brake, 0.12 * feet.brake);
    if (feet.gas > 0.01) body.turn('R Foot', lean.setFromAxisAngle(ACROSS, -0.2 * feet.gas));
  }
  const axes = meta.hand.axes.map(a => new Vector3(...a)), basis = new Matrix4(), bare = new Matrix4(), first = new Quaternion(), last = new Quaternion();
  /** Takes one hand from the body's side to its place in front of the chest. */
  function raise({ side, at, along, back: out, bend }, share, drift) {
    const way = side === 'L' ? 1 : -1, own = axes.map(a => new Vector3(a.x, a.y, a.z * way)), bone = body.bones[body.index.get(`${side} Hand`)];
    first.copy(bone.q); body.at(`${side} Hand`, from); body.at('Spine2', to);
    const x = new Vector3(...along).normalize(), y = new Vector3(...out); y.addScaledVector(x, -y.dot(x)).normalize();
    last.setFromRotationMatrix(basis.makeBasis(x, y, new Vector3().crossVectors(x, y).multiplyScalar(way)).multiply(bare.makeBasis(...own).transpose()));
    to.add(new Vector3(at[0], at[1] + drift, at[2])); to.x += Math.sin(share * Math.PI) * 0.8;
    body.reach(`${side} UpperArm`, `${side} Forearm`, `${side} Hand`, from.lerp(to, share), new Vector3(-0.25, -1, -0.5 * way));
    body.hand(side, first.slerp(last, share), meta.hand.relaxed.map((f, k) => f.map((v, i) => v + (i < 3 ? bend[k] * share : 0))));
  }
  let wearing = 0, rim;
  const figure = {
    group, body, hands, where,
    /** The outfit, see look.js. Resolves when its pictures are there; until the first one is, nobody is shown. */
    async dress(look) {
      const mine = ++wearing, o = outfit(look), less = small || view === 'car', shoes = view !== 'car';
      const [suit, suitRelief, glove, gloveRelief, shoe, shoeRelief, shell, fine] = await Promise.all([paint(`suit-${o.suit.design}`), relief(suitName, less ? 1024 : 2048), paint('glove'), relief('glove', view === 'car' ? 512 : 1024), shoes && paint('shoe'), shoes && relief('shoe', 512), helmet && paint(`helmet-${o.helmet.design}`), helmet && surface()]);
      if (mine !== wearing) return;
      for (const [part, p, r] of [['suit', suit, suitRelief], ['gloves', glove, gloveRelief], shoes && ['shoes', shoe, shoeRelief]].filter(Boolean)) { const u = cloth[part].userData; u.dye(o[part].colors); u.paint(p); u.relief(r); }
      if (helmet) { helmet.dress(o.helmet.colors, VISORS.find(x => x[0] === o.helmet.visor)); helmet.paint(shell); helmet.surface(fine); }
      group.visible = true;
    },
    /**
     * Sits down in a car: found, from findRim(), and where the eyes are. The body moves a little forward or back until the arms are bent as they should be, and up where the car's own view is too low behind the wheel. For the driver seen from outside there is more in seats.json:
     * roof: how far above the eyes the roof is (with a helmet on, a driver sits lower where it is close), rest: x of the headrest, which the helmet should reach, lean: how far the driver lies back, in degrees.
     * room: how far an arm sticks into the door, from room.js. lever: the car's gear lever, bar: its handbrake, from levers.js and handbrake.js.
     */
    sit(found, at, { roof = 9, rest, lean = 0, room, lever, bar } = {}) {
      const hand = new Vector3();
      rim = found; rise.L = rise.R = raised = low.side = low.down = duck.side = duck.down = 0;
      back.setFromAxisAngle(ACROSS, lean * Math.PI / 180); ahead.copy(back).conjugate();
      settled();
      body.carry('Head', eye, home);
      where.position.set(...at).addScaledVector(home, -SCALE);
      if (helmet) {
        const top = rim.at(Math.PI / 2), over = hand.copy(rim.axis).multiplyScalar(top.along).addScaledVector(rim.up, top.out + top.r).applyMatrix4(rim.straight).y + SEES - at[1];
        where.position.y += clamp(Math.min(Math.max(0, over), roof - OVER), -0.8, HIGHER);
      }
      const arm = ['UpperArm', 'Forearm', 'Hand'].map(n => body.at(`R ${n}`)), long = (arm[0].distanceTo(arm[1]) + arm[1].distanceTo(arm[2])) * SCALE;
      const { out, along } = rim.at(rim.homes.R);
      hand.copy(rim.axis).multiplyScalar(along + 0.5).addScaledVector(rim.across, Math.cos(rim.homes.R) * out + 0.2).addScaledVector(rim.up, Math.sin(rim.homes.R) * out).applyMatrix4(rim.straight);
      const d = hand.sub(arm[0].multiplyScalar(SCALE).add(where.position));
      const reach = share => clamp(d.x - Math.sqrt(Math.max(0.1, (long * share) ** 2 - d.y * d.y - d.z * d.z)), -2, helmet ? 1.9 : AHEAD);
      where.position.x += rest === undefined ? reach(0.86) : clamp(rest + BACK - at[0] + clamp(reach(0.86) - (rest + BACK - at[0]), 0, NEARER), reach(0.96), reach(0.8));
      group.position.copy(where.position);
      feet.clutch = feet.gas = feet.brake = 0;
      hands.hold(rim, where, { room, lever, bar, eye: at });
      figure.steer(0);
    },
    /** Puts the legs on the seat of this car if its cushion would cover them. over: from cushionOver() in feet.js. Before feet(). */
    cushion(over) { raised = over > 0.05 ? Math.min(1, over + SUNK) / SCALE : 0; settled(); },
    /** Under a roof that a crash pushed down the driver leans towards the middle of the car, and forward, just as far as the helmet needs. roof: { now, whole }, how high it is, from damage/index.js; without it one sits up again. Returns whether there is any room left. */
    duck(roof) {
      Object.assign(duck, { side: 0, down: 0 });
      if (!roof) return true;
      const was = { ...low }, ball = new Vector3(), way = -Math.sign(where.position.z) || 1;
      const room = (over, side, down) => { Object.assign(low, { side: side * way, down }); settled(); body.carry('Head', from.copy(eye).add(HEAD), ball).multiplyScalar(SCALE).add(where.position); return over(ball.x, ball.z, BALL + 0.4) - ball.y - BALL; };
      const need = Math.min(0.1, room(roof.whole, 0, 0) - 0.3); let best = room(roof.now, 0, 0), fits = best >= need;
      for (let k = 1; k <= 24 && !fits; k++) { const side = k * 0.05, down = k * 0.02, has = room(roof.now, side, down); if (has > best) { best = has; Object.assign(duck, { side: side * way, down }); } fits = has >= need; }
      Object.assign(low, was); settled();
      return best > need - 1;
    },
    /** Places along the top of both thighs, in the car. */
    thighs: () => ['L', 'R'].flatMap(side => [0.3, 0.5, 0.7].map(t => { const p = body.at(`${side} Thigh`, new Vector3()).lerp(body.at(`${side} Calf`, from), t); p.y += 0.9 - 0.25 * t; return p.multiplyScalar(SCALE).add(where.position); })),
    /** Puts the boots on the floor of this car. under: from feet.js. */
    feet(under) {
      const now = figure.ankles();
      for (const side of ['L', 'R']) rise[side] = under[side] === undefined ? 0 : clamp(under[side] + SOLE - now[side].y, -1.2, 2.6) / SCALE;
    },
    /** Where the ankles are in the car. */
    ankles: () => Object.fromEntries(['L', 'R'].map(side => [side, body.at(`${side} Foot`).multiplyScalar(SCALE).add(where.position)])),
    /**
     * by: what the wheel's steer() got. Without dt the hands are there at once. drives: { gas, braking, clutch: 0 to 1 }, for the feet, and what the hands need: drift, share, knob, up and bar (hands.js).
     */
    steer(by, dt, drives) { const soon = dt === undefined ? 1 : Math.min(1, 14 * dt); for (const k of ['side', 'down']) low[k] = Math.abs(duck[k] - low[k]) < 1e-3 ? duck[k] : low[k] + (duck[k] - low[k]) * soon; settled(); pedals(drives, dt); hands.update(by, dt, drives); settle(); },
    /** Stands, for the shop: breathing, and looking around a little. time in seconds. show: from 0 to 1, how far the hands are held up in front of the chest, to look at the gloves. */
    stand(time, show = 0) {
      body.pose('stand');
      const breath = Math.sin(time * 1.5), sway = Math.sin(time * 0.37), look = Math.sin(time * 0.23) * Math.sin(time * 0.61);
      body.turn('Spine1', lean.setFromAxisAngle(ACROSS, 0.006 * breath + 0.008 * sway));
      body.turn('Spine2', lean.setFromAxisAngle(ACROSS, 0.008 * breath));
      for (const [side, way] of [['L', 1], ['R', -1]]) body.turn(`${side} UpperArm`, lean.setFromAxisAngle(ALONG, way * (0.008 * breath + 0.006 * sway)));
      body.turn('Neck', lean.setFromAxisAngle(UP, 0.1 * look)); body.turn('Head', lean.setFromAxisAngle(UP, 0.12 * look)); body.turn('Head', lean.setFromAxisAngle(ACROSS, 0.03 * sway - 0.16 * show));
      if (show > 0.001) for (const hand of UP_FRONT) raise(hand, show * show * (3 - 2 * show), 0.05 * sway);
      settle();
    },
    /**
     * For the picture that is gathered from the last ones (render/rebuild.js), which only knows how the cabin and the steering wheel move: what is in the wheel's box counts as turning with it, all else as standing still.
     * Works out how far the bones are from where that puts them, so that an arm that swings leaves no trail. wheel: { matrix, from, to }, for each picture. Returns { suit, gloves, shoes }, a value of 0 to 0.8 each.
     */
    freshen(wheel) {
      const most = { suit: 0, gloves: 0, shoes: 0 };
      if (LIVELY.on) {
        turned.copy(wheel.matrix).multiply(unturned); group.updateMatrix();
        bones.forEach((b, i) => {
          to.setFromMatrixPosition(b.matrixWorld).applyMatrix4(group.matrix); from.copy(places[i]); places[i].copy(to);
          if (!sure) return;
          const { x, y, z } = spot.copy(from).applyMatrix4(unturned), { from: a, to: c } = wheel;
          if (x > a.x && y > a.y && z > a.z && x < c.x && y < c.y && z < c.z) from.applyMatrix4(turned);
          most[kindOf[i]] = Math.max(most[kindOf[i]], from.distanceTo(to));
        });
        unturned.copy(wheel.matrix).invert();
      }
      sure = LIVELY.on;
      for (const k in fresh) fresh[k].value = 0.8 * MathUtils.smoothstep(most[k], 0.01, 0.08); // half a point of a phone's small picture is 0.01 at arm's length
      return fresh;
    },
    /** Whether the driver throws a shadow. */
    shade(on) { group.traverse(m => { if (m.isMesh && m.name !== 'visor') m.castShadow = on; }); },
    dispose() {
      group.removeFromParent();
      group.traverse(m => { m.skeleton?.dispose(); if (m.geometry && m.geometry.drawRange.count !== Infinity) m.geometry.dispose(); });
      for (const m of Object.values(cloth)) m.dispose();
      helmet?.dispose();
    },
  };
  group.visible = false;
  return figure;
}

/** The shade under two feet, which the shop's floor knows nothing of. */
export function shadeBelow() {
  const m = new Mesh(new PlaneGeometry(13, 11).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 at; void main() { at = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 at; void main() { float d = length(at); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * exp(-d * d * 5.0) * smoothstep(1.0, 0.7, d)); }',
  }));
  m.renderOrder = 1;
  return m;
}
