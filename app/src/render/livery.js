// The livery of a car whose model brings its bodywork and its logos as one picture (so far the F1 car): real pictures under the same lacquer as other cars' paint. Loaded with such a car (core/load.js).
// Its model's meta says livery: true. Points of material LIVERY are bodywork: alpha 0.04 to 0.39 of the picture is the player's own paint, from dark to bright (the pattern in it), 1 is what is printed there.
// Points of material LOGO lie on top of it, a hair in front of the panels, and alpha is how much of the logo there is. tools/rb22-picture.py makes both.
import { MeshPhysicalMaterial } from 'three';

export const LIVERY = 13, LOGO = 14; // after the numbers in materials.js

const BODYWORK = `{
  vec4 printed = texture2D(map, vMapUv);
  float ink = smoothstep(0.42, 0.95, printed.a), bright = clamp((printed.a - 0.04) / 0.35, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb * (0.35 + 0.65 * bright), printed.rgb, ink);
}`;
const LOGOS = `{
  vec4 printed = texture2D(map, vMapUv);
  diffuseColor = vec4(printed.rgb, clamp((printed.a - 0.05) / 0.9, 0.0, 1.0));
}`;

/** The material of this number for a model with a livery, or nothing. kinds: from carMaterials(). map: the model's picture. */
export function liveryOf(k, kinds, map) {
  if (k === LIVERY) return kinds.special('livery', MeshPhysicalMaterial, { map }, BODYWORK);
  if (k === LOGO) return kinds.special('logo', MeshPhysicalMaterial, { map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, LOGOS);
}
