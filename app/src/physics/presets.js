// Drive modes: the presets each car comes with, and the player's own tune kept beside them.
import { CAR, PARAM_DEFS, TYRES } from './car-data.js';
import { setupTune } from './chassis.js';
import { angleIn } from './drift-mode.js';
import { curCar, lookOf, refreshParams, setLook, setTune, tuneOf, v27DriveOfDefault, v47Base, v47BbIdeal, v48HasOffMode, v48NoKit, v48Soft } from './cars.js';
import { isEndless } from './endless-door.js';
import { persist, toast } from './events.js';
import { isFree, isOpen, modeUnder } from './parts.js';
import { v26Ensure } from './settings.js';
import { v48OffTrack } from './track.js';
import { clamp } from './util.js';

function v26Starter(car){ // the drive modes a car comes with: Off-road for trucks and SUVs only, Sport / Track and Stock only for formula cars
 v47Base(car);
 const b=Object.assign({},CAR.base,car.base||{}),D={};PARAM_DEFS.forEach(d=>D[d.k]=d);
 const cl=(k,v)=>clamp(v,D[k].min,D[k].max),truck=car.kind==='truck'||car.kind==='suv',s0=v48Soft(car),front=cl('front',b.front-2);
 const L=[{n:'Drift',s:1,ty:'drift',d:'Drift tires, 65\u00b0 of steering angle and drift handling, in every game type. Grips less in corners than the other modes.',
  t:{grip:D.grip.min,oversteer:cl('oversteer',clamp(Math.max(b.oversteer*1.2,b.oversteer+0.08),0.6,1)),steerRate:cl('steerRate',b.steerRate*1.12),hbGrip:cl('hbGrip',Math.min(b.hbGrip,1.0)),
   stability:0,yawResp:cl('yawResp',b.yawResp*1.1),front,bbias:cl('bbias',Math.round(v47BbIdeal(front,b.cgh)*100))}}]; // keep the brakes balanced when a mode moves the weight
 const off=v48HasOffMode(car);
 if(off)L.push({n:'Off-road',s:1,ty:truck?'mt':'rally',d:'Loose surfaces: mud-terrain tyres, stability control off, softer suspension, 40/60 front/rear torque split on AWD cars.',
  t:{offroad:cl('offroad',Math.max(b.offroad+0.35,0.6)),grip:cl('grip',b.grip*0.92),oversteer:cl('oversteer',b.oversteer*1.1),stability:0,awdF:cl('awdF',40),soft:cl('soft',s0+0.15)}});
 L.push({n:'Dirt',s:1,ty:'rally',d:'Gravel and packed dirt: rally tyres, soft suspension, '+(off?'':'lifted 60 mm, ')+'stability control off.'+(off?'':' An off-roader is still quicker on rough ground.'),
  t:{offroad:cl('offroad',Math.max(b.offroad+0.3,0.55)),grip:cl('grip',b.grip*0.95),oversteer:cl('oversteer',b.oversteer*1.1),stability:0,...(off?{}:{ride:60}),soft:cl('soft',s0+(off?0.1:0.3)),awdF:cl('awdF',40)}});
 L.push({n:'Sport / Track',s:1,ty:'semi',d:'Grip racing: sticky semi-slicks, planted rear, more stability control.',
  t:{grip:cl('grip',b.grip*1.2),oversteer:cl('oversteer',b.oversteer*0.6),stability:cl('stability',b.stability*1.2),yawResp:cl('yawResp',b.yawResp*1.05)}});
 L.push({n:'Drag',s:1,ty:'semi',d:'Straight-line launches: sticky tyres, calm steering.',
  t:{grip:cl('grip',b.grip*1.25),oversteer:cl('oversteer',b.oversteer*0.5),stability:cl('stability',b.stability*1.4),yawResp:cl('yawResp',b.yawResp*0.9)}});
 L.push({n:'Stock',s:1,ty:truck?'at':'sport',d:'The car exactly as it comes'+(truck?' (all-terrain tyres).':'.'),t:{}});
 return v48NoKit(car)?L.filter(p=>p.n==='Sport / Track'||p.n==='Stock'):L;
}
export function v26ApplyPreset(sim,car,p){ // v38Use() is the way in: it also keeps the player's own tune
 const t={};for(const k in p.t){const d=PARAM_DEFS.find(x=>x.k===k);if(d&&isFinite(+p.t[k]))t[k]=clamp(+p.t[k],d.min,d.max);}
 Object.assign(t,setupTune(p.t),angleIn(p.t));setTune(sim,car.id,t);const ty=sim.as48||isFree(sim,car)?p.ty:modeUnder(sim,car).ty;if(ty&&TYRES[ty])setLook(sim,car,{tyre:ty});
 refreshParams(sim);persist(sim);
 if(sim.mode!=='menu'){toast(sim,'PRESET: '+p.n.toUpperCase(),'#4aa3ff');if(sim.G)sim.G.v48off=v48OffCtx(sim,sim.G);}
}
export const V38_DEF={drift:'s:Drift',offroad:'s:Off-road',dirt:'s:Dirt',ta:'s:Sport / Track',race:'s:Sport / Track',drag:'s:Drag'};
export function v38State(sim){if(!sim.save.gmTune||typeof sim.save.gmTune!=='object')sim.save.gmTune={};for(const k in V38_DEF)if(!sim.save.gmTune[k])sim.save.gmTune[k]=V38_DEF[k];
 if(!sim.save.tuneTag||typeof sim.save.tuneTag!=='object')sim.save.tuneTag={};if(!sim.save.myTune||typeof sim.save.myTune!=='object')sim.save.myTune={};}
