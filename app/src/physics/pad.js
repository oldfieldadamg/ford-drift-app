// The skid pad: layouts, cones, edges.
import { CAR } from './car-data.js';
import { toast } from './events.js';

export function padDist(sim,x,z){const dx=Math.max(sim.SKID.x0-x,0,x-sim.SKID.x1),dz=Math.max(sim.SKID.z0-z,0,z-sim.SKID.z1);return Math.hypot(dx,dz);}
export function skidCones(sim,L){
 L||=sim.save.padLayout||'fig8';
 const C=[],ring=(c,r,step,skip)=>{const N=Math.max(3,Math.round(6.28319*r/step));for(let k=0;k<N;k++){const a=k/N*6.28319,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;if(skip&&skip(x,z))continue;C.push([x,z]);}};
 const gate=(x,z,a,w)=>{const nx=-Math.sin(a),nz=Math.cos(a);C.push([x+nx*w/2,z+nz*w/2],[x-nx*w/2,z-nz*w/2]);};
 if(L==='fig8'){ring(sim.SKID.c1,200,44);ring(sim.SKID.c2,200,44);
  ring(sim.SKID.c1,660,90,(x,z)=>Math.hypot(x-sim.SKID.c2[0],z-sim.SKID.c2[1])<700);ring(sim.SKID.c2,660,90,(x,z)=>Math.hypot(x-sim.SKID.c1[0],z-sim.SKID.c1[1])<700);
  for(let x=1300;x<=4300;x+=160)C.push([x,3150+((x/160)%2?-28:28)]);}
 if(L==='circle'){ring([2800,1900],470,60);ring([2800,1900],930,110);ring([2800,1900],26,10);}
 if(L==='slalom'){[[1100,230],[1900,175],[2700,135]].forEach(([z,sp])=>{for(let x=1000;x<=4600;x+=sp)C.push([x,z]);});}
 if(L==='gym'){
  gate(1250,3000,0,140);gate(1650,2850,-0.4,140);
  [[1900,2300],[3000,1300],[3900,2500]].forEach(p=>ring(p,24,9));        // donut posts: spin around these
  gate(2300,1750,-0.7,150);gate(2600,1450,-0.5,150);gate(3450,1750,0.9,150);gate(3700,2900,0,150);gate(4300,2700,-0.6,150);
  for(let x=4300;x<=4700;x+=50)C.push([x,690]);for(let z=740;z<=1100;z+=60){C.push([4290,z]);C.push([4710,z]);} // parking box (open at the bottom)
 }
 return C.filter(p=>padDist(sim,p[0],p[1])===0);
}
export function conesInit(T){return (T.cones||[]).map(p=>({x:p[0],y:p[1],x0:p[0],y0:p[1],vx:0,vy:0,tilt:0,tv:0,dir:0,spin:0,hit:false}));}
export function conesStep(sim,c,dt){
 const CC=c.car||CAR,hl=CC.len/2,hwd=CC.wid/2,R=3.8,ca=Math.cos(c.a),sa=Math.sin(c.a);
 for(const k of c.cones){
  if(k.vx||k.vy){k.x+=k.vx*dt;k.y+=k.vy*dt;const f=Math.exp(-(k.tilt>0.5?4:2.2)*dt);k.vx*=f;k.vy*=f;if(Math.hypot(k.vx,k.vy)<2){k.vx=k.vy=0;}}
  if(k.tilt<Math.PI/2-0.02&&(k.tv||k.tilt>0)){k.tv+=9*Math.sin(k.tilt+0.05)*dt;k.tilt=Math.min(Math.PI/2-0.02,k.tilt+k.tv*dt);}
  k.spin+=(Math.hypot(k.vx,k.vy)*0.04)*dt*(k.tilt>1?6:1);
  const dx=k.x-c.x,dy=k.y-c.y;if(dx*dx+dy*dy>(hl+R+6)*(hl+R+6))continue;
  const lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;if(Math.abs(lx)>hl+R||Math.abs(ly)>hwd+R)continue;
  // contact: push the cone out of the nearest side of the car's box
  const px=hl+R-Math.abs(lx),py=hwd+R-Math.abs(ly);let nx,ny,pen;
  if(px<py){nx=Math.sign(lx)*ca;ny=Math.sign(lx)*sa;pen=px;}else{nx=-Math.sign(ly)*sa;ny=Math.sign(ly)*ca;pen=py;}
  k.x+=nx*(pen+0.5);k.y+=ny*(pen+0.5);
  const rx=k.x-c.x,ry=k.y-c.y,pvx=c.vx-c.av*ry,pvy=c.vy+c.av*rx,vn=pvx*nx+pvy*ny;
  if(vn>0){k.vx=pvx*1.15+nx*(20+vn*0.35)+(sim.env.random()-.5)*30;k.vy=pvy*1.15+ny*(20+vn*0.35)+(sim.env.random()-.5)*30;
   if(vn>25){k.tv=Math.max(k.tv,2+vn*0.02);k.dir=Math.atan2(k.vy,k.vx);}
   c.vx*=0.992;c.vy*=0.992;
   if(!k.hit){k.hit=true;c.conesHit=(c.conesHit||0)+1;if(c.pad&&!c.plain)toast(sim,'CONE! ('+c.conesHit+')','#ff8a3d');}}
 }
}
