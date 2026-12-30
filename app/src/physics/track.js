// A track ready to drive on: centre line, nearest-point queries, what can be hit.
import { circuitEdge } from './circuit.js';
import { v27ColFinish } from './collide.js';
import { isEndless } from './endless-door.js';
import { padDist, padLay, padSet, skidCones } from './pad.js';
import { v27GM } from './settings.js';
import { madeOf } from './smash.js';
import { prepElev, sanitizeHM, trackFeatures } from './terrain.js';
import { edgeAt, surveyElev } from './survey.js';
import { v30PrepDem } from './touge.js';
import { CAP_KIND, V43_BY } from './track-data.js';
import { spline, splineOpen } from './track-gen.js';
import { clamp } from './util.js';

export function buildScene(sim,key){
 const T=sim.TRACK_DEFS[key],R=sim.env.colliders[key];if(T.pad){T.layout=padLay(sim,T);padSet(sim,T);}prepTrack(sim,key);
 T.cones=T.pad?skidCones(sim,T.layout):(R&&R.cones||[]);if(R&&R.walls)T._walls=R.walls;
 T._cap=(R&&R.props||[]).filter(p=>p.kind!=='zflag'||(sim.as48&&v27GM(sim).mode==='drift'&&sim.save.opts.zones!==false)).map(p=>{
  if(!sim.as48)return {D:madeOf(p.kind,p.hx,p.hz,p.h),x:p.x,y:p.y,yb:p.yaw};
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
 if(D.circuit)D.survey.exact=circuitEdge(D);
 if(!D.pad){if(!D.feat)D.feat=trackFeatures(sim,D);if(D.elev===undefined){if(D.survey)D.elev=surveyElev(D);else if(D.dem)D.elev=v30PrepDem(sim,D);else{D.hm=D.hm?sanitizeHM(D.hm):null;D.elev=D.hm?prepElev(D,sim.as48):null;}}}
 return D;
}
/** Distance to the nearest road (d) and to the main one (md), and its nearest point (mi). limit: for who only wants to know what is nearer than this; the answer may then be Infinity. */
export function trackQuery(sim,T,x,y,limit=Infinity){
 if(T.endless){const d=Math.max(0,T.width/2+T.survey.exact(x,y));return {d,md:d,mi:0};}
 const q=roadQuery(sim,T,x,y,limit),A=T.area;
 if(T.survey){const e=edgeAt(T,x,y),hw=T.width/2;return {...q,d:e<Infinity?Math.max(0,hw+e):Math.max(q.d,hw+130)};} // measured tracks: the asphalt is as wide as it is
 if(!A)return q;
 return {...q,d:Math.min(q.d,T.width/2+Math.hypot(Math.max(A.x0-x,0,x-A.x1),Math.max(A.z0-y,0,y-A.z1)))}; // a pad beside the road counts as road
}
export function roadQuery(sim,T,x,y,limit){ // distance to any road, plus nearest main-road index
 if(T.pad){padSet(sim,T);const d=T.width/2-10+padDist(sim,x,y);return {d,md:d,mi:0};}
 const g=T._qg&&T._qg.of===T.pts?T._qg:(T._qg=roadGrid(T)),{C,W,H,start,px,py,pi,skip}=g,cx=Math.floor((x-g.x0)/C),cy=Math.floor((y-g.y0)/C);
 const out=Math.max(-cx,cx-W+1,-cy,cy-H+1,0),last=Math.max(cx,W-1-cx,cy,H-1-cy);let bm=Infinity,ba=Infinity,bi=0;
 for(let r=out||skip[cy*W+cx];r<=last;r++){ // square rings of cells around the point, until no nearer one can come
  const i0=Math.max(cx-r,0),i1=Math.min(cx+r,W-1),j0=Math.max(cy-r,0),j1=Math.min(cy+r,H-1);
  for(let j=j0;j<=j1;j++){const step=j===cy-r||j===cy+r?1:2*r;
   for(let i=step>1?cx-r:i0;i<=i1;i+=step){if(i<0)continue;const c=j*W+i;
    for(let k=start[c],e=start[c+1];k<e;k++){const dx=px[k]-x,dy=py[k]-y,d=dx*dx+dy*dy,m=pi[k];if(d<ba)ba=d;if(m>=0&&(d<bm||d===bm&&m<bi)){bm=d;bi=m;}}}}
  if(bm<=r*C*r*C||r*C>=limit)break;
 }
 return {d:Math.sqrt(ba),md:Math.sqrt(bm),mi:bi};
}
/** All points of the roads, sorted into square cells. The main road's have their number in pi, side roads -1. skip: how many rings of empty cells are around each cell. */
function roadGrid(T){
 const all=[T.pts,...(T.br||[]).map(b=>b.pts)],C=120;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,n=0;
 for(const pts of all){n+=pts.length;for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}}
 const W=Math.floor((x1-x0)/C)+1,H=Math.floor((y1-y0)/C)+1,start=new Int32Array(W*H+1),px=new Float64Array(n),py=new Float64Array(n),pi=new Int32Array(n),skip=new Uint16Array(W*H);
 const cell=p=>Math.floor((p[1]-y0)/C)*W+Math.floor((p[0]-x0)/C);
 for(const pts of all)for(const p of pts)start[cell(p)+1]++;
 for(let c=0;c<W*H;c++){skip[c]=start[c+1]?0:65535;start[c+1]+=start[c];}
 const at=start.slice();all.forEach((pts,road)=>pts.forEach((p,i)=>{const k=at[cell(p)]++;px[k]=p[0];py[k]=p[1];pi[k]=road?-1:i;}));
 const near=(c,i,j)=>{if(i>=0&&j>=0&&i<W&&j<H)skip[c]=Math.min(skip[c],skip[j*W+i]+1);};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=j*W+i;near(c,i-1,j);near(c,i-1,j-1);near(c,i,j-1);near(c,i+1,j-1);}
 for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const c=j*W+i;near(c,i+1,j);near(c,i+1,j+1);near(c,i,j+1);near(c,i-1,j+1);}
 return {of:T.pts,C,W,H,x0,y0,start,px,py,pi,skip};
}
export function trackCum(T){ // cumulative arc length at each sample of the main road
 if(T.cum)return T.cum;const P=T.pts,n=P.length,c=new Float64Array(n+1);
 for(let i=1;i<=n;i++){const a=P[i-1],b=P[i%n];c[i]=c[i-1]+((T.open&&i===n)?0:Math.hypot(b[0]-a[0],b[1]-a[1]));}
 T.cum=c;T.clen=T.open?c[n-1]:c[n];return c;
}
export function v27Spc(T){const n=T.pts.length;return T.len/(T.open?n-1:n);}
export function v27Idx(T,i){const n=T.pts.length;return T.open?clamp(i,0,n-1):((i%n)+n)%n;}
export function v43Tags(sim,id){const T=sim.TRACK_DEFS[id];if(!T)return id==='park'||isEndless(id)?['off']:[]; // its file is only loaded when it is driven
 if(T.tags)return [].concat(T.tags);if(V43_BY[id])return V43_BY[id].split(' ');
 if(T.surf==='dirt')return ['off'];if(T.theme==='touge')return ['race','drift'];if(T.pad)return ['drift'];
 if(T.real)return ['race'];return ['race','drift'];}
export function v48OffTrack(sim,id){try{const t=v43Tags(sim,id);return t.includes('off')&&!t.includes('race');}catch(e){return false;}}
