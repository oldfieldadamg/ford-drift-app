// Race and time attack: grid, bots, positions. Moved from the live game as it is; slice 6 works on it.
import { driveTraffic, meetTraffic } from './traffic-door.js';
import { lineSpeeds, lineUp, steer } from './opponent.js';
import { partsOf, shortcut } from '../physics/circuit.js';
import { v4pBrakeU } from '../physics/brakes.js';
import { WR } from '../physics/car-data.js';
import { curCar, effParams, v48HasOffMode, v48NoKit } from '../physics/cars.js';
import { v27HitFx, v27Pair, v27Static } from '../physics/collide.js';
import { V4PU, V4P_G, v4pBotAcc, v4pEnv, v4pModelOf, v4pState } from '../physics/drivetrain.js';
import { CRAWLERS } from '../physics/crawler.js';
import { logError, toast, v26Sub } from '../physics/events.js';
import { v48WithPreset } from '../physics/presets.js';
import { v34Check, v34Roll } from '../physics/rollover.js';
import { finishSession } from '../physics/session.js';
import { v26Ensure, v27GM } from '../physics/settings.js';
import { trackCum, v27Idx, v27Spc, v48OffTrack } from '../physics/track.js';
import { dirtGrip, latLimit } from '../physics/grip.js';
import { racingLine } from '../physics/racing-line.js';
import { v26Grip } from '../physics/weather.js';
import { clamp, hex3, lerp, mulberry, wrapPi } from '../physics/util.js';

