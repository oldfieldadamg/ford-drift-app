// Settings the driving model reads, with defaults filled in.
import { V26_SKY, V26_TOD } from './weather.js';

export function v26Ensure(sim){
 if(!sim.save.fav||typeof sim.save.fav!=='object')sim.save.fav={};
 if(!Array.isArray(sim.save.recentT))sim.save.recentT=[];if(!Array.isArray(sim.save.recentC))sim.save.recentC=[];
 if(!sim.save.presets||typeof sim.save.presets!=='object')sim.save.presets={};
 if(!sim.save.laps||typeof sim.save.laps!=='object')sim.save.laps={};
 if(!sim.save.wx||typeof sim.save.wx!=='object')sim.save.wx={sky:'clear',tod:'day'};
 if(!V26_SKY[sim.save.wx.sky])sim.save.wx.sky='clear';if(!V26_TOD[sim.save.wx.tod])sim.save.wx.tod='day';
 const o=sim.save.opts;if(o.ghost==null)o.ghost=true;if(o.zones==null)o.zones=true;if(o.tyreSim==null)o.tyreSim=false;
}
const GM_DEF={mode:'drift',taLaps:3,rLaps:3,bots:5,diff:'med',grid:'back',botCars:'mine'};
export function v27GM(sim){if(!sim.save.gm||typeof sim.save.gm!=='object')sim.save.gm={};for(const k in GM_DEF)if(sim.save.gm[k]==null)sim.save.gm[k]=GM_DEF[k];return sim.save.gm;}
const EVERYWHERE=false; // true: judged zones on every track again, worked out by drift-line.js, as in 7.1
/** Courses of Formula Drift, the only ones with judged zones: painted, with cones and marks (Adam, Jan 1, 2027: "remove judging zones for now", "Maybe leave them for formula drift courses"). docs/drift-zones.md */
export const JUDGED=['irwindale','roadatlanta'];
export const hasZones=track=>EVERYWHERE||JUDGED.includes(track);
/** Also the zones that are only worked out? sim.allZones is for tests and tools. */
export const everyZone=sim=>EVERYWHERE||!!sim.allZones;
/** Practice with Drift handling where nothing counts: no zones, score, laps or ghost, only the car and the road. The driving stays that of Drift. */
export const isPlain=sim=>!!sim.practice&&v27GM(sim).mode==='drift'&&!!v27GM(sim).plain;
