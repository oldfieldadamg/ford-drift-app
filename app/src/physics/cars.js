// Cars, their looks and tunes, and what a tune means in physics numbers: effParams().
import { hasAids } from './aids.js';
import { CAR, LIVERIES, LOOK_DEF, PARAM_DEFS, soldOn, STRIPES, TYRES, VKINDS, WFINS, WSTYLES } from './car-data.js';
import { LIPS } from './wheel-look.js';
import { CRAWLERS } from './crawler.js';
import { v4pInfo } from './drivetrain.js';
import { isEndless } from './endless-door.js';
import { gripAsSold } from './grip.js';
import { kitOf, modeUnder, tuneIn } from './parts.js';
import { v48OffTrack } from './track.js';
import { sizeOn } from './tyre-kinds.js';
import { cleanFit, cleanOffsets } from './tyre-size.js';
import { clamp } from './util.js';

export function sanitizeLook(o){
 o=o&&typeof o==='object'?o:{};const r={};
 if(STRIPES[o.stripe])r.stripe=o.stripe;if(/^#[0-9a-f]{6}$/i.test(o.sCol||''))r.sCol=o.sCol.toLowerCase();
 if(isFinite(+o.sW)&&o.sW!=null)r.sW=clamp(+o.sW,0.5,1.8);if(o.pin!=null)r.pin=!!o.pin;
 const wheel=s=>Object.hasOwn(WSTYLES,s)?s:'stock';if(o.wStyle)r.wStyle=wheel(o.wStyle); // a wheel that the game no longer has: the car's own, in the sizes that were chosen
 if(WFINS[o.wFin])r.wFin=o.wFin;if(LIPS[o.wLip])r.wLip=o.wLip;
 if(o.wStyleR&&(Object.hasOwn(WSTYLES,o.wStyleR)||wheel(o.wStyle)!=='stock')){r.wStyleR=wheel(o.wStyleR);if(WFINS[o.wFinR])r.wFinR=o.wFinR;if(LIPS[o.wLipR])r.wLipR=o.wLipR;} // the rear wheels, when they are others
 if(o.rim!=null&&isFinite(+o.rim))r.rim=clamp(+o.rim,14,26);if(o.side!=null&&isFinite(+o.side))r.side=clamp(+o.side,2,9);
 if(isFinite(+o.wWid)&&o.wWid!=null)r.wWid=clamp(+o.wWid,0.7,1.6);if(TYRES[o.tyre])r.tyre=o.tyre;
 const fit=cleanFit(o.fit);if(fit)r.fit=fit;
 const et=cleanOffsets(o.et);if(et)r.et=et;
 if(Object.values(LIVERIES).some(l=>Object.hasOwn(l,o.livery)))r.livery=o.livery;
 return r;
}
export function lookOf(sim,car,own){car=car||curCar(sim);return Object.assign({},LOOK_DEF,sanitizeLook(car.look),{tyre:soldOn(car)},sanitizeLook(own||(sim.save.lookBy||{})[car.id]));} // own: of a friend's car, in place of the player's
export function setLook(sim,car,patch){if(!sim.save.lookBy||typeof sim.save.lookBy!=='object')sim.save.lookBy={};sim.save.lookBy[car.id]=sanitizeLook(Object.assign({},(sim.save.lookBy[car.id]||{}),patch));}
export const curCar=(sim)=>sim.CARS[sim.save.car]||sim.CARS.mustang;
export function tuneOf(sim,id){if(id==='mustang')return sim.save.tune;return sim.save.tuneBy[id]||(sim.save.tuneBy[id]={});}
export function setTune(sim,id,t){if(id==='mustang')sim.save.tune=t;else sim.save.tuneBy[id]=t;}
export function colorOf(sim,car){car=car||curCar(sim);return car.id==='mustang'?sim.save.color:(sim.save.colorBy[car.id]||car.color||'#b3090b');}
/** Millimetres that a car stands higher than it left the factory, less than 0: lower. The tune counts from where the fitted part puts it. */
export function rideOf(sim,car,kit=kitOf(sim,car)){const{min,max}=PARAM_DEFS.find(d=>d.k==='ride'),v=tuneIn(sim,car).ride;return clamp((v!=null&&Number.isFinite(+v)?+v:+car.base?.ride||0)+kit.ride,min,max);}
export function effParams(sim,car){
 car=car||curCar(sim);v47Base(car);
 const b=Object.assign({},CAR.base,car.base||{},tuneIn(sim,car)),kit=kitOf(sim,car);
 // weight & balance (the stock Mustang values are neutral, so it drives exactly as before)
 PARAM_DEFS.forEach(d=>{const v=+b[d.k];b[d.k]=isFinite(v)?clamp(v,d.min,d.max):CAR.base[d.k];});
 const size=b.size=sizeOn(sim,car),more=kit.kg+size.kg;if(more){const m=b.mass+more;b.front=clamp((b.mass*b.front+100*(kit.nose+size.nose))/m,30,70);b.mass=m;}
 if(kit.known)b.cgh+=(kit.tall-kit.known*b.cgh)/b.mass; // a tent on the roof lifts the centre of gravity, plates under the floor lower it
 b.ride=rideOf(sim,car,kit);b.kit=kit;b.air=kit.air;
 const vk=VKINDS[car.kind]||VKINDS.car;b.bodyK=vk.k;b.bodyZ=vk.z;
 const mR=1900/clamp(+b.mass||1900,300,6000),fb=((+b.front||53)-53)/10;
 b.power*=mR;b.brake*=Math.sqrt(mR);b.yawResp*=Math.pow(mR,0.35);b.grip*=Math.pow(mR,0.08);
 b.oversteer=clamp(b.oversteer*(1-0.35*fb),0,1);b.stability*=Math.max(0.2,1+0.25*fb);b.steerRate*=1-0.08*fb;
 b.rollK=clamp((+b.cgh||0.5)/0.5,0.4,3);
 const ty=TYRES[lookOf(sim,car).tyre]||TYRES.sport,under=modeUnder(sim,car);b.usual=gripAsSold(car,under.t.grip,TYRES[under.ty]||ty);
 b.grip*=ty.g;b.shod=Math.sqrt(b.grip/b.usual);b.hbGrip*=ty.hb;b.offroad=clamp(b.offroad+ty.off,0,1);b.oversteer=clamp(b.oversteer*ty.os,0,1);b.maxSpeed*=ty===TYRES[soldOn(car)]?1:ty.vs||1;b.smoke=ty.smoke||1;
 b.dirtK=clamp(b.offroad+vk.off,0,1);
 if(onRoad(sim))b.grip*=kit.grip**2; // latLimit() in grip.js takes the root
 const hp=kit.hp?v4pInfo(sim,car):null,gain=hp?1+kit.hp/hp.sp.hp:1;b.power*=gain;if(!(hp&&hp.real&&hp.sp.lim))b.maxSpeed*=Math.cbrt(gain); // the air takes the third power of the speed. A limiter stays, but the one of a car without published data is only our guess of its top speed
 b.scoreMul=1;
 b.drive=v27DriveOf(sim,car);if(b.drive==='awd')b.power*=0.96;
 const W=v40W(sim); // weight feel
 b.yawResp*=Math.pow(mR,0.2)/Math.pow(W,0.6);b.rollK*=Math.pow(W,0.5);b.wfeel=W;
 if(sim.V4P.dragOn){b.oversteer*=0.15;b.stability=Math.max(b.stability*2,4);b.steerRate*=0.6;b.hbGrip=Math.max(b.hbGrip,1.5);}
 // brake bias and AWD torque split
 const ideal=v47BbIdeal(b.front,b.cgh),bb=clamp((+b.bbias||ideal*100)/100,0.4,0.9);
 b.bbk=clamp(Math.min(ideal/bb,(1-ideal)/(1-bb)),0.55,1);b.bbOver=clamp((ideal-bb)/0.15,-1,1); // >0 rear-biased
 b.awdF=clamp((+b.awdF||50)/100,0.1,0.9);b.awdR=(1-b.awdF)/0.5;
 // ride height and softness
 const r=b.ride,d=clamp(+b.soft,0,1)-v48Soft(car);
 const cg=Math.max(+b.cgh||0.5,0.3);b.rollK*=clamp(1+r/1000/cg,0.7,1.5)*(1+0.9*d);b.cgh=cg+r/1000;
 if(!onRoad(sim)){b.grip*=r>0?1-0.0004*r:1-0.0003*r;b.grip*=1-0.04*d;b.yawResp*=(1-0.001*r)*(1-0.2*d);} // there the springs and the height of the weight say what it costs (chassis.js)
 b.bodyZ=clamp((b.bodyZ||0.55)*(1-0.3*d),0.2,0.9);b.dirtK=clamp((b.dirtK||0)+0.002*r+0.2*d,0,1);b.softD=d;
 if(!hasAids(car))b.stability=0;
 if(v48OffNow(sim)){b.grip*=V48.offG;b.v48off=1;
  if(v48Road(car)){b.grip*=0.74;b.power*=0.8;b.maxSpeed*=0.9;b.dirtK=Math.min(b.dirtK,0.65);}}
 return b;
}
export const refreshParams=(sim)=>{sim.P=effParams(sim);};
export function carFromPkg(p){return {id:p.uid,name:p.name,author:p.author,desc:p.desc||('Imported car'+(p.author?' by '+p.author:'')),color:p.color,kind:p.kind||'car',drive:p.drive||'rwd',look:p.look||{},h:p.dims.h,len:p.dims.len,wid:p.dims.wid,base:p.base,pkg:p,custom:true};}
export function v27DriveOf(sim,car){ // careful: also runs while the app is still loading
 car=car||{};const o=sim.save.driveBy&&sim.save.driveBy[car.id];if(o==='rwd'||o==='fwd'||o==='awd')return o;
 const p=car.drive||(car.pkg&&car.pkg.drive);return (p==='fwd'||p==='awd')?p:'rwd';}
export function v27DriveOfDefault(car){const p=car.drive||(car.pkg&&car.pkg.drive);return (p==='fwd'||p==='awd')?p:'rwd';}
export function v40W(sim){const w=+sim.save.opts.wfeel;return isFinite(w)&&w>0?clamp(w,1,1.8):1.3;}
export function v41Car(sim,o){const k=(o.car||curCar(sim)).kind;return k!=='suv'&&k!=='truck';}
export function v47BbIdeal(front,cgh){return clamp((+front||53)/100+0.17*((+cgh||0.5)/0.5),0.5,0.85);}
export function v47Base(car){ // fills in the defaults a car leaves out
 if(!car)return;if(car.base===CAR.base)car.base=Object.assign({},CAR.base); // defaults are per car, so CAR.base (everyone's fallback) never holds them
 const b=car.base||(car.base={}),m=Object.assign({},CAR.base,b),pb=car.pkg&&car.pkg.base;
 if(!isFinite(+b.bbias)||b.bbias===null)b.bbias=Math.round(v47BbIdeal(m.front,m.cgh)*100);
 if(!isFinite(+b.awdF)||b.awdF===null)b.awdF=Math.round(clamp((+m.front||53)/100-0.1,0.3,0.6)*100);
 if(!isFinite(+b.ride)||b.ride===null)b.ride=0;
 if(!(pb&&isFinite(+pb.soft))&&!b._v48s)b.soft=v48Soft(car);
 b._v48s=1;
}
export const V48={offG:0.9,soft:{car:0.3,suv:0.55,truck:0.65,open:0.1}};
function v48Kind(car){return (car&&car.kind)||'car';}
/** Formula cars: tarmac only, and only the Grip drive mode. */
export function v48NoKit(car){return v48Kind(car)==='open'||/\b(F1|formula)\b/i.test((car&&car.name)||'');}
export function v48HasOffMode(car){ // trucks and SUVs have the Off-road drive mode. The rating keeps out sports cars filed as one, such as the Cartoon Sports Car
 return !!car&&['truck','suv'].includes(v48Kind(car))&&(+Object.assign({},CAR.base,car.base).offroad||0)>=0.5;}
export function v48Allowed(car){return !!car&&!v48NoKit(car);} // on dirt: every car but the formula cars
/** May this car drive this track? 'yes', 'never' (a formula car on dirt), 'trucks' (dirt tracks are for trucks and SUVs only) or 'low' (only with a low range, see crawler.js). Also for a track whose file is not loaded yet, such as the off-road park. */
export function mayDrive(sim,car,id){
 if(v48OffTrack(sim,id)&&!v48Allowed(car))return 'never';
 const T=sim.TRACK_DEFS[id];if((T?T.crawl:id==='park'||isEndless(id))&&!Object.hasOwn(CRAWLERS,(car||{}).id))return 'low';
 return T&&(T.trucksOnly||!sim.anyCar&&v48OffTrack(sim,id))&&!v48HasOffMode(car)?'trucks':'yes';}
export function v48Road(car){return !v48HasOffMode(car);}
/** On asphalt outside Drift, now or in the next run: there road.js drives the car. */
export function onRoad(sim){const c=sim.mode!=='menu'&&sim.G,gm=c?c.gm:sim.save.gm&&sim.save.gm.mode,T=sim.TRACK_DEFS&&sim.TRACK_DEFS[c?c.track:sim.save.track];return (gm==='ta'||gm==='race'||gm==='drag')&&!(T&&T.surf==='dirt');}
function v48OffNow(sim){return v48OffTrack(sim,sim.mode!=='menu'&&sim.G&&sim.G.track?sim.G.track:sim.save.track);}
export function v48Soft(car){const s=V48.soft[v48Kind(car)];return s!=null?s:0.3;}
