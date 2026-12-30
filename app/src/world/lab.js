// Throwaway trial of light and texture ideas. window.LAB = { far, head, sheen, rubber, lamps, ao, bounce } turns them on.
import { BatchedMesh, CanvasTexture, Color, DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, MeshBasicMaterial, NearestFilter, NoColorSpace, OrthographicCamera, PerspectiveCamera, RepeatWrapping, Scene, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three';
import { racingLine } from '../physics/racing-line.js';

const on = k => +(globalThis.LAB?.[k] ?? 0);
const depth = (w, h) => { const d = new DepthTexture(w, h, UnsignedIntType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; return new WebGLRenderTarget(w, h, { depthTexture: d, minFilter: NearestFilter, magFilter: NearestFilter }); };
const blank = depth(1, 1);
export const LAB = {
  uFar: { value: blank.depthTexture }, uFarTo: { value: new Matrix4() }, uFarOn: { value: 0 }, uFarSun: { value: new Vector3(0, 1, 0) },
  uHead: { value: blank.depthTexture }, uHeadTo: { value: new Matrix4() }, uHeadOn: { value: 0 },
  uSheen: { value: 0 }, uBounce: { value: 0 }, uHaze: { value: new Color() }, uSunCol: { value: new Color() },
  uRub: { value: null }, uRubAt: { value: new Vector4() }, uRubOn: { value: 0 },
  uPosts: { value: Array.from({ length: 6 }, () => new Vector4()) }, uPostOn: { value: 0 },
};
export const LAB_HEAD = `
uniform highp sampler2DShadow uFar, uHead; uniform mat4 uFarTo, uHeadTo; uniform float uFarOn, uHeadOn, uSheen, uBounce, uRubOn, uPostOn; uniform vec3 uFarSun, uHaze, uSunCol; uniform sampler2D uRub; uniform vec4 uRubAt, uPosts[6];
float scenerySun(vec3 place, vec3 n) {
 if (uFarOn < 0.5) return 1.0;
 float facing = clamp(dot(n, uFarSun), 0.0, 1.0);
 vec3 q = (uFarTo * vec4(place + n * (1.2 + 4.0 * (1.0 - facing)) + uFarSun * 1.5, 1.0)).xyz; vec2 off = abs(q.xy - 0.5);
 float edge = 1.0 - smoothstep(0.42, 0.495, max(off.x, off.y)); if (edge <= 0.0) return 1.0;
 float t = 1.1 / 2048.0, turn = 6.283 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec2 a = vec2(cos(turn), sin(turn)) * t, b = vec2(-a.y, a.x);
 float s = texture(uFar, vec3(q.xy + a, q.z)) + texture(uFar, vec3(q.xy - a, q.z)) + texture(uFar, vec3(q.xy + b, q.z)) + texture(uFar, vec3(q.xy - b, q.z));
 return mix(1.0, s * 0.25, edge);
}
float beamReaches(vec3 place, vec3 n) {
 if (uHeadOn < 0.5) return 1.0;
 vec4 p = uHeadTo * vec4(place + n * 0.8, 1.0); if (p.w <= 0.0) return 1.0; vec3 q = p.xyz / p.w; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0) return 1.0;
 q.z -= 0.00015; vec2 t = vec2(1.2 / 1024.0, 1.2 / 512.0);
 return 0.25 * (texture(uHead, vec3(q.xy + t, q.z)) + texture(uHead, vec3(q.xy - t, q.z)) + texture(uHead, vec3(q.xy + vec2(t.x, -t.y), q.z)) + texture(uHead, vec3(q.xy + vec2(-t.x, t.y), q.z)));
}
vec3 postLight(vec3 place, vec3 n, vec3 eye, vec3 colour, float shine) { // of the nearest lamps on poles
 vec3 sum = vec3(0.0);
 for (int i = 0; i < 6; i++) { if (uPosts[i].w <= 0.0) continue; vec3 to = uPosts[i].xyz - place; float d2 = dot(to, to); to *= inversesqrt(d2); float fall = uPosts[i].w / (1.0 + d2 / 14000.0) * smoothstep(640000.0, 160000.0, d2); vec3 h = normalize(to + eye);
  sum += vec3(1.0, 0.86, 0.62) * fall * (colour * max(dot(n, to), 0.0) * 1.7 + shine * pow(max(dot(n, h), 0.0), 420.0) * 6.0); }
 return sum * uPostOn;
}
`;
const kinds = `attribute vec4 tint; varying float vOut;`;
/** Writes only depth. The ground does not cast, so it cannot get stripes of its own shade. */
function caster(land) {
  const m = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tint; varying float vOut;').replace('#include <project_vertex>', `#include <project_vertex>
float k = tint.w - floor((tint.w + 0.5) / 20.0) * 20.0; bool flat1 = abs(k - 11.0) < 0.5 || abs(k - 12.0) < 0.5 || abs(k - 8.0) < 0.5 || k > 14.5 && k < 16.5; vOut = flat1 ? 1.0 : 0.0; if (flat1) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
    if (land) s.vertexShader = s.vertexShader.replace('#include <batching_vertex>', 'mat4 batchingMatrix = mat4(1.0);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vOut;\nvoid main() { if (vOut > 0.01) discard;');
  };
  m.customProgramCacheKey = () => `lab caster ${land}`;
  return m;
}
export function createLab(gl) {
  gl.initRenderTarget(blank); gl.setRenderTarget(blank); gl.clear(); gl.setRenderTarget(null);
  const casts = [caster(true), caster(false)], sunCam = new OrthographicCamera(-1600, 1600, 1600, -1600, 10, 12000), headCam = new PerspectiveCamera(38, 2, 6, 2600), half = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  let far, head, at, track, sunWas = new Vector3(), rubFor, stats = { far: 0 };
  function shadows(target, camera, trackNow, wide, x, z) {
    const scene = new Scene(); scene.matrixWorldAutoUpdate = true;
    const pieces = trackNow.land.casting?.(casts[0], x, z, wide); if (pieces) scene.add(pieces);
    const was = [];
    for (const m of trackNow.group.children) if (m instanceof BatchedMesh && m.castShadow) { was.push([m, m.material, m.parent]); m.material = casts[1]; }
    for (const [m] of was) scene.children.push(m); // without taking them out of the track
    const old = gl.getRenderTarget(), clear = gl.autoClear, auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.autoClear = true;
    gl.setRenderTarget(target); gl.clear(); gl.render(scene, camera); gl.setRenderTarget(old); gl.autoClear = clear; gl.shadowMap.autoUpdate = auto;
    for (const [m, material] of was) m.material = material;
  }
  return {
    stats, sky(sky) { LAB.uFarSun.value.set(...sky.sun).normalize(); LAB.uHaze.value.setRGB(...sky.fog.map(v => v ** 2.2)); LAB.uSunCol.value.setRGB(...sky.sunCol); at = undefined; },
    update(trackNow, T, objects, pose, night) {
      if (!trackNow) return;
      const sun = LAB.uFarSun.value;
      LAB.uFarOn.value = on('far'); LAB.uSheen.value = on('sheen'); LAB.uBounce.value = on('bounce');
      if (on('far') && (track !== trackNow || !at || Math.hypot(at[0] - pose.x, at[1] - pose.y) > 300)) {
        far ||= depth(2048, 2048); at = [pose.x, pose.y]; 
        sunCam.position.set(pose.x, pose.z, pose.y).addScaledVector(sun, 6000); sunCam.lookAt(pose.x, pose.z, pose.y); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix();
        const t0 = performance.now(); shadows(far, sunCam, trackNow, 3000, pose.x, pose.y); stats.far = performance.now() - t0;
        LAB.uFarTo.value.copy(half).multiply(sunCam.projectionMatrix).multiply(sunCam.matrixWorldInverse); LAB.uFar.value = far.depthTexture;
      }
      LAB.uHeadOn.value = on('head') && night > 0 ? 1 : 0;
      if (LAB.uHeadOn.value) {
        head ||= depth(1024, 512); const c = Math.cos(pose.a), s = Math.sin(pose.a);
        headCam.position.set(pose.x + c * 26, pose.z + 7, pose.y + s * 26); headCam.lookAt(pose.x + c * 126, pose.z + 4, pose.y + s * 126); headCam.fov = 44; headCam.updateProjectionMatrix(); headCam.updateMatrixWorld();
        shadows(head, headCam, trackNow, 1500, pose.x, pose.y);
        LAB.uHeadTo.value.copy(half).multiply(headCam.projectionMatrix).multiply(headCam.matrixWorldInverse); LAB.uHead.value = head.depthTexture;
      }
      LAB.uPostOn.value = on('lamps') * night;
      if (on('lamps')) {
        const near = objects.filter(o => o.kind === 'light' || o.kind === 'flood').map(o => ({ o, d: Math.hypot(o.x - pose.x, o.y - pose.y) })).sort((a, b) => a.d - b.d).slice(0, 6);
        near.forEach(({ o }, i) => LAB.uPosts.value[i].set(o.x, (trackNow.height?.(o.x, o.y) || 0) + 92, o.y, 1)); for (let i = near.length; i < 6; i++) LAB.uPosts.value[i].w = 0;
      }
      LAB.uRubOn.value = on('rubber');
      if (on('rubber') && rubFor !== trackNow) { rubFor = trackNow; paint(T); }
      track = trackNow;
    },
  };
  /** Rubber on the racing line and the wear beside it, from above. red: how much rubber, green and blue: direction of the road. */
  function paint(T) {
    const side = 2048, xs = T.pts.map(p => p[0]), ys = T.pts.map(p => p[1]), x0 = Math.min(...xs) - 200, y0 = Math.min(...ys) - 200, wide = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) + 200, k = side / wide;
    const c = Object.assign(document.createElement('canvas'), { width: side, height: side }).getContext('2d'), off = racingLine(T), n = T.pts.length;
    const dirs = Object.assign(document.createElement('canvas'), { width: side, height: side }).getContext('2d');
    c.lineCap = 'round'; dirs.lineCap = 'butt';
    const p = (i, s) => { const j = i % n; return [(T.pts[j][0] + T.nrm[j][0] * s - x0) * k, (T.pts[j][1] + T.nrm[j][1] * s - y0) * k]; };
    c.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[84, 0.16], [56, 0.2], [34, 0.22]]) for (let i = 0; i < n; i++) {
      const bend = Math.min(1, Math.abs(T.kap?.[i] || 0) * 500), [x, y] = p(i, off[i]), [u, v] = p(i + 1, off[(i + 1) % n]); c.strokeStyle = `rgba(255,0,0,${a * (0.55 + 0.45 * bend)})`; c.lineWidth = Math.max(1, w * k); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
    }
    const half = T.width / 2 + 60; // green: how far across the road, 0 to 1
    for (let i = 0; i < n; i++) { const [ax, ay] = p(i, -half), [bx, by] = p(i, half), [cx, cy] = p(i + 1, half), [dx, dy] = p(i + 1, -half), g = dirs.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, 'rgb(0,0,0)'); g.addColorStop(1, 'rgb(0,255,0)'); dirs.fillStyle = dirs.strokeStyle = g; dirs.lineWidth = 1.2; dirs.beginPath(); dirs.moveTo(ax, ay); dirs.lineTo(bx, by); dirs.lineTo(cx, cy); dirs.lineTo(dx, dy); dirs.closePath(); dirs.fill(); dirs.stroke(); }
    dirs.globalCompositeOperation = 'lighter'; dirs.drawImage(c.canvas, 0, 0);
    const t = new CanvasTexture(dirs.canvas); Object.assign(t, { colorSpace: NoColorSpace, flipY: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
    LAB.uRub.value = t; LAB.uRubAt.value.set(x0, y0, 1 / wide, T.width + 120);
  }
}
