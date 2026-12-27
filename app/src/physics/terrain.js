// Ground height: hills, jumps, mud and water.
import { onDeck } from './circuit.js';
import { logError } from './events.js';
import { trackCum } from './track.js';
import { clamp } from './util.js';

export const ONE_G=99.6; // real gravity, units/s2
/** Gravity for jumps and the suspension: real, times the setting in Settings > Developer. v4.8 had 2.5 times as much, to keep flights off its tall ramps short. */
export const jumpG=(sim)=>sim.as48?250*clamp(+sim.save.opts.jGrav||1,0.3,3):ONE_G*clamp(+sim.save.opts.airG||1,0.3,3);
/** Ramps, crests and bumps for real gravity: 0.75 s in the air at 60 mph off a table. apart: from one bump to the next. */
const GENTLE={table:{h:13.5},crest:{h:14.5},whoops:{h:3,apart:60}};
export const FEAT={table:{n:'Tabletop',len:470,h:24},crest:{n:'Crest',len:360,h:26},whoops:{n:'Whoops',len:480,h:6},mud:{n:'Mud pit',len:230,h:3,liq:'mud'},water:{n:'Water splash',len:210,h:5,liq:'water'}};
export function featH(f,u){
 if(f.ty==='table'){const Lu=130,Lt=150,Ld=190;if(u<Lu)return f.h*Math.pow(u/Lu,1.5);if(u<Lu+Lt)return f.h;return f.h*0.5*(1+Math.cos(Math.PI*clamp((u-Lu-Lt)/Ld,0,1)));}
 if(f.ty==='crest'){const s=Math.sin(Math.PI*u/f.len);return f.h*s*s;}
 if(f.ty==='whoops')return f.h*0.5*(1-Math.cos(6.28319*u/(f.apart||80)));
 if(f.ty==='mud'||f.ty==='water'){const e=Math.sin(Math.PI*clamp(u/f.len,0,1));return -f.h*e*e;} // a shallow dip: the car sinks in a little
 return 0;
}
function autoFeatures(T,dens){
 const lots=dens==='lots',gap=lots?110:220;
 const n=T.pts.length,cum=trackCum(T),sp=T.clen/(T.open?n-1:n),order=['table','crest','whoops','table','crest','table','whoops'];
 const tryK=kmax=>{const F=[];let i=Math.round(320/sp),cyc=0;const end=n-Math.round(240/sp);
  while(i<end){const ty=order[cyc%order.length],L=FEAT[ty].len,need=Math.ceil((L+260)/sp);
   let ok=i+need<end;for(let k=0;ok&&k<need;k++)if(Math.abs(T.kap[i+k])>kmax)ok=false;
   if(ok){F.push({ty,s0:cum[i]+180,len:L,h:FEAT[ty].h});cyc++;i+=need+Math.round(gap/sp);}else i++;}
  return F;};
 let F=tryK(lots?1/400:1/600);if(F.length<4)F=tryK(lots?1/260:1/400);if(F.length<2)F=tryK(1/260);
 return F;
}
export function terrainAt(T,x,y,hint){
 if(T.circuit&&T.circuit.deck){const on=onDeck(T,x,y,hint),low=on.part<1||on.h===undefined?elevAt(T,x,y):0,e=on.h===undefined?low:low*(1-on.part)+on.h*on.part;return {h:e,i:on.i,f:0,e};}
 const F=T.feat,el=T.elev?elevAt(T,x,y):0;hint=hint|0;if(!F||!F.length)return {h:el,i:hint,f:0,e:el};
 const P=T.pts,n=P.length;let bi=hint,bd=1e18;
 const loc=k=>{const j=T.open?clamp(k,0,n-1):((k%n)+n)%n,dx=P[j][0]-x,dy=P[j][1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=j;}};
 for(let k=-30;k<=30;k++)loc(hint+k);
 if(bd>40000){bd=1e18;for(let k=0;k<n;k++)loc(k);}
 const t=T.tan[bi],nr=T.nrm[bi],dx=x-P[bi][0],dy=y-P[bi][1],lat=dx*nr[0]+dy*nr[1],hw=T.width/2;
 if(Math.abs(lat)>hw+30)return {h:el,i:bi,f:0,e:el};
 const cum=trackCum(T),L=T.clen,s=cum[bi]+dx*t[0]+dy*t[1];
 for(const f of F){let u=s-f.s0;if(!T.open){if(u<-L/2)u+=L;else if(u>L/2)u-=L;}
  if(u>=0&&u<f.len){const fh=featH(f,u)*clamp((hw+30-Math.abs(lat))/30,0,1);return {h:el+fh,i:bi,f:fh,e:el,ty:Math.abs(lat)<hw+10?f.ty:null};}}
 return {h:el,i:bi,f:0,e:el};
}
export const HMB={W:90,H:60,CW:900,CH:600,MAX:260};
export function hmSample(hm,rx,ry){ // heightmap in its own (raw / canvas) coordinates, bilinear, fading to 0 outside its rectangle
 const fx=(rx-hm.x0)/(hm.x1-hm.x0)*(hm.w-1),fy=(ry-hm.y0)/(hm.y1-hm.y0)*(hm.h-1);
 const cx=clamp(fx,0,hm.w-1),cy=clamp(fy,0,hm.h-1),out=Math.hypot(fx-cx,fy-cy),fade=clamp(1-out/10,0,1);if(fade<=0)return 0;
 const x0=Math.min(hm.w-2,Math.floor(cx)),y0=Math.min(hm.h-2,Math.floor(cy)),tx=cx-x0,ty=cy-y0,d=hm.d,W=hm.w;
 const a=d[y0*W+x0],b=d[y0*W+x0+1],c=d[(y0+1)*W+x0],e=d[(y0+1)*W+x0+1];
 return ((a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+e*tx)*ty)*fade;
}
function hmHasData(hm){return !!(hm&&hm.d&&hm.d.length&&hm.d.some(v=>Math.abs(v)>0.5));}
export function sanitizeHM(h){
 if(!h||typeof h!=='object')return null;const w=h.w|0,hh=h.h|0;
 if(w<2||hh<2||w>200||hh>200||!Array.isArray(h.d)||h.d.length!==w*hh)return null;
 const r={w,h:hh,x0:isFinite(+h.x0)?+h.x0:0,y0:isFinite(+h.y0)?+h.y0:0,x1:isFinite(+h.x1)?+h.x1:HMB.CW,y1:isFinite(+h.y1)?+h.y1:HMB.CH,d:h.d.map(v=>clamp(+v||0,-HMB.MAX,HMB.MAX))};
 return hmHasData(r)?r:null;
}
/** Height of a road beside point i of its middle line, on the way to the point before or after it. v4.8 took the height of the nearest point: on a slope a flight of steps, 1 m long and up to 13 cm high, which shook car and camera. */
export function roadHeight(P,eh,i,x,z,open){
 const n=P.length;let best=Infinity,h=eh[i];
 for(const a of [i-1,i]){
  if(open&&(a<0||a>=n-1))continue;
  const j=(a+n)%n,k=(j+1)%n,ux=P[k][0]-P[j][0],uz=P[k][1]-P[j][1],t=clamp(((x-P[j][0])*ux+(z-P[j][1])*uz)/(ux*ux+uz*uz||1),0,1),d=(P[j][0]+ux*t-x)**2+(P[j][1]+uz*t-z)**2;
  if(d<best){best=d;h=eh[j]+(eh[k]-eh[j])*t;}
 }
 return h;
}
/** steps: with v4.8's steps in the road, for the recordings. */
export function prepElev(T,steps){
 const hm=T.hm,mp=T.map;if(!hmHasData(hm)||!mp)return null;
 const raw=(x,z)=>hmSample(hm,(x-T.ww/2)/mp.s+mp.cx,(z-T.wh/2)/mp.s+mp.cy);
 const roads=[T].concat(T.br||[]),hw=T.width/2,B0=hw+100,B1=hw+240,CS=80,hash=new Map();
 roads.forEach(R=>{const n=R.pts.length,eh=new Float32Array(n),h0=R.pts.map(p=>raw(p[0],p[1]));
  for(let i=0;i<n;i++){let s=0,c=0;for(let k=-8;k<=8;k++){let j=i+k;if(R.open)j=clamp(j,0,n-1);else j=((j%n)+n)%n;const wk=9-Math.abs(k);s+=h0[j]*wk;c+=wk;}eh[i]=s/c;}
  R.eh=eh;R.pts.forEach((p,i)=>{const k=Math.floor(p[0]/CS)+','+Math.floor(p[1]/CS);let a=hash.get(k);if(!a)hash.set(k,a=[]);a.push(p[0],p[1],R,i);});});
 const G=16,M=420,gx0=-M,gz0=-M,nx=Math.ceil((T.ww+2*M)/G)+1,nz=Math.ceil((T.wh+2*M)/G)+1,g=new Float32Array(nx*nz),cr=Math.ceil(B1/CS);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=gx0+i*G,z=gz0+j*G,hx=Math.floor(x/CS),hz=Math.floor(z/CS);let bd=B1*B1,road=null,at=0;
  for(let a=-cr;a<=cr;a++)for(let b=-cr;b<=cr;b++){const L=hash.get((hx+a)+','+(hz+b));if(!L)continue;
   for(let q=0;q<L.length;q+=4){const dx=L[q]-x,dz=L[q+1]-z,d=dx*dx+dz*dz;if(d<bd){bd=d;road=L[q+2];at=L[q+3];}}}
  const r=raw(x,z);if(!road){g[j*nx+i]=r;continue;}
  const bh=steps?road.eh[at]:roadHeight(road.pts,road.eh,at,x,z,road.open),d=Math.sqrt(bd),t=clamp((d-B0)/(B1-B0),0,1),s=t*t*(3-2*t);g[j*nx+i]=bh+(r-bh)*s;
 }
 return {g,nx,nz,x0:gx0,z0:gz0,G,raw};
}
export function elevAt(T,x,z){
 const E=T.elev;if(!E)return 0;if(E.f)return E.f(x,z);
 const fx=(x-E.x0)/E.G,fz=(z-E.z0)/E.G;
 if(fx<0||fz<0||fx>=E.nx-1||fz>=E.nz-1)return E.raw(x,z);
 const i=Math.floor(fx),j=Math.floor(fz),tx=fx-i,tz=fz-j,g=E.g,W=E.nx,k=j*W+i;
 return (g[k]*(1-tx)+g[k+1]*tx)*(1-tz)+(g[k+W]*(1-tx)+g[k+W+1]*tx)*tz;
}
export function trackFeatures(sim,T){
 const dens=T.jumps||(T.surf==='dirt'?'some':'none');
 if(T.plan)return T.plan.map(f=>({len:FEAT[f.ty].len,h:FEAT[f.ty].h,...GENTLE[f.ty],...f})); // a track that says where everything is
 let F=dens==='none'?[]:autoFeatures(T,dens);
 if(Array.isArray(T.jmp)&&T.jmp.length&&T.map){
  const cum=trackCum(T),m=T.map,n=T.pts.length;
  T.jmp.forEach(j=>{if(!FEAT[j.ty]||!Array.isArray(j.p))return;
   const wx=(j.p[0]-m.cx)*m.s+T.ww/2,wz=(j.p[1]-m.cy)*m.s+T.wh/2;let bi=0,bd=1e18;
   for(let i=0;i<n;i++){const dx=T.pts[i][0]-wx,dz=T.pts[i][1]-wz,d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i;}}
   const L=FEAT[j.ty].len,s0=cum[bi]-L/2;
   F=F.filter(f=>Math.abs((f.s0+f.len/2)-(s0+L/2))>(f.len+L)/2+60);
   F.push({ty:j.ty,s0:T.open?clamp(s0,40,T.clen-L-40):s0,len:L,h:FEAT[j.ty].h,manual:true});});
 }
 F.sort((a,b)=>a.s0-b.s0);
 // the built-in off-road park gets one mud pit and one water splash in its two longest clear gaps
 try{if(T===sim.TRACK_DEFS.offroad&&!T.noLiquids&&F.length>=2){trackCum(T);const L=T.clen,g=[];
  for(let i=0;i<F.length;i++){const a=F[i],b=F[(i+1)%F.length],st=a.s0+a.len+90,en=(i+1<F.length?b.s0:b.s0+L)-90;if(en-st>280)g.push([en-st,st]);}
  g.sort((a,b)=>b[0]-a[0]);['mud','water'].forEach((ty,k)=>{if(!g[k])return;const len=FEAT[ty].len,s0=(g[k][1]+g[k][0]/2-len/2)%L;F.push({ty,s0,len,h:FEAT[ty].h,auto:true});});
  F.sort((a,b)=>a.s0-b.s0);}}catch(e){logError(sim,e);}
 if(!sim.as48)for(const f of F)Object.assign(f,GENTLE[f.ty]);
 return F;
}
export function badlandsHM(){
 const w=48,h=40,x0=-500,y0=-400,x1=2700,y1=2350,d=[];
 const bumps=[[1100,1200,520,95],[300,600,420,70],[1900,400,380,-45],[2100,1500,460,80],[600,1700,360,-40],[1500,300,300,55]];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(x1-x0)*i/(w-1),y=y0+(y1-y0)*j/(h-1);let v=0;
  bumps.forEach(([bx,by,r,a])=>{const q=((x-bx)**2+(y-by)**2)/(r*r);v+=a*Math.exp(-q);});d.push(Math.round(v));}
 return {w,h,x0,y0,x1,y1,d};
}
export function v48Pop(P){ // long-travel suspension (trucks/SUVs with real off-road ability) springs the body up off a lip
 const off=clamp(((P.dirtK!=null?P.dirtK:P.offroad)-0.45)/0.45,0,1),soft=clamp(((P.bodyK||1)-1)/1.2,0,1);return 1+0.42*off*soft;}
