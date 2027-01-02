// A photo studio for wheels: on a car of the game, or one alone, drawn with the game's own code and materials. Used by look.mjs.
import { ACESFilmicToneMapping, AmbientLight, BackSide, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer } from 'three';
import { LOOK_DEF, REAL_WHEELS, WFINS } from '/app/src/physics/car-data.js';
import { createCar } from '/app/src/render/car.js';
import { carMaterials } from '/app/src/render/materials.js';
import { mounting, volkMaterials, volkWheel } from '/app/src/render/wheels/volk.js';
import { createStillShade } from '/app/src/world/still-shade.js';
import { sizesOf } from '/app/src/physics/tyre-size.js';
import { dressedAt } from '/app/src/physics/wheel-catalog.js';
import { lipsOf } from '/app/src/physics/wheel-look.js';

const canvas = document.getElementById('c'), renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
Object.assign(renderer, { toneMapping: ACESFilmicToneMapping, toneMappingExposure: 0.85 }); Object.assign(renderer.shadowMap, { enabled: true, type: PCFShadowMap });
createStillShade(renderer);
/** What is mirrored. studio: white with dark edges and a few lamps, as makers take their photos; else a sky over a road with dark trees along the horizon. */
function surroundings(studio) {
  const sky = new Scene();
  sky.add(new Mesh(new SphereGeometry(50, 64, 48), new ShaderMaterial({ side: BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: studio ? 'varying vec3 d; float box(vec2 p, vec2 at, vec2 half_){ vec2 q = abs(p - at) - half_; return 1.0 - smoothstep(-0.08, 0.08, max(q.x, q.y)); } void main(){ vec3 n = normalize(d); vec2 p = vec2(atan(n.x, n.z), asin(n.y)); float v = mix(0.12, 0.42, 0.5 + 0.5 * sin(n.y * 7.0 + 0.6 * sin(p.x * 2.0))); v += 1.25 * box(p, vec2(-0.95, 0.15), vec2(0.5, 0.62)) + 0.95 * box(p, vec2(1.05, 0.2), vec2(0.36, 0.7)) + 1.5 * smoothstep(0.72, 0.9, n.y) + 0.45 * box(p, vec2(0.1, -0.75), vec2(0.7, 0.16)) + 0.7 * box(p, vec2(0.1, -0.16), vec2(0.5, 0.05)); gl_FragColor = vec4(vec3(v), 1.); }'
      : 'varying vec3 d; void main(){ vec3 n = normalize(d); float h = n.y, a = atan(n.x, n.z), t = 0.07 + 0.05 * sin(a * 9.0) * sin(a * 23.0); vec3 c = h > t ? mix(vec3(.78,.86,.95), vec3(.16,.36,.78), pow(max(h, 0.0),.55)) : h > 0.0 ? vec3(.05,.09,.04) : mix(vec3(.30,.30,.29), vec3(.16), -h); gl_FragColor = vec4(c, 1.); }' })));
  const lamp = (x, y, z, r, b) => { const m = new Mesh(new SphereGeometry(r, 16, 12), new MeshBasicMaterial({ color: new Color(b, b, b) })); m.position.set(x, y, z); sky.add(m); };
  if (studio) { lamp(-20, 30, 20, 7, 4); lamp(25, 25, 15, 6, 3.4); } else lamp(28, 32, 20, 3, 18);
  return new PMREMGenerator(renderer).fromScene(sky, 0, 0.1, 100, { size: 512 }).texture;
}
const envs = {};
export const envOf = studio => (envs[studio] ||= surroundings(studio));
const bytes = async url => new Response((await fetch(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export function stage(studio) {
  const scene = new Scene(); scene.background = new Color(studio ? 0xffffff : 0x9db4cc);
  const sun = new DirectionalLight(0xfff6ea, studio ? 1.4 : 3); sun.position.set(28, 60, studio ? 60 : 50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 250 }); sun.shadow.normalBias = 0.05;
  scene.add(sun, new AmbientLight(0xffffff, studio ? 0.7 : 0.35));
  return scene;
}
export function shoot(scene, { eye, target, fov = 24 }, w, h) {
  const c = new PerspectiveCamera(fov, w / h, 1, 600); c.position.set(...eye); c.lookAt(...target);
  renderer.setSize(w, h); renderer.render(scene, c);
  return canvas.toDataURL('image/png');
}
/** One wheel without a tire, as in a catalog. size: [_, _, d, j], et, lugs, pcd. view: degrees around and up. */
window.alone = async ({ style, fin, lip, size, et, lugs = 4, pcd = 114.3, turn = 0, view = [0, 0], fine = 1, studio = true }, w = 600, h = 600) => {
  const env = envOf(studio), kinds = carMaterials(env), scene = stage(studio), g = new Group(), { wheel } = volkWheel(size, { et, lugs, pcd }, 0.02, { style, fine, brakes: false }), of = volkMaterials(kinds, WFINS[fin]?.[1] || fin, style, lip || lipsOf(style, fin)[0]);
  kinds.setEnv(env, 1.1);
  g.add(Object.assign(new Mesh(wheel.geometry, wheel.materials.map(of)), { receiveShadow: true, castShadow: true })); g.rotation.z = turn; scene.add(g);
  const [a, b] = view.map(v => v * Math.PI / 180), far = 90; await new Promise(done => setTimeout(done, 20));
  const out = shoot(scene, { eye: [Math.sin(a) * Math.cos(b) * far, Math.sin(b) * far, Math.cos(a) * Math.cos(b) * far], target: [0, 0, 1], fov: 6.1 * size[2] / 15 }, w, h);
  const tris = wheel.geometry.index.count / 3; wheel.geometry.dispose(); kinds.dispose();
  return { out, tris };
};
/** On a car, with wheels in the size the garage picks. look: any of LOOK_DEF's. views: [{ eye, target, fov }] in game units from the middle of the car, or { on: 'front' or 'back', turn, up, far, fov }: degrees around that wheel, 90 from ahead, and the distance. */
window.onCar = async ({ id, look, paint = '#b9bcc2', views, lock = 0, ride = 0, spin = 0.2 }, w = 900, h = 560) => {
  const env = envOf(false), kinds = carMaterials(env), scene = stage(false), [meta, buffer] = await Promise.all([fetch(`/app/data/models/${id}.json`).then(r => r.json()), bytes(`/app/data/models/${id}.bin`)]);
  const car = createCar({ id, meta, buffer }, kinds), ground = new Mesh(new PlaneGeometry(900, 900), new MeshStandardMaterial({ color: 0x4b4c50, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground, car.group);
  kinds.setEnv(env, 1.1);
  const { stock } = sizesOf(id, meta.wheels), style = { front: look.wStyle, back: look.wStyleR || look.wStyle }, got = Object.fromEntries(['front', 'back'].map(a => [a, REAL_WHEELS.includes(style[a]) && dressedAt(style[a], id, a, stock[a], stock)])), fit = { front: got.front?.fit || stock.front, back: got.back?.fit || stock.back }, et = got.front || got.back ? { front: got.front?.et ?? 30, back: got.back?.et ?? 30 } : null;
  const looks = { id, look: { ...LOOK_DEF, ...(REAL_WHEELS.includes(look.wStyle) || look.wStyleR ? { fit, et } : {}), ...look }, paint, ride, builtin: id === 'mustang', clearGlass: false }, zero = new Proxy({ vsteer: lock, spin, spinR: spin }, { get: (o, k) => o[k] ?? 0 });
  car.dress(looks); await new Promise(done => setTimeout(done, 400));
  car.update(zero, { lock: 1, hand: false, braking: false, cgHeight: 5, inside: false });
  const out = views.map(v => {
    if (!v.on) return shoot(scene, v, w, h);
    const at = meta.wheels.find(m => m.z > 0 && m.x > 0 === (v.on === 'front')), [a, b] = [v.turn || 0, v.up || 0].map(t => t * Math.PI / 180), far = v.far || 30;
    return shoot(scene, { target: [at.x, at.y, at.z], eye: [at.x + Math.sin(a) * Math.cos(b) * far, at.y + Math.sin(b) * far, at.z + Math.cos(a) * Math.cos(b) * far], fov: v.fov }, w, h);
  });
  car.dispose?.(); kinds.dispose(); scene.remove(car.group);
  return { out, note: `${JSON.stringify(fit)} ${JSON.stringify(et)}` };
};
window.ready = true;
