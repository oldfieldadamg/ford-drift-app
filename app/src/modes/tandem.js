// Tandem: the lead car in Drift. Moved from the live game as it is; slice 6 works on it.
import { moveLead, smoothAt, touchLead } from './lead.js';
import { v27Line } from './race.js';
import { v4pBrakeU } from '../physics/brakes.js';
import { CAR, WR } from '../physics/car-data.js';
import { colorOf, curCar } from '../physics/cars.js';
import { v27HitFx, v27Pair } from '../physics/collide.js';
import { toast, v26Sub } from '../physics/events.js';
import { powered, rubberOf, smokeOf } from '../physics/smoke.js';
import { elevAt } from '../physics/terrain.js';
import { v38Smoke } from '../physics/step.js';
import { trackCum, trackQuery } from '../physics/track.js';
import { clamp, hex3, wrapPi } from '../physics/util.js';

export const V39={G0:110,WAIT:1500,GO:380,bonus:1.5};
export const V39_TRACKS=['fair','depot','ridge','ddc','tsukuba','ebisukita','ebisunishi','lydden','ebisuminami','mcentral','mctoday','burnyard','m1concourse'];
export function v39Ok(id){return V39_TRACKS.includes(id);}
export function v39On(sim){return !!(sim.save.gm&&sim.save.gm.tandem);}
export function v39At(T,s){ // point, heading and index at distance s (any lap)
 const cum=trackCum(T),L=T.clen,n=T.pts.length;let u=((s%L)+L)%L;
 let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=u)lo=m;else hi=m;}
 const i=lo,j=(i+1)%n,f=clamp((u-cum[i])/Math.max(1e-6,cum[i+1]-cum[i]),0,1),a=T.pts[i],b=T.pts[j];
 const ta=T.tan[i],tb=T.tan[j],tx=ta[0]+(tb[0]-ta[0])*f,ty=ta[1]+(tb[1]-ta[1])*f;
 const na=T.nrm[i],nb=T.nrm[j];
 return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,h:Math.atan2(ty,tx),nx:na[0]+(nb[0]-na[0])*f,ny:na[1]+(nb[1]-na[1])*f,i};
}
export function v39Turn(T,s,len){ // how much the road turns over the next len units (signed radians)
 const a=v39At(T,s).h,b=v39At(T,s+len).h;return wrapPi(b-a);}
