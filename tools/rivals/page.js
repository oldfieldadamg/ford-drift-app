// Every car as the player's own and as somebody else's, in the studio of tools/wheels/page.js. Used by look.mjs.
import { Color, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { loadCar, loadShade, loadSmall } from '/app/src/core/load.js';
import { LOOK_DEF } from '/app/src/physics/car-data.js';
import { createCar } from '/app/src/render/car.js';
import { carMaterials } from '/app/src/render/materials.js';
import { createOthers } from '/app/src/render/others.js';
import { envOf, shoot, stage } from '../wheels/page.js';

const zero = more => new Proxy({ ...more }, { get: (o, k) => o[k] ?? 0 }), sleep = ms => new Promise(done => setTimeout(done, ms)), made = {};
const ground = () => { const g = new Mesh(new PlaneGeometry(900, 900), new MeshStandardMaterial({ color: 0x4b4c50, roughness: 0.95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g; };
/** as: 'full' the player's, 'near' and 'far' the two small copies. Returns { scene, tris }. */
async function put(id, as, paint, lit) {
  const env = envOf(false), scene = stage(false);
  scene.add(ground());
  if (as === 'full') {
    const kinds = carMaterials(env), { model } = await loadCar(id), car = createCar(model, kinds, undefined, () => loadShade(id));
    kinds.setEnv(env, 1.1);
    if (lit) { kinds.setLamps(1); kinds.setBrake(true); }
    car.dress({ id, look: { ...LOOK_DEF }, paint, builtin: id === 'mustang', clearGlass: false });
    scene.add(car.group);
    await sleep(700);
    car.update(zero(), { lock: 1, hand: false, braking: lit, cgHeight: 5, inside: false });
    return { scene, tris: model.meta.parts.reduce((n, p) => n + p.t, 0) };
  }
  const model = await loadSmall(id), others = createOthers(), c = new Color(paint).getRGB({}, 'srgb');
  others.setEnv(env);
  if (lit) others.setLamps(1);
  others.build({ [id]: model }, 1);
  others.update([{ id, pose: zero(), colour: [c.r, c.g, c.b], braking: lit, cgHeight: 5 }], { x: as === 'near' ? 20 : 600, y: 0 }, 1, 3);
  scene.add(others.group);
  return { scene, tris: model.meta.parts.filter(p => (as === 'near') !== /far/.test(p.name)).reduce((n, p) => n + p.t, 0) };
}
/** view: degrees around the car (0 from its front) and up; far, fov; at: the place looked at. */
window.look = async ({ id, as, paint = '#b3121d', lit = false, views }, w, h) => {
  const { scene, tris } = made[`${id} ${as} ${paint}`] ||= await put(id, as, paint, lit);
  return { tris, out: views.map(({ turn, up = 12, far = 150, fov = 10.5, at = [0, 5.5, 0] }) => { const [a, b] = [turn, up].map(v => v * Math.PI / 180); return shoot(scene, { target: at, eye: [at[0] + Math.cos(a) * Math.cos(b) * far, at[1] + Math.sin(b) * far, at[2] + Math.sin(a) * Math.cos(b) * far], fov }, w, h); }) };
};
window.ready = true;