var BOT_GE=0.75;
export const DIFFS={easy:['Easy',0.8],med:['Medium',0.92],hard:['Hard',0.98],pro:['Pro',1.03]};
const BOT_NAMES=['Nova','Blitz','Rook','Vega','Mako','Jett','Onyx','Kite'];
const BOT_COLS=['#1d8fe0','#f4f4f4','#ffd21f','#141416','#ff6a13','#2fb34a','#8a3ffc','#a9adb3'];
export function v27Line(T){ // racing line offset (inside of corners), like the rubbered-in line on the road
 if(T._rline)return T._rline;const n=T.pts.length,hw=T.width/2,o=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(let j=-12;j<=12;j++){const k=T.open?clamp(i+j,0,n-1):((i+j)%n+n)%n;s+=T.kap[k];}o[i]=clamp(-s/25*hw*260,-hw*0.5,hw*0.5);}
 return T._rline=o;
}
function v27Prof(T,alat,vmax,brk){ // speed the AI can carry at each sample, with braking zones
 const key=Math.round(alat)+'|'+Math.round(vmax)+'|'+Math.round(brk);T._prof=T._prof||{};if(T._prof[key])return T._prof[key];
 const n=T.pts.length,cum=trackCum(T),p=new Float32Array(n);
 for(let i=0;i<n;i++){let k=0;for(let j=-4;j<=4;j++){const q=T.open?clamp(i+j,0,n-1):((i+j)%n+n)%n;k+=Math.abs(T.kap[q]);}k/=9;p[i]=Math.min(vmax,Math.sqrt(alat/Math.max(k,1e-6)));}
 const ds=i=>{const j=T.open?Math.min(i+1,n-1):(i+1)%n;return Math.max(0.5,Math.hypot(T.pts[j][0]-T.pts[i][0],T.pts[j][1]-T.pts[i][1]));};
 for(let pass=0;pass<(T.open?1:2);pass++)for(let i=(T.open?n-2:n-1);i>=0;i--){const j=T.open?i+1:(i+1)%n;p[i]=Math.min(p[i],Math.sqrt(p[j]*p[j]+2*brk*ds(i)));}
 return T._prof[key]=p;
}
function speeds(sim,T,car,Pb,skill,top,sF=1){ // how fast an opponent may be at each sample: the same limit as the player's tyres, less its skill. sF: grip on loose ground
 const brk=v4pBrakeU(sim,null,car,273,0.8,0,sF),k=skill*skill;
 if(sim.as48)return v27Prof(T,330*Math.pow(Pb.grip*sF/7.2,BOT_GE)*k,top,brk);
 const gS=Pb.grip*sF*v26Grip(sim,{},true,T.surf==='dirt');
 const loose=T.surf==='dirt'?dirtGrip(sim,car,Pb,gS)*V4P_G/V4PU:0; // on dirt the ground says how hard a tyre holds, sideways and in braking
 return lineSpeeds(T,{ // 0.94: so that Hard laps like a careful player
  side:v=>(loose||latLimit(car,Pb,gS,v*V4PU)/V4PU)*k*0.94,still:loose?undefined:latLimit(car,Pb,gS,0)/V4PU*k*0.94,brake:loose?Math.min(brk,loose*0.94):brk,top});
}
export function v27Start(sim,c,T){
 v26Ensure(sim);const gm=v27GM(sim);
 c.gm=(T.pad||c.test)?'drift':gm.mode;c.noScore=c.gm!=='drift'||!!c.plain;c.bots=[];c.rt=0;c.fin=null;
 c.rp={lap:0,ps:-1,seen:0,rev:false,dist:0};c.posN=0;
 if(c.noScore){c.zones=[];c.za=null;c.unl=true;c.t=T.open?0:c.t;}
 if(c.gm==='ta'&&T.park){c.laps=0;toast(sim,'FREE ROAM','#4aa3ff',true);v26Sub(sim,(sim.save.parkStart||'camp')==='camp'?"Dunes and Hell's Gate: next right. Red Fins: 1/4 mile, left":'More places to start: pause, START ELSEWHERE','#cfe3ff',5);}
 else if(c.gm==='ta'&&T.endless){c.laps=0;toast(sim,T.name.toUpperCase(),'#4aa3ff',true);v26Sub(sim,T.endless.hint,'#cfe3ff',4);}
 else if(c.gm==='ta'&&T.cruise){c.laps=0;meetTraffic(sim,c,T);toast(sim,T.name.toUpperCase(),'#4aa3ff',true);v26Sub(sim,'Drive 45 mph and the lights stay green','#cfe3ff',4);}
 else if(c.gm==='ta'){c.laps=T.open?1:sim.practice?0:(+gm.taLaps||0);toast(sim,sim.practice?'PRACTICE':sim.as48?'TIME ATTACK':'TIME TRIAL','#4aa3ff',true);v26Sub(sim,T.open?'Stage time trial':(c.laps?c.laps+' laps, fastest total time':'Free laps: no clock, but every lap is timed')+(c.ghost?'  ·  ghost on':''),'#cfe3ff',3);}
 if(c.gm==='race'){c.laps=T.open?1:clamp(+gm.rLaps||3,1,20);c.ghost=null;v27Grid(sim,c,T,gm);toast(sim,'RACE','#4aa3ff',true);v26Sub(sim,(T.open?'Stage race':c.laps+' lap'+(c.laps>1?'s':''))+'  ·  '+(c.bots.length+1)+' cars  ·  '+DIFFS[gm.diff][0],'#cfe3ff',3);}
}
function v27Grid(sim,c,T,gm){
 const n=T.pts.length,spc=v27Spc(T),hw=T.width/2,N=clamp(+gm.bots||5,1,7)+1,rows=Math.ceil(N/2);
 let ps=gm.grid==='front'?0:gm.grid==='middle'?Math.floor(N/2):gm.grid==='random'?Math.floor(sim.env.random()*N):N-1;
 const slot=k=>{const r=Math.floor(k/2),col=k%2,back=T.open?-(rows-1-r)*80-col*36:44+r*80+col*36;
  const i=v27Idx(T,Math.round(4-back/spc)),p=T.pts[i],t=T.tan[i],nn=T.nrm[i],lat=(col?-1:1)*hw*0.36;
  return {x:p[0]+nn[0]*lat,y:p[1]+nn[1]*lat,a:Math.atan2(t[1],t[0]),i};};
 const pool=gm.botCars==='mixed'?Object.values(sim.CARS).filter(k=>(k.builtin||k.pkg)&&(sim.as48||(v48OffTrack(sim,c.track)?v48HasOffMode(k):!Object.hasOwn(CRAWLERS,k.id)))):[c.car||curCar(sim)];
 const sk=DIFFS[gm.diff]?DIFFS[gm.diff][1]:0.92,rnd=mulberry((Math.floor(sim.env.random()*65536))+7);
 let b=0;
 for(let k=0;k<N;k++){const s=slot(k);
  if(k===ps){c.x=s.x;c.y=s.y;c.a=s.a;c.gi=s.i;c.z=null;sim.cam.yaw=s.a;continue;}
  const car=pool[Math.floor(rnd()*pool.length)]||c.car||curCar(sim),Pb=effParams(sim,car),skill=sk*(1+(rnd()-0.5)*0.05);
  const vmax=Pb.maxSpeed*(0.9+0.1*skill);
  c.bots.push({name:BOT_NAMES[b%BOT_NAMES.length],car,col:hex3(BOT_COLS[b%BOT_COLS.length]),x:s.x,y:s.y,a:s.a,vx:0,vy:0,av:0,i:s.i,P:Pb,skill,
   prof:speeds(sim,T,car,Pb,skill,vmax),pw:0.85+0.15*skill,lap:0,ps:-1,rev:false,dist:0,fin:null,avoid:0,stuck:0,spin:0,steer:0,brk:false,react:0.15+rnd()*0.35,wob:rnd()*6.28});lineUp(T,c.bots[b]);b++;}
 v48DirtBots(sim,c,T,gm);
}
function v27Prog(o,T,mi,md,strict){ // lap counting + distance along the race for the player and the bots
 const n=T.pts.length,hw=T.width/2,cum=trackCum(T),L=T.clen;
 if(T.open){o.dist=cum[mi];return;}
 if(md>hw+90)return;
 const s=((mi-4)%n+n)%n;
 if(o.ps<0){o.ps=s;o.lap=s>n*0.5?-1:0;o.seen=1<<Math.min(7,Math.floor(s/n*8));o.dist=o.lap*L+cum[s];return;}
 o.seen|=1<<Math.min(7,Math.floor(s/n*8));if(strict&&!o.cut&&shortcut(T,o.ps,s))o.cut=o.told=true;
 if(o.ps>n*0.75&&s<n*0.25){let cnt=0;for(let k=0;k<8;k++)if(o.seen&(1<<k))cnt++;if(o.rev||o.lap<0||!strict||cnt>=partsOf(T)&&!o.cut){o.lap++;o.rev=false;o.just=true;}o.seen=1;o.cut=false;}
 else if(o.ps<n*0.25&&s>n*0.75){o.lap--;o.rev=true;}
 o.ps=s;o.dist=o.lap*L+cum[s];
}
function v27BotStep(sim,c,T,b,dt,cars){
 b.roCool=Math.max(0,(b.roCool||0)-dt);
 if(b.ro){const held=v34Roll(sim,b,dt,T,false);if(held){b.x+=b.vx*dt;b.y+=b.vy*dt;b.av=(b.av||0)*Math.exp(-3*dt);b.a+=b.av*dt;b.brk=false;return;}}
 const n=T.pts.length,spc=v27Spc(T),hw=T.width/2,line=sim.as48?v27Line(T):racingLine(T),P=b.P;
 // nearest sample, searching forwards from the last one
 let bi=b.i,bd=1e18;for(let q=-6;q<=30;q++){const i=v27Idx(T,b.i+q),p=T.pts[i],d=(p[0]-b.x)**2+(p[1]-b.y)**2;if(d<bd){bd=d;bi=i;}}b.i=bi;
 const p=T.pts[bi],nn=T.nrm[bi],off=(b.x-p[0])*nn[0]+(b.y-p[1])*nn[1];
 const ca=Math.cos(b.a),sa=Math.sin(b.a);let vf=b.vx*ca+b.vy*sa,vl=-b.vx*sa+b.vy*ca;
 let cap=1e9;
 if(!sim.as48)cap=steer(T,b,dt,cars,{off,vf});
 else{ // as in v4.8, for the recordings
 // traffic: pick a side to pass, follow if boxed in
 let avT=0;
 for(const o of cars){if(o===b)continue;const dx=o.x-b.x,dy=o.y-b.y,fw=dx*ca+dy*sa,lt=-dx*sa+dy*ca;
  if(fw>-30&&fw<170&&Math.abs(lt)<60){const ov=o.vx*ca+o.vy*sa;
   if(ov<vf+8&&fw>0){const oo=(o.x-p[0])*nn[0]+(o.y-p[1])*nn[1];let side=off>=oo?1:-1;let tgt=oo+side*62;if(Math.abs(tgt)>hw-28){side=-side;tgt=oo+side*62;}
    avT=clamp(tgt,-(hw-28),hw-28)-line[bi];if(fw<75&&Math.abs(lt)<38)cap=Math.min(cap,Math.max(40,ov-12));}
   else if(fw<=0&&fw>-30&&Math.abs(lt)<40){avT=(lt>0?-1:1)*40;}}}
 b.avoid+=(avT-b.avoid)*Math.min(1,(avT?2.2:0.8)*dt);
 // steering: chase a point ahead on the racing line
 const la=55+Math.max(0,vf)*0.3,ki=v27Idx(T,bi+Math.round(la/spc)),pk=T.pts[ki],nk=T.nrm[ki];
 const latT=clamp(line[ki]*0.85+b.avoid+Math.sin(c.rt*0.7+b.wob)*6,-(hw-26),hw-26);
 const tx=pk[0]+nk[0]*latT,ty=pk[1]+nk[1]*latT,err=wrapPi(Math.atan2(ty-b.y,tx-b.x)-b.a);
 const yr=clamp(err*5.5,-3.4,3.4);b.a+=yr*dt+(b.av||0)*dt;b.av=(b.av||0)*Math.exp(-4*dt);b.steer+=(clamp(err*2.5,-1,1)-b.steer)*Math.min(1,8*dt);}
 // speed: look a little ahead in the speed profile (later = braver)
 let tg=1e9;for(let q=0;q<=Math.round(40/spc)+2;q++)tg=Math.min(tg,b.prof[v27Idx(T,bi+q)]);
 if(Math.abs(off)>hw+10)tg*=0.55;tg=Math.min(tg,cap);if(c.rt<b.react)tg=0;
 if(b.fin!=null&&c.fin==null)tg=Math.min(tg,P.maxSpeed*0.75);
 b.brk=vf>tg+8;
 const bk=vf<tg&&!c.v4p?1:0;
 if(vf<tg){if(c.v4p)vf=Math.min(v4pBotAcc(sim,c,b,vf,dt),vf+(b.holds||1e9)*dt);else vf+=P.power*b.pw*dt*clamp(1-vf/P.maxSpeed,0,1);}else vf-=Math.min(vf-tg,Math.min(v4pBrakeU(sim,null,b.car,vf,0.9,0),b.holds||1e9)*dt);
 vf-=vf*P.drag*dt*bk;vf-=Math.sign(vf)*Math.min(Math.abs(vf),30*dt*bk);if(Math.abs(off)>hw+14)vf-=vf*1.2*dt;vl*=Math.exp(-7*dt);
 const ca2=Math.cos(b.a),sa2=Math.sin(b.a);b.vx=vf*ca2-vl*sa2;b.vy=vf*sa2+vl*ca2;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=vf*dt/WR;
 // recover if stuck or far off the road
 const push=P.power*b.pw,slow=sim.as48||c.v4p?25:Math.min(25,Math.max(0,push-30)/(push/P.maxSpeed+P.drag)/2); // a car tuned so weak that it only crawls is not stuck
 if((vf<slow||Math.abs(off)>hw+140)&&c.rt>3)b.stuck+=dt;else b.stuck=Math.max(0,b.stuck-dt*2);
 if(b.stuck>2.5&&Math.hypot(c.x-b.x,c.y-b.y)>160){const q=T.pts[bi],t=T.tan[bi];b.x=q[0]+nn[0]*line[bi];b.y=q[1]+nn[1]*line[bi];b.a=Math.atan2(t[1],t[0]);b.vx=t[0]*80;b.vy=t[1]*80;b.av=0;b.stuck=0;}
 const tq=Math.sqrt(bd);v27Prog(b,T,bi,tq,false);
 if(T.open&&bi>=n-6&&b.fin==null)b.fin=c.rt;
 if(!T.open&&b.lap>=c.laps&&b.fin==null)b.fin=c.rt;
}
function leave(b,dt){ // over the finish of a stage: the road ends there, so it goes straight on, out of everybody's way, and is gone
 if(b.gone)return;
 b.out=(b.out||0)+dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=Math.hypot(b.vx,b.vy)*dt/WR;b.av=0;b.ro=null;
 if(b.out>0.5){b.gone=true;b.vx=b.vy=0;}
}
export function v27Step(sim,c,T,dt,tq){ // laps, positions and bots
 if(T.cruise){driveTraffic(sim,c,T,dt);return;}
 if(!c.gm||c.gm==='drift'||c.gm==='drag')return;
 if(!(c.cd>0))v27Race(sim,c,T,dt,tq);
 for(const b of c.bots)v34Check(sim,b,true);
}
export function v27Order(sim,c){
 const all=[{me:true,name:'You',car:c.car||curCar(sim),dist:c.rp.dist,fin:c.fin}].concat(c.bots.map(b=>({name:b.name,car:b.car,dist:b.dist,fin:b.fin,b})));
 return all.sort((a,b)=>{if(a.fin!=null&&b.fin!=null)return a.fin-b.fin;if(a.fin!=null)return -1;if(b.fin!=null)return 1;return b.dist-a.dist;});
}
function v27Pos(sim,c){return v27Order(sim,c).findIndex(e=>e.me)+1;}
function v27Race(sim,c,T,dt,tq){
 if(c.fin==null)c.rt+=dt;
 if(c.gm==='ta'){
  if(!T.open&&c.laps&&c.lap&&c.lap.n>=c.laps&&c.fin==null){c.fin=c.lap.laps.reduce((a,b)=>a+b,0);finishSession(sim,true);}
  return;}
 // race
 if(T.open)c.rp.dist=trackCum(T)[Math.max(4,c.prog||4)];else{v27Prog(c.rp,T,tq.mi,tq.md,true);if(c.rp.told){c.rp.told=false;v26Sub(sim,'SHORTCUT  This lap does not count','#ff8a6a',3);}if(c.rp.just){c.rp.just=false;if(c.rp.lap===c.laps-1&&c.laps>1)v26Sub(sim,'FINAL LAP','#ffc83d',2);}}
 const away=b=>T.open&&b.fin!=null&&!sim.as48,cars=[c].concat(c.bots.filter(b=>!away(b)));
 for(const b of c.bots){if(away(b)){leave(b,dt);continue;}v27BotStep(sim,c,T,b,dt,cars);v27Static(b,T,false,sim.as48);}
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const imp=v27Pair(sim,cars[i],cars[j]);if(imp&&i===0)v27HitFx(sim,c,imp,true);}
 const pos=v27Pos(sim,c);if(pos!==c.posN){if(c.posN&&c.rt>2)v26Sub(sim,'P'+pos,pos<c.posN?'#7fe08a':'#ff8a6a',1.2);c.posN=pos;}
 if(!T.open&&c.rp.lap>=c.laps&&c.fin==null){c.fin=c.rt;finishSession(sim,true);}
}
function v48DirtBots(sim,c,T,gm){ // off-road tracks: bots in cars that may go there, on their off-road drive mode
 try{if(!v48OffTrack(sim,c.track||sim.save.track)||!c.bots)return;
  const ok=Object.values(sim.CARS).filter(k=>(k.builtin||k.pkg)&&!v48NoKit(k)),rnd=mulberry((Math.floor(sim.env.random()*65536))+11),dirt=T.surf==='dirt';
  for(const b of c.bots){
   if(v48NoKit(b.car)&&ok.length)b.car=gm.botCars==='mixed'?ok[Math.floor(rnd()*ok.length)]:(c.car||curCar(sim));
   const car=b.car;v48WithPreset(sim,car,'s:Off-road',()=>{
    const Pb=effParams(sim,car),sF=dirt?lerp(0.62,0.92,Pb.dirtK):1,mxF=dirt?lerp(0.82,1,Pb.dirtK):1;
    const vmax=Pb.maxSpeed*mxF*(0.9+0.1*b.skill);
    b.P=Object.assign({},Pb,{power:Pb.power*sF});b.sF=sF;
    b.prof=speeds(sim,T,car,Pb,b.skill,vmax,sF);
    b.v4pM=v4pModelOf(sim,car);b.v4pS=v4pState();b.v4pE=v4pEnv(sim,car,c);b.v4pE.mu*=sF;
    if(dirt&&!sim.as48)b.holds=dirtGrip(sim,car,Pb,Pb.grip*sF*v26Grip(sim,{},true,true))*V4P_G/V4PU;});
  }}catch(e){logError(sim,e);}
}