export function v39Prof(T){ // drift speed at each sample: about 0.9 g sideways, with braking zones
 if(T._v39p)return T._v39p;const n=T.pts.length,cum=trackCum(T),p=new Float32Array(n),AL=88;
 for(let i=0;i<n;i++){const s=cum[i];let mx=0;for(const L of [120,220,320]){const t=Math.abs(v39Turn(T,s-L/2,L))/L;mx=Math.max(mx,t);}p[i]=mx>1e-5?Math.sqrt(AL/mx):1e9;}
 for(let pass=0;pass<2;pass++)for(let i=n-1;i>=0;i--){const j=(i+1)%n,ds=Math.max(1,cum[i+1]-cum[i]);p[i]=Math.min(p[i],Math.sqrt(p[j]*p[j]+2*260*ds));}
 return T._v39p=p;
}
function v39PlayerS(sim,c,T){ // the player's distance along the track, unwrapped across laps
 const q=trackQuery(sim,T,c.x,c.y),cum=trackCum(T),L=T.clen,u=cum[q.mi];
 if(c._v39s==null)c._v39s=u;else{let d=u-(((c._v39s%L)+L)%L);if(d>L/2)d-=L;if(d<-L/2)d+=L;if(Math.abs(d)<L/3)c._v39s+=d;}
 return c._v39s;
}
export function v39Spawn(sim,c,T){
 const car=c.car||curCar(sim),cum=trackCum(T),pc=hex3(colorOf(sim,car)),bright=pc[0]+pc[1]+pc[2];
 const col=bright>1.6?hex3('#1d8fe0'):hex3('#f2f2f2'); // contrasting paint so you can tell them apart
 const s0=cum[4]+V39.G0+20,q=v39At(T,s0);c._v39s=cum[4];
 const b={name:'Lead',car,col,tandem:true,s:s0,lat:0,v:0,beta:0,a:q.h,x:q.x,y:q.y,vx:0,vy:0,av:0,i:q.i,spin:0,steer:0,brk:false,state:'go',dist:0,lap:0,P:sim.P,
  smoke:0,waitAt:0,latV:0,betaV:0,knock:0,knockV:0,slant:0};
 c.bots.push(b);c.v39={b,tan:0,best:0,cur:0,on:false};
 return b;
}
export function v39Step(sim,c,T,dt){
 const b=c.v39&&c.v39.b;if(!b)return;b.P=sim.P;
 const L=T.clen,cum=trackCum(T),hw=T.width/2,prof=v39Prof(T),line=v27Line(T);
 const ps=v39PlayerS(sim,c,T),gap=b.s-ps; // positive: the bot is ahead
 // wait at the start line when you are far behind
 const sLine=cum[4],lapIdx=Math.floor((b.s-sLine)/L);
 if(b.state==='go'&&gap>V39.WAIT){b.state='wait';b.waitAt=sLine+(lapIdx+1)*L;}
 if(b.state==='wait'&&gap<V39.GO){b.state='go';toast(sim,'LEAD CAR: GO','#9fd0ff');}
 // target speed: the drift profile, eased by the gap to you (rubber band)
 const q=v39At(T,b.s);let tg=prof[q.i];
 tg=Math.min(tg,sim.P.maxSpeed*0.6); // tandem pace: no flat-out straights
 const f=gap<0?1.12:clamp(1-(gap-V39.G0)/1400,0.7,1.06);tg*=f;
 if(c.cd>0)tg=0;
 if(b.state==='wait')tg=Math.min(tg,Math.sqrt(2*90*Math.max(0,b.waitAt-12-b.s))); // brake to a stop just before the line
 b.brk=b.v>tg+10;
 if(b.v<tg)b.v=Math.min(tg,b.v+sim.P.power*0.75*dt*clamp(1-b.v/sim.P.maxSpeed,0.05,1));else b.v=Math.max(tg,b.v-v4pBrakeU(sim,null,c.car||curCar(sim),b.v,0.8,0)*dt);
 // at the line it waits on one side of the road, out of your way
 b.s+=b.v*dt;if(b.state==='wait'&&b.s>b.waitAt-12){b.s=Math.max(b.s-b.v*dt,Math.min(b.s,b.waitAt-12));if(b.v<1)b.v=0;}
 const latT=b.state==='wait'?hw*0.45:clamp(line[q.i]*0.7,-(hw-30),hw-30);if(sim.as48)b.lat+=(latT-b.lat)*Math.min(1,1.6*dt);
 // drift angle: nose into the corner ahead, bigger in tighter corners, flicks across in transitions
 const turn=v39Turn(T,b.s+30,230),k=Math.abs(turn)/230,m=clamp((k-0.0006)/0.0022,0,1);
 const want=(b.v>90?1:clamp(b.v/90,0,1))*Math.sign(turn)*(m>0.05?0.28+0.42*m:0);
 const p=v39At(T,b.s),road=sim.as48?null:smoothAt(T,b.s,p.i);
 if(road)moveLead(T,b,dt,{goal:latT,want,road,c,gap});
 else{b.beta+=clamp(want-b.beta,-2.6*dt,2.6*dt);
 const px=p.x+p.nx*b.lat,py=p.y+p.ny*b.lat;
 const oa=b.a;b.vx=(px-b.x)/Math.max(dt,1e-4);b.vy=(py-b.y)/Math.max(dt,1e-4);b.x=px;b.y=py;
 const vh=b.v>5?Math.atan2(b.vy,b.vx):p.h;b.a=vh+b.beta;b.av=wrapPi(b.a-oa)/Math.max(dt,1e-4);}
 b.i=p.i;b.gi=p.i;b.spin+=b.v*dt/WR;
 b.steer+=(clamp(-b.beta/0.5,-1,1)*(Math.abs(b.beta)>0.08?1:0)+clamp(turn*1.5,-0.4,0.4)*(Math.abs(b.beta)<0.08?1:0)-b.steer)*Math.min(1,10*dt);
 b.dist=b.s;
 // tyre smoke from the rear wheels while it slides
 if(road)leadSmoke(sim,c,b,T,dt);
 else if(Math.abs(b.beta)>0.18&&b.v>70&&c.parts.length<560){
  const ca=Math.cos(b.a),sa=Math.sin(b.a),car=b.car||CAR,rl=-(car.len||52)*0.32,hwid=(car.wid||22)*0.45,am=v38Smoke(sim,{sp:b.v,slip:Math.abs(b.beta)*57})*0.8,big=clamp(0.7+0.35*am,0.75,1.5);
  const em=am*Math.min(3,dt*60);for(const sd of [-1,1]){let n=Math.floor(em);if(sim.env.random()<em-n)n++;
   const wx=b.x+ca*rl-sa*hwid*sd,wy=b.y+sa*rl+ca*hwid*sd;
   for(let k=0;k<n;k++)c.parts.push({x:wx+(sim.env.random()-.5)*6,y:wy+(sim.env.random()-.5)*6,h:2+(c.gh||0),vx:b.vx*.15+(sim.env.random()-.5)*50*big,vy:b.vy*.15+(sim.env.random()-.5)*50*big,vh:8+sim.env.random()*10,l:0,m:(.8+sim.env.random()*.7)*big,r:(6+sim.env.random()*6)*big,c:[.88,.88,.9],a:1});}}
 // contact: you can bump it, and it gives way
 const hit=()=>v27Pair(sim,c,b),imp=road?touchLead(b,road,hit):hit();if(imp)v27HitFx(sim,c,imp,true);
 // tandem: close behind it while you are both sideways
 const tv=c.v39,close=gap>0&&gap<300&&Math.hypot(c.x-b.x,c.y-b.y)<340,on=close&&(c.slip||0)>15&&Math.abs(b.beta)>0.2&&c.on&&b.state==='go';
 if(on){tv.tan+=dt;tv.cur+=dt;tv.best=Math.max(tv.best,tv.cur);}else if(tv.cur>0){if(tv.cur>2)v26Sub(sim,'TANDEM '+tv.cur.toFixed(1)+' s','#9fd0ff',1.4);tv.cur=0;}
 tv.on=on;tv.gap=gap;
}

