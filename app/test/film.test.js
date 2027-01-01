// The film look (docs/film-look.md): colours, the two sides of an evening sky, beams in mist and rain, and the discs of fast wheels.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BoxGeometry, BufferAttribute, Group, Matrix4, MeshStandardMaterial, RingGeometry, ShaderChunk } from 'three';
import { exposureFor, GRADE, MOODS } from '../src/render/grade.js';
import { METAL, PLAIN } from '../src/render/materials.js';
import { blurOf, createSpin, spinFace } from '../src/render/spin.js';
import { AIR_FOG, AIR_HEAD, beamsIn, METRE, mistOf } from '../src/world/air.js';
import { lampPower, skyFor } from '../src/world/weather.js';
import { SETTINGS, valueOf } from '../src/ui/settings-list.js';
import { HELP } from '../src/ui/settings-help.js';
import { THEMES } from '../src/world/themes.js';
import config from '../vite.config.js';

test('the tone curve really lands in the shaders of three.js, also as the build writes it', () => {
  assert.ok(ShaderChunk.tonemapping_pars_fragment.includes(GRADE));
  assert.equal(ShaderChunk.tonemapping_pars_fragment.match(/CustomToneMapping/g).length, 1);
  const { transform } = config({ mode: 'production' }).plugins.flat().find(p => p.name === 'shaders'), built = transform(`x = \`${GRADE}\`;`, '/app/src/render/grade.js').code;
  assert.match(built, /vec3 CustomToneMapping\(vec3 color\)/);
});

test('one number holds the time of day and how much of the look', () => {
  for (const [i, tod] of Object.keys(MOODS).entries()) for (const much of [0, 0.5, 1]) {
    const e = exposureFor(tod, much);
    assert.deepEqual([Math.floor(e), (e - Math.floor(e)) * 2], [i, much]);
  }
  assert.equal(exposureFor(undefined, 0), 0);
});

test('Film colors is a switch with help, on unless the player turns it off', () => {
  const s = SETTINGS.find(x => x.key === 'film');
  assert.deepEqual([valueOf({}, s), valueOf({ film: false }, s), !!HELP.film], [true, false, true]);
});

test('only a low sun has two sides of the sky, the brighter one below it', () => {
  const sum = c => c.reduce((a, b) => a + b), theme = Object.values(THEMES)[0];
  for (const tod of ['day', 'night']) for (const sky of ['clear', 'overcast', 'rain']) assert.equal(skyFor(theme, { sky, tod }).sides, undefined, `${tod} ${sky}`);
  for (const tod of ['golden', 'dusk']) {
    const [clear, grey, rain] = ['clear', 'overcast', 'rain'].map(sky => skyFor(theme, { sky, tod }).sides);
    assert.deepEqual([clear.much, rain.much], [1, 0]); assert.ok(grey.much > 0 && grey.much < 0.5);
    for (const [away, toward] of [clear.sky, clear.fog]) { assert.ok(sum(toward) > sum(away)); assert.ok(toward[0] > toward[2] && away[2] >= away[0]); }
  }
  for (const text of ['uHazeAway', 'uHazeToward', 'uSunSide', 'hazeAt']) assert.ok(AIR_HEAD.includes(text));
  assert.match(AIR_FOG, /hazeAt\(way, fogColor\)/);
});

test('beams show in rain and in mist, not by day and not in clear air', () => {
  const thick = mistOf({ low: 0, high: 5 * METRE }, { sky: 'clear', tod: 'dusk' })[0];
  assert.equal(beamsIn(0, thick, true), 0);
  assert.equal(beamsIn(1, 0, false), 0);
  assert.ok(beamsIn(1, thick, false) > 0.02 && beamsIn(1, thick, false) < beamsIn(1, thick, true));
  assert.ok(beamsIn(1, 1, true) <= 1);
  assert.ok(beamsIn(lampPower({ sky: 'rain', tod: 'day' }), 1, true) < 0.1);
});

test('spokes blur from about 20 mph on and are gone at about 55', () => {
  const at = mph => blurOf(mph / 0.22 / 3.74);
  assert.deepEqual([at(0), at(20), at(-70), at(70)], [0, 0, 1, 1]);
  assert.ok(at(40) > 0.1 && at(40) < 0.9);
});

