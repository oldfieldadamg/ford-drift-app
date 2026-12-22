// The shapes of the general cockpit, copied from the live game: dash, pillars, bonnet, mirrors, steering wheel, dice and dials; for open-wheel cars the cell, nose and halo.
// Plain numbers, 12 per point (see world/build/mesh.js). Material 1 is the car's paint. x is forward, y up, z to the right; 10 units are 1 m.
import { clamp } from '../physics/util.js';
import { MeshB } from '../world/build/mesh.js';
import { mirrorsOf } from './seat.js';

const v3s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v3a=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],v3n=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
 v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function v33Slab(m,c,R,U,F,w,h,d,col,mat){ // a box with any orientation: R/U/F unit axes, sizes w/h/d along them
 const P=(i,j,k)=>v3a(v3a(v3a(c,R,i*w/2),U,j*h/2),F,k*d/2);
 const f=[[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]],[[1,-1,1],[-1,-1,1],[-1,1,1],[1,1,1]],[[-1,-1,1],[-1,-1,-1],[-1,1,-1],[-1,1,1]],[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[[-1,-1,1],[1,-1,1],[1,-1,-1],[-1,-1,-1]]];
 f.forEach(q=>m.quad(P(...q[0]),P(...q[1]),P(...q[2]),P(...q[3]),col,mat));
}
function v33Bar(m,p0,p1,r,col,mat){const F=v3n(v3s(p1,p0)),R=v3n(v3x(F,Math.abs(F[1])>0.9?[1,0,0]:[0,1,0])),U=v3x(R,F);
 v33Slab(m,v3a(p0,v3s(p1,p0),0.5),R,U,F,r*2,r*2,Math.hypot(...v3s(p1,p0)),col,mat);}
function v33Disc(m,x,y,z,r,col,mat,n){n=n||24;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;m.tri([x,y,z],[x,y+r*Math.cos(a),z+r*Math.sin(a)],[x,y+r*Math.cos(b),z+r*Math.sin(b)],col,mat,[-1,0,0]);}}
function v33Tick(m,x,y0,z0,th,r0,r1,w,col,mat){ // a radial mark on a dial in the YZ plane (angle clockwise from 12 o'clock, as the driver sees it)
 const c=Math.cos(th),s=Math.sin(th),py=-s*w/2,pz=c*w/2;
 m.quad([x,y0+c*r0+py,z0+s*r0+pz],[x,y0+c*r0-py,z0+s*r0-pz],[x,y0+c*r1-py,z0+s*r1-pz],[x,y0+c*r1+py,z0+s*r1+pz],col,mat,[-1,0,0]);}
