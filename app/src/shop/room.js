// The tuner shop behind GARAGE, SHOP and SETUP: one shape with its light worked out beforehand (tools/shop.py). Loaded when one of those pages is opened (src/shopping.js).
// The room stands around the car, which is at 0, 0 and looks along +X. Its floor mirrors the lamps, the walls and the car.
import { BufferAttribute, BufferGeometry, CubeCamera, DirectionalLight, FogExp2, HalfFloatType, HemisphereLight, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, Vector4, WebGLCubeRenderTarget, WebGLRenderTarget } from 'three';
import about from '../../data/shop.json';
import shapeFile from '../../data/shop.bin?url';
import lightFile from '../../data/shop-light.webp?url';
import signsFile from '../../data/shop-signs.webp?url';
import { createLift, LIFT } from './lift.js';

/** Units in a metre. */
export const METRE = 10.17;
/** What the car's own materials take for the light of the sky, see stage.js. */
const SKY = { sun: [0.12, 1, 0.2], sunCol: [0.68, 0.7, 0.75], ambSky: [0.66, 0.68, 0.73], ambGnd: [0.2, 0.2, 0.21] };
const EYE = 1.3; // metres above the floor, where the picture of the room for the reflections is taken
const TWIN = 640; // points of the car's picture in the floor, at most, along the longer side
const FLIP = new Matrix4().makeScale(1, -1, 1);

