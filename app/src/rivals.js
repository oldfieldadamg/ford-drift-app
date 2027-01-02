// Everybody else on the road: bots, the car in the other lane of the Drag Strip, the lead car in tandem, and the ghost.
// A single rival is drawn like the player's car, and so is one of the friends. A field of them comes from small copies (render/others.js).
import { Group } from 'three';
import { loadCar, loadShade, loadSmall } from './core/load.js';
import { ghostPose } from './modes/ghost.js';
import { createCar } from './render/car.js';
import { pictureOf } from './core/quality.js';
import { createCarShade } from './render/car-shade.js';
import { carMaterials } from './render/materials.js';
import { createOthers } from './render/others.js';
import { blendPose, firstPose, nextPose } from './render/pose.js';
import { feetOf, onHills, standOn } from './render/stance.js';

const listOf = state => (state.dg?.opp ? [state.dg.opp] : state.bots);
/** Which of them is drawn like the player's car; -1: none. friends: a run with other players (friends/), where it is the one next to us in the train. */
const fullOf = state => (state.dg?.opp || state.v39 ? 0 : state.friends?.full ?? -1);
const hex = colour => `#${colour.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
const braking = (o, { dg }) => (dg ? dg.green == null || dg.clk < dg.green + o.rt : !!o.brk);

/** own: { [id]: settings } of the cars the player made. warm(): called when there is something new to draw later. insideOf: of the stage. */
export function createRivals(scene, own = {}, warm = () => {}, insideOf = () => undefined) {
  const others = createOthers(), shade = createCarShade(), all = new Group();
  all.add(others.group, shade.mesh);
  all.userData = others.group.userData;
  scene.add(all);
  let sim, garage, poses = [], ghost, ghostShown, single, field = '', ghostCar, env = null, lamps = 0, turn = 0, ghostAt = 0, dims = {}, shown = true;

  function dropSingle() {
    if (!single) return;
    scene.remove(single.car.group);
    single.car.dispose();
    single.kinds.dispose();
    single = undefined;
  }
  // A player's own car among the others is made simpler first. If that fails, a Mustang takes its place.
  const small = (id, car) => (!Object.hasOwn(own, id) ? loadSmall(id) : (id === car.id ? Promise.resolve(car) : loadCar(id, true)).then(c => loadSmall(id, c.model)).catch(e => { console.info('Drawn as a Mustang:', id, e); return loadSmall('mustang'); }));

  /** The ghost's recording has its height but not its slope. In a jump it stays level. */
  function lean(g, z) {
    const on = standOn(sim.track, g.x, g.y, g.a, feetOf(), ghostAt);
    ghostAt = on.at;
    Object.assign(g, Math.abs(z - on.z) < 3 ? { z: on.z, gp: on.gp, gr: -on.gr } : { z });
  }
  async function loadGhost() {
    const id = sim.state.car.id;
    ghostCar = id;
    others.setGhost();
    try { const model = await small(id, garage); if (ghostCar === id) { others.setGhost(model); await warm(); } } catch (e) { console.info('No ghost', e); }
  }

  let clock = 0;
  const since = () => { const was = clock; clock = performance.now(); return Math.min(0.1, (clock - was) / 1000); }; // s since the last picture, for the spokes
  /** poses: where to draw each of the others, at: the player's pose. */
  function draw(now, at) {
    const { state, lock } = sim, list = listOf(state), full = single && list.length ? fullOf(state) : -1, one = list[full];
    if (single) single.car.group.visible = shown && !one?.gone;
    if (one && !one.gone) single.car.update(now[full], { dt: since(), spins: sim.track.surf !== 'dirt' && pictureOf(sim.save.opts).spin, lock, hand: false, braking: braking(one, state), cgHeight: one.rough?.cg || 5 });
    if (!one || list.length > 1) others.update(list.map((o, i) => o !== one && !o.gone && now[i] && ({ id: o.car.id, pose: now[i], colour: o.col, braking: braking(o, state), cgHeight: o.rough?.cg || o._g34?.h || 5 })).filter(Boolean), at, lock, sim.track.elev || sim.track.cruise ? 2 : 3); // see the budgets in docs/rewrite-plan.md
    shade.update(now.map((pose, i) => ({ pose, dims: list[i].friend !== undefined && list[i].gone ? undefined : list[i] === one ? single.model.meta.dims : dims[list[i].car.id] })), at);
  }

  return {
    /** Loads what this run needs. car: { id, model }. Quick when nothing has changed since the last run. */
    async prepare(run, car) {
      const mine = ++turn, { state } = run, list = listOf(state), full = list.length ? fullOf(state) : -1, one = list[full];
      if (ghostCar && ghostCar !== car.id) { ghostCar = undefined; others.setGhost(); }
      if (one) {
        const id = one.car.id;
        if (single?.id !== id || single.model !== (id === car.id ? car.model : single.model)) {
          const model = id === car.id ? car.model : (await loadCar(id, Object.hasOwn(own, id))).model;
          if (mine !== turn) return;
          dropSingle();
          const kinds = carMaterials(env);
          kinds.setLamps(lamps);
          single = { id, model, kinds, car: createCar(model, kinds, insideOf(model, Object.hasOwn(own, id) ? undefined : id), Object.hasOwn(own, id) ? undefined : () => loadShade(id)) };
          scene.add(single.car.group);
        }
        const { look, ride, builtin } = run.dressOf(one.car, one);
        single.car.dress({ look, ride, builtin, paint: hex(one.col), clearGlass: run.save.opts.clearGlass !== false });
      } else dropSingle();
      const rest = list.filter(o => o !== one), ids = [...new Set(rest.map(b => b.car.id))].sort(), key = [rest.length, ...ids].join();
      if (key !== field) {
        const models = await Promise.all(ids.map(id => small(id, car)));
        if (mine !== turn) return;
        dims = Object.fromEntries(ids.map((id, i) => [id, models[i].meta.dims]));
        others.build(Object.fromEntries(ids.map((id, i) => [id, models[i]])), rest.length);
        field = key;
      }
    },
    /** A new run: everybody stands at the start. */
    begin(run, car) {
      [sim, garage] = [run, car];
      poses = listOf(sim.state).map(o => firstPose(o, sim.state, sim.track));
      ghost = undefined;
    },
    /** After every physics step. */
    read() {
      const { state, track } = sim;
      listOf(state).forEach((o, i) => nextPose(poses[i], o, state, track));
      if (state.ghost && ghostCar !== state.car.id) loadGhost();
      const g = ghostPose(state);
      ghost = g && { before: ghost?.after || g, after: g };
    },
    /** blend: how far between the last two steps. at: the player's pose. */
    update(blend, at) {
      poses.forEach(p => blendPose(p.before, p.after, blend, p.now));
      draw(poses.map(p => p.now), at);
      ghostShown = null;
      if (ghost) {
        const { before: a, after: b } = ghost, near = Math.hypot(b.x - a.x, b.y - a.y) < 60 ? blend : 1, mix = k => a[k] + (b[k] - a[k]) * near;
        ghostShown = { x: mix('x'), y: mix('y'), z: 0, a: b.a };
        if (onHills(sim.track)) lean(ghostShown, mix('z'));
      }
      others.showGhost(ghostShown, at);
    },
    /** Where the others are, for the recording and the camera. */
    get poses() { return poses.map(p => p.after); },
    /** The others as they were in a recording. */
    show(then, at) { draw(then, at); others.showGhost(null, at); },
    /** The car in front in tandem, for the recording: { pose, braking }. */
    get lead() { const { state } = sim; return state.v39 && poses[0] ? { pose: poses[0].after, braking: !!state.v39.b.brk } : undefined; },
    /** In a replay. lead: as it was then. at: the player's pose. */
    replay(lead, at) {
      if (single && lead) single.car.update(lead.pose, { lock: sim.lock, hand: false, braking: lead.braking, cgHeight: 5 });
      shade.update(single && lead ? [{ pose: lead.pose, dims: single.model.meta.dims }] : [], at);
      others.showGhost(null, at);
    },
    /** For the minimap: [{ x, y, colour }]. */
    get dots() { return listOf(sim.state).flatMap((o, i) => (o.gone ? [] : [{ x: poses[i].now.x, y: poses[i].now.y, colour: o.col }])); },
    get ghost() { return ghostShown; },
    /** One of the player's cars has changed: load everything again for the next run. */
    forget() { dropSingle(); field = ''; ghostCar = undefined; others.setGhost(); },
    /** Off while the player is in the menu. */
    set visible(on) { shown = all.visible = on; if (single) single.car.group.visible = on; },
    /** power: of the lamps, as in the stage. */
    setEnv(map, power) { env = map; lamps = power; others.setEnv(map); others.setLamps(power); single?.kinds.setEnv(map); single?.kinds.setLamps(power); },
  };
}
