// One physics step. step() is the order of events; drive() moves the car.
import { v4pDragDone, v4pDragPost, v4pDragPre, v4pOppStep } from '../modes/drag.js';
import { V39, v39Step } from '../modes/tandem.js';
import { v4pBrakeU } from './brakes.js';
import { CAR, WR } from './car-data.js';
import { curCar, upLevel } from './cars.js';
import { tellRevs } from './clutch.js';
import { v27Collide } from './collide.js';
import { V4PU, v4pDrive } from './drivetrain.js';
import { addMark, logError, toast } from './events.js';
import { v4pIdle, vtcLimit, vtcManual } from './gearbox.js';
import { conesStep } from './pad.js';
import { jumpStep } from './jumps.js';
import { offRoad } from './grime.js';
import { breathe, crawlStep, crawls, tryRange } from './low-range.js';
import { v34Step } from './rollover.js';
import { strike } from './scrape.js';
import { slidesOf, smokeAt, smokeOf } from './smoke.js';
import { bank, v26Land, v26Step, v26TakeOff, v26Weather } from './score.js';
import { looseGround } from './dirt.js';
import { latLimit } from './grip.js';
import { hurtInput, hurtStep } from './hurt.js';
import { finishSession } from './session.js';
import { FEAT, ONE_G, V48_LIQ, elevAt, jumpG, terrainAt, v48LiqStep, v48Pop } from './terrain.js';
import { trackQuery } from './track.js';
import { roadOn, roadStep } from './road.js';
import { tyreOf } from './soil.js';
import { squatLean, squatStep } from './squat.js';
import { pressMean } from './survey.js';
import { v46Geo, v46On, v46Step } from './tyres-sim.js';
import { V41, V43, v27DriveGrip, v27Stab, v27Steer, v37Clutch, v40On, v40Tyres, v40Yaw, v42Line, v42SteerK, v45Lock, v51Soft } from './tyres.js';
import { clamp, lerp } from './util.js';
import { wadeHigh } from './wading.js';
import { v26Grip } from './weather.js';

