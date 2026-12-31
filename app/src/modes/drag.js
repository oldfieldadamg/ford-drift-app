// Drag strip: the tree, timing and the other lane. Moved from the live game as it is; slice 6 works on it.
import { holdsAt, moves, pullOf, ripe, STRIP, warmUp, warmth } from '../physics/burnout.js';
import { CAR, WR } from '../physics/car-data.js';
import { sizeOf } from '../physics/car-size.js';
import { colorOf, curCar } from '../physics/cars.js';
import { V4PU, V4P_FT, V4P_MPH, v4pEnv, v4pModelOf, v4pState, v4pTick, v4pWd } from '../physics/drivetrain.js';
import { v26Sub } from '../physics/events.js';
import { launchGrip, moveOf } from '../physics/road.js';
import { HEAT } from '../physics/smoke.js';
import { finishSession } from '../physics/session.js';
import { v27GM } from '../physics/settings.js';
import { V4P_DIST, V4P_LANE } from '../physics/track-data.js';
import { squatLean, squatStep } from '../physics/squat.js';
import { clamp, hex3 } from '../physics/util.js';

const V4P_SX=700;
function v4pDG(sim){const gm=v27GM(sim);if(!V4P_DIST[gm.dDist])gm.dDist='quarter';if(gm.dGear!=='manual')gm.dGear='auto';if(gm.dTree!=='pro')gm.dTree='sport';if(gm.dOpp==null)gm.dOpp='same';return gm;}
export function v4pDragStart(sim,c){
 const gm=v4pDG(sim),T=sim.TRACK_DEFS[c.track],car=c.car||curCar(sim),half=(car.len||52)/2;
 c.cd=0;c.cdN=0;c.ghost=null;c.unl=true;
 c.x=V4P_SX-half-1;c.y=800-V4P_LANE;c.a=0;c.vx=c.vy=0;c.av=0;sim.cam.yaw=0;c.z=null;
 const rnd=sim.env.random;
 c.dg={ft:V4P_DIST[gm.dDist].ft,dn:V4P_DIST[gm.dDist].n,manual:gm.dGear==='manual',pro:gm.dTree==='pro',clk:0,stageT:1.3,amb:0,green:null,left:null,rt:null,roll:null,fin:null,
  phase:'box',to:STRIP.back,v:0,burnt:0,feet:null,line:false, // first a burnout: burnout.js
  sp:{},mph:{},t60:null,t100:null,top:0,half,x0:c.x,y0:c.y,shifts:[],msg:null,end:null,limT:0};
 const d=c.dg;d.amb=d.stageT+0.5+rnd()*0.9;d.green=d.amb+(d.pro?0.4:1.5);
 // opponent in the other lane
 const oc=gm.dOpp==='none'?null:(gm.dOpp==='same'?car:sim.CARS[gm.dOpp]);
 if(oc){const oh=(oc.len||52)/2,M=v4pModelOf(sim,oc);
  d.opp={car:oc,M,E:v4pEnv(sim,oc,c),S:v4pState(),x:V4P_SX-oh-1,y:800+V4P_LANE,a:0,half:oh,spin:0,rt:0.03+rnd()*0.17,roll:null,fin:null,s:0,col:hex3(oc===car?(colorOf(sim,car).toLowerCase()==='#f4f4f4'?'#1d8fe0':'#f4f4f4'):colorOf(sim,oc)),name:oc===car?'Twin':(oc.name||'Opponent')};
  hooked(sim,d.opp,oc===car);
  d.opp.ease=easeFor(d.opp,d.ft,SLOWER*rnd()**2);}
 c.x=d.x0-d.to/V4PU;
}
/** The other car has done its burnout and waits at the line: its back tyres are at their best, and what the strip and that give it is worked out here once, because it is only a formula. */
function hooked(sim,o,own){
 const {car,M,E}=o,b={...CAR.base,...car.base},P=own?sim.P:null,{L}=sizeOf(car),front=E.drive==='awd'?clamp(+(P?P.awdF:b.awdF)||0.4,0.1,0.9):E.drive==='fwd'?1:0;
 const g={L,b:L*clamp((+(P?P.front:b.front)||53)/100,0.3,0.7),h:clamp(+(P?P.cgh:b.cgh)||0.5,0.25,1.3)},prep=sim.save.wx.sky==='rain'?1:STRIP.prep,cold=prep*holdsAt(HEAT.first);
 o.geo={a:L-g.b,b:g.b,h:g.h};
 const pull=M.mu*E.mu*(E.go||1)*v4pWd(M,{drive:E.drive,awdF:E.drive==='awd'?front:0}),go=launchGrip(pull,M.mub*E.mu,front,g);
 E.go=(E.go||1)*pullOf(go,E.drive==='fwd'?[prep,cold]:[cold,prep],g,front,moveOf(front))/pull;
}
/** The other driver is not a machine (Adam, Dec 31): some runs are as good as the car can do, others up to a tenth slower, good ones a little more often. What goes wrong is the start: afraid of spinning, the driver eases into the gas. */
export const SLOWER=0.1;
const foot=(t,ease)=>ease>0?Math.min(1,0.2+0.8*t/ease):1; // the gas, t seconds after setting off
function runOf(o,ft,ease){const S=v4pState(),dt=1/120,E={...o.E,rk:1};let t=0,x=v4pFt(o.x,o.half),roll=null; // the same steps as v4pOppStep()
 while(t<90){S.v=Math.max(0,S.v+v4pTick(o.M,S,foot(t,ease),dt,E)*dt);x+=S.v*dt/V4P_FT;t+=dt;if(roll==null&&x>=1)roll=t;if(x>=ft)return t-roll;}
 return t;}
