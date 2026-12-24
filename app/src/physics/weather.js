// Weather, tyre temperature and wear.
import { clamp } from './util.js';

export const V26_SKY={clear:'Clear',overcast:'Overcast',rain:'Rain'};
export const V26_TOD={day:'Day',golden:'Golden hour',dusk:'Dusk',night:'Night'};
function v26Wx(sim){return sim.save.wx||{sky:'clear',tod:'day'};}
export function v26WxGrip(sim,c,on,dirt){
 const w=v26Wx(sim);if(w.sky!=='rain')return 1;
 if(!on)return 0.88;return dirt?0.85:0.78;
}
export const V26_TY={street:[0.9,0.8,75,100],sport:[1,1,75,100],semi:[1.25,1.5,85,105],drift:[0.85,0.7,70,100],rally:[1,1.1,70,95],at:[0.9,0.8,65,95],mt:[0.9,0.9,65,95]};
function v26TyreGrip(c){
 const y=c.ty;if(!y)return 1;
 let f=1;if(y.T<y.lo)f=0.88+0.12*clamp((y.T-y.amb)/Math.max(1,y.lo-y.amb),0,1);else if(y.T>y.hi)f=Math.max(0.72,1-0.009*(y.T-y.hi));
 return f*(1-0.3*y.W);
}
export function v26Grip(sim,c,on,dirt){return v26WxGrip(sim,c,on,dirt)*(c.ty?v26TyreGrip(c):1);}
