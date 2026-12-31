// A full parking lot: some hundred cars that stand still, in two draws, one for all that is solid and one for the glass. Each car is in pieces from tools/parked/make.mjs (body, hood, panes, what one sees through them, wheels), each piece in five shapes. Which one is drawn depends on how large the car is in the picture.
// Beside others.js, which has cars that drive: here nothing moves, so there is time for real windows, wheels of other makers and lacquer.
import { BatchedMesh, DoubleSide, Euler, Matrix4, MeshBasicMaterial, MeshPhysicalMaterial, Quaternion, ShaderChunk, SRGBColorSpace, Color, Vector3, Vector4 } from 'three';
import { COUNT } from '../core/lamp-jobs.js';
import { throughCanopy } from '../world/canopy.js';
import { STILL, STILL_HEAD } from '../world/still-shade.js';
import { pieceGeometry } from './car-mesh.js';
import { COVER } from './cover.js';
import { LIGHT, METAL, PAINT, SPARKLE, TAIL } from './materials.js';
import { wholeCar } from './others.js';
import { EDGE, ROOM, TILES, tile } from './skin-tiles.js';

const REACH = [95, 240, 560, 1100], LEAST = [0.8, 0.6, 0.3, 0.3], SEEN = 7000; // game units from the camera, seen with an angle of 50 degrees: up to there a car has shape 0, 1, 2 and 3
const MOST = 170000, MOST_TANDEM = 75000, MOST_PHONE = 80000; // triangles for all of them that are in the picture; with more, the shapes change nearer by, but hardly the first one's
const SLOTS = ['body', 'hood', 'inside', 'wheel0', 'wheel1', 'wheel2', 'wheel3'], CAST = 3, HYST = 0.06, FORE = 0.04, CLOTH = 7; // CLOTH: covers, in the colour of the car
const IN_WORLD = '(cameraPosition + inverseTransformDirection(-normalize(vViewPosition), viewMatrix) * length(vViewPosition))';
const SUN = `(stillSun(${IN_WORLD}, inverseTransformDirection(normal, viewMatrix)))`;

/** Where the plates are in the views of a skin (skin-tiles.js), shares of the view: left, top, width, height. A plate of data/parked/plates.webp goes there, COLS beside and ROWS below each other. */
const plate = (x0, y0, x1, y1) => new Vector4((x0 - EDGE) / (TILES.front[2] - 2 * EDGE), (y0 - EDGE) / (TILES.front[3] - 2 * EDGE), (x1 - x0) / (TILES.front[2] - 2 * EDGE), (y1 - y0) / (TILES.front[3] - 2 * EDGE)), COLS = 5, ROWS = 6, LAYERS = 8;
const PLATES = { nissan_silvia_s13_1992: { front: plate(139.4, 183.8, 203, 219.4), rear: plate(139.2, 177.2, 202.6, 212.6) }, bmw_525i_e34_1990: { front: plate(142.2, 185.4, 199.6, 214.8), rear: plate(142.8, 129.2, 199.2, 158.2) }, toyota_ae86_trueno: { rear: plate(146, 126.8, 195.8, 156.2) }, toyota_ae86_trueno_coupe_beams: { rear: plate(141, 121.4, 201, 151.4) } };

