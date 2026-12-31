// The last touch on the finished picture: bright places glow a little, the sun throws rays between the trees, and the corners get slightly darker.
// It works on a copy of the picture at a quarter of its size and lays the result over the picture in one draw. So the picture itself, with its smooth edges, stays as it is, and without this nothing is missing.
import { AddEquation, BufferAttribute, BufferGeometry, Color, CustomBlending, FramebufferTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, OneFactor, OrthographicCamera, Scene, ShaderMaterial, SrcAlphaFactor, Vector2, Vector3, Vector4, WebGLRenderTarget, ZeroFactor } from 'three';
import { WET } from '../world/wet.js';
import { RUSH, RUSH_VERTEX } from './rush.js';

const VERTEX = 'varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** Bright parts, by colour; how much sky there is around the sun, in alpha. */
const BRIGHT = `uniform sampler2D from; uniform vec2 step1; uniform vec4 sun; uniform float over; varying vec2 at;
void main() {
 vec3 c = (texture2D(from, at + step1).rgb + texture2D(from, at - step1).rgb + texture2D(from, at + step1 * vec2(1.0, -1.0)).rgb + texture2D(from, at + step1 * vec2(-1.0, 1.0)).rgb) * 0.25;
 float light = max(c.r, max(c.g, c.b)); vec2 to = (at - sun.xy) * vec2(sun.w, 1.0);
 gl_FragColor = vec4(c * smoothstep(over, 1.05, light), smoothstep(0.45, 0.85, light) * exp(-dot(to, to) * 3.5) * sun.z);
}`;
/** Nine looks in a row, with the weights of a bell curve. */
const BLUR = `uniform sampler2D from; uniform vec2 step1; varying vec2 at;
void main() { gl_FragColor = texture2D(from, at) * 0.227 + (texture2D(from, at + step1 * 1.385) + texture2D(from, at - step1 * 1.385)) * 0.316 + (texture2D(from, at + step1 * 3.231) + texture2D(from, at - step1 * 3.231)) * 0.0703; }`;
/** From each point towards the sun: how much open sky lies on the way. */
const RAYS = `uniform sampler2D from; uniform vec4 sun; varying vec2 at;
void main() {
 vec2 way = (sun.xy - at) / 20.0, p = at + way * fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5); float sum = 0.0, k = 1.0;
 for (int i = 0; i < 20; i++) { sum += texture2D(from, p).a * k; p += way; k *= 0.955; }
 gl_FragColor = vec4(sum / 13.4);
}`;
const SMALL = `uniform sampler2D from; uniform vec2 step1; varying vec2 at;
void main() { gl_FragColor = vec4((texture2D(from, at + step1).rgb + texture2D(from, at - step1).rgb + texture2D(from, at + step1 * vec2(1.0, -1.0)).rgb + texture2D(from, at + step1 * vec2(-1.0, 1.0)).rgb) * 0.25, 1.0); }`;
const LAY = `uniform sampler2D near, far, rays; uniform vec3 tint; uniform float glow, shafts; varying vec2 at;
${RUSH}
void main() {
 vec2 off = at - 0.5; float ray = texture2D(rays, at).r;
 vec3 add = (texture2D(near, at).rgb * 0.45 + texture2D(far, at).rgb * 0.55) * glow + tint * ray * shafts;
 vec4 past = rush(); float keep = 1.0 - 0.2 * dot(off, off) - 0.35 * min(ray * shafts, 1.0);
 gl_FragColor = vec4(add + past.rgb * keep, past.a * keep); // alpha: what stays of the picture below
}`;
/** Only the streaks. */
const PAST = `varying vec2 at;
${RUSH}
void main() { gl_FragColor = rush(); }`;

