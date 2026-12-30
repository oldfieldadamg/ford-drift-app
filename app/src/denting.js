// Damage to the player's car: what the game knows of it. The rest (damage/) is loaded when a car that can be bent is on its way.
const CARS = ['mustang', 'ford_gt_2017', 'f150_raptor_r'];

/** get: { sim, stage, clock }. */
export function createDenting(get) {
  let damage, wanted, waits, shown = true;
  const off = () => { damage?.dispose(); damage = undefined; };
  async function load(id, car, wears) {
    const { createDamage } = await import('./damage/index.js');
    if (wanted !== car) return;
    const made = await createDamage(id, car, { get sim() { return get.sim; }, hurt(told) { const { sim } = get; if (sim.mode === 'play' && sim.save.opts.damage !== 'looks') sim.hurt(told); }, clod: get.stage.ground.clod, clock: get.clock, height: (x, y) => get.stage.hills?.height(x, y) });
    if (wanted !== car) { made.dispose(); return; }
    made.wears = wears; damage = made; get.stage.renderer.scene.add(damage.group);
    if (!shown) damage.show(false);
    if (waits) { damage.struck(waits); waits = undefined; }
  }
  return {
    get now() { return damage; },
    /** A new run: the car is whole again. */
    begin() {
      const { sim, stage: { car } } = get, id = sim.state.car.id, on = CARS.includes(id) && sim.save.opts.damage !== false, wears = (sim.car.extras || []).join();
      waits = undefined; shown = true;
      if (damage && on && damage.car === car && damage.wears === wears) { damage.repair(); damage.show(true); return; }
      off(); wanted = on ? car : undefined;
      const soon = tries => { if (wanted !== car) return; if (wears && !car.fitted && tries) { setTimeout(soon, 500, tries - 1); return; } load(id, car, wears).catch(e => console.info('No damage', e)); }; // accessories come from a file of their own
      if (on) setTimeout(soon, 2500, 20); // after the first pictures
    },
    struck(d) { if (damage) damage.struck(d); else if (wanted && (!waits || d.speed > waits.speed)) waits = d; },
    repair() { waits = undefined; get.sim.hurt(); damage?.repair(); },
    show(on) { shown = on; damage?.show(on); },
    update(dt) { damage?.update(dt); },
  };
}