/** Over how many seconds the driver eases into the gas for a run slower by this share. */
export function easeFor(o,ft,share){
 const want=runOf(o,ft,0)*(1+share);let lo=0,hi=12;
 for(let i=0;i<9;i++){const mid=(lo+hi)/2;if(runOf(o,ft,mid)<want)lo=mid;else hi=mid;}
 return lo;
}
export function v4pFt(x,half){return (x+half-V4P_SX)*V4PU/V4P_FT;}
export function v4pDragPre(sim,c,inp,dt){ // before step(): the burnout, the tree, staging and the launch
 const d=c.dg;if(!d)return;
 d.drive=sim.P.drive;
 if(d.phase!=='stage'){d.feet=warmUp(d,inp,dt);return;}
 d.clk+=dt;
 if(d.left==null){
  const go=inp.throttle>0.1&&!(inp.brake>0)&&d.clk>=d.stageT;
  if(go){d.left=d.clk;d.warm=warmth(c);d.rt=d.green!=null?d.clk-d.green:-1;if(d.rt<0){d.red=true;v26Sub(sim,'RED LIGHT','#ff4a4a',2.5);}}
 }
}
export function v4pDragPost(sim,c,dt,s0){ // after step(): hold the car until it leaves, then time it
 const d=c.dg;if(!d)return;
 if(d.phase!=='stage'){
  moves(d,Math.max(...(c.w46?.w||[0]))>3,dt);
  if(!d.told&&d.phase==='roll'){d.told=true;if(d.burnt>0.3){const k=ripe(warmth(c));v26Sub(sim,k==='good'?'TIRES READY':k==='cold'?'TIRES STILL COLD':'TIRES TOO HOT',k==='good'?'#7fe08a':'#ffc83d',1.5);}}
  if(d.phase!=='stage'){c.x=d.x0-d.to/V4PU;c.y=d.y0;c.a=0;c.vx=c.sp=d.v/V4PU;c.vy=c.av=c.slip=0;if(c.v4pS&&!d.line)c.v4pS.g=0;return;}
 }
 if(d.left==null){c.x=d.x0;c.y=d.y0;c.a=0;c.vx=c.vy=0;c.av=0;c.sp=0;c.slip=0;c.v4pS&&(c.v4pS.v=0,c.v4pS.g=0);c.w46=null;return;}
 const ft=v4pFt(c.x,d.half),mph=c.sp*0.22,t=d.clk;
 if(d.roll==null&&ft>=1)d.roll=t;
 if(d.roll!=null&&d.fin==null){const et=t-d.roll;
  for(const m of [60,330,660,1000,1320])if(d.sp[m]==null&&ft>=m&&m<=d.ft){d.sp[m]=et;d.mph[m]=mph;}
  if(d.t60==null&&mph>=60)d.t60=et;if(d.t100==null&&mph>=100)d.t100=et;
  d.top=Math.max(d.top,mph);
  if(ft>=d.ft){d.fin=t;d.et=et;d.trap=mph;v26Sub(sim,d.et.toFixed(3)+' s @ '+mph.toFixed(1)+' mph','#ffd36b',3);}}
 if(c.v4plim&&d.manual){d.limT+=dt;if(d.limT>0.25&&!d.limMsg){d.limMsg=true;v26Sub(sim,'SHIFT!','#ff6b4a',0.8);}}else{d.limT=0;d.limMsg=false;}
}
export function v4pOppStep(c,dt){
 const d=c.dg,o=d&&d.opp;if(!o)return;
 if(d.green==null||d.clk<d.green+o.rt){o.S.v=0;return;}
 const S=o.S,stop=o.fin!=null&&d.clk>o.fin+0.4,was=S.v;
 if(stop)S.v=Math.max(0,S.v-9*dt);
 else{const a=v4pTick(o.M,S,foot(d.clk-d.green-o.rt,o.ease),dt,Object.assign({},o.E,{rk:1}));S.v=Math.max(0,S.v+a*dt);}
 squatStep(o,(S.v-was)/dt,dt);o.lean=squatLean(o,o.geo); // the body on its springs, as the player's
 o.x+=S.v/V4PU*dt;o.spin+=S.v/V4PU*dt/WR;
 const ft=v4pFt(o.x,o.half);if(o.roll==null&&ft>=1)o.roll=d.clk;
 if(o.fin==null&&ft>=d.ft){o.fin=d.clk;o.et=d.clk-o.roll;o.trap=S.v/V4P_MPH;}
}
export function v4pDragDone(sim,c){ // results once both cars are home (or the player gives up)
 const d=c.dg;if(!d||d.done)return;const o=d.opp;
 const pDone=d.fin!=null,oDone=!o||o.fin!=null;
 if(pDone&&oDone&&d.end==null)d.end=d.clk+1.6;
 if(pDone&&!oDone&&d.clk>d.fin+8&&d.end==null)d.end=d.clk;
 if(d.end!=null&&d.clk>=d.end){d.done=true;finishSession(sim,true);}
}