export function v38Presets(sim,car){v26Ensure(sim);const L=[];v26Starter(car).forEach(p=>L.push(['s:'+p.n,p]));(sim.save.presets[car.id]||[]).forEach(p=>L.push(['u:'+p.n,p]));return L;}
export function v38Find(sim,car,key){
 const f=v38Presets(sim,car).find(x=>x[0]===key);return f?f[1]:null;
}
export function v38Use(sim,car,key,force){ // make the car's tune match the choice; your own tune is kept aside and comes back with "My tune"
 key=v48Key(car,key);v38State(sim);const cur=sim.save.tuneTag[car.id]||'mine';
 if(!force&&cur===key)return;
 if(key==='mine'){if(cur==='mine')return;keepEdits(sim,car,cur);const m=sim.save.myTune[car.id];sim.save.tuneTag[car.id]='mine';v26ApplyPreset(sim,car,{n:'My tune',t:m?m.t:{},ty:m?m.ty:'sport'});return;}
 const p=v38Find(sim,car,key);if(!p)return;
 if(cur==='mine')sim.save.myTune[car.id]={t:Object.assign({},tuneOf(sim,car.id)),ty:lookOf(sim,car).tyre||'sport'};
 else keepEdits(sim,car,cur);
 const own=!sim.as48&&(sim.save.edits||{})[car.id],e=own&&own[key];sim.save.tuneTag[car.id]=key;
 v26ApplyPreset(sim,car,e?{...p,t:{...p.t,...e.t},ty:e.ty||p.ty}:p);
}
/** What the player set on top of a drive mode or an own tune stays with it, until it is reverted. */
function keepEdits(sim,car,key){
 if(sim.as48)return;const p=v38Find(sim,car,key);if(!p)return;
 const t=Object.fromEntries(Object.entries(tuneOf(sim,car.id)).filter(([k,v])=>v!==p.t[k])),ty=lookOf(sim,car).tyre,all=((sim.save.edits||={})[car.id]||={});
 if(Object.keys(t).length||(p.ty&&ty!==p.ty))all[key]={t,ty};else delete all[key];}
export function v38Mode(sim){ // which drive-mode choice counts: the race type, or the ground: the off-road park, dirt tracks
 const m=(sim.save.gm&&sim.save.gm.mode)||'drift';return m==='drag'||!v48OffTrack(sim,sim.save.track)?m:isEndless(sim.save.track)||['offroad','dirttest','proving','rocktrail','river','park'].includes(sim.save.track)?'offroad':'dirt';
}
/** The drive mode the race type (or the ground) starts this car on. */
export function v51Default(sim,car){v38State(sim);const id=v38Mode(sim);return v48Key(car,sim.save.gmTune[id]||V38_DEF[id]||'mine');}
const pickFor=(sim,car)=>[car.id,sim.save.track,(sim.save.gm&&sim.save.gm.mode)||'drift',sim.save.gm&&sim.save.gm.tandem?1:0].join('|');
/** What the next run uses: the player's pick for exactly this car, track and race type, or else the default. */
export function v51Next(sim,car){const p=sim.save.gmPick;
 return p&&p.for===pickFor(sim,car)&&(p.key==='mine'||v38Find(sim,car,p.key))?p.key:v51Default(sim,car);}
export function v51Pick(sim,car,key){sim.save.gmPick={key,for:pickFor(sim,car)};persist(sim);}
export function v47Migrate(sim){v38State(sim);if(sim.save.gmTuneV>=47)return;
 const ren={'s:Grip':'s:Sport / Track','s:Dirt':'s:Off-road'};
 for(const id in sim.save.tuneTag){const t=sim.save.tuneTag[id];if(ren[t])sim.save.tuneTag[id]=ren[t];}
 Object.assign(sim.save.gmTune,{drift:V38_DEF.drift,offroad:V38_DEF.offroad,ta:V38_DEF.ta,race:V38_DEF.race,drag:V38_DEF.drag}); // each game mode starts on its drive mode
 sim.save.gmTuneV=47;persist(sim);}
