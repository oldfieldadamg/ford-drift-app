// Chains, drift zones, laps and jump tricks.
import { v27Step } from '../modes/race.js';
import { judge, startJudging } from './judging-door.js';
import { CAR } from './car-data.js';
import { partsOf, shortcut } from './circuit.js';
import { curCar, lookOf } from './cars.js';
import { persist, toast, v26GhostLoad, v26GhostStore, v26Sub } from './events.js';
import { isPlain, v26Ensure, v27GM } from './settings.js';
import { clamp, wrapPi } from './util.js';
import { V26_SKY, V26_TOD, V26_TY } from './weather.js';

export function bank(sim,c,reason){
 if(c.chain>0){c.score+=c.chain;c.bestChain=Math.max(c.bestChain,c.chain);c.drifts++;
  if(reason!=='silent')toast(sim,'BANKED +'+Math.floor(c.chain).toLocaleString(),'#ffc83d');}
 c.chain=0;c.chainT=0;c.mult=1;c.grace=0;
}
const fmtLap=t=>{t=Math.max(0,+t||0);const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);};
const fmtDelta=d=>(d<0?'-':'+')+Math.abs(d).toFixed(2);
const v26Key=c=>(c.car?c.car.id:'mustang')+'|'+c.track;
function v26Rec(c,t){ // 10 samples a second: x, y, heading, height
 if(t<c.recN)return;c.recN=t+0.1;
 c.rec.push(Math.round(c.x),Math.round(c.y),Math.round(wrapPi(c.a)*1000),Math.round((c.z||0)*10));
 if(c.rec.length>4*20000)c.rec.length=4*20000;
}
export function v26Start(sim,c,T){
 v26Ensure(sim);
 c.test=c.track==='__test';c.plain=!c.test&&isPlain(sim);c.tt=0;c.rec=[];c.recN=0;
 c.lap=(!T.open&&!T.pad&&!T.endless&&!T.cruise&&!c.plain)?{on:false,n:0,t:0,seen:0,ps:-1,sp:[],last:null,sbest:null,laps:[]}:null;
 c.za=c.judged=null;c.zres=[];c.zones=c.plain||T.pad||T.endless||T.cruise||sim.save.opts.zones===false?[]:sim.as48?v26Zones(T):(v27GM(sim).mode==='drift'||c.test)&&!T.circuit?.core?.yard?startJudging(c,T):[];
 c.trk={n:0,combo:0,bestCombo:0,lastLand:-9,names:{}};c.tk=null;
 const key=v26Key(c);c.ghost=(sim.save.opts.ghost!==false&&!c.test&&!c.plain&&!T.pad&&!T.endless&&!T.cruise)?v26GhostLoad(sim,key):null;
 c.lbest=(sim.save.laps[key]||null);
 if(sim.save.opts.tyreSim){const tl=lookOf(sim,c.car||curCar(sim)).tyre||'sport',d=V26_TY[tl]||V26_TY.sport,amb=sim.save.wx.sky==='rain'?14:(sim.save.wx.tod==='night'?16:24);c.ty={T:amb+22,W:0,h:d[0],w:d[1],lo:d[2],hi:d[3],amb,tl};}else c.ty=null;
 if(c.test){c.unl=true;toast(sim,'TEST DRIVE','#4aa3ff',true);v26Sub(sim,'Esc (or pause) returns to the builder. Nothing is saved.','#9cc4ff',4);}
 else{const id=c.track,cid=c.car?c.car.id:'mustang';sim.save.recentT=[id].concat(sim.save.recentT.filter(x=>x!==id)).slice(0,10);sim.save.recentC=[cid].concat(sim.save.recentC.filter(x=>x!==cid)).slice(0,10);persist(sim);}
 c.wxT=sim.save.wx.sky!=='clear'||sim.save.wx.tod!=='day'?sim.env.now()+900:null;
}
function v26LapStep(sim,c,T,dt,tq){
 const L=c.lap,n=T.pts.length,hw=T.width/2;if(!L||c.cd>0)return;
 if(!L.on){L.on=true;L.t=0;L.seen=1;L.ps=0;L.sp=[];c.rec=[];c.recN=0;}
 L.t+=dt;v26Rec(c,L.t);
 if(tq.md>hw+60)return;
 const s=((tq.mi-4)%n+n)%n,ps=L.ps;L.ps=s;if(ps<0)return;
 L.seen|=1<<Math.min(7,Math.floor(s/n*8));
 if(!L.cut&&shortcut(T,ps,s)){L.cut=true;if(c.gm==='ta'&&!sim.practice)v26Sub(sim,'SHORTCUT  This lap does not count','#ff8a6a',3);}
 [1/3,2/3].forEach((f,k)=>{const b=n*f;if(L.sp.length===k&&ps<b&&s>=b&&s-ps<n*0.2){L.sp.push(L.t);
  const ref=c.lbest&&c.lbest.sp&&c.lbest.sp[k];v26Sub(sim,'SPLIT '+(k+1)+'  '+fmtLap(L.t)+(ref?'  '+fmtDelta(L.t-ref):''),ref?(L.t<=ref?'#7fe08a':'#ff8a6a'):'#fff',2);}});
 if(ps>n*0.75&&s<n*0.25){ // crossed the line forwards
  let cnt=0;for(let k=0;k<8;k++)if(L.seen&(1<<k))cnt++;
  if(cnt>=partsOf(T)&&!L.cut){
   const t=L.t,key=v26Key(c),prev=c.lbest&&c.lbest.t,best=!prev||t<prev;L.n++;L.last=t;L.laps.push(t);if(!L.sbest||t<L.sbest)L.sbest=t;
   if(best){c.lbest={t,sp:L.sp.slice()};if(!c.test){sim.save.laps[key]=c.lbest;persist(sim);}
    const g={t,d:c.rec.slice(),v:1};if(!c.test)v26GhostStore(sim,key,g);if(sim.save.opts.ghost!==false&&c.gm!=='race')c.ghost=g;
    toast(sim,(prev?'BEST LAP ':'LAP ')+fmtLap(t),'#ffc83d',true);if(prev)v26Sub(sim,'New lap record  '+fmtDelta(t-prev),'#ffc83d',3);}
   else{toast(sim,'LAP '+fmtLap(t),'#fff');v26Sub(sim,fmtDelta(t-prev)+' vs best','#ff8a6a',2.5);}
  }
  L.t=0;L.seen=1;L.cut=false;L.sp=[];c.rec=[];c.recN=0;
 }else if(ps<n*0.25&&s>n*0.75){L.seen=0;} // reversed over the line: this lap no longer counts
}
export function v26Zones(T){ // v4.8's zones, for its recordings
 if(T._zones)return T._zones;const Z=[];T._zones=Z;
 if(T.pad||T.circuit?.core?.yard||!T.kap||T.pts.length<40)return Z; // no painted zones in the Burn Yard
 const n=T.pts.length,open=!!T.open,spc=T.len/(open?n-1:n),K=T.kap,id=i=>open?clamp(i,0,n-1):((i%n)+n)%n;
 const ks=new Float32Array(n);for(let i=0;i<n;i++){let s=0,m=0;for(let j=-3;j<=3;j++){s+=K[id(i+j)];m++;}ks[i]=s/m;}
 let st=0;if(!open){let mn=1e9;for(let i=0;i<n;i++)if(Math.abs(ks[i])<mn){mn=Math.abs(ks[i]);st=i;}}
 const thr=1/950,runs=[];let cur=null;
 for(let q=0;q<n;q++){const i=open?q:st+q,k=ks[id(i)],sg=Math.abs(k)>thr?Math.sign(k):0;
  if(sg&&cur&&cur.sg===sg){cur.b=i;cur.turn+=k*spc;if(Math.abs(k)>cur.km){cur.km=Math.abs(k);cur.apex=i;}}
  else if(sg&&cur&&cur.sg!==sg&&i-cur.b<=2){runs.push(cur);cur={a:i,b:i,sg,turn:k*spc,km:Math.abs(k),apex:i};}
  else if(sg){if(cur)runs.push(cur);cur={a:i,b:i,sg,turn:k*spc,km:Math.abs(k),apex:i};}
  else if(cur&&i-cur.b>Math.max(2,Math.round(50/spc))){runs.push(cur);cur=null;}}
 if(cur)runs.push(cur);
 const pre=Math.round(90/spc),post=Math.round(60/spc);
 let cand=runs.filter(r=>Math.abs(r.turn)>0.85&&(r.b-r.a)*spc>180).map(r=>({i0:r.a-pre,i1:r.b+post,apex:r.apex,sg:r.sg,turn:Math.abs(r.turn)}));
 if(open)cand=cand.filter(z=>z.i0>12&&z.i1<n-10);
 cand.sort((a,b)=>b.turn-a.turn);
 const pick=[];for(const z of cand){if(pick.length>=4)break;if(pick.every(p=>z.i1+8<p.i0||z.i0>p.i1+8))pick.push(z);}
 pick.sort((a,b)=>id(a.i0)-id(b.i0));
 pick.forEach((z,k)=>{const i0=id(z.i0),len=z.i1-z.i0,ap=z.apex-z.i0,oc=Math.round(ap*0.35);
  Z.push({k:k+1,i0,len,clips:[{r:oc,side:-z.sg,inner:false},{r:ap,side:z.sg,inner:true}]});});
 return Z;
}
function v26ZoneStep(sim,c,T,dt,tq,deg){
 if(!c.zones.length||c.cd>0)return;
 const n=T.pts.length,hw=T.width/2,mi=tq.mi,rel=z=>T.open?mi-z.i0:((mi-z.i0)%n+n)%n;
 if(tq.md>hw+90){if(c.za){c.za=null;v26Sub(sim,'ZONE ABANDONED','#ff8a6a',1.5);}return;}
 if(!c.za){for(const z of c.zones){const r=rel(z);if(r>=0&&r<=3){c.za={z,t:0,td:0,ang:0,spd:0,cl:z.clips.map(()=>({best:-1e9,done:false,hit:false}))};v26Sub(sim,'DRIFT ZONE '+z.k,'#e48cff',1.4);break;}}return;}
 const A=c.za,z=A.z,r=rel(z);
 if(r<0||r>z.len+40){c.za=null;return;}
 A.t+=dt;if(c.drifting){A.td+=dt;A.ang+=Math.min(deg,70)*dt;A.spd+=c.sp*dt;}
 z.clips.forEach((cl,j)=>{const s=A.cl[j];if(s.done)return;
  if(Math.abs(r-cl.r)<=3){const i=T.open?clamp(z.i0+cl.r,0,n-1):(z.i0+cl.r)%n,p=T.pts[i],nn=T.nrm[i],off=((c.x-p[0])*nn[0]+(c.y-p[1])*nn[1])*cl.side;if(c.slip>10)s.best=Math.max(s.best,off);}
  else if(r>cl.r+3){s.done=true;s.hit=s.best>=hw-75;if(s.hit)v26Sub(sim,(cl.inner?'INNER':'OUTER')+' CLIP ✓','#7fe08a',1.2);}});
 if(r>z.len){
  const fr=clamp(A.td/Math.max(A.t,0.01),0,1),aa=A.td>0?A.ang/A.td:0,ss=A.td>0?A.spd/A.td:0,hits=A.cl.filter(s=>s.hit).length;
  const sA=40*clamp(aa/42,0,1)*fr,sS=30*clamp(ss/(sim.P.maxSpeed*0.5),0,1)*fr,sL=30*hits/z.clips.length,tot=Math.round(sA+sS+sL);
  const pts=Math.round(tot*tot*0.6*sim.P.scoreMul);c.score+=pts;c.zres.push(tot);c.za=null;
  const gr=tot>=90?'PERFECT':tot>=75?'GREAT':tot>=50?'GOOD':tot>=25?'OK':'MISSED';
  toast(sim,'ZONE '+z.k+'  '+tot+'/100','#e48cff');v26Sub(sim,gr+'  ·  angle '+Math.round(sA)+'/40  speed '+Math.round(sS)+'/30  line '+Math.round(sL)+'/30  +'+pts.toLocaleString(),'#f0c8ff',3);
 }
}
const FLOAT=0.5; // with real gravity a jump of the same height lasts about twice as long, for the same points
export function v26TakeOff(c,beta){c.tk={slip:Math.abs(beta)*57.2958,sp:c.sp,t:c.tt||0};}
export function v26Land(sim,c,loss,beta){
 if(c.noScore)return;
 const air=c.airT,ls=Math.abs(beta)*57.2958,tk=c.tk||{slip:0,sp:0,t:0},R=c.trk;
 const base=Math.round(air*(sim.as48?1:FLOAT)*c.sp*1.5*c.mult*sim.P.scoreMul),tr=[];let mul=1;
 R.combo=(tk.t-R.lastLand<2.2)?R.combo+1:1;R.lastLand=c.tt||0;R.bestCombo=Math.max(R.bestCombo,R.combo);
 if(tk.slip>20&&tk.sp>150){tr.push('DRIFT JUMP');mul+=0.5;}
 if(loss<0.12&&ls>25&&ls<85){tr.push('SIDEWAYS LANDING');mul+=0.6;}
 else if(loss<0.04&&ls<8){tr.push('CLEAN LANDING');mul+=0.2;}
 if(air>(sim.as48?1.1:1.4)){tr.push('BIG AIR');mul+=0.4;}
 if(R.combo>1){tr.push('COMBO x'+R.combo);mul*=1+0.25*(R.combo-1);}
 if(loss>0.1){tr.push('HARD LANDING');mul*=0.6;}
 const pts=Math.round(base*mul);c.chain+=pts;c.grace=1;R.n++;tr.forEach(t=>{const k=t.replace(/ x\d+$/,'');R.names[k]=(R.names[k]||0)+1;});
 toast(sim,'AIR '+air.toFixed(1)+'s  +'+pts.toLocaleString(),loss>0.1?'#ff8a3d':'#7fe08a');
 if(tr.length)v26Sub(sim,tr.join('  ·  ')+(mul!==1?'  (x'+mul.toFixed(2)+')':''),loss>0.1?'#ffb08a':'#b8f5c0',2.4);
}
export function v26Weather(sim,c){ // says what the weather is, 0.9 s into the countdown
 if(c.wxT==null||sim.env.now()<c.wxT-1e-6)return;c.wxT=null;const w=sim.save.wx;
 if(c.cd>0)v26Sub(sim,V26_SKY[w.sky]+' · '+V26_TOD[w.tod]+(w.sky==='rain'?'  (wet: less grip)':''),'#cfe3ff',2.5);
}
export function v26Step(sim,c,T,dt,inp,tq,on,deg,vf,dirt){
 if(!c.trk)return;
 c.tt+=dt;
 if(c.lap)v26LapStep(sim,c,T,dt,tq);
 else if(c.stage&&c.cd<=0)v26Rec(c,c.t);
 if(sim.as48)v26ZoneStep(sim,c,T,dt,tq,deg);else judge(sim,c,T,dt,tq,deg);
 if(c.trk.combo>1&&!c.air&&(c.tt-c.trk.lastLand)>2.2)c.trk.combo=0;
 const y=c.ty;
 if(y){const sf=clamp(c.sp/Math.max(1,sim.P.maxSpeed),0,1.2),sl=c.air?0:clamp(c.slip/60,0,1.2)*clamp(c.sp/300,0,1.4);
  const wh=(inp.throttle>0&&c.slip>12?0.25:0)+(inp.hand&&c.sp>40?0.35:0);
  y.T+=(y.h*(7.5*sl+2.5*wh+0.8*sf)-(0.075+0.075*sf+(sim.save.wx.sky==='rain'?0.04:0))*0.6*(y.T-y.amb))*dt;y.T=clamp(y.T,y.amb-5,160);
  y.W=clamp(y.W+y.w*(0.0045*sl+0.0012*wh)*(y.T>y.hi?1+(y.T-y.hi)/25:1)*dt,0,1);}
 v27Step(sim,c,T,dt,tq);
 if(sim.save.wx.sky==='rain'&&!c.air&&c.sp>140&&c.parts.length<400&&sim.env.random()<(dirt?0.7:0.55)){ // spray / mud
  const ca=Math.cos(c.a),sa=Math.sin(c.a),CC=c.car||CAR,ro=CC.wid/2-2,rx=c.x-ca*CC.len*.42,ry=c.y-sa*CC.len*.42;
  [1,-1].forEach(s=>c.parts.push({x:rx+sa*ro*s,y:ry-ca*ro*s,h:3+(c.gh||0),vx:c.vx*.35+(sim.env.random()-.5)*40,vy:c.vy*.35+(sim.env.random()-.5)*40,vh:5+sim.env.random()*6,l:0,m:.35+sim.env.random()*.3,r:3+sim.env.random()*3.5,c:dirt||!on?[.36,.27,.18]:[.8,.82,.86],a:dirt||!on?1.1:0.5}));}
}
