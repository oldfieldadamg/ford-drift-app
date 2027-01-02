// Starting, resetting and ending a run.
import { v4pDragStart } from '../modes/drag.js';
import { v27Start } from '../modes/race.js';
import { v39Ok, v39On, v39Spawn } from '../modes/tandem.js';
import { curCar, mayDrive, refreshParams } from './cars.js';
import { v4pEnv, v4pModelOf, v4pReal, v4pState } from './drivetrain.js';
import { logError, persist, refuse, toast, v26Sub } from './events.js';
import { lowStart } from './low-range.js';
import { conesInit } from './pad.js';
import { v38State, v38Use, v48OffCtx, v51Next } from './presets.js';
import { v28Start } from './props.js';
import { bank, v26Start } from './score.js';
import { v27GM } from './settings.js';
import { PAD_LAYOUTS } from './track-data.js';
import { createTape } from './tape.js';
import { buildScene, prepTrack, trackQuery } from './track.js';
import { clamp } from './util.js';

export function finishSession(sim,done){const c=sim.G;if(c.over)return;bank(sim,c,'silent');c.over=true;sim.mode='over';sim.env.emit('finish',{done:!!done});}
export function startSession(sim){
 const car=curCar(sim),gm=v27GM(sim);
 if(mayDrive(sim,car,sim.save.track)!=='yes'){refuse(sim,car);return;}
 if(gm.mode==='drag'){if(sim.save.track!=='drag'){sim.save.dragPrev=sim.save.track;sim.save.track='drag';}}
 else if(sim.save.track==='drag'&&!sim.save.custom.drag)gm.mode='drag';
 sim.V4P.dragOn=gm.mode==='drag';
 try{v38State(sim);sim.save.v40d=sim.save.v40d||{};
  if(!sim.save.v40d[car.id]){sim.save.v40d[car.id]=1;if(sim.save.tuneTag[car.id]==='s:Drift')v38Use(sim,car,'s:Drift',true);persist(sim);}
  v38Use(sim,car,v51Next(sim,car));}catch(e){logError(sim,e);}
 const T=prepTrack(sim,sim.save.track);buildScene(sim,sim.save.track);refreshParams(sim);
 const c=sim.G=newRun(sim,T);c.free=!!sim.save.free?.[car.id];sim.cam.yaw=c.a;
 sim.mode='play';v26Start(sim,c,T);v27Start(sim,c,T);v28Start(sim,c,T);
 try{if(c.gm==='drift'&&v39On(sim)&&v39Ok(c.track)&&!T.open){if(v39Spawn(sim,c,T))v26Sub(sim,c.v39.b.taped?'You chase your own lap':c.v39.b.chases?'You lead: they chase you':'You chase: stay at their door','#9fd0ff',3);}}catch(e){logError(sim,e);}
 if(c.gm==='drift'&&v39Ok(c.track)&&!T.open)c.tape=createTape(); // laps to keep: tape.js
 if(c.gm==='drift'&&!c.stage&&!c.test&&(timeOf(sim)===0||c.v39?.b.taped))c.unl=true; // behind their own lap they practise for as long as they like
 try{c.v4p=v4pReal(sim,c);c.v4px=null;
  if(c.v4p){c.v4pM=v4pModelOf(sim,c.car);c.v4pS=v4pState();c.v4pE=v4pEnv(sim,c.car,c);}
  if(c.gm==='drag')v4pDragStart(sim,c);}catch(e){logError(sim,e);}
 c.w46=null;c.s46=false;lowStart(sim,c,T);
 try{c.v48off=v48OffCtx(sim,c);}catch(e){logError(sim,e);}
}
export function parkCar(sim){ // a car standing on its track, for the menu: no run, no rivals, no change to the car's tune
 const T=prepTrack(sim,sim.save.track);buildScene(sim,sim.save.track);
 sim.G=Object.assign(newRun(sim,T),{gm:'drift',bots:[],props:[],over:true});sim.cam.yaw=sim.G.a;sim.mode='menu';refreshParams(sim);
}
export function v35Reset(sim){
 const c=sim.G;if(sim.mode!=='play'||!c||c.cd>0||c.over)return;if((c.resetT||0)>sim.env.now()-1000)return;c.resetT=sim.env.now();
 const T=sim.TRACK_DEFS[c.track];if(T.pad){if(!c.on){Object.assign(c,padSpawn(T),{steer:0,vsteer:0,pl:null,pr:null});sim.cam.yaw=c.a;}c.vx=c.vy=0;c.av=0;c.steer=c.vsteer=0;c.ro=null;stopped(c);toast(sim,'RESET','#7fe08a');return;} // beside the pad there are fences: back to where the run began
 let i=trackQuery(sim,T,c.x,c.y).mi;const n=T.pts.length;
 if(c.stage&&c.prog!=null)i=Math.max(i,Math.min(n-8,c.prog)); // never sends a stage backwards
 i=T.open?clamp(i,2,n-8):i;const p=T.pts[i],t=T.tan[i];
 const own=T.park||T.endless;standAt(sim,c,own?own.back(c.x,c.y,c.a):[p[0],p[1],Math.atan2(t[1],t[0])],i);
 if(c.dg)c.y=c.dg.y0; // its own lane
 if(c.chain>0&&!c.noScore){c.chain=0;c.chainT=0;c.mult=1;c.grace=0;}
 toast(sim,'RESET TO TRACK','#7fe08a');
}
/** Puts the car down somewhere, standing still: place [x, y, heading], i: the nearest point of the track. */
export function standAt(sim,c,place,i){
 [c.x,c.y,c.a]=place;c.vx=c.vy=0;c.av=0;c.steer=c.vsteer=0;c.ro=null;c.roCool=1;
 c.z=null;c.vz=0;c.bodyZ=c.bodyP=c.bodyR=0;c.wheels=null;c.air=false;c.gi=i;c.crawl=null;c.gp=c.gr=0;c.roll=c.pitch=c.heave=0;c.rollV=c.pitchV=c.heaveV=0;c.sq=null;c.lean=0;c.pl=c.pr=null;sim.cam.yaw=c.a;
 stopped(c);
}
function stopped(c){ // wheels, engine and slide as at the start of a run: a wheel that still turned pushed the car off after a reset
 c.w46=null;c.w46air=false;c.sq=null;c.gear=1;c.drifting=false;c.slip=0;c.sp=0;
 if(c.v4pS)c.v4pS=v4pState();if(c.v4pB)c.v4pB.r=0;
 for(const k of ['tg','wr','trT','trS','trB','snapT','hbT','k42'])delete c[k];
}
function padSpawn(T){const [x,y,a]=PAD_LAYOUTS[T.layout||'fig8'].spawn;return {x,y,a};}
const timeOf=sim=>sim.practice?0:sim.save.opts.time;
export function newRun(sim,T){ // the state of one run: the live game's G
 const p=T.pts,a=Math.atan2(p[8][1]-p[4][1],p[8][0]-p[4][0]);
 const c=
 {track:sim.save.track,secs:T.open?0:timeOf(sim),x:p[4][0],y:p[4][1],a,vx:0,vy:0,av:0,steer:0,vsteer:0,
  t:T.open?0:timeOf(sim),practice:!!sim.practice,unl:T.pad||T.practice||(!T.open&&timeOf(sim)===0),pad:!!T.pad,cones:conesInit(T),conesHit:0,stage:!!T.open,prog:4,odo:0,progOdo:0,brT:0,score:0,chain:0,chainT:0,mult:1,grace:0,boost:100,
  cd:3,cdN:4,parts:[],slip:0,sp:0,on:true,gear:1,drifting:false,pl:null,pr:null,bestChain:0,maxAngle:0,drifts:0,over:false,braking:false,
  roll:0,pitch:0,rollV:0,pitchV:0,heave:0,heaveV:0,z:null,vz:0,gh:0,gi:4,air:false,airT:0,maxAir:0,gp:0,gr:0,fh:0,pvf:0,spin:0,spinR:0,hand:false,car:curCar(sim)};
 if(T.pad)Object.assign(c,padSpawn(T));
 if(T.park){c.from=sim.save.parkStart||'camp';[c.x,c.y,c.a]=T.park.startAt(c.from);c.gi=c.prog=trackQuery(sim,T,c.x,c.y).mi;}
 if(T.cruise){const q=T.nrm[4],o=T.width/8;c.x+=q[0]*o;c.y+=q[1]*o;c.signalT=0;} // in a lane, not on the line between two
 if(T.endless)[c.x,c.y,c.a]=T.endless.startAt(T.endless.roam&&sim.save.roam?.seed===T.endless.seed?sim.save.roam.at:null);
 return c;
}
