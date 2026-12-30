// The people beside a track, all in one draw. They move by themselves on the graphics card (shader.js); here is who is drawn in how much detail, what they wear and hold, and when a marshal waves the flag.
import { BatchedMesh, BufferAttribute, BufferGeometry, DataArrayTexture, DataTexture, FloatType, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, NearestFilter, NoColorSpace, RGBAFormat, Sphere, Texture, Vector3, Vector4 } from 'three';
import { bytes } from '../core/load.js';
import { inPieces } from '../core/pieces.js';
import { METRE } from '../world/build/people.js';
import { createCards, takePictures } from './cards.js';
import { LEVELS, MOST, alike, detail, fewer } from './detail.js';
import { loadMoves, loadPerson, loadPicture } from './files.js';
import { HIGH, WIDE, meta, moveTable } from './read.js';
import { ACROSS, COLOUR, HEAD, LOOK, MOVES, NORMAL, SIX } from './shader.js';

const MOVED = 15, TURNED = Math.cos(10 / 57.3); // the camera has to go this far or turn so much before that is looked at again


// What someone does while it is quiet and when the car comes past: 16 movements to pick from, as [movement, how many of the 16].
const DOES = {
  stand: { idle: 4, shift: 4, look: 3, hips: 2, folded: 2, talk: 1 }, folded: { folded: 9, shift: 3, look: 2, idle: 2 }, talk: { talk: 4, talk2: 4, listen: 4, laugh: 2, shift: 2 }, film: { film: 10, text: 3, shift: 3 }, text: { text: 11, look: 2, shift: 3 }, drink: { drink: 7, idle: 4, look: 3, hips: 2 },
  flag: { flagdown: 16 }, photo: { kneel: 16 }, photo2: { film: 16 }, post: { idle: 4, folded: 5, look: 3, shift: 2, hips: 2 }, radio: { radio: 7, idle: 3, look: 3, folded: 3 },
  sit: { sit: 4, sitlean: 4, sitcross: 4, sitlook: 4 }, sittalk: { sittalk: 7, sitlook: 3, sit: 3, sitlean: 3 }, sitfilm: { sitfilm: 11, sittext: 3, sit: 2 }, sittext: { sittext: 10, sit: 2, sitlean: 2, sitlook: 2 },
  brolly: { brolly: 16 }, sitbrolly: { sitbrolly: 16 },
  serve: { idle: 5, shift: 5, look: 4, talk: 2 },
  // excited
  cheer: { cheer1: 3, cheer2: 2, cheer3: 2, cheer4: 2, cheer5: 2, clap: 3, wave: 2 }, clap: { clap: 11, cheer1: 2, wave: 3 }, filming: { filming: 16 }, waving: { flagwave: 16 }, sitcheer: { sitclap: 8, sitcheer: 4, sitcheer2: 4 }, sitfilming: { sitfilming: 16 },
};
const names = Object.keys(meta.moves), groups = Object.keys(DOES), likes = Object.keys(meta.skeletons);
const HELD = { phone: 1, camera: 1, texting: 2, cup: 3, radio: 4, flag: 5, bigflag: 5, brolly: 6, brolly2: 6 };
/** Which things someone needs for what they do. */
const needs = p => { const all = [p.does, p.excited].flatMap(g => Object.keys(DOES[g])).map(m => meta.moves[m][3]); return [1, 2, 3, 4, 5].filter(k => all.includes(k)).map(k => (k === 1 ? (p.camera ? 'camera' : 'phone') : k === 2 ? 'texting' : k === 3 ? 'cup' : k === 4 ? 'radio' : p.job ? 'flag' : 'bigflag')).concat(p.brolly ? (p.phase < 0.5 ? 'brolly' : 'brolly2') : []); };
const FLAG = [128 / WIDE, 85 / HIGH], CAP = 0.83; // size of a flag on its picture; how bright the grey of a cap is there

const table = (data, width, height) => Object.assign(new DataTexture(data, width, height, RGBAFormat, FloatType), { minFilter: NearestFilter, magFilter: NearestFilter, needsUpdate: true });

/** One row for each skeleton with all movements, then one for each group. at: from readMoves(). */
function tableOfMoves(at) {
  const width = Math.max(names.length * 2, 16), data = new Float32Array(width * (likes.length + groups.length) * 4);
  likes.forEach((like, y) => names.forEach((name, m) => { const [, , , holds, watch, mouth] = meta.moves[name]; data.set([...at[like][m], holds, watch, mouth, 0, 0, 0], (y * width + m * 2) * 4); }));
  groups.forEach((g, y) => Object.entries(DOES[g]).flatMap(([m, n]) => Array(n).fill(names.indexOf(m))).forEach((m, x) => { data[((likes.length + y) * width + x) * 4] = m; }));
  return table(data, width, likes.length + groups.length);
}

