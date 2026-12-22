// Turns a sketch into a road: smooths corners, keeps the road clear of itself. Used by drawn and shared tracks.
import { TRACK_THEMES } from './track-data.js';
import { clamp } from './util.js';

export function splineX(ctrl,open){ // Catmull-Rom through control points; seg[k] = control segment of sample k
 const pts=[],seg=[],n=ctrl.length;
 if(n<2)return {pts:ctrl.map(p=>[p[0],p[1]]),seg:ctrl.map(()=>0)};
 const P=i=>{if(!open)return ctrl[((i%n)+n)%n];
  if(i<0)return [2*ctrl[0][0]-ctrl[1][0],2*ctrl[0][1]-ctrl[1][1]];
  if(i>n-1)return [2*ctrl[n-1][0]-ctrl[n-2][0],2*ctrl[n-1][1]-ctrl[n-2][1]];return ctrl[i];};
 const last=open?n-1:n;
 for(let i=0;i<last;i++){
  const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
  const len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),m=Math.max(4,Math.ceil(len/10));
  for(let j=0;j<m;j++){
   const t=j/m,t2=t*t,t3=t2*t;
   const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
   pts.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])]);seg.push(i);
  }
 }
 if(open){pts.push([ctrl[n-1][0],ctrl[n-1][1]]);seg.push(n-2);}
 return {pts,seg};
}
export function spline(ctrl){return splineX(ctrl,false).pts;}
export function splineOpen(ctrl){return splineX(ctrl,true).pts;}
const TRK={MAXW:9000,MAXH:6000,MINW:3600,MINH:2600,PAD:700};
export function trkRes(pts,step,open){ // resample a polyline (closed unless open) to equal spacing
 const n=pts.length;let tot=0;const cum=[0],segs=open?n-1:n;
 for(let i=0;i<segs;i++){tot+=Math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]);cum.push(tot);}
 const m=Math.max(open?2:8,Math.round(tot/step)),out=[],cnt=open?m+1:m;let j=0;
 for(let k=0;k<cnt;k++){const s=k/m*tot;while(j<segs-1&&cum[j+1]<s)j++;
  const a=pts[j],b=pts[(j+1)%n],seg=cum[j+1]-cum[j]||1,t=(s-cum[j])/seg;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 return out;
}
function trkRad(q,k,open){ // local radius of curvature (circle through i-k, i, i+k)
 const n=q.length,R=new Array(n);
 for(let i=0;i<n;i++){
  const a=open?q[Math.max(0,i-k)]:q[(i-k+n)%n],b=q[i],c=open?q[Math.min(n-1,i+k)]:q[(i+k)%n];
  const ab=Math.hypot(b[0]-a[0],b[1]-a[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]),ac=Math.hypot(c[0]-a[0],c[1]-a[1]);
  const cr=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
  R[i]=(cr<1e-9||ab<1e-9||bc<1e-9)?1e9:ab*bc*ac/(2*cr);}
 return R;
}
export function trkLen(q,open){let s=0;const L=open?q.length-1:q.length;for(let i=0;i<L;i++){const a=q[i],b=q[(i+1)%q.length];s+=Math.hypot(b[0]-a[0],b[1]-a[1]);}return s;}
function trkSmooth(q,open){const n=q.length,r=new Array(n);for(let i=0;i<n;i++){if(open&&(i===0||i===n-1)){r[i]=q[i];continue;}const a=q[(i-1+n)%n],b=q[i],c=q[(i+1)%n];r[i]=[(a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4];}return r;}
export function genTrack(raw,o){
 o=Object.assign({width:200,size:60,minR:150,smooth:4,reverse:false,start:0,open:false,branches:[]},o||{});
 const open=!!o.open,warn=[];let p=[];
 for(const q of raw||[]){const x=+q[0],y=+q[1];if(isFinite(x)&&isFinite(y)&&(!p.length||Math.hypot(x-p[p.length-1][0],y-p[p.length-1][1])>1e-6))p.push([x,y]);}
 if(!open&&p.length>2&&Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<1e-6)p.pop();
 if(p.length<(open?2:4))return {ok:false,err:open?'A stage needs at least a start and a finish point.':'Draw or import a loop with at least 4 points.'};
 if(o.reverse)p.reverse();
 const brRaw=(o.branches||[]).map(b=>(b||[]).map(q=>[+q[0],+q[1]]).filter(q=>isFinite(q[0])&&isFinite(q[1]))).filter(b=>b.length>=2);
 let x0=1e18,x1=-1e18,y0=1e18,y1=-1e18;p.concat(...brRaw).forEach(q=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
 const bw=Math.max(x1-x0,1e-6),bh=Math.max(y1-y0,1e-6);
 if(Math.max(bw,bh)<1e-3)return {ok:false,err:'The points are all in one place.'};
 const rawLen=trkLen(p,open);
 if(!open){const gap=Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1]);if(gap>0.2*rawLen)warn.push('The end of your line is far from the start, so it is joined with a straight. Draw a closed loop, or switch the track type to Stage (A to B).');}
 const sFit=Math.min((TRK.MAXW-2*TRK.PAD)/bw,(TRK.MAXH-2*TRK.PAD)/bh),s=sFit*clamp(o.size,10,100)/100;
 const ww=Math.round(clamp(bw*s+2*TRK.PAD,TRK.MINW,TRK.MAXW)),wh=Math.round(clamp(bh*s+2*TRK.PAD,TRK.MINH,TRK.MAXH));
 const cx=(x0+x1)/2,cy=(y0+y1)/2,W=a=>[(a[0]-cx)*s+ww/2,(a[1]-cy)*s+wh/2];
 let q=p.map(W);const D=20;q=trkRes(q,D,open);
 if(open&&trkLen(q,true)<300)return {ok:false,err:'The stage is too short. Make it longer or raise the track size.'};
 const passes=Math.round(Math.pow(clamp(o.smooth,0,10),2)*0.5);
 for(let it=0;it<passes;it++)q=trkSmooth(q,open);
 q=trkRes(q,D,open);
 // corner relaxation: smooth only where the radius is below the minimum
 const len0=trkLen(q,open),minR=Math.max(40,o.minR);let relaxed=false;
 for(let it=0;it<500;it++){
  const n=q.length,R=trkRad(q,2,open),w=new Float32Array(n);let any=false;
  for(let i=0;i<n;i++)if(R[i]<minR*0.97){any=true;for(let j=-4;j<=4;j++){let k=i+j;if(open){if(k<0||k>=n)continue;}else k=(k+n)%n;w[k]=Math.max(w[k],1-Math.abs(j)/5);}}
  if(!any)break;relaxed=true;
  const r=new Array(n);
  for(let i=0;i<n;i++){if(open&&(i===0||i===n-1)){r[i]=q[i];continue;}const a=q[(i-1+n)%n],b=q[i],c=q[(i+1)%n],k=0.5*w[i];r[i]=[b[0]+((a[0]+c[0])/2-b[0])*k,b[1]+((a[1]+c[1])/2-b[1])*k];}
  q=r;if(it%40===39)q=trkRes(q,D,open);
  if(trkLen(q,open)<len0*0.82){warn.push('Corner smoothing hit its limit. Lower the minimum corner radius or draw wider turns.');break;}
 }
 q=trkRes(q,D,open);
 let n=q.length;
 if(!open){ // straightest stretch -> start/finish line
  const Rg=trkRad(q,2),kap=Rg.map(r=>1/r),win=Math.max(6,Math.round(700/D));
  let best=1e18,bi=0;for(let i=0;i<n;i++){let sum=0;for(let j=0;j<win;j++)sum+=kap[(i+j)%n];if(sum<best){best=sum;bi=i;}}
  const si=(bi+Math.round(win*0.25)+Math.round((clamp(o.start,0,100)/100)*n))%n;
  q=q.slice(si).concat(q.slice(0,si));
 }
 const ctrl=trkRes(q,40,open).map(a=>[Math.round(a[0]),Math.round(a[1])]);
 const pts=open?splineOpen(ctrl):spline(ctrl);n=pts.length;
 const R2=trkRad(pts,4,open);let mr=1e9;for(const r of R2)mr=Math.min(mr,r);
 const len=trkLen(pts,open);
 if(mr<minR*0.9)warn.push('Tightest corner is about '+Math.round(mr)+' units, below your minimum of '+Math.round(minR)+'. It will be a hairpin.');
 if(mr<o.width*0.5)warn.push('Some corners are tighter than half the road width. Expect hairpins and kerb overlap.');
 // does the road come close to itself?
 let near=1e18,cross=0;const st=Math.max(1,Math.round(n/700)),pp=[];for(let i=0;i<n;i+=st)pp.push(pts[i]);
 const m=pp.length,sep=Math.max(8,Math.round(m*0.04));
 for(let i=0;i<m;i++)for(let j=i+sep;j<m;j++){if(!open&&m-(j-i)<sep)continue;
  const d=Math.hypot(pp[i][0]-pp[j][0],pp[i][1]-pp[j][1]);if(d<near)near=d;}
 const segN=open?m-1:m;
 for(let i=0;i<segN;i++)for(let j=i+2;j<segN;j++){if(!open&&i===0&&j===m-1)continue;
  const a=pp[i],b=pp[(i+1)%m],c=pp[j],d=pp[(j+1)%m];
  const cc=(P,Q,Rr)=>(Rr[1]-P[1])*(Q[0]-P[0])-(Q[1]-P[1])*(Rr[0]-P[0]);
  if(cc(a,c,d)*cc(b,c,d)<0&&cc(a,b,c)*cc(a,b,d)<0)cross++;}
 if(cross>0)warn.push('The track crosses itself '+cross+' time'+(cross>1?'s':'')+'. It is drivable (it becomes a flat crossroads) but can be confusing.');
 else if(near<o.width*1.05)warn.push('Two parts of the road overlap or touch (closest centre-lines are '+Math.round(near)+' units apart). Lower the size or width, or spread the line out.');
 else if(near<o.width+120)warn.push('Two parts of the road run very close together ('+Math.round(near)+' units between centre-lines). Scenery and barriers are skipped there.');
 if(len<2500)warn.push('Very short '+(open?'stage':'lap')+' (about '+Math.round(len)+' units). Increase the size.');
 // extra routes (shortcuts / alternates): ends snap onto the finished main road
 const branches=[];let bn=0;
 for(const br of brRaw){bn++;
  let b=br.map(W);
  const snap=pt=>{let bd=1e18,bp=pt;for(const c of pts){const d=(c[0]-pt[0])*(c[0]-pt[0])+(c[1]-pt[1])*(c[1]-pt[1]);if(d<bd){bd=d;bp=c;}}return {p:[bp[0],bp[1]],d:Math.sqrt(bd)};};
  const s0=snap(b[0]),s1=snap(b[b.length-1]);
  if(s0.d>o.width*1.5||s1.d>o.width*1.5)warn.push('Route '+bn+' did not start and end on the main road, so its ends were joined to the nearest point.');
  b[0]=s0.p;b[b.length-1]=s1.p;
  if(Math.hypot(s0.p[0]-s1.p[0],s0.p[1]-s1.p[1])<o.width*1.2){warn.push('Route '+bn+' starts and ends in the same place, so it was skipped.');continue;}
  b=trkRes(b,D,true);
  const bp=Math.max(1,Math.round(passes*0.6));for(let it=0;it<bp;it++)b=trkSmooth(b,true);
  const bc=trkRes(b,40,true).map(a=>[Math.round(a[0]),Math.round(a[1])]);
  const bR=trkRad(splineOpen(bc),4,true);let bmr=1e9;for(let i=6;i<bR.length-6;i++)bmr=Math.min(bmr,bR[i]);
  if(bmr<o.width*0.5)warn.push('Route '+bn+' has a very tight corner (about '+Math.round(bmr)+').');
  branches.push(bc);
 }
 return {ok:true,ctrl,ww,wh,len,minR:mr,near:near,cross,warn,relaxed,map:{cx,cy,s},open,branches};
}
export function trackDefFrom(spec,g){
 return {name:spec.name||'Custom track',desc:spec.desc||'',stars:clamp(spec.stars|0,1,3),width:clamp(spec.width||200,100,360),theme:TRACK_THEMES[spec.theme]?spec.theme:'fair',ctrl:g.ctrl,ww:g.ww,wh:g.wh,custom:!!spec.custom,open:!!g.open,branches:g.branches||[],info:{len:g.len,minR:g.minR},map:g.map,surf:(spec.opts&&spec.opts.surf)||(spec.theme==='dirt'?'dirt':'asphalt'),jumps:spec.opts&&spec.opts.jumps,jmp:Array.isArray(spec.jmp)?spec.jmp:[],hm:spec.hm||null};
}
export function registerCustom(sim,id,spec){
 const g=genTrack(spec.raw,Object.assign({},spec.opts,{branches:spec.branches||[]}));if(!g.ok)return g;
 sim.TRACK_DEFS[id]=trackDefFrom(Object.assign({},spec,{width:spec.opts.width,custom:true}),g);
 return g;
}
