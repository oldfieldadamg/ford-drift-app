// Engine, gears and launch fitted to published acceleration figures.
import { v4pBrakeData, v4pBrakeFit } from './brakes.js';
import { CAR, soldOn, TRACK_PACK, TYRES } from './car-data.js';
import { driftOn } from './drift-mode.js';
import { V48, curCar, lookOf, v27DriveOf, v27DriveOfDefault, v48Road } from './cars.js';
import { vtcManual } from './gearbox.js';
import { kitOf, tuneIn } from './parts.js';
import { v48OffTrack } from './track.js';
import { TURNS, driven, sizeOn } from './tyre-kinds.js';
import { SENSE } from './tyre-size.js';
import { clamp, lerp } from './util.js';

export const V4PU=0.22*0.44704,V4P_MPH=0.44704,V4P_FT=0.3048;
const V4P_SPEC={
 mustang:{n:'Ford Mustang Dark Horse SC (2026)',hp:795,kg:1934,drive:'rwd',front:53,gears:7,v1:52.5,rpm:7500,gr:[52.5,79.8,104,132.5,164.3,191.1,238.1],shift:0.06,t60:2.9,t100:6.2,q:10.8,trap:131.8,vmax:180,lim:true,
  src:'MotorTrend test (2026, Track Pack, Cup 2 R tires): 0-60 2.9 s, 1/4 mile 10.8 s @ 131.8 mph. 4,110 lb: Ford. Car and Driver: 3.0 s, 10.8 s @ 134 mph, 180 mph limiter.'},
 chevrolet_corvette_c8:{n:'Chevrolet Corvette C8 Stingray Z51 (2020)',hp:495,kg:1655,drive:'rwd',front:40,gears:8,v1:35,rpm:6500,gr:[35,57.8,83.4,107.1,132.1,164.1,192,221.2],shift:0.06,t60:2.8,q:11.2,trap:122,vmax:194,
  src:'Car and Driver test: 0-60 2.8 s, 1/4 mile 11.2 s @ 122 mph. 495 hp, 3,649 lb, 194 mph (Chevrolet).'},
 ford_gt_2017:{n:'Ford GT (2017)',hp:647,kg:1474,drive:'rwd',front:42,gears:7,v1:52,rpm:7000,gr:[52,73.1,98.3,124.2,155.5,190.7,232.1],shift:0.06,t60:3.0,q:10.8,trap:134,vmax:216,
  src:'Car and Driver test: 0-60 3.0 s, 1/4 mile 10.8 s @ 134 mph (MotorTrend: also 3.0 and 10.8 s). 647 hp, 3,250 lb, 216 mph (Ford).'},
 ford_gt40_1968:{n:'Ford GT40 Mk I Gulf (1968)',hp:425,kg:1150,drive:'rwd',front:43,gears:5,v1:66,rpm:7000,gr:[66,96,122,147,182],shift:0.22,t60:4.4,t100:8.0,vmax:200,
  src:'425 hp at 6,000 rpm, 1,075 kg dry, 0-100 mph in about 8.0 s (supercars.net); 1,150 kg with some fuel. 0-60 in 4.4 s is an estimate: a Mk III for the road with 306 hp did 5.1 s and 12.7 s to 100 mph (Car and Driver).'},
 f150_raptor_r:{n:'Ford F-150 Raptor R (2024)',hp:700,kg:2757,drive:'awd',front:56,gears:10,v1:40,rpm:7000,gr:[40,62.9,87.5,106.2,123.6,147.3,187.8,219.9,272.6,295.3],shift:0.14,t60:3.6,q:12.0,trap:112,vmax:114,lim:true,cda:1.3,
  src:'Car and Driver test of the 2023 truck: 0-60 3.6 s, 1/4 mile 12.0 s @ 112 mph, 114 mph limiter. 700 hp, 6,077 lb.'},
 toyota_ae86_trueno:{n:'Toyota AE86 Sprinter Trueno GT-Apex',hp:118,kg:970,drive:'rwd',front:53,gears:5,v1:33.4,rpm:7600,gr:[33.4,59.2,86.5,119.8,139.1],shift:0.35,t60:8.2,q:16.0,vmax:124,
  src:'120 PS, 970 kg, 1/4 mile 16.0 s, 124 mph (fastestlaps.com). 0-60 8.2 s is an estimate. The UK Corolla GT with the same engine did 8.6 s and 16.4 s (Autocar, 1984), probably without the 1-foot rollout, which is worth 0.3 to 0.4 s here.'},
 bmw_525i_e34_1990:{n:'BMW 525i (E34, 1990)',hp:189,kg:1480,drive:'rwd',front:51,gears:5,v1:35.6,rpm:6500,shift:0.35,t60:8.3,q:16.3,vmax:143,
  src:'BMW: 192 PS at 5,900 rpm, 1,480 kg, 143 mph, 0-62 mph 8.6 s. 0-60 8.3 s and the 1/4 mile of 16.3 s are worked out from that.'},
 nissan_silvia_s13_1992:{n:"Nissan Silvia S13 K's (1992)",hp:202,kg:1170,drive:'rwd',front:53,gears:5,v1:40.6,rpm:7500,shift:0.35,t60:6.3,q:14.8,vmax:143,
  src:'205 PS at 6,000 rpm, 275 Nm at 4,000 rpm, 1,170 kg (auto-data.net); 0-60 mph 6.3 s, 143 mph (encycarpedia.com). The 1/4 mile of 14.8 s is worked out from that. Cars for Japan stop at 180 km/h, this one does not.'},
 toyota_ae86_trueno_coupe_beams:{n:'Toyota AE86 Trueno Coupe, 3S-GE BEAMS',hp:207,kg:985,drive:'rwd',front:54,gears:6,v1:33,rpm:8200,peak:0.826,shift:0.35,t60:5.69,q:14.19,vmax:141,cda:0.62,
  src:'Engine and gearbox of the Altezza RS200: 210 PS at 7,600 rpm, 216 Nm at 6,400 rpm (goo-net-exchange.com), J160 with six gears, 4.3 final drive. No test of such a car found: 985 kg, 0-60 in 5.7 s and the 1/4 mile of 14.2 s are estimates. The rev limit is 8,200 rpm, not the Altezza\'s 7,700. Top speed, 141 mph, worked out from power and air.'},
 redbull_rb22_2026:{n:'Red Bull RB22 (2026 F1)',hp:1000,kg:768,drive:'rwd',front:45,gears:8,v1:62,rpm:12000,shift:0.03,df:4.5,t60:2.5,pts:[[124.3,4.9]],vmax:215,
  src:'2026 F1 rules: about 1,000 hp (ICE + electric), 768 kg with driver. Times are typical F1 figures (0-100 km/h about 2.6 s, 0-200 km/h about 4.9 s), estimated.'}
};
const V4P_GEAR={bmw_525i_e34_1990:{rpm:6500},nissan_silvia_s13_1992:{rpm:7500},toyota_ae86_trueno_coupe_beams:{rpm:8200,peak:0.826},
 porsche_911_gt3rs_992_2023:{rpm:9000,gr:[46,72.5,100.3,128.7,155.4,179.7,205.4]},
 ford_mustang_gtd_2025:{rpm:7500},ford_mustang_mach1_2021:{rpm:7500},ford_mustang_dark_horse_2024:{rpm:7500},ford_shelby_gt500_2020:{rpm:7500},porsche_911_turbo_s_2021:{rpm:7200},ford_bronco_4dr_2022:{rpm:5800,gr:[28.8,45.3,63,76.5,89,106.1,135.3,158.4,196.3,212.7]}
};
/** What v4.8 had wrong, from the makers' data sheets (docs/vehicle-specs.md): gear ratios, final drive and height of the driven tyre in mm. A rolling tyre is 3% lower than a standing one is tall (305/30R20: 27.2 in, 764 turns a mile). */
const RATIOS={toyota_ae86_trueno_coupe_beams:[4.3,590,[3.874,2.175,1.484,1.223,1,0.869]],nissan_silvia_s13_1992:[4.083,627,[3.321,1.902,1.308,1,0.759]],bmw_525i_e34_1990:[3.23,648,[4.2,2.49,1.66,1.24,1]],porsche_911_turbo_s_2021:[3.02,722,[4.89,3.17,2.15,1.56,1.18,0.94,0.76,0.61]],mustang:[3.73,697,[3.14,2.05,1.43,1.1,0.86,0.68,0.56]],ford_mustang_dark_horse_2024:[3.73,672,[3.25,2.23,1.61,1.24,1,0.63]],ford_mustang_mach1_2021:[3.73,703,[3.25,2.23,1.61,1.24,1,0.63]],ford_shelby_gt500_2020:[3.73,697,[3.14,2.05,1.43,1.1,0.86,0.68,0.56]],ford_gt_2017:[3.667,703,[3.397,2.186,1.626,1.285,1.029,0.839,0.634]],ford_gt40_1968:[3.44,692,[2.23,1.53,1.21,1,0.81]],chevrolet_corvette_c8:[5.17,691,[2.91,1.76,1.22,0.88,0.65,0.51,0.4,0.33]]};
const NEWER={f150_raptor_r:720}; // hp of the 2024 truck. Its tests are those of the 700 hp truck of 2023, so the fit is that one's, and the 20 hp come on top
/** The published weight of a car of the game, kg, and how much of it stands on the front wheels, %: { mass, front }. Up to 6.9 the times counted with it, but the tyres with v4.8's own numbers: 36 kg more in the Mustang Dark Horse SC, 89 less in the Ford GT, 20 in the AE86, 57 in the Raptor R and 32 more in the F1 car. */
export const realWeight=id=>V4P_SPEC[id]&&{mass:TRACK_PACK[id]||V4P_SPEC[id].kg,front:V4P_SPEC[id].front};
function v4pTrue(id,sp){if(NEWER[id])return {...sp,hp:NEWER[id],tested:sp.hp};if(TRACK_PACK[id])sp={...sp,kg:TRACK_PACK[id]};const r=RATIOS[id];if(!r)return sp;const [final,d,gears]=r,gr=gears.map(g=>sp.rpm/60*Math.PI*d*0.97/1000/(g*final)/V4P_MPH);return {...sp,gr,gears:gr.length,v1:gr[0]};}
export const V4P_TPL={
 economy:{n:'Economy car',rpm:6500,hp:150,kg:1300,drive:'fwd',front:61,gears:6,v1:33,shift:0.2,t60:7.8,q:15.9,vmax:125,lim:true,cda:0.65,d:'About 150 hp: 0-60 in 7.8 s, 1/4 mile in 15.9 s'},
 sports:{n:'Sports car',rpm:7000,hp:450,kg:1600,drive:'rwd',front:52,gears:8,v1:45,shift:0.1,t60:4.0,q:12.3,vmax:165,d:'About 450 hp: 0-60 in 4.0 s, 1/4 mile in 12.3 s'},
 super:{n:'Supercar',rpm:8000,hp:650,kg:1500,drive:'rwd',front:42,gears:7,v1:52,shift:0.06,t60:2.9,q:10.7,vmax:205,d:'About 650 hp: 0-60 in 2.9 s, 1/4 mile in 10.7 s'},
 hyper:{n:'Hypercar / F1',rpm:9000,hp:1000,kg:1450,drive:'awd',front:45,gears:8,v1:60,shift:0.04,df:1.2,t60:2.3,q:9.5,vmax:240,d:'About 1,000 hp: 0-60 in 2.3 s, 1/4 mile in 9.5 s'},
 truck:{n:'Truck / SUV',rpm:6000,hp:420,kg:2500,drive:'awd',front:56,gears:10,v1:33,shift:0.15,t60:5.5,q:14.0,vmax:112,lim:true,cda:1.3,d:'About 420 hp: 0-60 in 5.5 s, 1/4 mile in 14.0 s'}
};
export const V4P_RHO=1.2,V4P_G=9.81,V4P_CRR=0.013,V4P_INERT=1.06,V4P_XL=0.55;
const peakOf=sp=>sp.peak||(sp.turbo?0.8:0.88); // the BEAMS coupe's own: a higher limiter alone must not take pull away below the old one (7,700 rpm, peak at 0.88 of it)
/** Power at a share x of the redline, as a share of the most; xp: where the most is. */
export function v4pShape(x,xp){if(x<=xp){const u=1-x/xp;return 1-u*u;}const u=(x-xp)/(1-xp);return 1-0.12*u*u;}
export function v4pWd(M,e){const d=(e&&e.drive)||M.drive;if(d==='awd'&&e&&e.awdF){const wf=M.front/100-0.1,tf=e.awdF;return Math.min(1,wf/tf,(1-wf)/(1-tf));} // v4.7: a split away from the launch weight split leaves one axle short of grip
 return d==='awd'?1:(d==='fwd'?M.front/100-0.08:1-M.front/100+0.1);}
