// The cabins that come as models of their own, at full detail and with fine materials (core/cabin-files.js): from their file to meshes for cockpit.js.
// Parts: cabin (what stands still), steer (turns, around meta.wheel), gauges (gets the picture of the working ones), mirror_rear, mirror_l and mirror_r (get those of the mirrors).
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial } from 'three';
import { closeParts, partGeometry, place } from '../render/car-mesh.js';
import { materialsFor } from '../render/car-pictures.js';
import { CLOTH_FROM } from '../core/cloth-kinds.js';
import { GLASS, PICTURE, PLAIN } from '../render/materials.js';
import { mirrorFrom } from './own-mirrors.js';

/** A part in the car's own units, with its places in the picture. */
function loose({ buffer }, part) {
  const pos = new Int16Array(buffer, part.pos, part.v * 3), g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos, (v, i) => v * part.sc + part.c[i % 3]), 3));
  g.setAttribute('uv', new BufferAttribute(new Uint16Array(buffer, part.uv, part.v * 2), 2, true));
  g.setIndex(new BufferAttribute(new Uint32Array(buffer, part.idx, part.t * 3), 1));
  return g;
}

/** kinds: the cockpit's materials. files: core/cabin-files.js; without it no car has one (tests). */
export function createCabins(kinds, { hasCabin = () => false, loadCabin } = {}) {
  const files = new Map(); // id: the loaded file, or undefined while it is on its way
  let cloth, screen;
  return {
    has: hasCabin,
    /** The file of this car's cabin if it is here. Asks for it if not. */
    get(id) {
      if (!files.has(id)) {
        files.set(id, undefined);
        const fine = cloth ? undefined : import('../render/cloth.js').then(m => m.clothMaterial(kinds[PLAIN])).then(m => { cloth = m; }).catch(e => console.info(e));
        Promise.all([loadCabin(id), fine]).then(([cabin]) => files.set(id, cabin)).catch(e => { console.info(e); setTimeout(() => files.delete(id), 5000); }); // without a connection the general cockpit stays, and it is asked for again
      }
      return files.get(id);
    },
    /** { still, wheel, glass, gauges, mirrors: { list, geometry }, dispose() }. windows: the material of the glass. */
    build(cabin, windows) {
      const { meta, buffer } = cabin, of = name => meta.parts.find(p => p.name === name), pictures = materialsFor(cabin, kinds);
      if (cabin.picture) screen ||= new MeshBasicMaterial({ color: 0xd8d8d8 });
      const own = k => (k === CLOTH_FROM ? cloth || kinds[PLAIN] : k === GLASS ? windows : k === PICTURE && cabin.picture ? Object.assign(screen, { map: pictures.of(PICTURE).map }) : pictures.of(k));
      const made = {}, mesh = (part, keep) => {
        const { geometry, materials } = partGeometry(buffer, part, keep), m = place(new Mesh(geometry, materials.map(own)), part);
        made[part.name] ||= geometry;
        m.frustumCulled = false;
        return m;
      };
      const body = of('cabin'), kind = new Uint8Array(buffer, body.mat, body.v), idx = new Uint32Array(buffer, body.idx, body.t * 3), clear = i => kind[idx[i * 3]] === GLASS;
      const still = mesh(body, i => !clear(i)), wheel = mesh(of('steer')), glass = mesh(body, clear), list = [], geometry = {};
      if (cabin.light) closeParts(made, meta.parts, cabin.light);
      wheel.position.set(0, 0, 0);
      glass.renderOrder = 2;
      for (const name of ['rear', 'l', 'r']) {
        const part = of(`mirror_${name}`);
        if (!part) continue;
        const g = loose(cabin, part), p = g.getAttribute('position').array, points = Array.from(g.getIndex().array, i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), m = mirrorFrom(name, points, meta.eye);
        g.dispose();
        list.push(m.view);
        geometry[name] = m.geometry;
      }
      return { still, wheel, glass, gauges: loose(cabin, of('gauges')), mirrors: list.length ? { list, geometry } : undefined, dispose: () => pictures.dispose() };
    },
  };
}
