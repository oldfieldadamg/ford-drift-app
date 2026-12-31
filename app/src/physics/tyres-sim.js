// The Simulation tyre model (default in Drift): four tyres, slip ratio and slip angle.
import { each as eachFront, meanLock } from './ackermann.js';
import { v4pBrakeU } from './brakes.js';
import { camberFor, chassisOf, DRIFT_LEANS, follows, gripFor, leanStep, pressFor, trailOf } from './chassis.js';
import { CAR, WR } from './car-data.js';
import { sizeOf } from './car-size.js';
import { bite, hasEngine, holdGear, wheelSpeed } from './clutch.js';
import { curCar, v40W } from './cars.js';
import { V4PU, V4P_CRR, V4P_G, V4P_INERT, V4P_RHO, v4pDrive } from './drivetrain.js';
import { donut, driftOnDirt, loadsOf, shoved } from './dirt.js';
import { driftGrip, heldInTest } from './grip.js';
import { BESIDE, DIRT } from './friction.js';
import { vtcManual } from './gearbox.js';
import { alongWith, letGo } from './let-go.js';
import { squatLoad, squatPress, squatStep } from './squat.js';
import { pressOf } from './survey.js';
import { V41, v40On, v42SteerK, v45Lock, v47Over } from './tyres.js';
import { clamp, lerp } from './util.js';
import { v26Grip } from './weather.js';

