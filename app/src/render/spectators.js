// The people beside the track, all in one draw. They move by themselves on the graphics card (world/person-shader.js); here is who is drawn in how much detail.
import { BatchedMesh, BufferAttribute, BufferGeometry, DataTexture, FloatType, Matrix4, RGBAFormat } from 'three';
import { METRE } from '../world/build/people.js';

// Up to which distance from the car, and how many at most, people are drawn in each level of detail. Further away than the last nobody is drawn.
// (On a mountain road trees and slopes hide people soon, and every draw counts there: WOODS.)
const LEVELS = [{ to: 330, most: 14 }, { to: 800, most: 60 }, { to: 4500, most: Infinity }], WOODS = 1200;
const MOVED = 25; // the car has to go this far before that is looked at again
const COLOURS = ['skin', 'hair', 'top', 'legs', 'extra'], WIDE = 3 + COLOURS.length;

/** The shapes and movements of tools/spectators.py. Returns { shapes: { [who]: [BufferGeometry near, middle, far] }, motion: { data, width, height } }. */
export function readPeople({ meta, buffer }) {
  const view = new DataView(buffer), int = at => view.getInt16(at, true), shapes = {};
  for (const [who, { levels }] of Object.entries(meta.people)) shapes[who] = levels.map(([points, corners, start]) => {
    const position = new Float32Array(points * 3), normal = new Int8Array(points * 3), made = new Uint8Array(points * 4);
    for (let i = 0, at = start; i < points; i++, at += 16) {
      for (let k = 0; k < 3; k++) { position[i * 3 + k] = int(at + k * 2) / 10000; normal[i * 3 + k] = view.getInt8(at + 8 + k); }
      made.set([view.getUint8(at + 6), view.getUint8(at + 7), view.getUint8(at + 12), view.getUint8(at + 13)], i * 4);
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3, true)).setAttribute('made', new BufferAttribute(made, 4))
      .setIndex(new BufferAttribute(new Uint16Array(buffer, start + points * 16, corners), 1));
  });
  const bones = meta.bones.length, width = bones * 2, height = meta.frames + 1, data = new Float32Array(width * height * 4);
  for (let i = 0; i < meta.frames * width * 4; i++) data[i] = int(meta.motion + i * 2) / (i % 8 < 4 ? 32767 : 10000);
  meta.joints.forEach((at, b) => data.set(at, (meta.frames * width + b * 2 + 1) * 4));
  return { shapes, motion: { data, width, height } };
}

const table = (data, width, height) => { const t = new DataTexture(data, width, height, RGBAFormat, FloatType); t.needsUpdate = true; return t; };

/** surfaces: from createSurfaces(). people: from loadScenery(), or nothing. One for the page; place() for each track. */
export function createSpectators(surfaces, people) {
  if (!people) return { place: () => ({ meshes: [], update() {}, dispose() {} }) };
  const { clips } = people.meta, { shapes, motion } = readPeople(people), all = Object.values(shapes).flat();
  const uWho = { value: null }, material = surfaces.people({ uMotion: { value: table(motion.data, motion.width, motion.height) }, uWho });
  const sum = f => all.reduce((n, g) => n + f(g), 0);
  return {
    /** list: from buildWorld().people. mountain: a mountain road. */
    place(list, mountain) {
      if (!list.length) return { meshes: [], update() {}, dispose() {} };
      const mesh = new BatchedMesh(list.length, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), material);
      mesh.sortObjects = false;
      mesh.frustumCulled = false; // it checks person by person
      mesh.receiveShadow = true;
      const ids = new Map(all.map(g => [g, mesh.addGeometry(g)])), data = new Float32Array(list.length * WIDE * 4), m = new Matrix4();
      list.forEach((p, i) => {
        const n = mesh.addInstance(ids.get(shapes[p.who][2])), tall = people.meta.people[p.who].tall * p.size * METRE, does = name => [...clips[name], name.endsWith('film') ? 1 : 0];
        mesh.setMatrixAt(n, m.makeRotationY(p.yaw).scale({ x: tall, y: tall, z: tall }).setPosition(p.x, p.y, p.z));
        data.set([p.phase, p.keen, p.calm === 'sittalk' ? 0.15 : 1, p.yaw, ...does(p.calm), ...does(p.excited)], i * WIDE * 4);
        COLOURS.forEach((c, k) => data.set(p[c], (i * WIDE + 3 + k) * 4));
      });
      uWho.value = table(data, WIDE, list.length);
      const who = uWho.value, order = list.map((p, i) => ({ i, d: 0, shapes: shapes[p.who].map(g => ids.get(g)) }));
      let seen;
      return {
        meshes: [mesh],
        /** state: sim.state. */
        update({ x, y }) {
          if (seen && Math.hypot(seen[0] - x, seen[1] - y) < MOVED) return;
          seen = [x, y];
          for (const o of order) o.d = Math.hypot(list[o.i].x - x, list[o.i].z - y);
          order.sort((a, b) => a.d - b.d);
          let level = 0, count = 0, any = false;
          for (const o of order) {
            if (mountain && o.d > WOODS) level = LEVELS.length;
            while (level < LEVELS.length && (o.d > LEVELS[level].to || count >= LEVELS[level].most)) { level++; count = 0; }
            count++;
            mesh.setVisibleAt(o.i, level < LEVELS.length);
            if (level < LEVELS.length) { any = true; mesh.setGeometryIdAt(o.i, o.shapes[level]); }
          }
          mesh.visible = any;
        },
        dispose() { mesh.dispose(); who.dispose(); },
      };
    },
  };
}