function v4pBuild(sp,kp,mu,cda){
 const gr=Array.isArray(sp.gr)&&sp.gr.length?sp.gr:null,N=gr?gr.length:(sp.gears||6),vt=sp.vmax*V4P_MPH*(sp.lim?1.1:1.04),v1=Math.min(sp.v1*V4P_MPH,vt*0.6),vr=[];
 if(gr)for(const m of gr)vr.push(m*V4P_MPH); // real gear speeds (v4.4)
 else for(let g=0;g<N;g++)vr.push(N>1?v1*Math.pow(vt/v1,g/(N-1)):vt);
 return {sp,hp:sp.hp,kg:sp.kg,drive:sp.drive,front:sp.front,N,vr,shift:sp.shift||0.1,tc:sp.tc||((sp.shift||0.1)>=0.12?1.9:1),df:sp.df||0,peak:peakOf(sp),lim:sp.lim?sp.vmax*V4P_MPH:0,rpm:sp.rpm||7000,kp,mu,cda};
}
export function v4pState(){return {v:0,g:0,sh:0,x:V4P_XL*0.6,spin:false,lim:false,s:0};}
export function v4pTick(M,S,thr,dt,e){
 e=e||{};const pK=e.p||1,mK=e.m||1,vk=e.vk||1,m=M.kg*mK,N=M.N,v=Math.max(0,S.v);
 if(!e.manual&&S.sh<=0){ // automatic: at full throttle use the gear with the most drive (shifts near the redline, skips gears too tall to pull); off it, drop a gear when the revs fall low
  if(thr>0.5){const fg=g=>{const r=M.vr[g]*vk,xg=v/r;if(xg>=0.995&&g<N-1)return -1;const xe=Math.max(xg,g===0?V4P_XL:0.2);return xg>=1?0:v4pShape(xe,M.peak)/(xe*r);};
   let b=S.g,bf=fg(S.g);for(let g=e.noDown||(S.g>0&&(e.road||0)>M.vr[S.g-1]*vk*0.95)?S.g:Math.max(0,S.g-1);g<=(e.noUp?S.g:Math.min(N-1,S.g+1));g++){const f=fg(g);if(f>bf*1.005){b=g;bf=f;}}
   if(b!==S.g){S.sh=b>S.g?M.shift:0;S.g=b;}}
  else if(S.g>0&&Math.max(v,e.road||0)<M.vr[S.g-1]*vk*0.55){S.g--;}} // e.road: the car's own speed. By the wheels alone a car without ABS went from 4th to 1st at 88 mph, as soon as its brakes locked them, and by the time they turned again the engine was at three times its redline
 const vr=M.vr[S.g]*vk,x=v/vr;S.x=Math.max(x,S.g===0?V4P_XL*Math.min(1,thr*1.5+0.2):0.25);
 let F=0;S.lim=false;S.spin=false;
 let shk=1;if(S.sh>0){S.sh-=dt;shk=M.tc>1?0.5:0;} // a torque-converter auto keeps pulling through its shifts; a manual or DCT cuts drive
 if(thr>0&&!e.cut&&shk>0){
  if(x>=1||(M.lim&&v>=M.lim*vk*(e.fd||1))){S.lim=true;S.x=Math.min(S.x,1.01);} // rev limiter / governor
  else{const xe=Math.max(x,S.g===0?V4P_XL:0.2);F=thr*M.kp*M.hp*745.7*pK*v4pShape(xe,M.peak)/(xe*vr); // wheel force through the gearbox (clutch slips at launch)
   if(S.g===0&&M.tc>1&&x<V4P_XL)F*=1+(M.tc-1)*(1-x/V4P_XL); // torque converter multiplies torque while it slips
   const Fmax=((e.muCap?Math.min(M.mu*(e.mu||1),e.muCap):M.mu*(e.mu||1)*(e.go||1)*(e.wide||1))*V4P_G*m+M.df*0.5*V4P_RHO*v*v)*v4pWd(M,e);
   F*=shk;if(F>Fmax){F=Fmax;S.spin=true;}}}
 const R=(0.5*V4P_RHO*M.cda*(e.air||1)*v*v+V4P_CRR*m*V4P_G*(v>0.05?1:0))*(e.rk==null?1:e.rk);
 return (F-R)/(m*V4P_INERT+(e.spins||0));
}
export function v4pRun(M,tmax,e,until){ // until: { has(o): all that is asked for is there, by: seconds after which it would be too late anyway }
 const S=v4pState(),dt=1/120,o={t60:null,t100:null,q:null,trap:null,e8:null,t60ft:null,vmax:0,at:{}};let t=0,t0=null;
 tmax=tmax||40;
 while(t<tmax){const a=v4pTick(M,S,1,dt,e);S.v=Math.max(0,S.v+a*dt);S.s+=S.v*dt;t+=dt;
  if(t0==null&&S.s>=V4P_FT)t0=t;const tt=t0==null?0:t-t0,mph=S.v/V4P_MPH;
  if(o.t60==null&&mph>=60)o.t60=tt;if(o.t100==null&&mph>=100)o.t100=tt;
  if(M._pts)for(const p of M._pts)if(o.at[p[0]]==null&&mph>=p[0])o.at[p[0]]=tt;
  if(o.t60ft==null&&S.s>=60*V4P_FT)o.t60ft=tt;if(o.e8==null&&S.s>=660*V4P_FT)o.e8=tt;
  if(o.q==null&&S.s>=1320*V4P_FT){o.q=tt;o.trap=mph;if(!e||!e.full)break;}
  o.vmax=Math.max(o.vmax,mph);
  if(e&&e.full&&t>tmax-0.01)break;
  if(until&&(until.has(o)||tt>until.by))break;}
 return o;
}
const v4pFits=new Map(); // [kp, mu, cda] of each set of figures: every run asks again, and working them out took a tenth of a second
function v4pFit(sp){
 if(sp.tested)return Object.assign(v4pFit({...sp,hp:sp.tested,tested:0}),{sp,hp:sp.hp});
 const same=JSON.stringify({...sp,src:0}),known=v4pFits.get(same);if(known){const M=v4pBuild(sp,...known);M._pts=sp.pts;return M;}
 const mph=sp.vmax*V4P_MPH,cda0=sp.cda||({truck:1.3}[sp.cls]||0.75);let kp=0.85,mu=1.1,cda=cda0;
 const tgtB=sp.q?['q',sp.q]:(sp.t100?['t100',sp.t100]:(sp.pts&&sp.pts.length?['at',sp.pts[sp.pts.length-1]]:null));
 const val=(o,k)=>k[0]==='at'?o.at[k[1][0]]:o[k[0]],tv=k=>k[0]==='at'?k[1][1]:k[1];
 const bis=(lo,hi,f,tgt)=>{for(let i=0;i<22;i++){const mid=(lo+hi)/2,r=f(mid);if(r==null||r>tgt)lo=mid;else hi=mid;}return (lo+hi)/2;}; // bigger value = quicker
 const run=(k,m,c,want,by)=>{const M=v4pBuild(sp,k,m,c);M._pts=sp.pts;return want(v4pRun(M,40,undefined,{has:o=>want(o)!=null,by}));};
 for(let it=0;it<10;it++){const was=[kp,mu,cda];
  if(!sp.lim){const M=v4pBuild(sp,kp,mu,cda),x=0,P=kp*sp.hp*745.7*Math.max(...M.vr.map(vr=>mph/vr<=1.0?v4pShape(mph/vr,M.peak):0)),Fr=V4P_CRR*sp.kg*V4P_G;
   cda=clamp((P/mph-Fr-(sp.df?0:0))/(0.5*V4P_RHO*mph*mph),0.25,3);}
  if(sp.t60)mu=bis(0.3,3,m=>run(kp,m,cda,o=>o.t60,sp.t60),sp.t60);
  if(tgtB)kp=bis(0.3,1.0,k=>run(k,mu,cda,o=>val(o,tgtB),tv(tgtB)),tv(tgtB));
  if(kp===was[0]&&mu===was[1]&&cda===was[2])break; // it will not change any more
 }
 v4pFits.set(same,[kp,mu,cda]);
 const M=v4pBuild(sp,kp,mu,cda);M._pts=sp.pts;return M;
}
function v4pPkgPerf(car){const p=car&&car.pkg&&car.pkg.perf;if(!p||typeof p!=='object'||!(+p.hp>0)||!(+p.kg>0))return null;
 const n=k=>isFinite(+p[k])&&+p[k]>0?+p[k]:undefined,b=Object.assign({},CAR.base,car.base||{});
 const sp={n:car.name,hp:+p.hp,kg:+p.kg,drive:v27DriveOfDefault(car),front:n('front')||b.front||53,gears:clamp(Math.round(n('gears')||6),1,10),v1:n('v1')||45,shift:n('shift')||0.12,
  t60:n('t60'),t100:n('t100'),q:n('q'),trap:n('trap'),tested:n('tested'),vmax:n('vmax')||b.maxSpeed*0.22,lim:!!p.lim,df:n('df')||0,cda:n('cda')||(car.kind==='truck'||car.kind==='suv'?1.3:undefined),src:String(p.src||'From the car file').slice(0,300)};
 const G=V4P_GEAR[car.id]||{};sp.rpm=n('rpm')||G.rpm;if(G.peak)sp.peak=G.peak;const gr=Array.isArray(p.gr)&&p.gr.every(x=>+x>0)?p.gr.map(Number):G.gr;if(gr){sp.gr=gr.slice(0,10);sp.gears=sp.gr.length;sp.v1=sp.gr[0];}
 if(!sp.t60&&!sp.q&&!sp.t100)return null;return sp;}
