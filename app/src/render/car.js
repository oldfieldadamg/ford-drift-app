// The car on screen: body, wheels and calipers, moved by a pose from pose.js.
import { CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { closeParts, partGeometry, place, shadowGeometry } from './car-mesh.js';
import { materialsFor } from './car-pictures.js';
import { COVER, hullOf } from './cover.js';
import { GLASS, LIGHT, METAL, PAINT } from './materials.js';
import { REAL_WHEELS, WFINS } from '../physics/car-data.js';
import { mounted, sidewall } from '../physics/tyre-size.js';
import { wornAt } from '../physics/wheel-look.js';
import { toGeometry } from '../world/objects.js';
import { hasTread } from './tread.js';
import { createTyres } from './tyre.js';
import { SLICKS, TYRES, tyreIn, withoutSpare } from './tyre-fit.js';
import { createAxle } from './axle.js';
import { clearOf, wheelGeometry, wheelLayout } from './wheels.js';

let bolted; // render/accessories/, loaded with the first truck that has something fitted
let spinning; // render/spin.js, loaded with the first car on asphalt
let volk; // render/wheels/volk.js, loaded with the first car that wears one of its wheels
const WHEEL = 3.74; // the wheel radius the physics turns spin with
const ROLL_AT = 3; // height the body rolls and pitches around
const move = new Matrix4(), at = new Matrix4(), TURNED = new Matrix4().makeRotationY(Math.PI), MIRRORED = new Matrix4().makeScale(1, 1, -1), way = new Vector3(), axis = new Vector3(), lean = new Quaternion(), FORWARD = new Vector3(1, 0, 0), DEG = 57.2958;
const caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }); // one for all cars, never disposed: its shader would be made again for the next car
const clampSpin = turn => Math.min(1, Math.max(0, (turn - 12) / 28)); // rad/s: from here the eye sees less and less of the tread

