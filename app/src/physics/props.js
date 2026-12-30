// Things that can be knocked over: signs, tyre stacks, hay bales, flags.
import { strike, v27Circles, v27Contact, v27HitFx } from './collide.js';
import { givesWay, standAgain, wreck } from './smash.js';
import { ONE_G, elevAt } from './terrain.js';
import { v30WallHit } from './touge.js';
import { trackQuery, v27Idx, v27Spc } from './track.js';
import { mulberry } from './util.js';

const M=10.17; // units in a metre

const PROP_T={
 cone:{r:3.8,m:4,tip:1,h:3.6,e:0.5,fr:2.2,mu:0.5},
 drum:{r:5.2,m:30,tip:1,h:5.2,e:0.4,fr:2.6,mu:0.35},
 tyre:{r:7.2,m:160,tip:0,h:0,e:0.25,fr:5,mu:0.8,hx:7.2,hz:7.2,tall:9.9,snap:5,parts:[1,3,1],tone:130},
 water:{r:6.8,m:240,tip:0,h:0,e:0.2,fr:6,mu:0.6,hx:6.5,hz:2.9,tall:8,snap:13,parts:[3,2,1],tone:200}
};
function v28PropList(sim,T){
 if(T._props)return T._props;const out=(T.padCones||[]).map(([x,y])=>({t:'cone',x,y,ry:0}));if(T.pad){T._props=out;return out;}
 const n=T.pts.length,hw=T.width/2,spc=v27Spc(T),rnd=mulberry(9173+n*31),R=Math.round;
 const free=(x,y,r)=>{const tq=trackQuery(sim,T,x,y);if(tq.d<hw+r+3)return false;
  if(T.elev&&T.elev.eh&&Math.abs(elevAt(T,x,y)-T.elev.eh[tq.mi])>8)return false; // mountain roads: only where the ground is level with the road
  if(T._walls&&v30WallHit(T,x,0,y))return false;
  if(T.colG){const a=T.colG.get(Math.floor(x/T.colC)+','+Math.floor(y/T.colC));if(a)for(const k of a)if(v27Contact(k,x,y,r+4))return false;}
  for(const p of out)if((p.x-x)**2+(p.y-y)**2<(PROP_T[p.t].r+r+3)**2)return false;
  for(const q of (T._cap||[]))if((q.x-x)**2+(q.y-y)**2<(Math.max(q.D.hx,q.D.hz)+r+4)**2)return false;return true;};
 const put=(t,i,off,jit,apex)=>{if((T.theme==='touge'||T.survey)&&t!=='cone'||T.cruise)return; // a public mountain road: no tyre walls or drums, just cones; a measured track has its own walls
 const p=T.pts[v27Idx(T,i)],nn=T.nrm[v27Idx(T,i)],tt=T.tan[v27Idx(T,i)],x=p[0]+nn[0]*off+tt[0]*(jit||0),y=p[1]+nn[1]*off+tt[1]*(jit||0);
  if(free(x,y,PROP_T[t].r))out.push({t,x,y,ry:Math.atan2(tt[1],tt[0])+(t==='water'?0:rnd()*6.28),...(apex&&{apex})});};
 // the start-straight cones become movable objects too
 (T.cones||[]).forEach(p=>{if(free(p[0],p[1],3.8))out.push({t:'cone',x:p[0],y:p[1],ry:0});});
 // corners: cones on the inside at the apex, a tyre wall or drums on the outside of the exit
 const lim=T.open?n-12:n;let last=-1e9;
 for(let i=8;i<lim;i++){const k=Math.abs(T.kap[i]);if(k<1/700)continue;
  const pk=Math.abs(T.kap[v27Idx(T,i-1)]),nk=Math.abs(T.kap[v27Idx(T,i+1)]);if(k<pk||k<nk||i-last<R(500/spc))continue;last=i;
  const s=Math.sign(T.kap[i]);
  for(let q=-1;q<=1;q++)put('cone',i+R(q*38/spc),s*(hw+12),0,true);
  const heavy=rnd()<0.55?'tyre':'water',ex=i+R(90/spc);
  for(let q=0;q<(heavy==='tyre'?4:3);q++)put(heavy,ex+R(q*(heavy==='tyre'?15:14)/spc),-s*(hw+44));
  if(rnd()<0.5)put('drum',ex+R(80/spc),-s*(hw+30));}
 // straights: drum pairs now and then
 let acc=0;for(let i=10;i<lim;i+=2){acc+=spc*2;if(acc<1100||Math.abs(T.kap[i])>1/1600)continue;acc=0;const s=rnd()<0.5?1:-1;put('drum',i,s*(hw+26));put('drum',i+R(12/spc),s*(hw+30));}
 T._props=out.slice(0,160);return T._props;
}
/** The same with the cones of a judged drift course in place of those at every apex: one at each inner clip, one at either end of an outside zone, and 3, 2, 1 on the way to a run's start line. */
function judgedProps(sim,T,{line:L,zones,runs}){
 if(T._judgedProps)return T._judgedProps;
 const out=v28PropList(sim,T).filter(p=>!p.apex),cone=(q,side,aside)=>{const i=L.id(Math.round(q)),off=side>0?L.edges.hi[i]+aside:L.edges.lo[i]-aside,x=T.pts[i][0]+T.nrm[i][0]*off,y=T.pts[i][1]+T.nrm[i][1]*off;
  if(!T.colG||![0,-1,1].some(a=>[0,-1,1].some(b=>(T.colG.get((Math.floor(x/T.colC)+a)+','+(Math.floor(y/T.colC)+b))||[]).some(k=>v27Contact(k,x,y,7)))))if(!(T._walls&&v30WallHit(T,x,0,y))&&!out.some(p=>(p.x-x)**2+(p.y-y)**2<64))out.push({t:'cone',x,y,ry:q});};
 for(const z of zones)if(z.kind==='o'){cone(z.a,z.side,7);cone(z.b,z.side,7);}else cone((z.a+z.b)/2,z.side,z.kind==='i'?5:8);
 for(const r of runs)for(const k of [3,2,1]){const q=r.a-k*13*M/L.spc,side=-(r.zones[0]?.side||1);if(!T.open||q>4)for(let j=0;j<k;j++)cone(q-j*1.1*M/L.spc,side,9);}
 return T._judgedProps=out;
}
export function v28Start(sim,c,T){
 c.props=[];
 if(sim.save.opts.props!==false&&!T.pad){c.props=(c.judged?judgedProps(sim,T,c.judged.layout):v28PropList(sim,T).filter(p=>c.plain?p.t!=='cone':sim.as48||!p.apex||c.gm!=='drift'||sim.save.opts.zones!==false)).map(p=>v28Inst(PROP_T[p.t],p.t,p.x,p.y,p.ry,0));c.cones=[];}
 if(T._cap)T._cap.forEach(q=>c.props.push(v28Inst(q.D,'cap',q.x,q.y,0,q.yb)));
 if(!sim.as48){standAgain(T,c);T.mass=sim.P.mass;}
}
function v28Inst(D,t,x,y,ry,yb){return {D,t,x,y,vx:0,vy:0,ry,yb,w:0,tilt:0,tv:0,dir:0,spin:0,hit:false,fallen:false};}
function v28Box(p){const D=p.D,a=p.yb;return {t:1,x:p.x,z:p.y,hx:D.hx,hz:D.hz,c:Math.cos(a),s:Math.sin(a)};}
function v28Tip(p,dir,v){const D=p.D;if(!D.tip||p.tilt>0.02)return;p.tv=Math.max(p.tv,(D.t0||1.5)+v*0.02);p.dir=dir;
 if(D.shape==='b'){const a=p.yb,lx=Math.cos(dir)*Math.cos(a)-Math.sin(dir)*Math.sin(a),lz=Math.cos(dir)*Math.sin(a)+Math.sin(dir)*Math.cos(a);p.piv=Math.abs(lx)*D.hx+Math.abs(lz)*D.hz;}}