export function v4pAutoCls(car){const b=Object.assign({},CAR.base,car.base||{});if(car.kind==='truck'||(car.kind==='suv'&&b.mass>=1800))return 'truck';if(car.kind==='open')return 'hyper';
 const hpt=b.power*1.25/(b.mass/1000);return hpt<110?'economy':hpt<300?'sports':hpt<480?'super':'hyper';}
function v4pClsOf(sim,car){const o=(sim.save.perfCls||{})[car.id];return V4P_TPL[o]?o:v4pAutoCls(car);}
export function v4pInfo(sim,car){ // where a car's performance comes from: published data, its car file, or a class template
 car=car||curCar(sim);const pk=v4pPkgPerf(car),known=pk||V4P_SPEC[car.id];if(known)return {sp:v4pTrue(car.id,known),real:true,src:known.src};
 const b=Object.assign({},CAR.base,car.base||{}),cls=v4pClsOf(sim,car),t=V4P_TPL[cls];
 return {sp:Object.assign({},t,(V4P_GEAR[car.id]&&V4P_GEAR[car.id].rpm)?{rpm:V4P_GEAR[car.id].rpm}:{},{n:car.name,hp:Math.round(b.power*1.25),kg:b.mass,drive:v27DriveOfDefault(car),front:b.front,vmax:Math.round(b.maxSpeed*0.22),lim:true,cls}),real:false,cls,tpl:t,
  src:'No published data: '+t.n+' template ('+t.d+'), scaled to this car\'s '+Math.round(b.power*1.25)+' hp and '+Math.round(b.mass)+' kg.'};}
