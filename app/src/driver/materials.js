// What the driver is made of: cloth, suede and rubber of suit, gloves and shoes, the helmet's lacquer over its paint, its visor and trim.
// All are the game's own materials for cars (render/materials.js) with a few lines added, so that light, shade and mist are the same.
import { Color, Vector4 } from 'three';
import { FINER, lively } from '../render/finer.js';

// Each color's share of a dot, drawn with a sharp edge at any distance: the picture holds soft slopes, and here the largest share wins within the width of a dot.
const SHARES = `
uniform sampler2D uPaint; uniform vec3 uColors[3]; varying vec2 vPlace; vec4 shares;
vec4 sharesAt(vec2 at) {
  vec3 p = texture2D(uPaint, at).rgb; vec4 s = vec4(max(0.0, 1.0 - p.r - p.g - p.b), p);
  float top = max(max(s.x, s.y), max(s.z, s.w)), wide = clamp(max(length(fwidth(at * vec2(textureSize(uPaint, 0)))) * 0.35, 0.08), 0.08, 1.0);
  s = clamp((s - top) / wide + 1.0, 0.0, 1.0);
  return s / (s.x + s.y + s.z + s.w);
}`;
const PLACE = shader => { shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = uv;'); };
// The relief's directions on the surface, from how the place in the picture changes over the screen: no tangents in the file, and a mirrored glove comes out right.
const RELIEF = strength => `
{
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 st0 = dFdx(vPlace), st1 = dFdy(vPlace);
  vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), t = q1p * st0.x + q0p * st1.x, b = q1p * st0.y + q0p * st1.y;
  float big = max(dot(t, t), dot(b, b)), k = big == 0.0 ? 0.0 : inversesqrt(big);
  vec2 lean = clamp((relief.rg * 2.0 - 1.0) * vec2(1.0, -1.0) * ${strength}, -0.9, 0.9);
  normal = normalize(normal * sqrt(max(0.05, 1.0 - dot(lean, lean))) + (t * lean.x + b * lean.y) * k);
}`;
const clone = (from, name, options, change) => {
  const own = from.clone();
  Object.assign(own, options);
  own.onBeforeCompile = (shader, renderer) => { from.onBeforeCompile(shader, renderer); change?.(shader); };
  own.customProgramCacheKey = () => `${from.customProgramCacheKey()}, ${name}`;
  Object.defineProperty(own, 'envMap', { get: () => from.envMap, set() {} }); // the sky can change
  return own;
};
const colorsOf = () => ({ value: [new Color(), new Color(), new Color()] });
/** Cloth throws back at most 78% of the light. */
const dye = (to, list, most = 0.78) => list.forEach((c, i) => to.value[i].set(c).multiplyScalar(most));

/**
 * Suit, gloves or shoes. feel: how rough the cloth, the printed second and third color and the black parts are; nap: how much light its hairs catch at a flat angle. cabin: in a car, where less light gets the lower it is. changed: { value } for the driver's own view, see lively() in finer.js.
 * uv set: setColors([hex, hex, hex]), paint(texture), relief(texture).
 */
export function clothFor(kinds, name, { rough = [0.86, 0.8, 0.8, 0.9], nap = 0.6, cabin = false, changed } = {}) {
  const uniforms = { uPaint: { value: null }, uRelief: { value: null }, uColors: colorsOf(), uRough: { value: new Vector4(...rough) }, uNap: { value: nap }, uCabin: { value: cabin ? 0.72 : 0 }, uCloser: FINER };
  const m = clone(kinds[0], 'driver-cloth', { vertexColors: false, envMapIntensity: 0.55 }, shader => {
    Object.assign(shader.uniforms, uniforms);
    PLACE(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHigh;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvHigh = transformed.y;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${SHARES}\nuniform sampler2D uRelief; uniform vec4 uRough; uniform float uNap, uCabin, uCloser; varying float vHigh; vec3 relief;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nshares = sharesAt(vPlace); relief = texture2D(uRelief, vPlace, uCloser).rgb;\ndiffuseColor.rgb = shares.x * uColors[0] + shares.y * uColors[1] + shares.z * uColors[2] + shares.w * vec3(0.0085, 0.0085, 0.01);\ndiffuseColor.rgb /= 1.0 + 0.55 * dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); // no cloth is as white as paint')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = dot(shares, uRough);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${RELIEF('1.15')}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
{
  float open = relief.b * (1.0 - uCabin * (1.0 - smoothstep(7.5, 12.0, vHigh))), hairs = uNap * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
  reflectedLight.indirectDiffuse *= open * (1.0 + hairs); reflectedLight.directDiffuse *= mix(0.55, 1.0, open) * (1.0 + 0.6 * hairs);
  reflectedLight.indirectSpecular *= open * open; reflectedLight.directSpecular *= open;
}`);
  });
  if (changed) lively(m, changed);
  return Object.assign(m, { userData: { name, dye: list => dye(uniforms.uColors, list), paint: t => { uniforms.uPaint.value = t; }, relief: t => { uniforms.uRelief.value = t; } } });
}

/** The helmet's materials: { shell, trim, visor, strip, dress({ colors, visor }), paint(texture), surface(texture) }. */
export function helmetFor(kinds) {
  const uniforms = { uPaint: { value: null }, uRelief: { value: null }, uColors: colorsOf() };
  const shell = clone(kinds.trim, 'driver-shell', { roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.6 }, shader => {
    Object.assign(shader.uniforms, uniforms);
    PLACE(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>${SHARES}\nuniform sampler2D uRelief; vec3 relief;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nshares = sharesAt(vPlace); relief = texture2D(uRelief, vPlace).rgb;\ndiffuseColor.rgb = shares.x * uColors[0] + shares.y * uColors[1] + shares.z * uColors[2] + shares.w * vec3(0.045, 0.045, 0.05);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${RELIEF('1.0')}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= relief.b; reflectedLight.directDiffuse *= mix(0.6, 1.0, relief.b); reflectedLight.indirectSpecular *= relief.b;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= smoothstep(0.2, 0.8, relief.b);\n#endif');
  });
  const ROUGH = [0.3, 0.55, 0.25, 0.95, 0.35, 0.48, 0.05, 0.6], METAL = 2; // by driver.json's kinds
  const trim = clone(kinds[0], 'driver-trim', { vertexColors: true, envMapIntensity: 0.6 }, shader => {
    shader.uniforms.uTrim = { value: ROUGH };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float sort, dim; flat varying int vSort; varying float vDim;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSort = int(sort + 0.5); vDim = dim;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nflat varying int vSort; varying float vDim; uniform float uTrim[8];')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = uTrim[vSort];').replace('#include <metalnessmap_fragment>', `float metalnessFactor = vSort == ${METAL} ? 1.0 : 0.0;`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vDim; reflectedLight.directDiffuse *= mix(0.35, 1.0, vDim); reflectedLight.indirectSpecular *= vDim; reflectedLight.directSpecular *= vDim;');
  });
  // What the visor mirrors is added to what is seen through it, never thinned out by how clear it is.
  const visor = clone(kinds.trim, 'driver-visor', { roughness: 0.04, clearcoat: 0, envMapIntensity: 1.1, transparent: true, premultipliedAlpha: true, depthWrite: false, forceSinglePass: true, specularIntensity: 1, specularColor: new Color(1, 1, 1), ior: 1.6 }, shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(totalDiffuse * diffuseColor.a + totalSpecular, clamp(diffuseColor.a + dot(totalSpecular, vec3(0.3, 0.6, 0.1)), 0.0, 1.0));').replace('#include <premultiplied_alpha_fragment>', '');
  });
  const strip = clone(kinds[0], 'driver-strip', { vertexColors: false, roughness: 0.3 });
  strip.color.setRGB(0.012, 0.012, 0.014);
  return {
    shell, trim, visor, strip,
    dress(colors, [, , glass, hides, mirrors, strongly]) {
      dye(uniforms.uColors, colors, 0.85);
      visor.color.set(glass); visor.opacity = hides; visor.specularColor.set(mirrors); visor.ior = strongly > 1 ? 2.333 : 1.6; visor.specularIntensity = 1;
      visor.envMapIntensity = strongly > 1 ? 3 : 1.1;
    },
    paint(t) { uniforms.uPaint.value = t; }, surface(t) { uniforms.uRelief.value = t; },
    dispose() { for (const m of [shell, trim, visor, strip]) m.dispose(); },
  };
}
