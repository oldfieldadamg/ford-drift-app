// Drive modes: the presets each car comes with, and the player's own tune kept beside them.
import { CAR, PARAM_DEFS, TYRES } from './car-data.js';
import { curCar, lookOf, refreshParams, setLook, setTune, tuneOf, v47Base, v47BbIdeal, v48HasOffMode, v48Kit, v48Soft } from './cars.js';
import { persist, toast } from './events.js';
import { v26Ensure } from './settings.js';
import { v48OffTrack } from './track.js';
import { clamp } from './util.js';

function v26Starter(sim,car){ // the drive modes every car comes with
 v47Base(car);
 const b=Object.assign({},CAR.base,car.base||{}),D={};PARAM_DEFS.forEach(d=>D[d.k]=d);
 const cl=(k,v)=>clamp(v,D[k].min,D[k].max),truck=car.kind==='truck'||car.kind==='suv',s0=v48Soft(car),front=cl('front',b.front-2);
 const L=[{n:'Drift',s:1,ty:'drift',d:'Easy slides: drift tyres, low grip, light stability control.',
  t:{grip:D.grip.min,oversteer:cl('oversteer',clamp(Math.max(b.oversteer*1.2,b.oversteer+0.08),0.6,1)),steerRate:cl('steerRate',b.steerRate*1.12),hbGrip:cl('hbGrip',Math.min(b.hbGrip,1.0)),
   stability:0,yawResp:cl('yawResp',b.yawResp*1.1),front,bbias:cl('bbias',Math.round(v47BbIdeal(front,b.cgh)*100))}}]; // keep the brakes balanced when a mode moves the weight
 if(v48HasOffMode(car))L.push({n:'Off-road',s:1,ty:truck?'mt':'rally',d:'Loose surfaces: mud-terrain tyres, stability control off, softer suspension, 40/60 front/rear torque split on AWD cars.',
  t:{offroad:cl('offroad',Math.max(b.offroad+0.35,0.6)),grip:cl('grip',b.grip*0.92),oversteer:cl('oversteer',b.oversteer*1.1),stability:0,awdF:cl('awdF',40),soft:cl('soft',s0+0.15)}});
 else if(v48Kit(sim,car))L.push({n:'Rally',s:1,ty:'rally',d:'Rally kit: lifted 60 mm, soft rally suspension, gravel tyres, stability control off. Still a road car underneath: an off-roader is quicker on dirt.',
  t:{offroad:cl('offroad',Math.max(b.offroad+0.3,0.55)),grip:cl('grip',b.grip*0.95),oversteer:cl('oversteer',b.oversteer*1.1),stability:0,ride:60,soft:cl('soft',s0+0.3),awdF:cl('awdF',40)}});
 L.push({n:'Sport / Track',s:1,ty:'semi',d:'Grip racing: sticky semi-slicks, planted rear, more stability control.',
  t:{grip:cl('grip',b.grip*1.2),oversteer:cl('oversteer',b.oversteer*0.6),stability:cl('stability',b.stability*1.2),yawResp:cl('yawResp',b.yawResp*1.05)}});
 L.push({n:'Drag',s:1,ty:'semi',d:'Straight-line launches: sticky tyres, calm steering.',
  t:{grip:cl('grip',b.grip*1.25),oversteer:cl('oversteer',b.oversteer*0.5),stability:cl('stability',b.stability*1.4),yawResp:cl('yawResp',b.yawResp*0.9)}});
 L.push({n:'Stock',s:1,ty:truck?'at':'sport',d:'The car exactly as it comes'+(truck?' (all-terrain tyres).':'.'),t:{}});
 return L;
}
export function v26ApplyPreset(sim,car,p){ // v38Use() is the way in: it also keeps the player's own tune
 const t={};for(const k in p.t){const d=PARAM_DEFS.find(x=>x.k===k);if(d&&isFinite(+p.t[k]))t[k]=clamp(+p.t[k],d.min,d.max);}
 setTune(sim,car.id,t);if(p.ty&&TYRES[p.ty])setLook(sim,car,{tyre:p.ty});
 refreshParams(sim);persist(sim);
 if(sim.mode!=='menu'){toast(sim,'PRESET: '+p.n.toUpperCase(),'#4aa3ff');if(sim.G)sim.G.v48off=v48OffCtx(sim,sim.G);}
}
export const V38_DEF={drift:'s:Drift',offroad:'s:Off-road',ta:'s:Sport / Track',race:'s:Sport / Track',drag:'s:Drag'};
export function v38State(sim){if(!sim.save.gmTune||typeof sim.save.gmTune!=='object')sim.save.gmTune={};for(const k in V38_DEF)if(!sim.save.gmTune[k])sim.save.gmTune[k]=V38_DEF[k];
 if(!sim.save.tuneTag||typeof sim.save.tuneTag!=='object')sim.save.tuneTag={};if(!sim.save.myTune||typeof sim.save.myTune!=='object')sim.save.myTune={};}
