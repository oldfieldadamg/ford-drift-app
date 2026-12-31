// Pictures on the driver's cabin as sharp as with every pixel, though it is drawn with fewer (rebuild.js): the graphics card picks a smaller copy of a picture for a smaller surface, and would take one that has already lost
// what the gathered picture could still show. FINER asks for a larger copy by as much as fewer points are drawn, and by half a step more: gathering many pictures smooths what shimmers.
import { ShaderChunk } from 'three';

export const FINER = { value: 0 }; // steps to larger copies, 0 or less: set by renderer.js for the cabin
ShaderChunk.map_pars_fragment = ShaderChunk.map_pars_fragment.replace('uniform sampler2D map;', 'uniform sampler2D map; uniform float uFiner;'); // stays 0 in materials that do not hand it over
ShaderChunk.map_fragment = ShaderChunk.map_fragment.replace('vMapUv )', 'vMapUv, uFiner )'); // nothing with a comma and a space may be looked for: the build takes such spaces out (app/vite.config.js), and it is not found then
/** Lets a material of the cabin follow it. */
export function finer(material) {
  const was = material.onBeforeCompile;
  material.onBeforeCompile = function (shader, gl) { was.call(this, shader, gl); shader.uniforms.uFiner = FINER; };
  return material;
}

/**
 * What changes on the driver's cabin without moving on the screen as its surface does: a needle, a number, what a mirror shows. The gathered picture knows nothing of it and would let the old one shine through for half a second.
 * Such a material says in the alpha of the small picture how much is new, see GATHER in rebuild.js. LIVELY is 1 only while that picture is drawn, set by renderer.js; on: whether it is drawn at all.
 */
export const LIVELY = { value: 0, on: false };
/** changed: { value: 0 to 1 }, how much of it is new in this picture. was: { value: the texture it had before }, then only the places that differ count. */
export function lively(material, changed, was) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey, mark = '#include <dithering_fragment>';
  material.onBeforeCompile = function (shader, gl) {
    before.call(this, shader, gl);
    Object.assign(shader.uniforms, { uLively: LIVELY, uChanged: changed }, was && { uWas: was });
    shader.fragmentShader = `uniform float uLively, uChanged;${was ? ' uniform sampler2D uWas;' : ''}\n${shader.fragmentShader.replace(mark, `${mark}\n gl_FragColor.a = 1.0 - uLively * uChanged${was ? ' * min(1.0, 4.0 * length(texture2D(uWas, vMapUv, uFiner).rgb - texture2D(map, vMapUv, uFiner).rgb))' : ''};`)}`;
  };
  material.customProgramCacheKey = function () { return `${key.call(this)}, lively ${!!was}`; };
  return material;
}
