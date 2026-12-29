// Mud and dust on the player's car, drawn into the materials it has already: no extra draws. What is dirty is worked out in physics/grime.js, as a small map of the car; here it gets lumps, an edge and a shine from the picture of world/grain.js. Without dirt it costs one comparison.
import { DataTexture, LinearFilter, Matrix4, RGBAFormat, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three';
import { ACROSS } from '../physics/grime.js';
import { grain } from '../world/grain.js';

const EVERY = 0.1, FEW = [0, 1, 2, 3]; // seconds between two new pictures of the map
/** The frame of the car's body from whatever part this is, so that parts, wheels and tyres need nothing of their own. A part whose middle is at a hub is a wheel. */
const HEAD = `#include <common>
uniform mat4 uGrimeFrame; uniform vec4 uGrimeHubs[4]; uniform vec2 uGrimeTreads[4]; uniform float uGrimeOn; varying vec3 vGrimeAt, vGrimeUp; varying vec4 vGrimeHub;`;
const PLACE = `#include <project_vertex>
if (uGrimeOn > 0.5) {
  mat4 toCar = uGrimeFrame * modelMatrix;
#ifdef USE_INSTANCING
  toCar = toCar * instanceMatrix;
#endif
  vGrimeAt = (toCar * vec4(transformed, 1.0)).xyz; vGrimeUp = mat3(toCar) * normal; vGrimeHub = vec4(-1.0);
  for (int i = 0; i < 4; i++) if (distance(toCar[3].xz, uGrimeHubs[i].xy) < 5.0) { vGrimeHub = vec4(uGrimeHubs[i].zw, uGrimeTreads[i]); vGrimeAt = position * length(toCar[0].xyz); vGrimeUp = normal; }
}`;
const LOOK = `
uniform sampler2D uGrimeMap, uGrimeGrain; uniform vec3 uGrimeSize, uGrimeMud, uGrimeDust, uGrimeLight; uniform float uGrimeOn; varying vec3 vGrimeAt, vGrimeUp; varying vec4 vGrimeHub;
float grimeGroove = 1.0, grimeMud = 0.0, grimeDust = 0.0, grimeWet = 0.0, grimeHigh = 0.0;
vec4 grimeMap(float from, float rows, float u, float v) { return texture2D(uGrimeMap, vec2(mix(0.004, 0.996, u), (from + 0.5 + clamp(v, 0.0, 1.0) * (rows - 1.0)) / ${ACROSS.toFixed(1)})); }
vec3 grimeOver(vec3 under) { // works out what lies here, and covers a colour with it
  vec3 at = vGrimeAt, n = normalize(vGrimeUp) * (gl_FrontFacing ? 1.0 : -1.0), a = abs(n);
  vec2 q = a.z > max(a.x, a.y) ? at.xy : a.y > a.x ? at.xz : at.zy; vec2 wide = fwidth(at.xy) + fwidth(at.yz);
  vec4 fine = textureLod(uGrimeGrain, q / 5.3, log2(max(length(wide) * 68.0, 1.0))), big = textureLod(uGrimeGrain, q / 47.0 + 0.3, log2(max(length(wide) * 8.0, 1.0)));
  float mud, dust, wet, rough = 0.5 * fine.g + 0.3 * big.g + 0.2 * big.r;
  if (vGrimeHub.x >= 0.0) {
#ifdef TREAD
    mud = max(vGrimeHub.z * 1.25 - 0.5 * grimeGroove, vGrimeHub.x * 0.7); // first the grooves
#else
    mud = vGrimeHub.x;
#endif
    dust = vGrimeHub.y; wet = vGrimeHub.w;
  } else {
    vec3 on = clamp(at / uGrimeSize + vec3(0.5, 0.0, 0.5), 0.0, 1.0); a *= a; // seen from three sides, as a part faces
    vec4 m = grimeMap(at.z < 0.0 ? 0.0 : 32.0, 32.0, on.x, on.y) * (a.z + (n.y < 0.0 ? a.y : 0.0));
    if (n.y > 0.0) m += grimeMap(64.0, 32.0, on.x, on.z) * a.y;
    m += grimeMap(96.0, 32.0, (n.x < 0.0 ? 0.004 : 0.504) + 0.492 * on.z, on.y) * a.x;
    mud = m.r; dust = m.g * (0.8 + 0.3 * max(n.y, 0.0)); wet = m.b;
  }
  float drops = textureLod(uGrimeGrain, q.yx / 3.1, log2(max(length(wide) * 116.0, 1.0))).g;
  float lumps = smoothstep(0.38, 0.5, mud + (rough - 0.5) * 0.6) * smoothstep(0.02, 0.1, mud);
  grimeMud = max(lumps, smoothstep(0.7, 0.78, drops + min(mud, 0.3) * 0.75) * smoothstep(0.02, 0.1, mud)); grimeWet = wet;
  grimeHigh = (1.0 - smoothstep(0.06, 0.25, length(wide))) * lumps * // from far away it would only glitter
    (0.4 + 0.6 * mud) * (0.6 + 0.8 * rough);
  grimeDust = clamp(dust * (0.72 + 0.5 * big.r), 0.0, 0.88) * (1.0 - 0.7 * wet * step(0.1, mud));
  vec3 mudTone = uGrimeMud * (0.7 + 0.6 * rough) * mix(1.7, 1.0, wet), film = uGrimeMud * 1.1; // dry mud is paler
  under = mix(under, film, 0.4 * smoothstep(0.05, 0.5, mud)); // a thin film around the lumps
  return mix(mix(under, uGrimeDust, grimeDust), mudTone, grimeMud);
}`;
const BUMP = `#include <normal_fragment_maps>
if (grimeMud > 0.0) {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
  normal = normalize(max(abs(det), 1e-9) * normal - sign(det) * clamp(0.16 * dFdx(grimeHigh), -0.8 * length(px), 0.8 * length(px)) * r1 - sign(det) * clamp(0.16 * dFdy(grimeHigh), -0.8 * length(py), 0.8 * length(py)) * r2);
}`;

/** What the materials of one car share. */
export function createGrime() {
  const picture = Object.assign(new DataTexture(new Uint8Array(ACROSS * ACROSS * 4), ACROSS, ACROSS, RGBAFormat, UnsignedByteType), { magFilter: LinearFilter, minFilter: LinearFilter, generateMipmaps: false });
  const uniforms = {
    uGrimeFrame: { value: new Matrix4() }, uGrimeHubs: { value: FEW.map(() => new Vector4(1e6, 1e6, 0, 0)) }, uGrimeTreads: { value: FEW.map(() => new Vector2()) }, uGrimeOn: { value: 0 },
    uGrimeMap: { value: picture }, uGrimeGrain: { value: null }, uGrimeSize: { value: new Vector3(1, 1, 1) }, uGrimeMud: { value: new Vector3() }, uGrimeDust: { value: new Vector3() }, uGrimeLight: { value: new Vector3(1, 1, 1) },
  };
  let from, since = 0;
  return {
    uniforms,
    /** Into a shader of three.js. lit: false for lamps, which shine by themselves. */
    into(shader, lit = true) {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', HEAD).replace('#include <project_vertex>', PLACE);
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${LOOK}\nvoid main() {`)
        .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>\nif (uGrimeOn > 0.5) {
#ifdef TREAD
  grimeGroove = tread.a * tread.b;
#endif
  ${lit ? 'diffuseColor.rgb = grimeOver(diffuseColor.rgb);' : 'vec3 bare = diffuseColor.rgb; grimeOver(bare); diffuseColor.rgb = mix(mix(bare, uGrimeDust * uGrimeLight, 0.7 * grimeDust), uGrimeMud * uGrimeLight, grimeMud);'}
}`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nfloat grimeHides = max(grimeMud, 0.9 * grimeDust);\nroughnessFactor = mix(mix(roughnessFactor, 0.95, grimeDust), mix(0.95, 0.32, grimeWet), grimeMud); metalnessFactor *= 1.0 - grimeHides;')
        .replace('#include <normal_fragment_maps>', BUMP)
        .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\n{ float matt = mix(1.0, min(1.0, 0.45 / envMapIntensity), grimeHides); irradiance *= matt; radiance *= matt; }\n#endif') // glass mirrors the sky much more than paint, mud on it does not
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1.0 - grimeHides;\n#endif\nmaterial.specularColorBlended = mix(material.specularColorBlended, vec3(0.03), grimeHides); material.specularF90 = mix(material.specularF90, 0.3, grimeHides);');
    },
    /** Once per picture. grime: c.grime from physics/grime.js, or nothing for a clean car. inner: what the body hangs in. wheels: [{ x, z, of }] of the car. middle: how far in front of the body's own middle that of the map is. */
    update(grime, inner, wheels, dt, middle = 0) {
      uniforms.uGrimeOn.value = grime?.any ? 1 : 0;
      since += dt;
      if (!grime?.any) return;
      inner.updateWorldMatrix(true, false);
      uniforms.uGrimeFrame.value.copy(inner.matrixWorld).invert();
      uniforms.uGrimeFrame.value.elements[12] -= middle;
      uniforms.uGrimeGrain.value ||= grain();
      uniforms.uGrimeSize.value.set(...grime.size);
      for (const [to, rgb] of [[uniforms.uGrimeMud, grime.mud], [uniforms.uGrimeDust, grime.dust]]) to.value.set(...rgb.map(v => v ** 2.2));
      for (const w of wheels) { const g = grime.wheels[w.of]; uniforms.uGrimeHubs.value[w.of].set(w.x - middle, w.z, g.mud, g.dust); uniforms.uGrimeTreads.value[w.of].set(g.tread, g.wet); }
      if (from === grime && !(grime.fresh && since > EVERY)) return;
      picture.image.data = grime.data;
      picture.needsUpdate = true;
      grime.fresh = false; from = grime; since = 0;
    },
    light({ ambSky, sunCol }) { uniforms.uGrimeLight.value.set(...FEW.slice(1).map((_, i) => ambSky[i] * 1.05 + sunCol[i] * 0.55)); },
  };
}
