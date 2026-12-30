// A sharp picture from fewer pixels, the idea behind DLSS without its trained network: the scene is drawn small, each time moved by a part of a pixel, and one full-size picture gathers what the last ones have shown.
// Two things keep old pictures from leaving trails: every pixel is first looked up where its place in the world, or on its car, was before; and what does not fit the colours around it now is pulled back to them.
// Loaded when the setting is turned on. How it works, sources and costs: docs/rebuilt-picture.md.
import { BufferAttribute, BufferGeometry, DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, Scene, ShaderMaterial, SRGBColorSpace, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget } from 'three';

export const SHARE = 0.6, LEAST = 0.4; // of the points across: 0.6 is 36% of the pixels. LEAST: when the phone is slow all the same
export const MOVERS = 6; // cars whose own movement is followed, nearest first
const STEPS = 16, CUT = 200; // places inside a pixel, one after the other; units that the camera only jumps in a cut

/** Places inside a pixel that fill it evenly, -0.5 to 0.5: Halton's sequence. */
export function placeInPixel(i) {
  const part = (n, base) => { let f = 1, sum = 0; for (; n > 0; n = Math.floor(n / base)) { f /= base; sum += f * (n % base); } return sum - 0.5; };
  return [part(i % STEPS + 1, 2), part(i % STEPS + 1, 3)];
}
/** Moves what a camera draws by [x, y] points of a picture of w by h. */
export function nudge(projection, [x, y], w, h) {
  projection.elements[8] -= 2 * x / w;
  projection.elements[9] -= 2 * y / h;
  return projection;
}