function v28HitCar(sim,o,p,player,c,T){ // one car (player or bot) against one object
 const D=p.D,mc=(o.P||sim.P).mass||1900;let worst=0;if(p.fallen)return 0;
 const box=D.shape==='b'?v28Box(p):null;
 for(const [px,py,r,rx,ry] of v27Circles(o)){
  let nx,ny,pen,cx,cy;
  if(box){const h=v27Contact(box,px,py,r);if(!h)continue;nx=-h[0];ny=-h[1];pen=h[2];cx=px-h[0]*r;cy=py-h[1]*r;} // normal points from the car into the object
  else{const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);pen=r+D.r-d;if(pen<=0)continue;nx=d>1e-3?dx/d:1;ny=d>1e-3?dy/d:0;cx=px+nx*r;cy=py+ny*r;}
  const wp=mc/(mc+D.m),wc=D.m/(mc+D.m);p.x+=nx*pen*wp;p.y+=ny*pen*wp;o.x-=nx*pen*wc;o.y-=ny*pen*wc;
  const ox=cx-p.x,oy=cy-p.y,om=-p.w; // object point velocity (w is in the yaw sense, i.e. clockwise-positive)
  const pvx=p.vx-om*oy,pvy=p.vy+om*ox,av=o.av||0,cvx=o.vx-av*ry,cvy=o.vy+av*rx,vn=(cvx-pvx)*nx+(cvy-pvy)*ny;if(vn<=0)continue;if(player&&D.m>=40&&!sim.as48)strike(o,[o.vx,o.vy,av],-nx,-ny,rx,ry,box||{t:0,x:p.x,z:p.y,r:D.r},{kg:D.m,moves:[p.vx,p.vy]});
  if(!sim.as48&&wreck&&(D.kind||D.snap)&&!wreck.SHOVED.has(D.kind)&&vn>12){p.dir=Math.atan2(ny,nx);if(wreck.wrecked(sim,player?c:sim.G,T,p,vn)){if(player&&!p.hit)c.propsHit=(c.propsHit||0)+1;p.hit=true;return Math.max(worst,vn*Math.min(1,D.m/400));}} // from here on it is one of the bodies of wreck.js
  const I=D.I||D.m*D.r*D.r*0.5,rn=ox*ny-oy*nx,j=(1+D.e)*vn/(1/mc+1/D.m+rn*rn/I);
  const jit=D.tip&&D.shape!=='b'?(sim.env.random()-.5)*vn*0.25:0;
  p.vx+=nx*j/D.m+jit;p.vy+=ny*j/D.m+jit;o.vx-=nx*j/mc;o.vy-=ny*j/mc;
  if(box)p.w-=rn*j/I;else p.w+=(sim.env.random()-.5)*vn*(D.tip?0.05:0.012);
  if(D.tip&&vn>(D.tipV||70))v28Tip(p,Math.atan2(p.vy,p.vx),vn);
  if(!p.hit){p.hit=true;if(player)c.propsHit=(c.propsHit||0)+1;}
  worst=Math.max(worst,vn*Math.min(1,D.m/120));}
 return worst;
}
const AT=new Float64Array(64); // where the cars are, x and y in turn: read hundreds of times a step
export function v28PropsStep(sim,c,T,dt){
 const L=c.props;if(T.woken?.length&&wreck)wreck.wake(sim,c,T,v28Inst);if(!L||!L.length)return;
 const cars=[c].concat((c.bots||[]).filter(b=>!b.gone)),many=Math.min(cars.length,32);
 for(let k=0;k<many;k++){AT[k*2]=cars[k].x;AT[k*2+1]=cars[k].y;}
 for(let q=0;q<L.length;q++){const p=L[q],D=p.D;if(p.broken)continue;
  if(p.vx||p.vy){p.x+=p.vx*dt;p.y+=p.vy*dt;const sp=Math.hypot(p.vx,p.vy),dec=D.mu&&!sim.as48?Math.max(0,sp-D.mu*ONE_G*dt):Math.max(0,sp*Math.exp(-(p.tilt>0.5?D.fr*1.8:D.fr)*dt)-(D.tip&&D.shape!=='b'?4:30)*dt);
   if(dec<2){p.vx=p.vy=0;}else{p.vx*=dec/sp;p.vy*=dec/sp;}
   if(T.colG){const R=D.shape==='b'?Math.min(D.hx,D.hz):D.r,a=T.colG.get(Math.floor(p.x/T.colC)+','+Math.floor(p.y/T.colC));if(a)for(const k of a){if(k.loose?.gone)continue;const h=v27Contact(k,p.x,p.y,R);if(!h||k.loose&&givesWay(T,k.loose,p,h,0,0,D.m))continue;p.x+=h[0]*h[2];p.y+=h[1]*h[2];const vn=p.vx*h[0]+p.vy*h[1];if(vn<0){p.vx-=1.4*vn*h[0];p.vy-=1.4*vn*h[1];}}}}
  if(p.w){if(D.shape==='b')p.yb+=p.w*dt;else p.ry+=p.w*dt;p.w*=Math.exp(-(D.shape==='b'?2.5:3)*dt);if(Math.abs(p.w)<0.03)p.w=0;}
  if(D.tip&&p.tilt<Math.PI/2-0.02&&(p.tv||p.tilt>0)){p.tv+=9*Math.sin(p.tilt+0.05)*dt;p.tilt=Math.min(Math.PI/2-0.02,p.tilt+p.tv*dt);if(p.tilt>1.2&&D.shape==='b')p.fallen=true;}
  if((p.vx||p.vy)&&D.tip&&D.shape!=='b')p.spin+=Math.hypot(p.vx,p.vy)*(p.tilt>1?0.2/D.r:0.01)*dt;
  const reach=60+(D.shape==='b'?(D.hx>D.hz?D.hx:D.hz):D.r),far=reach*reach;
  for(let k=0;k<many;k++){const dx=p.x-AT[k*2],dy=p.y-AT[k*2+1];if(dx*dx+dy*dy>far)continue;const o=cars[k];
   const imp=v28HitCar(sim,o,p,k===0,c,T);AT[k*2]=o.x;AT[k*2+1]=o.y;if(k===0&&imp>70&&D.m>=100)v27HitFx(sim,c,imp,true);}
 }
 if(!sim.as48&&wreck)wreck.wreckStep(sim,c,T,dt,cars);
 // objects knock into each other (only the moving ones are checked; boxes count as their short-side circle)
 const rad=q=>q.D.shape==='b'?Math.min(q.D.hx,q.D.hz):q.D.r;
 for(const a of L){if(!a.vx&&!a.vy||a.broken)continue;const A=a.D,ra=rad(a);
  for(const b of L){if(a===b||b.fallen||b.broken)continue;const B=b.D,dx=b.x-a.x,dy=b.y-a.y,rr=ra+rad(b);if(dx*dx+dy*dy>=rr*rr)continue;
   const d=Math.hypot(dx,dy)||1e-3,nx=dx/d,ny=dy/d,pen=rr-d,wa=B.m/(A.m+B.m),wb=A.m/(A.m+B.m);a.x-=nx*pen*wa;a.y-=ny*pen*wa;b.x+=nx*pen*wb;b.y+=ny*pen*wb;
   const vn=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(vn<=0)continue;const j=1.3*vn/(1/A.m+1/B.m);a.vx-=nx*j/A.m;a.vy-=ny*j/A.m;b.vx+=nx*j/B.m;b.vy+=ny*j/B.m;
   if(B.tip&&vn>(B.tipV||40))v28Tip(b,Math.atan2(ny,nx),vn);}}
}