export const V48_LIQ={mud:{grip:0.6,k0:0.45,k1:0.001,col:[.27,.19,.11],spray:[.32,.23,.14]},water:{grip:0.75,k0:0.15,k1:0.003,col:[.17,.32,.4],spray:[.82,.88,.95]}};
export function v48LiqStep(sim,c,T,dt){ // drag and spray in mud and water (player and bots)
 if(!T||!T.feat||!T.feat.some(f=>FEAT[f.ty]&&FEAT[f.ty].liq))return;
 const one=(o,isP,dk)=>{let ty=o.liq;if(!isP){const q=terrainAt(T,o.x,o.y,o.gi||o.i||0);ty=(FEAT[q.ty]||{}).liq||null;}if(!ty||o.air)return;
  const L=V48_LIQ[ty],sp=Math.hypot(o.vx,o.vy),k=(L.k0+L.k1*sp)*(ty==='mud'?(1.3-0.6*dk):(1.2-0.5*dk)),f=Math.exp(-Math.max(0,k)*dt);o.vx*=f;o.vy*=f;
  if(isP&&c.parts&&sp>40){const n=Math.min(4,Math.round(sp/120+sim.env.random()));for(let i=0;i<n&&c.parts.length<420;i++){const a=sim.env.random()*6.283;
   c.parts.push({x:o.x+(sim.env.random()-.5)*30,y:o.y+(sim.env.random()-.5)*30,h:(o.z||0)+3,vx:o.vx*0.25+Math.cos(a)*sp*0.25,vy:o.vy*0.25+Math.sin(a)*sp*0.25,vh:12+sim.env.random()*sp*0.08,l:0,m:.6+sim.env.random()*.5,r:(ty==='water'?7:5)+sim.env.random()*6,c:L.spray,a:ty==='water'?0.8:1});}}};
 one(c,true,clamp(sim.P.dirtK!=null?sim.P.dirtK:sim.P.offroad,0,1));
 if(c.bots)for(const b of c.bots)one(b,false,clamp(b.P&&b.P.offroad||0,0,1));
}