/** model: { id, meta, buffer, picture } from load.js; without an id it keeps its own tyres. fit: in place of its line in TYRES, for the trailer (trailer.js), as mounts are in place of its places for accessories, and whose meta.towed says that its body stands as high as it is drawn. kinds: from carMaterials(). inside: what is seen through the windows, from insideOf(), with the material for it. shade: () => promise of the bytes from loadShade(). Returns { group, dress(looks), update(pose, state), dispose() }. */
export function createCar(model, kinds, inside, shade) {
  const { meta, buffer } = model, drawn = materialsFor(model, kinds);
  const group = new Group(), tipped = new Group(), body = new Group(), inner = new Group(), used = [];
  group.rotation.order = 'YZX'; // heading, then slope along and across the car
  body.rotation.order = 'XZY';
  group.add(tipped);
  tipped.add(body);
  body.add(inner);
  inner.position.y = -ROLL_AT;

  const parts = Object.fromEntries(meta.parts.map(p => [p.name, p]));
  const drawnParts = {}, shape = (p, keep) => { const s = partGeometry(buffer, p, keep); used.push(s.geometry); drawnParts[p.name] = s.geometry; return s; };
  const mesh = (p, keep) => {
    const s = shape(p, keep), m = place(new Mesh(s.geometry, s.materials.map(k => (k === PAINT ? kinds.trim : drawn.of(k)))), p);
    m.receiveShadow = true;
    return m;
  };
  /** Only for shadow and cover: three.js would also send it to the picture, without a color. There it gets no triangles. */
  const casts = (geometry, parent) => {
    const m = new Mesh(geometry, caster);
    m.castShadow = true;
    m.layers.enable(COVER);
    m.onBeforeRender = (_, __, camera) => { if (camera.layers.isEnabled(0)) m.geometry.setDrawRange(0, 0); };
    m.onAfterRender = () => m.geometry.setDrawRange(0, Infinity);
    parent.add(m);
    used.push(geometry);
    return m;
  };

  const lids = meta.panels?.filter(p => p.name.startsWith('pop_')) || [], inLids = t => lids.some(p => t >= p.from && t < p.to); // headlights that pop up
  const fit = model.fit || TYRES[model.id], stays = lids.length ? t => !inLids(t) : fit?.spare && withoutSpare(model, fit.spare);
  let bodyShape = shape(parts.body, stays), risen = 0;
  const shell = place(new Mesh(bodyShape.geometry), parts.body);
  shell.receiveShadow = true;
  shell.renderOrder = 1.5; // clear windows go over tyre marks and under smoke
  inner.add(shell);
  const solid = place(casts(shadowGeometry(bodyShape, parts.body, 1, GLASS), inner), parts.body), open = place(new Mesh(shadowGeometry(bodyShape, parts.body, 0.6, GLASS), caster), parts.body); // open: what hides the dust behind the car, if one can see through the windows
  open.layers.set(COVER);
  inner.add(open);
  used.push(open.geometry);

  const popUps = lids.length && new Group();
  let lit, lens; // their geometry, and their lenses: { show(whether) }
  /** What shines, just in front of its lens: see core/lamp-jobs.js. */
  const shining = (name, keep) => {
    if (!parts[name]) return undefined;
    const { geometry } = partGeometry(buffer, parts[name], keep), m = place(new Mesh(geometry, kinds.lamps), parts[name]);
    m.renderOrder = 1; // before the windows
    return m;
  };
  let lamps = shining('lamps');
  if (lamps) { inner.add(lamps); used.push({ dispose: () => lamps.geometry.dispose() }); }
  if (popUps) { // both turn on one axle, so they are one mesh, with the points of the body
    const { geometry, materials } = partGeometry(buffer, parts.body, inLids), m = place(new Mesh(geometry, materials.map(k => drawn.of(k))), parts.body), [[x, y]] = lids[0].hinge;
    for (const k in geometry.attributes) geometry.setAttribute(k, bodyShape.geometry.getAttribute(k));
    m.receiveShadow = m.castShadow = true;
    popUps.position.set(x, y, 0);
    m.position.sub(popUps.position);
    popUps.add(m);
    const up = m.material, shut = up.map((k, i) => (materials[i] === LIGHT || materials[i] === METAL ? new MeshBasicMaterial({ visible: false }) : k)); // shut, the lens faces the ground and would show as a white strip above the bumper
    lens = { show: on => { m.material = on ? up : shut; } };
    const beams = shining('lamps_pop');
    if (beams) { beams.position.sub(popUps.position); popUps.add(beams); used.push(beams.geometry); }
    inner.add(popUps);
    used.push(geometry);
    lit = geometry;
  }

  let extras, camp, unfolded = 0, holds = ['', []], extraKey = ''; // bumpers, rack and so on: one mesh in the scale of the body, whose own parts come off for them
  /** on: names from physics/accessories.js. */
  function bolt(id, on) {
    const key = on.length ? `${id} ${on}` : '';
    if (key === extraKey) return;
    extraKey = key;
    const off = key && bolted.without(model, id, on), old = [bodyShape.geometry, solid.geometry, open.geometry], shut = bodyShape.geometry.getAttribute('shut');
    bodyShape = shape(parts.body, stays && off ? t => stays(t) && off(t) : off || stays);
    if (shut) bodyShape.geometry.setAttribute('shut', shut);
    shell.geometry = bodyShape.geometry;
    solid.geometry = shadowGeometry(bodyShape, parts.body, 1, GLASS);
    open.geometry = shadowGeometry(bodyShape, parts.body, 0.6, GLASS);
    used.push(solid.geometry, open.geometry);
    for (const g of old) { g.dispose(); used.splice(used.indexOf(g), 1); }
    if (lamps) { lamps.geometry.dispose(); lamps.geometry = partGeometry(buffer, parts.lamps, key ? bolted.without(model, id, on, 'lamps') : undefined).geometry; }
    holds = [id, on];
    extras = carry(extras, !!key, 0, unfolded > 0 ? k => !bolted.UNFOLDS.includes(k) : undefined);
    if (unfolded) unfold(unfolded, true);
  }
  /** The accessories as one mesh in place of the one before. */
  function carry(before, some, amount, draws) {
    if (before) { inner.remove(before); before.geometry.dispose(); const [{ geometry }] = before.children; geometry.dispose(); used.splice(used.indexOf(geometry), 1); }
    if (!some) return undefined;
    const { geometry, materials } = bolted.accessories(...holds, parts.body, amount, draws), m = place(new Mesh(geometry, materials.map(k => kinds[k])), parts.body);
    m.receiveShadow = true;
    casts(shadowGeometry({ geometry, materials }, parts.body, 0.3), m); // 3 cm coarse: a quarter of the triangles
    inner.add(m);
    return m;
  }
  /** Tent and awning, 0 folded to 1 open: a mesh of their own while they are not folded. */
  function unfold(amount, again) {
    if (!bolted || !extras && !camp || amount === unfolded && !again) return;
    const turned = !again && !unfolded !== !amount, some = holds[1].some(k => bolted.UNFOLDS.includes(k));
    unfolded = amount;
    if (turned) extras = carry(extras, holds[1].length > 0, 0, amount ? k => !bolted.UNFOLDS.includes(k) : undefined);
    camp = carry(camp, amount > 0 && some, amount, k => bolted.UNFOLDS.includes(k));
  }

  let spare; // on the back door: the same tyre, with nothing to carry
  function addSpare(kind) {
    const { x, y, z } = fit.spare;
    if (spare) { inner.remove(spare.mesh); spare.dispose(); }
    spare = createTyres(kind, fit.spare, kinds.tyre(kind), [0]);
    spare.kind = kind;
    spare.set(0, move.makeRotationY(-Math.PI / 2).setPosition(x, y, z), false, way.set(0, 1, 0), 0, { side: 0, fore: 0 }, 0.2, 0);
    spare.done();
    inner.add(spare.mesh);
  }
  if (fit?.spare) {
    const { x, y, z, r, half } = fit.spare;
    addSpare(fit.kind);
    casts(new CylinderGeometry(r, r, 2 * half, 24).rotateZ(Math.PI / 2).translate(x, y, z), inner);
    used.push({ dispose: () => spare.dispose() });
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
    return { hub, turning, caliper, hidden, tyre, middle: tyre?.middle || 0, out: 0, r: w.r, wide: w.width || w.r * 0.7, front: !!w.front, x: w.x, z: w.z, spare: w.spare, of: w.spare ? undefined : (w.front ? 0 : 2) + (w.z > 0 ? 0 : 1) }; // of: its number in the physics. spare: the height it hangs at, flat against the trailer's back
  });

  const beam = parts.axle && createAxle(mesh(parts.axle), wheels.filter(w => w.x < 0), meta.wheels.find(w => w.x < 0).y);
  if (beam) tipped.add(beam.group);


  let plain, pushed, clear = false, layout, worn, tilted, tyres = [], styled = [], pictures = 0, unwritten = [], spin, turned = []; // spin: the discs of fast wheels; turned: [how far each wheel has gone round]. styled: wheels from the garage, each part drawn once for all four
  function strip() {
    spin?.dispose(); spin = undefined; pictures = Math.min(pictures, 3);
    for (const m of styled) { tipped.remove(m); m.geometry.dispose(); m.dispose(); }
    styled = [];
    for (const t of tyres) { tipped.remove(t.mesh); t.dispose(); }
    tyres = [];
    unwritten = [];
  }
  /** Which tyre it wears: one from the SHOP, once that is loaded, or what it comes with. */
  const tread = () => (hasTread(worn.tread) ? worn.tread : fit?.kind || 'road');
  /** The game's own tyres, one set for each size there is on the car. only: numbers of the wheels that wear them. */
  function addTyres(sizes, only) {
    const kind = tread(), key = s => Object.values(s).map(v => v.toFixed(2)).join();
    for (const k of new Set(only.map(i => key(sizes[i])))) {
      const first = sizes.findIndex(s => key(s) === k), { size } = layout.w[first], unit = layout.sizes.unit[wheels[first].x > 0 ? 'front' : 'back'];
      const on = only.filter(i => key(sizes[i]) === k), rubber = kinds.tyre(kind, kinds.grime && `-${tyres.length}`), t = createTyres(kind, sizes[on[0]], rubber, on);
      tipped.add(t.mesh);
      tyres.push(t);
      if (kinds.grime) unwritten.push(() => import('./tyre-wall.js').then(m => m.wallOf(kind, size, t.long / unit)).then(({ map, turns }) => { rubber.userData.write(map, turns / t.times); }).catch(e => console.info('No letters on the tyres', e))); // only the player's
    }
  }
  const colorOf = (fin, paint) => WFINS[fin]?.[1] || paint; // of a wheel: its finish, or the car's paint
  function addStyled(style, share, on, size, wide, rim = kinds.rim, clear = undefined) {
    const { geometry, materials } = wheelGeometry(style, share, clear);
    instance(geometry, materials.map(k => (k === PAINT ? rim : style === 'dish' && k === METAL ? kinds.other('chrome', { vertexColors: true, roughness: 0.06, metalness: 1, envMapIntensity: 1.25 }) : kinds[k])), on, { size, wide });
  }
  /** Wheels of the plain styles: on: [numbers of wheels]. look: from wornAt(). */
  function addPlain({ style, fin }, on, paint, second) {
    const rim = second ? kinds.second : kinds.rim;
    rim.color.set(colorOf(fin, paint));
    const clear = ['front', 'back'].map(axle => { const i = on.find(k => !wheels[k].spare && (wheels[k].x > 0 ? 'front' : 'back') === axle); return i === undefined ? undefined : clearOf(roomAt(axle, layout.w[i].size, wheels[i].out * (wheels[i].z < 0 ? -1 : 1) / layout.sizes.unit[axle]), layout.w[i].size); });
    for (const [list, room] of clear[0] || clear[1] ? [[on.filter(i => wheels[i].x > 0), clear[0]], [on.filter(i => wheels[i].x <= 0), clear[1]]] : [[on]]) if (list.length) addStyled(style, 0, list, i => layout.w[i].lip, i => layout.w[i].out / 0.95, rim, room); // the styles have their edge at 0.95 of the width
  }
  const reaches = new Map(); // how far the brake of an axle stands out, see wheels/brake-room.js
  function reachAt(axle) {
    if (!reaches.has(axle)) reaches.set(axle, volk.reachOn(model, axle, layout.sizes.unit[axle], wheels.map(w => w.middle)));
    return reaches.get(axle);
  }
  /** How deep a wheel may reach behind its edge, for the car's own brake: from roomIn(). out: how far it stands further out than the car's own, mm. */
  const roomAt = (axle, size, out) => { const reach = model.id && reachAt(axle); return reach && volk.roomIn(reach, { edge: size[3] * 12.7 + 12, out, scale: volk.drawnAt(reach, size[2]) }); };
  /** Wheels of real makers, worked out for the size and offset of each axle, with a brake where the car's model has none of its own. on: numbers of the wheels. */
  function addVolk(look, id, paint, on, second) {
    const sets = new Map();
    for (const i of on) {
      const w = wheels[i], axle = w.x > 0 ? 'front' : 'back', worn = wornAt(look, axle), { size } = layout.w[i], at = volk.mounting(id, axle, size, look.et, worn.style), unit = layout.sizes.unit[axle], brakes = !parts[`cal${i}`] && !w.spare && !volk.CALIPERS.includes(id), key = [axle, size, at.et, unit, brakes].join();
      w.out = (w.z < 0 ? -1 : 1) * at.out * unit;
      if (!sets.has(key)) {
        const room = !brakes && !w.spare ? roomAt(axle, size, at.out) : undefined;
        sets.set(key, { on: [], of: volk.volkMaterials(kinds, colorOf(worn.fin, paint), worn.style, worn.lip, second ? '-rear' : ''), make: () => volk.volkWheel(size, at, unit, { style: worn.style, brakes, room }) });
      }
      sets.get(key).on.push(i);
    }
    for (const { on: list, of, make } of sets.values()) {
      const { wheel, caliper } = make();
      instance(wheel.geometry, wheel.materials.map(of), list, { real: true });
      if (caliper) instance(caliper.geometry, caliper.materials.map(of), list, { real: true, still: true });
    }
  }
  /** What render/spin.js needs of each wheel that turns: its own shape, or that of the style it wears, as it stands in its hub. */
  const spinHubs = () => wheels.filter(w => !w.spare).map(w => {
    const i = wheels.indexOf(w), { lip } = layout.w[i], left = w.z < 0;
    return { group: w.hub, side: left ? -1 : 1, radius: w.custom ? lip : w.tyre ? lip * 0.98 : w.r * 0.7, sources: () => {
      const hub = new Matrix4().makeTranslation(0, 0, w.middle + w.out);
      if (!w.custom) return w.turning.children.map(m => { m.updateMatrix(); return { geometry: m.geometry, materials: [m.material].flat(), matrix: new Matrix4().compose(w.turning.position, new Quaternion(), w.turning.scale).multiply(m.matrix) }; });
      return styled.filter(m => m.userData.on.includes(i) && !m.userData.still).map(m => {
        const { real, size, wide } = m.userData;
        return { geometry: m.geometry, materials: [m.material].flat(), matrix: real ? hub.clone().multiply(left ? TURNED : new Matrix4()) : hub.clone().multiply(new Matrix4().makeScale(size(i), size(i), wide(i) * (left ? -1 : 1))) };
      });
    } };
  });
  /** how: { size, wide }: scale of a wheel, or real: it is as large as it should be and turned, not mirrored, on the left. still: does not spin. */
  function instance(geometry, materials, on, how) {
    const m = new InstancedMesh(geometry, materials, on.length);
    m.frustumCulled = false; // it is wherever the car is
    m.receiveShadow = true;
    m.userData = { on, ...how };
    tipped.add(m);
    styled.push(m);
  }

  shade?.().then(light => { if (!light) return; closeParts(drawnParts, meta.parts, light); lit?.setAttribute('shut', bodyShape.geometry.getAttribute('shut')); spin?.dispose(); spin = undefined; }).catch(e => console.info('No shade in the gaps', e));

  const hull = hullOf(buffer, parts.body, meta);
  group.userData.movers = [{ matrix: inner.matrixWorld, from: new Vector3(hull.x0 - 1, 0.6, -hull.half - 3), to: new Vector3(hull.x1 + 1, Math.max(...hull.top) + 3, hull.half + 3) }]; // for render/rebuild.js

  return {
    group, inner, wheels, hull, shell,
    get seeThrough() { return clear; }, // whether the windows show the inside
    get ride() { return layout?.ride || 0; }, // how much higher or lower than usual the body sits
    /** Sizes of its tyres in metres, by the wheel's number in the physics: [{ width, side, rim }]. None if it has tyres of its own, which stay stiff. */
    get tyres() {
      if (tyres.length) return [0, 1, 2, 3].map(k => { const { size } = layout.w[wheels.findIndex(w => w.of === k)]; return { width: mounted(size) / 1000, side: sidewall(size) / 1000, rim: size[2] * 0.0254 }; });
    },
    /** Where its tyres are: [{ x, z, r, wide: of the model's own, half: of the width of the one it wears, of: number in the physics }]. */
    get feet() { return wheels.map((w, i) => ({ x: w.x, z: w.z + w.middle + w.out, r: layout?.w[i].r || w.r, wide: w.wide, half: layout?.w[i].hw, of: w.of })).filter(w => w.of !== undefined); },
    /** look: from lookOf(). ride: height setting in millimetres. paint: '#rrggbb'. builtin: the Mustang. id: the car, for its wheel sizes. clearGlass: see-through windows, if there is something to see. tread: a tyre from the SHOP, from KINDS in physics/tyre-kinds.js. stands: camber and caster, from standsOf() in physics/chassis.js: without it the wheels are upright. extras: names of the accessories that are bolted on. */
    dress(looks) {
      const { look, ride = 0, paint, builtin = false, id = model.id, clearGlass = false, extras: on = [], stands } = looks, axles = ['front', 'back'].map(a => wornAt(look, a)), forged = axles.some(a => a.style !== 'stock') || !!look.fit || look.wWid > 1, of = w => axles[w.x > 0 ? 0 : 1], real = w => REAL_WHEELS.includes(of(w).style);
      worn = looks;
      tilted = stands && { camber: stands.camber.map(d => d / DEG), back: [-Math.sin(stands.caster / DEG), Math.cos(stands.caster / DEG), 0] };
      drawn.wear(look.livery);
      if (forged && !volk) import('./wheels/volk.js').then(m => { volk = m; if (worn === looks) this.dress(looks); }).catch(e => console.info('No wheels', e)); // until then the car keeps its own wheels; it also knows what a wider tire has to clear
      if (looks.tread && !hasTread(looks.tread)) import('./treads-more.js').then(() => { if (worn === looks) this.dress(looks); }).catch(e => console.info('No such tyres', e)); // until then it keeps its own
      if (spare && spare.kind !== tread()) addSpare(tread());
      if (on.length && !bolted) import('./accessories/index.js').then(m => { bolted = m; if (worn === looks) this.dress(looks); }).catch(e => console.info('No accessories', e));
      else bolt(model.mounts || id, on);
      kinds.dress({ paint, look, size: meta.dims, body: parts.body, room: inside?.room, lined: meta.lined });
      clear = clearGlass && (!builtin || !!inside);
      if (clear) solid.layers.disable(COVER); else solid.layers.enable(COVER);
      open.visible = clear;
      shell.material = bodyShape.materials.map(k => (k === GLASS && clear ? kinds.clear : drawn.of(k)));
      layout = wheelLayout(meta.wheels, look, { id, ride });
      if (meta.towed) layout.ride = 0;
      for (const w of wheels) w.custom = of(w).style !== 'stock' && !!volk;
      strip();
      const soft = wheels.length > 0 && wheels.every(w => w.tyre);
      wheels.forEach((w, i) => {
        const { y, s, ws, lip, out } = layout.w[i], { tyre, middle } = w;
        w.hub.position.set(w.x, w.spare || y, w.z);
        if (w.spare) w.hub.rotation.y = -Math.PI / 2;
        w.out = volk && !real(w) && !w.spare ? (w.z < 0 ? -1 : 1) * volk.spacer(id, w.x > 0 ? 'front' : 'back', layout.w[i].size) * layout.sizes.unit[w.x > 0 ? 'front' : 'back'] : 0;
        w.turning.scale.set(s, s, ws);
        w.turning.position.z = w.out;
        if (tyre && soft) { // the model's rim is made as large as the size says, and its edge comes to where the tyre sits
          const round = lip / tyre.rim, wide = Math.min(1.25, Math.max(0.7, out / tyre.out));
          w.turning.scale.set(round, round, wide);
          w.turning.position.z = w.out + middle * (1 - wide) + (w.z < 0 ? -1 : 1) * (out - tyre.out * wide);
        }
        w.hidden.scale.set(s, s, ws);
        const disc = Math.min(1.5, Math.max(0.6, tyre ? lip / tyre.rim : s)), brake = w.custom && !w.spare ? volk.drawnAt(reachAt(w.x > 0 ? 'front' : 'back'), layout.w[i].size[2]) : disc; // brakes stay as large as they are behind a larger wheel, where a stock one grows as a whole
        w.caliper.scale.set(brake, brake, 1);
      });
      for (const w of wheels) w.hidden.position.z = w.middle + w.out;
      if (!wheels.length) return;
      const own = i => layout.w[i], rubber = !SLICKS.includes(model.id); // the F1 car's tyres have no tread
      const all = wheels.map((_, i) => i), fitted = on => addTyres(all.map(i => { const { r, rim, hw, bead, own: half, usual } = own(i); return { r, rim, half: hw, bead, own: half, usual }; }), on);
      const mine = all.filter(i => wheels[i].custom);
      if (!mine.length) { if (soft) fitted(all); return; }
      const same = ['style', 'fin', 'lip'].every(k => axles[0][k] === axles[1][k]), sets = same ? [mine] : [mine.filter(i => wheels[i].x > 0), mine.filter(i => wheels[i].x <= 0)]; // wheels that look the same are drawn together
      sets.forEach((on, n) => {
        if (!on.length) return;
        const w = wheels[on[0]];
        if (real(w)) { addVolk(look, id, paint, on, n > 0); for (const i of on) wheels[i].hidden.position.z = wheels[i].middle + wheels[i].out; }
        else addPlain(of(w), on, paint, n > 0);
      });
      const share = i => Math.round(layout.w[i].k * 50) / 50;
      if (rubber) fitted(soft ? all : mine);
      else for (const k of new Set(mine.map(share))) addStyled('tyre', k, mine.filter(i => share(i) === k), i => layout.w[i].r, i => layout.w[i].hw);
    },
    get materials() { return bodyShape.materials; }, place: parts.body,
    /** Its accessories, for damage/: the mesh, and which triangles of the body come off for them. */
    get fitted() { return extras && { mesh: extras, off: bolted.comesOff(...holds) }; },
    /** A bent body in place of its own, from damage/: { shell, lamps, solid, open }, with the same materials. Without it, its own again. */
    wear(bent) {
      if (bent && !plain) plain = [shell, solid, open, lamps].map(m => m?.geometry);
      if (plain) [shell, solid, open, lamps].forEach((m, i) => { if (m) m.geometry = bent ? [bent.shell, bent.solid, bent.open, bent.lamps][i] : plain[i]; });
      if (inside) cabin.children[0].visible = !bent;
      if (!bent) plain = undefined;
    },
    /** Something that lies on the body, in its numbers. */
    over(mesh) { inner.add(place(mesh, parts.body)); },
    /** Wheels that were pushed aside, by their number in the lab: front left, front right, rear left, rear right: [{ x, z, toe, lean }]. */
    hurt(list) { pushed = list; wheels.forEach(w => { w.hub.position.x = w.x; w.hub.position.z = w.z; w.hub.rotation.x = 0; if (!w.front && !w.spare) w.hub.rotation.y = 0; }); },
    unfold: amount => unfold(amount),
    /** state: { lock: front wheel angle at full steering, wheel: how far the steering wheel is turned, from steering-wheel.js, hand, braking, back: in reverse, cgHeight, inside: seen from the driver's seat, open: a car with open wheels, whose driver sees them } */
    update(pose, state) {
      pictures++;
      if (state.spins && pictures > 12 && pictures % 4 === 0 && !spin?.ready) {
        if (spinning) (spin ||= spinning.createSpin(spinHubs(), kinds)).make(); else if (spinning === undefined) { spinning = null; import('./spin.js').then(m => { spinning = m; }).catch(e => console.info('Spokes do not blur', e)); }
      }
      if (unwritten.length && pictures > 2) for (const write of unwritten.splice(0)) write(); // the sidewalls' letters hold up no first picture
      group.position.set(pose.x, pose.z, pose.y);
      group.rotation.set(pose.gr, -pose.a, pose.gp);
      tipped.matrixAutoUpdate = false;
      tipped.matrix.identity();
      if (pose.rolling) { // around the centre of gravity
        tipped.matrix.makeRotationX(pose.phi).setPosition(0, pose.yc - state.cgHeight * Math.cos(pose.phi), -state.cgHeight * Math.sin(pose.phi));
      }
      const wheelsSeen = !state.inside || state.open; // the shadows stay
      shell.visible = !state.inside;
      if (lamps) lamps.visible = !state.inside;
      if (popUps) {
        risen += Math.min(0.05, Math.max(-0.05, kinds.lit - risen)); // a third of a second
        popUps.rotation.z = -lids[0].open * risen;
        lens.show(risen > 0);
        popUps.visible = !state.inside;
      }
      if (spare) spare.mesh.visible = !state.inside;
      cabin.visible = clear && !state.inside;
      if (inside) steering.matrix.makeTranslation(...inside.at).multiply(move.makeRotationZ(inside.tilt)).multiply(move.makeRotationX((state.wheel ?? pose.vsteer) * inside.lock));
      for (const m of [...styled, ...tyres.map(t => t.mesh)]) m.visible = wheelsSeen;
      for (const w of wheels) { w.turning.visible = wheelsSeen && !w.custom; w.caliper.visible = wheelsSeen; }
      const soft = tyres.length > 0, low = i => (soft && !pose.own ? pose[`give${i}`] || 0 : 0); // tyres that give way let the car down; crawler.js has that in the height of its hubs
      body.position.y = ROLL_AT + layout.ride + pose.heave + pose.rise - (low(0) + low(1) + low(2) + low(3)) / 4;
      body.rotation.set(pose.roll, 0, pose.pitch);
      wheels.forEach((w, i) => {
        if (w.spare) return;
        w.hub.position.y = layout.w[i].y - low(w.of) + pose[`lift${w.of}`] + (pose.own ? pose[`hub${w.of}`] : w.x > 0 === w.z < 0 ? pose.twist : -pose.twist); // the suspension, on uneven ground
        const p = pushed?.[w.of ^ 1], turned = (w.front ? -pose.vsteer * state.lock - (pose[`ack${w.of}`] || 0) : 0) - (p ? p.toe : 0); // pushed: bent by a crash
        if (p) { w.hub.position.x = w.x + p.x; w.hub.position.z = w.z + p.z; }
        if (tilted && !pose.own) w.hub.quaternion.setFromAxisAngle(w.front ? axis.set(...tilted.back) : axis.set(0, 1, 0), turned).multiply(lean.setFromAxisAngle(FORWARD, tilted.camber[w.front ? 0 : 1] * Math.sign(w.z) + (p ? p.lean : 0))); // turned about the tipped axis, the wheel leans by itself
        else if (w.front || p) w.hub.rotation.set(p ? p.lean : 0, turned, 0);
        w.turning.rotation.z = pose.own ? -pose[`turn${w.of}`] : -(pose.each ? pose[`turn${w.of}`] : w.front || !state.hand ? pose.spin : pose.spinR) * (WHEEL / layout.w[i].r);
      });
      if (spin) wheels.filter(w => !w.spare).forEach((w, i) => {
        const now = w.turning.rotation.z, by = now - (turned[i] ?? now); turned[i] = now;
        if (state.dt > 0) spin.turn(i, by / state.dt, wheelsSeen && state.spins, state.eye);
      });
      beam?.update(wheelsSeen);
      const hubAt = w => at.makeTranslation(0, 0, w.middle + w.out).premultiply(w.hub.matrix); // some models have a hub further in than the wheel
      for (const m of styled) {
        m.userData.on.forEach((i, n) => {
          const w = wheels[i], { real, still } = m.userData;
          w.hub.updateMatrix();
          if (real) {
            move.copy(hubAt(w));
            if (!still) move.multiply(at.makeRotationZ(w.turning.rotation.z));
            m.setMatrixAt(n, w.z < 0 ? move.multiply(still ? MIRRORED : TURNED) : move);
            return;
          }
          const size = m.userData.size(i);
          m.setMatrixAt(n, move.makeRotationZ(w.turning.rotation.z).scale({ x: size, y: size, z: m.userData.wide(i) * (w.z < 0 ? -1 : 1) }).premultiply(hubAt(w)));
        });
        m.instanceMatrix.needsUpdate = true;
      }
      for (const t of tyres) {
        t.on.forEach((i, n) => {
          const w = wheels[i], k = w.of, left = w.z < 0, nx = pose[`nx${k}`] || 0, nz = pose[`nz${k}`] || 0, ny = Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)), side = pose[`side${k}`] || 0, fore = pose[`fore${k}`] || 0;
          w.hub.updateMatrix();
          way.set(nx, ny, nz).applyQuaternion(lean.copy(w.hub.quaternion).invert()); // from the car's directions into the wheel's
          move.copy(hubAt(w));
          t.set(n, left ? move.multiply(TURNED) : move, left, way, pose[`give${k}`] || 0, { side, fore }, w.turning.rotation.z, w.spare ? 0 : clampSpin(pose.sp / t.size.r));
        });
        t.done();
      }
      kinds.setBrake(state.braking, state.back);
    },
    dispose() {
      worn = undefined;
      strip();
      extras?.geometry.dispose();
      for (const thing of used) thing.dispose();
      drawn.dispose(true);
    },
  };
}
