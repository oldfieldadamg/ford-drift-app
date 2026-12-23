// A track ready to drive on: centre line, nearest-point queries, what can be hit.
import { v27ColFinish } from './collide.js';
import { padDist, padLay, padSet, skidCones } from './pad.js';
import { v27GM } from './settings.js';
import { prepElev, sanitizeHM, trackFeatures } from './terrain.js';
import { v30PrepDem } from './touge.js';
import { CAP_KIND, V43_BY } from './track-data.js';
import { spline, splineOpen } from './track-gen.js';
import { clamp } from './util.js';

export function buildScene(sim,key){
 const T=sim.TRACK_DEFS[key],R=sim.env.colliders[key];if(T.pad){T.layout=padLay(sim,T);padSet(sim,T);}prepTrack(sim,key);
 T.cones=T.pad?skidCones(sim,T.layout):(R&&R.cones||[]);if(R&&R.walls)T._walls=R.walls;
 T._cap=(R&&R.props||[]).filter(p=>p.kind!=='zflag'||(v27GM(sim).mode==='drift'&&sim.save.opts.zones!==false)).map(p=>{
  const D=Object.assign({shape:'b',hx:p.hx,hz:p.hz,h:p.h,kind:p.kind},CAP_KIND[p.kind]);D.r=Math.min(D.hx,D.hz);D.I=D.m*(D.hx*D.hx+D.hz*D.hz)/3;
  return {D,x:p.x,y:p.y,yb:p.yaw};});
 if(R&&!T.colG)v27ColFinish(sim,T,R);
}
function prepPath(pts,open){
 const n=pts.length,tan=[],nrm=[];let len=0;
 const idx=i=>open?clamp(i,0,n-1):((i%n)+n)%n;
 for(let i=0;i<n;i++){
  const a=pts[idx(i-1)],b=pts[idx(i+1)];
  let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  tan.push([tx,tz]);nrm.push([-tz,tx]);
  if(!open||i<n-1)len+=Math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]);
 }
 const sp=len/(open?Math.max(1,n-1):n),kap=[];
 for(let i=0;i<n;i++){const a=tan[idx(i-4)],b=tan[idx(i+4)],cr=a[0]*b[1]-a[1]*b[0];kap.push(Math.asin(clamp(cr,-1,1))/(8*sp));}
 const k2=kap.slice();for(let i=0;i<n;i++){let s=0;for(let j=-3;j<=3;j++)s+=kap[idx(i+j)];k2[i]=s/7;}
 return {pts,tan,nrm,kap:k2,len,open:!!open};
}
export function prepTrack(sim,key){
 const D=sim.TRACK_DEFS[key];if(D.pts)return D;
 D.key=key;D.ww=D.ww||3600;D.wh=D.wh||2600;
 const R=prepPath(D.open?splineOpen(D.ctrl):spline(D.ctrl),!!D.open);
 D.pts=R.pts;D.tan=R.tan;D.nrm=R.nrm;D.kap=R.kap;D.len=R.len;
 D.br=(D.branches||[]).map(c=>prepPath(splineOpen(c),true));
 if(!D.pad){if(!D.feat)D.feat=trackFeatures(sim,D);if(D.elev===undefined){if(D.dem)D.elev=v30PrepDem(sim,D);else{D.hm=D.hm?sanitizeHM(D.hm):null;D.elev=D.hm?prepElev(D):null;}}}
 return D;
}
export function trackQuery(sim,T,x,y){
 const q=roadQuery(sim,T,x,y),A=T.area;if(!A)return q;
 return {...q,d:Math.min(q.d,T.width/2+Math.hypot(Math.max(A.x0-x,0,x-A.x1),Math.max(A.z0-y,0,y-A.z1)))}; // a pad beside the road counts as road
}
function roadQuery(sim,T,x,y){ // distance to any road, plus nearest main-road index
 if(T.pad){padSet(sim,T);const d=T.width/2-10+padDist(sim,x,y);return {d,md:d,mi:0};}
 if(T.pts.length>1500){if(!T._qg){const C=250,g=new Map(),add=(p,i)=>{const k=Math.floor(p[0]/C)+','+Math.floor(p[1]/C);let q=g.get(k);if(!q)g.set(k,q=[]);q.push(p[0],p[1],i);};
   T.pts.forEach((p,i)=>add(p,i));(T.br||[]).forEach(B=>B.pts.forEach(p=>add(p,-1)));T._qg={g,C};}
  const {g,C}=T._qg,cx=Math.floor(x/C),cy=Math.floor(y/C);let bm=1e18,ba=1e18,bi=0;
  for(let r=0;r<=14;r++){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const q=g.get((cx+i)+','+(cy+j));if(!q)continue;
    for(let k=0;k<q.length;k+=3){const dx=q[k]-x,dy=q[k+1]-y,d=dx*dx+dy*dy;if(d<ba)ba=d;if(q[k+2]>=0&&d<bm){bm=d;bi=q[k+2];}}}
   const lim=(r*C)*(r*C);if(bm<lim)return {d:Math.sqrt(ba),md:Math.sqrt(bm),mi:bi};}}
 let best=1e18,bi=0;const p=T.pts;
 for(let i=0;i<p.length;i++){const dx=p[i][0]-x,dy=p[i][1]-y,d=dx*dx+dy*dy;if(d<best){best=d;bi=i;}}
 let all=best;
 if(T.br)for(const B of T.br){const q=B.pts;for(let i=0;i<q.length;i++){const dx=q[i][0]-x,dy=q[i][1]-y,d=dx*dx+dy*dy;if(d<all)all=d;}}
 return {d:Math.sqrt(all),md:Math.sqrt(best),mi:bi};
}
export function trackCum(T){ // cumulative arc length at each sample of the main road
 if(T.cum)return T.cum;const P=T.pts,n=P.length,c=new Float64Array(n+1);
 for(let i=1;i<=n;i++){const a=P[i-1],b=P[i%n];c[i]=c[i-1]+((T.open&&i===n)?0:Math.hypot(b[0]-a[0],b[1]-a[1]));}
 T.cum=c;T.clen=T.open?c[n-1]:c[n];return c;
}
export function v27Spc(T){const n=T.pts.length;return T.len/(T.open?n-1:n);}
export function v27Idx(T,i){const n=T.pts.length;return T.open?clamp(i,0,n-1):((i%n)+n)%n;}
export function v43Tags(sim,id){const T=sim.TRACK_DEFS[id];if(!T)return [];
 if(T.tags)return [].concat(T.tags);if(V43_BY[id])return V43_BY[id].split(' ');
 if(T.surf==='dirt')return ['off'];if(T.theme==='touge')return ['race','drift'];if(T.pad)return ['drift'];
 if(T.real)return ['race'];return ['race','drift'];}
export function v48OffTrack(sim,id){try{const t=v43Tags(sim,id);return t.includes('off')&&!t.includes('race');}catch(e){return false;}}
