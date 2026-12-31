// The skid pad: asphalt, painted layouts, light towers, fences.
import { loose } from './capture.js';

function padPaint(L,SKID){ // painted guide markings: rings [cx,cz,r,halfW,col], lines [x0,z0,x1,z1,halfW,col], boxes [x,z] (chequered start)
 const W=[.92,.92,.92],Y=[.95,.75,.1],o={rings:[],lines:[],boxes:[]};
 if(L==='fig8'){[SKID.c1,SKID.c2].forEach(c=>{o.rings.push([c[0],c[1],SKID.r,2.5,W],[c[0],c[1],224,1.5,Y]);});o.boxes.push([2280,2460]);o.lines.push([1200,3150,4400,3150,1.5,Y]);}
 if(L==='circle'){o.rings.push([2800,1900,700,2.5,W],[2800,1900,500,1.5,Y],[2800,1900,900,1.5,Y]);o.boxes.push([2800,2700]);}
 if(L==='slalom'){[1100,1900,2700].forEach(z=>{o.lines.push([600,z,5000,z,1.5,Y]);o.boxes.push([700,z]);});o.lines.push([4800,800,4800,3000,2.5,W]);}
 if(L==='gym'){o.boxes.push([800,3000]);o.lines.push([4300,700,4700,700,2.5,W],[4300,700,4300,1100,2.5,W],[4700,700,4700,1100,2.5,W]);[[1900,2300],[3000,1300],[3900,2500]].forEach(p=>o.rings.push([p[0],p[1],150,1.5,Y]));}
 if(L==='open'){[[1500,1900],[2800,1900],[4100,1900]].forEach((c,i)=>o.rings.push([c[0],c[1],[400,600,400][i],2.5,W],[c[0],c[1],[200,300,200][i],1.5,Y]));o.boxes.push([2800,2600]);
  for(let x=800;x<=4800;x+=1000)o.lines.push([x,500,x,3300,1,[.7,.72,.75]]);}
 return o;
}
/** A post of the fence and the wire up to the next one. */
function panel(X,a,b,ry){
 const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
 loose(X,'fence',ry,()=>{X.main.box(a[0],10,a[1],1.2,20,1.2,[.5,.52,.55],10);if(l<1)return;X.rec.off++;X.main.box(x,19,z,l,1,1,[.5,.52,.55],10,ry);X.main.box(x,10,z,l,14,0.3,[.55,.6,.55],0,ry);X.rec.off--;},{own:true});
}
export function buildPadScene(X){
 const {T,main,E,pad:SKID}=X,asp=E.asphalt;
 main.quad([SKID.x0,0.3,SKID.z0],[SKID.x1,0.3,SKID.z0],[SKID.x1,0.3,SKID.z1],[SKID.x0,0.3,SKID.z1],asp,12,[0,1,0]);
 // concrete apron and kerb around the pad
 [[SKID.x0-40,SKID.z0-40,SKID.x1+40,SKID.z0],[SKID.x0-40,SKID.z1,SKID.x1+40,SKID.z1+40],[SKID.x0-40,SKID.z0,SKID.x0,SKID.z1],[SKID.x1,SKID.z0,SKID.x1+40,SKID.z1]].forEach(q=>main.quad([q[0],0.25,q[1]],[q[2],0.25,q[1]],[q[2],0.25,q[3]],[q[0],0.25,q[3]],[.6,.6,.6],7,[0,1,0]));
 const ring=(c,r,w,col,y)=>{const N=Math.max(48,Math.round(r/7));for(let k=0;k<N;k++){const a0=k/N*6.28319,a1=(k+1)/N*6.28319,P=(a,rr)=>[c[0]+Math.cos(a)*rr,y||0.36,c[1]+Math.sin(a)*rr];main.quad(P(a0,r-w),P(a1,r-w),P(a1,r+w),P(a0,r+w),col,8,[0,1,0]);}};
 const PP=padPaint(T.layout,X.pad),dk=[asp[0]*0.8,asp[1]*0.8,asp[2]*0.82];
 // polished, darker driving rings under the painted guides, then the paint
 PP.rings.forEach(q=>{if(q[3]>2)ring([q[0],q[1]],q[2],26,dk,0.33);});
 PP.rings.forEach(q=>ring([q[0],q[1]],q[2],q[3],q[4]));
 PP.lines.forEach(([x0,z0,x1,z1,hw,col])=>{const l=Math.hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/l*hw,nz=(x1-x0)/l*hw;main.quad([x0+nx,0.36,z0+nz],[x1+nx,0.36,z1+nz],[x1-nx,0.36,z1-nz],[x0-nx,0.36,z0-nz],col,8,[0,1,0]);});
 PP.boxes.forEach(([bx,bz])=>{for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=bx-60+c*20,z=bz-30+r*20;main.quad([x,0.37,z],[x+20,0.37,z],[x+20,0.37,z+20],[x,0.37,z+20],((r+c)%2)?[.95,.95,.95]:[.05,.05,.05],8,[0,1,0]);}});
 // light towers at the corners, control tower, fences
 [[SKID.x0-70,SKID.z0-70],[SKID.x1+70,SKID.z0-70],[SKID.x0-70,SKID.z1+70],[SKID.x1+70,SKID.z1+70],[(SKID.x0+SKID.x1)/2,SKID.z0-70],[(SKID.x0+SKID.x1)/2,SKID.z1+70]].forEach(([x,z])=>loose(X,'mast',0,()=>{
  main.box(x,55,z,5,110,5,[.55,.57,.6],10);main.box(x,112,z,30,10,4,[.25,.26,.3],0);main.box(x,112,z+2.2,26,7,0.6,[1,.98,.9],2);}));
 {const x=SKID.x1+190,z=(SKID.z0+SKID.z1)/2;main.box(x,40,z,60,80,60,[.82,.83,.86],1);main.box(x,88,z,74,16,74,[.25,.3,.38],4);main.box(x,98,z,80,4,80,[.0,.2,.6],0);
  main.box(x-34,10,z,2,20,40,[.12,.13,.16],0);}
 for(let x=SKID.x0-110;x<=SKID.x1+110;x+=40)[SKID.z0-110,SKID.z1+110].forEach(z=>panel(X,[x,z],[Math.min(x+40,SKID.x1+110),z],0));
 for(let z=SKID.z0-110;z<=SKID.z1+110;z+=40)[SKID.x0-110,SKID.x1+110].forEach(x=>panel(X,[x,z],[x,Math.min(z+40,SKID.z1+110)],-Math.PI/2));
}
