// Damage to the player's car: what the game knows of it. The rest (damage/) is loaded when a car that can be bent is on its way.
const CARS = ['mustang', 'ford_mustang_dark_horse_2024', 'ford_gt_2017', 'f150_raptor_r'];

/** get: { sim, stage, clock }. */
export function createDenting(get) {
  let damage, wanted, waits, shown = true;
  const off = () => { damage?.dispose(); damage = undefined; };
  async function load(want) {
    const { id, car } = want;
    const { createDamage } = await import('./damage/index.js');
    if (wanted !== want) return;
    const made = await createDamage(id, car, { get sim() { return get.sim; }, hurt(told) { const { sim } = get; if (sim.mode === 'play' && ![false, 'looks'].includes(sim.save.opts.damage)) sim.hurt(told); }, clod: get.stage.ground.clod, clock: get.clock, height: (x, y) => get.stage.hills?.height(x, y) });
    if (wanted !== want) { made.dispose(); return; }
    damage = made; get.stage.renderer.scene.add(damage.group);
    if (!shown) damage.show(false);
    if (waits) { damage.struck(waits); waits = undefined; }
  }
  /** Loads what this car needs, or lets go of it. True if the damage of before is still the right one. */
  function fits() {
    const { sim, stage: { car } } = get, id = sim.state.car.id, on = CARS.includes(id) && sim.save.opts.damage !== false, wears = (sim.car.extras || []).join();
    if (on && wanted?.car === car && wanted.wears === wears) return !!damage;
    off(); waits = undefined; const want = wanted = on ? { id, car, wears } : undefined;
    const soon = tries => { if (wanted !== want) return; if (wears && !car.fitted && tries) { setTimeout(soon, 500, tries - 1); return; } load(want).catch(e => { console.info('No damage', e); if (wanted === want) wanted = undefined; }); }; // accessories come from a file of their own
    if (on) setTimeout(soon, 2500, 20); // after the first pictures
    return false;
  }
  return {
    get now() { return damage; },
    /** A new run: the car is whole again. */
    begin() {
      waits = undefined; shown = true;
      if (fits()) { damage.repair(); damage.show(true); }
    },
    struck(d) { if (damage) damage.struck(d); else if (wanted && (!waits || d.speed > waits.speed)) waits = d; },
    repair() { waits = undefined; get.sim.hurt(); damage?.repair(); },
    /** on: the road is on the screen, false: the menu, where the setting may change. */
    show(on) {
      shown = on;
      if (on) { const had = !!damage, { sim } = get; if (!fits() && had || sim.save.opts.damage === 'looks') sim.hurt(); } // off, or only looks: it drives as if whole at once
      damage?.show(on);
    },
    update(dt) { damage?.update(dt); },
  };
}
