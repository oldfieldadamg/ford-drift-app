// Mountain roads: height data into a road with banks, and its walls.
import { roadHeight } from './terrain.js';
import { trackQuery } from './track.js';

function v30Area(sim,T){const A=sim.TOUGE.areas[T.dem];if(!A._h){const b=atob(A.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);A._h=new Int16Array(u.buffer);}return A;}
function v30Box(src,n,half){ // moving average over +-half samples, ends held (an open road)
 const out=new Float32Array(n),c=new Float64Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+src[i];
 for(let i=0;i<n;i++){const a=Math.max(0,i-half),b=Math.min(n-1,i+half);out[i]=(c[b+1]-c[a])/(b-a+1);}return out;
}
export function v30PrepDem(sim,T){
 const A=v30Area(sim,T),H=A._h,nx=A.nx,nz=A.nz,G=A.G,x0=A.x0,z0=A.z0;
 const raw=(x,z)=>{let fx=(x-x0)/G,fz=(z-z0)/G;fx=fx<0?0:(fx>nx-1.001?nx-1.001:fx);fz=fz<0?0:(fz>nz-1.001?nz-1.001:fz);
  const i=fx|0,j=fz|0,tx=fx-i,tz=fz-j,k=j*nx+i;return (H[k]*(1-tx)+H[k+1]*tx)*(1-tz)+(H[k+nx]*(1-tx)+H[k+nx+1]*tx)*tz;};
 // road height: the terrain under the centre line, smoothed over ~120 m each way (mountain roads are cut into the slope,
 // so the raw samples catch the hillside; two box passes = a triangular window)
 const P=T.pts,n=P.length,h0=new Float32Array(n);for(let i=0;i<n;i++)h0[i]=raw(P[i][0],P[i][1]);
 const eh=v30Box(v30Box(h0,n,60),n,60);
 const high=(i,x,z)=>sim.as48?eh[i]:roadHeight(P,eh,i,x,z,true);
 // a fine height field along the road: flat shelf across the road, blending back into the real terrain ~28 m out.
 // Where two arms of a hairpin stack close together a grid cannot hold the step between them, so those cells are
 // marked and answered exactly from the nearest arm instead.
 const hw=T.width/2,SH=hw+14,BL=280,RB=SH+BL,CG=16,tiles=new Map(),key=(a,b)=>a*1048576+b,FAR=sim.as48?80:30; // FAR: points along the road from which on it counts as another arm. With 80 the tightest hairpins were missed, and the inner lane climbed up to 1 m towards the arm beside it
 for(let i=0;i<n;i++){const px=P[i][0],pz=P[i][1],e=eh[i];
  const ix0=Math.floor((px-RB)/CG),ix1=Math.ceil((px+RB)/CG),iz0=Math.floor((pz-RB)/CG),iz1=Math.ceil((pz+RB)/CG);
  for(let tx=ix0>>5;tx<=ix1>>5;tx++)for(let tz=iz0>>5;tz<=iz1>>5;tz++){let t=tiles.get(key(tx,tz));
   if(!t){t={d:new Float32Array(1024).fill(1e12),d2:new Float32Array(1024).fill(1e12),i:new Int32Array(1024).fill(-1e6),h:new Float32Array(1024),c:new Uint8Array(1024)};tiles.set(key(tx,tz),t);}
   const a0=Math.max(ix0,tx<<5),a1=Math.min(ix1,(tx<<5)+31),b0=Math.max(iz0,tz<<5),b1=Math.min(iz1,(tz<<5)+31);
   for(let iz=b0;iz<=b1;iz++){const dz=iz*CG-pz,row=(iz&31)<<5;for(let ix=a0;ix<=a1;ix++){const dx=ix*CG-px,d=dx*dx+dz*dz,k=row|(ix&31);
    if(Math.abs(i-t.i[k])>FAR){if(d<t.d[k]){t.d2[k]=t.d[k];t.d[k]=d;t.i[k]=i;t.h[k]=e;}else if(d<t.d2[k])t.d2[k]=d;}
    else if(d<t.d[k]){t.d[k]=d;t.i[k]=i;t.h[k]=e;}}}}
 }
 const shape=(e,r,d)=>{const u=Math.min(1,Math.max(0,(d-SH)/BL)),s=u*u*(3-2*u);return e+(r-e)*s;};
 tiles.forEach((t,k)=>{const tx=Math.floor(k/1048576+1e-9),tz=k-tx*1048576;
  for(let q=0;q<1024;q++){const ix=(tx<<5)+(q&31),iz=(tz<<5)+(q>>5),r=raw(ix*CG,iz*CG);
   if(t.i[q]<0){t.h[q]=r;continue;}t.h[q]=high(t.i[q],ix*CG,iz*CG);const d=Math.sqrt(t.d[q]),d2=Math.sqrt(t.d2[q]);
   if(d<RB&&d2-d<3*CG&&Math.abs(eh[t.i[q]]-shape(t.h[q],r,d))>=0)t.c[q]=d2<RB?1:0;
   t.h[q]=shape(t.h[q],r,d);}t.d=t.d2=t.i=null;});
 const exact=(x,z)=>{const q=trackQuery(sim,T,x,z);return shape(high(q.mi,x,z),raw(x,z),q.md);};
 let lk=-1,lt=null;
 const node=(ix,iz)=>{const k=key(ix>>5,iz>>5);if(k!==lk){lk=k;lt=tiles.get(k)||null;}return lt?lt.h[((iz&31)<<5)|(ix&31)]:raw(ix*CG,iz*CG);};
 const cont=(ix,iz)=>{const k=key(ix>>5,iz>>5);if(k!==lk){lk=k;lt=tiles.get(k)||null;}return lt?lt.c[((iz&31)<<5)|(ix&31)]:0;};
 const f=(x,z)=>{const fx=x/CG,fz=z/CG,ix=Math.floor(fx),iz=Math.floor(fz),tx=fx-ix,tz=fz-iz;
  if(cont(ix,iz)|cont(ix+1,iz)|cont(ix,iz+1)|cont(ix+1,iz+1))return exact(x,z);
  const a=node(ix,iz),b=node(ix+1,iz),c=node(ix,iz+1),d=node(ix+1,iz+1);return (a*(1-tx)+b*tx)*(1-tz)+(c*(1-tx)+d*tx)*tz;};
 return {f,raw,eh,area:A,x0:0,z0:0,G:CG,nx:0,nz:0};
}
export function v30WallHit(T,x,y,z){const W=T._walls;if(!W||!W.length)return false;
 if(!T._wg){const G=new Map();for(const w of W){const r=Math.hypot(w.hx,w.hz);for(let i=Math.floor((w.x-r)/150);i<=Math.floor((w.x+r)/150);i++)for(let j=Math.floor((w.z-r)/150);j<=Math.floor((w.z+r)/150);j++){const k=i*65536+j;let a=G.get(k);if(!a)G.set(k,a=[]);a.push(w);}}T._wg=G;}
 const a=T._wg.get(Math.floor(x/150)*65536+Math.floor(z/150));if(!a)return false;
 for(const w of a){if(y>w.top+6)continue;const dx=x-w.x,dz=z-w.z,lx=dx*w.c-dz*w.s,lz=dx*w.s+dz*w.c;if(Math.abs(lx)<w.hx&&Math.abs(lz)<w.hz)return true;}return false;}
