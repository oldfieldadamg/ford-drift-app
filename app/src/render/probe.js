// What the car's paint and windows mirror: the real surroundings, looked at once from where the car stands, in six directions.
// The six small pictures are drawn on the canvas itself, just before the picture that the player sees, because then every material can be drawn as it is: into a texture they would all need shaders of their own, and a phone would stop for a moment.
// The finished picture has run out softly in bright places (see CustomToneMapping in renderer.js), so the light is worked out backwards.
// The canvas holds no invalid numbers, so none can get into the reflections, where the blur would spread one over the whole car (seen on an iPhone with the shop's reflections, which are drawn into a texture).
import { BackSide, BoxGeometry, FramebufferTexture, LinearFilter, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3 } from 'three';

const SIDES = [256, 128], ACROSS = 3, EYE = 9; // pixels of one picture, the most that the canvas has room for: windows mirror sharply. How many stand beside each other, height of the eye above the ground
const WAYS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]].map(v => new Vector3(...v)), UPS = WAYS.map(v => (v.y ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0)));

const LOOK = `uniform sampler2D seen; uniform float side; uniform vec3 ways[6], ups[6]; varying vec3 dir;
void main() {
 vec3 d = normalize(dir); int k = 0; float most = -1.0;
 for (int i = 0; i < 6; i++) { float v = dot(d, ways[i]); if (v > most) { most = v; k = i; } }
 vec2 at = vec2(dot(d, cross(ways[k], ups[k])), dot(d, ups[k])) / most * 0.5 + 0.5;
 at = (clamp(at, 0.75 / side, 1.0 - 0.75 / side) + vec2(k % ${ACROSS}, k / ${ACROSS})) / vec2(${ACROSS}.0, 2.0);
 vec3 c = max(texture2D(seen, at).rgb, 0.0005);
 c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
 c = mix(c, 0.6 - 0.4 * log(max(1.0 - (c - 0.6) / 0.4, 0.06)), step(0.6, c));
 gl_FragColor = vec4(c, 1.0);
}`;

/** gl: the WebGLRenderer. maker: its PMREMGenerator, one for the page: each new one would make its shaders again. */
export function createProbe(gl, maker) {
  const camera = new PerspectiveCamera(90, 1, 4, 30000), room = new Scene(), size = new Vector2();
  const box = new Mesh(new BoxGeometry(10, 10, 10), new ShaderMaterial({
    side: BackSide, depthWrite: false, toneMapped: false, uniforms: { seen: { value: null }, side: { value: 1 }, ways: { value: WAYS }, ups: { value: UPS } },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: LOOK,
  }));
  room.add(box);
  return {
    /** at: [x, height, z] of the ground under the car. without: what is not to be seen, such as the car itself. moved(place): called before each picture, for what goes with the camera. Returns a texture for envMap with dispose(), or nothing on a canvas that is too small. */
    look(scene, at, without, moved) {
      gl.getDrawingBufferSize(size);
      const SIDE = SIDES.find(n => size.x >= n * ACROSS && size.y >= n * 2);
      if (!SIDE) return undefined;
      const seen = new FramebufferTexture(SIDE * ACROSS, SIDE * 2);
      seen.minFilter = seen.magFilter = LinearFilter;
      box.material.uniforms.seen.value = seen; box.material.uniforms.side.value = SIDE;
      const ratio = gl.getPixelRatio(), shown = without.filter(o => o.visible), shadows = gl.shadowMap.autoUpdate, clear = gl.autoClear;
      for (const o of shown) o.visible = false;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(null);
      gl.clear();
      camera.position.set(at[0], at[1] + EYE, at[2]);
      moved(camera.position);
      WAYS.forEach((way, k) => {
        camera.up.copy(UPS[k]);
        camera.lookAt(way.clone().add(camera.position));
        gl.setViewport((k % ACROSS) * SIDE / ratio, Math.floor(k / ACROSS) * SIDE / ratio, SIDE / ratio, SIDE / ratio);
        gl.render(scene, camera);
      });
      gl.copyFramebufferToTexture(seen);
      gl.setViewport(0, 0, size.x / ratio, size.y / ratio);
      for (const o of shown) o.visible = true;
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
      const made = maker.fromScene(room, 0, 0.1, 100);
      seen.dispose();
      return made;
    },
  };
}
