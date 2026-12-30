// Jumps, mud, water and the hills of tracks with painted heights.
import { FEAT, V48_LIQ, elevAt, featH } from '../../physics/terrain.js';
import { trackCum } from '../../physics/track.js';
import { clamp } from '../../physics/util.js';
import { loose } from './capture.js';
function pathAt(T,s){ // position + normal at distance s along the main road
 const n=T.pts.length,cum=trackCum(T),L=T.clen;if(!T.open)s=((s%L)+L)%L;else s=clamp(s,0,L);
 let lo=0,hi=T.open?n-1:n;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}
 const i0=lo,f=clamp((s-cum[lo])/Math.max(1e-6,cum[lo+1]-cum[lo]),0,1);
 const J=k=>T.open?clamp(k,0,n-1):((k%n)+n)%n,a=T.pts[J(i0)],b=T.pts[J(i0+1)],na=T.nrm[J(i0)],nb=T.nrm[J(i0+1)];
 let nx=na[0]+(nb[0]-na[0])*f,nz=na[1]+(nb[1]-na[1])*f;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
 return {p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],n:[nx,nz],i:J(i0)};
}
export function buildFeatures(X){ // dirt ramps, crests and whoops as raised terrain strips, plus marker posts
 const {T,main,hw}=X,F=T.feat||[],A=X.asp,dirt=!!X.dirt,M=dirt?11:12;if(!F.length)return;
 const top=dirt?[A[0]*1.16,A[1]*1.1,A[2]*1.04]:[A[0]*1.25,A[1]*1.25,A[2]*1.25],bank=dirt?[A[0]*0.72,A[1]*0.68,A[2]*0.64]:[.42,.42,.44],lipC=dirt?[.22,.17,.12]:[.92,.75,.1];
 const off=[-hw-30,-hw,hw,hw+30];
 for(const f of F){
  if(FEAT[f.ty]&&FEAT[f.ty].liq){v48Liquid(X,f);continue;}
  const N=Math.ceil(f.len/8);let prev=null;
  for(let k=0;k<=N;k++){const u=Math.min(f.len,k*8),h=featH(f,u)+(T.elev?0.75:0.34),q=pathAt(T,f.s0+u);
   const row=off.map((o,j)=>[q.p[0]+q.n[0]*o,(j===0||j===3)?0.2:h,q.p[1]+q.n[1]*o]);
   if(prev){main.quad(prev[1],row[1],row[2],prev[2],top,M);main.quad(prev[0],row[0],row[1],prev[1],bank,M);main.quad(prev[2],row[2],row[3],prev[3],bank,M);}
   prev=row;}
  if(f.ty==='table'){const q=pathAt(T,f.s0+128),q2=pathAt(T,f.s0+134),h=f.h+(T.elev?0.6:0.36),P=(qq,o)=>[qq.p[0]+qq.n[0]*o,h,qq.p[1]+qq.n[1]*o];main.quad(P(q,-hw),P(q2,-hw),P(q2,hw),P(q,hw),lipC,0,[0,1,0]);}
  // orange / white marker posts at the start of each feature and at a tabletop's lip
  const mk=[0];if(f.ty==='table')mk.push(130);
  mk.forEach(u=>{const q=pathAt(T,f.s0+u),h=featH(f,u);[-1,1].forEach(sd=>{const x=q.p[0]+q.n[0]*sd*(hw+14),z=q.p[1]+q.n[1]*sd*(hw+14),yb=u?h*0.5:0;
   loose(X,'stake',0,()=>{for(let b=0;b<4;b++)main.box(x,yb+2+b*4,z,1.8,4,1.8,b%2?[.95,.95,.95]:[1,.42,.05],0);});});});
 }
}
export function buildGround(X){ // tessellated hills in the world rectangle, four flat skirts around it
 const {T,main,E}=X,gnd=E.ground,EL=T.elev,M=EL.x0,x0=M,z0=EL.z0,x1=T.ww-M,z1=T.wh-M,C=40,nx=Math.ceil((x1-x0)/C),nz=Math.ceil((z1-z0)/C);
 const sx=(x1-x0)/nx,sz=(z1-z0)/nz,F=9000,y=(x,z)=>elevAt(T,x,z)-1.5;
 [[-F,-F,T.ww+F,z0],[-F,z1,T.ww+F,T.wh+F],[-F,z0,x0,z1],[x1,z0,T.ww+F,z1]].forEach(q=>main.quad([q[0],0,q[1]],[q[2],0,q[1]],[q[2],0,q[3]],[q[0],0,q[3]],gnd,11,[0,1,0]));
 const nrm=(x,z)=>{const e=8,dx=y(x+e,z)-y(x-e,z),dz=y(x,z+e)-y(x,z-e),l=Math.hypot(dx,2*e,dz);return [-dx/l,2*e/l,-dz/l];};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const xa=x0+i*sx,xb=xa+sx,za=z0+j*sz,zb=za+sz,P=(x,z)=>[x,y(x,z),z];
  const A=P(xa,za),B=P(xb,za),Cc=P(xb,zb),D=P(xa,zb),hgt=(A[1]+B[1]+Cc[1]+D[1])/4;
  const k=clamp(1+hgt*0.0012,0.8,1.2),col=[gnd[0]*k,gnd[1]*k,gnd[2]*k];
  main.v(A,nrm(xa,za),col,11);main.v(B,nrm(xb,za),col,11);main.v(Cc,nrm(xb,zb),col,11);
  main.v(A,nrm(xa,za),col,11);main.v(Cc,nrm(xb,zb),col,11);main.v(D,nrm(xa,zb),col,11);
 }
}
function v48Liquid(X,f){ // the liquid's surface across the road, with a ragged edge; the car sinks into the dip under it
 const {T,main,hw}=X,L=V48_LIQ[FEAT[f.ty].liq],N=Math.ceil(f.len/10),mat=0,y=f.ty==='water'?1.1:0.95;let prev=null;
 for(let k=0;k<=N;k++){const u=Math.min(f.len,k*10),q=pathAt(T,f.s0+u),e=Math.sin(Math.PI*u/f.len),w=(hw+8)*Math.min(1,0.55+0.9*Math.pow(e,0.5))+6*Math.sin(u*0.11+f.s0);
  const row=[[q.p[0]-q.n[0]*w,y,q.p[1]-q.n[1]*w],[q.p[0]+q.n[0]*w,y,q.p[1]+q.n[1]*w]];
  if(prev){main.quad(prev[0],row[0],row[1],prev[1],L.col,mat,[0,1,0]);if(f.ty==='water'){const fo=[.48,.6,.64],ed=(A,B,k)=>[A[0]+(B[0]-A[0])*k,y+0.05,A[2]+(B[2]-A[2])*k];
   main.quad(prev[0],row[0],ed(row[0],row[1],0.025),ed(prev[0],prev[1],0.025),fo,0,[0,1,0]);main.quad(ed(prev[1],prev[0],0.025),ed(row[1],row[0],0.025),row[1],prev[1],fo,0,[0,1,0]);}}prev=row;}
 if(f.ty==='mud')for(let k=0;k<26;k++){const u=f.len*(0.1+0.8*((k*0.618)%1)),q=pathAt(T,f.s0+u),o=(((k*0.377)%1)-0.5)*hw*1.6; // ruts and clods
  main.box(q.p[0]+q.n[0]*o,1.2,q.p[1]+q.n[1]*o,6+(k%3)*3,1.2,5+(k%4)*2,[.2,.14,.08],0,k);}
}
