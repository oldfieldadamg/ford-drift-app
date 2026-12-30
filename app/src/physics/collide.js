// Hits: barriers, scenery and other cars.
import { CAR } from './car-data.js';
import { engBurst, shakeView, toast } from './events.js';
import { v28PropsStep } from './props.js';
import { v34Rec } from './rollover.js';
import { grinds } from './scrape.js';
import { givesWay } from './smash.js';
import { hang } from './standing.js';
import { trackQuery } from './track.js';
import { clamp } from './util.js';

export function v27ColFinish(sim,T,R){
 if(!R)return;const concrete=new Set(R.concrete),hw=T.width/2,L=[],C=150,G=new Map(),onRoad=(x,z,r)=>!T.survey&&trackQuery(sim,T,x,z).d<hw+r; // walls of a measured track stand where they are, also between two parts of the road
 const add=(o,r)=>{const i0=Math.floor((o.x-r)/C),i1=Math.floor((o.x+r)/C),j0=Math.floor((o.z-r)/C),j1=Math.floor((o.z+r)/C);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;let a=G.get(k);if(!a){a=[];G.set(k,a);}a.push(o);}};
 const row=hang(sim,T,R,L,add);
 for(const [n,b] of R.b.entries()){const [x,z,hx,hz,ry]=b;if(row.slices(n,b,concrete.has(n))||hx>600||hz>600)continue;const o={t:1,x,z,hx,hz,c:Math.cos(ry),s:Math.sin(ry),concrete:concrete.has(n)},r=Math.hypot(hx,hz);
  if(Math.min(hx,hz)<60&&onRoad(x,z,sim.as48?2:-2))continue;L.push(o);add(o,r);row.box(n,o);} // rails in tight hairpins are straight, so their middle is right at the edge of the road: v4.8 let cars through
 for(const [n,c] of R.c.entries()){const [x,z,r]=c;if(onRoad(x,z,2))continue;const o={t:0,x,z,r};L.push(o);add(o,r);row.round(n,o);}
 for(const [n,[x,z,r]] of (R.trunks||[]).entries()){const o={t:0,x,z,r,tree:true};L.push(o);add(o,r);row.trunk(n,o);} // trees beside mountain roads
 row.rest();
 T.colL=L;T.colG=G;T.colC=C;
}
export function v27Contact(o,px,py,r){ // -> [nx,ny,pen] pushing the point out of the collider, or null
 if(o.t===0){const dx=px-o.x,dy=py-o.z,d=Math.hypot(dx,dy),pen=o.r+r-d;if(pen<=0)return null;return d>1e-3?[dx/d,dy/d,pen]:[1,0,pen];}
 const dx=px-o.x,dz=py-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c; // box local coordinates (see MeshB.box)
 const qx=clamp(lx,-o.hx,o.hx),qz=clamp(lz,-o.hz,o.hz);let nlx,nlz,pen;
 if(qx===lx&&qz===lz){const ex=o.hx-Math.abs(lx),ez=o.hz-Math.abs(lz);if(ex<ez){nlx=Math.sign(lx)||1;nlz=0;pen=ex+r;}else{nlx=0;nlz=Math.sign(lz)||1;pen=ez+r;}}
 else{const ddx=lx-qx,ddz=lz-qz,d=Math.hypot(ddx,ddz);pen=r-d;if(pen<=0)return null;nlx=ddx/d;nlz=ddz/d;}
 return [nlx*o.c+nlz*o.s,-nlx*o.s+nlz*o.c,pen];
}
export function v27Circles(o){const car=o.car||CAR,L=car.len||52,W=car.wid||22,ca=Math.cos(o.a),sa=Math.sin(o.a),r=W*0.5;return [-0.33,0,0.33].map(f=>[o.x+ca*L*f,o.y+sa*L*f,r,ca*L*f,sa*L*f]);}
const RUB=0.35; // friction of a car's side on a rail, wall or tree. Crash tests of real railings: up to 0.25 is good, up to 0.35 fair (AASHTO guide)
function v27Impulse(o,nx,ny,rx,ry,e,player,as48,scrapes){ // rigid-body bounce for a car at offset (rx,ry) from its centre
 const av=o.av||0,pvx=o.vx-av*ry,pvy=o.vy+av*rx,vn=pvx*nx+pvy*ny,vx0=o.vx,vy0=o.vy;if(vn>=0)return 0;
 const L=(o.car&&o.car.len)||52,W=(o.car&&o.car.wid)||22,I=(L*L+W*W)/12,rn=rx*ny-ry*nx,j=-(1+e)*vn/(1+rn*rn/I);
 o.vx+=j*nx;o.vy+=j*ny;o.av=av+rn*j/I*(player?1:0.5);
 const tx=-ny,ty=nx,vt=o.vx*tx+o.vy*ty,rub=as48?vt*0.18:Math.sign(vt)*Math.min(Math.abs(vt)*0.18,RUB*j);o.vx-=tx*rub;o.vy-=ty*rub; // the harder it is pressed on, the more it slows. v4.8 took 18% in every step, however light the touch: walls held a car like glue
 if(scrapes)grinds(o,Math.abs(rub*vt),o.x+rx-nx*scrapes,o.y+ry-ny*scrapes,5,tx*vt,ty*vt,nx,ny); // a concrete barrier, for the sparks
 v34Rec(o,o.vx-vx0,o.vy-vy0);
 return -vn;
}
/** Keeps the hardest hit of this step, with the car as it was just before, for the damage (../damage/). thing: collider, more: { other, kg, moves }, see hits.js there. */
export function strike(o,[vx,vy,av],nx,ny,rx,ry,thing,more){const [mx,my]=more?.moves||[0,0],speed=-((vx-mx-av*ry)*nx+(vy-my+av*rx)*ny);if(speed>22&&!(o.struck?.speed>=speed))o.struck={x:o.x,y:o.y,a:o.a,vx,vy,av,nx,ny,speed,thing,...more};}
export function tellStruck(sim,c){if(c.struck){sim.env.emit('struck',c.struck);c.struck=undefined;}}
export function v27HitFx(sim,c,imp,player){
 sim.env.emit('hit',{impact:imp,player});if(player)tellStruck(sim,c);if(imp<70)return;const now=sim.env.now();if(player)c.lastHitT=c.tt;
 if(player){shakeView(sim,(imp-110)/340); // from 24 mph straight into something
  if(now-sim.lastHit>250){sim.lastHit=now;try{engBurst(sim,180+sim.env.random()*80,0.7,0.18+Math.min(0.25,imp/1500),Math.min(1.2,imp/260));engBurst(sim,900,1.2,0.08,Math.min(0.6,imp/500));}catch(e){}}
  if(imp>170&&c.chain>0&&!c.noScore){toast(sim,'CHAIN LOST - CRASH','#ff4b2b');c.chain=0;c.chainT=0;c.mult=1;c.grace=0;}}
}
export function v27Static(o,T,player,as48){
 if(!T.colG)return 0;let worst=0;const C=T.colC,was=player&&!as48&&[o.vx,o.vy,o.av||0];
 for(const [px,py,r,rx,ry] of v27Circles(o)){
  const a=T.colG.get(Math.floor(px/C)+','+Math.floor(py/C));if(!a)continue;
  for(const k of a){if(k.loose?.gone)continue;const h=v27Contact(k,px,py,r);if(h&&was)strike(o,was,h[0],h[1],rx,ry,k);if(!h||k.loose&&givesWay(T,k.loose,o,h,rx,ry,(o.P||{}).mass||T.mass||1900))continue;
   o.x+=h[0]*h[2];o.y+=h[1]*h[2];worst=Math.max(worst,v27Impulse(o,h[0],h[1],rx,ry,0.3,player,as48,k.concrete&&player&&!as48?r:0));}
 }
 return worst;
}
export function v27Collide(sim,c,T,dt){const imp=v27Static(c,T,true,sim.as48);if(imp)v27HitFx(sim,c,imp,true);v28PropsStep(sim,c,T,dt);tellStruck(sim,c);}
export function v27Pair(sim,A,B){ // car-to-car contact (three circles per car)
 const la=A.car||CAR,lb=B.car||CAR,far=((la.len||52)+(lb.len||52))*0.34+((la.wid||22)+(lb.wid||22))*0.51,gx=A.x-B.x,gy=A.y-B.y;if(gx*gx+gy*gy>far*far)return 0; // too far apart to touch
 const CA=v27Circles(A),CB=v27Circles(B);let worst=0;const a0=[A.vx,A.vy,A.av||0],b0=[B.vx,B.vy];
 const mA=(A.P||sim.P).mass||1900,mB=(B.P||sim.P).mass||1900;
 for(const a of CA)for(const b of CB){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),pen=a[2]+b[2]-d;if(pen<=0||d<1e-3)continue;
  const nx=dx/d,ny=dy/d,wa=mB/(mA+mB),wb=mA/(mA+mB);if(A===sim.G&&!sim.as48)strike(A,a0,-nx,-ny,a[3],a[4],null,{other:{x:B.x,y:B.y,a:B.a,len:lb.len||52,wid:lb.wid||22},moves:[a0[0]*wb+b0[0]*wa,a0[1]*wb+b0[1]*wa]});A.x-=nx*pen*wa;A.y-=ny*pen*wa;B.x+=nx*pen*wb;B.y+=ny*pen*wb;
  const rvx=B.vx-A.vx,rvy=B.vy-A.vy,vn=rvx*nx+rvy*ny;if(vn>=0)continue;const j=-(1.25)*vn;
  A.vx-=nx*j*wa;A.vy-=ny*j*wa;B.vx+=nx*j*wb;B.vy+=ny*j*wb;
  const ra=a[3]*ny-a[4]*nx,rb=b[3]*ny-b[4]*nx;A.av=(A.av||0)-ra*j*wa*0.0009;B.av=(B.av||0)+rb*j*wb*0.0009;worst=Math.max(worst,-vn);}
 if(worst){v34Rec(A,A.vx-a0[0],A.vy-a0[1]);v34Rec(B,B.vx-b0[0],B.vy-b0[1]);}
 return worst;
}
