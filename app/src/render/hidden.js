// From the driver's seat the car itself covers most of the picture: on a phone held upright, roof, doors and dash take two thirds of it. What lies behind them need not be worked out.
// So the cabin is drawn twice. First as a plain white shape into a small picture of its own, which says where nothing can be seen through; there the landscape gets a wall right in front of the camera, and the
// graphics card leaves out everything behind it. Later comes the cabin itself, over the top. The shape is made a little smaller than the cabin, so that no edge can show. Numbers: docs/rebuilt-picture.md.
import { BackSide, BufferAttribute, BufferGeometry, Color, DoubleSide, FrontSide, LinearFilter, Mesh, MeshBasicMaterial, NoBlending, OrthographicCamera, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';

const SHARE = 0.5; // points of the shape for each point of the screen, across
const flat = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const NOTHING = new MeshBasicMaterial({ visible: false });
const SHAPES = new Map([FrontSide, BackSide, DoubleSide].map(side => [side, new MeshBasicMaterial({ color: 0xffffff, side, fog: false, toneMapped: false, depthTest: false, depthWrite: false })]));
/** What stands for a material in the shape: white if nothing can be seen through it, or else nothing. */
export const shapeOf = m => (m.visible && m.colorWrite && m.depthWrite && !m.transparent && !m.alphaTest && !m.alphaHash && !m.clippingPlanes?.length ? SHAPES.get(m.side) : NOTHING);
/** Dresses all that can be seen of a scene in white, calls draw() and puts everything back. */
export function asShape(scene, draw) {
  const was = [];
  scene.traverseVisible(o => { if (o.material) { was.push(o, o.material); o.material = Array.isArray(o.material) ? o.material.map(shapeOf) : shapeOf(o.material); } });
  try { draw(); } finally { for (let i = 0; i < was.length; i += 2) was[i].material = was[i + 1]; }
}

/** Nine looks, each between four points: everything up to two points around must be covered. */
const SHRINK = `uniform sampler2D from; uniform vec2 step1; varying vec2 at;
void main() { float all = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) all = min(all, texture2D(from, at + vec2(x, y) * step1).r); gl_FragColor = vec4(step(0.999, all)); }`;
/** The wall: nothing is nearer to the camera than it. */
const WALL = 'uniform sampler2D hidden; varying vec2 at; void main() { if (texture2D(hidden, at).r < 0.999) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }';

/** gl: the WebGLRenderer. render(scene, camera): draws the shape and counts it. */
export function createHidden(gl, render) {
  const vertex = z => `varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, ${z}, 1.0); }`;
  const shrink = new ShaderMaterial({ vertexShader: vertex('0.0'), fragmentShader: SHRINK, uniforms: { from: { value: null }, step1: { value: new Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending });
  const uniform = { value: null }, wall = new Mesh(flat, new ShaderMaterial({ vertexShader: vertex('-1.0'), fragmentShader: WALL, uniforms: { hidden: uniform }, toneMapped: false, blending: NoBlending }));
  const alone = new Scene(), front = new OrthographicCamera(), quad = new Mesh(flat, shrink), clear = new Color();
  quad.frustumCulled = wall.frustumCulled = false; alone.add(quad);
  wall.renderOrder = -1000; wall.visible = false; // before everything else
  let shape, small;
  return {
    wall, // stands in the scene of the landscape; to be seen only while that is drawn from the driver's seat
    uniform, // for shaders: 1 where nothing of the landscape is drawn, 0 where it can be seen
    /** Before the landscape is drawn. camera: as for the cabin. */
    find(cabin, camera) {
      const { width, height } = gl.domElement, w = Math.max(2, Math.round(width * SHARE)), h = Math.max(2, Math.round(height * SHARE));
      if (!shape) [shape, small] = [0, 1].map(() => new WebGLRenderTarget(w, h, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }));
      shape.setSize(w, h); small.setSize(w, h);
      const shadows = gl.shadowMap.autoUpdate, alpha = gl.getClearAlpha();
      gl.getClearColor(clear); gl.setClearColor(0x000000, 0); gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(shape);
      asShape(cabin, () => render(cabin, camera));
      shrink.uniforms.from.value = shape.texture; shrink.uniforms.step1.value.set(1.5 / w, 1.5 / h);
      gl.setRenderTarget(small);
      gl.render(alone, front);
      gl.setRenderTarget(null);
      gl.setClearColor(clear, alpha); gl.shadowMap.autoUpdate = shadows;
      uniform.value = small.texture;
    },
    /** Everything is drawn again. */
    none() { uniform.value = null; },
    /** For the checks: the share of the picture that is left out, 0 to 1. */
    get share() { if (!uniform.value) return 0; const { width, height } = small, all = new Uint8Array(width * height * 4); gl.readRenderTargetPixels(small, 0, 0, width, height, all); let n = 0; for (let i = 0; i < all.length; i += 4) n += all[i] > 254; return n / width / height; },
  };
}