export function v38Presets(sim,car){v26Ensure(sim);const L=[];v26Starter(sim,car).forEach(p=>L.push(['s:'+p.n,p]));(sim.save.presets[car.id]||[]).forEach(p=>L.push(['u:'+p.n,p]));return L;}
export function v38Find(sim,car,key){
 const L=v38Presets(sim,car),by=k=>{const f=L.find(x=>x[0]===k);return f?f[1]:null;};
 return by(key)||(key==='s:Off-road'?by('s:Rally'):key==='s:Rally'?by('s:Off-road'):null);
}
export function v38Use(sim,car,key,force){ // make the car's tune match the choice; your own tune is kept aside and comes back with "My tune"
 key=v48Key(sim,car,key);v38State(sim);const cur=sim.save.tuneTag[car.id]||'mine';
 if(!force&&cur===key)return;
 if(key==='mine'){if(cur==='mine')return;const m=sim.save.myTune[car.id];v26ApplyPreset(sim,car,{n:'My tune',t:m?m.t:{},ty:m?m.ty:'sport'});sim.save.tuneTag[car.id]='mine';persist(sim);return;}
 const p=v38Find(sim,car,key);if(!p)return;
 if(cur==='mine')sim.save.myTune[car.id]={t:Object.assign({},tuneOf(sim,car.id)),ty:lookOf(sim,car).tyre||'sport'};
 v26ApplyPreset(sim,car,p);sim.save.tuneTag[car.id]=key;persist(sim);
}
export function v38Mode(sim){ // which drive-mode choice counts: the game mode, or off-road on dirt tracks
 const m=(sim.save.gm&&sim.save.gm.mode)||'drift';return m!=='drag'&&v48OffTrack(sim,sim.save.track)?'offroad':m;
}
export function v47Migrate(sim){v38State(sim);if(sim.save.gmTuneV===47)return;
 const ren={'s:Grip':'s:Sport / Track','s:Dirt':'s:Off-road'};
 for(const id in sim.save.tuneTag){const t=sim.save.tuneTag[id];if(ren[t])sim.save.tuneTag[id]=ren[t];}
 Object.assign(sim.save.gmTune,{drift:V38_DEF.drift,offroad:V38_DEF.offroad,ta:V38_DEF.ta,race:V38_DEF.race,drag:V38_DEF.drag}); // each game mode starts on its drive mode
 sim.save.gmTuneV=47;persist(sim);}
export function v48OffCtx(sim,c){const car=(c&&c.car)||curCar(sim),tag=(sim.save.tuneTag||{})[car.id];return v48OffTrack(sim,c&&c.track?c.track:sim.save.track)||tag==='s:Off-road'||tag==='s:Rally';}
export function v48Key(sim,car,key){if(key==='s:Off-road'&&!v48HasOffMode(car)&&v48Kit(sim,car))return 's:Rally';return key;}
export function v48WithPreset(sim,car,key,fn){ // run fn with the car temporarily on a drive mode (the player's own tune is put back after)
 const id=car.id,t0=JSON.parse(JSON.stringify(tuneOf(sim,id)||{})),lk=sim.save.lookBy&&sim.save.lookBy[id]?JSON.parse(JSON.stringify(sim.save.lookBy[id])):undefined;
 sim.botKit=1;try{const p=v38Find(sim,car,v48Key(sim,car,key));if(p){const t={};for(const k in p.t){const d=PARAM_DEFS.find(x=>x.k===k);if(d&&isFinite(+p.t[k]))t[k]=clamp(+p.t[k],d.min,d.max);}
  setTune(sim,id,t);if(p.ty&&TYRES[p.ty])setLook(sim,car,{tyre:p.ty});}return fn();}
 finally{sim.botKit=0;setTune(sim,id,t0);if(lk===undefined){if(sim.save.lookBy)delete sim.save.lookBy[id];}else sim.save.lookBy[id]=lk;}}