const VSIM={
 sub:1/360,  // physics substep (s)
 muA:1.6,muE:0.5, // peak sideways grip (x g) = muA * tyreGrip^muE (game scale: corners are taken at game speeds)
 muX:0.55,   // drive grip vs sideways grip when straight (drift tyres: wheelspin comes easily, cornering grip stays)
 xA:30,      // degrees of slide at which drive grip is back to full (forward grip rises with drift angle: slides keep their speed)
 front:1.25, // front grip vs rear (above 1: the rear lets go first)
 spx:0.10,   // slip ratio at peak drive/brake grip
 spy:0.17,   // sideways slip (tan of slip angle, ~10 deg) at peak cornering grip
 fall:3.0,   // grip falls off over this many peak-slips past the peak
 slide:0.74, // grip left when fully sliding (share of peak)
 v0:2.5,     // m/s: slip is measured against at least this speed (parking speeds stay calm)
 wI:0.07,    // driven axle rotating inertia (engine + gearbox + wheels) as a share of car mass
 wI0:0.035,  // undriven axle (wheels only)
 hb:1.4,     // handbrake torque vs what the rear tyres can take (above 1 locks them)
 bias:0.64,  // brake balance (front share)
 dHi:13,     // degrees of steering at full input at speed (it grows to full lock when slow)
 align:0.8,  // counter-steer help the numbers below are tuned at
 help:0.9,   // counter-steer help to start with: share of the front axle's slip angle the wheels follow on their own
 yawCap:1.3, // rad/s on top of what the tyres can turn the car at this speed: soft cap on rotation (spins come on gradually)
 bHi:45,     // degrees: past this slip angle the counter-steer help eases the car back (scaled by the help setting)
 bBand:3.2,
 bDon:28,    // degrees: slide-angle damping starts here (so starting a slide is not held back)
 bD:2.5,     // slide-angle damping (1/s, scaled by the help setting): calms the pendulum swing of a held drift
  // rad/s^2 of that ease-back at 25 degrees past bHi
 inSl:0.45,  // share of steering input kept while fully sideways (the front wheels are already following the slide)
 lagT:0.07,
 dFloor:1.6, // drift help: least drive push (x what the rear tyres hold when straight) while turning or sliding on the gas
  // s: weight transfer lag (suspension)
 dSt:0.3,    // share of full steering from which the drift help pushes
 lc:0.97,lcV:9 // launch traction: drive held to this share of rear grip below lcV m/s when straight
};
// Version 5.1: the tyres push the car along instead of only smoking. VSIM stays as it was in v4.8, for the recordings (sim.as48).
const V51={...VSIM,
 slide:0.9,  // a sliding road tyre keeps 90 to 100% of its peak grip (TMeasy's example tyre)
 muX:0.65,   // more drive when straight: better launches and exits
 front:1.35,dHi:15,inSl:1, // steering keeps its bite in a slide: with 90% counter-steer help the cars ran wide
 dSt:0.12,   // low-power cars break loose without full steering
 over:0.95   // the drift help stands in for the engine, so it ends where the engine does: just under the limiter, as a share of the gear's top speed
};
// With the wheel loads of real springs and bars (chassis.js) on asphalt: v4.8 moved only half of what a corner moves. The tyres then need less help from made-up numbers for the same slides: 1 degree deeper and 1.3 mph slower than in 5.9, in the mean of 4 cars.
const V60={...V51, // up to 6.9
 front:1.22, // extra grip in front, was 1.35
 slide:0.98  // still inside the 90 to 100% of a real tyre
};
// Up to 6.9 every car held about 1.8 g on asphalt, a number of the game's own that had nothing to do with its tyres. Now it holds what its own tyres held when tested: sideways as on the skidpad (driftGrip() in grip.js), along the road as in its braking test, the same in front as behind. The drift help is gone as well: it pushed the rear tyres with 1.6 times what they hold in every gear, about twice what the engine of the BEAMS coupe can do in 3rd, so any gear broke loose at once. Figures and sources: "Grip in Drift" in docs/suspension.md
const V70={...V60,
 front:1,
 dFloor:0
};
const ALONG=[1,1.3]; // a tyre holds this much more along the road than across it, by the car's two tests; outside of that a test is in doubt
const CENTRE=0.2; // as in road.js
export const INERTIA=1.05; // how much a car resists turning, x mass x a x b (a, b: from the axles to its middle), as in road.js. Ten measured cars: 0.88 to 1.17, 1.04 in the mean ("Resistance to turning" in docs/suspension.md)
const FAR=28,EASE=0.7; // m/s, 63 mph: from here on the counter-steer help looks only at the front axle. EASE spreads the way there: with 20 m/s and 1 the same tilt turned a car three times as hard at 50 mph as at 25 (tools/steering.mjs)
// The counter-steer help in Drift stands for caster: the front wheels turn themselves the way the car really moves, and the player's own steering is added on top, as the error that sets the angle (Adam, Dec 30).
// So what brings the car back has to grow with the slide, at every speed alike: beyond `from` degrees the help follows with up to `most` times the slide instead of its usual share, all of it `band` degrees later. It goes by where the slide will be in `look` seconds, once the car is past `sure` degrees (a controller with a share for the angle and one for how fast it grows).
// Without that every tilt beyond a third ended at the same 48 degrees, and with 80% help the car went on round. Up to 7.0 it began at 25 degrees: below that nothing kept a slide where it was, and one of 15 snapped back (Adam, Dec 30). At 15 a tyre is well past the 9.7 degrees where it holds best, so what is caught there is a slide and not a bend; the longer `band` keeps the end of the range where it was: full steering at full gas still holds 45 degrees. Own choice of numbers, tried at 80 and 90% help: "Counter-steer help" in docs/suspension.md, section 7 of docs/drift-evidence.md.
const CATCH={from:15,band:35,most:1.3,look:0.3,sure:15};
// Up to 6.9 the game itself slowed a car's turning in Drift. Now only the tyres do, so a swing from one side to the other has to be caught by the wheels, ahead of time as a driver does it: whatever the slide changes faster than `free` degrees a second is met by where it will be in `ahead` seconds.
// Slower swings are left to the caster above. Both numbers are chosen so that a side change takes as long as on a real Supra and swings no further ("From one side to the other" in docs/drift-evidence.md).
const SWING={free:30,ahead:0.25,most:60};
const DIN=V60.dHi*Math.PI/180; // rad that full steering turns the wheels at speed
/** Where the counter-steer help looks for a slide, in m ahead of the middle of the car: at the front axle, when slow at the rear one. A car that only rolls round a bend moves at the front axle just as its wheels point, so the help followed the player's own steering and made it larger, up to 10 times at walking pace and 3 times at 25 mph. The same pull sideways bends the way of a fast car less, with the square of its speed, so there it hardly matters. */
const eyeAt=(v,g)=>lerp(g.a,-g.b,1-(1-clamp((FAR-v)/(FAR-3),0,1))**EASE);
// Caught from 15 degrees on, a shallow slide needs more of the player's hand to stay open: heavy cars fell back into grip with 15 degrees of it. So a player has `more` degrees there, from the slide's beginning (`opens`) until the catch is well under way (`shuts`), but not in a bend, in a deep slide or while the car swings. With 20 degrees everywhere full steering swung the cars out to 63 instead of 50, and side changes were quicker (0.74 s) than any real one. Own choice of numbers.
const OWN={more:5,opens:[5,12],shuts:[25,40]};
/** Steering of a car that slides, on top of the help, rad. It grows to the full lock when slow, for tight turns, but not for a car that slides or is about to: below 27 mph that threw the tail right round. bs: degrees that it stands across its way, or will in a moment. swing: how fast that changes, degrees a second. */
const ownPart=(steer,v,bs,lock,swing=0)=>{const wide=clamp((12-v)/9,0,1)*(1-clamp((bs-10)/20,0,1)),more=OWN.more*Math.PI/180*clamp(2-Math.abs(swing)/SWING.free,0,1)*clamp((bs-OWN.opens[0])/(OWN.opens[1]-OWN.opens[0]),0,1)*clamp((OWN.shuts[1]-bs)/(OWN.shuts[1]-OWN.shuts[0]),0,1);return steer*Math.min(lock,DIN+more+(lock-DIN)*wide);};
/**
 * The angle that the front wheels should have in Drift on asphalt, rad: the whole rule, for the player's car and for drivers who think ahead. It changes nothing. How soon they get there: letGo() in let-go.js.
 * steer: -1 to 1. bf, bl: speed forwards and sideways at the middle of the car, m/s. av: how fast it turns, rad/s. ay: pull sideways, m/s2. help: the share of a slide that the wheels follow by themselves, v46Align() with the car's caster (follows()). lock: rad. g: distance of the axles from the middle, { a, b }, m. v: speed that the eye and the wide lock go by, m/s.
 */
