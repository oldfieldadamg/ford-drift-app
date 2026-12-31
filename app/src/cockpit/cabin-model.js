// The cabins that come as models of their own, at full detail and with fine materials (core/cabin-files.js): from their file to meshes for cockpit.js.
// Parts: cabin (what stands still), steer (turns, around meta.wheel), gauges (gets the picture of the working ones), mirror_rear, mirror_l and mirror_r (get those of the mirrors). A race car's (meta.race, render/race-cloth.js) also lens (glass over the dials), shade and shade_steer (coarse copies that throw its shadows).
import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import { closeParts, partGeometry, place } from '../render/car-mesh.js';
import { materialsFor } from '../render/car-pictures.js';
import { CLOTH_FROM } from '../core/cloth-kinds.js';
import { finer } from '../render/finer.js';
import { GLASS, PICTURE, PLAIN } from '../render/materials.js';
import { mirrorFrom } from './own-mirrors.js';

/** A part in the car's own units, with its places in the picture. */
function loose({ buffer }, part) {
  const pos = new Int16Array(buffer, part.pos, part.v * 3), g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos, (v, i) => v * part.sc + part.c[i % 3]), 3));
  if (Number.isInteger(part.uv)) g.setAttribute('uv', new BufferAttribute(new Uint16Array(buffer, part.uv, part.v * 2), 2, true));
  g.setIndex(new BufferAttribute(new Uint32Array(buffer, part.idx, part.t * 3), 1));
  return g;
}

const NOTHING = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide });
/** Something that is only there for its shadow, which is drawn with the same camera as the cabin: outside that pass it has no triangles. */
function caster(cabin, part) {
  const m = new Mesh(loose(cabin, part), NOTHING), all = part.t * 3;
  m.castShadow = true; m.frustumCulled = false;
  m.onBeforeShadow = () => m.geometry.setDrawRange(0, all);
  m.onAfterShadow = () => m.geometry.setDrawRange(0, 0);
  m.geometry.setDrawRange(0, 0);
  return m;
}

/** kinds: the cockpit's materials. files: core/cabin-files.js; without it no car has one (tests). */
export function createCabins(kinds, { hasCabin = () => false, loadCabin } = {}) {
  const files = new Map(), built = new Map(); // id: the loaded file, or undefined while it is on its way. cabin: { made: from build(), done }
  let cloth, race, screen;
  const fine = ({ meta }) => (meta.race ? race ? undefined : import('../render/race-cloth.js').then(m => m.raceMaterials(kinds[PLAIN])).then(m => { race = m; }) : cloth ? undefined : soft());
  const soft = () => import('../render/cloth.js').then(m => m.clothMaterial(kinds[PLAIN])).then(m => { cloth = m; });
  const cabins = {
    /** The material of leather and suede, for the interiors drawn by hand; nothing without a connection. */
    cloth: () => (cloth ? Promise.resolve() : Promise.resolve().then(soft).catch(e => console.info(e))).then(() => cloth),
    has: hasCabin,
    /** The file of this car's cabin if it is here. Asks for it if not. */
    get(id) {
      if (!files.has(id)) {
        files.set(id, undefined);
        loadCabin(id).then(async cabin => { await Promise.resolve(fine(cabin)).catch(e => console.info(e)); files.set(id, cabin); }).catch(e => { console.info(e); setTimeout(() => files.delete(id), 5000); }); // without a connection the general cockpit stays, and it is asked for again
      }
      return files.get(id);
    },
    /** Is everything there to show it? If not it is built, and prepare(group) makes its shaders one after the other, while the general cockpit stands in for it. */
    ready(cabin, windows, prepare) {
      if (!prepare) return true;
      let b = built.get(cabin);
      if (!b) {
        built.set(cabin, b = { made: cabins.build(cabin, windows) });
        const { still, wheel, glass, lens } = b.made, group = new Group().add(...[still, wheel, glass, lens].filter(Boolean));
        cabins.coming = prepare(group).catch(e => console.info(e)).then(() => { b.done = true; cabins.coming = undefined; });
      }
      return !!b.done;
    },
    coming: undefined, // resolves when the one that is being made ready is
    /** { still, wheel, glass, gauges, mirrors: { list, geometry }, dispose() }, for a race car also lens, casters: [what stands, what turns] and into(matrix): where the cabin is, before each picture. windows: the material of the glass. */
    build(cabin, windows) {
      const b = built.get(cabin);
      if (b?.made) { const { made } = b; b.made = undefined; return made; } // from ready()
      const { meta, buffer } = cabin, of = name => meta.parts.find(p => p.name === name), pictures = materialsFor(cabin, kinds);
      if (cabin.picture && !meta.race) screen ||= finer(new MeshBasicMaterial({ color: 0xd8d8d8 }));
      const own = k => (k === CLOTH_FROM ? (meta.race ? race?.fine : cloth) || kinds[PLAIN] : k === GLASS ? windows : k === PICTURE && cabin.picture && !meta.race ? Object.assign(screen, { map: pictures.of(PICTURE).map }) : pictures.of(k));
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
      const more = {};
      if (meta.race && race) {
        race.open.set(meta.open);
        Object.assign(more, { lens: Object.assign(mesh(of('lens')), { material: race.lens, renderOrder: 1 }), casters: ['shade', 'shade_steer'].map(n => caster(cabin, of(n))), into: race.open.into });
        still.receiveShadow = wheel.receiveShadow = true;
      }
      return { still, wheel, glass, ...more, gauges: loose(cabin, of('gauges')), mirrors: list.length ? { list, geometry } : undefined, dispose: () => pictures.dispose() };
    },
  };
  return cabins;
}