export function v4pModelOf(sim,car){
 const I=v4pInfo(sim,car),sp=I.sp,key=car.id+'|'+(I.real?'r':I.cls)+'|'+sp.hp+'|'+sp.kg+'|'+sp.vmax+'|'+sp.drive+'|'+(sp.t60||0)+'|'+(sp.q||0);
 if(sim.V4P.cache[key])return sim.V4P.cache[key];let M;
 if(I.real)M=v4pFit(sp);else{const tk='tpl|'+I.cls,T=sim.V4P.cache[tk]||(sim.V4P.cache[tk]=v4pFit(I.tpl));M=v4pBuild(sp,T.kp,T.mu,T.cda);M.df=T.df;}
 M.info=I;M.bd=v4pBrakeData(car,I);M.mub=v4pBrakeFit(M,M.bd);return sim.V4P.cache[key]=M;}
export const V42_DCAP=1.2;
function v42DriftTyres(sim,car,c){const t=lookOf(sim,car).tyre;return t==='drift'||(!!c&&driftOn(sim,c)&&(sim.save.opts.acc||'auto')!=='all');}
export const QUICK=1.02; // Adam, Dec 25: like the tested times, but "a squeak faster perhaps". With 2% more push and grip most cars are about 0.1 s quicker to 60 mph than their test
const HOOKS={toyota_ae86_trueno:1.75,ford_gt40_1968:1.16,bmw_525i_e34_1990:1.42,nissan_silvia_s13_1992:1.5,toyota_ae86_trueno_coupe_beams:1.5},PUSH={toyota_ae86_trueno:0.72,ford_gt40_1968:0.9,bmw_525i_e34_1990:0.78,nissan_silvia_s13_1992:0.8,toyota_ae86_trueno_coupe_beams:0.84}; // launch grip and push of cars without traction control: the AE86's, the GT40's and the BMW's
 // The AE86 has no traction control, so its grip has to be real: that of its stops. The fit had blamed the tyres for its slow launch and let all 118 hp reach the road; now 73% do, which also stands for the driver's weight, and the times are the same
 // The GT40 too: the grip of its stops instead of the fitted 0.94 g, and 90% of the power. Floored it spins its wheels and is a little slower than its figures, with a good foot a little quicker
 // The BMW likewise: the grip of its stops (0.89 g instead of 0.63), and 78% of the power