/** What is solid: like the other cars in a race (others.js), with lacquer over the paint and the shadows of the scenery. */
function solidMaterial(skin, plates) {
  const lamps = { uRolling: { value: new Float32Array(COUNT) }, uBraking: { value: new Float32Array(COUNT) } }, m = wholeCar({ clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 0.6 }, 'lot', lamps, skin, MeshPhysicalMaterial), base = m.onBeforeCompile;
  m.onBeforeCompile = shader => {
    base(shader);
    shader.vertexShader = shader.vertexShader.replace('madeOf = int(kind + 0.5);', 'madeOf = int(kind + 0.5); vec3 cloth = own.rgb; vPlate = own.a - 2.0; own.a = 1.0;').replace('#include <begin_vertex>', `#include <begin_vertex>\nif (madeOf == ${CLOTH}) vColor.rgb *= cloth;`).replace('#include <project_vertex>', `#include <project_vertex>
float nearer = madeOf == ${PAINT} ? ${FORE} : 0.0; // trim just below a panel stays below it, though both have fewer triangles than the model
${skin ? `if (vPlate > -0.5 && vSkin < ${LAYERS} && abs(vSpot.x) > 0.8) { vec4 on = uPlates[vSkin * 2 + (vSpot.x > 0.0 ? 0 : 1)]; vec2 at = (vec2(0.5 - 0.5 * sign(vSpot.x) * vSpot.z / ${ROOM}, 1.0 - vSpot.y / ${ROOM}) - on.xy) / max(on.zw, vec2(0.0001)); if (min(at.x, at.y) > -0.05 && max(at.x, at.y) < 1.05 && madeOf != ${PAINT}) nearer = ${2.5 * FORE}; }` : ''}
if (nearer > 0.0) { vec4 fore = projectionMatrix * vec4(mvPosition.xyz * (1.0 - nearer / max(1.0, length(mvPosition.xyz))), 1.0); gl_Position.z = fore.z / fore.w * gl_Position.w; }`);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nflat varying float vPlate; uniform vec4 uPlates[${LAYERS * 2}];`);
    // paint seen at a slant has the picture of what lies above or behind it: only where a view meets it squarely are its gaps right
    shader.fragmentShader = shader.fragmentShader.replace('vec3 c = look.a > 0.004', `if (known && madeOf == ${PAINT} && max(abs(n.x), max(abs(n.y), abs(n.z))) < 0.8) { // the view from the next side has to agree
    bool ends = abs(n.x) > 0.36 && abs(n.x) > abs(n.z) * 1.1 && abs(n.x) > n.y * 0.42; float s = n.x > 0.0 ? -0.5 : 0.5; vec4 beside = ends ? ${tile('side')} : n.x > 0.0 ? ${tile('front')} : ${tile('rear')};
    vec2 spot = ends ? vec2(0.5 - 0.5 * vSpot.x / ${ROOM}, 1.0 - vSpot.y / ${ROOM}) : vec2(0.5 + s * vSpot.z / ${ROOM}, 1.0 - vSpot.y / ${ROOM});
    if (above || min(abs(n.x), abs(n.z)) < 0.15 || textureLod(skins, vec3(beside.xy + clamp(spot, 0.0, 1.0) * beside.zw, float(vSkin)), 1.0).a < 0.6) look = vec4(0.0);
  }
  if (vPlate > -0.5 && !wheel && !above && abs(n.x) > 0.5) {
    vec4 on = uPlates[vSkin * 2 + (n.x > 0.0 ? 0 : 1)]; vec2 spot = (at.xy - on.xy) / max(on.zw, vec2(0.0001)), grid = vec2(${COLS}.0, ${ROWS}.0); float number = floor(vPlate + 0.5);
    if (on.z > 0.0 && min(spot.x, spot.y) > 0.0 && max(spot.x, spot.y) < 1.0) look = textureGrad(skins, vec3((vec2(mod(number, grid.x), floor(number / grid.x)) + mix(vec2(0.03), vec2(0.97), spot)) / grid, uPlateLayer), step2[0] / on.zw / grid, step2[1] / on.zw / grid);
  }
  vec3 c = look.a > 0.004`).replace('#include <common>', `#include <common>\n${skin ? '' : 'const int vSkin = 255; float glows = 0.0;'} ${skin ? `flat varying float vPlate; uniform vec4 uPlates[${LAYERS * 2}]; uniform float uPlateLayer;` : ''} ${STILL_HEAD}`)
      .replace('float roughnessFactor', `if (made == ${PAINT} || made == ${CLOTH}) diffuseColor.rgb *= 0.88 - 0.24 * max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
bool lens = vSkin < 255 && (madeOf == ${LIGHT} || madeOf == ${TAIL}); float open = vSkin < 255 ? smoothstep(0.15, 0.9, vColor.r) : 1.0;
if (lens) { glows = 0.0; soft = 0.12; if (made == ${PAINT}) made = 0; }
if (made == ${CLOTH}) soft = 0.82;
float roughnessFactor`)
      .replace('if (dot(normal, vViewPosition) < 0.0) normal', `if (made != ${CLOTH} && dot(normal, vViewPosition) < 0.0) normal`)
      .replace('float metalnessFactor = ', `float metalnessFactor = made == ${METAL} ? 0.9 : `)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.clearcoat = made == ${PAINT} ? 1.0 : 0.0; if (made == ${PAINT}) material.specularColorBlended *= 0.3;`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nradiance *= open; clearcoatRadiance = min(clearcoatRadiance * (0.3 + 2.4 * clearcoatRadiance), 1.1) * open;\n#endif`);
    Object.assign(shader.uniforms, STILL, { uPlates: { value: plates.at }, uPlateLayer: { value: plates.layer } });
    throughCanopy(shader, ShaderChunk.lights_fragment_begin, SUN);
  };
  return m;
}
/** Clear panes, as those of the player's car (PANE and GLAZED in materials.js): what they mirror is added to what one sees through them. */
function glassMaterial() {
  const m = new MeshPhysicalMaterial({ color: new Color(0.004, 0.006, 0.01), roughness: 0.05, ior: 1.79, envMapIntensity: 1, side: DoubleSide, transparent: true, premultipliedAlpha: true, depthWrite: false, forceSinglePass: true });
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 onCar, facing;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonCar = position; facing = normal;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 onCar, facing; ${STILL_HEAD}`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (dot(normal, vViewPosition) < 0.0) { normal = -normal; nonPerturbedNormal = normal; }')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
vec3 outside = vec3((onCar.x + 1.8) * 0.3, onCar.y - 6.0, onCar.z);
float inFront = smoothstep(-0.15, 0.15, dot(normalize(vNormal), normalize(vViewPosition)) * sign(dot(facing, outside)));
${SPARKLE} radiance *= inFront;`)
      .replace('#include <premultiplied_alpha_fragment>', `{
  float through = mix(1.0, 0.42, inFront), bright = max(dot(gl_FragColor.rgb, vec3(0.3, 0.6, 0.1)), 0.001);
  gl_FragColor.a = 1.0 - clamp(pow(max(pow(max(bright, 0.0), 2.2) + through, 0.0), 1.0 / 2.2) - bright, 0.0, 1.0);
}`);
    Object.assign(shader.uniforms, STILL);
    throughCanopy(shader, ShaderChunk.lights_fragment_begin, SUN);
  };
  m.customProgramCacheKey = () => 'lot-glass';
  return m;
}

