// A sharp picture from fewer pixels, the idea behind DLSS without its trained network: the scene is drawn small, each time moved by a part of a pixel, and one full-size picture gathers what the last ones have shown.
// Two things keep old pictures from leaving trails: every pixel is first looked up where its place in the world, or on its car, was before; and what does not fit the colours around it now is pulled back to them.
// Loaded when the setting is turned on. How it works, sources and costs: docs/rebuilt-picture.md.
import { BufferAttribute, BufferGeometry, DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, Scene, ShaderMaterial, SRGBColorSpace, UnsignedIntType, Vector2, Vector3, WebGLRenderTarget } from 'three';

export const SHARE = 0.6, LEAST = 0.4; // of the points across: 0.6 is 36% of the pixels. LEAST: when the phone is slow all the same
export const MOVERS = 6; // cars whose own movement is followed, nearest first
export const FRONT = 0.1; // the part of the depth, from the front, that the driver's cabin has for itself: it is always in front of the landscape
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
/** now, deep: the small picture and how far away things are; in the alpha of now, what smoke and the like leave of what is behind them. then: the full-size picture before, alpha: 1 here was a car, 2 the driver's cabin, -1 here nothing was drawn. */
const GATHER = `
uniform sampler2D now, then, hidden; uniform highp sampler2D deep; uniform vec2 low, high, moved; uniform float fresh, going; uniform mat4 flow, toCar[${MOVERS}], carWas[${MOVERS}]; uniform vec3 from[${MOVERS}], upTo[${MOVERS}]; uniform int movers;
uniform float front; uniform mat4 cabinFlow, toWheel, wheelWas; uniform vec3 wheelFrom, wheelTo; // the driver's cabin moves with the camera, its steering wheel turns
varying vec2 at;
vec3 split(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 join(vec3 c) { return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
/** Five looks that keep edges sharp when the picture has moved by a part of a point (Catmull-Rom without its corners). */
vec4 before(vec2 uv) {
 if (all(lessThan(abs(uv - at) * high, vec2(0.004)))) return texelFetch(then, ivec2(gl_FragCoord.xy), 0); // nothing has moved, as nearly always in the cabin
 vec2 p = uv * high, c = floor(p - 0.5) + 0.5, f = p - c, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2;
 vec2 a = (c - 1.0) / high, b = (c + w2 / w12) / high, d = (c + 2.0) / high; vec4 mid = textureLod(then, b, 0.0);
 float up = w12.x * w0.y, left = w0.x * w12.y, in1 = w12.x * w12.y, right = w3.x * w12.y, down = w12.x * w3.y;
 vec3 sum = textureLod(then, vec2(b.x, a.y), 0.0).rgb * up + textureLod(then, vec2(a.x, b.y), 0.0).rgb * left + mid.rgb * in1 + textureLod(then, vec2(d.x, b.y), 0.0).rgb * right + textureLod(then, vec2(b.x, d.y), 0.0).rgb * down;
 return vec4(max(sum / (up + left + in1 + right + down), 0.0), mid.a);
}
void main() {
 if (textureLod(hidden, at, 0.0).r > 0.999) { gl_FragColor = vec4(0.0, 0.0, 0.0, -1.0); return; }
 vec2 p = at * low + moved; ivec2 mid = ivec2(floor(p)), last = ivec2(low) - 1, near = mid;
 vec3 sum = vec3(0.0), sharp = vec3(0.0), mean = vec3(0.0), square = vec3(0.0); float all1 = 0.0, all2 = 0.0, all3 = 0.0, z = 2.0, airy = 0.0; vec3 finest = vec3(0.0);
 for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
  ivec2 q = clamp(mid + ivec2(x, y), ivec2(0), last); vec4 t = texelFetch(now, q, 0); vec3 c = split(t.rgb); vec2 off = p - vec2(mid + ivec2(x, y)) - 0.5; float w = exp(-2.3 * dot(off, off)), d = texelFetch(deep, q, 0).r;
  sum += c * w; all1 += w; w *= w; sharp += c * w; all2 += w; w = exp(-20.0 * dot(off, off)); finest += c * w; all3 += w; mean += c; square += c * c;
  if (d < z) { z = d; near = q; }
  airy = max(airy, 1.0 - t.a);
 }
 mean /= 9.0; vec3 wide = sqrt(max(square / 9.0 - mean * mean, 0.0));
 // where the nearest thing around this point was in the picture before
 bool ours = z < front; vec2 place = (vec2(near) + 0.5 - moved) / low; vec4 clip = vec4(place * 2.0 - 1.0, (ours ? z / front : (z - front) / (1.0 - front)) * 2.0 - 1.0, 1.0), was; float car = 0.0;
 if (ours) {
  vec4 c = toWheel * clip; c.xyz /= c.w; car = 2.0;
  was = all(greaterThan(c.xyz, wheelFrom)) && all(lessThan(c.xyz, wheelTo)) ? wheelWas * vec4(c.xyz, 1.0) : cabinFlow * clip;
 } else was = flow * clip;
 for (int i = 0; i < ${MOVERS}; i++) {
  if (ours || i >= movers) break;
  vec4 c = toCar[i] * clip; c.xyz /= c.w;
  if (all(greaterThan(c.xyz, from[i])) && all(lessThan(c.xyz, upTo[i]))) { was = carWas[i] * vec4(c.xyz, 1.0); car = 1.0; break; }
 }
 vec2 old = at + was.xy / was.w * 0.5 + 0.5 - place, edge = min(old, 1.0 - old); float speed = length((old - at) * high);
 vec4 kept = before(old); float trust = (1.0 - fresh) * step(-0.01, kept.a) * step(0.0, min(edge.x, edge.y)) * step(0.0, was.w) * (1.0 - max(going, step(1.5, max(kept.a, car))) * smoothstep(0.25, 0.75, abs(kept.a - car))); // where a car or the cabin was or has just come, nothing fits
 float still = smoothstep(0.5, 0.05, speed);
 vec3 reach = wide * mix(1.9, 1.15, smoothstep(0.2, 6.0, speed)) * (ours ? 2.0 - 0.5 * still : 1.0) + 0.004, off = split(kept.rgb) - mean, over = abs(off) / reach; float most = max(over.x, max(over.y, over.z));
 vec3 fits = mean + off / max(most, 1.0);
 float share = mix(clamp(all2 * mix(0.1, 0.16, smoothstep(2.0, 30.0, speed)), 0.015, 1.0), 0.5, smoothstep(0.02, 0.35, airy)); // smoke has a way of its own, which nobody knows here: it is soft, so it may be drawn mostly from the picture of now
 if (ours) { // in the cabin little moves on the screen, so a point counts only where it really lies: dials and leather stay as sharp as with every pixel
  // While the view swings, that would leave a dance of small squares, because no two pictures lie on the same points: then the cabin is gathered as the landscape is.
  share = mix(share, clamp(all3 * 0.35, 0.0, 1.0), still); sharp = mix(sharp / all2, finest / max(all3, 1e-4), still);
  trust *= 1.0 - smoothstep(0.02, 0.8, airy); // needles, numbers and mirrors: lively() in finer.js
 } else sharp /= all2;
 gl_FragColor = vec4(max(join(mix(mix(sum / all1, sharp, trust), fits, trust * (1.0 - share))), 0.0), car);
}`;
/** On to the screen, a little sharpened: never brighter or darker than what lies around. */
const SHOW = `uniform sampler2D now; varying vec2 at;
void main() {
 ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(now, 0) - 1;
 vec3 c = texelFetch(now, p, 0).rgb, n = texelFetch(now, min(p + ivec2(0, 1), last), 0).rgb, s = texelFetch(now, max(p - ivec2(0, 1), ivec2(0)), 0).rgb, e = texelFetch(now, min(p + ivec2(1, 0), last), 0).rgb, w = texelFetch(now, max(p - ivec2(1, 0), ivec2(0)), 0).rgb;
 gl_FragColor = vec4(clamp(c + (c - (n + s + e + w) * 0.25) * 0.5, min(c, min(min(n, s), min(e, w))), max(c, max(max(n, s), max(e, w)))), 1.0);
}`;