export function wheelAngle(steer,bf,bl,av,ay,help,lock,g,v=Math.hypot(bf,bl)){
 if(!(bf>0.5))return clamp(ownPart(steer,v,0,lock),-lock,lock);
 const swing=bf>3?-(av-ay/bf)*57.3:0,bs=Math.abs(Math.atan2(bl,bf))*57.3,rate=swing*Math.sign(bl); // degrees a second that the slide changes, to one side or the other; degrees that the car stands across its way, and how fast they grow
 const soon=clamp(Math.sign(swing)*Math.max(0,Math.abs(swing)-SWING.free)*SWING.ahead,-SWING.most,SWING.most); // what is to be met of the swing, degrees
 const own=Math.min(1,help/VSIM.help); // the setting at 90% and above does all of it
 const back=own*clamp((bs+rate*CATCH.look*clamp((bs-CATCH.sure)/10,0,1)-CATCH.from)/CATCH.band,0,1);
 return clamp((help+(CATCH.most-help)*back)*clamp(Math.atan2(bl+av*eyeAt(v,g),bf),-lock,lock)*clamp((bf-0.5)/3,0,1)+ownPart(steer,v,bs+Math.max(0,rate)*CATCH.look,lock,swing)+own*soon/57.3*clamp((Math.max(bs,Math.abs(soon))-10)/10,0,1),-lock,lock);
}
/**
 * Only for v4.8's recordings: up to 6.9 the drift help turned the car itself, as no tyre does. The car's turning, rad/s, h seconds later: calmer once it is well sideways, eased back beyond 45 degrees and kept from spinning on.
 * beta: angle across its way, rad. was: the same h seconds ago, or null. bf: speed forwards, vv: speed, m/s. mu: grip. help: as in wheelAngle().
 */
function calmed(av,beta,was,bf,vv,mu,help,hand,h,K){
 const bd=beta*57.3;
 if(bf>3&&was!=null&&help>0&&Math.abs(beta)>K.bDon/57.3){const bdot=(beta-was)/h;if(bdot*beta>0||Math.abs(beta)>K.bHi/57.3*0.8)av+=K.bD*help*clamp(bdot,-3,3)*h;}
 if(bf>3&&Math.abs(bd)>K.bHi&&help>0)av+=Math.sign(bd)*Math.min(1.5,(Math.abs(bd)-K.bHi)/25)*K.bBand*help/K.align*h;
 if(bf>1&&!hand)av=v47Over(av,bd,h); // v4.7: hard to rotate past ~80 deg
 const yc=mu*9.81/Math.max(vv,4)+K.yawCap;
 return Math.abs(av)>yc?av-(av-Math.sign(av)*yc)*Math.min(1,12*h):av;
}
export const forDrift=(sim,dirt)=>sim.as48?VSIM:dirt?V51:V70;
/** For the other car of a tandem run, which has the player's tires. slideGrip: what they hold in a slide, as a share of the weight on them; gS: P.grip times the weather, v: units/s. pushShare: how much more or less they hold along the road while the car goes straight. FRONT: how much more the front tires have. */
export const FRONT=V70.front,slideGrip=(sim,c,gS,v)=>driftGrip(c.car||curCar(sim),sim.P,gS,v*V4PU),pushShare=(sim,c)=>c.v4pM?.mub?clamp(c.v4pM.mub/heldInTest(c.car||curCar(sim)),...ALONG):V70.muX;
function v46Model(sim){const t=sim.save.opts.tyreModel;return t==='new'||t==='classic'?t:'sim';}
export function v46On(sim,c){return !!c&&v40On(sim,c,0)&&v46Model(sim)==='sim';}
export function v46Align(sim){const a=+sim.save.opts.csHelp;return isFinite(a)?clamp(a,0,1):sim.as48?VSIM.align:VSIM.help;}
export function v46Curve(x,K){ // grip (share of peak) vs normalised slip (1 = peak)
 if(x<=1)return x*(2-x);
 const t=Math.min(1,(x-1)/K.fall);return 1-(1-K.slide)*t*t*(3-2*t);}