function v4pLate(M){ // where power sets the pace, the quarter mile and 0-60 of a test do not always agree in this simple model: 0-60 leads
 const goal=M.info.real&&M.sp.t60;return goal?clamp(v4pRun(M,25).t60/goal,1,1.1):1;}
export function v4pEnv(sim,car,c){ // live scales from your tuning, upgrades and tyres (the fit is for the car as tested)
 const raw=Object.assign({},CAR.base,car.base||{},tuneIn(sim,car)),kit=kitOf(sim,car),st=Object.assign({},CAR.base,car.base||{});
 const ty=TYRES[lookOf(sim,car).tyre]||TYRES.sport,ty0=TYRES[soldOn(car)],drag=!!(c&&c.gm==='drag');
 const dt=v42DriftTyres(sim,car,c),tg=drag||ty===TYRES.drift?1:ty.g/ty0.g; // v4.2: drift tyres (Drift mode or the Drift compound) spin up and launch slower than the tested car
 const I=kit.hp?v4pInfo(sim,car):null,more=I?1+kit.hp/I.sp.hp:1; // power of the parts
 const size=sizeOn(sim,car),rolled=driven(size.tall,v27DriveOf(sim,car)); // a taller tyre goes further with each turn: every gear is longer and pushes less
 const e={p:clamp((+raw.power||1)/(+st.power||1),0.1,5)*more,m:clamp(((+raw.mass||1)+kit.kg+size.kg)/(+st.mass||1),0.3,3),spins:size.kg*TURNS,fd:kit.final,
  vk:clamp((+raw.maxSpeed||1)/(+st.maxSpeed||1),0.3,3)*(ty===ty0?1:ty.vs||1)*(I&&!I.real?Math.cbrt(more):1)/kit.final*rolled,wide:driven(size.wide,v27DriveOf(sim,car))**SENSE,mu:tg,muCap:dt?V42_DCAP:0,drive:v27DriveOf(sim,car),bk:clamp((+raw.brake||1)/(+st.brake||1),0.3,1.1),
  air:clamp((+raw.drag||0.18)/(+st.drag||0.18),0.1,5)*(kit.wind?1+kit.wind/v4pModelOf(sim,car).cda:1)}; // 5.3: the drag slider is the car's drag area, as a share of the tested car's
 const loose=v48OffTrack(sim,c&&c.track?c.track:sim.save.track);
 if(c&&!loose&&['ta','race','drag'].includes(c.gm)&&!driftOn(sim,c)){ // on asphalt a launch is the tested one, a touch quicker, whatever tires the drive mode brings: the drag strip always did it so. Upgrades and the car's own tune still count
  const M=v4pModelOf(sim,car);e.go=QUICK*(HOOKS[car.id]||1)/Math.max(1,tg);e.p*=QUICK*(PUSH[car.id]||1)*(M.late??=v4pLate(M));e.mu*=kit.grip;}
 if(loose){e.mu*=V48.offG;if(v48Road(car)){e.mu*=0.8;e.p*=0.8;e.vk*=0.9;}}
 return e;}
