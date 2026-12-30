// Manual gears, and the engine off the gas. Automatic shifts are in v4pTick (drivetrain.js).
import { V4PU, v4pTick } from './drivetrain.js';
import { v26Sub } from './events.js';
import { readInput } from './step.js';

export function v4pShift(sim,dir){
 const c=sim.G;if(sim.mode!=='play'||!c||!vtcManual(sim,c))return;const S=c.v4pS,M=c.v4pM,d=c.dg;
 if(dir>0){if(S.g>=M.N-1)return;const x=S.x;S.g++;S.sh=Math.max(M.shift,0.08);
  const q=!d||d.left==null?null:(x>=0.95?['PERFECT SHIFT','#7fe08a']:x>=0.85?['GOOD SHIFT','#cfe3ff']:['EARLY SHIFT','#ffc83d']);
  if(q){d.shifts.push(x);v26Sub(sim,q[0],q[1],0.7);}}
 else{if(S.g<=0)return;const v=Math.max(0,S.v,c.v4pE.road||0);if(v/(M.vr[S.g-1]*(c.v4pE.vk||1))>(sim.as48?1.05:1)){v26Sub(sim,'TOO FAST TO DOWNSHIFT','#ff8a6a',0.8);return;}S.g--;S.sh=Math.max(M.shift,0.08);}
 c.gear=S.g+1;
}
export function vtcManual(sim,c){c=c||sim.G;if(!c||!c.v4p||!c.v4pS||!c.v4pM)return false;return c.dg?!!c.dg.manual:sim.save.opts.gears==='manual';}
export function v4pIdle(sim,c,inp,dt){ // the engine and gears off the gas or in the air
 if(!c.v4p||!c.v4pS)return;
 const vf=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a);
 if(vf<=-5){c.v4pS.g=0;c.v4px=null;return;}
 if(!inp)inp=readInput(sim);
 if(!(inp.throttle>0)||c.air){c.v4pS.v=Math.max(0,vf*V4PU);v4pTick(c.v4pM,c.v4pS,0,dt,Object.assign({},c.v4pE,{rk:0,manual:vtcManual(sim,c)}));c.v4px=c.v4pS.x;}
 c.gear=c.v4pS.g+1;
}
export function vtcLimit(sim,c,dt){ // manual gears: a reminder when the engine sits on its limiter
 if(!c.v4plim){c.limT=0;c.limMsg=false;return;}
 c.limT=(c.limT||0)+dt;if(c.limT>0.25&&!c.limMsg){c.limMsg=true;v26Sub(sim,'SHIFT!','#ff6b4a',0.8);}
}
