// Sky, light, shadow and the final picture.
import { BackSide, Color, DirectionalLight, FogExp2, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';

const SHADOW = 90; // half the width of the square around the car that has shadows
const screen = c => new Color().setRGB(...c, SRGBColorSpace);

function skyDome(sky, sun) {
  return new Mesh(new SphereGeometry(9000, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: screen(sky.skyTop) }, horizon: { value: screen(sky.skyHor) }, haze: { value: screen(sky.fog) }, sun: { value: sun }, glow: { value: new Color(...sky.sunCol) } },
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
  let ratio = 1;
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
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
  let dome, mirror;

  /** sky: a theme from world/themes.js, after skyFor(). Returns the reflection texture for the car. */
  function setSky(sky) {
    toSun.set(...sky.sun).normalize();
    scene.fog.color.copy(screen(sky.fog));
    scene.fog.density = sky.fogDen;
    sun.color.setRGB(...sky.sunCol);
    around.color.setRGB(...sky.ambSky);
    around.groundColor.setRGB(...sky.ambGnd);
    if (dome) { scene.remove(dome); dome.geometry.dispose(); dome.material.dispose(); }
    dome = skyDome(sky, toSun);
    dome.frustumCulled = false;
    dome.renderOrder = -1;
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

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    camera.aspect = w / h;
  }
  window.addEventListener('resize', resize);
  resize();

  return {
    scene, setSky,
    /** Pixels drawn per screen pixel. */
    setRatio(v) { if (v !== ratio) { ratio = v; resize(); } },
    /** view: from moveCamera(). aside: [x, y], pixels to move the picture by. focus: [x, height, z] of the car. */
    draw(view, focus) {
      camera.position.set(...view.eye);
      camera.up.set(...(view.up || [0, 1, 0]));
      camera.lookAt(...view.target);
      if (view.roll) camera.rotateZ(-view.roll); // tilt steering: the horizon stays level
      camera.fov = view.fov;
      const [w, h] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
      if (view.aside) camera.setViewOffset(w, h, -view.aside[0], -view.aside[1], w, h); else camera.clearViewOffset(); // the menu covers part of the picture
      camera.updateProjectionMatrix();
      dome.position.copy(camera.position);
      const texel = SHADOW * 2 / 1024; // whole texels, so the shadow edge does not crawl
      sun.target.position.set(...focus.map(v => Math.round(v / texel) * texel));
      sun.position.copy(sun.target.position).addScaledVector(toSun, 300);
      gl.render(scene, camera);
    },
    get info() { return { draws: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }; },
  };
}
