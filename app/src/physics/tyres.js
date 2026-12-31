// Grip and steering shared by every mode, the clutch kick, and the classic drift tyre model.
import { curCar, v40W } from './cars.js';
import { hasEngine, revFree } from './clutch.js';
import { V42_DCAP } from './drivetrain.js';
import { angleOn, driftOn } from './drift-mode.js';
import { toast } from './events.js';
import { readInput } from './step.js';
import { tightest } from './turning.js';
import { v46Geo } from './tyres-sim.js';
import { clamp } from './util.js';

export function v27DriveGrip(sim,P,inp,sf,vf){ // rear grip under throttle
 const th=inp.throttle*(vf>0?1:0);let r;
 if(P.drive==='fwd')r=th>0?1+0.2*th*sf:(sf>0.3&&!inp.brake?0.9:1); // front pulls it straight; mild lift-off oversteer
 else if(P.drive==='awd')r=1-P.oversteer*0.62*th*sf;
 else r=1-P.oversteer*th*sf;
 if(sim.V37.kick>0&&P.drive!=='fwd')r*=1-(P.drive==='awd'?0.3:0.55)*sim.V37.kickS*(sim.V37.kick/0.55);
 if(P.drive==='awd')r+=P.oversteer*0.62*th*sf*(1-(P.awdR||1));
 if(inp.brake>0&&vf>40&&P.bbOver>0)r*=1-0.4*P.bbOver*inp.brake*clamp(sf*3,0,1); // rear-biased brakes: the rear goes light (trail-brake rotation)
 return r;
}
export function v27Steer(sim,P,inp,sf){
 let r=P.drive==='fwd'?1-0.32*inp.throttle*sf:(P.drive==='awd'?1-0.08*inp.throttle*sf:1);
 if(sim.V37.kick>0&&P.drive!=='fwd')r*=1+(P.drive==='awd'?0.4:0.8)*sim.V37.kickS*(sim.V37.kick/0.55);
 if(P.drive==='awd')r+=0.08*inp.throttle*sf*(1-(P.awdF||0.5)/0.5);
 if(inp.brake>0&&P.bbOver<0)r*=1+0.18*P.bbOver*inp.brake*clamp(sf*3,0,1); // front-biased: pushes on the brakes
 return r;
}
export function v27Stab(sim,P,inp){
 let r=P.drive==='fwd'?2.4*inp.throttle:(P.drive==='awd'?0.45*inp.throttle:0);
 if(sim.V37.kick>0&&P.drive!=='fwd')r-=P.stability*(P.drive==='awd'?0.35:0.7)*sim.V37.kickS*(sim.V37.kick/0.55);
 return P.drive==='awd'?r*(P.awdF||0.5)/0.5:r;
}
function v37Weak(sim){return clamp(1.75-(sim.P.power||500)/550,0.8,1.9);}
const DEG=Math.PI/180,LOCK={drift:65,other:35,old:45}; // degrees at the front wheels. old: what v4.8 has outside Drift, and what steerRate is tuned for
/** Is the car on the big steering lock? With the drift angle kit, wherever it drives as in Drift. */
function v51Big(sim){const c=sim.G;return sim.mode!=='menu'&&!!c&&driftOn(sim,c)&&angleOn(sim,c);}
/** The lock the car left the factory with, from its turning circle. */
function factoryLock(sim,c){const car=c.car||curCar(sim),g=v46Geo(sim,c);return Math.atan(g.L*tightest(car,{steerRate:+car.base?.steerRate||1},g));}
export function v45Lock(sim){return v51Big(sim)?LOCK.drift*DEG:sim.as48?LOCK.old*DEG:sim.mode!=='menu'&&sim.G&&driftOn(sim,sim.G)?factoryLock(sim,sim.G):LOCK.other*DEG;}
const V40={
 Vs:190,     // static grip capacity: grip x Vs = sideways acceleration the rear holds before letting go
 mu:0.8,     // sliding grip / static grip (v4.3: was 0.72, softer breakaway)
 kS:9,       // how hard a gripping tyre pulls the car into line (per second)
 regrip:0.5, // grips up when the slip speed falls under this share of the breakaway slip speed
 front:1.6,  // front grip (v4.3: was 1.2) vs rear static grip (above 1: the rear lets go first)
 KD:0.42,    // how much of the engine's push loads the rear tyres (wheelspin)
 Ve:120,     // wheelspin speed per unit of excess drive
 swing:3.4,  // yaw from a sliding rear (rad/s^2)
 hb:5,       // yaw from the handbrake, grows while held (rad/s^2)
 snap:0.3,   // seconds of extra straightening after the rear grips up
 align:0,    // pull the nose towards the slide when it grips up (0: the car keeps its line and scrubs speed)
 fs:1.4      // extra steering authority once the rear is loose
};
export function v40On(sim,c,vf){return driftOn(sim,c)&&sim.save.opts.tyreModel!=='classic'&&!c.bot;}
function v40Drive(sim,inp,vf){
 if(sim.P.drive==='fwd')return 0;
 let d=(sim.P.power||500)*inp.throttle*(vf>0?1:0)*clamp(1-vf/Math.max(sim.P.maxSpeed,100),0,1)*clamp(sim.P.oversteer,0,1)*V40.KD;
 if(sim.P.drive==='awd')d*=0.55*(sim.P.awdR||1); // v4.7: more rear torque split, more rear wheelspin
 if(sim.G&&sim.G.gm==='drift'&&vf>0)d=Math.max(d,V45.dFloor*Math.max(sim.P.grip,0.3)*V40.Vs*inp.throttle*clamp((sim.P.maxSpeed*0.85-vf)/100,0,1)); // v4.5: in Drift mode even low-power cars can keep the rear tyres spinning
 if(sim.V37.kick>0)d*=1+1.6*sim.V37.kickS*(sim.V37.kick/0.55)*v37Weak(sim);
 return d;
}
export function v40Tyres(sim,c,inp,vf,vl,gS,dt){
 const W=v40W(sim),Fs=Math.max(gS,0.3)*V40.Vs,Fk=Fs*V40.mu,kS=V40.kS/Math.sqrt(W),hand=!!inp.hand;
 if(c.tg==null){c.tg=1;c.wr=vf;c.hbT=0;c.snapT=0;c.brkT=0;c.ls=1;c.spun=0;}
 c.gS=gS;c.hbT=hand?c.hbT+dt:Math.max(0,c.hbT-3*dt);
 if(c.snapT>0)c.snapT-=dt;if(c.brkT>0)c.brkT-=dt;
 if(Math.hypot(vf,vl)<40&&!(hand&&vf>15)){c.tg=1;c.wr=vf;c.ls=1;c.snapT=0;return vl*Math.exp(-Math.max(kS*0.6,gS*1.5)*dt);} // parking speeds and reversing
 const Dm=v40Drive(sim,inp,vf);
 if(c.tg===2){ // grabbing: static grip pulls the slide in along the car's line (it scrubs speed rather than running wide); it only lets go again for the handbrake or a big stab of throttle
  if(hand||Dm>Fs*V46.rb)c.tg=0;
  else{c.wr=vf;c.ls=1;if(kS*Math.abs(vl)<=Fs*V46.out)c.tg=1;const dv=Math.min(Math.abs(vl)*(1-Math.exp(-kS*1.5*dt)),Fs*V46.hook*dt);return vl-Math.sign(vl)*dv;}
 }
 if(c.tg===1){
  const aL=kS*Math.abs(vl),D=Math.hypot(aL,Dm);
  if(!hand&&D<=Fs){c.wr=vf;c.ls=1;return vl*Math.exp(-kS*dt);}
  c.tg=0;c.brkT=0.18;c.snapT=0;c.spun=0;c.slT=0; // static grip exceeded: the rear lets go (grip fades to sliding grip over V43.fade s)
  c.wr=hand?vf*0.4:vf+Math.max(20,Dm/Fk*V40.Ve*0.5);
 }
 // sliding: rear wheel speed chases its target (locked with the handbrake, spinning with throttle)
 let e=c.wr-vf;const eT=hand?-vf:(Dm>0?Dm/Fk*V40.Ve:0);
 e+=(eT-e)*Math.min(1,(hand?14:(eT>e?6:11))*dt);c.wr=vf+e;
 const eG=Math.max(18,0.05*vf);
 if(hand||Math.abs(e)>eG*2.5)c.spun=1;
 const S=Math.hypot(vl,e),Sg=V40.regrip*Fs/kS,bd=Math.abs(Math.atan2(vl,vf))*57.3;
 if(!hand&&(S<Sg||(c.spun&&eT<eG&&Math.abs(e)<eG&&bd<60))){ // wheel speed back to road speed: the rear grips up and snaps the car into line
  c.tg=2;c.wr=vf;c.ls=1;c.spun=0;if(bd>4){c.snapT=V40.snap;}}
 if(c.tg===2){const dv=Math.min(Math.abs(vl)*(1-Math.exp(-kS*1.5*dt)),Fs*V46.hook*dt);return vl-Math.sign(vl)*dv;}
 const ls=Math.abs(vl)/Math.max(S,1e-3);c.ls=ls;
 c.slT=(c.slT||0)+dt;const Fsl=Fk+(Fs-Fk)*Math.max(0,1-c.slT/V43.fade); // grip fades from static to sliding instead of dropping at once
 const F=Fsl*ls*(hand?clamp(Math.sqrt(Math.max(sim.P.hbGrip,0.05)),0.3,1.6):1)*(1+V43.fLat); // fronts still grip and help hold the line
 const dv=Math.min(Math.abs(vl),F*dt),vn=vl-Math.sign(vl)*dv;
 if(c.gm==='drift'&&vf>0)c.k45=(c.k45||0)+(Math.hypot(vf,vl)-Math.hypot(vf,vn))*V45.keep*Math.max(clamp((bd-V46.k0)/V46.k1,0,1),clamp((v37Weak(sim)-0.8)/0.3,0,1)); // v4.5: low Ackermann, the slide scrubs less speed
 return vn;
}
export function v40Yaw(sim,c,inp,vf,vl,beta,sp2,sfac,dir,on,dt){
 const W=v40W(sim),sf=clamp(sp2/Math.max(sim.P.maxSpeed,100),0,1);
 let tgt=c.steer*sim.P.steerRate*sfac*dir*(inp.hand?1.4:1)*v27Steer(sim,sim.P,inp,sf);
 if(vf>80&&!c.trT){const cap=(c.gS||sim.P.grip)*V40.Vs*V40.front*(c.tg===0?V40.fs:1)/sp2;tgt=clamp(tgt,-cap,cap);}
 if(vf>1)tgt+=beta*(sim.P.stability+v27Stab(sim,sim.P,inp,beta))*(on?1:0.6)*clamp(sp2/150,0,1);
 if(c.snapT>0)tgt+=beta*V40.align*Math.min(1,c.snapT/0.1);
 // v4.4: lifting mid-drift, the nose keeps following the curve while the rear grips up (the fronts hold the line)
 if(c.k42&&c.l42>0&&(c.tg===2||c.snapT>0)&&!c.trT)tgt+=(c.k42*sp2-tgt)*V44.lineYaw;
 // v4.4: transition. Steering towards the other side mid-slide swings the car through like a pendulum:
 // the further it is sideways and the closer the rear wheels are to road speed (gripping), the faster it swings
 {const bd=Math.abs(beta)*57.3,side=Math.sign(beta);
  if(!c.trT&&vf>80&&bd>V44.trMin&&c.steer*side>0.45&&c.tg!==1){c.trT=V44.trTime;c.trB=bd;c.trS=side;}
  if(c.trT){c.trT=Math.max(0,c.trT-dt);
   const now=Math.sign(beta)===c.trS?bd:-bd; // degrees still to go before the slide crosses over (negative once across)
   if(now<-c.trB*V44.trTo||c.steer*c.trS<0.1||inp.hand)c.trT=0;
   else{const grip=c.tg===0?clamp(1-((c.wr||vf)-vf)/120,0.35,1):1,spk=clamp((vf-60)/260,0.25,1),w=c.trS*Math.min(V45.trMax,Math.max(Math.abs(c.steer)*sim.P.steerRate*sfac*V45.trSteer,(V44.trK*(c.trB/57.3)*grip+0.3)*spk));
    if(c.av*c.trS<w*c.trS)c.av+=(w-c.av)*Math.min(1,V44.trRate*dt);
    tgt=c.av;}}}
 const resp=sim.P.yawResp*(c.snapT>0?V43.snapResp:1);
 c.av+=(tgt-c.av)*Math.min(1,resp*dt);
 if(c.tg===0&&vf>20&&!c.trT){
  const rb=clamp((100-(+sim.P.front||53))/47,0.7,1.4); // more weight over the rear axle: the tail swings harder
  const d=1-c.ls*V40.mu;
  let sw=Math.abs(vl)>12?-Math.sign(vl):(Math.sign(c.steer)*dir||Math.sign(c.av)||1);
  let m=V40.swing*d*rb*Math.min(1,Math.abs(vl)/80)*(c.brkT>0?V43.kick:1);
  if(inp.hand)m+=V40.hb*rb*(0.6+1.5*Math.min(2,c.hbT))*clamp(sp2/250,0.3,1.2);
  if(inp.hand&&c.hbT<=dt*1.5&&sp2>120)c.av+=sw*V41.hbKick*clamp(sp2/300,0.5,1.2); // the moment you pull it
  c.av+=sw*m*dt/Math.sqrt(W);
  // v4.3: the car subtly 'wants' a slip angle between V43.lo and V43.hi degrees
  const bd=Math.abs(beta)*57.3,out=-Math.sign(beta); // out = the yaw direction that adds angle
  if(vf>60&&bd>3){let u=0;
   if(bd<V43.lo&&c.av*out>0)u=(V43.lo-bd)/V43.lo; // already rotating into the slide: help it in a little
   else if(bd>V43.hi)u=-Math.min(1,(bd-V43.hi)/25); // past the range: ease it back
   c.av+=out*u*V43.band*dt;}
 }
 if(sp2>60&&!inp.hand)c.av=v47Over(c.av,beta*57.3,dt,V47.old); // v4.7: hard to rotate past ~80 deg (any traction state)
}
const V42_SS={v0:20,v1:150,min:10/45};
export function v42SteerK(sim,c){ // share of the steering used outside Drift: the smaller lock, and less of it at speed
 if(!c||!c.gm||driftOn(sim,c))return 1;
 const all=sim.as48||v51Big(sim)?1:LOCK.other/LOCK.old;
 if(c.v48off||sim.save.opts.sss===false)return all;
 const mph=Math.hypot(c.vx||0,c.vy||0)*0.22;
 return all-(all-V42_SS.min)*clamp((mph-V42_SS.v0)/(V42_SS.v1-V42_SS.v0),0,1);
}
const SOFT={mph:35,lag:0.12}; // below this speed the steering follows the hand a little later, by up to lag seconds when standing still
/** Share of the way to the wanted steering in one step. */
export function v51Soft(sim,c,dt){
 const lag=sim.as48?0:SOFT.lag*(1-Math.hypot(c.vx,c.vy)*0.22/SOFT.mph);
 return lag>0.001?1-Math.exp(-dt/lag):1;}
