// Spectators, drift zone markings and the "Go Like Hell" signs.
import { v26Zones } from '../../physics/score.js';
import { edgeAt } from '../../physics/survey.js';
import { clamp, mulberry } from '../../physics/util.js';
import { capBeg, capEnd } from './capture.js';
import { onTop } from './road.js';
export function v29Crowds(X){
 const {T,main,rnd,at,yawOf,facing,person,onRoad,clearRect,hw,n}=X,place=mulberry(n*37+5);if(T.pad)return;
 const lim=T.open?n-14:n,picks=[];
 for(let i=12;i<lim;i++){const k=Math.abs(T.kap[i]);if(k<1/520)continue;const a=Math.abs(T.kap[(i-1+n)%n]),b=Math.abs(T.kap[(i+1)%n]);if(k<a||k<b)continue;
  if(picks.some(j=>Math.abs(j-i)<n/7))continue;picks.push(i);if(picks.length>=5)break;}
 for(const i of picks){const s=T.kap[i]>0?-1:1,ry=yawOf(i),c=at(i,0,s*(hw+200));if(onRoad(c[0],c[1],120)||(clearRect&&!clearRect(i,-64,64,s>0?hw+166:-(hw+214),s>0?hw+214:-(hw+166),10)))continue;
  if((X.cap||[]).some(q=>(q.x-c[0])**2+(q.y-c[1])**2<110*110))continue;
  // concrete wall + catch fence (static: it keeps cars out of the crowd)
  const w=at(i,0,s*(hw+172));main.box(w[0],2.5,w[1],120,5,2,[.78,.78,.8],0,ry);
  for(let f=-58;f<=58;f+=14.5){const q=at(i,f,s*(hw+172));main.box(q[0],13,q[1],0.7,26,0.7,[.55,.56,.6],10,ry);}
  const top=at(i,0,s*(hw+172));main.box(top[0],26,top[1],118,0.6,0.6,[.55,.56,.6],10,ry);
  for(let r=0;r<3;r++){const bank=at(i,0,s*(hw+186+r*9));main.box(bank[0],r*2.2+0.6,bank[1],112,1.2,8,[.5,.52,.48],0,ry);
   // v4.8's people took these random numbers, and the lower rows of them were solid: a car that gets over the fence still stops there
   for(let f=-52;f<=52;f+=3.6){if(rnd()<0.22)continue;const q=at(i,f+(rnd()-.5)*1.2,s*(hw+186+r*9));rnd();rnd();rnd();if(r<2)X.rec.b.push([q[0],q[1],1.2,.9,ry]);}
   for(let f=-51;f<=51;f+=6.6){if(place()<0.12)continue;const q=at(i,f+(place()-.5)*3,s*(hw+186+r*9+(place()-.5)*2));person(q[0],q[1],r*2.2+1.2,facing(i,s)+(place()-.5)*.3,false);}}
  X.crowd.push([c[0],c[1]]);}
}
export function v26Scene(X){
 const T=X.T;if(!X.zones)return;
 const Z=v26Zones(T);if(!Z.length)return;
 const m=X.main,hw=X.hw,n=T.pts.length,y=onTop(T,0.64),id=i=>T.open?clamp(i,0,n-1):((i%n)+n)%n;
 const P3=(i,al,ac,h)=>{const p=X.at(i,al,ac);return [p[0],h,p[1]];};
 const line=i=>{const S=8;for(let s=0;s<S;s++){const a0=-hw+2*hw*s/S,a1=-hw+2*hw*(s+1)/S,col=s%2?[.95,.95,.95]:[.86,.18,.74];
   m.quad(P3(i,-6,a0,y),P3(i,6,a0,y),P3(i,6,a1,y),P3(i,-6,a1,y),col,8,[0,1,0]);}};
 Z.forEach(z=>{line(z.i0);line(id(z.i0+z.len));
  z.clips.forEach(cl=>{const i=id(z.i0+cl.r),sd=cl.side,col=cl.inner?[.92,.16,.12]:[.15,.48,.96],e0=sd*(hw-46),e1=sd*(hw-2),L=26,t=4;
   const box=(a0,a1,c0,c1)=>m.quad(P3(i,a0,c0,y+0.01),P3(i,a1,c0,y+0.01),P3(i,a1,c1,y+0.01),P3(i,a0,c1,y+0.01),col,8,[0,1,0]);
   box(-L,L,e0,e0+sd*t);box(-L,L,e1-sd*t,e1);box(-L,-L+t,e0,e1);box(L-t,L,e0,e1);
   let off=hw+24;if(T.survey)while(off<hw+260&&edgeAt(T,...X.at(i,0,sd*off))<20)off+=6; // where the asphalt is wider than the road
   const pp=X.at(i,0,sd*off),cs=capBeg(X);m.box(pp[0],22,pp[1],3,44,3,[.95,.95,.95],0,X.yawOf(i));m.box(pp[0],40,pp[1],2,8,16,col,0,X.yawOf(i));capEnd(X,cs,pp[0],pp[1],'zflag',0,X.yawOf(i));});});
}
export function v27Scene(X){
 const T=X.T;if(T.pad)return;const m=X.mGLH,main=X.main,hw=X.hw,n=T.pts.length,W=92,H=W*273/571,y0=22;
 let acc=900,k=0;
 for(let i=30;i<(T.open?n-30:n);i++){
  const j=(i+1)%n;acc+=Math.hypot(T.pts[j][0]-T.pts[i][0],T.pts[j][1]-T.pts[i][1]);
  if(acc<1500||Math.abs(T.kap[i])>1/1400)continue;
  const side=(k%2)?1:-1,p=X.at(i,0,side*(hw+150)),t=T.tan[i],nn=T.nrm[i];
  if(X.onRoad(p[0],p[1],90))continue;acc=0;k++;
  let fx=-t[0]*0.86-nn[0]*side*0.5,fz=-t[1]*0.86-nn[1]*side*0.5;const fl=Math.hypot(fx,fz);fx/=fl;fz/=fl; // faces oncoming cars, angled to the road
  const rx=fz,rz=-fx; // right-hand direction for a viewer looking at the face
  const A=[p[0]-rx*W/2,y0,p[1]-rz*W/2],B=[p[0]+rx*W/2,y0,p[1]+rz*W/2],C=[B[0],y0+H,B[2]],D=[A[0],y0+H,A[2]];
  const cs=capBeg(X);m.quad(A,B,C,D,[1,1,1],5,[fx,0,fz],[0,0,1,1]);
  const ry=Math.atan2(-rz,rx),bx=p[0]-fx*1.2,bz=p[1]-fz*1.2;
  main.box(bx,y0+H/2,bz,W+4,H+4,1.6,[.08,.09,.12],0,ry);
  [-0.34,0.34].forEach(s=>main.cyl(bx+rx*W*s,0,bz+rz*W*s,1.8,y0+2,8,[.3,.31,.35],10));capEnd(X,cs,p[0],p[1],'glh',ry);
 }
}
export function v30Gallery(X){
 const {T,at,facing,person,hw,n,rnd,onRoad}=X,place=mulberry(n*41+3);const picks=[];
 const idx=[];for(let i=40;i<n-40;i++){const k=Math.abs(T.kap[i]);if(k>1/200&&k>=Math.abs(T.kap[i-1])&&k>=Math.abs(T.kap[i+1]))idx.push(i);}
 idx.sort((a,b)=>Math.abs(T.kap[b])-Math.abs(T.kap[a]));
 for(const i of idx){if(picks.some(j=>Math.abs(j-i)<n/9))continue;picks.push(i);if(picks.length>=6)break;}
 for(const i of picks){const s=T.kap[i]>0?1:-1;let placed=0;const crew=[];
  for(let k=0;k<40&&placed<16;k++){const al=(rnd()-.5)*70,ac=s*(hw+34+rnd()*34),q=at(i,al,ac);if(onRoad(q[0],q[1],26))continue;
   if(T.elev){const e=T.elev.raw(q[0],q[1]),r=T.elev.eh[i];if(Math.abs(e-r)>45)continue;}
   rnd();rnd();rnd();placed++; // v4.8's people took these numbers
   if(crew.every(p=>Math.hypot(p[0]-q[0],p[1]-q[1])>5.5)){crew.push(q);person(q[0],q[1],0,facing(i,s)+(place()-.5)*.5,false);}}
  // steep corners left v4.8 with hardly anybody: more tries, also across the road
  for(let k=0;k<160&&crew.length<9;k++){const b=place()<.5?s:-s,q=at(i,(place()-.5)*170,b*(hw+30+place()*34));
   if(onRoad(q[0],q[1],26)||(T.elev&&Math.abs(T.elev.raw(q[0],q[1])-T.elev.eh[i])>55)||crew.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<=5.5))continue;
   crew.push(q);person(q[0],q[1],0,facing(i,b)+(place()-.5)*.5,false);}
  if(crew.length)X.crowd.push(at(i,0,s*(hw+50)));}
}
