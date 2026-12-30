// Two wheels, rollovers and getting back up.
import { curCar, v41Car } from './cars.js';
import { tellStruck, v27Static } from './collide.js';
import { engBurst, shakeView, toast } from './events.js';
import { blow } from './hurt.js';
import { grinds, somewhere } from './scrape.js';
import { drive, mapEdge } from './step.js';
import { clamp } from './util.js';

const V34={g:160,wait:1.1,recT:1.15};
function v34Mode(sim){const r=sim.save.opts.roll;return r==='off'?0:(r==='more'?1.7:1);}
function v34Geo(sim,o){ // roll-plane shape of the car around its centre of gravity (u = sideways, y = up), 10 units = 1 m
 const car=o.car||curCar(sim),W=Math.max(car.wid||22,12),H=Math.max(car.h||(car.pkg&&car.pkg.dims&&car.pkg.dims.h)||14,8);
 const key=W+'|'+H+'|'+((o.P||sim.P).cgh||0.5);if(o._g34&&o._g34.key===key)return o._g34;
 const h=clamp(((o.P||sim.P).cgh||0.5)*10,3,H*0.72),tw=W*0.42;
 const R=[[tw,-h],[W*0.5,-h+H*0.25],[W*0.47,-h+H*0.6],[W*0.32,-h+H]]; // right side, bottom to top
 const pts=R.concat(R.slice().reverse().map(p=>[-p[0],p[1]])); // then the left side, top to bottom (convex outline)
 const k2=(W*W+H*H)/12,kp=tw*tw+h*h+k2;
 return o._g34={key,W,H,h,tw,pts,k2,kp,th0:Math.atan2(tw,h),wheel:[0,7]};
}
function v34Low(G4,phi,w){ // lowest outline point once the car is rolled by phi (positive = top towards +u)
 const c=Math.cos(phi),s=Math.sin(phi);let bi=0,by=1e9,bu=0;
 G4.pts.forEach((p,i)=>{const u=p[0]*c+p[1]*s,y=-p[0]*s+p[1]*c;
  if(y<by-1e-6||(Math.abs(y-by)<=1e-6&&(w>=0?u>bu:u<bu))){by=y;bi=i;bu=u;}});
 return {i:bi,u:bu,y:by};
}
function v34Trip(sim,o,dv,side,why){
 if(v41Car(sim,o)){if(why!=='hit')return;dv*=0.75;} // a car only goes over in a crash, and it takes a harder hit
 const F=v34Mode(sim);if(!F||!(dv>0))return;
 if(o===sim.G&&(sim.G.cd>0||sim.mode!=='play'))return;
 const G4=v34Geo(sim,o),w0=dv*F*G4.h/G4.kp;if(w0<0.55)return; // too small to lift a wheel
 if(o.ro){if(!o.ro.full&&o.ro.s===side)o.ro.w+=w0*0.6;return;}
 if((o.roCool||0)>0)return;
 o.ro={s:side,phi:0,w:w0,pv:0,full:false,ph:'tip',calm:0,t:0,why,cg:0,pg:0,yc:G4.h,quarter:0,maxPhi:0};
}
export function v34Roll(sim,o,dt,T,isP){
 const r=o.ro,held=v34RollStep(sim,o,dt,T,isP);
 if(isP&&r&&o.ro===r&&!r.full&&!r.v41two&&Math.abs(r.phi)>0.14){r.v41two=true;toast(sim,'2 WHEELS!','#ffc83d');}
 return held;
}
function v34Start(sim,o,isP){ // past the balance point: no popup yet, the chain still goes
 if(!isP)return;const c=sim.G;c._v41chain=c.chain>0&&!c.noScore;
 c.chain=0;c.chainT=0;c.mult=1;c.grace=0;c.rolls=(c.rolls||0)+1;
}
function v34Hit(sim,o,iw,wheel,isP){
 const r=o.ro;if(!wheel)r.quarter++;
 const c=sim.G,n=wheel?5:9,ca=Math.cos(o.a),sa=Math.sin(o.a),gh=o===c?(c.gh||0):0;
 if(c.parts&&o===c||(c.parts&&Math.hypot(o.x-c.x,o.y-c.y)<1500))
  for(let k=0;k<n&&c.parts.length<420;k++)c.parts.push({x:o.x+(-sa*r.s)*(sim.env.random()*16)+(sim.env.random()-.5)*30,y:o.y+(ca*r.s)*(sim.env.random()*16)+(sim.env.random()-.5)*20,h:gh+2,vx:o.vx*.2+(sim.env.random()-.5)*70,vy:o.vy*.2+(sim.env.random()-.5)*70,vh:8+sim.env.random()*16,l:0,m:.7+sim.env.random()*.7,r:7+sim.env.random()*7,c:o.on===false?[.5,.45,.3]:[.7,.7,.72],a:1});
 if(isP){shakeView(sim,iw/5);
  try{engBurst(sim,140+sim.env.random()*60,0.8,0.22,Math.min(1.2,iw/3));if(!wheel)engBurst(sim,1400+sim.env.random()*600,1.4,0.06,Math.min(0.5,iw/8));}catch(e){}}
 if(!isP||wheel||r.v41roof)return;
 const lo=v34Low(v34Geo(sim,o),r.phi,r.w);if(lo.i!==3&&lo.i!==4)return;
 r.v41roof=true;v41Stat(sim,'rollovers');toast(sim,c._v41chain?'ROLLOVER - CHAIN LOST':'ROLLOVER!','#ff4b2b',true);
}
function v34End(sim,o,isP,recovered,onWheels){
 const r=o.ro;o.ro=null;o.roCool=1.2;
 if(recovered||onWheels){o.heaveV=(o.heaveV||0)-6;}
 if(!isP){if(recovered)o.stuck=0;return;}
 if(recovered)toast(sim,'BACK ON YOUR WHEELS','#7fe08a');else if(onWheels)toast(sim,'LANDED ON ITS WHEELS!','#ffc83d',true);
 if(r&&!r.full&&r.v41two){toast(sim,'SAVED IT!','#7fe08a',true);v41Stat(sim,'twoWheelSaves');}
}
export function v34Rec(o,dvx,dvy){o._dvx=(o._dvx||0)+dvx;o._dvy=(o._dvy||0)+dvy;}
export function v34Check(sim,o,col){ // turn this step's collision record into a trip
 const ca=Math.cos(o.a),sa=Math.sin(o.a),dl=-(o._dvx||0)*sa+(o._dvy||0)*ca;o._dvx=o._dvy=0; // total sideways change from all contacts this step
 if(col&&Math.abs(dl)>100)v34Trip(sim,o,(Math.abs(dl)-100)*0.55,Math.sign(dl),'hit');
}
function v41Stat(sim,k,n){if(!sim.save.stats||typeof sim.save.stats!=='object')sim.save.stats={};sim.save.stats[k]=(sim.save.stats[k]||0)+(n==null?1:n);}
export function v34Step(sim,c,T,dt){ // drive(), and what a rollover changes around it
 c.roCool=Math.max(0,(c.roCool||0)-dt);
 const held=!!(c.ro&&c.ro.full),s0=held?{x:c.x,y:c.y,vx:c.vx,vy:c.vy,a:c.a,av:c.av||0,np:c.parts.length,ns:c.noScore}:null;
 const wasAir=!!c.air,ca0=Math.cos(c.a),sa0=Math.sin(c.a),vl0=-c.vx*sa0+c.vy*ca0,onPrev=c.on;
 if(held)c.noScore=true;
 c._dvx=c._dvy=0;
 drive(sim,c,T,dt);
 if(sim.mode!=='play')return;
 if(held){
  c.noScore=s0.ns;
  if(c.parts.length>s0.np)c.parts.length=s0.np; // no tyre smoke from a car on its roof
  c.pl=c.pr=null;
  c.x=s0.x;c.y=s0.y;c.vx=s0.vx+(c._dvx||0);c.vy=s0.vy+(c._dvy||0);c.a=s0.a;c.av=s0.av*Math.exp(-2.5*dt);c.a+=c.av*dt;
  const still=v34Roll(sim,c,dt,T,true);
  c.x+=c.vx*dt;c.y+=c.vy*dt;v27Static(c,T,true,sim.as48);tellStruck(sim,c);
  if(!sim.as48)mapEdge(c,T); // else a car on its roof between a wall and the end of the map gets faster in every step: drive() turns it back there, and only the wall's push was kept
  c.sp=Math.hypot(c.vx,c.vy);c.slip=0;c.drifting=false;c._dvx=c._dvy=0;
  if(!still&&c.ro==null){c.steer=0;c.vsteer=0;}
  return;}
 if(c.ro)v34Roll(sim,c,dt,T,true); // two wheels: visual only, still driving
 if(c.cd>0||c.over)return;
 // trips
 v34Check(sim,c,true);
 const dirt=T.surf==='dirt',ca=Math.cos(c.a),sa=Math.sin(c.a),vl=-c.vx*sa+c.vy*ca;
 if(!c.air&&!c.on&&onPrev===false){const G4=v34Geo(sim,c),ssf=G4.tw/G4.h,Vs=(dirt?320:220)*clamp(ssf/1.6,0.6,1.3); // sideways into soft ground
  if(Math.abs(vl0)>Vs)v34Trip(sim,c,(Math.abs(vl0)-Vs)*1.0,Math.sign(vl0),'soil');}
 if(wasAir&&!c.air&&Math.abs(vl)>150)v34Trip(sim,c,(Math.abs(vl)-150)*1.0,Math.sign(vl),'land'); // landed a jump sideways
}
function v34RollStep(sim,o,dt,T,isP){
 const r=o.ro;if(!r)return false;const G4=v34Geo(sim,o),g=V34.g;
 if(r.ph==='rest'){r.t+=dt;o.vx*=Math.exp(-6*dt);o.vy*=Math.exp(-6*dt);if(r.t>=V34.wait){r.ph='rec';r.t=0;r.p0=r.phi;r.y0=r.yc;
   const tw=2*Math.PI;r.p1=Math.round(r.phi/tw)*tw;} // turn back the shortest way onto the wheels
  return true;}
 if(r.ph==='rec'){r.t+=dt;const u=clamp(r.t/V34.recT,0,1),e=u*u*(3-2*u);
  r.phi=r.p0+(r.p1-r.p0)*e;r.yc=r.y0+(G4.h-r.y0)*e+Math.sin(Math.PI*u)*G4.H*0.55;o.vx=o.vy=0;o.av=0;
  if(u>=1)v34End(sim,o,isP,true);return !!o.ro;}
 // rolling / tipping: a rigid outline pivoting on its lowest point
 const n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n,ca=Math.cos(o.a),sa=Math.sin(o.a),lx=-sa*r.s,ly=ca*r.s;
 const ground=isP?(o.on!==false):true,mu=r.full?(ground?0.55:0.8):0,asphalt=ground&&T.surf!=='dirt'&&!T.course;
 for(let k=0;k<n;k++){
  const lo=v34Low(G4,r.phi,r.w),kp=lo.u*lo.u+lo.y*lo.y+G4.k2;
  let vs=r.full?o.vx*lx+o.vy*ly:0;
  let al=-g*lo.u/kp; // gravity about the pivot
  if(r.full&&Math.abs(vs)>2)al+=Math.sign(vs)*mu*g*(-lo.y)/kp; // ground friction drags the bottom and spins the car on
  if(r.full&&(Math.abs(vs)>2||!sim.as48)){ // and slows it, whichever way it slides
   const sp=Math.hypot(o.vx,o.vy),dec=Math.min(sp,mu*g*h*1.2);if(sp>0){o.vx-=o.vx/sp*dec;o.vy-=o.vy/sp*dec;}}
  if(r.full&&isP&&!sim.as48&&asphalt&&!G4.wheel.includes(lo.i)){ // its side or roof slides on asphalt
   const side=vs+r.w*lo.y,along=o.vx*ca+o.vy*sa,at=somewhere(o)*0.6*(o.car?.len||52);
   grinds(o,mu*g*Math.hypot(side,along)*h,o.x+lx*lo.u+ca*at,o.y+ly*lo.u+sa*at,0.4,lx*side+ca*along,ly*side+sa*along);}
  r.w+=al*h;r.w*=Math.exp(-(Math.abs(r.w)<1?2.2:0.35)*h);
  const ycOld=-lo.y,phiN=r.phi+r.w*h,ln=v34Low(G4,phiN,r.w);
  // the centre of gravity swings round the pivot: move the car sideways by the same amount
  const c0=Math.cos(r.phi),s0=Math.sin(r.phi),c1=Math.cos(phiN),s1=Math.sin(phiN),p=G4.pts[lo.i];
  const u0=p[0]*c0+p[1]*s0,u1=p[0]*c1+p[1]*s1,du=-(u1-u0);
  if(r.full){o.x+=lx*du;o.y+=ly*du;}
  r.phi=phiN;r.yc=-ln.y;
  if(ln.i!==lo.i){ // a new corner touches down: impact
   const wheel=G4.wheel.includes(ln.i),e=wheel?0.32:0.45,iw=Math.abs(r.w);r.w*=e;
   if(r.full&&(iw>0.3||sim.as48)){o.vx*=0.9;o.vy*=0.9;} // a hit takes speed. Lying flat it rocks from corner to corner without hitting anything: that stopped a car on its roof from 50 mph in 0.3 s
   if(isP&&!wheel&&!sim.as48){const up=[0,Math.sin(r.phi)*r.s,Math.cos(r.phi)],v=iw*Math.abs(ln.u)/10;blow(sim,up,up.map(q=>-q*v));} // for the damage: which way is up, seen from the car, and how fast this corner comes down
   if(iw>1.2)v34Hit(sim,o,iw,wheel,isP);}
  if(!r.full&&Math.abs(r.phi)>G4.th0){r.full=true;v34Start(sim,o,isP);}
 }
 r.maxPhi=Math.max(r.maxPhi,Math.abs(r.phi));
 const sp=Math.hypot(o.vx,o.vy);
 if(Math.abs(r.w)<0.3&&(sp<45||!r.full))r.calm+=dt;else r.calm=0;
 const tw=2*Math.PI,near=Math.abs(r.phi-Math.round(r.phi/tw)*tw);
 if(!r.full){ // two wheels only: back down
  if(r.calm>0.15&&near<0.12||(r.t+=dt)>4)v34End(sim,o,isP,false);return false;}
 if(r.calm>0.45){
  if(near<0.35){v34End(sim,o,isP,false,true);return false;} // rolled all the way round onto its wheels
  r.ph='rest';r.t=0;r.w=0;
  if(isP)toast(sim,r.quarter>=4?'BARREL ROLL':(r.v41roof?'ROLLED OVER':'ON ITS SIDE'),'#ff8a3d');
 }
 return true;
}
