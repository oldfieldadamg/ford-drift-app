// The other cars in a race, from small copies of the models and in one draw together: near ones in some detail, the rest in one piece each.
import { DRAWN } from './contact.js';
import { BatchedMesh, BufferGeometry, Color, DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, Vector3, Vector4 } from 'three';
import { COVER } from './cover.js';
import { COUNT, FIRST, JOBS, lampLevels } from '../core/lamp-jobs.js';
import { farther, mergedGeometry, smallGeometry } from './car-mesh.js';
import { blinking, GLASS, LIGHT, METAL, PAINT, SPARKLE, TAIL } from './materials.js';

const DETAIL = 500, SEEN = 7000, SHADED = 130, TINY = 1800, FEW = 4, ASIDE = 220; // up to which distance cars have detail, and from where on they are not drawn. Beyond TINY the cars of a town's traffic are only a few pixels, in a simpler shape still; in a jam, where they hide each other, that counts for all but the nearest FEW beyond ASIDE. Closer than SHADED they are in the square with shadows
const ROLL_AT = 3, WHEEL = 3.74;
const GHOST = new Color().setRGB(0.62, 0.92, 1, SRGBColorSpace);

/** One material for a whole car. The points say what they are made of (kind); colour.a over 1 means the brakes are on. skin: from a model that has one, see skins.js. */
export function wholeCar(options, name, lamps, skin, Type = MeshStandardMaterial) {
  const m = new Type({ vertexColors: true, side: DoubleSide, envMapIntensity: 0.6, ...options });
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nattribute float kind; varying vec4 vMade; varying float vOpen; int madeOf; uniform vec3 ghostPaint; uniform float uRolling[${COUNT}], uBraking[${COUNT}];`).replace('#include <color_vertex>', `
vec4 own = vec4(ghostPaint, 1.0);
#ifdef USE_BATCHING_COLOR
own = getBatchingColor(getIndirectIndex(gl_DrawID));
#endif
madeOf = int(kind + 0.5);
vOpen = madeOf == ${PAINT} ? clamp((color.r - 0.12) / 0.88, 0.0, 1.0) : 1.0;
vColor = vec4(madeOf == ${PAINT} ? own.rgb * color : madeOf == ${GLASS} ? vec3(0.004, 0.006, 0.01) : color, 1.0);
if (madeOf == ${TAIL}) vColor.rgb *= own.a > 1.5 ? 3.0 : 0.17;
float shine = 1.0;
if (madeOf >= ${FIRST}) { shine = own.a > 1.5 ? uBraking[madeOf - ${FIRST}] : uRolling[madeOf - ${FIRST}]; vColor.rgb *= shine; } // see core/lamp-jobs.js
if (madeOf == ${JOBS.LID}) { madeOf = ${PAINT}; vColor.rgb *= own.rgb; }
if (madeOf == ${JOBS.POD}) madeOf = 0;
vMade = vec4(madeOf == ${PAINT}, madeOf == ${GLASS}, madeOf == ${METAL}, madeOf > ${METAL} && madeOf < ${FIRST} ? 0 : madeOf);`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (shine < 0.01) transformed = vec3(0.0);');
    Object.assign(shader.uniforms, { ghostPaint: { value: GHOST }, ...lamps });
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMade; varying float vOpen;')
      // some triangles of the simplest shapes lie between two materials, and a number on its way from 1 to 4 would pass the lamps: so what often meets has a share of its own, and the triangle is half of each
      .replace('#include <map_fragment>', `int madeOf = vMade.x > 0.5 ? ${PAINT} : vMade.y > 0.5 ? ${GLASS} : vMade.z > 0.5 ? ${METAL} : max(vMade.x, max(vMade.y, vMade.z)) > 0.001 ? 0 : int(vMade.w + 0.5), made = madeOf; float soft = 0.65;`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (dot(normal, vViewPosition) < 0.0) normal = -normal;')
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = made == ${PAINT} ? 0.28 : made == ${GLASS} ? 0.05 : made == ${METAL} ? 0.32 : soft;`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = made == ${METAL} ? 0.5 : 0.0;`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nif (made == ${GLASS}) material.specularColorBlended = vec3(0.08);`) // both faces of a pane, as in materials.js
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nif (made == ${GLASS}) { radiance /= envMapIntensity; ${SPARKLE} }\n#endif`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float mirrors = smoothstep(0.25, 0.95, vOpen); reflectedLight.indirectSpecular *= mirrors; reflectedLight.directSpecular *= mirrors; }') // paint in a gap or a tunnel has no sky to mirror, as in materials.js: the Ford GT's tail shone white there
      .replace('#include <emissivemap_fragment>', `if (made == ${LIGHT} || made == ${TAIL} || made >= ${FIRST}) { totalEmissiveRadiance += diffuseColor.rgb; diffuseColor.rgb = vec3(0.0); }${skin ? ' totalEmissiveRadiance += diffuseColor.rgb * glows;' : ''}`);
    skin?.into(shader);
  };
  m.customProgramCacheKey = () => name;
  return m;
}