const spokes = (() => { const g = new BoxGeometry(5, 0.6, 0.4); g.setAttribute('shut', new BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(100), 1)); return g; })();
const source = (at = 0) => [{ geometry: spokes, materials: Array(6).fill(new MeshStandardMaterial({ color: 0xffffff, metalness: 1 })), matrix: new Matrix4().makeTranslation(0, 0, at) }];

test('the disc is the average of spokes and gaps, ring by ring, and lies just outside them', () => {
  for (const side of [1, -1]) {
    const { geometry, deep, metal } = spinFace(source(side), 2.5, side), at = geometry.getAttribute('position'), tone = geometry.getAttribute('color'), shut = geometry.getAttribute('shut'), all = Array.from({ length: at.count }, (_, i) => i);
    assert.ok(all.every(i => [at.getX(i), at.getY(i), at.getZ(i), tone.getX(i), shut.getX(i)].every(Number.isFinite)));
    assert.ok(all.every(i => at.getZ(i) * side > 1.2 - 1e-4 && at.getZ(i) * side < 1.3));
    assert.ok(tone.getX(0) > 0.8, 'the hub is all metal');
    const rim = all.filter(i => Math.hypot(at.getX(i), at.getY(i)) > 2.2), share = tone.getX(rim[0]); // two spokes 0.6 wide on a ring of 2.4 to 2.5
    assert.ok(share > 0.04 && share < 0.16, `${share}`);
    assert.ok(shut.getX(rim[0]) > shut.getX(0), 'gaps are dark');
    assert.ok(deep > 0 && metal > 0.9);
    // all triangles face outwards
    const index = geometry.getIndex();
    for (let t = 0; t < index.count; t += 3) { const [a, b, c] = [0, 1, 2].map(n => index.getX(t + n)), turn = (at.getX(b) - at.getX(a)) * (at.getY(c) - at.getY(a)) - (at.getX(c) - at.getX(a)) * (at.getY(b) - at.getY(a)); assert.ok(turn > -1e-4, `${t}`); }
  }
});

test('a wheel without a shape gets no disc, and the others come and go with the speed', () => {
  const group = new Group(), kinds = { [METAL]: new MeshStandardMaterial(), [PLAIN]: new MeshStandardMaterial() };
  const spin = createSpin([{ group, side: 1, radius: 2.5, sources: () => source() }, { group, side: 1, radius: 2.5, sources: () => [] }], kinds);
  spin.make(); assert.equal(spin.ready, false); spin.make(); assert.equal(spin.ready, true);
  const [disc] = spin.faces; assert.deepEqual([spin.faces.length, spin.faces[1], disc.material], [2, undefined, kinds[METAL]]);
  spin.turn(0, 10, true); assert.equal(disc.visible, false);
  spin.turn(0, 50, true); assert.ok(disc.visible && disc.position.z < 0);
  spin.turn(0, -90, true); assert.ok(disc.visible && Math.abs(disc.position.z) < 1e-9);
  spin.turn(0, 90, false); assert.equal(disc.visible, false);
  spin.turn(0, 90, true, [0, 0, 20]); assert.equal(disc.visible, true);
  spin.turn(0, 90, true, [20, 0, -1]); assert.equal(disc.visible, false, 'seen from behind');
  spin.turn(1, 90, true);
  spin.dispose(); assert.equal(group.children.length, 0);
});

test('a lip that is the same all round keeps its own look, outside the disc', () => {
  const lip = { geometry: new RingGeometry(1.6, 2.5, 64), materials: [new MeshStandardMaterial()], matrix: new Matrix4().makeTranslation(0, 0, 0.5) }, short = { geometry: new BoxGeometry(3.2, 0.6, 0.4), materials: Array(6).fill(new MeshStandardMaterial()), matrix: new Matrix4() };
  const reach = made => { const at = made.geometry.getAttribute('position'); return Math.max(...Array.from({ length: at.count }, (_, i) => Math.hypot(at.getX(i), at.getY(i)))); };
  const r = reach(spinFace([lip, short], 2.5, 1));
  assert.ok(r > 1.5 && r < 1.95, `${r}`);
  assert.ok(reach(spinFace(source(), 2.5, 1)) > 2.4);
});
