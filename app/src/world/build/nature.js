// Trees and rocks, the depot's containers and warehouses, and the mountains on the horizon.
import { capBeg, capEnd, animTag } from './capture.js';
const col3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
export function buildNature(X){
  const {T,TG,main,E,rnd,at,onRoad,farFromTrack,hw,n,areaK,mk}=X;
 const cx0=T.ww/2,cz0=T.wh/2;
 if(TG||T.rocks||T.park){/* forest() in touge.js, after the hills; rock-trail.js; park.js */}
 else if(T.theme==='fair'||T.theme==='ridge'||T.theme==='ddc'||T.theme==='dirt'){
  const pine=T.theme==='ridge'||T.theme==='dirt',N=Math.round((T.theme==='dirt'?260:(pine?520:(T.theme==='ddc'?150:380)))*areaK);
  for(let k=0,placed=0;placed<N&&k<6000*areaK;k++){
   const x=-1400+rnd()*(T.ww+2800),z=-1400+rnd()*(T.wh+2800);
   if(!farFromTrack(x,z,150))continue;placed++;
   const hgt=40+rnd()*60,g=0.75+rnd()*0.5,ta0=main.a.length;
   const gc=[E.ground[0]*0.55*g,E.ground[1]*0.75*g,E.ground[2]*0.55*g];
   main.lathe([[hgt*0.32,0],[hgt*0.32,0.2]],8,[gc[0]*.5,gc[1]*.5,gc[2]*.5],0,x+5,0.3,z+6);
   main.cyl(x,0,z,1.8,hgt*0.32,6,[.28,.18,.1],0);
   if(pine){for(let l=0;l<3;l++){const r=(hgt*0.28)*(1-l*0.22),yy=hgt*0.22+l*hgt*0.24;main.cone(x,yy,z,r,hgt*0.36,9,gc,0);}}
   else{main.blob(x,hgt*0.55,z,hgt*0.3,hgt*0.28,hgt*0.3,9,gc,0,rnd,true);}
   if(X.groves){main.a.length=ta0;X.planted.push([x,z,hgt,g]);continue;} // grown ones stand there, groves.js
   animTag(main,ta0,2,(x*0.013+z*0.007)%6.28);
  }
  if(pine)for(let k=0,placed=0;placed<Math.round(70*areaK)&&k<2000*areaK;k++){
   const x=-800+rnd()*(T.ww+1600),z=-800+rnd()*(T.wh+1600);if(!farFromTrack(x,z,130))continue;placed++;
   const r=6+rnd()*18;main.blob(x,r*0.4,z,r*1.2,r*0.8,r,7,[.4,.34,.32],9,rnd);}
 }else{
  // depot: containers, warehouses, floodlights
  const cols=[[.7,.25,.15],[.15,.35,.65],[.78,.62,.12],[.2,.5,.32],[.5,.52,.56],[.6,.12,.14]];
  for(let k=0,placed=0;placed<Math.round(70*areaK)&&k<4000*areaK;k++){
   const x=-200+rnd()*(T.ww+400),z=-200+rnd()*(T.wh+400);if(!farFromTrack(x,z,150))continue;placed++;
   const ry=(rnd()<.5?0:Math.PI/2),stackH=1+((rnd()*3)|0),cols2=1+((rnd()*4)|0);
   for(let a=0;a<cols2;a++)for(let h=0;h<stackH;h++){
    const c=cols[(rnd()*cols.length)|0],ox=a*14.2*(ry?0:1),oz=a*14.2*(ry?1:0);
    main.box(x+ox,6.6+h*13.2,z+oz,ry?13:32,13,ry?32:13,c,3,0);}
  }
  for(let k=0,placed=0;placed<Math.round(14*areaK)&&k<3000*areaK;k++){
   const x=-300+rnd()*(T.ww+600),z=-300+rnd()*(T.wh+600);if(!farFromTrack(x,z,260))continue;placed++;
   const bw=140+rnd()*120,bd=80+rnd()*60,bh=36+rnd()*26;
   main.box(x,bh/2,z,bw,bh,bd,[.55+rnd()*.1,.56+rnd()*.1,.6+rnd()*.1],3);
   main.box(x,bh+2,z,bw+4,4,bd+4,[.25,.26,.3],0);
   main.box(x,bh*0.45,z+bd/2+0.3,bw*0.5,bh*0.4,0.8,[.2,.22,.28],0);
  }
  for(let i=0;i<n;i+=70){const p=at(i,0,(i%140?1:-1)*(hw+60));if(onRoad(p[0],p[1],20))continue;
   const cs=capBeg(X);main.cyl(p[0],0,p[1],1.2,70,6,[.35,.36,.4],10);main.box(p[0],72,p[1],14,3,5,[.2,.2,.24],0);main.box(p[0],70.2,p[1],12,0.8,4,[1,.96,.8],2);capEnd(X,cs,p[0],p[1],'flood',0);}
 }
 // mountains (real terrain replaces them on the touge)
 if(!T.dem){const layers=[{R:7000*mk,A:1000*(E.peaks??1),col:E.mtn[1]}].concat(E.dirt&&!T.park?[{R:4300*mk,A:480,col:E.mtn[0]}]:[]);
  layers.forEach((L,li)=>{
   const SEG=96,ph=rnd()*6;
   const hAt=th=>L.A*(0.35+0.35*Math.abs(Math.sin(th*3+ph))+0.2*Math.abs(Math.sin(th*7+ph*2))+0.1*Math.sin(th*17+ph*3)*0.5+0.1);
   for(let k=0;k<SEG;k++){
    const a0=k/SEG*6.28319,a1=(k+1)/SEG*6.28319,h0=hAt(a0),h1=hAt(a1);
    const p=(a,r,y)=>[cx0+Math.cos(a)*r,y,cz0+Math.sin(a)*r];
    const n0=[Math.cos(a0),0.6,Math.sin(a0)],n1=[Math.cos(a1),0.6,Math.sin(a1)],tone=(a,k)=>col3(L.col,k*(0.85+0.25*Math.sin(a*5+li)));
    const b0=tone(a0,0.8),b1=tone(a1,0.8),t0=tone(a0,1.1),t1=tone(a1,1.1);
    main.v(p(a0,L.R,-100),n0,b0,9);main.v(p(a1,L.R,-100),n1,b1,9);main.v(p(a1,L.R,h1),n1,t1,9);
    main.v(p(a0,L.R,-100),n0,b0,9);main.v(p(a1,L.R,h1),n1,t1,9);main.v(p(a0,L.R,h0),n0,t0,9);
   }
  });}
}