const KIT=5000; // what a Rally kit cost
export function v51Drop(sim){const p=sim.save.gmPick;if(p&&p.for!==pickFor(sim,curCar(sim)))delete sim.save.gmPick;} // after the player chose another car, track or race type: it does not come back with the old one
export function v51Migrate(sim){ // v5.1: each race type leads again, Dirt is for every car, so Rally kits are paid back
 const s=sim.save;if(s.gmTuneV>=51)return;
 for(const id in s.tuneTag)if(s.tuneTag[id]==='s:Rally')s.tuneTag[id]='s:Dirt';
 s.gmTune={...V38_DEF};
 const kits=Object.values(s.rally&&typeof s.rally==='object'?s.rally:{}).filter(Boolean).length;
 if(kits)s.credits=Math.max(0,Math.floor(+s.credits||0))+KIT*kits;
 delete s.rally;
 if(s.opts.csHelp===0.8)delete s.opts.csHelp; // the old default
 s.gmTuneV=51;persist(sim);}
export function v53Migrate(sim){const s=sim.save;if(s.gmTuneV>=53)return; // v5.3: the list "Start on" is gone, so what was picked there could not be changed any more
 s.gmTune={...V38_DEF};s.gmTuneV=53;persist(sim);}
/** The SHOP came: upgrades for every car are paid back, and a car keeps all of its sliders (Free build) if the player had moved one that a part opens now. */
export function shopMigrate(sim){const s=sim.save;if(s.shop&&!s.up)return;
 for(const n of Object.values(s.up||{}))for(let l=0;l<Math.min(5,Math.floor(+n)||0);l++)s.credits=(Math.floor(+s.credits)||0)+Math.round(15*Math.pow(l+1,1.8))*10; // what each level cost
 delete s.up;delete s.upOff;if(s.shop){persist(sim);return;} // progress from v4.8 can come later
 for(const car of Object.values(sim.CARS)){
  const under=modeUnder(sim,car),stock={...CAR.base,...car.base},shut=t=>Object.keys(t||{}).filter(k=>!isOpen(sim,car,k)),off=(a,b)=>!(Math.abs(a-b)<=Math.abs(b)*1e-4+1e-9);
  const moved=(t,b)=>shut(t).some(k=>off(t[k],b[k]??stock[k])),own=[...(s.presets?.[car.id]||[]),s.myTune?.[car.id]].filter(Boolean),starters=[{t:{}},...v26Starter(car)];
  const tag=s.tuneTag?.[car.id]||'mine',ty=lookOf(sim,car).tyre;
  if(moved(tuneOf(sim,car.id),under.t)||(tag[0]==='s'&&under.ty&&ty!==under.ty)||own.some(p=>starters.every(q=>moved(p.t,q.t)))||(s.driveBy?.[car.id]&&s.driveBy[car.id]!==v27DriveOfDefault(car)&&!(s.driveBy[car.id]==='rwd'&&v48HasOffMode(car))))(s.free||={})[car.id]=1;}
 s.shop=1;persist(sim);}
export function v48OffCtx(sim,c){const car=(c&&c.car)||curCar(sim),tag=(sim.save.tuneTag||{})[car.id];return v48OffTrack(sim,c&&c.track?c.track:sim.save.track)||tag==='s:Off-road'||tag==='s:Dirt';}
export function v48Key(car,key){ // the nearest drive mode this car has
 if(key[0]!=='s')return key;
 if(v48NoKit(car))return key==='s:Stock'?key:'s:Sport / Track';
 return key==='s:Rally'||(key==='s:Off-road'&&!v48HasOffMode(car))?'s:Dirt':key;}
export function v48WithPreset(sim,car,key,fn){ // run fn with the car temporarily on a drive mode (the player's own tune is put back after)
 const id=car.id,tag0=(sim.save.tuneTag||{})[id],t0=JSON.parse(JSON.stringify(tuneOf(sim,id)||{})),lk=sim.save.lookBy&&sim.save.lookBy[id]?JSON.parse(JSON.stringify(sim.save.lookBy[id])):undefined;
 try{const p=v38Find(sim,car,v48Key(car,key));if(p){if(sim.save.tuneTag)sim.save.tuneTag[id]=v48Key(car,key);const t={};for(const k in p.t){const d=PARAM_DEFS.find(x=>x.k===k);if(d&&isFinite(+p.t[k]))t[k]=clamp(+p.t[k],d.min,d.max);}
  Object.assign(t,setupTune(p.t),angleIn(p.t));setTune(sim,id,t);if(p.ty&&TYRES[p.ty])setLook(sim,car,{tyre:p.ty});}return fn();}
 finally{setTune(sim,id,t0);if(sim.save.tuneTag){if(tag0)sim.save.tuneTag[id]=tag0;else delete sim.save.tuneTag[id];}if(lk===undefined){if(sim.save.lookBy)delete sim.save.lookBy[id];}else sim.save.lookBy[id]=lk;}}