const VERTEX = 'varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** now, deep: the small picture and how far away things are; in the alpha of now, what smoke and the like leave of what is behind them. then: the full-size picture before, alpha: here was a car. */
const GATHER = `
uniform sampler2D now, then; uniform highp sampler2D deep; uniform vec2 low, high, moved; uniform float fresh, going; uniform mat4 flow, toCar[${MOVERS}], carWas[${MOVERS}]; uniform vec3 from[${MOVERS}], upTo[${MOVERS}]; uniform int movers;
varying vec2 at;
vec3 split(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 join(vec3 c) { return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
/** Five looks that keep edges sharp when the picture has moved by a part of a point (Catmull-Rom without its corners). */
vec4 before(vec2 uv) {
 vec2 p = uv * high, c = floor(p - 0.5) + 0.5, f = p - c, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2;
 vec2 a = (c - 1.0) / high, b = (c + w2 / w12) / high, d = (c + 2.0) / high; vec4 mid = textureLod(then, b, 0.0);
 float up = w12.x * w0.y, left = w0.x * w12.y, in1 = w12.x * w12.y, right = w3.x * w12.y, down = w12.x * w3.y;
 vec3 sum = textureLod(then, vec2(b.x, a.y), 0.0).rgb * up + textureLod(then, vec2(a.x, b.y), 0.0).rgb * left + mid.rgb * in1 + textureLod(then, vec2(d.x, b.y), 0.0).rgb * right + textureLod(then, vec2(b.x, d.y), 0.0).rgb * down;
 return vec4(max(sum / (up + left + in1 + right + down), 0.0), mid.a);
}
void main() {
 vec2 p = at * low + moved; ivec2 mid = ivec2(floor(p)), last = ivec2(low) - 1, near = mid;
 vec3 sum = vec3(0.0), sharp = vec3(0.0), mean = vec3(0.0), square = vec3(0.0); float all1 = 0.0, all2 = 0.0, z = 2.0, airy = 0.0;
 for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
  ivec2 q = clamp(mid + ivec2(x, y), ivec2(0), last); vec4 t = texelFetch(now, q, 0); vec3 c = split(t.rgb); vec2 off = p - vec2(mid + ivec2(x, y)) - 0.5; float w = exp(-2.3 * dot(off, off)), d = texelFetch(deep, q, 0).r;
  sum += c * w; all1 += w; w *= w; sharp += c * w; all2 += w; mean += c; square += c * c;
  if (d < z) { z = d; near = q; }
  airy = max(airy, 1.0 - t.a);
 }
 mean /= 9.0; vec3 wide = sqrt(max(square / 9.0 - mean * mean, 0.0));
 // where the nearest thing around this point was in the picture before
 vec2 place = (vec2(near) + 0.5 - moved) / low; vec4 clip = vec4(place * 2.0 - 1.0, z * 2.0 - 1.0, 1.0), was = flow * clip; float car = 0.0;
 for (int i = 0; i < ${MOVERS}; i++) {
  if (i >= movers) break;
  vec4 c = toCar[i] * clip; c.xyz /= c.w;
  if (all(greaterThan(c.xyz, from[i])) && all(lessThan(c.xyz, upTo[i]))) { was = carWas[i] * vec4(c.xyz, 1.0); car = 1.0; break; }
 }
 vec2 old = at + was.xy / was.w * 0.5 + 0.5 - place, edge = min(old, 1.0 - old); float speed = length((old - at) * high);
 vec4 kept = before(old); float trust = (1.0 - fresh) * step(0.0, min(edge.x, edge.y)) * step(0.0, was.w) * (1.0 - going * smoothstep(0.25, 0.75, abs(kept.a - car))); // where a car was or has just come, nothing fits
 vec3 reach = wide * mix(1.9, 1.15, smoothstep(0.2, 6.0, speed)) + 0.004, off = split(kept.rgb) - mean, over = abs(off) / reach; float most = max(over.x, max(over.y, over.z));
 vec3 fits = mean + off / max(most, 1.0);
 float share = mix(clamp(all2 * mix(0.1, 0.16, smoothstep(2.0, 30.0, speed)), 0.015, 1.0), 0.5, smoothstep(0.02, 0.35, airy)); // smoke has a way of its own, which nobody knows here: it is soft, so it may be drawn mostly from the picture of now
 gl_FragColor = vec4(max(join(mix(mix(sum / all1, sharp / all2, trust), fits, trust * (1.0 - share))), 0.0), car);
}`;
const SHUT_IN = `uniform highp sampler2D deep; uniform mat4 back; uniform vec3 eye; uniform vec2 low; uniform float reach; varying vec2 at;
vec3 spot(vec2 uv) { vec4 p = back * vec4(uv * 2.0 - 1.0, textureLod(deep, uv, 0.0).r * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main() {
 float z = textureLod(deep, at, 0.0).r; if (z >= 0.99999) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
 vec3 p = spot(at); vec2 t = 1.0 / low; vec3 r = spot(at + vec2(t.x, 0.0)) - p, l = p - spot(at - vec2(t.x, 0.0)), u = spot(at + vec2(0.0, t.y)) - p, d = p - spot(at - vec2(0.0, t.y));
 vec3 n = normalize(cross(dot(r, r) < dot(l, l) ? r : l, dot(u, u) < dot(d, d) ? u : d)); float far = length(p - eye); if (dot(n, eye - p) < 0.0) n = -n;
 float wide = min(reach / far, 0.16), turn = 6.283 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0;
 for (int i = 0; i < 10; i++) { float k = (float(i) + 0.5) / 10.0, a = turn + float(i) * 2.39996; vec2 q = at + vec2(cos(a) * low.y / low.x, sin(a)) * wide * sqrt(k); vec3 v = spot(q) - p; float vv = dot(v, v), f = max(1.0 - vv / 1100.0, 0.0); sum += f * max(dot(v, n) - 0.35 - far * 0.0016, 0.0) / (sqrt(vv) + 0.6); }
 gl_FragColor = vec4(mix(clamp(1.0 - sum * 0.2, 0.0, 1.0), 1.0, smoothstep(700.0, 1800.0, far)), min(far / 3000.0, 1.0), 0.0, 1.0);
}`;
const SOFTEN = `uniform sampler2D now; uniform vec2 step1; varying vec2 at;
void main() { vec4 c = texture2D(now, at); float sum = 0.0, all1 = 0.0; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec4 s = texture2D(now, at + (vec2(x, y) + 0.5) * step1); float w = exp(-abs(s.g - c.g) * 3000.0 * 0.12) + 1e-3; sum += s.r * w; all1 += w; } gl_FragColor = vec4(sum / all1, c.g, 0.0, 1.0); }`;
/** On to the screen, a little sharpened: never brighter or darker than what lies around. */
const SHOW = `uniform sampler2D now, shut; uniform float shutOn; varying vec2 at;
void main() {
 ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(now, 0) - 1;
 vec3 c = texelFetch(now, p, 0).rgb, n = texelFetch(now, min(p + ivec2(0, 1), last), 0).rgb, s = texelFetch(now, max(p - ivec2(0, 1), ivec2(0)), 0).rgb, e = texelFetch(now, min(p + ivec2(1, 0), last), 0).rgb, w = texelFetch(now, max(p - ivec2(1, 0), ivec2(0)), 0).rgb;
 gl_FragColor = vec4(clamp(c + (c - (n + s + e + w) * 0.25) * 0.5, min(c, min(min(n, s), min(e, w))), max(c, max(max(n, s), max(e, w)))), 1.0);
 if (shutOn > 0.0) { float a = mix(1.0, texture2D(shut, at).r, shutOn); gl_FragColor.rgb = mix(gl_FragColor.rgb * mix(vec3(0.93, 0.95, 1.0), vec3(1.0), a) * pow(a, 0.8), gl_FragColor.rgb, a); }
}`;