export function v4pReal(sim,c){if(!c)return false;if(c.gm==='drag')return true;const o=sim.save.opts.acc||'auto';if(o==='arcade')return false;return c.gm==='ta'||c.gm==='race'||c.gm==='drift';}
export function v4pDrive(sim,c,inp,vf,dt,off,dirt,ofr){
 const M=c.v4pM,S=c.v4pS;if(!M||!S)return vf;
 const e=Object.assign({},c.v4pE);S.v=Math.max(0,vf*V4PU);
 e.mu*=off?lerp(0.45,0.9,ofr):(dirt?lerp(0.62,0.92,ofr):1);
 e.awdF=sim.P.drive==='awd'?sim.P.awdF:0;e.rk=inp.brake>0&&vf>5?0:1;e.manual=vtcManual(sim,c);e.cut=!!(c.dg&&c.dg.fin!=null);if(c.dg?.line)e.noUp=true; // a burnout stays in its gear
 let a=v4pTick(M,S,inp.throttle,dt,e);
 if(S.v>0.5&&!(inp.brake>0))a-=(1-inp.throttle)*(0.03+0.07*Math.min(1,S.x))*V4P_G; // engine braking off the throttle
 // v4.4: wheelspin revs. When the tyres can't take the power the engine spins up to the limiter and bounces off it (sound, tach), instead of sitting at clutch-slip revs
 if(S.spin&&inp.throttle>0.5){S.wx=Math.min(1.01,Math.max(S.wx||0,S.x)+dt*2.2*inp.throttle);}else S.wx=Math.max(S.x,(S.wx||0)-dt*2.5);
 let rx=Math.max(S.x,S.wx||0);if(rx>=1){S.bt=(S.bt||0)+dt;rx=(S.bt*18)%1<0.5?1.01:0.955;}
 c.v4px=rx;c.v4pspin=S.spin;c.v4plim=S.lim||rx>=1;
 return vf+a/V4PU*dt;
}
export function v4pBotAcc(sim,c,b,vf,dt){
 if(!b.v4pM){b.v4pM=v4pModelOf(sim,b.car);b.v4pS=v4pState();b.v4pE=v4pEnv(sim,b.car,c);}
 const S=b.v4pS,e=Object.assign({},b.v4pE);S.v=Math.max(0,vf*V4PU);e.p*=b.pw||1;
 return vf+v4pTick(b.v4pM,S,1,dt,e)/V4PU*dt;
}
