// The real shape of soft ground: holes, heaps and ruts around the player's car. physics/earth-map.js has the heights; this gives them to the graphics card and lays a fine net over the squares where something changed.
// The net takes height, light and colour of the untouched ground from a picture of it, seen from straight above, so it fits on hills and roads too. Shaders: world/hollow-shader.js.
import { BufferAttribute, DataTexture, DataUtils, DoubleSide, DynamicDrawUsage, Frustum, GLSL3, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Matrix4, Mesh, RGBAFormat, RepeatWrapping, Scene, ShaderMaterial, Sphere, UnsignedByteType, Vector2, Vector3, WebGLRenderTarget } from 'three';
import { BLOCK, REACHES, SIDE, CELL } from '../physics/earth-map.js';

const SQUARE = 16, WIDE = SQUARE * CELL, ACROSS = SIDE / SQUARE, NET = 10; // cells and units of a square of net, squares across the map, steps of the net in it
const EDGE = REACHES - 4; // the net ends here
const TOP = 512, SPARE = 60, TOP_WIDE = 2 * (REACHES + SPARE); // the picture from above: points, and units that the car may drive before there is a new one
const SHOWS = 0.015; // units: less than this is nothing
const M = SIDE - 1, BYTES = Uint16Array.from({ length: 256 }, (_, i) => DataUtils.toHalfFloat(i / 255));

function net() {
  const points = [], index = [], n = NET + 1;
  for (let j = 0; j <= NET; j++) for (let i = 0; i <= NET; i++) points.push(i / NET * WIDE, 0, j / NET * WIDE);
  for (let j = 0; j < NET; j++) for (let i = 0; i < NET; i++) { const a = j * n + i, b = a + n; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const spots = new InstancedBufferAttribute(new Float32Array(ACROSS * ACROSS * 3), 3).setUsage(DynamicDrawUsage);
  return new InstancedBufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(points), 3)).setAttribute('normal', new BufferAttribute(Float32Array.from(points, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)).setAttribute('spot', spots).setIndex(index);
}
/** Rectangles [i0, j0, i1, j1] that overlap become one. */
export function joined(list) {
  const out = [];
  for (let r of list) {
    for (let k = 0; k < out.length; k++) {
      const o = out[k];
      if (r[0] <= o[2] && r[2] >= o[0] && r[1] <= o[3] && r[3] >= o[1]) { r = [Math.min(r[0], o[0]), Math.min(r[1], o[1]), Math.max(r[2], o[2]), Math.max(r[3], o[3])]; out.splice(k, 1); k = -1; }
    }
    out.push(r);
  }
  return out;
}

