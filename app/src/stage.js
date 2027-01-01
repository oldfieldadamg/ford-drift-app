// Everything that is drawn: the track, the player's car, smoke, rain, light. main.js says what and when.
import { WFINS } from './physics/car-data.js';
import { clockOf } from './physics/scrape.js';
import { SOIL_LOOKS, soilShown } from './physics/soil.js';
import { elevAt, terrainAt } from './physics/terrain.js';
import { v30WallHit } from './physics/touge.js';
import { createBlowingDust } from './render/blowing-dust.js';
import { createCockpit } from './cockpit/cockpit.js';
import { createPassenger, createStanding, driveOf, wear } from './driver/door.js';
import { insideOf } from './cockpit/interiors/outside.js';
import * as cabinFiles from './core/cabin-files.js';
import { isPhone } from './core/device.js';
import { pictureOf } from './core/quality.js';
import { loadShade } from './core/load.js';
import { moveCamera } from './render/camera.js';
import { createCar } from './render/car.js';
import { rehearsal } from './render/car-pictures.js';
import { DRAWN, createContact } from './render/contact.js';
import { createCover } from './render/cover.js';
import { createEarth } from './render/earth.js';
import { createHollows } from './render/hollows.js';
import { createMarks } from './render/effects.js';
import { createGuideLine } from './render/guide.js';
import { makeZonePaint } from './physics/judging-door.js';
import { createLife } from './render/life.js';
import { carMaterials } from './render/materials.js';
import { createLeaves } from './render/leaves.js';
import { createRain } from './render/rain.js';
import { createRenderer } from './render/renderer.js';
import { createFlex } from './render/flex.js';
import { createRubber } from './render/rubber.js';
import { createSmoke } from './render/smoke.js';
import { createStance, feetOf } from './render/stance.js';
import { createSteeringWheel } from './render/steering-wheel.js';
import { createTowing } from './render/towing.js';
import { createWater } from './world/build/door.js';
import { loadPhotos } from './world/photos.js';
import { createSurfaces } from './world/surface.js';
import { filesFor } from './core/choose.js';
import { sceneryOf, themeOf } from './core/venue-files.js';
import { createEndless } from './world/endless-door.js';
import { createTrack, trackMaterials } from './world/track.js';
import { createStillShade } from './world/still-shade.js';
import { createPoleLight } from './world/pole-light.js';
import { createWornRoad } from './world/worn-road.js';
import { createPeopleDoor } from './people/door.js';
import { AIR, beamsIn, METRE, mistOf, reliefOf } from './world/air.js';
import { CAR_SUN } from './world/canopy.js';
import { lampPower, skyFor } from './world/weather.js';
import { mirrorCar } from './world/wet.js';
import { createWildDoor } from './wildlife/door.js';

