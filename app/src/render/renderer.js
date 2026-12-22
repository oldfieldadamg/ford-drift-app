// Sky, light, shadow and the final picture.
import { BackSide, Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';

// Late afternoon over the city: the live game's "city" theme.
const CITY = { top: [0.22, 0.36, 0.62], horizon: [0.86, 0.8, 0.72], fog: [0.8, 0.76, 0.72], density: 0.00015, sun: [0.55, 0.5, -0.45], sunColour: [1.5, 1.3, 1.05], skyLight: [0.48, 0.52, 0.6], groundLight: [0.3, 0.29, 0.27] };
const SHADOW = 90; // half the width of the square around the car that has shadows
const screen = c => new Color().setRGB(...c, SRGBColorSpace);

function skyDome(sky, sun) {
  return new Mesh(new SphereGeometry(9000, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: screen(sky.top) }, horizon: { value: screen(sky.horizon) }, haze: { value: screen(sky.fog) }, sun: { value: sun }, glow: { value: new Color(...sky.sunColour) } },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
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
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(60, 1, 8, 20000), toSun = new Vector3(...CITY.sun).normalize();
  scene.fog = new FogExp2(screen(CITY.fog), CITY.density);
  const dome = skyDome(CITY, toSun);
  dome.frustumCulled = false;
  dome.renderOrder = -1;

  // Reflections: a small copy of the sky with dark ground under it.
  const mirror = new Scene();
  const copy = skyDome({ ...CITY, fog: [0.42, 0.42, 0.42] }, toSun);
  copy.scale.setScalar(0.01);
  mirror.add(copy);
  const maker = new PMREMGenerator(gl), env = maker.fromScene(mirror, 0, 0.1, 200).texture;
  maker.dispose();

  const sun = new DirectionalLight(new Color(...CITY.sunColour), Math.PI * 0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -SHADOW, right: SHADOW, top: SHADOW, bottom: -SHADOW, near: 1, far: 600 });
  sun.shadow.normalBias = 0.6;
  sun.shadow.radius = 2;
  scene.add(dome, sun, sun.target, new HemisphereLight(new Color(...CITY.skyLight), new Color(...CITY.groundLight), Math.PI * 0.6));

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gl.setSize(w, h, false);
    camera.aspect = w / h;
  }
  window.addEventListener('resize', resize);
  resize();

  return {
    scene, env,
    /** view: from moveCamera(). focus: [x, height, z] of the car. */
    draw(view, focus) {
      camera.position.set(...view.eye);
      camera.lookAt(...view.target);
      camera.fov = view.fov;
      camera.updateProjectionMatrix();
      dome.position.copy(camera.position);
      const texel = SHADOW * 2 / 1024; // whole texels, so the shadow edge does not crawl
      sun.target.position.set(...focus.map(v => Math.round(v / texel) * texel));
      sun.position.copy(sun.target.position).addScaledVector(toSun, 300);
      gl.render(scene, camera);
    },
    get info() { return { draws: gl.info.render.calls, triangles: gl.info.render.triangles }; },
  };
}
