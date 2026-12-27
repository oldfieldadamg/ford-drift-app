// Rubbered line, gravel traps, light towers, hoardings, marker boards and the pit building.
import { MeshB } from './mesh.js';
import { clamp } from '../../physics/util.js';
import { capBeg, capEnd } from './capture.js';
import { onTop } from './road.js';
export function addTrackDetail(X){
 const {T,main,E,rnd,at,yawOf,onRoad,hw,n}=X,asp=X.asp||E.asphalt;
 const seg=T.open?n-1:n,nx=i=>T.open?Math.min(i+1,n-1):(i+1)%n,dirt=!!X.dirt;
 // rubbered-in racing line, drifting to the inside of corners
 const off=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=-12;j<=12;j++){const k=T.open?clamp(i+j,0,n-1):((i+j)%n+n)%n;s+=T.kap[k];}off[i]=clamp(-s/25*hw*260,-hw*0.5,hw*0.5);}
 const worn=X.look?0.84:0.72,rub=[asp[0]*worn,asp[1]*worn,asp[2]*(worn+0.02)];
 if(!dirt)for(let i=0;i<seg;i++){const j=nx(i),a=T.pts[i],b=T.pts[j],na=T.nrm[i],nb=T.nrm[j],w0=off[i],w1=off[j],hwid=hw*0.42;
  const up=[0,1,0],P=(p,q,o)=>[p[0]+q[0]*o,onTop(T,0.4),p[1]+q[1]*o],m0=P(a,na,w0),m1=P(b,nb,w1); // darkest in the middle, no edge at the sides
  for(const e of [-hwid,hwid]){const e0=P(a,na,w0+e),e1=P(b,nb,w1+e);main.v(e0,up,asp,12);main.v(e1,up,asp,12);main.v(m1,up,rub,12);main.v(e0,up,asp,12);main.v(m1,up,rub,12);main.v(m0,up,rub,12);}}
 // gravel traps on the outside of tight corners
 const grv=X.look?X.look.trap:[.62,.56,.46],trap=X.look?40:96;
 if(!dirt)for(let i=0;i<seg;i++){const k=T.kap[i];if(Math.abs(k)<1/650)continue;const s=k>0?-1:1,j=nx(i),a=T.pts[i],b=T.pts[j],na=T.nrm[i],nb=T.nrm[j];
  const o0=s*(hw+trap),o1=s*(hw+190);
  const q=at(i,0,s*(hw+140));if(onRoad(q[0],q[1],100))continue;
  main.quad([a[0]+na[0]*o0,0.14,a[1]+na[1]*o0],[b[0]+nb[0]*o0,0.14,b[1]+nb[1]*o0],[b[0]+nb[0]*o1,0.14,b[1]+nb[1]*o1],[a[0]+na[0]*o1,0.14,a[1]+na[1]*o1],grv,11,[0,1,0]);}
 // light towers, hoardings and marker boards
 let accL=0,accH=0,side=1;
 for(let i=0;i<seg;i++){const d=Math.hypot(T.pts[nx(i)][0]-T.pts[i][0],T.pts[nx(i)][1]-T.pts[i][1]);accL+=d;accH+=d;
  if(accL>300&&i>20){accL=0;side=-side;const p=at(i,0,side*(hw+165));if(!onRoad(p[0],p[1],120)){
   const cs=capBeg(X);main.cyl(p[0],0,p[1],1.6,82,6,[.6,.62,.66],10);const q=at(i,0,side*(hw+150));main.box(q[0],82,q[1],4,2,30,[.25,.26,.3],0,yawOf(i));main.box(q[0],80.6,q[1],3.4,0.8,26,[1,.98,.9],2,yawOf(i));capEnd(X,cs,p[0],p[1],'light',yawOf(i));}}
  if(accH>60&&Math.abs(T.kap[i])<1/1500&&i>30){accH=0;const s=(Math.floor(i/90)%2)?1:-1,p=at(i,0,s*(hw+108));if(!onRoad(p[0],p[1],40)){
   const c=[[.0,.2,.62],[.92,.93,.95],[.75,.07,.08],[.1,.1,.12]][(i>>3)%4],cs=capBeg(X);main.box(p[0],4,p[1],56,8,3,c,0,yawOf(i));main.box(p[0],0.6,p[1],57,1.2,3.6,[.2,.2,.22],0,yawOf(i));capEnd(X,cs,p[0],p[1],'hoard',yawOf(i));}}
 }
 // 300 / 200 / 100 boards before tight corners
 if(!dirt)for(let i=40;i<seg;i++){const k=Math.abs(T.kap[i]),k0=Math.abs(T.kap[i-1]);if(!(k>1/520&&k0<=1/520))continue;
  const s=T.kap[i]>0?-1:1;for(let m=1;m<=3;m++){const ii=i-m*10;if(ii<0)break;const p=at(ii,0,s*(hw+120));if(onRoad(p[0],p[1],50))continue;
   const cs=capBeg(X);main.box(p[0],6,p[1],1.2,12,1.2,[.3,.3,.33],0);main.box(p[0],13,p[1],1.2,7,10,[.96,.96,.96],0,yawOf(ii));
   for(let b=0;b<m;b++)main.box(p[0],10.6+b*2.2,p[1],1.4,1.1,7,[.05,.05,.06],0,yawOf(ii));capEnd(X,cs,p[0],p[1],'board',yawOf(ii));}}
 // pit building opposite the grandstand
 {// opposite the grandstand, or on whichever side of the start straight is clear
  const g=X.gs||[Math.floor(n*0.015)+12,1],i0=g[0],cr=X.clearRect;let side=0;
  for(const sd of [-g[1],g[1]]){if(!cr||cr(i0,40-128,40+128,sd>0?hw+105:-(hw+202),sd>0?hw+202:-(hw+105),10)){
   if(sd===g[1]&&X.gs)continue; // never on top of the grandstand
   side=sd;break;}}
  const c=at(i0,40,side*(hw+175));
  if(side&&!onRoad(c[0],c[1],140)){const ry=yawOf(i0);X.pits=[c[0],c[1],ry,side];
   const pit=X.dressed?new MeshB(X.rec):main; // our own building stands there then: only what the car hits is kept
   {pit.box(c[0],14,c[1],220,28,46,[.86,.87,.9],7,ry);pit.box(c[0],29,c[1],226,3,52,[.0,.2,.6],0,ry);
   for(let g=-4;g<=4;g++){const q=at(i0,40+g*24,side*(hw+151.5));pit.box(q[0],9,q[1],18,18,0.8,[.12,.13,.16],0,ry);}}
   const w=at(i0,40,side*(hw+112));main.box(w[0],2.5,w[1],250,5,4,[.85,.85,.88],7,ry);}}
}