export function v46Geo(sim,c){ // the car's geometry in metres
 const {L,tw}=sizeOf(c.car||CAR,sim.as48),fr=clamp((+sim.P.front||53)/100,0.3,0.7);
 return {L,a:L*(1-fr),b:L*fr,tw,h:clamp(+sim.P.cgh||0.5,0.25,1.3)};}
export function v46Drive(sim,c,inp,w,dt,X,m){
 const wu=w/V4PU;
 if(inp.brake>0&&(sim.as48?w:Math.max(w,X.vx))<0.6&&!(inp.throttle>0))return wu>-X.mx*0.35?-m*sim.P.power*0.6*inp.brake*V4PU:0; // reverse, once the car stands. Wheels that the brakes have locked stand still at any speed: up to 6.9 reverse then turned them backwards and the car round
 if(hasEngine(sim,c)&&(inp.clutch||c.eng!=null||(inp.hand&&sim.P.drive!=='fwd')))return 0; // clutch in, or still slipping: see bite(). A driver on the handbrake has the clutch in too, so locked wheels change no gear
 if(c.v4p&&c.v4pM&&c.v4pS&&c.v4pE&&wu>-5){
  const E=c.v4pE,mu0=E.mu,cap0=E.muCap;E.mu=60;E.muCap=0; // the tyres decide traction here, not the launch fit
  {const S=c.v4pS,M=c.v4pM,vk=E.vk||1;if(!vtcManual(sim,c)&&inp.throttle>0.5&&S.sh<=0&&S.g<M.N-1&&w>=M.vr[S.g]*vk*0.97&&X.vx>=M.vr[S.g]*vk*0.8){S.g++;S.sh=M.shift;}} // up-shift at the limiter (wheel revs hover just under it)
  const g0=c.v4pS.g;let r;
  if(!sim.as48)holdGear(c,inp.throttle,w,X.vx,(c.w46.push||0)*c.v4pM.kg*(E.m||1)/m); // v4.8 let the gearbox shift and took it back every step, which cut the drive and showed the revs of the higher gear
  try{r=v4pDrive(sim,c,inp,Math.max(0,wu),dt,X.boosting,X.off,X.dirt,X.ofr);}finally{E.mu=mu0;E.muCap=cap0;E.noDown=E.noUp=false;}
  if(sim.as48&&!vtcManual(sim,c)&&((c.v4pS.g<g0&&inp.throttle>0.5)||(c.v4pS.g>g0&&w-X.vx>3&&X.vx<c.v4pM.vr[g0]*(E.vk||1)*0.8))){c.v4pS.g=g0;c.v4pS.sh=0;}
  const M=c.v4pM,mm=M.kg*(E.m||1),v=Math.max(0,w),a=(r-Math.max(0,wu))*V4PU/Math.max(dt,1e-4);
  const R=(inp.brake>0&&wu>5)?0:0.5*V4P_RHO*M.cda*(E.air||1)*v*v+V4P_CRR*mm*V4P_G*(v>0.05?1:0); // v4pTick took drag off: put it back, the body pays it below
  return (a*(mm*V4P_INERT+(E.spins||0))+R)*(m/mm);}
 if(inp.throttle>0){const pw=sim.P.power*(X.boosting?sim.P.boostMul:1);return m*V4PU*pw*inp.throttle*clamp(1-wu/X.mx,0,1);}
 return 0;
}
export function v46Step(sim,c,inp,vf,vl,gS,dt,X){
 const K=X.loose?{...V51,...X.loose.K}:forDrift(sim,X.dirt),now=!sim.as48,loads=now&&X.dirt?loadsOf(c):null,press=now&&X.press?pressOf(c):null,G0=9.81,m=clamp(+sim.P.mass||1500,500,4500),g=v46Geo(sim,c),W=v40W(sim);
 const ch=now?chassisOf(sim,c,c.car||curCar(sim),g):null,sits=ch&&!X.dirt?ch:null; // sits: on asphalt its springs share out the load here, on dirt jumps.js does that
 const raw=clamp(K.muA*Math.pow(Math.max(gS,0.3),K.muE),0.35,3.6),mu=X.loose?X.loose.mu:now?(X.dirt?driftOnDirt(raw):X.off?lerp(BESIDE,DIRT,X.ofr)*v26Grip(sim,c,false,false):driftGrip(c.car||curCar(sim),sim.P,gS,vf*V4PU)):raw,cost=sits?ch.costAt(mu):null;
 const muX=now&&X.off&&!X.loose&&!X.dirt?1:now&&!X.loose&&!X.dirt&&c.v4pM?.mub?clamp(c.v4pM.mub/heldInTest(c.car||curCar(sim)),...ALONG):K.muX;
 const Iz=m*g.a*g.b*INERTIA*(now?1:W); // up to 6.9 Drift had 1.3 times as much, from the setting Weight feel
 const split=X.loose?clamp(+sim.P.awdF||0.4,0.1,0.9):0.4,dsp=sim.P.drive==='fwd'?[1,0]:(sim.P.drive==='awd'?[split,1-split]:[0,1]); // on dirt as set in Tuning > AWD torque split
 let S=c.w46;
 if(!S){S=c.w46={w:[vf*V4PU,vf*V4PU],half:[0,0],each:null,pull:0,ax:0,ay:0};} // w: speed of the treads in front and behind, m/s, half: by how much the right wheel is quicker and the left one slower
 if(c.w46air){S.half=[0,0];S.w[0]=S.w[1]=Math.max(S.w[1],vf*V4PU);c.w46air=false;}
 const earth=X.loose&&!c.air&&c.soil?c.soil.wheels:null;S.shoves=[0,0,0,0]; // what soft ground does to a tyre that slides sideways; shoves: share of the car's weight
 const hand=!!inp.hand&&vf>2;
 // forces held for the whole frame: engine, brakes
 X.vx=vf*V4PU;let Fd=v46Drive(sim,c,inp,S.w[dsp[1]>0?1:0],dt,X,m);
 const slips=hasEngine(sim,c)&&c.eng!=null&&!inp.clutch,real=slips?m/(c.v4pM.kg*(c.v4pE.m||1)):1; // the clutch bites: engine and wheels still turn at different speeds
 { // drift help for low-power cars (as v4.5): turning or sliding on the gas, the driven wheels get at least enough push to spin
  const b0=Math.abs(Math.atan2(vl,Math.max(vf,1)));
  if(inp.throttle>0&&vf>40&&dsp[1]>0&&(Math.abs(c.steer)>K.dSt||b0>0.09)&&vf<sim.P.maxSpeed*0.85){
   const mu0=mu;
   Fd=Math.max(Fd,K.dFloor*K.muX*mu0*m*9.81*(g.a/g.L)*dsp[1]*inp.throttle);}}
 { // launch traction: pulling away in a straight line, drive is held near what the tyres can take (some wheelspin, no smoky crawl)
  const sp0=Math.hypot(vf,vl)*V4PU,b0=Math.abs(Math.atan2(vl,Math.max(vf,1)));
  if(Fd>0&&sp0<K.lcV&&b0<0.12&&Math.abs(c.steer)<0.35&&!inp.hand){
   const mu0=mu,dw=sim.P.drive==='fwd'?g.b/g.L:(sim.P.drive==='awd'?1:g.a/g.L);
   const cap=mu0*muX*m*(9.81*dw+(sim.P.drive==='fwd'?-1:1)*Math.max(0,S.ax)*g.h/g.L)*K.lc;Fd=Math.min(Fd,cap+(Fd-cap)*clamp((sp0-K.lcV*0.6)/(K.lcV*0.4),0,1));}}
 const top=now&&c.v4pM&&c.v4pS?c.v4pM.vr[c.v4pS.g]*((c.v4pE&&c.v4pE.vk)||1)*K.over:Infinity; // m/s at the wheels: the engine cannot turn them faster in this gear
 let Bt=0;
 if(inp.brake>0&&vf>5){const sf=X.off?lerp(V41.offG,0.9,X.ofr):(X.dirt?lerp(0.62,0.92,X.ofr):1);
  Bt=m*v4pBrakeU(sim,c,c.car||curCar(sim),vf,inp.brake,dt,sf)*V4PU*1.15;}else if(c.v4pB)c.v4pB.r=0;
 const rhb=hand?clamp(Math.sqrt(Math.max(sim.P.hbGrip,0.05)),0.45,1.4):1;
 // steering: input sets the angle on top of what the front axle's slide needs (counter-steer help)
 const ratio=g.tw/g.L,share=ch?ch.ackermann.share:0,lock=ch?.ackermann.kit?meanLock(v45Lock(sim),share,ratio):v45Lock(sim),spd=Math.hypot(vf,vl)*V4PU,al=X.loose?K.help*v46Align(sim)/VSIM.help:sits?follows(sits,v46Align(sim)):v46Align(sim);
 const hold=X.loose&&sim.save.opts.sss===false?lock:K.dHi*Math.PI/180,turn=X.loose?c.steer/v42SteerK(sim,c):c.steer; // on dirt: all of the 35 degrees when slow, and at speed too with Speed-sensitive steering off
 const slow=clamp((12-spd)/9,0,1),dIn=Math.min(lock,hold+(lock-hold)*slow);
 const cdA=c.v4pM?c.v4pM.cda*(c.v4pE?.air||1):0;
 let bPrev=Math.atan2(vl,Math.max(vf,1)),u=vf*V4PU,w=vl*V4PU,av=c.av||0,th=0,ax=S.ax,ay=S.ay,grab=0,slR=0,slF=0,dl=0;
 const n=Math.max(1,Math.min(24,Math.ceil(dt/K.sub))),h=dt/n,lagK=Math.min(1,h/K.lagT);
 const trail=trailOf(sits),turns=alongWith(c.car||curCar(sim));let side=S.side||0; // what lets the front wheels turn by themselves
 const hands=X.loose?Math.min(1,v46Align(sim)/0.3)*(1-donut(K,turn,inp.throttle,spd)):0;
 const load=[0,0,0,0],slip=[0,0,0,0],{hurt}=c;
 const PX=[g.a,g.a,-g.b,-g.b],PY=[g.tw/2,-g.tw/2,g.tw/2,-g.tw/2];
 for(let k=0;k<n;k++){
  const ct=Math.cos(th),st=Math.sin(th),bf=u*ct+w*st,bl=-u*st+w*ct;
  // steering angle
  if(now&&!X.loose)dl=letGo(S,wheelAngle(turn,bf,bl,av,ay,al,lock,g,spd),h,side,trail,turns);
  else{
   const fv=bf>0.5?Math.atan2(bl+av*g.a,bf):0,bs=bf>0.5?Math.abs(Math.atan2(bl,bf)):0,grow=X.loose&&bf>3?-(av-ay/bf)*Math.sign(bl)*57.3*K.look:0,back=X.loose?hands*clamp((bs*57.3+grow-K.from)/K.band,0,1):0,ik=X.loose?1-back:1-(1-K.inSl)*clamp((bs*57.3-10)/30,0,1)*al; // on dirt the help steers against a growing slide, as a driver does
   dl=clamp((X.loose?al+(K.most-al)*back:al)*clamp(fv,-lock,lock)*clamp((bf-0.5)/3,0,1)+turn*dIn*ik,-lock,lock);}
  const angles=eachFront(dl,share,ratio),cds=[Math.cos(angles[0]),Math.cos(angles[1])],sds=[Math.sin(angles[0]),Math.sin(angles[1])]; // dl: the mean of both front wheels. Ackermann turns the one further and the other less, and each slips as its own angle says
  // loads
  const dNx=m*(sits?squatPress(c,ch.squat):now?squatLoad(c):ax)*g.h/g.L,Nf=Math.max(0.1*m*G0,m*G0*g.b/g.L-dNx),Nr=Math.max(0.1*m*G0,m*G0*g.a/g.L+dNx);
  const dNy=m*ay*g.h/g.tw,over=sits?leanStep(ch,S,S.pull*DRIFT_LEANS,h):null;
  const N=loads?loads.map((x,i)=>x*m*G0*(i<2?g.b:g.a)/g.L/2):(over?[Nf/2-over[0],Nf/2+over[0],Nr/2-over[1],Nr/2+over[1]].map((x,i)=>clamp(x,0,i<2?Nf:Nr)):[Nf/2-dNy*0.52/2,Nf/2+dNy*0.52/2,Nr/2-dNy*0.48/2,Nr/2+dNy*0.48/2].map(x=>Math.max(0,x))).map((x,i)=>x*(press?press[i]:1)); // on dirt the suspension says how hard each wheel is pressed down
  side=0;let Fx=0,Fy=0,Mz=0;const Fw=[0,0],Kw=[0,0],vxA=[0,0],apartF=[0,0];let sAx=[0,0];
  for(let i=0;i<4;i++){
   const ax2=i<2?0:1,vxp=bf-av*PY[i],vyp=bl+av*PX[i],cd=i<2?cds[i]:1,sd=i<2?sds[i]:0;
   const turned=(ax2===0?angles[i]:0)+(hurt?hurt.toe[i]:0),cw=hurt?Math.cos(turned):cd,sw=hurt?Math.sin(turned):sd,own=hurt||ax2===0; // each wheel for itself: a crash may have bent one, hurt.js
   let vx=vxp,vy=vyp;if(own){vx=vxp*cw+vyp*sw;vy=-vxp*sw+vyp*cw;}
   const D=Math.max(Math.abs(vx),K.v0),way=i%2?-1:1,wsp=S.w[ax2]+way*S.half[ax2];
   const mui=mu*(ax2===0?K.front:rhb)*(hurt?hurt.hold[i]:1);
   const across=clamp(Math.abs(Math.atan2(vy,Math.abs(vx)+0.5))*57.3/K.xA,0,1),kx=muX+(1-muX)*across;
   const each=sits?gripFor(ch,i,N[i],1):1,along=sits?each*ch.along[ax2]/lerp(ch.cost.go,cost[ax2],across):1; // as it comes a car launches and slides with the grip of the numbers above: only what differs from it counts
   const rx=wsp-vx,sx=rx/D/K.spx,sy=vy/D/K.spy*(sits?ch.firm[ax2]:1),s=Math.hypot(sx,sy);
   const Fm=mui*N[i]*v46Curve(s,K);
   let fx=0,fy=0;if(s>1e-6){ // direction: by normalised slip while gripping, by the real slide velocity once sliding (like friction on a sliding block)
    const rr=Math.hypot(rx,vy)||1,tb=clamp(s-1,0,1);let dx=sx/s*(1-tb)+rx/rr*tb,dy=sy/s*(1-tb)+vy/rr*tb;const dd=Math.hypot(dx,dy)||1;
    fx=Fm*dx/dd*kx*along;fy=-Fm*dy/dd*(sits?each/cost[ax2]*pressFor(ch,i,N[i],1)*camberFor(ch,i,N[i],1,S.lean.p,sy>0?-1:1,sd,cd):1);}
   if(earth){const f=shoved(earth[i],vy);fy+=f;c.w46.shoves[i]=Math.abs(f)/m/G0;}
   if(ax2===0)side+=fy;Fw[ax2]+=fx;apartF[ax2]+=way*fx;Kw[ax2]+=2*mui*kx*along*N[i]/(K.spx*D);vxA[ax2]+=vx/2;sAx[ax2]=Math.max(sAx[ax2],s);
   if(hurt)fx-=hurt.drag[i]*N[i]*clamp(vx,-1,1); // a flat tire or a torn wheel drags
   let gx=fx,gy=fy;if(own){gx=fx*cw-fy*sw;gy=fx*sw+fy*cw;}
   Fx+=gx;Fy+=gy;Mz+=PX[i]*gy-PY[i]*gx;load[i]+=N[i]/n;slip[i]+=s/n;
  }
  // wheel speeds (semi-implicit so stiff tyres stay stable)
  grab=Fw[0]*(dsp[0]>0)+Fw[1]*(dsp[1]>0);
  const slipping=slips&&c.eng!=null,Fe=slipping?Math.max(Fd,bite(c,inp.throttle,wheelSpeed(S,dsp),h)*real):Fd,apart=slipping||(inp.clutch&&hasEngine(sim,c)); // apart: the engine does not turn with the wheels
  for(let a2=0;a2<2;a2++){
   const mi=m*(dsp[a2]>0&&!apart?K.wI:K.wI0),Fdr=Fe*dsp[a2]*(Fe>0?clamp(1-(S.w[a2]-top)/2,0,1):1);
   let wv=S.w[a2];
   wv+=h*(Fdr-Fw[a2])/(mi+h*Kw[a2]);
   const B=(a2===0?Bt*K.bias:Bt*(1-K.bias))+(a2===1&&hand?K.hb*mu*rhb*Nr:0);
   if(B>0){const d=h*B/(mi+h*Kw[a2]*0.25);if(wv>0)wv=Math.max(0,wv-d);else wv=Math.min(0,wv+d);
    if(!(a2===1&&hand)&&vxA[a2]>1)wv=Math.max(wv,vxA[a2]-(X.loose?Math.max(vxA[a2],K.v0):vxA[a2])*K.spx*0.9);} // ABS holds the tyres near peak slip. On dirt also when slow, where slip is counted from v0: else the brakes let go down a 60% hill
   S.w[a2]=wv;
   if(ch){ // right and left against each other: the tyres pull them apart, the differential holds them together. The brakes hold both
    const own=m*K.wI0/2+h*Kw[a2]/2,d=ch.diff[a2],share=Fe>0?d.power:d.coast,locks=dsp[a2]>0?(share>=1?Infinity:h*(d.preload+share*Math.abs(Fdr))/2/own):0;
    let half=S.half[a2]-h*apartF[a2]/2/own;half-=clamp(half,-locks,locks);
    if(B>0||wv===0)half=clamp(half,-Math.abs(wv),Math.abs(wv));
    S.half[a2]=half;}
  }
  if(ch&&dsp[0]>0&&dsp[1]>0){ // all-wheel drive: the coupling in the middle moves drive to the axle that turns slower, as in road.js
   const own=m*(apart?K.wI0:K.wI),f=own+h*Kw[0],r=own+h*Kw[1],most=h*CENTRE*Math.abs(Fe)/f,move=clamp((S.w[0]-S.w[1])*r/(f+r),-most,most);
   S.w[0]-=move;S.w[1]+=move*f/r;}
  // drag: aero, rolling, off-road
  const vv=Math.hypot(bf,bl);
  if(vv>0.01){let Fdg=cdA?0.5*V4P_RHO*cdA*vv*vv:m*sim.P.drag*vv*(c.v4p?0.35:1);
   Fdg+=m*vv*(X.off?(1-X.ofr)*V41.offDrag:0);
   Fdg=Math.min(Fdg,m*vv/h*0.5);Fx-=Fdg*bf/vv;Fy-=Fdg*bl/vv;}
  // stability control (Tuning > Aids > Stability in slides; 0 in the Drift, Dirt and Off-road modes): turns the nose towards where the car is going. v4.8 pushed it the other way, which made slides grow
  const beta=bf>1?Math.atan2(bl,bf):0;
  let aw=Mz/Iz+(now?1:-1)*(sim.P.stability||0)*beta*1.4*clamp(vv/12,0,1)*(X.on?1:0.6);
  // integrate in the frame's starting heading
  const axo=Fx*ct-Fy*st,ayo=Fx*st+Fy*ct;
  u+=axo/m*h;w+=ayo/m*h;av+=aw*h;
  if(!now&&!X.loose)av=calmed(av,beta,k>0?bPrev:null,bf,vv,mu,al,hand,h,K); // up to 6.9, and never on dirt: now only the tyres turn the car (and the clutch kick, v37Clutch())
  bPrev=beta;
  th+=av*h;
  if(now)squatStep(c,Fx/m,h,sits?ch.squat:undefined);
  S.pull=Fy/m;
  ax+=(Fx/m-ax)*lagK;ay+=(Fy/m-ay)*lagK;
  slF=sAx[0];slR=sAx[1];
  if(Math.abs(u)<0.25&&Math.abs(w)<0.25&&!(inp.throttle>0)&&!(inp.brake>0)){u*=0.9;w*=0.9;av*=0.9;} // parked
 }
 S.ax=ax;S.ay=ay;S.side=side;S.push=grab;S.rest=m*G0/4;S.load=load;S.slip=slip; // the last three for the meters, see ui/tyre-meters.js
 if(ch){S.each=[0,1,2,3].map(i=>S.w[i>>1]+(i%2?-1:1)*S.half[i>>1]);c.each=true;for(let i=0;i<4;i++)c['turn'+i]=(c['turn'+i]||0)+S.each[i]*dt/V4PU/WR;}
 c.av=av;c.a+=th-av*dt; // step() adds av*dt
 c.d46=dl;c.fronts=now?eachFront(dl,share,ratio):null;c.gS=gS;c.ls=1;
 const rwu=S.w[1]/V4PU;c.wr=rwu;
 const rs=slR>1.25||hand;c.tg=rs?0:1;
 c.v4pspin=(S.w[dsp[1]>0?1:0]-(u*Math.cos(th)+w*Math.sin(th)))>3&&inp.throttle>0.3;
 c.s46r=slR;c.s46f=slF;
 return [u/V4PU,w/V4PU]; // velocity in the heading the frame started with (step() turns it into world axes)
}
