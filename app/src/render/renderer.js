// Sky, light, shadow and the final picture.
import { BackSide, BufferGeometry, Color, CustomToneMapping, DirectionalLight, FogExp2, HemisphereLight, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderChunk, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from 'three';
import { grain } from '../world/grain.js';
import { AIR, SIDES_OF_SKY } from '../world/air.js';
import { nextPicture } from '../core/pieces.js';
import { FINER, LIVELY } from './finer.js';
import { createGlow } from './glow.js';
import { createHidden } from './hidden.js';
import { createProbe } from './probe.js';
import { createRush } from './rush.js';
import { WET } from '../world/wet.js';
import { exposureFor } from './grade.js';

const ROOM = 9.5; // the same for the driver's cabin
const SHADOW = 90; // half the width of the square around the car that has shadows
const screen = c => new Color().setRGB(...c, SRGBColorSpace);

const PLAIN = { uCloudsA: { value: null }, uCloudsB: { value: null }, uCloudMix: { value: 0 }, uMovedA: { value: new Vector2() }, uMovedB: { value: new Vector2() }, uClouds: { value: 0 } }; // until render/clouds.js is there

/** clouds: from createClouds(), or nothing. mirrored: for the reflections. Without stars, and with a dark, uneven line of trees and houses along the horizon, which gives the paint its shape. */
function skyDome(sky, sun, clouds, mirrored = false) {
  const { cover, night, city = 0 } = sky, light = new Color(...sky.sunCol).multiplyScalar(0.5).add(screen(sky.skyHor).multiplyScalar(0.45)), shade = screen(sky.skyHor).lerp(screen(sky.skyTop), 0.35).multiplyScalar(0.8);
  return new Mesh(new SphereGeometry(9000, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: screen(sky.skyTop) }, away: { value: screen(sky.sides?.sky[0] || sky.skyHor) }, toward: { value: screen(sky.sides?.sky[1] || sky.skyHor) }, uHazeAway: mirrored ? { value: screen(sky.fog) } : AIR.uHazeAway, uHazeToward: mirrored ? { value: screen(sky.fog) } : AIR.uHazeToward, uSunSide: AIR.uSunSide, horizon: { value: screen(sky.skyHor) }, plain: { value: screen(sky.fog) }, sun: { value: sun }, glow: { value: new Color(...sky.sunCol) },
      grain: { value: grain() }, cover: { value: cover }, light: { value: light }, shade: { value: shade }, night: { value: mirrored ? 0 : night }, city: { value: city }, skyline: { value: mirrored ? 1 : 0 }, ...(clouds ? clouds.look : PLAIN), uMist: mirrored ? { value: new Vector4() } : AIR.uMist, uMistSun: AIR.uMistSun },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }', // behind everything
    fragmentShader: `uniform vec3 top, horizon, plain, away, toward, uHazeAway, uHazeToward, uSunSide, sun, glow, light, shade; uniform float cover, night, city, skyline; uniform sampler2D grain; varying vec3 dir;
uniform sampler2D uCloudsA, uCloudsB; uniform vec2 uMovedA, uMovedB; uniform float uCloudMix, uClouds; uniform vec4 uMist; uniform vec3 uMistSun;
${SIDES_OF_SKY}
vec4 cloudsIn(sampler2D sky, vec3 d, vec2 moved) { // the same cloud, seen from where one was when its picture was made
 vec3 q = normalize(d + vec3(moved.x, 0.0, moved.y) * d.y); vec4 c = texture2D(sky, vec2(atan(q.z, q.x) * 0.15915494, pow(max(asin(clamp(q.y, 0.0, 1.0)) * 0.63661977, 0.0), 0.75)));
 return vec4(c.rgb * c.rgb * 2.0 * (1.0 - c.a), c.a);
}
void main() { vec3 d = normalize(dir); float s = max(dot(d, sun), 0.001);
vec3 haze = hazeAt(d, plain), c = d.y < 0.0 ? haze : mix(mix(horizon, mix(away, toward, sunSide(d)), uSunSide.z), top, pow(d.y, 0.45));
c = mix(haze, c, smoothstep(0.0, 0.06, d.y));
c += glow * (pow(s, 40.0) * 0.18 + pow(s, 6.0) * 0.05 + pow(s, 1200.0) * 3.0);
if (d.y > 0.0) {
 if (night > 0.0) { // stars, and the moon where the light comes from
  vec3 q = d * 130.0, cell = floor(q); float h = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  c += night * (1.0 - 0.72 * city) * smoothstep(0.02 + 0.2 * city, 0.2 + 0.6 * city, d.y) * smoothstep(0.972 + 0.019 * city, 1.0, h) * (1.0 - smoothstep(0.05, 0.42 - 0.2 * city, length(fract(q) - 0.5))) * vec3(0.75, 0.82, 1.0);
  c += night * smoothstep(0.99955, 0.99975, s) * vec3(0.85, 0.88, 0.95);
 }
 // clouds: soft patches on a flat ceiling, small ones on large ones, lit towards the sun
 if (uClouds < 1.0) {
 vec2 at = d.xz / (d.y + 0.16); float big = texture2D(grain, at * 0.085 + 0.31).r, small = texture2D(grain, at.yx * vec2(0.31, -0.27)).r, thick = big * 0.68 + small * 0.32;
 float cloud = smoothstep(1.0 - cover, 1.28 - cover * 0.9, thick) * smoothstep(0.015, 0.16, d.y);
 c = mix(c, mix(light, shade, smoothstep(0.35, 1.0, cloud) * 0.75) + glow * pow(s, 10.0) * 0.12, cloud * 0.88 * (1.0 - uClouds));
 }
 if (uClouds > 0.0) {
  vec4 body = cloudsIn(uCloudsA, d, uMovedA); if (uCloudMix > 0.0) body = mix(body, cloudsIn(uCloudsB, d, uMovedB), uCloudMix);
  c = mix(c, c * body.a + body.rgb, uClouds * smoothstep(0.0, 0.05, d.y));
 }
 if (uMist.x > 0.0) c = mix(haze + uMistSun * pow(s, 5.0), c, exp(-uMist.x * max(exp(-max(cameraPosition.y - uMist.z, 0.0) * uMist.y) / (uMist.y * max(d.y, 0.002)) - 500.0, 0.0)));
}
if (skyline > 0.0) c = mix(c, haze * 0.7, 1.0 - smoothstep(0.0, 0.05, d.y - 0.1 - 0.05 * sin(atan(d.z, d.x) * 5.0) - 0.03 * sin(atan(d.z, d.x) * 13.0)));
gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  }));
}

export function createRenderer(canvas) {
  let ratio = 1, most = 1, rebuild; // rebuild: from rebuild.js, once it is wanted
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = CustomToneMapping;
  gl.debug.checkShaderErrors = location.hash === '#test'; // asking for errors makes the page wait for every shader
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(60, 1, 12, 30000), toSun = new Vector3(0, 1, 0);
  scene.fog = new FogExp2(0, 0);
  const sun = new DirectionalLight(0xffffff, Math.PI * 0.8), around = new HemisphereLight(0xffffff, 0xffffff, Math.PI * 0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -SHADOW, right: SHADOW, top: SHADOW, bottom: -SHADOW, near: 1, far: 600 });
  sun.shadow.normalBias = 0.6;
  sun.shadow.radius = 2;
  scene.add(sun, sun.target, around);
  const maker = new PMREMGenerator(gl), probe = createProbe(gl, maker), between = new WebGLRenderTarget(1, 1), beside = gl.extensions.has('KHR_parallel_shader_compile'); // beside: the browser says when a shader is ready, without stopping for it
  let open, farthest = 30000, dome, mirrored, mirror, real, before = false, room, clouds, skyNow, low = null, sinceDrawn = 0; // clouds: from clouds.js, once they are wanted. room: a scene of its own in place of the track, see shop/room.js
  // The driver's cabin has a scene of its own, drawn over the first one with the same light.
  const cabin = new Scene(), cabinSun = new DirectionalLight(0xffffff, sun.intensity), cabinSky = new HemisphereLight(0xffffff, 0xffffff, around.intensity), behind = new PerspectiveCamera(20, 1, 5, 9000), count = { draws: 0, triangles: 0, shape: 0 }; // shape: triangles that only say what the cabin hides, without light or pictures
  cabin.add(cabinSun, cabinSun.target, cabinSky);
  cabinSun.shadow.mapSize.set(1024, 1024); // only used in a cabin that has something to throw shadows with (inside.shaded): 2 mm a point
  Object.assign(cabinSun.shadow.camera, { left: -ROOM, right: ROOM, top: ROOM, bottom: -ROOM, near: 1, far: 60 });
  Object.assign(cabinSun.shadow, { bias: -0.0006, normalBias: 0.035, radius: 1.5 });
  function render(what, from) {
    gl.render(what, from);
    count.draws += gl.info.render.calls;
    count.triangles += gl.info.render.triangles;
  }
  const hidden = createHidden(gl, (what, from) => { gl.render(what, from); count.shape = gl.info.render.triangles; }), rush = createRush(), glow = createGlow(gl, toSun, rush);
  scene.add(hidden.wall);
  // The part of the depth that a scene gets, from the front (0) to the back (1). Set by something that is drawn before everything else in it, so that shadows, which three.js makes before that, have all of it.
  const deep = [0, 1], first = [scene, cabin].map(s => { const m = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.name = 'first'; m.frustumCulled = m.visible = false; m.renderOrder = -2000; m.onBeforeRender = () => gl.getContext().depthRange(...deep); s.add(m); return m; });
  function within(from, to, draw) {
    deep[0] = from; deep[1] = to; first.forEach(m => { m.visible = true; });
    try { draw(); } finally { gl.getContext().depthRange(0, 1); first.forEach(m => { m.visible = false; }); }
  }
  /** Draws only what of the cabin nobody can see through, or only the rest. */
  function drawCabin(clear) {
    const off = new Set();
    cabin.traverseVisible(o => { for (const m of [o.material].flat()) if (m?.visible && m !== first[1].material && m.transparent !== clear) off.add(m); });
    for (const m of off) m.visible = false;
    render(cabin, camera);
    for (const m of off) m.visible = true;
  }
  /** The cabin's own sun and its shadow. shaded: the middle of the cabin in the world, if it has shadows. */
  function light(shaded) {
    cabinSun.castShadow = !!shaded;
    if (shaded) { cabinSun.target.position.set(...shaded); cabinSun.position.copy(cabinSun.target.position).addScaledVector(toSun, 30); } else { cabinSun.target.position.set(0, 0, 0); cabinSun.position.copy(toSun); }
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = !!shaded;
  }
  /** Cabin and landscape in one small picture, see rebuild.js. The cabin comes first, so that nothing behind it is worked out; its glass comes last. */
  function together(inside, share) {
    FINER.value = Math.log2(share) - 0.5; LIVELY.value = 1;
    lens(inside.far); rebuild.seat(camera, inside.at, inside.wheel); rebuild.nudge(camera);
    light(inside.shaded);
    within(0, FRONT, () => drawCabin(false));
    gl.autoClear = false; gl.shadowMap.autoUpdate = true;
    lens(farthest, 5); rebuild.nudge(camera);
    within(FRONT, 1, () => render(scene, camera));
    gl.shadowMap.autoUpdate = false;
    lens(inside.far); rebuild.nudge(camera);
    within(0, FRONT, () => drawCabin(true));
    FINER.value = LIVELY.value = 0;
    gl.autoClear = gl.shadowMap.autoUpdate = true;
    lens(farthest, 5);
  }
  /** What a mirror of the car shows, into its texture. The shadows are those of the picture before. */
  function reflect({ target, eye, look, up, fov }, thin) {
    thin(true);
    behind.position.set(...eye);
    behind.up.set(...up);
    behind.lookAt(...look);
    behind.fov = fov;
    behind.aspect = target.width / target.height;
    behind.updateProjectionMatrix();
    dome.position.copy(behind.position);
    gl.shadowMap.autoUpdate = false;
    gl.setRenderTarget(target);
    render(scene, behind);
    gl.setRenderTarget(null);
    gl.shadowMap.autoUpdate = true;
    thin(false);
  }

  /** How much of grade.js, and how different the two sides of an evening sky are. The tuner shop keeps the plain colours of its paints. */
  function film() {
    gl.toneMappingExposure = exposureFor(skyNow?.tod, room ? 0 : picture.film);
    AIR.uSunSide.value.z = low ? low.much * picture.film : 0;
    if (low) { AIR.uHazeAway.value.setFromColor(low.away).multiplyScalar(daylight); AIR.uHazeToward.value.setFromColor(low.toward).multiplyScalar(daylight); }
  }

  /** sky: a theme from world/themes.js, after skyFor(). Returns the reflection texture for the car. */
  function setSky(sky) {
    toSun.set(...sky.sun).normalize();
    scene.fog.color.copy(screen(sky.fog));
    skyNow = sky;
    low = sky.sides ? { away: screen(sky.sides.fog[0]), toward: screen(sky.sides.fog[1]), much: sky.sides.much } : null;
    AIR.uSunSide.value.set(toSun.x, toSun.z, 0); film();
    scene.fog.density = sky.fogDen; farthest = sky.far || 30000;
    glow.sky(sky);
    sun.color.setRGB(...sky.sunCol);
    around.color.setRGB(...sky.ambSky);
    around.groundColor.setRGB(...sky.ambGnd);
    open = { fog: scene.fog.color.clone(), around: around.color.clone(), ground: around.groundColor.clone() };
    cabinSun.position.copy(toSun);
    cabinSun.color.copy(sun.color);
    cabinSky.color.copy(around.color);
    cabinSky.groundColor.copy(around.groundColor);
    clouds?.sky(sky, toSun, [camera.position.x, camera.position.z]);
    const old = [dome, mirrored].filter(Boolean); // thrown away at the end: three.js would throw their shaders away with them and make them again
    if (dome) scene.remove(dome);
    dome = skyDome(sky, toSun, clouds);
    dome.frustumCulled = false;
    dome.renderOrder = 3; // after the scenery, so that only the sky that is seen is worked out
    scene.add(dome);
    // Reflections: a small copy of the sky with dark ground under it.
    const small = new Scene(), copy = skyDome({ ...sky, fog: sky.fog.map((v, i) => v * 0.2 + sky.ambGnd[i] * 0.6) }, toSun, clouds, true);
    copy.scale.setScalar(0.01);
    small.add(copy);
    mirror?.dispose();
    real?.dispose();
    real = undefined;
    mirror = maker.fromScene(small, 0, 0.1, 200);
    mirrored = copy;
    for (const o of old) { o.geometry.dispose(); o.material.dispose(); }
    return mirror.texture;
  }

  /** The same from the real surroundings of a place, for when the first picture of a track has been drawn: see probe.js. Nothing if that is not possible. */
  function lookAround(at, without) {
    const wet = WET.uMirror.value;
    WET.uMirror.value = 0;
    const made = probe.look(scene, at, without, place => dome.position.copy(place));
    WET.uMirror.value = wet;
    if (made) { real?.dispose(); real = made; }
    return made?.texture;
  }

  /** Makes the picture the size and shape of its place on the page. Phones report a turn before the page has its new shape, so every picture checks. */
  let fitted = '', last, contrast = 0, daylight = 1; // contrast: 0 to 1, more sun and less light from the sky, so that shadows are dark
  function balance() { sun.intensity = cabinSun.intensity = Math.PI * 0.8 * daylight * (1 + 0.32 * contrast); around.intensity = cabinSky.intensity = Math.PI * 0.6 * (1 - 0.34 * contrast); }
  /** In a cave. dark: 0 to 1, how little of the light outside gets there. tint: [r, g, b], light of crystals and lamps there. */
  function dim(dark, tint) {
    const day = daylight = 1 - dark; balance();
    scene.fog.color.copy(open.fog).multiplyScalar(day);
    for (const [own, other, more] of [[around.color, open.around, 1], [around.groundColor, open.ground, 0.6]]) { own.copy(other).multiplyScalar(day); const [r, g, b] = tint.map(v => dark * more * (0.085 + 0.5 * v)); own.r += r; own.g += g; own.b += b; }
    cabinSky.color.copy(around.color); cabinSky.groundColor.copy(around.groundColor);
  }
  function fit() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, sharp = rebuild && picture.rebuild ? most : ratio, now = `${w} ${h} ${sharp}`;
    if (now === fitted) return false;
    fitted = now;
    gl.setPixelRatio(sharp);
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    return true;
  }
  new ResizeObserver(() => { if (fit() && last) picture.draw(...last); }).observe(canvas); // also while the game is paused and draws nothing by itself

  /** What the camera can see, from near to far: as for the cabin, unless said otherwise. */
  function lens(far, near = 0.3) { camera.near = near; camera.far = far; camera.updateProjectionMatrix(); }
  /** Makes the shaders of everything in a group, for the screen or for pictures in between, and rests after every few milliseconds of it: so a loading bar moves and a run goes on. An iPhone stops for each shader where it is first asked about, so that is done here too, one by one. told(share): how far it is. light: the scene whose lights fall on it. */
  async function make(group, target = null, told = () => {}, light = room ? room.scene : scene) {
    const all = [], waiting = new Set();
    group.traverse(o => { if (o.material) all.push(o); });
    let from = performance.now();
    const rest = async () => { if (performance.now() - from > 8) { await nextPicture(); from = performance.now(); } };
    for (const [i, o] of all.entries()) {
      told(i / all.length);
      const one = { traverse: f => f(o), traverseVisible() {} }, was = gl.getRenderTarget();
      gl.setRenderTarget(target); gl.compile(one, camera, light); gl.setRenderTarget(was);
      for (const m of [o.material].flat()) for (const p of gl.properties.get(m).programs?.values() || []) if (!made.has(p)) { made.add(p); waiting.add(p); if (!beside) use(p); }
      await rest();
    }
    for (const p of waiting) {
      for (let k = 0; beside && k < 300 && gl.info.programs.includes(p) && !p.isReady(); k++) { await nextPicture(); from = performance.now(); }
      if (gl.info.programs.includes(p)) use(p);
      await rest();
    }
    // The next track or car mostly wants the same ones: three.js would throw away each that nothing uses for a moment.
    for (const p of gl.info.programs) if (!kept.has(p) && gl.info.programs.length < 250) { kept.add(p); p.usedTimes++; }
  }
  const kept = new WeakSet(), made = new WeakSet(), use = p => { p.getUniforms(); gl.state.useProgram(p.program); gl.getContext().getError(); }; // the shaders that have been waited for; some graphics cards finish one only when it is first used

  let asked = false, SHARE, LEAST, FRONT;
  function load() {
    if (asked) return;
    asked = true;
    import('./rebuild.js').then(m => { ({ SHARE, LEAST, FRONT } = m); rebuild = m.createRebuild(gl, hidden.uniform); }).catch(e => console.info('Every pixel is drawn', e));
  }
  /** Clouds with a body: they are made after the first picture and then take the place of the flat ones. */
  let wanted = false;
  function gather() {
    wanted = true;
    import('./clouds.js').then(async m => {
      const made = m.createClouds(gl);
      await made.prepare();
      clouds = made; clouds.sky(skyNow, toSun, [camera.position.x, camera.position.z]);
      Object.assign(dome.material.uniforms, clouds.look);
      canvas.addEventListener('webglcontextrestored', () => made.prepare().then(() => made.sky(skyNow, toSun, [camera.position.x, camera.position.z])).catch(e => console.info(e))); // what was worked out is gone then
    }).catch(e => console.info('Flat clouds', e));
  }
  const picture = {
    volume: false, // clouds with a body and their shade
    /** Seconds that have gone by, for the wind. */
    pass(dt) { sinceDrawn += dt; },
    get clouds() { return clouds; },
    glow: true, // light around bright places and rays of the sun
    mirror: false, // wet roads reflect
    ride: null, // how the camera travels, for the streaks of speed: see aim() in rush.js
    film: 1, // 0 to 1: the colours of grade.js, and evening skies that are bright on one side only
    behind: false, // draw also what the driver's cabin hides, and the cabin with every pixel, for the checks
    get hidden() { return hidden.share; }, // the share of the last picture that it hides
    rebuild: false, // draw fewer pixels and gather a sharp picture from the last ones
    early: null, // (gl, camera, width, height of the picture): called before each picture, for what makes pictures of its own
    gl, maker, scene, cabin, setSky, lookAround, dim, set contrast(v) { if (v !== contrast) { contrast = v; balance(); } },
    /** next: a room that everything is drawn in from now on, with its own light, or nothing for the track. */
    enter(next) { room = next; },
    get aspect() { return camera.aspect; },
    /** Pixels drawn per screen pixel, and the most this screen gets. */
    setRatio(v, all = v) { ratio = v; most = all; }, // from the next picture on
    /** view: from moveCamera(), or viewAt() of a replay, which has a near of its own. aside: [x, y], pixels to move the picture by. focus: [x, height, z] of the car. inside: the driver's cabin, { far, mirror, at, wheel, shaded, thin(on) }: from cockpit/cockpit.js, and thin leaves out what a mirror need not show. */
    draw(view, focus, inside) {
      last = [view, focus, inside];
      if (picture.rebuild) load(); else if (rebuild) rebuild.dispose();
      fit();
      count.draws = count.triangles = count.shape = 0;
      camera.position.set(...view.eye);
      camera.up.set(...(view.up || [0, 1, 0]));
      camera.lookAt(...view.target);
      if (view.roll) camera.rotateZ(-view.roll); // tilt steering: the horizon stays level
      camera.fov = view.fov;
      const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
      if (view.aside) camera.setViewOffset(w, h, -view.aside[0], -view.aside[1], w, h); else camera.clearViewOffset(); // the menu covers part of the picture
      camera.near = inside ? 5 : view.near || 12;
      camera.far = farthest;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      film();
      if (room) { room.prepare(camera); render(room.scene, camera); return; }
      if (picture.volume && !wanted) gather();
      if (clouds) { if (picture.volume) clouds.update(sinceDrawn, camera.position); else clouds.off(); sinceDrawn = 0; }
      const small = rebuild && picture.rebuild && Math.max(LEAST, SHARE * ratio / most), size = small || 1;
      picture.early?.(gl, camera, Math.round(gl.domElement.width * size), Math.round(gl.domElement.height * size));
      if (inside?.mirror && before) reflect(inside.mirror, inside.thin);
      before = true;
      dome.position.copy(camera.position);
      const texel = SHADOW * 2 / 1024; // whole texels, so the shadow edge does not crawl
      sun.target.position.set(...focus.map(v => Math.round(v / texel) * texel));
      sun.position.copy(sun.target.position).addScaledVector(toSun, 300);
      const dry = inside && !picture.mirror && !picture.behind, both = dry && small, hides = dry && !both; // wet roads mirror what is behind the roof as well
      LIVELY.on = !!both;
      if (hides) {
        lens(inside.far);
        hidden.find(cabin, camera);
        lens(farthest, 5);
      } else hidden.none();
      if (small) rebuild.begin(camera, small);
      hidden.wall.visible = !!hides;
      for (const o of scene.children) if (o.userData.airy) o.material.blendDstAlpha = small ? OneMinusSrcAlphaFactor : OneFactor; // only the small picture says in its alpha where smoke is
      if (both) together(inside, small); else render(scene, camera);
      hidden.wall.visible = false;
      const movers = small || picture.ride ? scene.children.flatMap(o => (o.visible && o.userData.movers) || []) : [];
      const gathered = small ? rebuild.finish(camera, movers) : undefined, show = gathered && rebuild.show;
      const fast = rush.aim(camera, picture.ride, movers);
      rush.cover(both ? gathered : hidden.uniform.value, both);
      if (picture.mirror) glow.keep(camera, gathered); else WET.uMirror.value = 0;
      if (!inside || both) {
        if (picture.glow) { glow.draw(camera, picture.mirror, gathered, show); return; }
        show?.();
        if (fast) glow.streak(picture.mirror, gathered);
        return;
      }
      show?.();
      if (fast) glow.streak(picture.mirror, gathered); // before the cabin, which stays sharp
      rush.uniforms.rushing.value = 0;
      lens(inside.far);
      light(inside.shaded);
      gl.autoClear = false;
      gl.clearDepth();
      render(cabin, camera);
      gl.autoClear = gl.shadowMap.autoUpdate = true;
      if (picture.glow) glow.draw(camera);
    },
    /** Where the middle of the last picture's focus (the car) is on the screen, and how many pixels a unit is there: { x, y, unit, top }, top: where its roof is, tall units above. Null from the driver's seat. */
    spot(tall = 14) {
      if (!last || last[2]) return null;
      const [w, h] = [canvas.clientWidth, canvas.clientHeight], at = new Vector3(...last[1]), far = at.distanceTo(camera.position), roof = new Vector3(at.x, at.y + tall, at.z).project(camera), { x, y, z } = at.project(camera);
      return z > 1 ? null : { x: (x + 1) * w / 2, y: (1 - y) * h / 2, unit: h / 2 / far / Math.tan(camera.fov * Math.PI / 360), top: (1 - roof.y) * h / 2 };
    },
    /** Where a place of the scene is on the screen in the last picture: { x, y }, or nothing behind the camera. */
    place(x, y, z) { const p = new Vector3(x, y, z).project(camera); return p.z > 1 ? undefined : { x: (p.x + 1) * canvas.clientWidth / 2, y: (1 - p.y) * canvas.clientHeight / 2 }; },
    /** One picture into a stack of them, at place k; after the last one the smaller copies are made. from: a Texture, into: a DataArrayTexture. */
    put(from, into, k, last) { gl.initTexture(into); into.generateMipmaps = last; gl.copyTextureToTexture(from, into, null, new Vector3(0, 0, k)); into.generateMipmaps = true; },
    /** Small pictures of something beside each other, for what is far away. count: how many, across: in a row, wide and high: of one in pixels. each(k) gets the next one ready. Returns what they were drawn into. */
    async sheet(mesh, camera, { count: all, across, wide, high }, each) {
      const target = new WebGLRenderTarget(across * wide, Math.ceil(all / across) * high, { minFilter: LinearMipmapLinearFilter, generateMipmaps: false }), alone = new Scene().add(mesh), before = gl.getClearColor(new Color()), alpha = gl.getClearAlpha();
      await make(alone, target, undefined, alone);
      for (let k = 0; k < all;) {
        const from = performance.now();
        gl.setRenderTarget(target);
        if (!k) { gl.setClearColor(0x000000, 0); gl.clear(); gl.setClearColor(before, alpha); }
        gl.autoClear = gl.shadowMap.autoUpdate = false;
        for (const end = Math.min(all, k + across); k < end && performance.now() - from < 6; k++) {
          each(k);
          target.viewport.set(k % across * wide, Math.floor(k / across) * high, wide, high); target.scissor.copy(target.viewport); target.scissorTest = true;
          target.texture.generateMipmaps = k === all - 1;
          gl.setRenderTarget(target); gl.render(alone, camera);
        }
        gl.autoClear = gl.shadowMap.autoUpdate = true; gl.setRenderTarget(null);
        await nextPicture(); // the game goes on meanwhile
      }
      alone.remove(mesh);
      return target;
    },
    /** Prepares the shaders of everything in the scene, also of what is hidden (a ghost), so that its first appearance does not hold up a run. */
    warm: told => make(scene, null, told),
    /** The same for the driver's cabin, or for a part that is not in it yet. */
    seat: (group = cabin, told) => make(group, null, told, cabin),
    /** The same for something that will be seen soon, while the pictures go on. In the shop also for the picture that its floor mirrors. */
    async prepare(group) { await make(group); if (room) await make(group, between); },
    /** Before enter(): what a room and the car in it need, on the screen and in the picture that its floor mirrors. */
    async furnish(next, group) { await make(next, null, undefined, next); await make(group, null, undefined, next); await make(group, between, undefined, next); },
    get info() { return { ...count, share: rebuild && picture.rebuild && Math.max(LEAST, SHARE * ratio / most) ** 2, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }; },
  };
  fit();
  return picture;
}
