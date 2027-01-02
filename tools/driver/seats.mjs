// Where the driver sits in each of the game's cars and where the hands find the steering wheel, for the driver seen from outside: writes app/data/driver/seats.json.
//
//     node tools/driver/seats.mjs     # about 40 s; after a new car or a change to a cabin
//
// The cockpit view works all of this out by itself (app/src/driver/grip.js). It does so from the whole cabin, which is too much to load for a driver behind a window, so what it finds is kept here.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

/** Cars whose cockpit view is a general one that does not fit their model: measured in the model. The wheel of a formula car has two handles and no ring. lean: how far the driver lies back, in degrees. */
const PLACES = { redbull_rb22_2026: { eye: [0.7, 8.45, 0], at: [4.55, 6.7, 0], axis: [-1, 0, 0], ring: Array(24).fill([1.27, 0.05, 0.16]), homes: 0, turns: -1.6, roof: 9, rest: -1.55, lean: 26 } };

/** The same for low cars with seats that lie further back than the others'. */
const LEANS = { ford_gt40_1968: 16, ford_gt_2017: 9 };

const root = new URL('../../', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ configFile: `${root}app/vite.config.js`, server: { port: 5311, host: '127.0.0.1', hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', e => console.error(String(e)));
await page.route(u => u.hostname !== '127.0.0.1', r => r.abort());
await page.goto('http://127.0.0.1:5311/data/driver/driver.json'); // any page of this address: only its modules are needed
const found = await page.evaluate(async () => {
  const get = p => import(`/src/${p}.js`), [{ CARS }, { loadCar }, { createCockpit }, files, { findRim }, { DoubleSide, Raycaster, Scene, Vector3 }] = await Promise.all([get('core/choose'), get('core/load'), get('cockpit/cockpit'), get('core/cabin-files'), get('driver/grip'), import('/@id/three')]);
  // The Ford GT's model has a hub of its own, in another place than the wheel of its cabin, and from outside that one is seen.
  const hasCabin = id => id !== 'ford_gt_2017' && files.hasCabin(id);
  const out = {}, scene = new Scene(), cockpit = createCockpit(scene, undefined, { ...files, hasCabin }), ray = new Raycaster(), up = new Vector3(0, 1, 0), round = v => +v.toFixed(3);
  for (const [id, name] of Object.entries(CARS)) {
    const { model, settings } = await loadCar(id, false), { len, wid, h } = model.meta.dims, car = { ...settings, id, name, len, wid, h, builtin: id === 'mustang', pkg: settings };
    cockpit.use(car, model);
    for (let i = 0; i < 100 && hasCabin(id) && !cockpit.now.drawn?.still; i++) { await new Promise(d => setTimeout(d, 100)); cockpit.use(car, model); }
    const { now } = cockpit, rim = findRim(now.wheel, now.steer), ring = Array.from({ length: 24 }, (_, i) => { const { out, along, r } = rim.at(i / 12 * Math.PI); return [out, along, r].map(v => +v.toFixed(2)); });
    const part = model.meta.parts.find(p => p.name === 'body'), pos = new Int16Array(model.buffer, part.pos, part.v * 3), at = i => [0, 1, 2].map(k => pos[i * 3 + k] * part.sc + part.c[k]);
    let rest = -99; // the front of the headrest
    for (let i = 0; i < part.v; i++) {
      const [x, y, z] = at(i);
      if (x < now.eye[0] + 0.3 && x > now.eye[0] - 7 && Math.abs(z - now.eye[2]) < 0.7 && Math.abs(y - now.eye[1] + 0.3) < 0.8) rest = Math.max(rest, x);
    }
    // The lowest thing over the helmet, looked for from its middle upwards: a headrest or a belt beside the head is no roof
    const back = rest > -99 ? rest + 0.3 : now.eye[0] - 2, meshes = [];
    let roof = 9;
    scene.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m !== now.gauges?.mesh) { meshes.push(m); for (const one of [m.material].flat()) one.side = DoubleSide; } });
    scene.updateMatrixWorld(true);
    const root = now.wheel.parent.matrixWorld, inside = p => p.applyMatrix4(root), turned = up.clone().transformDirection(root);
    for (const dx of [0.6, 1.1, 1.6, 2.1]) for (const dz of [-0.6, 0, 0.6]) {
      ray.set(inside(new Vector3(back + dx, now.eye[1] + 0.2, now.eye[2] + dz)), turned); ray.far = 9;
      const hit = ray.intersectObjects(meshes, false)[0];
      if (hit) roof = Math.min(roof, hit.distance + 0.2);
    }
    out[id] = { eye: now.eye.map(round), at: new Vector3().setFromMatrixPosition(rim.straight).toArray().map(round), axis: rim.axis.clone().transformDirection(rim.straight).toArray().map(round), ring, homes: round(rim.homes.R), turns: round(rim.turns), roof: round(roof), ...(now.own && !hasCabin(id) && now.wheel.children.length > 1 && { rimless: true }), ...(rest > -99 && { rest: round(rest) }), points: rim.points };
  }
  return out;
});
await browser.close(); await server.close();
Object.assign(found, PLACES);
for (const [id, lean] of Object.entries(LEANS)) found[id].lean = lean;
console.table(Object.fromEntries(Object.entries(found).map(([id, s]) => [id, { ...s, ring: s.ring.filter((_, i) => i % 3 === 0).join(' ') }])));
for (const s of Object.values(found)) delete s.points;
writeFileSync(`${root}app/data/driver/seats.json`, `{\n${Object.entries(found).map(([id, s]) => `  "${id}": ${JSON.stringify(s)}`).join(',\n')}\n}\n`);
