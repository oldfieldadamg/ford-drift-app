// The driver's cabin in the small picture (render/finer.js, rebuild.js): its pictures are taken from larger copies, and what changes on it without moving says so.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, ShaderChunk } from 'three';
import { boxOf } from '../src/cockpit/cockpit.js';
import { createDigits } from '../src/cockpit/digits.js';
import { createGauges, reading } from '../src/cockpit/gauges.js';
import { FINER, finer, likeCanvas, LIVELY, lively, SHOWS_CANVAS } from '../src/render/finer.js';
import config from '../vite.config.js';

const compiled = material => { const shader = { uniforms: {}, fragmentShader: 'void main() {\n#include <dithering_fragment>\n}' }; material.onBeforeCompile(shader); return shader; };
const pen = () => new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 1 }) : /^create/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true }), paper = () => ({ width: 1, height: 1, getContext: pen });

test('pictures in the cabin are read with the offset', () => {
  assert.match(ShaderChunk.map_fragment, /texture2D\( map, vMapUv, uFiner \)/);
  assert.match(ShaderChunk.map_pars_fragment, /uniform float uFiner;/);
  assert.equal(compiled(finer(new MeshBasicMaterial())).uniforms.uFiner, FINER);
});

test('nothing is looked for in three.js that the build writes differently', () => { // it takes spaces out of the texts in these files, and a swap that finds nothing says nothing
  const { transform } = config({ mode: 'production' }).plugins.flat().find(p => p.name === 'shaders'), lost = [];
  for (const folder of ['render', 'world']) {
    for (const name of fs.readdirSync(new URL(`../src/${folder}/`, import.meta.url)).filter(f => f.endsWith('.js'))) {
      const text = fs.readFileSync(new URL(`../src/${folder}/${name}`, import.meta.url), 'utf8');
      for (const [, , wanted] of text.matchAll(/\bShaderChunk\.\w+\.replace\((['`])(.*?)\1,/g)) if (transform(wanted, `/app/src/${folder}/${name}`).code !== wanted) lost.push(`${folder}/${name}: ${wanted}`);
    }
  }
  assert.deepEqual(lost, ['render/renderer.js: vec3 CustomToneMapping( vec3 color ) { return color; }']); // the tone curve: no released game has had it, and with it every track looks different, so that is Adam's to decide
});

test('what changes marks the alpha, with the texture before where there is one', () => {
  const changed = { value: 0.5 }, was = { value: null }, all = compiled(lively(finer(new MeshBasicMaterial()), changed)), some = compiled(lively(finer(new MeshBasicMaterial()), changed, was));
  assert.deepEqual([all.uniforms.uLively, all.uniforms.uChanged, all.uniforms.uFiner, some.uniforms.uWas], [LIVELY, changed, FINER, was]);
  assert.match(all.fragmentShader, /gl_FragColor\.a = 1\.0 - uLively \* uChanged;/);
  assert.match(some.fragmentShader, /uWas, vMapUv/);
  assert.notEqual(lively(new MeshBasicMaterial(), changed).customProgramCacheKey(), lively(new MeshBasicMaterial(), changed, was).customProgramCacheKey()); // else three.js gives both the same shader
  assert.equal(LIVELY.value, 0); // the canvas keeps its alpha
});

test('pictures of mirrors take the shaders of the canvas', () => { // see likeCanvas(): otherwise a mirror that comes into view makes 20 shaders at once
  const p = likeCanvas(4, 4), three = fs.readFileSync(new URL('../../node_modules/three/build/three.module.js', import.meta.url), 'utf8');
  assert.deepEqual([p.isXRRenderTarget, p.texture.colorSpace, p.texture.internalFormat], [true, 'srgb', 'RGBA8']);
  for (const rule of ['outputColorSpace: ( currentRenderTarget === null ) ? renderer.outputColorSpace : ( currentRenderTarget.isXRRenderTarget === true ? currentRenderTarget.texture.colorSpace', 'if ( currentRenderTarget === null || currentRenderTarget.isXRRenderTarget === true ) {', 'DECODE_VIDEO_TEXTURE']) assert.ok(three.includes(rule), `another three.js: ${rule}`);
  assert.equal(SHOWS_CANVAS.toneMapped, false);
});

test('dials: the picture before stays beside the new one, and only the first picture with it counts as new', () => {
  const g = createGauges(paper), { material } = g.mesh, { uChanged, uWas } = compiled(material).uniforms, at = rpm => reading({ rpm, red: 7000 }, 30, '2');
  try {
    LIVELY.on = true;
    assert.equal(g.show(at(2000), 1), true);
    const before = material.map;
    assert.equal(g.show(at(5000), 1), true);
    assert.deepEqual([uChanged.value, uWas.value === before, material.map === before], [1, true, false]);
    assert.equal(g.show(at(5000), 1), false);
    assert.equal(uChanged.value, 0);
    LIVELY.on = false;
    const only = material.map;
    g.show(at(3000), 1); g.show(at(6000), 1);
    assert.deepEqual([uChanged.value, material.map === only], [0, true]);
    LIVELY.on = true;
    g.show(at(1000), 1);
    assert.deepEqual([uChanged.value, uWas.value === only, material.map === only], [1, true, false]); // also the first change after it is switched on
  } finally { LIVELY.on = false; }
});

test('lit digits count as new only in the first picture that shows them', () => {
  const d = createDigits(), { uChanged } = compiled(d.mesh.material).uniforms, seen = words => { d.clear(); d.text(words, 0, 0, 0, 1, 'white'); d.mesh.onBeforeRender(); return uChanged.value; };
  assert.deepEqual(['12', '12', '13', '13', '31', '31'].map(seen), [1, 0, 1, 0, 1, 0]);
});

test('the box around the steering wheel holds all of its parts', () => {
  const wheel = new Group(), rim = new Mesh(new BoxGeometry(2, 2, 2)), hub = new Group(), knob = new Mesh(new BoxGeometry(1, 1, 1));
  wheel.position.set(50, 0, 0); hub.position.set(0, 3, 0); knob.position.set(0, 0, 4); hub.add(knob); wheel.add(rim, hub);
  const { min, max } = boxOf(wheel); // in its own directions, not where it is
  assert.deepEqual([min.toArray(), max.toArray()], [[-1, -1, -1], [1, 3.5, 4.5]]);
});