export function v32Torus(m,R,r,col,mat){ // ring in the YZ plane (axis = x)
 const N=28,S=6,P=(i,j)=>{const a=i/N*Math.PI*2,b=j/S*Math.PI*2,rr=R+r*Math.cos(b);return [r*Math.sin(b),rr*Math.cos(a),rr*Math.sin(a)];};
 for(let i=0;i<N;i++)for(let j=0;j<S;j++)m.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),col,mat);
}
function v32Die(m,s,body,pip){ // a die of size s with pips on every face
 m.box(0,0,0,s,s,s,body,0);
 const g=s*0.27,pr=s*0.17,o=s/2+0.02,pat={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 const face=(n,ax)=>pat[n].forEach(([u,v])=>{const p=[0,0,0];p[ax[0]]=ax[1]*o;p[ax[2]]=u*g;p[ax[3]]=v*g;const sz=[pr,pr,pr];sz[ax[0]]=0.05;m.box(p[0],p[1],p[2],sz[0],sz[1],sz[2],pip,0);});
 face(1,[0,1,1,2]);face(6,[0,-1,1,2]);face(2,[2,1,0,1]);face(5,[2,-1,0,1]);face(3,[1,1,0,2]);face(4,[1,-1,0,2]);
}

/** q: from seatFor(). */
export function cockpitShapes(q){
 const {ex,ey,ez,wi,L,W}=q,cab=new MeshB(),dk=[.07,.07,.08],trim=[.13,.13,.14],carbon=[.06,.06,.07],m0=0;
 const P=(x,y,z)=>[x,y,z],paint=new MeshB(),mirrors=mirrorsOf(q),glass={};
 if(!q.open){
  // dash, instrument binnacle (gauges are drawn live), column
  cab.quad(P(ex+7,ey-2.7,-wi),P(ex+7,ey-2.7,wi),P(ex+10.6,ey-2.3,wi),P(ex+10.6,ey-2.3,-wi),dk,m0,[0,1,0]);
  cab.quad(P(ex+7,ey-2.7,-wi),P(ex+7,ey-9,-wi),P(ex+7,ey-9,wi),P(ex+7,ey-2.7,wi),trim,m0,[-1,0,0]);
  cab.quad(P(ex+6.4,ey-4.0,ez-1.8),P(ex+6.4,ey-4.0,ez+1.8),P(ex+6.4,ey-2.25,ez+1.8),P(ex+6.4,ey-2.25,ez-1.8),[.025,.025,.03],m0,[-1,0,0]);
  cab.box(ex+6.7,ey-2.15,ez,1.3,0.22,3.8,dk,m0); // brow over the dials
  for(const s of [-1,1])cab.box(ex+6.7,ey-3.1,ez+s*1.85,1.3,1.9,0.12,dk,m0);
  cab.box(ex+6.6,ey-4.6,ez,2.8,0.7,0.7,trim,m0);
  // A-pillars, roof rail, door sills, rear-view mirror housing
  for(const s of [-1,1]){const z0=s*wi,z1=s*(wi-1.3),z2=s*wi*0.93,z3=s*(wi*0.93-1.1);
   cab.quad(P(ex+10.6,ey-2.3,z0),P(ex+10.6,ey-2.3,z1),P(ex+4.4,ey+3.1,z3),P(ex+4.4,ey+3.1,z2),trim,m0);
   cab.quad(P(ex+10.6,ey-2.3,z0),P(ex+4.4,ey+3.1,z2),P(ex+4.4,ey+3.1,z2+s*0.6),P(ex+10.6,ey-2.3,z0+s*0.6),dk,m0);
   cab.quad(P(ex-4,ey-1.6,z0),P(ex+10.6,ey-2.3,z0),P(ex+10.6,ey-5,z0),P(ex-4,ey-5,z0),trim,m0,[-s,0,0]);}
  cab.quad(P(ex+4.4,ey+3.1,-wi),P(ex+4.4,ey+3.1,wi),P(ex-2,ey+3.6,wi),P(ex-2,ey+3.6,-wi),[.2,.2,.21],m0,[0,-1,0]);
  cab.quad(P(ex+4.4,ey+2.5,-wi),P(ex+4.4,ey+2.5,wi),P(ex+4.4,ey+3.1,wi),P(ex+4.4,ey+3.1,-wi),dk,m0,[-1,0,0]);
  cab.box(ex+5.6,ey+2.4,0,0.4,1.6,0.4,dk,m0);cab.box(ex+5.9,ey+1.38,0,0.7,1.0,3.0,dk,m0);
  // bonnet in body colour (material 1 = paint)
  const nx=L/2-2,by=q.bonnetY,bw=Math.min(W*0.43,wi*1.25);
  paint.quad(P(ex+10.4,ey-2.5,-bw),P(ex+10.4,ey-2.5,bw),P(nx,by,bw*0.9),P(nx,by,-bw*0.9),[1,1,1],1,[0,1,0]);
  for(const s of [-1,1])paint.quad(P(ex+10.4,ey-2.5,s*bw),P(nx,by,s*bw*0.9),P(nx,by-3,s*bw*0.9),P(ex+10.4,ey-5,s*bw),[1,1,1],1,[0,0,s]);
 }else{
  // open-wheel: survival-cell rim around the driver, the nose ahead, the halo over the head
  for(const s of [-1,1]){cab.quad(P(ex-3,ey-1.7,s*wi),P(ex+4.6,ey-1.9,s*wi),P(ex+4.6,ey-1.9,s*(wi+1.6)),P(ex-3,ey-1.7,s*(wi+1.6)),carbon,m0,[0,1,0]);
   cab.quad(P(ex-3,ey-1.7,s*wi),P(ex+4.6,ey-1.9,s*wi),P(ex+4.6,ey-4,s*wi),P(ex-3,ey-4,s*wi),[.03,.03,.035],m0);}
  cab.quad(P(ex+4.6,ey-1.9,-wi-1.6),P(ex+4.6,ey-1.9,wi+1.6),P(ex+4.6,ey-4,wi+1.6),P(ex+4.6,ey-4,-wi-1.6),[.03,.03,.035],m0,[-1,0,0]);
  const nx=L/2-1,nt=Math.min(W*0.07,1.4);
  paint.quad(P(ex+4.6,ey-1.9,-wi-1.6),P(ex+4.6,ey-1.9,wi+1.6),P(ex+12,ey-3,wi*0.8),P(ex+12,ey-3,-wi*0.8),[1,1,1],1);
  paint.quad(P(ex+12,ey-3,-wi*0.8),P(ex+12,ey-3,wi*0.8),P(nx,ey-6.2,nt),P(nx,ey-6.2,-nt),[1,1,1],1);
  for(const s of [-1,1])paint.quad(P(ex+12,ey-3,s*wi*0.8),P(nx,ey-6.2,s*nt),P(nx,ey-8,s*nt),P(ex+12,ey-6,s*wi*0.8),[.7,.7,.7],1);
  // halo: centre strut, loop round the head, legs down to the cell
  const ti=[.16,.16,.17],hc=[ex+1.6,ey+1.15,0],rx=4.6,rz=2.5,pts=[];
  for(let k=0;k<=14;k++){const t=-1.95+3.9*k/14;pts.push([hc[0]+rx*Math.cos(t),hc[1]+0.25*Math.cos(t),hc[2]+rz*Math.sin(t)]);}
  for(let k=0;k<pts.length-1;k++)v33Bar(cab,pts[k],pts[k+1],0.22,ti,10);
  v33Bar(cab,[ex+9,ey-2.5,0],[hc[0]+rx,hc[1]+0.25,0],0.25,ti,10);
  for(const e of [pts[0],pts[pts.length-1]])v33Bar(cab,e,[e[0]-0.5,ey-1.8,e[2]*1.05],0.22,ti,10);
 }
 // mirror housings, arms and glass (glass uses material 13: the live mirror texture, flipped like a mirror)
 for(const m of mirrors){const F=m.F,R=m.R,U=[0,1,0],hb=v3a(m.p,F,0.32),side=m.id!=='rear',dst=q.open?cab:(side?paint:cab);
  v33Slab(dst,hb,R,U,F,m.w+0.28,m.h+0.28,0.55,q.open?carbon:(side?[1,1,1]:dk),q.open?0:(side?1:0));
  if(side)v33Bar(dst,hb,[m.p[0]+0.8,m.p[1]-(q.open?1.3:0.7),m.p[2]-Math.sign(m.p[2])*(q.open?1.6:0.9)],0.18,q.open?carbon:[1,1,1],q.open?0:1);
  const gm=new MeshB(),a=v3a(v3a(m.p,R,-m.w/2),U,-m.h/2),b=v3a(v3a(m.p,R,m.w/2),U,-m.h/2),cc=v3a(v3a(m.p,R,m.w/2),U,m.h/2),d=v3a(v3a(m.p,R,-m.w/2),U,m.h/2);
  gm.quad(a,b,cc,d,[1,1,1],13,v3a([0,0,0],F,-1),[1,0,0,1]);glass[m.id]=gm.a;}
 // steering wheel
 const wh=new MeshB();
 if(!q.open){const R=1.75;v32Torus(wh,R,0.2,[.05,.05,.055],0);
  wh.box(0,0,R*0.5,0.22,0.3,R,[.12,.12,.13],10);wh.box(0,0,-R*0.5,0.22,0.3,R,[.12,.12,.13],10);wh.box(0,-R*0.5,0,0.22,R,0.32,[.12,.12,.13],10);
  wh.box(-0.05,0,0,0.5,0.75,0.75,[.15,.15,.16],10);wh.box(-0.3,0,0,0.05,0.45,0.45,[.75,.75,.78],10);wh.box(0,R,0,0.46,0.12,0.5,[.85,.1,.08],0);}
 else{ // formula wheel: carbon body, two grips, screen, buttons, rotaries, paddles
  wh.box(0.05,0.05,0,0.35,1.05,1.75,carbon,10);
  for(const s of [-1,1]){wh.box(0.05,-0.05,s*1.18,0.6,1.45,0.6,[.11,.11,.12],0);wh.box(0.05,0.62,s*0.95,0.3,0.25,0.75,carbon,10);
   wh.box(0.42,0.1,s*0.95,0.08,0.9,0.5,[.1,.1,.11],10);} // paddles behind
  wh.box(-0.13,0.1,0,0.04,0.62,1.1,[.01,.01,.015],6); // screen
  wh.box(-0.12,0.53,0,0.04,0.14,1.85,[.02,.02,.02],6); // LED bar backing
  const btn=[[.9,.1,.1],[1,.8,.1],[.1,.45,1],[.1,.8,.25],[.95,.95,.95],[1,.45,.05]];
  [[-0.32,-0.72],[-0.32,0.72],[-0.08,-0.75],[-0.08,0.75],[0.16,-0.72],[0.16,0.72]].forEach(([y,z],i)=>wh.box(-0.16,y,z,0.1,0.14,0.14,btn[i%btn.length],2));
  for(const s of [-1,1]){wh.box(-0.16,-0.42,s*0.38,0.14,0.3,0.3,[.05,.05,.05],10);wh.box(-0.24,-0.33,s*0.38,0.03,0.12,0.05,[1,1,1],2);}
  wh.box(-0.16,-0.42,0,0.12,0.18,0.18,[.85,.1,.1],2);}
 // dice
 const d1=new MeshB(),d2=new MeshB(),str=new MeshB();
 v32Die(d1,0.46,[.95,.95,.93],[.05,.05,.05]);v32Die(d2,0.46,[.82,.08,.1],[.97,.97,.97]);str.box(0,0.5,0,0.07,1,0.07,[.9,.9,.9],0);
 return {cab:cab.a,bonnet:paint.a,wheel:wh.a,dice:[d1.a,d2.a],string:str.a,glass};
}

/** The faces of the rev counter and the speedometer, for an engine with this redline, and one needle. */
export function dialShapes(q,red){
 const m=new MeshB(),x=q.ex+6.35,y=q.ey-3.1,r=0.56,zt=q.ez-0.72,zs=q.ez+0.72,A0=-2.36,A1=2.36,max=Math.ceil(red/1000)+1;
 for(const zc of [zt,zs]){v33Disc(m,x,y,zc,r+0.06,[.55,.56,.6],10);v33Disc(m,x-0.01,y,zc,r,[.02,.02,.025],0);}
 for(let k=0;k<=max*2;k++){const v=k/2,th=A0+(A1-A0)*v/max,maj=k%2===0,hot=v*1000>=red;
  v33Tick(m,x-0.02,y,zt,th,r*(maj?0.72:0.82),r*0.95,maj?0.06:0.035,hot?[1,.15,.1]:[.95,.95,.95],2);}
 for(let k=0;k<=22;k++){const th=A0+(A1-A0)*k/22,maj=k%2===0;v33Tick(m,x-0.02,y,zs,th,r*(maj?0.72:0.84),r*0.95,maj?0.055:0.03,[.95,.95,.95],2);}
 v33Disc(m,x-0.03,y,zt,0.08,[.25,.25,.27],10,10);v33Disc(m,x-0.03,y,zs,0.08,[.25,.25,.27],10,10);
 const nd=new MeshB();nd.quad([0,-0.06,-0.02],[0,-0.06,0.02],[0,r*0.88,0.012],[0,r*0.88,-0.012],[1,.32,.08],2,[-1,0,0]);
 return {mesh:m.a,needle:nd.a,x:x-0.035,y,zt,zs,A0,A1,max};
}
