// The road itself: run-off, asphalt, kerbs, lines, start and finish, the arch.
import { elevAt } from '../../physics/terrain.js';
import { trackQuery } from '../../physics/track.js';
import { capBeg, capEnd } from './capture.js';
/** Height of what lies on the road, y as v4.8 had it: worn lane 0.4, kerbs 0.5, paint 0.6. On level tracks it all fits into 1 cm, so that no tyre sinks into it. */
export const onTop=(T,y)=>T.elev?y:0.3+(y-0.3)*0.2;
export function buildRoads(X){
  const {T,TG,main,mArch,E,at,yawOf,hw,n,dirt:DS,asp}=X,w=T.width;
 // ribbon helper (works on the main road or any extra route)
 const roads=[T].concat(T.br||[]);
 const ribbonR=(R,o0,o1,y,colFn,m)=>{
  const rn=R.pts.length,segs=R.open?rn-1:rn;
  for(let i=0;i<segs;i++){
   const j=(i+1)%rn,c=colFn(i,R);if(!c)continue;
   const a=R.pts[i],b=R.pts[j],na=R.nrm[i],nb=R.nrm[j];
   const f0=typeof o0==='function'?o0(i):o0,f1=typeof o1==='function'?o1(i):o1;
   const g0=typeof o0==='function'?o0(j):o0,g1=typeof o1==='function'?o1(j):o1;
   // real-elevation roads: the surface takes its own centre-line height (flat across, like a real road);
   // the terrain field is added back later, so subtract it here
   const EH=R===T&&T.elev&&T.elev.eh,Y=(x,z,k)=>EH?y+EH[k]-elevAt(T,x,z):X.above?y+X.above(x,z,k):y;
   const A0=[a[0]+na[0]*f0,0,a[1]+na[1]*f0],B0=[b[0]+nb[0]*g0,0,b[1]+nb[1]*g0],B1=[b[0]+nb[0]*g1,0,b[1]+nb[1]*g1],A1=[a[0]+na[0]*f1,0,a[1]+na[1]*f1];
   A0[1]=Y(A0[0],A0[2],i);B0[1]=Y(B0[0],B0[2],j);B1[1]=Y(B1[0],B1[2],j);A1[1]=Y(A1[0],A1[2],i);
   main.quad(A0,B0,B1,A1,c,m,[0,1,0]);
  }
 };
 // spatial grid of every road's centre-line, so markings stop where roads meet
 const GC=120,grid=new Map();
 roads.forEach((R,ri)=>R.pts.forEach(p=>{const k=Math.floor(p[0]/GC)+','+Math.floor(p[1]/GC);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(p[0],p[1],ri);}));
 const nearRoad=(x,z,r,skip)=>{const cx=Math.floor(x/GC),cz=Math.floor(z/GC),rr=r*r,cr=Math.ceil(r/GC);
  for(let a=-cr;a<=cr;a++)for(let b=-cr;b<=cr;b++){const L=grid.get((cx+a)+','+(cz+b));if(!L)continue;
   for(let q=0;q<L.length;q+=3){if(L[q+2]===skip)continue;const dx=L[q]-x,dz=L[q+1]-z;if(dx*dx+dz*dz<rr)return true;}}
  return false;};
 const multi=roads.length>1;
 const offAt=(R,i,o)=>{const p=R.pts[i],nn=R.nrm[i];return [p[0]+nn[0]*o,p[1]+nn[1]*o];};
 const masked=(R,ri,i,o,r)=>{if(!multi)return false;const q=offAt(R,i,o);return nearRoad(q[0],q[1],r,ri);};
 roads.forEach((R,ri)=>{
  const ribbon=(o0,o1,y,colFn,m)=>ribbonR(R,o0,o1,y,colFn,m);
  // runoff bands
  if(TG){const sh=(i,o)=>{if(R!==T)return E.runoff;const q=offAt(R,i,o),t=trackQuery(X.sim,T,q[0],q[1]);return (Math.abs(t.mi-i)>30&&t.d<hw+10)?null:E.runoff;}; // no shoulder hanging over a stacked switchback
   ribbon(hw,hw+16,0.12,i=>sh(i,hw+12),11);ribbon(-hw-16,-hw,0.12,i=>sh(i,-hw-12),11);} // narrow gravel shoulder on a mountain road
  else if(!T.circuit){ribbon(hw+(X.look?0:14),hw+95,0.12,()=>E.runoff,11);ribbon(-hw-95,-hw-(X.look?0:14),0.12,()=>E.runoff,11);}
  // asphalt (extra routes sit a hair higher so the join is clean)
  if(!T.circuit)ribbon(-hw,hw,0.3+ri*0.01,()=>asp,DS?11:12); // a real circuit brings its own, circuit.js
  if(DS){const rut=[asp[0]*0.78,asp[1]*0.76,asp[2]*0.74];[-1,1].forEach(sd=>ribbon(sd*hw*0.4-7,sd*hw*0.4+7,(T.elev?0.9:0.33)+ri*0.01,()=>rut,11));}
  // kerbs (inside of corners), not on the roads of a proving ground
  const kerbOn=i=>!DS&&!TG&&!T.circuit?.grounds&&Math.abs(R.kap[i])>1/1100;
  const kc=i=>X.look?X.look.kerbs[Math.floor(i/3)%2]:(Math.floor(i/3)%2)?[.85,.08,.1]:[.95,.95,.95];
  ribbon(hw,hw+15,onTop(T,0.5),i=>(kerbOn(i)&&R.kap[i]>0&&!masked(R,ri,i,hw+7,hw+8))?kc(i):null,8);
  ribbon(-hw-15,-hw,onTop(T,0.5),i=>(kerbOn(i)&&R.kap[i]<0&&!masked(R,ri,i,-hw-7,hw+8))?kc(i):null,8);
  const paint=X.look&&X.look.paint; // bands of colour outside the corners, as far as the edge counts as road
  if(paint)for(const sd of [-1,1])paint.forEach((c,k)=>{const b=14/paint.length,o=sd*(hw+b*k),e=o+sd*b;ribbon(Math.min(o,e),Math.max(o,e),onTop(T,0.5),i=>kerbOn(i)&&R.kap[i]*sd<0?c:null,8);});
  // edge lines + centre dashes, which no real circuit has
  if(!DS&&!X.site){ribbon(hw-12,hw-7,onTop(T,0.6),i=>masked(R,ri,i,hw-9,hw)?null:[.92,.92,.92],8);ribbon(-hw+7,-hw+12,onTop(T,0.6),i=>masked(R,ri,i,-hw+9,hw)?null:[.92,.92,.92],8);}
  if(TG&&TG.centre==='yellow')ribbon(-2.2,2.2,onTop(T,0.6),i=>!masked(R,ri,i,0,hw)?[.92,.72,.18]:null,8); // solid yellow: no overtaking
  else if(TG)ribbon(-1.4,1.4,onTop(T,0.6),i=>(i%12<6&&!masked(R,ri,i,0,hw))?[.92,.92,.92]:null,8); // one-way: white lane line
  else if(!DS&&!X.look)ribbon(-1.6,1.6,onTop(T,0.6),i=>(i%7<3&&!masked(R,ri,i,0,hw))?(ri?[.95,.55,.15]:[.9,.78,.3]):null,8);
 });
 // helper to place objects relative to track index
 // start (and stage finish) line + arch
 const lineAt=i=>{const p=T.pts[i],t=T.tan[i],nn=T.nrm[i],sq=12,cols=Math.floor(w/sq);
  for(let r=0;r<3;r++)for(let c=0;c<cols;c++){
   const o0=-w/2+c*sq,o1=o0+sq,t0=(r-1)*sq,t1=t0+sq;
   const P4=(tt,oo)=>[p[0]+t[0]*tt+nn[0]*oo,onTop(T,0.7),p[1]+t[1]*tt+nn[1]*oo];
   main.quad(P4(t0,o0),P4(t0,o1),P4(t1,o1),P4(t1,o0),((r+c)%2)?[.95,.95,.95]:[.05,.05,.05],8,[0,1,0]);}};
 const archAt=(i,pc,bc)=>{const p=T.pts[i],t=T.tan[i],nn=T.nrm[i],ry=yawOf(i),span=hw+34;
  [-1,1].forEach(s=>{const q=[p[0]+nn[0]*s*span,p[1]+nn[1]*s*span];main.box(q[0],40,q[1],8,80,8,pc,0,ry);main.box(q[0],40,q[1],8.4,10,8.4,bc,0,ry);});
  main.box(p[0],80,p[1],10,12,span*2+8,pc,0,ry);
  const hwid=span*2-4,y0=52,y1=79;
  const c0=[p[0]-nn[0]*hwid/2,p[1]-nn[1]*hwid/2],c1=[p[0]+nn[0]*hwid/2,p[1]+nn[1]*hwid/2];
  [[-1,1],[1,0]].forEach(([sd,flip])=>{
   const ox=t[0]*5.3*sd,oz=t[1]*5.3*sd;
   const A=[c0[0]+ox,y0,c0[1]+oz],B=[c1[0]+ox,y0,c1[1]+oz],C=[c1[0]+ox,y1,c1[1]+oz],D=[c0[0]+ox,y1,c0[1]+oz];
   mArch.quad(A,B,C,D,[1,1,1],5,[t[0]*sd,0,t[1]*sd],sd<0?[0,0,1,1]:[1,0,0,1]); // text reads left-to-right from both directions
  });};
 lineAt(0);if(X.site?.kind!=='raceway')archAt(0,[.1,.12,.18],[.0,.2,.6]);
 if(T.open){const fi=Math.max(1,n-6);lineAt(fi);archAt(fi,[.12,.1,.1],[.75,.08,.1]);
  // tyre walls closing off both ends of the stage
  [[0,-70,-1],[n-1,70,1]].forEach(([i,along])=>{for(let o=-hw-60;o<=hw+60;o+=12.5){const p=at(i,along,o);
   const cs=capBeg(X);for(let l=0;l<3;l++)main.cyl(p[0],l*4.2,p[1],6.2,4.2,9,(l%2)?[.9,.9,.92]:[.07,.07,.08],0);capEnd(X,cs,p[0],p[1],'tyres',0);}});}
}