/** surfaces: from createSurfaces(). colours: per soil [r, g, b, how well it keeps a print]; soilNumber(n): which of them a block of the map has, or -1. */
export function createHollows(surfaces, colours, soilOf) {
  const u = surfaces.hollow, geometry = net(), spots = geometry.attributes.spot, mesh = new Mesh(geometry, surfaces.net);
  Object.assign(mesh, { frustumCulled: false, visible: false, receiveShadow: true, matrixAutoUpdate: false, renderOrder: 2.2 }); // after the ground
  colours.forEach((c, i) => u.uEarths.value[i].set(...c));
  const used = new Uint8Array(ACROSS * ACROSS), high = new Float32Array(ACROSS * ACROSS), which = new Float64Array(ACROSS * ACROSS); // per square of the map: 0 or 1 + its soil; height of the ground there, and for which square that is: the same place in the list serves another one a window further on
  let half, lent, piece, soft, target, from, land, last, ready, corner = null, rects = [], shown = false, able, all = 0;
  const top = new ShaderMaterial({
    glslVersion: GLSL3, side: DoubleSide, uniforms: { uTopAt: u.uTopAt, uTopPlane: u.uTopPlane },
    vertexShader: `in vec4 tint; in float phase; uniform vec3 uTopAt, uTopPlane; out float vOver; out vec3 vUp; out vec4 vLook; out float vMark;
void main() { vec2 at = position.xz - uTopAt.xy; vOver = position.y - uTopPlane.x - dot(uTopPlane.yz, at); vUp = normal; vLook = tint; vMark = phase * 127.0; gl_Position = vec4(at * uTopAt.z * 2.0 - 1.0, clamp(-vOver / 3000.0, -1.0, 1.0), 1.0); }`,
    fragmentShader: `in float vOver; in vec3 vUp; in vec4 vLook; in float vMark; layout(location = 0) out vec4 shape; layout(location = 1) out vec4 look;
bool is(float k) { return abs(vLook.w - k) < 0.5; }
void main() { if (!(is(8.0) || is(9.0) || is(11.0) || is(12.0))) discard; vec3 n = normalize(vUp); if (n.y < 0.0) n = -n; shape = vec4(vOver, n.x, n.z, vMark); look = vec4(vLook.rgb, floor(vLook.w + 0.5)) / 255.0; }`,
  }), above = new Scene();
  const frustum = new Frustum(), view = new Matrix4(), ball = new Sphere(new Vector3(), WIDE), to = new Vector2();

  function open(gl) { // only when there is something to draw
    able = gl.extensions.has('EXT_color_buffer_float') || gl.extensions.has('EXT_color_buffer_half_float');
    if (!able) return;
    half = new Uint16Array(SIDE * SIDE * 4);
    soft = Object.assign(new DataTexture(half, SIDE, SIDE, RGBAFormat, HalfFloatType), { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearFilter, generateMipmaps: false });
    lent = new Uint16Array(SIDE * BLOCK * 4); piece = new DataTexture(lent, 1, 1, RGBAFormat, HalfFloatType); // new numbers go in pieces of their own size
    soft.needsUpdate = true;
    target = new WebGLRenderTarget(TOP, TOP, { count: 2, type: HalfFloatType, magFilter: LinearFilter, minFilter: LinearFilter, generateMipmaps: false });
    target.textures[1].type = UnsignedByteType;
    u.uSoft.value = soft; u.uTopShape.value = target.textures[0]; u.uTopLook.value = target.textures[1];
  }
  /** New numbers in a rectangle of cells inside the window. */
  function fill(map, [i0, j0, i1, j1]) {
    const { h, worn, print, phase } = map;
    for (let j = j0; j <= j1; j++) {
      let hidden;
      for (let i = i0; i <= i1; i++) {
        if (i === i0 || !(i & BLOCK - 1)) hidden = soilOf(map.soilOf(i >> 5, j >> 5)) < 0;
        const k = (j & M) * SIDE + (i & M), q = k * 4;
        half[q] = hidden ? 0 : DataUtils.toHalfFloat(h[k]); half[q + 1] = hidden ? 0 : BYTES[worn[k]]; half[q + 2] = BYTES[phase[k]]; half[q + 3] = BYTES[print[k]];
      }
    }
    for (let b = Math.floor(j0 / SQUARE); b <= Math.floor(j1 / SQUARE); b++) for (let a = Math.floor(i0 / SQUARE); a <= Math.floor(i1 / SQUARE); a++) {
      const s = (b & ACROSS - 1) * ACROSS + (a & ACROSS - 1), soil = soilOf(map.soilOf(a >> 1, b >> 1));
      let any = false;
      if (soil >= 0) for (let y = 0; y <= SQUARE && !any; y++) for (let x = 0; x <= SQUARE; x++) { const k = (b * SQUARE + y & M) * SIDE + (a * SQUARE + x & M); if (worn[k] || Math.abs(h[k]) > SHOWS) { any = true; break; } }
      const name = a * 67108864 + b;
      if (any && !(used[s] && which[s] === name)) { high[s] = from.height((a + 0.5) * WIDE, (b + 0.5) * WIDE); which[s] = name; }
      used[s] = any ? soil + 1 : 0;
    }
  }
  /** Only the numbers that are new, close together: handed over as a part of the whole picture, a browser that draws in another process (Safari) may send all 8 MB of it each time. In pieces where it goes over the edge of the picture. */
  function send(gl, [i0, j0, i1, j1]) {
    for (let j = j0; j <= j1;) {
      const y = j & M;
      const tall = Math.min(j1 - j + 1, SIDE - y);
      for (let i = i0; i <= i1;) {
        const x = i & M, wide = Math.min(i1 - i + 1, SIDE - x), size = wide * tall * 4;
        if (lent.length < size) lent = new Uint16Array(size);
        for (let r = 0; r < tall; r++) { const from = ((y + r) * SIDE + x) * 4; lent.set(half.subarray(from, from + wide * 4), r * wide * 4); }
        piece.image = { data: lent.subarray(0, size), width: wide, height: tall };
        gl.copyTextureToTexture(piece, soft, null, to.set(x, y));
        i += wide;
      }
      j += tall;
    }
  }
  /** The untouched ground around the car, from above. */
  function look(gl, x, y) {
    const w = TOP_WIDE / 2, step = TOP_WIDE / TOP, x0 = Math.round((x - w) / step) * step, y0 = Math.round((y - w) / step) * step, h = from.height, gx = (h(x + 100, y) - h(x - 100, y)) / 200, gy = (h(x, y + 100) - h(x, y - 100)) / 200;
    corner = [x, y];
    u.uTopAt.value.set(x0, y0, 1 / TOP_WIDE);
    u.uTopPlane.value.set(h(x, y) - gx * (x - x0) - gy * (y - y0), gx, gy);
    above.children[0] = land.above(top, x0, y0, TOP_WIDE);
    const { autoUpdate } = gl.shadowMap;
    gl.shadowMap.autoUpdate = false;
    gl.setRenderTarget(target);
    gl.setClearColor(0, 0);
    gl.clear();
    gl.render(above, from.eye);
    gl.setRenderTarget(null);
    gl.shadowMap.autoUpdate = autoUpdate;
  }
  return {
    mesh,
    /** The scenery changed. next: from createLand(). */
    ground(next) { land = next; corner = null; },
    /** The graphics card lost its pictures: everything is dug again with the next one. */
    again() { last = undefined; corner = null; },
    /** Once per picture. map: of soil.js, or nothing. pose: where the car is. height(x, y): of the untouched ground. */
    follow(map, pose, height) {
      const now = map && able !== false && land?.soft ? map : undefined;
      if (now !== last) { rects = now ? now.all() : []; ready = false; used.fill(0); } // also what was dug while nobody looked
      last = now;
      shown = !!now;
      if (!now) { map?.changes(); return; }
      from = { ...pose, height, eye: from?.eye };
      rects = joined(rects.concat(now.changes()));
    },
    /** Before each picture. gl: three's renderer. */
    prepare(gl, camera) {
      mesh.visible = false;
      u.uSoftAt.value.z = 0;
      if (!shown || !rects.length && !ready) return;
      if (!target) open(gl);
      if (!able) return;
      const [i0, j0] = last.first, i1 = i0 + SIDE - 1, j1 = j0 + SIDE - 1; // the window
      const list = rects.map(r => [Math.max(r[0], i0), Math.max(r[1], j0), Math.min(r[2], i1), Math.min(r[3], j1)]).filter(r => r[0] <= r[2] && r[1] <= r[3]);
      rects = [];
      if (!ready) { half.fill(0); soft.needsUpdate = true; for (const r of list) fill(last, r); gl.initTexture(soft); ready = true; } else for (const r of list) { fill(last, r); send(gl, r); }
      if (!corner || Math.max(Math.abs(from.x - corner[0]), Math.abs(from.y - corner[1])) > SPARE - 4) { from.eye = camera; look(gl, from.x, from.y); }
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
      const a0 = Math.floor((from.x - EDGE) / WIDE), a1 = Math.floor((from.x + EDGE) / WIDE), b0 = Math.floor((from.y - EDGE) / WIDE), b1 = Math.floor((from.y + EDGE) / WIDE);
      let n = 0;
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
        const s = (b & ACROSS - 1) * ACROSS + (a & ACROSS - 1);
        if (!used[s]) continue;
        ball.center.set((a + 0.5) * WIDE, high[s], (b + 0.5) * WIDE);
        if (!frustum.intersectsSphere(ball)) continue;
        spots.array[n * 3] = a * WIDE; spots.array[n * 3 + 1] = b * WIDE; spots.array[n * 3 + 2] = used[s] - 1;
        n++;
      }
      all = n;
      geometry.instanceCount = n;
      spots.clearUpdateRanges();
      spots.addUpdateRange(0, n * 3);
      spots.needsUpdate = n > 0;
      mesh.visible = n > 0;
      u.uSoftAt.value.set(from.x, from.y, EDGE);
    },
    /** In a mirror the ground is flat: only the squares that the camera itself sees have a net. */
    thin(on) { mesh.visible = !on && all > 0 && shown; u.uSoftAt.value.z = on || !shown || !able ? 0 : EDGE; },
    get count() { return shown ? all : 0; }, // squares of net in the last picture, for the checks
  };
}
