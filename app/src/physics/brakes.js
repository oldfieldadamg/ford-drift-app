// Braking fitted to published stopping distances.
import { V4PU, V4P_CRR, V4P_FT, V4P_G, V4P_MPH, V4P_RHO, V4P_TPL, v4pAutoCls, v4pEnv, v4pModelOf } from './drivetrain.js';

const V4P_BRK={
 mustang:{b60:94,src:'Mustang Dark Horse: 60-0 in 94 ft (Edmunds; Car and Driver measured 70-0 in 142 ft, a softer stop). The SC\'s own figures are not published yet.'},
 chevrolet_corvette_c8:{b70:154,src:'Car and Driver test: 70-0 in 154 ft.'},
 ford_gt_2017:{b60:95,src:'MotorTrend test: 60-0 in 95 ft.'},
 ford_gt40_1968:{b60:112,est:true,src:'Estimate: 60-0 in about 112 ft (vented Girling discs, race tires of 1968, no ABS). No published test found.'},
 f150_raptor_r:{b70:190,est:true,src:'Estimate: 70-0 in about 190 ft (no published test found; typical for a 6,000 lb truck on all-terrain tyres).'},
 toyota_ae86_trueno:{b60:140,est:true,src:'Estimate: 60-0 in about 140 ft (1980s tyres and brakes).'},
 bmw_525i_e34_1990:{b70:182,est:true,src:'Estimate: 70-0 in about 182 ft (302 mm vented front discs, ABS, 205 mm tires of 1990). No published test found.'},
 toyota_ae86_trueno_coupe_beams:{b60:140,est:true,src:'Estimate: as the AE86 hatch, on the same tyres and discs: 60-0 in about 140 ft.'},
 nissan_silvia_s13_1992:{b60:143,est:true,src:'The 240SX, the same car with another engine, on 195/60R15: 60-0 in 143 ft (Motor Trend, July 1991). No published test of the Silvia found.'},
 redbull_rb22_2026:{b60:55,est:true,src:'Estimate: 60-0 in about 55 ft (F1 cars brake at 4-5 g at high speed, much less at low speed).'},
 ford_shelby_gt500_2020:{b60:94,src:'MotorTrend test with the Carbon Fiber Track Pack: 60-0 in 94 ft (100 ft without it).'},
 ford_mustang_dark_horse_2024:{b60:94,src:'Edmunds test of the six-speed manual: 60-0 in 94 ft (Car and Driver measured 70-0 in 142 ft, a softer stop).'},
 ford_mustang_mach1_2021:{b60:94,src:'60-0 in 94 ft (28.7 m, fastestlaps.com list).'},
 porsche_911_gt3rs_992_2023:{b70:133,src:'Car and Driver test: 70-0 in 133 ft.'},
 porsche_911_turbo_s_2021:{b70:139,src:'Car and Driver test: 70-0 in 139 ft.'},
 ford_bronco_4dr_2022:{b60:149,src:'Consumer Reports dry test: 60-0 in 149 ft.'}
};
const TESTED_SINCE={ // tests that came out or were found after v4.8; its recordings keep the old figures
 mustang:{b70:131,src:'Car and Driver test of the Dark Horse SC (Track Pack, 2026): 70-0 in 131 ft.'},
 f150_raptor_r:{b70:205,src:'Car and Driver test of the 2023 Raptor R: 70-0 in 205 ft.'}
};
const V4P_BTPL={economy:{b70:175},sports:{b70:152},super:{b70:140},hyper:{b70:132},truck:{b70:185}};
const V4P_BRAMP=0.08;
function v4pBrakeAcc(M,v,mub,e){e=e||{};const m=M.kg*(e.m||1),q=0.5*V4P_RHO*v*v;return (mub*(V4P_G*m+M.df*q)+q*M.cda*(e.air||1)+V4P_CRR*m*V4P_G)/m;}
export function v4pStop(M,mph,mub){let v=mph*V4P_MPH,s=0,t=0;const dt=1/240;while(v>0&&t<30){const a=v4pBrakeAcc(M,v,mub*Math.min(1,t/V4P_BRAMP));v-=a*dt;s+=Math.max(0,v)*dt;t+=dt;}return s/V4P_FT;}
export function v4pBrakeFit(M,bd){ // brake grip that reproduces the published stopping distance
 const k=bd.b70?[70,bd.b70]:(bd.b60?[60,bd.b60]:(bd.b100?[100,bd.b100]:null));if(!k)return 1.1;
 let lo=0.3,hi=3.5;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(v4pStop(M,k[0],mid)>k[1])lo=mid;else hi=mid;}return (lo+hi)/2;}
export function v4pBrakeData(car,I,as48){ // where the braking figures come from
 if(!as48&&TESTED_SINCE[car.id])return TESTED_SINCE[car.id];
 const p=car.pkg&&car.pkg.perf,n=k=>p&&isFinite(+p[k])&&+p[k]>0?+p[k]:undefined;
 if(p&&(n('b60')||n('b70')||n('b100')))return {b60:n('b60'),b70:n('b70'),b100:n('b100'),src:String(p.bsrc||p.src||'From the car file').slice(0,300)};
 if(V4P_BRK[car.id])return V4P_BRK[car.id];
 const cls=I&&!I.real?I.cls:v4pAutoCls(car),t=V4P_BTPL[cls]||V4P_BTPL.sports;return Object.assign({est:true,cls,src:'No published braking test: '+V4P_TPL[cls].n+' class figure (70-0 in about '+t.b70+' ft).'},t);}
export function v4pBrakeU(sim,c,car,vf,amt,dt,sf){
 let B=c&&c.v4pB;if(!B||B.car!==car){B={car,M:v4pModelOf(sim,car),E:v4pEnv(sim,car,c),r:0};if(c)c.v4pB=B;}
 if(dt){B.r=Math.min(1,B.r+dt/V4P_BRAMP);}const v=Math.max(0,vf*V4PU),mub=B.M.mub*B.E.bk*B.E.mu*(sf==null?1:sf)*(dt?B.r:1)*amt*(c&&c===sim.G&&sim.P.bbk||1); // v4.7: brake bias away from the balance point locks one axle first
 return v4pBrakeAcc(B.M,v,mub,B.E)/V4PU;}