/** scenery: from loadScenery(). */
export function createStage(canvas, scenery) {
  const renderer = createRenderer(canvas), rain = createRain(canvas), surfaces = createSurfaces();
  const phone = isPhone(window), cover = createCover(), leaves = createLeaves(), marks = createMarks(), earth = createEarth(surfaces.ruts, cover), smoke = createSmoke(cover, surfaces.lampsOn), kinds = carMaterials(null, true), life = createLife(surfaces.shape), cockpit = createCockpit(renderer.cabin, undefined, cabinFiles, { most: isPhone(window) ? 1024 : undefined, prepare: group => renderer.seat(group) }), stance = createStance(), contact = createContact(), flex = createFlex(), rubber = createRubber(marks.add), guide = createGuideLine(), towing = createTowing(), towed = createContact(), dust = createBlowingDust(), hollows = createHollows(surfaces, SOIL_LOOKS, soilShown);
  const sceneShade = createStillShade(renderer.gl), poles = createPoleLight(), worn = createWornRoad(renderer.gl);
  let begin; // called with the first picture
  let drawn = 0, gathered = false, mirrored = () => {}; // pictures since the light has changed
  const afterFirst = new Promise(done => { begin = () => setTimeout(done, 600); }), people = createPeopleDoor(surfaces, renderer, afterFirst, phone), wild = createWildDoor(surfaces, afterFirst), ready = group => renderer.prepare(group), materials = trackMaterials(surfaces, scenery, people, ready);
  afterFirst.then(() => smoke.paint());
  let rope, car, camped = 0, shown, feet = feetOf(), track, hills, river, lamps = 0, place, photographed, weatherNow = {}, wet = false, inside = false, ago = 0, gone = 0; // gone: units driven, for the streaks of speed
  renderer.early = (gl, camera, width, height) => { hollows.prepare(gl, camera); cover.prepare(gl, camera, renderer.scene.children.filter(o => o.isGroup && o !== track.group && o !== river?.group), !inside && smoke.count > 0, width, height); };
  canvas.addEventListener('webglcontextlost', surfaces.photos.lost);
  const wanted = { small: phone, ready }, passenger = createPassenger(kinds, afterFirst, wanted), standing = createStanding(kinds, wanted), steering = createSteeringWheel();
  afterFirst.then(() => cockpit.seat(wanted));
  renderer.scene.add(marks.mesh, leaves.mesh, hollows.mesh, ...earth.meshes, smoke.shade, smoke.mesh, life.mesh, guide.mesh);
  let tall, room, outside, zonePaint; // tall: height of the car. room: the shop, while the car stands in it. outside: { sky, env, wet } of the track
  /** The light on the car. */
  function shine({ sky, env, wet, glare }) { kinds.setEnv(env, glare, !!room); surfaces.light(sky, wet ? 1 : 0); kinds.grime.light(sky); towing.shine({ env, glare, sky, indoors: !!room }); }
  let gloom = 0; // how dark the cave around the truck is
  function dim(dark, tint = [0, 0, 0]) {
    if (!dark && !gloom) return;
    const { sky } = outside, less = { ...sky, ambSky: sky.ambSky.map((v, i) => v * (1 - dark) + dark * (0.07 + 0.4 * tint[i])), sunCol: sky.sunCol.map(v => v * (1 - dark)) };
    renderer.dim(dark, tint); gloom = dark; smoke.light(less); earth.light(less);
    const power = Math.max(lamps, dark); kinds.setLamps(power); towing.shine({ lamps: power });
    for (const o of renderer.scene.children) if (o.isGroup && o !== track.group) o.traverse(({ material: m }) => { if (m?.envMap) m.envMapIntensity = (m.userData.mirrors ??= m.envMapIntensity) * (1 - 0.95 * dark); });
  }
  let relief, air = 0; // heights of the ground, for the mist; when it was last looked at where the ground has no end
  /** Mist in low places. Endless ground is looked at again on the way, and the mist follows slowly. */
  function mist(sim, { x, y }, dt, on) {
    const T = sim.track, { value } = AIR.uMist, high = T.elev ? (a, b) => elevAt(T, a, b) : () => 0, fresh = !relief;
    if (fresh || T.endless && (air += dt) > 3) { air = 0; relief = reliefOf(high, T.endless ? [x, y, 1100 * METRE] : [T.ww / 2, T.wh / 2, Math.max(T.ww, T.wh) / 2]); }
    const [thick, thin, low] = mistOf(relief, weatherNow), step = fresh ? 1 : Math.min(1, dt * 0.15), sky = outside.sky.sunCol;
    value.set(on ? thick : 0, value.y + (thin - value.y) * step, value.z + (low - value.z) * step, (value.w + dt * 0.0008) % 1);
    AIR.uMistSun.value.set(...sky).multiplyScalar(on ? 0.16 * Math.min(1, thick * METRE / 0.0012) : 0);
  }
  let beam;
  /** What the headlights light up in mist and rain, and whose lamps shine into the smoke. */
  function beams({ state }, pose, view, still, on) {
    const much = on ? beamsIn(lamps, AIR.uMist.value.x, wet) : 0, other = state.v39?.b || (state.bots || []).reduce((best, b) => { const d = (b.x - pose.x) ** 2 + (b.y - pose.y) ** 2; return !b.gone && d < best.d ? { b, d } : best; }, { d: 4e5 }).b;
    smoke.partner(still || lamps < 0.4 ? null : other, pose.z, lamps);
    if (much && beam === undefined) { beam = null; import('./render/beam.js').then(m => { beam = m.createBeam(); renderer.scene.add(beam.mesh); }).catch(e => console.info('No beams', e)); }
    beam?.update(much, pose, state.car.len, view.eye);
  }
  const middle = state => state._g34?.h || 5; // height of the centre of gravity
  return {
    renderer,
    get lamps() { return lamps; }, // how bright the headlights are
    /** f(reflections): called when the cars can mirror the real surroundings. */
    set onMirror(f) { mirrored = f; },
    photos: surfaces.photos,
    ground: { mark: d => marks.add(d, (x, y, z) => track.land.under(x, y, z + DRAWN)), rut: earth.rut, clod: earth.clod, clear() { marks.clear(); rubber.clear(); earth.clear(); }, get count() { return { ...earth.count, net: hollows.count }; } }, // what the tyres leave behind
    get hills() { return hills; }, // for the camera
    spot: () => renderer.spot(tall), // for what the HUD shows at the car
    get car() { return car; }, get trailer() { return towing.now; }, get tail() { return towing.tail; }, get shownLen() { return shown.meta.dims.len; }, // tail: x of the trailer's back in the truck's model
    get cockpit() { return cockpit.now; }, get driver() { return cockpit.driver; }, passenger, standing, life, wild, smoke, // for the checks
    get track() { return track; }, get land() { return track.land; }, get crowd() { return track.crowd; }, // [[x, y]] where people stand
    /** key: track id. Returns the reflections, which the other cars need too. */
    setTrack(sim, key, weather, world) {
      if (track) { renderer.scene.remove(track.group); track.dispose(); }
      if (river) { renderer.scene.remove(river.group); river.dispose(); river = undefined; }
      const T = sim.track;
      place = key; relief = undefined;
      track = T.endless ? createEndless({ track: T, phone, scenery: sceneryOf(filesFor(key).scenery) }, materials) : createTrack({ key, track: T, pad: sim.pad, world, lush: pictureOf(sim.save.opts, phone).lush, phone }, materials);
      renderer.scene.add(track.group);
      wild.enter(track, T, key, sim.save.custom);
      if (T.water) renderer.scene.add((river = createWater(T.water, cover)).group);
      hollows.ground(track.land);
      hills = T.elev && { height: (x, y) => elevAt(T, x, y), wall: (x, h, y) => v30WallHit(T, x, h, y), cave: T.endless && ((x, y) => T.endless.under?.room(x, y, T.endless.METRE)) };
      return this.setLight(sim, weather);
    },
    /** The graphics card was gone and is back: what was worked out on it is made again. Returns the reflections. */
    again(sim) { hollows.again(); return this.setLight(sim, weatherNow); },
    /** Other weather or another time of day over the same track. Returns the reflections too. */
    setLight(sim, weather) {
      const theme = themeOf(place, sim.track.theme), sky = skyFor(theme, weather), env = renderer.setSky(sky);
      photographed = theme.photos; surfaces.photos.snowFrom.value = theme.snowFrom || 1e9; surfaces.photos.snowTo.value = theme.snowTo || 1e9;
      drawn = 0; weatherNow = weather;
      cockpit.light(sky, env);
      wet = weather.sky === 'rain';
      outside = { sky, env, wet };
      if (!room) shine(outside);
      smoke.light(sky);
      earth.light(sky);
      leaves.light(sky);
      river?.light(sky);
      lamps = lampPower(weather) * (sky.lamplit ? 0.35 : 1); // under floodlights they hardly add anything
      kinds.setLamps(lamps);
      towing.shine({ lamps });
      track.light({ night: 0.75, dusk: 0.5 }[weather.tod] || 0, sky, env);
      sceneShade.set(track, sky, weather); worn.light(sky);
      return env;
    },
    /** model: from loadCar(). If it is broken, this throws and the car before stays. extra: something that stands beside the car. id: of a car of the game, which may have an interior of its own. */
    setCar(model, { extra, id } = {}) {
      const made = createCar(model, kinds, this.insideOf(model, id), id && (() => afterFirst.then(() => loadShade(id))));
      if (extra) made.group.add(extra);
      if (id) afterFirst.then(() => setTimeout(() => { if (car === made) cockpit.prepare(id); }, room ? 4000 : 0)); // in the shop, where cars are looked through one after the other, its cabin does not hold up the next car
      if (car) { car.group.removeFromParent(); car.dispose(); }
      (room || renderer).scene.add((car = made).group);
      passenger.enter(car, id);
      shown = model;
      feet = feetOf(model.meta.wheels, model.meta.dims.len, model.meta.dims.wid);
    },
    /** Resolves when the shaders are there that this car needs beyond those of any other, so that showing it does not stop the page. */
    async ready(model) {
      const { group, done } = rehearsal(model, kinds);
      try { await renderer.prepare(group); } finally { done(); }
    },
    /** Makes the shaders of a room, and of the car in it, while the car still stands on its track. Resolves to the room. */
    async furnish(next) { await renderer.furnish(next.scene, car.group); return next; },
    /** Puts the car into a room, from shop/room.js, or with nothing back onto its track. */
    stand(next) {
      if (next === room) return;
      room = next;
      towing.leave();
      standing.enter();
      car?.unfold(room ? 0 : camped);
      towing.unfold(room ? 0 : camped);
      renderer.enter(room && { scene: room.scene, prepare: camera => room.prepare(camera, shown.meta.dims, car) });
      if (car) (room || renderer).scene.add(car.group);
      shine(room || outside);
      if (room) setTimeout(() => { if (room) this.ready().catch(e => console.info(e)); }, 800); // the light is another one here: for the cars that will be looked at
    },
    /** The car in that room. view: { eye, target, fov, aside, near }. both: with the trailer behind it. */
    drawIn(sim, pose, view, both) {
      car.update(pose, { lock: sim.lock, hand: false, braking: false, cgHeight: 5, inside: false, open: false });
      passenger.update(0, false);
      kinds.grime.update(false, car.inner, car.wheels, 0);
      towing.park(both && pose, room.scene);
      surfaces.lamps(0, pose, sim.state.car.len, shown.meta.dims, false);
      renderer.draw(view, [0, 0, 0]);
    },
    /** Paint, stripes, wheels, tyres and ride height: of the car in use, or of one in the Workshop. */
    dress(sim, { id, look, paint, ride, builtin, tread, extras, stands } = sim.car) {
      const finish = WFINS[look.wFin]?.[1];
      wear(sim.save.outfit);
      cockpit.dress({ look, paint, finish });
      const looks = { id, look, paint, ride, builtin, finish, tread, extras, stands, clearGlass: sim.save.opts.clearGlass !== false };
      car.dress(looks);
      flex.fill(stands?.psi);
      towing.dress(shown, sim, looks);
    },
    unfold(amount) { camped = amount; if (!room) { car?.unfold(amount); towing.unfold(amount); } }, // tent and awning, 0 to 1
    /** For createCar(): what is seen through the windows of a car that is empty in its model. */
    insideOf(model, id) { const inside = id && insideOf({ id, ...model.meta.dims }); return inside && { ...inside, material: surfaces.shape }; },
    /** Builds the driver's seat and makes its shaders one after the other, before anybody sees it: all at once they stop a phone for seconds. told(share): how far it is. */
    async sit(sim, told) {
      const use = () => cockpit.use(sim.state.car, shown);
      use();
      await renderer.seat(undefined, told);
      if (!cockpit.coming) return;
      await cockpit.coming; // the car's own, at full detail
      use();
      await renderer.seat();
    },
    /** The camera, one frame on. seen: the pose with the size of the car. view: { camera, zoom, time, driver }, see moveCamera. */
    look(sim, seen, view, dt) {
      tall = seen.h || 14;
      if (view.camera.cockpit) cockpit.use(sim.state.car, shown);
      return moveCamera(sim.cam, seen, { ...view, hills, burnout: sim.state.dg?.phase === 'box' && sim.state.dg.burnt > 0.15, upright: renderer.aspect < 1, seat: (cam, car, by) => cockpit.look(cam, car, middle(sim.state), by, view.driver?.up) }, dt);
    },
    /** pose: what readPose() just read. Puts the car's wheels on hills and ramps. dt: since the step before; leave it out for a car that stands. */
    settle(sim, pose, dt) {
      stance.settle(pose, sim.state, sim.track, feet, dt ?? 1);
      const under = sim.state.feet = car?.feet; // for the marks that its tyres leave
      contact.settle(pose, sim.state, sim.track, under, track?.land, dt);
      towing.settle(pose, sim.state, sim.track, towed, track?.land, dt);
      if (dt) rubber.lay(pose, sim.state, sim.track, under);
      return flex.settle(sim, pose, car?.tyres, dt);
    },
    /** After each step of the physics. */
    step(dt, sim) { if (inside) cockpit.step(dt, sim.state, middle(sim.state), sim.cam.shake); },
    /** pose: from pose.js. view: from look(), plain: without the racing line. sound: revs and the mood of the crowd; without it the car is only being looked at, in the menu. */
    draw(sim, pose, view, dt, sound) {
      const { state } = sim, still = !sound, { opts } = sim.save, draws = pictureOf(opts, phone);
      inside = !!view.inside; ago = dt;
      const wheel = steering.turn(pose.vsteer, sim.lock, dt, state.car.kind === 'open');
      car.update(pose, { dt, eye: view?.eye, spins: draws.spin && sim.track.surf !== 'dirt', lock: sim.lock, wheel, hand: state.hand, braking: !still && (state.braking || state.cd > 0), back: !still && (state.crawl ? state.crawl.back : state.gear === 0), cgHeight: middle(state), inside, open: inside && cockpit.now.open });
      passenger.update(wheel, !inside && (car.seeThrough || state.car.kind === 'open'), dt, still ? undefined : driveOf(state, sound.revs.rpm / sound.revs.engine.red));
      kinds.grime.update(opts.dirt !== false && !still && state.grime, car.inner, car.wheels, dt);
      towing.draw(pose, renderer.scene, state, !still && state.braking, opts.dirt !== false && !still, dt);
      cover.follow(car);
      mirrorCar(car.group.userData.movers[0].matrix);
      track.update(state, dt, view);
      renderer.volume = draws.clouds;
      renderer.pass(dt || 0);
      if (renderer.clouds) CAR_SUN.value *= renderer.clouds.sunAt(pose.x, pose.z, pose.y);
      mist(sim, pose, dt || 0, draws.mist);
      dim(track.dark || 0, track.tint);
      leaves.update(track.woods && opts.ambience !== false, state, track.height, dt);
      renderer.glow = draws.glow; renderer.film = opts.film === false ? 0 : 1;
      renderer.rebuild = draws.rebuild;
      renderer.ride = view.ride && !still && opts.rush !== false ? { vx: pose.vx, vz: pose.vy, ground: pose.z, beside: sim.track.width / 2 + 35, gone: (gone += pose.sp * dt || 0) } : null;
      renderer.mirror = wet && draws.puddles;
      if (state.judged && !zonePaint) renderer.scene.add((zonePaint = makeZonePaint(surfaces.shape)).mesh);
      zonePaint?.update(still ? null : state.judged, sim.track, track.land);
      guide.update(sim, still || view.plain || sim.track.course || sim.track.cruise ? 'off' : opts.line || 'full');
      const dry = !still && !wet && sim.track.surf === 'dirt';
      smoke.update(state.parts, dust.update(sim, dt, dry && opts.ambience !== false), view);
      earth.update(clockOf(state));
      river?.update(state, pose, shown?.meta.dims, dt);
      const deep = draws.deepRuts && sim.track.surf === 'dirt';
      if (deep !== track.land.soft) track.land.soften(deep);
      hollows.follow(state.soil?.map, pose, (x, y) => terrainAt(sim.track, x, y, state.gi).h);
      wild.update(pose, view, weatherNow, dt, !still && opts.ambience !== false, renderer.info.triangles, (state.dg?.opp ? [state.dg.opp] : state.bots || []).filter(b => !b.gone));
      life.update(state, pose, dt, !still && opts.ambience !== false, hills?.height, wild.here, sim.track.cruise);
      surfaces.move(dt, still ? 0 : sound.mood, still ? 0 : state.sp);
      surfaces.lamps(Math.max(lamps, gloom), pose, state.car.len, shown?.meta.dims, !still && (state.braking || state.cd > 0), sim.params.kit?.on.includes('bar'), towing.behind(pose));
      if (state.rope && !rope) { rope = {}; import('./render/accessories/rope.js').then(m => { rope = m.createRope(kinds); renderer.scene.add(rope.group); }).catch(e => { rope = undefined; console.info('No rope', e); }); }
      rope?.update?.(state.rope, state.car.id, car.inner);
      surfaces.detail(draws.detail, draws.sheen);
      if (draws.photos) loadPhotos(surfaces.photos, photographed);
      surfaces.photos.update(dt, draws.photos);
      track.detail(draws.detail, draws.shade);
      surfaces.see((sim.track.theme === 'touge' || !!sim.track.survey) && !inside, pose);
      sceneShade.update(dt || 0, draws.sceneShade, pose);
      worn.update(sim.track, draws.wornRoad, pose);
      poles.update(track, sim.track, lamps, draws.poleLight, state, pose, dt || 0);
      renderer.contrast = sceneShade.contrast;
      beams(sim, pose, view, still, draws.beams);
      rain.draw(wet, { speed: still ? 0 : Math.min(1.2, state.sp / 500), steer: Math.max(-1, Math.min(1, state.steer || 0)) }, dt);
      begin();
      if (renderer.clouds && !gathered && (still || state.cd > 0)) { gathered = true; drawn = Math.min(drawn, 1); } // the first time they come a little later than the track: the cars mirror them too
      if (++drawn === 3 && draws.detail) { // the shadows are there, and the player still waits for the start
        const env = renderer.lookAround([pose.x, pose.z, pose.y], renderer.scene.children.filter(o => o.isGroup && o !== track.group && o !== river?.group || o === smoke.mesh || o === smoke.shade || o === marks.mesh));
        if (env) { outside.env = env; kinds.setEnv(env); towing.shine({ env }); mirrored(env); }
      }
      renderer.draw(view, [pose.x, pose.z, pose.y], inside && { ...cockpit.draw(state, view, { engine: { rpm: sound.revs.rpm, red: sound.revs.engine.red }, wheel, mirrors: opts.mirrors !== false, aspect: renderer.aspect }, dt), thin: on => { track.thin(on); hollows.thin(on); guide.hide(on); } });
    },
  };
}
