// The old mines, cabins and cairns of the Endless Rockies on screen, all in one draw. Where they stand: physics/endless-mines.js, the pieces: tools/scenery/mines.py. They come and go with the truck, and small ones are left out from further away.
import { BatchedMesh, BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { readSet } from '../../render/dressing.js';

const METRE = 10.17, MOST = 140, SEEN = 95, FARTHEST = 1700, AGAIN = 25; // pieces at once; seen from so many times their size, metres at most; metres to go before that is looked at again
const UP = new Vector3(0, 1, 0);

/** land: T.endless. set: { meta, buffer } from core/venue-files.js, or nothing. */
export function createMines(land, set, material) {
  if (!set) return { meshes: [], update() {}, dispose() {} };
  const models = readSet(set), all = Object.values(models), mesh = new BatchedMesh(MOST, all.reduce((n, m) => n + m.position.length / 3, 0), all.reduce((n, m) => n + m.index.length, 0), material), ids = {}, matrix = new Matrix4(), turn = new Quaternion(), at = new Vector3(), size = new Vector3(1, 1, 1);
  mesh.sortObjects = false; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  for (const [name, m] of Object.entries(models)) { const g = new BufferGeometry().setAttribute('position', new BufferAttribute(m.position, 3)).setAttribute('normal', new BufferAttribute(m.normal, 3, true)).setAttribute('tint', new BufferAttribute(m.tint, 4)).setAttribute('phase', new BufferAttribute(new Uint8Array(m.position.length / 3), 1)).setIndex(new BufferAttribute(m.index, 1)); ids[name] = mesh.addGeometry(g); g.dispose(); }
  for (let i = 0; i < MOST; i++) { mesh.addInstance(ids.cairn); mesh.setVisibleAt(i, false); }
  let here, count = -1;
  return {
    meshes: [mesh],
    /** x, z: the truck, in metres. */
    update(x, z) {
      if (here && Math.hypot(here[0] - x, here[1] - z) < AGAIN && (count === land.net.changed.count || Math.hypot(here[0] - x, here[1] - z) < 1)) return;
      here = [x, z]; count = land.net.changed.count;
      const found = [];
      for (const t of land.net.close(x, z, FARTHEST)) {
        if (!t.sites && !(land.net.ready(t.b.x, t.b.z) && land.net.ready(t.a.x, t.a.z))) { here = undefined; continue; } // not without the trails around it
        for (const o of land.sites(t).things) { const d = Math.hypot(o.x - x, o.z - z); if (d < Math.min(FARTHEST, set.meta.models[o.name].reach * SEEN)) found.push([d, o]); }
      }
      found.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < MOST; i++) {
        const o = found[i]?.[1]; mesh.setVisibleAt(i, !!o); if (!o) continue;
        mesh.setGeometryIdAt(i, ids[o.name]); mesh.setMatrixAt(i, matrix.compose(at.set(o.x, o.h, o.z).multiplyScalar(METRE), turn.setFromAxisAngle(UP, o.a), size));
      }
    },
    dispose() { mesh.dispose(); },
  };
}