/** The shade of someone on the ground: a strip that shader.js lays out. */
function shadeShape() {
  const g = new BufferGeometry(), eight = n => new BufferAttribute(new Uint8Array(4 * n), n), made = eight(4);
  for (let i = 0; i < 4; i++) made.array[i * 4 + 3] = 7 * 16;
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, -1, 0, 0, 1, 1, 0, 1, 1, 0, -1]), 3)).setAttribute('normal', new BufferAttribute(new Int8Array(16), 4, true)).setAttribute('uv', new BufferAttribute(new Uint16Array(8), 2, true)).setAttribute('made', made).setAttribute('share', eight(4));
  g.boundingSphere = new Sphere(new Vector3(), 5);
  return g.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1));
}

export async function createCrowds(surfaces, renderer, phone) {
  const most = phone ? MOST.phone : MOST.computer;
  const { moves, held } = await loadMoves(bytes), uMotion = { value: moveTable(moves) }, uMoves = { value: tableOfMoves(moves.at) };
  moves.data = null;
  const shade = shadeShape(), uFace = { value: likes.flatMap(like => { const { eyes, jaw } = meta.skeletons[like]; return [...eyes, jaw].map(v => new Vector3(...v)); }) };
  return {
    /** over(): has the track been closed meanwhile? Then nothing comes back. */
    async place(all, mountain, over = () => false) {
      const { list, looks } = alike(fewer(all, most.kinds), mountain ? [0, 0] : most.looks), kinds = [...new Set(list.map(p => p.who))], wide = phone ? WIDE / 2 : WIDE;
      const [people, pictures] = await Promise.all([Promise.all(kinds.map(k => loadPerson(bytes, k))), Promise.all([...kinds, 'props'].map(k => loadPicture(bytes, k, phone)))]);
      if (over()) return undefined;
      const shapeOf = Object.fromEntries(kinds.map((k, i) => [k, people[i]]));
      // Everybody and everything they have with them: { p, levels: [geometry or nothing for each of LEVELS], held for, layer, dye }
      const things = list.flatMap(p => {
        const { levels, wear } = shapeOf[p.who], { like, light } = meta.people[p.who], near = ([a, b]) => [a, a, b, null], props = kinds.length;
        const worn = [p.cap && wear.cap && { levels: near(wear.cap), dye: [...p.cap, CAP] }, p.ears && wear.ears && { levels: near(wear.ears) }, p.shades && wear.shades && { levels: near(wear.shades), held: 7 }].filter(Boolean);
        const hands = needs(p).map(k => { const [a, b] = held[like][k], cloth = HELD[k] === 5, at = cloth && meta.flags.indexOf(p.flag || 'yellow'); return { levels: [a, a, b, cloth ? b : null], held: HELD[k], ...(HELD[k] === 6 && { dye: [...p.brolly, CAP] }), ...(cloth && { flag: [at % 4 * FLAG[0], Math.floor(at / 4) * FLAG[1]] }) }; });
        return [{ p, levels, layer: kinds.indexOf(p.who), dye: p.top && light[0] && [...p.top, light[0]], legs: p.legs && light[1] && [...p.legs, light[1]] }, ...[...worn, ...hands, ...(p.seated ? [] : [{ levels: [shade, shade, shade, null], slope: p.slope }])].map(t => ({ p, layer: props, ...t }))];
      });
      const shapes = [...new Set(things.flatMap(t => t.levels).filter(Boolean))], sum = f => shapes.reduce((n, g) => n + f(g), 0);
      const picture = Object.assign(new DataArrayTexture(null, wide, wide / 2, pictures.length), { format: RGBAFormat, colorSpace: NoColorSpace, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 2, needsUpdate: true });
      picture.source.dataReady = false; // the pictures come one by one, in fill()
      const rows = Math.ceil(things.length / ACROSS), data = new Float32Array(ACROSS * SIX * rows * 4), own = { uMotion, uMoves, uFace, uWho: { value: null }, uPeople: { value: picture }, uAlarm: { value: 0 }, uPose: { value: new Vector4() } };
      const material = surfaces.people({ uniforms: own, HEAD, MOVES, LOOK, COLOUR, NORMAL, soft: true }), mesh = new BatchedMesh(things.length, sum(g => g.getAttribute('position').count), sum(g => g.getIndex().count), material);
      mesh.sortObjects = false;
      mesh.frustumCulled = false; // it checks person by person
      mesh.receiveShadow = true;
      mesh.renderOrder = -1; // before smoke and glass, which everybody else that is seen through belongs to
      const ids = new Map(), m = new Matrix4(), of = new Map(list.map(p => [p, { p, d: 0, level: LEVELS.length, things: [] }]));
      const stand = (t, i) => {
        const { p } = t, size = p.size * METRE, like = likes.indexOf(meta.people[p.who].like);
        mesh.addInstance(ids.get(t.levels.find(Boolean)));
        mesh.setMatrixAt(i, m.makeRotationY(t.slope ? 0 : p.yaw).scale({ x: size, y: size, z: size }).setPosition(p.x, p.y, p.z));
        mesh.setVisibleAt(i, false);
        data.set([p.phase, p.keen, 1, p.yaw, groups.indexOf(p.does), groups.indexOf(p.excited), like, t.held || 0, t.layer, p.job ? 1 : 0, 0.5 * (p.phase * 13 % 1), p.brolly ? groups.indexOf(p.seated ? 'sitbrolly' : 'brolly') + 1 : 0, ...(t.dye || [0, 0, 0, 0]), ...(t.legs || [0, 0, 0, 0]), ...(t.flag || [0, 0]), ...(t.slope || [0, 0])], i * SIX * 4);
        of.get(p).things.push({ i, ids: t.levels.map(g => (g ? ids.get(g) : -1)), shade: !!t.slope });
      };
      await inPieces(function* () { // thousands of people, a few with each picture of the game
        for (const g of shapes) { ids.set(g, mesh.addGeometry(g)); yield; }
        for (const [i, t] of things.entries()) { stand(t, i); if (i % 16 === 15) yield; }
      }());
      if (over()) { mesh.dispose(); material.dispose(); picture.dispose(); return undefined; }
      own.uWho.value = table(data, ACROSS * SIX, rows);
      for (let k = 0; k < pictures.length; k++) { // one after the other, so that no picture of the game has to wait for all
        picture.generateMipmaps = true;
        const from = Object.assign(new Texture(pictures[k]), { flipY: false, colorSpace: NoColorSpace });
        renderer.put(from, picture, k, k === pictures.length - 1);
        from.dispose(); pictures[k].close?.();
        await new Promise(done => setTimeout(done, 16));
      }
      const order = [...of.values()];
      let cards;
      if (looks.length && !mountain) {
        const plain = surfaces.people({ uniforms: own, HEAD, MOVES, LOOK, COLOUR, NORMAL, key: 'people flat', flat: true }), models = looks.map((_, k) => order.find(o => o.p.look === k));
        mesh.material = plain;
        const sheet = await takePictures(renderer, mesh, models.map(o => ({ place: o.p, seated: o.p.seated, show(on) { for (const t of o.things) { mesh.setVisibleAt(t.i, on && t.ids[1] >= 0 && !t.shade); if (t.ids[1] >= 0) mesh.setGeometryIdAt(t.i, t.ids[1]); } } })), own.uPose, (move, share) => { const [, rows] = meta.moves[move]; return [names.indexOf(move) + 1, Math.floor(rows * share)]; });
        mesh.material = material; plain.dispose();
        const crowded = order.filter(o => o.p.look >= 0);
        crowded.forEach((o, i) => { o.card = i; });
        cards = createCards(surfaces, sheet, crowded.map(o => ({ p: o.p, look: o.p.look })));
      }
      let seen, before = 0, alarm = 0, shapesNow = [];
      const crowd = {
        meshes: cards ? [mesh, cards.mesh] : [mesh], list, order, // for the checks
        /** state: sim.state. view: { eye, target } of the camera. */
        update(state, view, dt = 0) {
          // A car that has come round, or has hit something hard: the marshals wave the yellow flag.
          const lost = before - state.sp; before = state.sp;
          if (dt > 0 && dt < 0.1 && (lost > 60 && lost / dt > 1200 || Math.abs(state.slip || 0) > 100 && state.sp > 60 || state.roll && Math.abs(state.roll) > 1.2)) alarm = 7;
          alarm = Math.max(0, alarm - dt); own.uAlarm.value = Math.min(1, alarm);
          const [x, y] = view?.eye ? [view.eye[0], view.eye[2]] : [state.x, state.y];
          let way;
          if (view?.eye) { const dx = view.target[0] - x, dy = view.target[2] - y, l = Math.hypot(dx, dy); if (l > 0.01) way = [dx / l, dy / l]; }
          if (seen && Math.hypot(seen[0] - x, seen[1] - y) < MOVED && (!way || !seen[2] || way[0] * seen[2][0] + way[1] * seen[2][1] > TURNED)) return;
          seen = [x, y, way];
          const near = detail(order, x, y, mountain, most.share, way);
          for (const o of new Set([...shapesNow, ...near])) {
            if (o.next === o.level) continue;
            if (cards && o.card >= 0 && (o.next < LEVELS.length) !== (o.level < LEVELS.length)) cards.show(o.card, o.next === LEVELS.length);
            o.level = o.next;
            for (const t of o.things) { const id = t.ids[o.level] ?? -1; mesh.setVisibleAt(t.i, id >= 0); if (id >= 0) mesh.setGeometryIdAt(t.i, id); }
          }
          cards?.done();
          shapesNow = near.filter(o => o.level < LEVELS.length);
          mesh.visible = shapesNow.length > 0;
        },
        /** What the marshals wave for, for the checks. */
        alarm() { alarm = 7; },
        dispose() { cards?.dispose(); mesh.dispose(); material.dispose(); picture.dispose(); own.uWho.value.dispose(); },
      };
      await renderer.prepare(new Group().add(...crowd.meshes));
      return crowd;
    },
  };
}
