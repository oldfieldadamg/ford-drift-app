// The crowd in the distance: flat pictures of the very people that sit and stand there, made once when a track is opened. A full grandstand is one draw with two triangles for each person; whoever is near is drawn as a real shape by crowd.js.
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OrthographicCamera, Vector3 } from 'three';
import { METRE } from '../world/build/people.js';
import { LOOK, NORMAL } from './shader.js';

const WIDTH = 1.3, LOW = -0.15, HIGH = 2.125, CELL = [88, 154], ACROSS = 16, EDGE = 0.035; // metres and pixels of one picture, how much of it is left out at each side, where the next one shines through from far away, and how many stand beside each other
// Two quiet pictures and two excited ones of everybody: [movement, how far into it].
const POSES = { sit: [['sit', 0.2], ['sitlook', 0.5], ['sitclap', 0.3], ['sitcheer', 0.45]], stand: [['idle', 0.2], ['folded', 0.5], ['clap', 0.3], ['cheer1', 0.45]] };
// Whoever has an umbrella: two for dry weather and two for rain.
const RAIN = { sit: [['sit', 0.2], ['sitlook', 0.5], ['sitbrolly', 0.2], ['sitbrolly', 0.7]], stand: [['idle', 0.2], ['folded', 0.5], ['brolly', 0.2], ['brolly', 0.7]] };

const HEAD = `
attribute vec4 spot, look; // place and yaw; which of the people, luck, keen (from 2 on: has an umbrella), size (below 0: the other way round)
attribute float shown;
uniform float uDown, uWet;
varying vec2 vSkin; varying float vHigh;
vec3 personAt; float personFlash;
float luck(float a, float b) { return fract(sin(a * 127.1 + b * 11.7) * 43758.5453); }
`;
// It turns towards the camera, but not all the way.
const MOVES = `#include <beginnormal_vertex>
{
 vec2 away = uCar.xz - spot.xz, eye = cameraPosition.xz - spot.xz; float far = length(away), stir = max(uMood * (1.0 - smoothstep(250.0, 1100.0, far)), 0.62 * uPace * (1.0 - smoothstep(260.0, 620.0, far)));
 float cheers = look.z > 1.5 ? step(0.5, uWet) : step(look.z, stir), beat = floor(uTime * mix(0.14, 3.4, look.z > 1.5 ? 0.0 : cheers) + look.y * 57.0), side = atan(-eye.y, eye.x) - spot.w; side = mod(side + 3.14159, 6.28319) - 3.14159;
 vec2 on = (position.xy - vec2(0.0, 0.5)) * ${(1 - 2 * EDGE).toFixed(3)} + vec2(0.0, 0.5); float a = spot.w + clamp(side, -0.9, 0.9), size = abs(look.w) * ${METRE.toFixed(1)}; vec2 at = vec2(look.x * 4.0 + cheers * 2.0 + step(0.5, luck(look.y, beat)), 0.0); at = vec2(mod(at.x, ${ACROSS}.0), floor(at.x / ${ACROSS}.0));
 personAt = spot.xyz + shown * size * (vec3(-sin(a), 0.0, -cos(a)) * on.x * ${WIDTH.toFixed(2)} + vec3(cos(a) * 0.1, mix(${LOW.toFixed(3)}, ${HIGH.toFixed(3)}, on.y), -sin(a) * 0.1));
 vSkin = vec2((at.x + 0.5 + sign(look.w) * on.x) / ${ACROSS}.0, (at.y + on.y) / uDown); vHigh = on.y;
 objectNormal = normalize(vec3(cos(a), 0.6, -sin(a))); personFlash = 0.0;
}`;
const COLOUR = `
wetness = goo = 0.0; kind = 5.0;
{ vec4 seen = texture2D(uSheet, vSkin); if (seen.a < 0.4) discard; diffuseColor.rgb = seen.rgb * seen.rgb / max(seen.a * seen.a, 0.2) * mix(0.55, 1.0, smoothstep(0.08, 0.42, vHigh)); }
`;

/** Takes the pictures. mesh: that of crowd.js with everybody in it. looks: [{ place: { x, y, z, yaw, size }, seated, show(on) }], uPose: what holds them still. Returns { target, down }. */
export async function takePictures(renderer, mesh, looks, uPose, poseOf) {
  const down = Math.ceil(looks.length * 4 / ACROSS), camera = new OrthographicCamera(-WIDTH / 2, WIDTH / 2, HIGH, LOW, 0.1, 200), eye = new Vector3();
  const target = await renderer.sheet(mesh, camera, { count: looks.length * 4, across: ACROSS, wide: CELL[0], high: CELL[1] }, k => {
    const { place: p, seated, show } = looks[k >> 2], s = p.size * METRE, [move, share] = (p.brolly ? RAIN : POSES)[seated ? 'sit' : 'stand'][k & 3];
    if (!(k & 3)) { looks[(k >> 2) - 1]?.show(false); show(true); }
    uPose.value.set(...poseOf(move, share), k & 2 ? 0.8 : 0);
    eye.set(p.x + Math.cos(p.yaw) * 6 * METRE, p.y, p.z - Math.sin(p.yaw) * 6 * METRE);
    camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(p.x, p.y, p.z);
    Object.assign(camera, { left: -WIDTH / 2 * s, right: WIDTH / 2 * s, top: HIGH * s, bottom: LOW * s }); camera.updateProjectionMatrix();
  });
  looks.at(-1).show(false); uPose.value.set(0, 0, 0, 0);
  return { target, down };
}

/** list: [{ p, look: which of the pictures }]. Returns { mesh, show(i, on), done() after some have changed, dispose }. */
export function createCards(surfaces, { target, down }, list) {
  const g = new InstancedBufferGeometry(), n = list.length, spot = new Float32Array(n * 4), look = new Float32Array(n * 4), shown = new Uint8Array(n).fill(1);
  list.forEach(({ p, look: k }, i) => { spot.set([p.x, p.y, p.z, p.yaw], i * 4); look.set([k, p.phase, p.brolly ? 2 : p.keen, p.size * (p.phase * 91 % 1 < 0.5 ? -1 : 1)], i * 4); });
  g.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(12), 3)).setIndex([0, 1, 2, 0, 2, 3]);
  const now = new InstancedBufferAttribute(shown, 1).setUsage(DynamicDrawUsage);
  g.setAttribute('spot', new InstancedBufferAttribute(spot, 4)).setAttribute('look', new InstancedBufferAttribute(look, 4)).setAttribute('shown', now);
  g.instanceCount = n;
  const material = surfaces.people({ key: 'cards', place: 'transformed', uniforms: { uSheet: { value: target.texture }, uDown: { value: down } }, HEAD, MOVES, LOOK: 'uniform sampler2D uSheet; varying vec2 vSkin; varying float vHigh;', COLOUR, NORMAL }), mesh = new Mesh(g, material);
  mesh.frustumCulled = mesh.matrixAutoUpdate = false;
  return { mesh, show(i, on) { shown[i] = on ? 1 : 0; }, done() { now.needsUpdate = true; }, dispose() { g.dispose(); material.dispose(); target.dispose(); } };
}