/** models: { [id]: from loadForLot() }. rims: the same for the wheels of other makers, or nothing. cars: [{ id, pose, colour, hood: colour, drop: how much lower the body is, rim: { name, colour }, camber }], colours as on screen. */
export function createLot(models, rims, cars, phone) {
  const skin = Object.values(models).find(m => m.skin)?.skin, pieces = Object.fromEntries(Object.entries(models).map(([id, m]) => [id, pieceGeometry({ ...m, skin: m.skin || skin })])), round = rims ? pieceGeometry({ ...rims, skin }) : {};
  const plates = { at: Array.from({ length: LAYERS * 2 }, () => new Vector4()), layer: skin?.plates ?? -1 };
  for (const [id, m] of Object.entries(models)) if (m.skin && PLATES[id]) for (const [k, side] of ['front', 'rear'].entries()) if (PLATES[id][side]) plates.at[m.skin.layer * 2 + k].copy(PLATES[id][side]);
  const batch = (n, geometries, look) => {
    const sum = f => geometries.reduce((t, g) => t + f(g), 0), b = new BatchedMesh(n, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), look);
    b.sortObjects = false; b.frustumCulled = false; // it checks piece by piece
    return b;
  };
  const all = [...Object.values(pieces).flatMap(p => Object.values(p)), ...Object.values(round)], isPane = name => name.startsWith('panes');
  const solids = batch(cars.length * SLOTS.length, Object.values(pieces).flatMap(p => Object.entries(p).filter(([n]) => !isPane(n)).map(([, g]) => g)).concat(Object.values(round)), solidMaterial(skin, plates));
  const panes = batch(cars.length, Object.values(pieces).flatMap(p => Object.entries(p).filter(([n]) => isPane(n)).map(([, g]) => g)), glassMaterial());
  const simple = Object.values(pieces).flatMap(p => [p[`body${CAST}`], p[`hood${CAST}`], p[`wheel${CAST}`]].filter(Boolean)), shadows = batch(cars.length * 6, simple, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }));
  shadows.castShadow = true; shadows.layers.enable(COVER);
  const cull = shadows.onBeforeRender; shadows.onBeforeRender = function (gl, scene, camera, ...more) { if (scene && camera.isPerspectiveCamera && camera.layers.isEnabled(0)) this._multiDrawCount = 0; else cull.call(this, gl, scene, camera, ...more); }; // it only throws shadows, so the picture itself leaves it out
  const ids = {}, casts = {}, size = {};
  for (const [id, p] of Object.entries(pieces)) for (const [name, g] of Object.entries(p)) { ids[`${id} ${name}`] = (isPane(name) ? panes : solids).addGeometry(g); size[`${id} ${name}`] = g.getIndex().count / 3; if (name.at(-1) === `${CAST}` && !isPane(name)) casts[`${id} ${name}`] = shadows.addGeometry(g); }
  for (const [name, g] of Object.entries(round)) { ids[name] = solids.addGeometry(g); size[name] = g.getIndex().count / 3; }
  for (const g of all) g.dispose();
  const tint = new Vector4(), paint = new Color(), body = new Matrix4(), one = new Matrix4(), at = new Vector3(), turn = new Quaternion(), angles = new Euler(0, 0, 0, 'YZX'), unit = new Vector3(1, 1, 1), large = new Vector3();
  const coloured = (slot, [r, g, b], number) => { paint.setRGB(r, g, b, SRGBColorSpace); solids.setColorAt(slot, tint.set(paint.r, paint.g, paint.b, 2 + number)); }; // its last number: which plate it has
  cars.forEach((car, n) => {
    for (const [k, slot] of SLOTS.entries()) { solids.addInstance(0); solids.setVisibleAt(n * SLOTS.length + k, false); coloured(n * SLOTS.length + k, slot === 'hood' ? car.hood || car.colour : slot.startsWith('wheel') ? car.rim?.colour || [0.6, 0.6, 0.6] : slot === 'inside' ? [0.05, 0.05, 0.05] : car.colour, plates.layer < 0 ? -1 : (n * 7) % (COLS * ROWS)); }
    panes.addInstance(0); panes.setVisibleAt(n, false);
    for (let k = 0; k < 6; k++) { const id = casts[`${car.id} ${k < 1 ? 'body' : k < 2 ? 'hood' : 'wheel'}${CAST}`]; shadows.addInstance(id ?? casts[`${car.id} body${CAST}`]); if (id === undefined) shadows.setVisibleAt(n * 6 + k, false); }
  });
  /** The piece that a car shows in a slot, or nothing. */
  const pieceOf = (car, slot, level) => {
    if (slot.startsWith('wheel') && level > 2 && models[car.id].meta.cloth) return undefined;
    const name = slot.startsWith('wheel') && ids[`${car.rim?.name}${level}`] !== undefined ? `${car.rim.name}${level}` : `${car.id} ${slot.startsWith('wheel') ? 'wheel' : slot}${level}`; // far away nobody sees whose rims they are
    return ids[name] === undefined ? undefined : name;
  };
  const cost = cars.map(car => [0, 1, 2, 3, 4].map(level => [...SLOTS, 'panes'].reduce((n, slot) => n + (size[pieceOf(car, slot, level)] || 0), 0)));
  const place = (car, n) => {
    const { pose, drop = 0, camber = 0 } = car, { wheels } = models[car.id].meta, base = n * SLOTS.length;
    body.compose(at.set(pose.x, pose.z + pose.rise, pose.y), turn.setFromEuler(angles.set(pose.gr, -pose.a, pose.gp)), unit);
    one.makeTranslation(0, -drop, 0).premultiply(body);
    for (const k of [0, 1, 2]) solids.setMatrixAt(base + k, one);
    panes.setMatrixAt(n, one); shadows.setMatrixAt(n * 6, one); shadows.setMatrixAt(n * 6 + 1, one);
    wheels.slice(0, 4).forEach((w, k) => {
      const side = w.z < 0 ? 1 : -1, r = car.rim && rims ? w.r / rims.meta.r : 1;
      one.compose(at.set(w.x, w.y, w.z), turn.setFromEuler(angles.set(camber * side, (w.front ? -pose.vsteer * 0.5 : 0) + (side < 0 ? Math.PI : 0), 0)), large.setScalar(r)).premultiply(body);
      solids.setMatrixAt(base + 3 + k, one); shadows.setMatrixAt(n * 6 + 2 + k, one);
    });
  };
  const levels = new Int8Array(cars.length).fill(-1), group = [solids, panes, shadows];
  const show = (car, n, level) => {
    if (levels[n] === level) return;
    levels[n] = level;
    SLOTS.forEach((slot, k) => { const name = level < 5 && pieceOf(car, slot, level), i = n * SLOTS.length + k; solids.setVisibleAt(i, !!name); if (name) solids.setGeometryIdAt(i, ids[name]); });
    const name = level < 5 && pieceOf(car, 'panes', level); panes.setVisibleAt(n, !!name); if (name) panes.setGeometryIdAt(n, ids[name]);
  };
  cars.forEach(place);
  let near = 1, moved = 0, drawn = 0;
  const want = new Int8Array(cars.length);
  return {
    meshes: group, cars, get moved() { return moved; }, /** Triangles of those that are in the picture. */ get drawn() { return drawn; },
    /** view: { eye, target, fov } of the camera. tandem: a second whole car drives along, so there is less left for these. */
    update({ eye, target, fov = 50 }, tandem) {
      const zoom = Math.tan(fov * Math.PI / 360) / Math.tan(25 * Math.PI / 180), way = target.map((v, k) => v - eye[k]), l = Math.hypot(...way) || 1, wide = Math.min(1.4, fov * Math.PI / 360 * 2.1);
      const most = phone ? MOST_PHONE : tandem ? MOST_TANDEM : MOST;
      for (let go = 0; go < 6; go++) { // again with simpler shapes if it is too much, so that a jump of the camera does not draw one heavy picture
        let sum = 0;
        cars.forEach(({ pose }, n) => {
          const d = [pose.x - eye[0], pose.z + 6 - eye[1], pose.y - eye[2]], far = Math.hypot(...d), ahead = far < 40 || (d[0] * way[0] + d[1] * way[1] + d[2] * way[2]) / l / far > Math.cos(Math.min(3, wide + 28 / far));
          let level = far > SEEN ? 5 : 4;
          for (let k = 3; k >= 0; k--) if (far * zoom / Math.max(LEAST[k], near) < REACH[k] * (levels[n] <= k ? 1 + HYST : 1)) level = k;
          want[n] = ahead ? level : Math.max(level, CAST);
          if (ahead) sum += cost[n][want[n]] || 0;
        });
        drawn = sum; const less = Math.sqrt(most / Math.max(1, sum));
        if (sum < most * 1.05 || near <= 0.3) { near = Math.max(0.3, Math.min(1, near * Math.min(1.04, less))); break; }
        near = Math.max(0.3, near * Math.max(0.7, less));
      }
      cars.forEach((car, n) => show(car, n, want[n]));
    },
    /** For tools/parked/look.mjs: all in one shape. */
    force(level) { cars.forEach((car, n) => show(car, n, level)); },
    /** One of them was shoved: number, new pose. */
    move(n, pose) { cars[n].pose = pose; place(cars[n], n); moved++; },
    setEnv(map) { solids.material.envMap = panes.material.envMap = map; },
    dispose() { for (const m of group) { m.dispose(); m.material.dispose(); } },
  };
}
