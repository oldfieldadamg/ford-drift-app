// Tandem: a second car in Drift. How it drives is in partner.js, fetched with the first such run (tandem-door.js).
import { drivePartner, meetPartner } from './tandem-door.js';

export const V39 = { bonus: 1.5 }; // points while both slide close to each other
export const V39_TRACKS = ['depot', 'ddc', 'ebisukita', 'ebisunishi', 'lydden', 'ebisuminami', 'mcentral', 'mctoday', 'burnyard', 'irwindale', 'm1concourse', 'motorland',
  'usair', 'usairrev', 'usairmid', 'usairmidrev', 'usairfull', 'usairfullrev', 'usairoval', 'usairovalrev', 'usairpits', 'usairpitsrev', 'grange', 'grangerev', 'grangeeast', 'grangeeastrev', 'grangewest', 'grangewestrev'];
export const v39Ok = id => V39_TRACKS.includes(id);
export const v39On = sim => !!(sim.save.gm && sim.save.gm.tandem);
export const v39Spawn = (sim, c, T) => meetPartner(sim, c, T, !!sim.save.gm.chased);
export const v39Step = drivePartner;