const VERTEX = `
attribute vec4 facing, paint, own; attribute vec2 lit, sign;
varying vec3 at, away, light; varying vec4 look; centroid varying vec2 onLit, onSign; varying float glow;
void main() {
  at = position; away = facing.xyz; glow = facing.w * 127.0 / 6.0; look = vec4(pow(paint.rgb, vec3(2.2)), paint.w * 255.0); onLit = lit; light = own.rgb; onSign = sign;
  gl_Position = projectionMatrix * viewMatrix * vec4(position * ${METRE.toFixed(2)}, 1.0);
}`;
// centroid: at the edge of a face a point can lie outside it, and there on the pictures lies another face.
const FRAGMENT = `
uniform sampler2D lights, signs, twin; uniform samplerCube around; uniform vec3 from, room; uniform vec4 car, feet[4]; uniform vec3 body; uniform vec2 screen; uniform float mirrors;
varying vec3 at, away, light; varying vec4 look; centroid varying vec2 onLit, onSign; varying float glow;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
// The picture of the room was taken in its middle: where the ray meets the walls is where to look in it.
vec3 seen(vec3 p, vec3 d, float blur) {
  if (mirrors < 0.5) return vec3(0.0);
  vec3 far = max((room - p) / d, (vec3(-room.x, 0.0, -room.z) - p) / d); float t = min(min(far.x, far.y), far.z);
  return textureLod(around, p + d * t - vec3(0.0, ${EYE.toFixed(1)}, 0.0), blur).rgb;
}
// body: how high its sills are, its roof, and its tyres above the floor.
// How much of the light from above still arrives beside something this high, by how far away it stands: half of the sky right at its foot.
float beside(float off, float high) { return 0.5 + 0.5 * off / sqrt(off * off + high * high); }
void main() {
  float kind = mod(look.w + 0.5, 8.0); vec3 n = normalize(away), v = normalize(at - from);
  if (dot(n, v) > 0.0) n = -n;
  vec3 colour = mod(look.w + 0.5, 16.0) >= 8.0 ? texture2D(signs, onSign).rgb : look.rgb, c;
  if (kind >= 3.0 && kind < 4.0) c = colour * glow;
  else {
    // a colour that fades to 0 across a face can end a hair below it at the edge, and its power is no number: one such point turned the paint of the whole car black on an iPhone
    vec3 l = pow(max(look.w > 15.5 ? light : texture2D(lights, onLit).rgb, 0.0), vec3(2.2)) * ${about.bright.toFixed(1)}, back = reflect(v, n);
    // on a narrow bend a lamp is thinner than a point of the screen and would sparkle
    float bend = log2(1.0 + 64.0 * length(fwidth(back))), face = 1.0 - max(dot(-v, n), 0.0), shine = face * face * face * face * face;
    if (kind >= 4.0) {
      vec2 hole = vec2(abs(at.x), abs(abs(at.z) - ${LIFT.pit[2].toFixed(3)})); // of the lift
      if (hole.x < ${LIFT.pit[0].toFixed(3)} && hole.y < ${LIFT.pit[1].toFixed(3)}) discard;
      // painted concrete: flakes, wear, joints, the car's shade, and what it mirrors
      float worn = noise(at.xz * 0.9) * 0.6 + noise(at.xz * 3.7) * 0.4, flake = hash(floor(at.xz * 160.0));
      colour *= 0.88 + 0.24 * worn + (flake > 0.93 ? 0.35 : flake < 0.05 ? -0.3 : 0.0) * smoothstep(9.0, 3.0, distance(at, from));
      vec2 joint = abs(fract(at.xz / 4.0) - 0.5) * 4.0; colour *= 1.0 - 0.55 * smoothstep(1.99, 1.996, max(joint.x, joint.y));
      vec2 q = abs(at.xz - car.xy) - car.zw + 0.35; float off = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.35, near = 9.0;
      float shade = (off > 0.0 ? beside(off, body.y) : 1.0 - beside(-off, body.x)) + 1.0 - beside(off + 2.0 * car.w, body.x); // outside the car stands in the way, under it light only comes in below its sills, from both sides
      for (int i = 0; i < 4; i++) { // and each tyre stands in the darkest place, or the car seems to float
        float foot = length(max(abs(at.xz - feet[i].xy) - vec2(feet[i].z * 0.3, feet[i].w), 0.0));
        shade *= min(1.0, beside(foot, feet[i].z + body.z) + 1.0 - beside(foot + 0.6, body.z)) * (1.0 - 0.85 * exp((-foot - body.z) * 14.0));
        near = min(near, foot + body.z);
      }
      l *= shade;
      vec3 m = seen(at, normalize(back + 0.01 * vec3(noise(at.xz * 9.0) - 0.5, 0.0, noise(at.zx * 9.0 + 7.0) - 0.5)), 2.0 + 1.6 * worn);
      if (mirrors > 1.5) { vec2 p = gl_FragCoord.xy / screen; float soft = smoothstep(0.0, 0.6, near); vec4 t = textureLod(twin, p, soft) * 0.6 + textureLod(twin, p, 2.4 * soft) * 0.4; m = m * (1.0 - clamp(t.a, 0.0, 1.0)) + t.rgb * 1.6; }
      c = colour * l + min(m, vec3(3.0)) * (0.04 + 0.6 * shine) * (0.75 + 0.5 * worn);
    } else if (kind >= 2.0) c = colour * (l * 0.55 + seen(at, back, 3.0 + bend) * 0.6);
    else if (kind >= 1.0) c = colour * l + seen(at, back, 2.5 + bend) * (0.03 + 0.4 * shine);
    else c = colour * l;
  }
  if (any(equal(floatBitsToUint(c) & 0x7f800000u, uvec3(0x7f800000u)))) c = vec3(0.0); // no number, or endless: asked by its bits, because graphics cards may take it for granted that this never happens
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

async function load() {
  const picture = async (url, colour) => { const t = await new TextureLoader().loadAsync(url); t.flipY = false; if (colour) { t.colorSpace = SRGBColorSpace; t.anisotropy = 4; } else { t.generateMipmaps = false; t.minFilter = LinearFilter; } return t; }; // smaller copies of the light would mix faces that only lie side by side on its picture
  const [buffer, light, signs] = await Promise.all([fetch(shapeFile).then(r => { if (!r.ok) throw new Error(`shop.bin: ${r.status}`); return r.arrayBuffer(); }), picture(lightFile), picture(signsFile, true)]);
  const shape = new BufferGeometry(), size = 24, n = about.corners, bytes = n * size, shorts = new Uint16Array(buffer, 0, bytes / 2), places = new InterleavedBuffer(shorts, size / 2), metres = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) metres[i * 3 + k] = (shorts[i * size / 2 + k] << 16 >> 16) / 1000;
  shape.setAttribute('position', new BufferAttribute(metres, 3));
  shape.setAttribute('facing', new InterleavedBufferAttribute(new InterleavedBuffer(new Int8Array(buffer, 0, bytes), size), 4, 8, true));
  shape.setAttribute('paint', new InterleavedBufferAttribute(new InterleavedBuffer(new Uint8Array(buffer, 0, bytes), size), 4, 12, true));
  shape.setAttribute('own', new InterleavedBufferAttribute(new InterleavedBuffer(new Uint8Array(buffer, 0, bytes), size), 4, 16, true));
  shape.setAttribute('lit', new InterleavedBufferAttribute(places, 2, 8, true));
  shape.setAttribute('sign', new InterleavedBufferAttribute(places, 2, 10, true));
  shape.setIndex(new BufferAttribute(about.wide ? new Uint32Array(buffer, bytes, about.index) : new Uint16Array(buffer, bytes, about.index), 1));
  return { shape, light, signs };
}

/** gl: the three.js renderer. Resolves to what stage.stand() takes: { scene, sky, env, glare: how bright the paint may mirror, prepare(camera, dims) }. */
export async function loadRoom(gl) {
  const { shape, light, signs } = await load(), soft = { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter };
  const twin = new WebGLRenderTarget(4, 4, soft), cube = new WebGLCubeRenderTarget(512, soft);
  const uniforms = { lights: { value: light }, signs: { value: signs }, twin: { value: twin.texture }, around: { value: null }, from: { value: new Vector3() }, room: { value: new Vector3(about.half[0], about.high, about.half[1]) }, car: { value: new Vector4(0, 0, -9, -9) }, body: { value: new Vector3(0.2, 1.4, 1) }, feet: { value: [0, 1, 2, 3].map(() => new Vector4()) }, screen: { value: new Vector2(1, 1) }, mirrors: { value: 0 } };
  const walls = new Mesh(shape, new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT })), scene = new Scene();
  walls.frustumCulled = false;
  scene.add(walls);

  // The room for reflections: sharp for the floor, and soft for the car, whose paint shows the lamps above it.
  const eye = new CubeCamera(1, 400, cube);
  eye.position.y = EYE * METRE;
  uniforms.from.value.set(0, EYE, 0);
  eye.update(gl, scene);
  const maker = new PMREMGenerator(gl), env = maker.fromScene(scene, 0, 1, 400, { size: 256, position: eye.position }).texture;
  maker.dispose();
  uniforms.around.value = cube.texture;
  uniforms.mirrors.value = 1;

  // The same kinds of light as outside, so that the car's shaders stay as they are.
  const lamp = new DirectionalLight(0xffffff, Math.PI * 0.8), around = new HemisphereLight(0xffffff, 0xffffff, Math.PI * 0.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  Object.assign(lamp.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 200 });
  lamp.shadow.normalBias = 0.6;
  lamp.shadow.radius = 4;
  lamp.position.set(...SKY.sun).multiplyScalar(100);
  lamp.color.setRGB(...SKY.sunCol);
  around.color.setRGB(...SKY.ambSky);
  around.groundColor.setRGB(...SKY.ambGnd);
  scene.fog = new FogExp2(0, 0);
  const lift = createLift(METRE, env);
  scene.add(lamp, lamp.target, around, lift.group);

  const below = new PerspectiveCamera(), size = new Vector2();
  below.matrixAutoUpdate = below.matrixWorldAutoUpdate = false;
  return {
    scene, env, lift, sky: SKY, glare: 14,
    /** Before each picture. dims: { len, wid, h } of the car, car: from render/car.js, as the lift holds it. Draws the car upside down under the floor, for the floor to mirror. */
    prepare(camera, dims, { feet, group: { position: { x: mid } } }) {
      const { high, off } = lift;
      uniforms.from.value.copy(camera.position).divideScalar(METRE);
      uniforms.car.value.set(mid / METRE, 0, dims.len / 2 / METRE, dims.wid / 2 / METRE);
      uniforms.body.value.set(feet[0].r * 0.55 + high, dims.h + high, off).divideScalar(METRE); // the gap under its sills, roughly
      uniforms.feet.value.forEach((v, i) => { const { x, z, r, wide } = feet[i % feet.length]; v.set(x + mid, z, r, wide / 2).divideScalar(METRE); });
      gl.getDrawingBufferSize(size);
      uniforms.screen.value.copy(size);
      const k = Math.min(1, TWIN / Math.max(size.x, size.y)), w = Math.max(4, Math.round(size.x * k)), h = Math.max(4, Math.round(size.y * k));
      if (twin.width !== w || twin.height !== h) twin.setSize(w, h);
      below.projectionMatrix.copy(camera.projectionMatrix);
      below.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      below.matrixWorld.multiplyMatrices(FLIP, camera.matrixWorld);
      below.matrixWorldInverse.copy(below.matrixWorld).invert();
      walls.visible = lift.pit.visible = false;
      gl.setRenderTarget(twin);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(scene, below);
      gl.setRenderTarget(null);
      walls.visible = lift.pit.visible = true;
      uniforms.mirrors.value = 2;
    },
  };
}