/** gl: the WebGLRenderer. toSun: its direction. rush: from createRush(). */
export function createGlow(gl, toSun, rush) {
  let soft; // the picture at a quarter of its size and smaller, for wet roads
  const small = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: SMALL, uniforms: { from: { value: null }, step1: { value: new Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending });
  const scene = new Scene(), camera = new OrthographicCamera(), corner = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), quad = new Mesh(corner);
  quad.frustumCulled = false; scene.add(quad);
  const sun = new Vector4(), step1 = () => ({ value: new Vector2() }), from = () => ({ value: null });
  const pass = (fragmentShader, uniforms, more) => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending, ...more });
  const bright = pass(BRIGHT, { from: from(), step1: step1(), sun: { value: sun }, over: { value: 0.72 } }), blur = pass(BLUR, { from: from(), step1: step1() }), rays = pass(RAYS, { from: from(), sun: { value: sun } });
  const over = { vertexShader: RUSH_VERTEX, transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }, past = pass(PAST, { ...rush.uniforms }, over);
  const lay = pass(LAY, { near: from(), far: from(), rays: from(), tint: { value: new Color() }, glow: { value: 0.5 }, shafts: { value: 0 }, ...rush.uniforms }, over);
  const size = new Vector2(), place = new Vector3(), ahead = new Vector3();
  let copy, targets, wide = 0, high = 0, strength = 0;
  /** The picture that has just been drawn, to look things up in: the gathered one of rebuild.js, or a copy of the canvas. kept: keep() has already copied it. */
  function taken(gathered, kept) {
    if (gathered) return gathered;
    if (!copy) { copy = new FramebufferTexture(wide, high); copy.minFilter = copy.magFilter = LinearFilter; copy.generateMipmaps = false; }
    if (!kept) gl.copyFramebufferToTexture(copy);
    return copy;
  }
  function fit() {
    gl.getDrawingBufferSize(size);
    if (size.x === wide && size.y === high) return;
    wide = size.x; high = size.y;
    copy?.dispose(); copy = undefined; targets?.forEach(t => t.dispose());
    targets = [4, 8, 8, 16, 16, 8].map(k => new WebGLRenderTarget(Math.max(2, Math.round(wide / k)), Math.max(2, Math.round(high / k)), { type: HalfFloatType, depthBuffer: false }));
  }
  function run(material, into, source, x, y) {
    if (source) material.uniforms.from.value = source;
    if (x !== undefined) material.uniforms.step1.value.set(x, y);
    quad.material = material;
    gl.setRenderTarget(into);
    gl.render(scene, camera);
  }
  return {
    /** sky: from skyFor(). */
    sky({ sunCol, night = 0, cover }) {
      const most = Math.max(...sunCol);
      lay.uniforms.tint.value.setRGB(...sunCol.map(v => v / most));
      strength = Math.min(1, most / 1.5) * (cover > 0.6 ? 0.35 : 1) * (1 - night);
      lay.uniforms.glow.value = 0.42 + 0.3 * night;
      bright.uniforms.over.value = night > 0.5 ? 0.6 : 0.78;
    },
    /** Keeps the picture that has just been drawn, for the reflections of the next one: world/wet.js. gathered: that picture if it is a texture already, here and below. */
    keep(view, gathered) {
      fit();
      soft ||= new WebGLRenderTarget(1, 1, { depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
      soft.setSize(targets[0].width, targets[0].height);
      const now = taken(gathered), clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      run(small, soft, now, 1 / wide, 1 / high);
      gl.setRenderTarget(null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
      WET.uSeen.value = now; WET.uSeenSoft.value = soft.texture; WET.uMirror.value = 1;
      WET.uSeenBy.value.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
    },
    /** Only the streaks of speed. kept: keep() has just been called for this picture. */
    streak(kept, gathered) {
      fit();
      rush.uniforms.sharp.value = taken(gathered, kept);
      const clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      run(past, null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
    },
    /** view: the camera of the picture that has just been drawn. kept: keep() has just been called for it. The streaks of speed are laid on with it, if there are any. gathered and show(): from rebuild.js; the canvas then gets the picture and what lies over it at once, which saves a phone fetching it back in between. */
    draw(view, kept, gathered, show) {
      fit();
      place.copy(toSun).multiplyScalar(5000).add(view.position).project(view);
      const facing = view.getWorldDirection(ahead).dot(toSun), seen = Math.max(0, Math.min(1, (facing - 0.15) / 0.45)) * strength;
      sun.set(place.x * 0.5 + 0.5, place.y * 0.5 + 0.5, seen, view.aspect);
      lay.uniforms.shafts.value = 0.5 * seen;
      const now = taken(gathered, kept), clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate, [a, b, c, d, e, f] = targets;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      run(bright, a, now, 1 / wide, 1 / high);
      run(blur, b, a.texture, 1 / b.width, 0); run(blur, c, b.texture, 0, 1 / c.height);
      run(blur, d, c.texture, 1.5 / d.width, 0); run(blur, e, d.texture, 0, 1.5 / e.height);
      if (seen > 0.01) run(rays, f, a.texture); // otherwise its strength is 0
      Object.entries({ near: c, far: e, rays: f }).forEach(([k, t]) => { lay.uniforms[k].value = t.texture; });
      rush.uniforms.sharp.value = now;
      show?.();
      run(lay, null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
    },
  };
}