export function readInput(sim){
 let i=sim.env.input();
 if(sim.mode!=='play'||!sim.G){sim.V37.thr=i.throttle;return i;}
 if(sim.G.hurt)i=hurtInput(sim.G.hurt,i); // after a crash: hurt.js
 const roof=sim.G.ro&&sim.G.ro.full;
 if(roof&&sim.G.ro.ph){i.throttle=0;i.brake=0;i.steer=0;i.hand=false;i.boost=false;}
 sim.V37.thr=i.throttle;
 if(i.clutch)i.throttle=0; // clutch in: no drive to the wheels
 if(!v41BoostOk(sim,sim.G))i.boost=false;
 if(i.hand&&i.throttle>0.1&&!roof&&sim.P.drive!=='fwd'){i.clutch=true;i.throttle=0;} // handbrake on the gas: clutch in, revs build, release = kick
 return i;
}
export function step(sim,dt){
 const c=sim.G,T=sim.TRACK_DEFS[c.track];
 if(c.hurt)hurtStep(sim,c,dt);
 if(c.low){if(c.low.ask)tryRange(sim,c,T);breathe(c,dt);if(crawls(c,T)){crawlStep(sim,c,T,dt);v26Weather(sim,c);return;}}
 const own={grip:sim.P.grip,hbGrip:sim.P.hbGrip},manual=!c.dg&&vtcManual(sim,c);
 const lq=c.air?null:c.liq?V48_LIQ[c.liq]:c.water?.in&&!c.crawl?V48_LIQ.water:null;if(lq){sim.P.grip*=lq.grip;sim.P.hbGrip*=lq.grip;}
 if(manual&&c.v4pS.g>0&&c.v4pS.v<1.3)c.v4pS.g=0; // nearly stopped: back to 1st by itself
 const dir0=Math.atan2(c.vy,c.vx),sp0=Math.hypot(c.vx,c.vy);c.k45=0;
 if(c.v4pE&&!sim.as48)c.v4pE.road=sp0*V4PU; // for the gearbox, see v4pTick
 let inp=null;if(c.dg){c.dg.clk+=dt;inp=readInput(sim);v4pDragPre(sim,c,inp);}
 if(c.v39)try{v39Step(sim,c,T,dt);}catch(e){logError(sim,e);}
 const mul=sim.P.scoreMul,power=sim.P.power;
 if(c.v39&&c.v39.on)sim.P.scoreMul=mul*V39.bonus;
 v37Clutch(sim,c,dt);
 try{v34Step(sim,c,T,dt);}finally{sim.P.power=power;sim.P.scoreMul=mul;}
 v4pIdle(sim,c,inp,dt);tellRevs(sim,c);
 if(c.dg){v4pDragPost(sim,c,dt);v4pOppStep(c,dt);v4pDragDone(sim,c);}
 if(sim.mode==='play')v42Line(sim,c,dt,dir0,sp0);
 if(manual)vtcLimit(sim,c,dt);
 sim.P.grip=own.grip;sim.P.hbGrip=own.hbGrip;
 if(!c.over)try{v48LiqStep(sim,c,T,dt);}catch(e){logError(sim,e);}
 if(c.air&&c.w46)c.w46air=true;
 v26Weather(sim,c);
 if(!sim.as48)strike(sim,c,T,dt);
}
export function v38Smoke(sim,c){
 const hp=clamp((sim.P.power||500)/560,0.25,1.7),sp=clamp((c.sp||0)/420,0,1.6),sl=clamp(((c.slip||0)+8)/38,0.4,1.3);
 return (sim.P.smoke||1)*(0.25+0.75*hp)*(0.3+0.85*sp)*sl;
}
const v41Nitro=sim=>(sim.as48?upLevel(sim,'turbo'):sim.P.kit.shot)>0;
const NITRO=0.008; // of a 10 lb bottle, for each hp: 0.8 lb in 10 s give 100 hp. It is not filled up in a run
const drain=sim=>sim.as48?32:sim.P.kit.shot*NITRO; // % of the bottle in a second
function v41BoostOk(sim,c){c=c||sim.G;return !!(c&&c.gm&&c.gm!=='drift'&&v41Nitro(sim));}
const HOLD={
 stiff:9,   // on tarmac every car answers the steering at least this quickly (per second), whatever its grip
 over:1.1,  // full steering asks for this many times the limit: the whole stick or slider is useful at every speed
 gas:0.15,  // share of the grip the engine can always use, also with full steering
 yaw:8,     // a car reaches its turn rate at least this quickly on tarmac (per second)
 slip:0.11  // radians: below this slide angle stability control leaves the car alone
};
/** Shares the grip between braking or gas and cornering. press: how hard the ground presses the car against standing still, fall: how much the road's camber pulls it to the right; 1 and 0 on level roads. vf0, vf: speed before and after pedals. Returns the speed left, the most sideways force (most) and what is left for turning (turn). */
function hold(sim,c,vf0,vf,vl,gS,dt,press,fall){
 const v=Math.hypot(vf,vl),most=Math.max(1,press*latLimit(c.car||curCar(sim),sim.P,gS,v*V4PU)/V4PU),ax=(vf-vf0)/dt;
 const share=v42SteerK(sim,c),full=sim.P.steerRate*share*clamp(v/200,0,1)*(1-0.45*clamp(v/sim.P.maxSpeed,0,1))*v;
 const aid=clamp(Math.sign(c.steer)*fall,-0.5*most,0.5*most); // camber: gravity helps in a corner that leans in, and takes its share where the road leans out
 const ay=Math.min(most+aid,Math.abs(c.steer)/share*Math.min(full,(most+aid)*HOLD.over)),tyre=Math.abs(ay-aid);
 if(ax>0&&vf>0)return {vf:vf0+Math.min(ax,most*Math.max(HOLD.gas,Math.sqrt(Math.max(0,1-(tyre/most)**2))))*dt,most,turn:ay}; // on the gas the front tyres keep turning the car, and the engine gets what is left
 const h=Math.hypot(ax/Math.max(most,Math.abs(ax)),tyre/most); // brakes alone keep their tested stopping distance
 return h>1&&v>30?{vf:vf0+ax/h*dt,most,turn:aid?Math.max(0,aid+(ay-aid)/h):ay/h}:{vf,most,turn:ay};
}
/** On steep dirt the brake pedal that slowed the car down also holds it there: reverse needs a new press. Without this a car that brakes on the way down stops and then climbs back up backwards. */
function hillBrake(c,T,inp){
 const vf=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a),steep=T.surf==='dirt'&&!c.air&&Math.abs(c.gp||0)>0.15;
 c.slowing=inp.brake>0&&steep&&!inp.throttle&&(c.slowing||vf>8);
 c.hillBrake=c.slowing&&vf<=8;
 if(c.hillBrake)inp.brake=0; // slide() in jumps.js stops the car
}
/** The countdown and the clock of a run. Says whether the time is up. */
export function clock(sim,c,inp,dt){
 if(c.cd>0){
  const n=Math.ceil(c.cd);if(n!==c.cdN){c.cdN=n;toast(sim,String(n),'#fff',true);}
  c.cd-=dt;if(c.cd<=0)toast(sim,'GO!','#4aa3ff',true);
  inp.throttle=inp.brake=0;inp.steer=0;inp.hand=inp.boost=false;
 }else if(c.stage){c.t+=dt;if(c.t>=900){finishSession(sim,false);return true;}}
 else if(!c.unl){c.t-=dt;if(c.t<=0){c.t=0;finishSession(sim);return true;}}
 return false;
}
/** On a stage: how far along the road the car is. Says whether it has arrived. */
export function stageProgress(sim,c,T,tq,on,dt){
 if(T.cruise)c.signalT+=dt; // the clock of the traffic lights
 if(T.cruise&&c.cd<=0)c.odo+=Math.hypot(c.vx,c.vy)*dt; // nothing to arrive at, only miles
 if(c.plain&&c.cd<=0){c.rt+=dt;c.odo+=Math.hypot(c.vx,c.vy)*dt;} // practice where nothing counts
 if(c.stage&&c.cd<=0){ // stage progress: follow the road forwards; shortcuts may jump ahead
  const n=T.pts.length,spc=T.len/Math.max(1,n-1),hw=T.width/2;
  c.odo+=Math.hypot(c.vx,c.vy)*dt;
  if(on&&tq.md>hw+14)c.brT=2;else c.brT=Math.max(0,c.brT-dt);
  const di=tq.mi-c.prog;
  if(di>0&&tq.md<hw+40&&(di<=12||c.brT>0||di*spc<=(c.odo-c.progOdo)*1.25+150||(c.odo-c.progOdo)>800)){c.prog=tq.mi;c.progOdo=c.odo;}
  if(c.prog>=n-6){finishSession(sim,true);return true;}
 }
 return false;
}
export function ageParticles(c,dt){
 for(let i=c.parts.length-1;i>=0;i--){const p=c.parts[i];if(p.x0!=null)smokeAt(p,p.l+dt);else{p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;}if(p.l>p.m)c.parts.splice(i,1);}
}
/** The map ends 6 m before its edge: nothing gets past that. */
export function mapEdge(c,T){
 const mg=60;
 if(c.x<mg){c.x=mg;c.vx=Math.abs(c.vx)*.3;}if(c.x>T.ww-mg){c.x=T.ww-mg;c.vx=-Math.abs(c.vx)*.3;}
 if(c.y<mg){c.y=mg;c.vy=Math.abs(c.vy)*.3;}if(c.y>T.wh-mg){c.y=T.wh-mg;c.vy=-Math.abs(c.vy)*.3;}
}
export function drive(sim,c,T,dt){
 const inp=readInput(sim);c.gas=inp.throttle; // for the engine's sound
 if(clock(sim,c,inp,dt))return;
 c.hand=inp.hand;
 if(!sim.as48)hillBrake(c,T,inp);
 const tgtS=inp.steer*v42SteerK(sim,c),rate=tgtS===0?12:8;c.steer+=clamp((tgtS-c.steer)*v51Soft(sim,c,dt),-rate*dt,rate*dt);
 const ca=Math.cos(c.a),sa=Math.sin(c.a);
 let vf=c.vx*ca+c.vy*sa,vl=-c.vx*sa+c.vy*ca;
 const tq=trackQuery(sim,T,c.x,c.y),d=tq.d,on=d<T.width/2+14,off=on?0:1;c.on=on;
 const dirt=T.surf==='dirt',air=!!c.air,ofr=dirt?sim.P.dirtK:sim.P.offroad;
 if(stageProgress(sim,c,T,tq,on,dt))return;
 const boosting=inp.boost&&c.boost>0&&inp.throttle>0&&c.cd<=0;c.boosting=boosting;
 if(boosting)c.boost=Math.max(0,c.boost-drain(sim)*dt);else c.boost=Math.min(100,c.boost+sim.P.boostRegen*dt);
 const pw=sim.P.power*(boosting?sim.P.boostMul:1);let mx=sim.P.maxSpeed*(boosting&&sim.as48?1.15:1);
 if(off)mx*=lerp(0.5,0.95,ofr);else if(dirt)mx*=lerp(0.82,1,ofr);
 const vf0=vf,loose=dirt&&!sim.as48&&!v40On(sim,c,vf)&&c.gm!=='drag',road=!air&&!dirt&&roadOn(sim,c),s46=!air&&(loose||road||v46On(sim,c));c.s46=s46;if(!road)c.feel=null; // v4.6: Simulation tyre model does its own drive, brakes, drag and yaw
 if(s46&&c.w46&&road!==!!c.w46.p)c.w46=null; // road.js and tyres-sim.js each keep the wheels in their own way, and the angle kit can come on or off in the middle of a run (drift-mode.js)
 const v4a=c.v4p; // real drive, in slides too
 if(s46);else if(v4a&&!air&&vf>-5)vf=v4pDrive(sim,c,inp,vf,dt,boosting,off,dirt,ofr);
 else if(inp.throttle>0&&!air)vf+=pw*inp.throttle*dt*clamp(1-vf/mx,0,1)*(sim.P.drive==='awd'&&(off||dirt)?1.15:1)*(sim.P.drive==='fwd'&&(off||dirt)?0.92:1);
 c.braking=inp.brake>0||!!c.hillBrake;
 if(s46);else if(inp.brake>0&&!air){if(vf>5)vf=Math.max(0,vf-v4pBrakeU(sim,c,c.car||curCar(sim),vf,inp.brake,dt,off?lerp(V41.offG,0.9,ofr):(dirt?lerp(0.62,0.92,ofr):1))*dt); // real stopping distances (v4.0)
  else vf=Math.max(-mx*0.35,vf-sim.P.power*0.6*inp.brake*dt);}else if(c.v4pB)c.v4pB.r=0;
 // braking and real-acceleration modes use real drag instead of the arcade coast
 if(s46);else if(!air){const ck=(inp.brake>0&&vf>5)||(v4a&&vf>-5)?0:1;vf-=vf*(sim.P.drag*ck+off*(1-ofr)*V41.offDrag)*dt;vf-=Math.sign(vf)*Math.min(Math.abs(vf),30*ck*dt);}else vf-=vf*sim.P.drag*0.3*dt;
 const sp=Math.hypot(c.vx,c.vy),sf=clamp(sp/sim.P.maxSpeed,0,1);
 let g=sim.P.grip*(off?lerp(V41.offG,0.9,ofr):(dirt?lerp(0.62,0.92,ofr):1));
 g*=v27DriveGrip(sim,sim.P,inp,sf,vf);
 if(inp.hand&&!air&&!s46){g=Math.min(g,sim.P.hbGrip);vf-=vf*(v40On(sim,c,vf)?V43.hbDrag:0.9)*dt;}
 const gS=sim.P.grip*(off?lerp(V41.offG,0.9,ofr):(dirt?lerp(0.62,0.92,ofr):1))*v26Grip(sim,c,on,dirt); // surface grip before throttle and handbrake
 g*=v26Grip(sim,c,on,dirt);
 g=Math.max(g,0.4);
 const tm=v40On(sim,c,vf),held=!sim.as48&&!tm&&!s46&&!air&&c.gm!=='drag'?hold(sim,c,vf0,vf,vl,gS,dt,T.survey?pressMean(c):1,T.survey&&!c.air?-ONE_G*Math.sin(c.gr||0):0):null;if(held)vf=held.vf; // 5.3: outside Drift the tyres have a limit
 if(!road)c.aids=null;
 if(s46){const X={on,off,dirt,ofr,boosting,mx,press:true},r46=road?roadStep(sim,c,inp,vf,vl,gS,dt,X):v46Step(sim,c,inp,vf,vl,gS,dt,{...X,loose:loose?looseGround(sim,c,gS):null});vf=r46[0];vl=r46[1];}
 else if(!air){if(tm)vl=v40Tyres(sim,c,inp,vf,vl,gS,dt);else if(held){const k=inp.hand||off||dirt?g:g/gS*Math.max(gS,HOLD.stiff);vl-=clamp(vl*(1-Math.exp(-k*dt)),-held.most*dt,held.most*dt);c.tg=null;}else{vl*=Math.exp(-g*dt);c.tg=null;}}
 c.vx=vf*ca-vl*sa;c.vy=vf*sa+vl*ca;
 const sp2=Math.hypot(vf,vl),dir=vf<-30?-1:1;
 const sfac=clamp(sp2/200,0,1)*(1-0.45*clamp(sp2/sim.P.maxSpeed,0,1));
 const beta=Math.atan2(vl,Math.max(vf,1));
 { // visual steering: keyboard input when straight, automatic counter-steer (wheels point along the velocity) while sliding
  const dw=(vf>1&&sp2>40)?clamp((Math.abs(beta)*57.2958-3)/9,0,1):0,cs=clamp(beta/v45Lock(sim),-1,1);
  const vt=c.steer+(cs-c.steer)*dw;c.vsteer+=(vt-c.vsteer)*Math.min(1,16*dt);if(s46)c.vsteer=c.d46/v45Lock(sim);}
 let tgt=c.steer*sim.P.steerRate*sfac*dir*(inp.hand?1.4:1)*v27Steer(sim,sim.P,inp,sf);
 if(held&&sp2>30&&!inp.hand)tgt=clamp(tgt,-held.turn/sp2,held.turn/sp2);
 if(vf>1)tgt+=beta*(sim.P.stability+v27Stab(sim,sim.P,inp,beta))*(on?1:0.6)*clamp(sp2/150,0,1)*(held&&!inp.hand&&!off&&!dirt?clamp((Math.abs(beta)-HOLD.slip)/HOLD.slip,0,1):1);
 if(s46);else if(tm&&!air)v40Yaw(sim,c,inp,vf,vl,beta,sp2,sfac,dir,on,dt);
 else if(!air)c.av+=(tgt-c.av)*Math.min(1,(held&&!off&&!dirt?Math.max(sim.P.yawResp,HOLD.yaw):sim.P.yawResp)*dt);else c.av*=Math.exp(-0.6*dt);
 c.a+=c.av*dt;
 c.x+=c.vx*dt;c.y+=c.vy*dt;
 if((T.feat&&T.feat.length)||T.elev||T.surf==='dirt'&&!sim.as48){ // terrain height: hills, ramps, crests, whoops -> ballistic car with landings. Level dirt too: its ground is soft
  const GR=jumpG(sim),o=sim.save.opts;
  const gq=terrainAt(T,c.x,c.y,c.gi);c.gi=gq.i;let gh=gq.h;c.fh=gq.f||0;c.liq=(FEAT[gq.ty]||{}).liq||null;
  if(!sim.as48){const g=v46Geo(sim,c),W=s46&&dirt?c.w46:null;jumpStep(sim,c,T,dt,{len:(c.car||CAR).len||48,wid:(c.car||CAR).wid||22},ca,sa,vf,beta,dirt?{ax:W?W.ax:0,ay:W?W.ay:0,h:g.h,mass:clamp(+sim.P.mass||1500,500,4500),front:g.b/g.L,turn:W&&W.each,lock:s46?c.d46:c.vsteer*v45Lock(sim)}:null);
   if(T.water)wadeHigh(sim,c,T,dt,W&&W.each,s46?c.d46:c.vsteer*v45Lock(sim));}
  else{ // v4.8's jumps, for the recordings: the car leaves the ground as a whole, with a kick
  {const hl=((c.car||CAR).len||48)*0.32,hf=terrainAt(T,c.x+ca*hl,c.y+sa*hl,c.gi).h,hr=terrainAt(T,c.x-ca*hl,c.y-sa*hl,c.gi).h; // v4.8: both axles touch the ground, so the wheels no longer sink into ramps and dips
   gh=Math.max(gh,(hf+hr)/2);c.gpg=Math.atan2(hf-hr,2*hl);}
  if(c.z==null){c.z=gh;c.gh=gh;c.vz=0;}
  if(gh-c.z>6){c.x-=c.vx*dt;c.y-=c.vy*dt;c.vx*=-0.25;c.vy*=-0.25;gh=c.gh;} // drove into the side of a ramp
  const gv=(gh-c.gh)/Math.max(dt,1e-4);
  c.vz-=GR*dt;c.z+=c.vz*dt;
  if(c.z<=gh){
   if(c.air){const LK=clamp(+o.jLand||1,0.2,3),imp=Math.max(0,gv-c.vz)*LK,bk=sim.P.bodyK||1;c.air=false;
    c.heaveV-=imp*0.045*bk;c.pitchV-=imp*0.0009;
    const loss=clamp((imp-140)/900,0,0.35)/bk;if(loss>0){c.vx*=1-loss;c.vy*=1-loss;}
    if(c.airT>0.35&&c.cd<=0)v26Land(sim,c,loss,beta);
    else if(loss>0.1)toast(sim,'HARD LANDING','#ff8a3d');
    for(let k=0;k<14&&c.parts.length<400;k++)c.parts.push({x:c.x+(sim.env.random()-.5)*40,y:c.y+(sim.env.random()-.5)*30,h:gh+2,vx:c.vx*.1+(sim.env.random()-.5)*80,vy:c.vy*.1+(sim.env.random()-.5)*80,vh:10+sim.env.random()*14,l:0,m:.9+sim.env.random()*.8,r:8+sim.env.random()*8,c:[.66,.55,.4],a:1});}
   c.z=gh;c.vz=gv;
  }else if(c.z>gh+0.8&&!c.air){c.air=true;c.airT=0;c.vz*=clamp(+o.jKick||0.88,0.3,1.5)*v48Pop(sim.P);v26TakeOff(c,beta);}
  if(c.air){c.airT+=dt;c.maxAir=Math.max(c.maxAir||0,c.airT);}
  c.gh=gh;
  const pt=c.air?Math.atan2(c.vz,Math.max(Math.abs(vf),80))*(vf<0?-1:1)*0.6:(c.gpg||0);c.gp=(c.gp||0)+(pt-(c.gp||0))*Math.min(1,dt*(c.air?2.5:14));
  }
  if(sim.as48&&T.elev&&!c.air){ // hills in v4.8 (now in jumps.js): gravity pulls along the slope, and the body leans with the side slope
   const e1=elevAt(T,c.x+ca*14,c.y+sa*14),e0=elevAt(T,c.x-ca*14,c.y-sa*14),sl=(e1-e0)/28,acc=-GR*0.8*sl*dt;c.vx+=ca*acc;c.vy+=sa*acc;
  }
  if(sim.as48&&!c.air){const wl=((c.car||CAR).wid||22)*0.45,el=terrainAt(T,c.x+sa*wl,c.y-ca*wl,c.gi).h,er=terrainAt(T,c.x-sa*wl,c.y+ca*wl,c.gi).h;c.gr=(c.gr||0)+(Math.atan2(er-el,2*wl)-(c.gr||0))*Math.min(1,dt*10);} // v4.8: roll from the real side slope, ramps included
 }
 mapEdge(c,T);
 if(c.cones.length)conesStep(sim,c,dt);
 v27Collide(sim,c,T,dt);
 c.sp=Math.hypot(c.vx,c.vy);
 const deg=Math.abs(beta)*57.2958;c.slip=vf>1?deg:(c.sp>40?90:0);
 c.maxAngle=Math.max(c.maxAngle,Math.min(c.slip,120));
 c.gear=vf<-5?0:Math.min(5,1+Math.floor(clamp(vf/sim.P.maxSpeed,0,.999)*5));
 // body dynamics + wheel spin (visual)
 const ax=(vf-c.pvf)/Math.max(dt,1e-4);c.pvf=vf;
 { // damped springs for roll, pitch and heave (soft and wobbly for SUVs and trucks). sprung: on dirt, squat, dive and lean come from the suspension in jumps.js, and only the shakes are added here
  const bk=sim.P.bodyK||1,rk=(sim.P.rollK||1)*bk,zt=sim.P.bodyZ||0.55,wn=bk>1.5?8.5:13,Kp=wn*wn,Dp=2*zt*wn;
  const old=sim.as48,sprung=!old&&dirt&&!!c.wheels,rT=sprung?0:s46&&c.w46&&c.w46.lean?-clamp(c.w46.lean.p,-.14,.14):-clamp(c.av*c.sp*0.00009*rk,-.075*rk,.075*rk),pT=old?clamp(ax*0.00005*rk,-.035*rk,.035*rk):c.lean||0;
  c.rollV+=((rT-c.roll)*Kp-c.rollV*Dp)*dt;c.roll+=c.rollV*dt;
  c.pitchV+=((pT-c.pitch)*Kp-c.pitchV*Dp)*dt;c.pitch+=c.pitchV*dt;
  if(!old){ // 5.1: the body squats and dives on its axle springs, on top of the shakes from bumps
   if(!s46)squatStep(c,air?0:(ax-c.av*vl)*V4PU,dt);
   const lean=sprung?0:squatLean(c,v46Geo(sim,c),Math.sqrt(bk),s46&&!dirt&&c.chassis?c.chassis.squat:undefined);c.pitch+=lean-(c.lean||0);c.lean=lean;}
  const hwk=T.width/2;let bump=0;
  if(c.sp>20&&!c.air)bump=!on?1:(T.pad?0.05:(d>hwk-6?0.55:(dirt?0.3:0.05)));
  if(bump&&sim.env.random()<dt*16){const k=bump*Math.min(1,c.sp/400);c.heaveV+=(sim.env.random()-0.45)*k*7*bk;c.rollV+=(sim.env.random()-0.5)*k*0.25*bk;c.pitchV+=(sim.env.random()-0.5)*k*0.12*bk;}
  const hT=c.air&&old?1.1*bk:0;c.heaveV+=((hT-c.heave)*Kp*1.4-c.heaveV*Dp*1.1)*dt;c.heave=clamp(c.heave+c.heaveV*dt,-3.2*bk,2.2*bk);
 }
 c.spin+=(road?c.wf:vf)*dt/WR;if(c.tg!=null)c.spinR+=Math.max(0,c.wr)*dt/WR;else if(!inp.hand)c.spinR+=vf*dt/WR;
 if(c.each&&!s46&&!c.crawl)for(let i=0;i<4;i++)c['turn'+i]+=vf*dt/WR; // off the asphalt or in the air for a moment
 // scoring
 c.drifting=on&&c.sp>(T.circuit?.core?.yard?40:110)&&deg>14&&deg<115&&vf>1; // doughnuts between the containers count from 9 mph
 if(c.drifting&&!c.noScore){
  c.grace=1.0;c.chainT+=dt;
  const nm=1+Math.min(9,Math.floor(c.chainT/1.5));
  if(nm>c.mult&&nm>1)toast(sim,'x'+nm+' MULTIPLIER','#ffc83d');
  c.mult=nm;
  c.chain+=c.sp*Math.min(deg,70)*0.006*dt*c.mult*sim.P.scoreMul;
 }else if(c.grace>0&&!c.air){c.grace-=dt;if(c.grace<=0)bank(sim,c);}
 if(!on&&(c.chain>0)){toast(sim,'CHAIN LOST - OFF TRACK','#ff4b2b');c.chain=0;c.chainT=0;c.mult=1;c.grace=0;}
 // effects: tyre marks + smoke
 const CC=c.car||CAR,ro=CC.wid/2-2,rx=c.x-ca*CC.len*.3,ry=c.y-sa*CC.len*.3; // rear axle
 const wl=[rx+sa*ro,ry-ca*ro],wr=[rx-sa*ro,ry+ca*ro];
 const spinR=c.tg===0&&(c.wr||0)-vf>45; // rear wheels spinning faster than the road (drift tyre model)
 const lockUp=road&&inp.brake>0&&Math.max(...c.feel.rub)>0.5; // smoke: a locked wheel's rubber does work of about 1, with ABS 0.05 to 0.3
 const skid=(c.slip>9||inp.hand||spinR||lockUp)&&c.sp>(spinR?25:60)&&!c.air&&!(c.fh>0.5);
 if(skid&&on&&!c.soil&&!road){ // in soft ground: ruts, soil.js. On the four wheels of road.js: render/rubber.js
  const al=clamp(0.22+c.slip*0.004,0.2,0.5);
  const under=(of,w)=>{const f=!sim.as48&&c.feet?.find(q=>q.of===of);if(!f)return w;const k=Math.cos(c.a),s=Math.sin(c.a);return [c.x+k*f.x-s*f.z,c.y+s*f.x+k*f.z,f.half];},ml=under(3,wl),mr=under(2,wr); // c.feet: where the picture has the tyres, and how wide they are; stage.js sets it
  if(c.pl){const eA=T.elev?(q=>terrainAt(T,q[0],q[1],c.gi).e):(()=>0);addMark(sim,c.pl[0],c.pl[1],ml[0],ml[1],al,eA(c.pl),eA(ml),ml[2]);addMark(sim,c.pr[0],c.pr[1],mr[0],mr[1],al,eA(c.pr),eA(mr),mr[2]);}
  c.pl=ml;c.pr=mr;
 }else{c.pl=c.pr=null;}
 if(!on&&!dirt&&!c.air&&!sim.as48&&c.sp>20){const l=(c.car||CAR).len*0.3||14,w=(c.car||CAR).wid*0.4||9;offRoad(sim,c,{at:[[l,w],[l,-w],[-l,w],[-l,-w]],lock:s46?c.d46:c.vsteer*v45Lock(sim),tyre:tyreOf(sim.P),spin:spinR?(c.wr||0)-vf:0},dt);} // it gets dirty in the field beside a road too
 const tyres=on&&!dirt&&!sim.as48; // smoke.js has the smoke on asphalt, below is v4.8's and the dust
 if(tyres)smokeOf(sim,c.parts,c.smoke||={},c,c.air||c.water?.in||c.fh>0.5?[]:slidesOf(sim,c,vf,vl,inp,dt),dt);
 else if(c.parts.length<560&&!c.water?.in&&((skid&&on)||(c.v4pspin&&on&&!c.air&&inp.throttle>0.4&&c.sp<300)||(!on&&c.sp>100&&!c.air)||boosting||(dirt&&on&&!c.air&&c.sp>160&&sim.env.random()<0.45))){
  const sm=v38Smoke(sim,c),big=clamp(0.7+0.35*sm,0.75,1.5); // more power and speed: more, bigger, longer-lived smoke
  const em=sm*0.8*Math.min(3,dt*60); // per second, not per frame: same smoke at 60 and 120 Hz
  [wl,wr].forEach(w=>{let n=Math.floor(em);if(sim.env.random()<em-n)n++;for(let k=0;k<n&&c.parts.length<560;k++)c.parts.push({x:w[0]+(sim.env.random()-.5)*6,y:w[1]+(sim.env.random()-.5)*6,h:2+(c.gh||0),vx:c.vx*.15+(sim.env.random()-.5)*50*big,vy:c.vy*.15+(sim.env.random()-.5)*50*big,vh:8+sim.env.random()*10,l:0,m:(.8+sim.env.random()*.7)*big,r:(6+sim.env.random()*6)*big,c:(on&&!dirt)?[.88,.88,.9]:[.62,.52,.36],a:1});});
 }
 v26Step(sim,c,T,dt,inp,tq,on,deg,vf,dirt);if(sim.mode!=='play')return;
 ageParticles(c,dt);
}