/** gl: the WebGLRenderer. */
export function createRebuild(gl) {
  const list = make => Array.from({ length: MOVERS }, make), matrix = () => new Matrix4(), corner = () => new Vector3();
  const pass = (fragmentShader, uniforms) => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending });
  const u = { now: { value: null }, then: { value: null }, deep: { value: null }, low: { value: new Vector2() }, high: { value: new Vector2() }, moved: { value: new Vector2() }, fresh: { value: 1 }, going: { value: 0 }, flow: { value: new Matrix4() }, toCar: { value: list(matrix) }, carWas: { value: list(matrix) }, from: { value: list(corner) }, upTo: { value: list(corner) }, movers: { value: 0 } };
  const gather = pass(GATHER, u), show = pass(SHOW, { now: { value: null }, shut: { value: null }, shutOn: { value: 0 } }), shutIn = pass(SHUT_IN, { deep: { value: null }, back: { value: new Matrix4() }, eye: { value: new Vector3() }, low: { value: new Vector2() }, reach: { value: 30 } }), soften = pass(SOFTEN, { now: { value: null }, step1: { value: new Vector2() } }); let dim1, dim2;
  const scene = new Scene(), flat = new OrthographicCamera(), quad = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  quad.frustumCulled = false; scene.add(quad);
  const seen = new Matrix4(), back = new Matrix4(), seenBefore = new Matrix4(), eye = new Vector3(), a = new Vector3(), b = new Vector3(), places = new WeakMap(); // places: where each car was
  let small, full = [], turn = 0;

  /** For colours that are ready for the screen, as the canvas gets them. Three.js only does that for the pictures of a headset, so this one says it is one. */
  function smallOne(w, h) {
    const t = new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter, internalFormat: 'RGBA8', colorSpace: SRGBColorSpace, depthTexture: new DepthTexture(w, h, UnsignedIntType) });
    t.isXRRenderTarget = true;
    return t;
  }
  function run(material, into) {
    quad.material = material;
    gl.setRenderTarget(into);
    gl.render(scene, flat);
  }
  return {
    /** Before the scene is drawn. share: small points for each point of the canvas, across. Moves the camera's picture by a part of a pixel; the scene then goes into the picture that is set here. */
    begin(camera, share) {
      const { width, height } = gl.domElement, w = Math.max(2, Math.round(width * share)), h = Math.max(2, Math.round(height * share));
      if (!small) small = smallOne(w, h); else if (small.width !== w || small.height !== h) small.setSize(w, h);
      if (full[0]?.width !== width || full[0].height !== height) {
        full.forEach(t => t.dispose());
        full = [0, 1].map(() => new WebGLRenderTarget(width, height, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }));
        u.fresh.value = 1;
      }
      seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (camera.position.distanceTo(eye) > CUT) u.fresh.value = 1;
      eye.copy(camera.position);
      const move = placeInPixel(turn++);
      u.moved.value.set(...move); u.low.value.set(w, h); u.high.value.set(width, height);
      nudge(camera.projectionMatrix, move, w, h);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      gl.setRenderTarget(small);
    },
    /** After it. movers: [{ matrix, from, to }], cars and the box around each in its own directions. Puts the finished picture on the canvas and the camera back as it was. */
    finish(camera, movers) {
      camera.updateProjectionMatrix();
      back.copy(seen).invert();
      u.flow.value.multiplyMatrices(seenBefore, back);
      const far = m => a.setFromMatrixPosition(m.matrix).distanceTo(camera.position), near = movers.map(m => [far(m), m]).sort((x, y) => x[0] - y[0]).slice(0, MOVERS);
      u.movers.value = near.length; u.going.value = 0;
      near.forEach(([, m], i) => {
        const was = places.get(m) || places.set(m, m.matrix.clone()).get(m);
        if (a.setFromMatrixPosition(m.matrix).distanceTo(b.setFromMatrixPosition(was)) > 0.3) u.going.value = 1;
        u.toCar.value[i].copy(m.matrix).invert().multiply(back);
        u.carWas.value[i].multiplyMatrices(seenBefore, was);
        u.from.value[i].copy(m.from); u.upTo.value[i].copy(m.to);
        was.copy(m.matrix);
      });
      const clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate, [into, before] = full;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      u.now.value = small.texture; u.deep.value = small.depthTexture; u.then.value = before.texture;
      run(gather, into);
      const ao = +(globalThis.LAB?.ao ?? 0); show.uniforms.shutOn.value = ao;
      if (ao) {
        const w = Math.round(small.width / 1), h = Math.round(small.height / 1); dim1 ||= new WebGLRenderTarget(w, h, { type: HalfFloatType, depthBuffer: false }); dim2 ||= dim1.clone(); dim1.setSize(w, h); dim2.setSize(w, h);
        shutIn.uniforms.deep.value = small.depthTexture; shutIn.uniforms.back.value.copy(back); shutIn.uniforms.eye.value.copy(camera.position); shutIn.uniforms.low.value.set(small.width, small.height); shutIn.uniforms.reach.value = 24 * camera.projectionMatrix.elements[5] / 2;
        run(shutIn, dim1); soften.uniforms.now.value = dim1.texture; soften.uniforms.step1.value.set(1 / w, 1 / h); run(soften, dim2); show.uniforms.shut.value = dim2.texture;
      }
      show.uniforms.now.value = into.texture;
      run(show, null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
      full.reverse();
      seenBefore.copy(seen);
      u.fresh.value = 0;
    },
    /** The next picture starts from nothing. */
    forget() { u.fresh.value = 1; },
    dispose() { small?.dispose(); full.forEach(t => t.dispose()); small = undefined; full = []; u.fresh.value = 1; },
  };
}