/** gl: the WebGLRenderer. hidden: the uniform of hidden.js, 1 where nothing is drawn because the driver's cabin will cover it. */
export function createRebuild(gl, hidden) {
  const list = make => Array.from({ length: MOVERS }, make), matrix = () => new Matrix4(), corner = () => new Vector3();
  const pass = (fragmentShader, uniforms) => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: NoBlending });
  const u = { hidden, now: { value: null }, then: { value: null }, deep: { value: null }, low: { value: new Vector2() }, high: { value: new Vector2() }, moved: { value: new Vector2() }, fresh: { value: 1 }, going: { value: 0 }, flow: { value: new Matrix4() }, toCar: { value: list(matrix) }, carWas: { value: list(matrix) }, from: { value: list(corner) }, upTo: { value: list(corner) }, movers: { value: 0 },
    front: { value: 0 }, cabinFlow: { value: matrix() }, toWheel: { value: matrix() }, wheelWas: { value: matrix() }, wheelFrom: { value: corner() }, wheelTo: { value: corner() } };
  const gather = pass(GATHER, u), show = pass(SHOW, { now: { value: null } });
  const scene = new Scene(), flat = new OrthographicCamera(), quad = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  quad.frustumCulled = false; scene.add(quad);
  const seen = new Matrix4(), back = new Matrix4(), seenBefore = new Matrix4(), eye = new Vector3(), a = new Vector3(), b = new Vector3(), places = new WeakMap(); // places: where each car was
  const cabin = new Matrix4(), cabinBefore = new Matrix4(), wheel = new Matrix4(), wheelBefore = new Matrix4(); // from the cabin's and the steering wheel's own places to the screen, now and in the picture before
  let small, full = [], turn = 0, move, sat = false; // sat: the picture before had a cabin too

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
      move = placeInPixel(turn++); u.front.value = 0;
      u.moved.value.set(...move); u.low.value.set(w, h); u.high.value.set(width, height);
      this.nudge(camera);
      gl.setRenderTarget(small);
    },
    /** Moves the camera's picture again after its lens has changed. */
    nudge(camera) {
      nudge(camera.projectionMatrix, move, small.width, small.height);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    },
    /** The driver's cabin goes into the same small picture, with the part of the depth in front (FRONT). camera: with the cabin's lens, before nudge(). at: where the cabin is. turning: the steering wheel, { matrix: in the cabin, from, to: the box around it }, or nothing. */
    seat(camera, at, turning) {
      u.wheelFrom.value.set(1, 1, 1); u.wheelTo.value.set(-1, -1, -1); // no wheel: nothing is in there
      cabin.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(at);
      if (turning) { wheel.copy(cabin).multiply(turning.matrix); u.wheelFrom.value.copy(turning.from); u.wheelTo.value.copy(turning.to); }
      if (!sat) { cabinBefore.copy(cabin); wheelBefore.copy(wheel); }
      u.cabinFlow.value.copy(cabin).invert().premultiply(cabinBefore);
      if (turning) { u.toWheel.value.copy(wheel).invert(); u.wheelWas.value.copy(wheelBefore); }
      cabinBefore.copy(cabin); wheelBefore.copy(wheel);
      u.front.value = FRONT;
    },
    /** After it. movers: [{ matrix, from, to }], cars and the box around each in its own directions. Gathers the full-size picture and puts the camera back as it was. Returns that picture; in its alpha, 2 is the driver's cabin. show() then puts it on the canvas. */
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
      show.uniforms.now.value = into.texture;
      gl.setRenderTarget(null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
      full.reverse();
      seenBefore.copy(seen); sat = u.front.value > 0;
      u.fresh.value = 0;
      return into.texture;
    },
    /** The gathered picture on to the canvas. */
    show() {
      const clear = gl.autoClear, shadows = gl.shadowMap.autoUpdate;
      gl.autoClear = gl.shadowMap.autoUpdate = false;
      run(show, null);
      gl.autoClear = clear; gl.shadowMap.autoUpdate = shadows;
    },
    /** The next picture starts from nothing. */
    forget() { u.fresh.value = 1; },
    dispose() { small?.dispose(); full.forEach(t => t.dispose()); small = undefined; full = []; u.fresh.value = 1; sat = false; },
  };
}
