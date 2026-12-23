// Sky, light, shadow and the final picture.
import { BackSide, Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';

const SHADOW = 90; // half the width of the square around the car that has shadows
const screen = c => new Color().setRGB(...c, SRGBColorSpace);

function skyDome(sky, sun) {
  return new Mesh(new SphereGeometry(9000, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: screen(sky.skyTop) }, horizon: { value: screen(sky.skyHor) }, haze: { value: screen(sky.fog) }, sun: { value: sun }, glow: { value: new Color(...sky.sunCol) } },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }', // behind everything
    fragmentShader: `uniform vec3 top, horizon, haze, sun, glow; varying vec3 dir;
void main() { vec3 d = normalize(dir); float s = max(dot(d, sun), 0.0);
vec3 c = d.y < 0.0 ? haze : mix(horizon, top, pow(d.y, 0.55));
c = mix(haze, c, smoothstep(0.0, 0.06, d.y));
c += glow * (pow(s, 40.0) * 0.18 + pow(s, 6.0) * 0.05 + pow(s, 1200.0) * 3.0);
gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
  }));
}

export function createRenderer(canvas) {
  let ratio = 1;
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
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
  let dome, mirror, before = false;
  // The driver's cabin has a scene of its own, drawn over the first one with the same light.
  const cabin = new Scene(), cabinSun = new DirectionalLight(0xffffff, sun.intensity), cabinSky = new HemisphereLight(0xffffff, 0xffffff, around.intensity), behind = new PerspectiveCamera(20, 1, 5, 9000), count = { draws: 0, triangles: 0 };
  cabin.add(cabinSun, cabinSky);
  function render(what, from) {
    gl.render(what, from);
    count.draws += gl.info.render.calls;
    count.triangles += gl.info.render.triangles;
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

  /** sky: a theme from world/themes.js, after skyFor(). Returns the reflection texture for the car. */
  function setSky(sky) {
    toSun.set(...sky.sun).normalize();
    scene.fog.color.copy(screen(sky.fog));
    scene.fog.density = sky.fogDen;
    sun.color.setRGB(...sky.sunCol);
    around.color.setRGB(...sky.ambSky);
    around.groundColor.setRGB(...sky.ambGnd);
    cabinSun.position.copy(toSun);
    cabinSun.color.copy(sun.color);
    cabinSky.color.copy(around.color);
    cabinSky.groundColor.copy(around.groundColor);
    if (dome) { scene.remove(dome); dome.geometry.dispose(); dome.material.dispose(); }
    dome = skyDome(sky, toSun);
    dome.frustumCulled = false;
    dome.renderOrder = 3; // after the scenery, so that only the sky that is seen is worked out
    scene.add(dome);
    // Reflections: a small copy of the sky with dark ground under it.
    const small = new Scene(), copy = skyDome({ ...sky, fog: sky.fog.map(v => v * 0.55) }, toSun), maker = new PMREMGenerator(gl);
    copy.scale.setScalar(0.01);
    small.add(copy);
    mirror?.dispose();
    mirror = maker.fromScene(small, 0, 0.1, 200);
    maker.dispose();
    copy.geometry.dispose();
    copy.material.dispose();
    return mirror.texture;
  }

  /** Makes the picture the size and shape of its place on the page. Phones report a turn before the page has its new shape, so every picture checks. */
  let fitted = '', last;
  function fit() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, now = `${w} ${h} ${ratio}`;
    if (now === fitted) return false;
    fitted = now;
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    return true;
  }
  fit();
  new ResizeObserver(() => { if (fit() && last) picture.draw(...last); }).observe(canvas); // also while the game is paused and draws nothing by itself

  const picture = {
    scene, cabin, setSky,
    get aspect() { return camera.aspect; },
    /** Pixels drawn per screen pixel. */
    setRatio(v) { ratio = v; }, // from the next picture on
    /** view: from moveCamera(), or viewAt() of a replay, which has a near of its own. aside: [x, y], pixels to move the picture by. focus: [x, height, z] of the car. inside: the driver's cabin, { far, mirror, thin(on) }: from cockpit/cockpit.js, and thin leaves out what a mirror need not show. */
    draw(view, focus, inside) {
      last = [view, focus, inside];
      fit();
      count.draws = count.triangles = 0;
      if (inside?.mirror && before) reflect(inside.mirror, inside.thin);
      before = true;
      camera.position.set(...view.eye);
      camera.up.set(...(view.up || [0, 1, 0]));
      camera.lookAt(...view.target);
      if (view.roll) camera.rotateZ(-view.roll); // tilt steering: the horizon stays level
      camera.fov = view.fov;
      const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
      if (view.aside) camera.setViewOffset(w, h, -view.aside[0], -view.aside[1], w, h); else camera.clearViewOffset(); // the menu covers part of the picture
      camera.near = inside ? 5 : view.near || 12;
      camera.far = 30000;
      camera.updateProjectionMatrix();
      dome.position.copy(camera.position);
      const texel = SHADOW * 2 / 1024; // whole texels, so the shadow edge does not crawl
      sun.target.position.set(...focus.map(v => Math.round(v / texel) * texel));
      sun.position.copy(sun.target.position).addScaledVector(toSun, 300);
      render(scene, camera);
      if (!inside) return;
      camera.near = 0.3;
      camera.far = inside.far;
      camera.updateProjectionMatrix();
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      gl.clearDepth();
      render(cabin, camera);
      gl.autoClear = gl.shadowMap.autoUpdate = true;
    },
    /** Prepares the shaders of everything in the scene, also of what is hidden (a ghost, flames), so that its first appearance does not hold up a run. */
    warm() { gl.compile(scene, camera); },
    get info() { return { ...count, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }; },
  };
  return picture;
}