export const V41={offG:0.3,offDrag:0.25,hook:2.2,hbKick:0.35};
const V42={hold:1.0,scrub:0.55,fade:1.2};
const V44={thrust:1,lineYaw:0.85,trMin:10,trTime:0.9,trTo:0.8,trK:3.0,trRate:8};
var V46={rb:0.45,out:1.6,hook:1.1,k0:15,k1:25};
const V45={dFloor:0.68,keep:0.55,trSteer:1.15,trMax:2.4};
export const V43={fade:0.3,kick:1.15,fLat:0.45,hbDrag:0.12,snapResp:1.6,lo:15,hi:45,band:1.4};
const V47={o0:65,o1:90,damp:9,push:1.6,old:{o0:55,o1:80,damp:15,push:5}};
export function v47Over(av,bd,h,K){K=K||V47;const a=Math.abs(bd);if(!(a>K.o0))return av;const out=-Math.sign(bd),t=Math.min(1.5,(a-K.o0)/(K.o1-K.o0));
 const comp=av*out;if(comp>0)av-=out*comp*(1-Math.exp(-K.damp*t*h));return av-out*K.push*t*h;}
export function v37Clutch(sim,c,dt){ // clutch kick: hold the clutch on the gas to build revs, let go to break the rear loose
 if(c.cd>0||(c.ro&&c.ro.ph)){sim.V37.held=false;sim.V37.charge=0;sim.V37.kick=0;c.eng=null;return;}
 const inp=readInput(sim); // the engine's own swing: clutch.js
 if(inp.clutch&&hasEngine(sim,c))revFree(c,sim.V37.thr,dt);
 else if(c.eng!=null&&!(c.s46&&sim.V37.thr>0.1&&!c.air))c.eng=null; // without gas a driver lets the clutch in gently
 if(inp.clutch){sim.V37.held=true;sim.V37.byHand=inp.hand&&!sim.as48;
  if(sim.V37.thr>0.1)sim.V37.charge=Math.min(1,sim.V37.charge+dt*1.8*sim.V37.thr); // revs build while you hold the gas
  else sim.V37.charge=Math.max(0,sim.V37.charge-dt*2.5);}
 else if(sim.V37.held){sim.V37.held=false;
  if(sim.V37.charge>0.2&&sim.V37.thr>0.5&&!c.air){
   sim.V37.kickS=sim.V37.charge;sim.V37.kick=0.55;
   const sp=Math.hypot(c.vx,c.vy);
   if(sim.P.drive!=='fwd'&&sp>40&&!sim.V37.byHand){ // help, not physics: the rear steps out the way you are turning (or already sliding). Only for the clutch pedal: the handbrake has turned the car by itself, and letting go of it on the gas added up to 50 degrees a second at once, which spun cars at 50 mph
    const ca=Math.cos(c.a),sa=Math.sin(c.a),vl=-c.vx*sa+c.vy*ca,dir=Math.sign(c.steer)||Math.sign(c.av)||Math.sign(vl)||1;
    c.av+=dir*(sim.P.drive==='awd'?0.5:0.9)*sim.V37.kickS*clamp(sp/250,0.4,1)*v37Weak(sim);}
   if(driftOn(sim,c)&&!c.plain)toast(sim,'CLUTCH KICK','#6fe0f5');}
  sim.V37.charge=0;}
 if(sim.V37.kick>0)sim.V37.kick=Math.max(0,sim.V37.kick-dt);
 const p0=sim.P.power,f=sim.V37.kick>0?sim.V37.kick/0.55:0;
 if(f>0)sim.P.power=p0*(1+0.9*sim.V37.kickS*f*v37Weak(sim));
}
export function v42Line(sim,c,dt,dir0,sp0){ // keeps speed at big angles, and holds the curve for a moment after you lift
 if(c.k45>0){const v=Math.hypot(c.vx,c.vy);if(v>1){const f=(v+c.k45)/v;c.vx*=f;c.vy*=f;}c.k45=0;}
 if(c.cd>0||c.air||(c.ro&&c.ro.full)||c.tg==null||c.s46||!(dt>0))return;
 const sp=Math.hypot(c.vx,c.vy);if(sp<120||sp0<120){c.k42=0;c.l42=0;return;}
 let dth=Math.atan2(c.vy,c.vx)-dir0;dth=Math.atan2(Math.sin(dth),Math.cos(dth));const k=dth/dt/sp; // path curvature this step
 const ip=readInput(sim),thr=Math.max(ip.throttle||0,ip.clutch?sim.V37.thr||0:0),sliding=c.tg!==1&&c.slip>8;
 if(c.k42&&c.av*c.k42<-0.25*Math.abs(c.k42)*sp)c.k42=0; // rotating the other way: a transition, not a lift
 // spinning rear tyres push the car along while it slides (real power, limited by the engine's power at this speed)
 if(c.tg===0&&c.gm==='drift'&&c.v4pM&&thr>0.05&&!c.hand){const M=c.v4pM,ca=Math.cos(c.a),sa=Math.sin(c.a),vf=c.vx*ca+c.vy*sa,vl=-c.vx*sa+c.vy*ca,e=(c.wr||vf)-vf;
  if(vf>40&&e>0){const S=Math.hypot(vl,e),Fk=(c.gS||sim.P.grip)*V40.Vs*V40.mu,aPow=10*(M.hp||400)*745.7*thr/((M.kg||1500)*Math.max(vf/10,6)),aCap=V42_DCAP*98*0.5;
   const add=Math.max(0,Math.min(Fk*e/S,aPow)-aCap)*V44.thrust*dt;c.vx+=ca*add;c.vy+=sa*add;}}
 if(sliding&&thr>0.3&&!c.hand){c.k42=(c.k42||0)+(k-(c.k42||0))*Math.min(1,dt*4);c.l42=0;return;} // remember the curve while you are on the gas
 if(!c.k42)return;
 c.l42=(c.l42||0)+dt;
 if(thr>0.3||c.hand||c.l42>V42.fade||!(c.tg!==1||c.snapT>0)){c.k42=0;return;}
 const want=c.k42*V42.hold*(1-c.l42/V42.fade*0.5),miss=(want-k)*Math.sign(want);
 if(miss>0){ // running wide: turn the path back onto the curve and pay for it in speed
  const rot=Math.sign(want)*miss*sp*dt,cr=Math.cos(rot),sr=Math.sin(rot),vx=c.vx*cr-c.vy*sr,vy=c.vx*sr+c.vy*cr;
  const lose=Math.min(sp*0.5,Math.abs(rot)*sp*V42.scrub),f=Math.max(0,(sp-lose)/sp);c.vx=vx*f;c.vy=vy*f;c.sp=sp*f;}
}
