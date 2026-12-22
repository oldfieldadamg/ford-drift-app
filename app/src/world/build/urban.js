// City blocks, cranes and a skyline.
export function addUrban(X){
 const {T,main,rnd,farFromTrack,areaK}=X,cx=T.ww/2,cz=T.wh/2,hwx=T.ww/2,hwz=T.wh/2,mk=Math.min(X.mk,1.4); // v4.2: the city no longer scales out with big real circuits
 const pal=[[.62,.6,.58],[.55,.42,.36],[.7,.68,.62],[.45,.48,.54],[.78,.76,.72],[.36,.38,.42],[.58,.52,.44]];
 const glass=[.3,.35,.42];
 const bldg=(x,z,w,d,h,col,ry,fl)=>{main.box(x,h/2,z,w,h,d,col,fl?7:1,ry);main.box(x,h+1.5,z,w+3,3,d+3,[.25,.25,.28],0,ry);
  if(fl){const c=Math.cos(ry||0),s=Math.sin(ry||0);for(let y=fl;y<h-4;y+=fl){main.box(x,y,z,w+0.8,fl*0.42,d+0.8,glass,14,ry);}}
  if(rnd()<0.4)main.box(x+(rnd()-.5)*w*0.5,h+6,z+(rnd()-.5)*d*0.5,12,9,12,[.5,.52,.55],10,ry);
  if(rnd()<0.2){const tx=x+(rnd()-.5)*w*0.4,tz=z+(rnd()-.5)*d*0.4;main.cyl(tx,h+3,tz,7,14,10,[.45,.34,.24],0);main.cone(tx,h+17,tz,7.5,5,10,[.3,.24,.18],0);}};
 // mid ring of city blocks
 const N=Math.round(150*Math.min(areaK,2.5));
 for(let k=0,placed=0;placed<N&&k<N*12;k++){
  const a=rnd()*6.28319,r=1+rnd()*0.9,x=cx+Math.cos(a)*(hwx+500+rnd()*1700*mk),z=cz+Math.sin(a)*(hwz+500+rnd()*1700*mk);
  if(!farFromTrack(x,z,420))continue;placed++;
  const tall=rnd()<0.35,w=70+rnd()*130,d=70+rnd()*130,h=tall?120+rnd()*260:30+rnd()*80;
  bldg(x,z,w,d,h,pal[(rnd()*pal.length)|0],rnd()<0.5?0:Math.atan2(z-cz,x-cx),tall?14:(rnd()<0.6?12:0));
 }
 // tower cranes
 for(let k=0;k<3;k++){const a=rnd()*6.28,x=cx+Math.cos(a)*(hwx+900*mk),z=cz+Math.sin(a)*(hwz+900*mk);if(!farFromTrack(x,z,500))continue;
  const H=220+rnd()*80,ry=rnd()*6.28;main.box(x,H/2,z,8,H,8,[.92,.72,.1],0);main.box(x,H+4,z,10,8,10,[.92,.72,.1],0);
  const c=Math.cos(ry),s=Math.sin(ry);main.box(x+c*50,H+10,z-s*50,140,5,5,[.92,.72,.1],0,ry);main.box(x-c*30,H+6,z+s*30,30,10,12,[.35,.35,.38],0,ry);
  main.box(x+c*95,H-20,z-s*95,1,56,1,[.2,.2,.2],0);}
 // skyline ring
 const R0=Math.max(3900,Math.max(hwx,hwz)+900),R1=R0+1300; // v4.2: small tracks unchanged; on big real circuits a thin band just past the mid ring instead of a ring out to 15+ km
 for(let k=0;k<200;k++){const a=k/200*6.28319+rnd()*0.02,r=R0+rnd()*(R1-R0),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(!farFromTrack(x,z,600))continue;
  const cluster=0.5+0.5*Math.sin(a*3+1.3),h=(90+rnd()*380)*(0.55+cluster)*mk,w=(90+rnd()*160)*mk;
  bldg(x,z,w,w*(0.7+rnd()*0.6),h,pal[(rnd()*pal.length)|0],a,h>200?26*mk:0);}
}