export function createOthers() {
  const lamps = { uRolling: { value: new Float32Array(COUNT) }, uBraking: { value: new Float32Array(COUNT) } };
  const group = new Group(), plain = wholeCar({}, 'other-cars', lamps), caster = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }), glassy = wholeCar({ transparent: true, opacity: 0.42 }, 'ghost', lamps);
  // One set of joints, put in place for one car after the other: car > tipped (rolled over) > body, and the wheels.
  const car = new Group(), tipped = new Group(), body = new Group(), inner = new Group(), hub = new Group(), tint = new Vector4(), paint = new Color(), turned = new Matrix4();
  car.rotation.order = 'YZX';
  body.rotation.order = 'XZY';
  car.add(tipped);
  tipped.add(body, hub);
  body.add(inner);
  inner.position.y = -ROLL_AT;
  tipped.matrixAutoUpdate = false;
  let lit; // power of the lamps
  const shine = () => { if (lit === undefined) return; lampLevels({ power: lit }, lamps.uRolling.value); lampLevels({ power: lit, braking: true, blink: blinking() }, lamps.uBraking.value); };
  let skinned, env = null, batch, shadows, shadowOf, shapes, wheelsOf, ghost, boxes, spots;

  function place(pose, cgHeight) {
    car.position.set(pose.x, pose.z + pose.rise, pose.y);
    car.rotation.set(pose.gr, -pose.a, pose.gp);
    tipped.matrix.identity();
    if (pose.rolling) tipped.matrix.makeRotationX(pose.phi).setPosition(0, pose.yc - cgHeight * Math.cos(pose.phi), -cgHeight * Math.sin(pose.phi));
    body.position.y = ROLL_AT + pose.heave;
    body.rotation.set(pose.roll, 0, pose.pitch);
    car.updateMatrixWorld(true);
  }
  function clear() {
    for (const b of [batch, shadows]) if (b) { group.remove(b); b.dispose(); }
    batch = shadows = undefined;
    group.userData.movers = [];
  }
  return {
    group,
    /** models: { [car id]: small copy }, count: the most cars at once. many: so many stand there that each gets a simpler shape for far away; or what makes that shape. */
    build(models, count, many) {
      clear();
      const ids = Object.keys(models);
      if (!ids.length || !count) return;
      const all = ids.map(id => { const g = smallGeometry(models[id]), few = g.tiny || farther(g.far, 1.2), cast = new BufferGeometry().setAttribute('position', few.getAttribute('position')).setIndex(few.getIndex()); if (many) g.tiny ||= (many === true ? farther : many)(g.far); return [id, g, cast]; }), list = all.flatMap(([, g]) => Object.values(g));
      const make = (size, geometries, look) => {
        const sum = f => geometries.reduce((n, g) => n + f(g), 0), b = new BatchedMesh(size, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), look);
        b.sortObjects = false;
        b.frustumCulled = false; // it checks car by car
        group.add(b);
        return b;
      };
      const skin = ids.map(id => models[id].skin).find(Boolean);
      if (skin && !skinned) Object.assign(skinned = wholeCar({}, 'other-cars-skin', lamps, skin), { envMap: env });
      if (skin) for (const g of list) if (!g.getAttribute('skin')) skin.none(g); // all in a batch have the same numbers
      batch = make(count * 5, list, skin ? skinned : plain);
      shadows = make(count, all.map(([,, cast]) => cast), caster); // the simplest shape casts the shadow, on the road and on the player's car: half the triangles of the far one, no point more than 6 cm off, for it is drawn twice more a picture
      shadows.castShadow = true;
      shadows.layers.enable(COVER);
      shadowOf = Object.fromEntries(all.map(([id, , cast]) => [id, shadows.addGeometry(cast)]));
      shapes = Object.fromEntries(all.map(([id, g]) => [id, Object.fromEntries(Object.entries(g).map(([name, geometry]) => [name, batch.addGeometry(geometry)]))]));
      boxes = Object.fromEntries(all.map(([id, g]) => { g.far.computeBoundingBox(); const { min, max } = g.far.boundingBox; return [id, { from: new Vector3(min.x - 1, 0.6, min.z - 1), to: max.clone().addScalar(1) }]; }));
      spots = Array.from({ length: count }, () => ({ matrix: new Matrix4() }));
      wheelsOf = Object.fromEntries(ids.map(id => [id, models[id].meta.wheels]));
      for (const g of list) g.dispose();
      for (let i = 0; i < count * 5; i++) { batch.addInstance(0); batch.setVisibleAt(i, false); batch.setColorAt(i, tint.set(1, 1, 1, 1)); }
      for (let i = 0; i < count; i++) shadows.addInstance(0);
    },
    /** list: [{ id, pose, colour: [r, g, b] as on screen, braking, cgHeight }]. at: the player's pose. lock: front wheel angle at full steering. most: how many cars may have detail, few: how many the next simpler shape at least, aside: how near all have that one. */
    update(list, at, lock, most, few = FEW, aside = ASIDE) {
      if (!batch) return;
      shine();
      const far = o => Math.hypot(o.pose.x - at.x, o.pose.y - at.y), near = list.map(o => [far(o), o]).sort((a, b) => a[0] - b[0]), simple = Math.min(TINY, Math.max(aside, near[few]?.[0] ?? TINY)), close = near.slice(0, most).filter(([d]) => d < DETAIL).map(([, o]) => o);
      group.userData.movers = []; // the cars that are seen, for render/rebuild.js
      for (let i = 0; i < batch.instanceCount / 5; i++) {
        const o = list[i], shape = o && shapes[o.id], n = i * 5, seen = !!shape && far(o) < SEEN, detail = seen && close.includes(o);
        batch.setVisibleAt(n, seen);
        shadows.setVisibleAt(i, seen && far(o) < SHADED);
        for (let k = 0; k < 4; k++) batch.setVisibleAt(n + 1 + k, detail && shape[`wheel${k}`] != null);
        if (!seen) continue;
        place(o.pose, o.cgHeight);
        batch.setGeometryIdAt(n, detail ? shape.body : far(o) > simple ? shape.tiny ?? shape.far : shape.far);
        batch.setMatrixAt(n, inner.matrixWorld);
        spots[i].matrix.copy(inner.matrixWorld);
        group.userData.movers.push(Object.assign(spots[i], boxes[o.id]));
        shadows.setGeometryIdAt(i, shadowOf[o.id]);
        shadows.setMatrixAt(i, inner.matrixWorld);
        paint.setRGB(...o.colour, SRGBColorSpace);
        batch.setColorAt(n, tint.set(paint.r, paint.g, paint.b, o.braking ? 2 : 1));
        if (!detail) continue;
        wheelsOf[o.id].slice(0, 4).forEach((w, k) => {
          if (shape[`wheel${k}`] == null) return;
          const { pose } = o, of = (w.front ? 0 : 2) + (w.z > 0 ? 0 : 1); // the wheel's number in the physics
          hub.position.set(w.x, w.y + (pose.own ? pose[`hub${of}`] : 0), w.z); // a truck's wheels go up and down by themselves (friends/rough.js)
          hub.rotation.y = w.front ? -pose.vsteer * lock : 0;
          hub.updateMatrixWorld(true);
          batch.setGeometryIdAt(n + 1 + k, shape[`wheel${k}`]);
          batch.setMatrixAt(n + 1 + k, turned.makeRotationZ(-pose.spin * WHEEL / w.r).premultiply(hub.matrixWorld));
        });
      }
    },
    /** model: small copy of the car the ghost drives, or undefined for none. */
    setGhost(model) {
      if (ghost) { group.remove(ghost); ghost.geometry.dispose(); ghost = undefined; }
      if (!model) return;
      ghost = new Mesh(mergedGeometry(model), glassy);
      ghost.visible = false;
      ghost.renderOrder = 1.6;
      ghost.rotation.order = 'YZX';
      group.add(ghost);
    },
    /** pose: { x, y, a, z, and gp, gr on a slope } or null. Hidden when it is right on top of the player. */
    showGhost(pose, at) {
      if (!ghost) return;
      ghost.visible = !!pose && Math.hypot(pose.x - at.x, pose.y - at.y) >= 30;
      if (!ghost.visible) return;
      ghost.position.set(pose.x, pose.z + DRAWN, pose.y);
      ghost.rotation.set(pose.gr || 0, -pose.a, pose.gp || 0);
    },
    setEnv(map) { env = plain.envMap = glassy.envMap = map; if (skinned) skinned.envMap = map; },
    /** power: as for the player's car, or nothing for cars that nobody sits in: all their lamps are off. */
    setLamps(power) { lit = power; shine(); },
  };
}