/** Smoke of its rear tyres. It has no wheels of its own: they turn a third faster than the road, with its weight on them, more on the outer one, and its engine's power. */
function leadSmoke(sim,c,b,T,dt){
 const car=b.car||CAR,own=b.hot||={},R=own.rubber||=rubberOf(sim,car),on=Math.abs(b.beta)>0.12&&b.v>40;if(on)b.gh=T.elev?elevAt(T,b.x,b.y,b.i):0;
 const base={...CAR.base,...car.base},f=b.vx*Math.cos(b.a)+b.vy*Math.sin(b.a),l=-b.vx*Math.sin(b.a)+b.vy*Math.cos(b.a)-b.av*car.len*0.3,each=(+base.mass||1500)*9.81*(1-(+base.front||53)/100)/2,out=clamp(b.v*b.av/99.6,-1,1)*0.3;
 smokeOf(sim,c.parts,own,b,powered(own,[0,1,2,3].map(i=>on&&i>1?{over:[f*-0.35,l],roll:f*1.35*0.22*0.44704,load:each*(1+(i%2?out:-out)),tyre:R.tyres[1]}:undefined),{m:+base.mass||1500,v:b.v*0.22*0.44704,h:(b.gh||0)*0.22*0.44704,engine:R.engine,gas:1},dt),dt);
}
