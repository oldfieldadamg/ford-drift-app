// The skid pad and the MotorLand pad: asphalt, painted layouts, light towers, fences.
import { ML_HW, mlSpawn, padKey } from '../../physics/pad.js';
import { ML_LAYOUTS, ML_ROUTES } from '../../physics/track-data.js';
function padPaint(L,SKID){if(ML_LAYOUTS[L])return mlPaint(L); // painted guide markings: rings [cx,cz,r,halfW,col], lines [x0,z0,x1,z1,halfW,col], boxes [x,z] (chequered start)
 const W=[.92,.92,.92],Y=[.95,.75,.1],o={rings:[],lines:[],boxes:[]};
 if(L==='fig8'){[SKID.c1,SKID.c2].forEach(c=>{o.rings.push([c[0],c[1],SKID.r,2.5,W],[c[0],c[1],224,1.5,Y]);});o.boxes.push([2280,2460]);o.lines.push([1200,3150,4400,3150,1.5,Y]);}
 if(L==='circle'){o.rings.push([2800,1900,700,2.5,W],[2800,1900,500,1.5,Y],[2800,1900,900,1.5,Y]);o.boxes.push([2800,2700]);}
 if(L==='slalom'){[1100,1900,2700].forEach(z=>{o.lines.push([600,z,5000,z,1.5,Y]);o.boxes.push([700,z]);});o.lines.push([4800,800,4800,3000,2.5,W]);}
 if(L==='gym'){o.boxes.push([800,3000]);o.lines.push([4300,700,4700,700,2.5,W],[4300,700,4300,1100,2.5,W],[4700,700,4700,1100,2.5,W]);[[1900,2300],[3000,1300],[3900,2500]].forEach(p=>o.rings.push([p[0],p[1],150,1.5,Y]));}
 if(L==='open'){[[1500,1900],[2800,1900],[4100,1900]].forEach((c,i)=>o.rings.push([c[0],c[1],[400,600,400][i],2.5,W],[c[0],c[1],[200,300,200][i],1.5,Y]));o.boxes.push([2800,2600]);
  for(let x=800;x<=4800;x+=1000)o.lines.push([x,500,x,3300,1,[.7,.72,.75]]);}
 return o;
}
function mlEdges(r,hw){ // left/right offset polylines of a closed route
 const n=r.length,L=[],R=[];for(let i=0;i<n;i++){const a=r[(i-1+n)%n],b=r[(i+1)%n];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  L.push([r[i][0]-tz*hw,r[i][1]+tx*hw]);R.push([r[i][0]+tz*hw,r[i][1]-tx*hw]);}return [L,R];}
function mlPaint(L){
 const W=[.92,.92,.92],G=[.55,.56,.58],o={rings:[],lines:[],boxes:[],bands:[]};
 const add=(r,col,w)=>mlEdges(r,ML_HW).forEach(E=>{for(let i=0;i<E.length;i++){const a=E[i],b=E[(i+1)%E.length];o.lines.push([a[0],a[1],b[0],b[1],w,col]);}});
 for(const k in ML_ROUTES)if(k!==L)add(ML_ROUTES[k],G,0.8); // the other layouts' lines, worn and faint
 if(ML_ROUTES[L]){add(ML_ROUTES[L],W,1.6);o.bands.push([ML_ROUTES[L],ML_HW-4]);const sp=mlSpawn(L);o.boxes.push([sp[0]+Math.cos(sp[2])*30,sp[1]+Math.sin(sp[2])*30,sp[2]]);}
 else{const sp=mlSpawn('mlfull');o.boxes.push([sp[0]+Math.cos(sp[2])*30,sp[1]+Math.sin(sp[2])*30,sp[2]]);}
 return o;
}
function padTris(P){ // ear clipping, for the pad's asphalt
 const idx=P.map((_,i)=>i),out=[];let area=0;for(let i=0,j=P.length-1;i<P.length;j=i++)area+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const ccw=area>0;
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 let guard=0;while(idx.length>3&&guard++<5000){let cut=false;
  for(let k=0;k<idx.length;k++){const i0=idx[(k-1+idx.length)%idx.length],i1=idx[k],i2=idx[(k+1)%idx.length],A=P[i0],B=P[i1],Cc=P[i2],cr=cross(A,B,Cc);
   if(ccw?cr<=0:cr>=0)continue;let ok=true;
   for(const q of idx){if(q===i0||q===i1||q===i2)continue;const p=P[q],c1=cross(A,B,p),c2=cross(B,Cc,p),c3=cross(Cc,A,p);if(ccw?(c1>0&&c2>0&&c3>0):(c1<0&&c2<0&&c3<0)){ok=false;break;}}
   if(!ok)continue;out.push([A,B,Cc]);idx.splice(k,1);cut=true;break;}
  if(!cut)break;}
 if(idx.length===3)out.push(idx.map(i=>P[i]));return out;
}
function mlPadScene(X){ // v4.3: MotorLand SP pad: polygon asphalt, worn route bands, painted lines, apron, lights and a fence
 const {T,main,E,pad:SKID}=X,asp=E.asphalt,P=SKID.poly,n=P.length,dk=[asp[0]*0.78,asp[1]*0.78,asp[2]*0.8];
 padTris(P).forEach(([a,b,c])=>main.tri([a[0],0.3,a[1]],[b[0],0.3,b[1]],[c[0],0.3,c[1]],asp,12,[0,1,0]));
 let cx=0,cz=0;P.forEach(p=>{cx+=p[0]/n;cz+=p[1]/n;});
 const out=(i,d)=>{const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n];let nx=0,nz=0;[[a,b],[b,c]].forEach(([u,v])=>{const dx=v[0]-u[0],dz=v[1]-u[1],l=Math.hypot(dx,dz)||1;nx+=dz/l;nz-=dx/l;});
  const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if((b[0]-cx)*nx+(b[1]-cz)*nz<0){nx=-nx;nz=-nz;}return [b[0]+nx*d,b[1]+nz*d];};
 for(let i=0;i<n;i++){const j=(i+1)%n,a=P[i],b=P[j],A=out(i,40),B=out(j,40);main.quad([a[0],0.25,a[1]],[b[0],0.25,b[1]],[B[0],0.25,B[1]],[A[0],0.25,A[1]],[.6,.6,.6],7,[0,1,0]);
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);main.box((a[0]+b[0])/2,1.5,(a[1]+b[1])/2,l,3,4,[.8,.8,.8],0,ry);}
 const PP=padPaint(T.layout,X.pad);
 PP.bands.forEach(([r,hw])=>{const [L,R]=mlEdges(r,hw);for(let i=0;i<L.length;i++){const j=(i+1)%L.length;main.quad([L[i][0],0.33,L[i][1]],[L[j][0],0.33,L[j][1]],[R[j][0],0.33,R[j][1]],[R[i][0],0.33,R[i][1]],dk,12,[0,1,0]);}});
 PP.lines.forEach(([x0,z0,x1,z1,hw,col])=>{const l=Math.hypot(x1-x0,z1-z0)||1,nx=-(z1-z0)/l*hw,nz=(x1-x0)/l*hw;main.quad([x0+nx,0.36,z0+nz],[x1+nx,0.36,z1+nz],[x1-nx,0.36,z1-nz],[x0-nx,0.36,z0-nz],col,8,[0,1,0]);});
 PP.boxes.forEach(([bx,bz,h])=>{const c=Math.cos(h||0),sn=Math.sin(h||0),Q=(u,v)=>[bx+c*u-sn*v,0.65,bz+sn*u+c*v];
  for(let r=0;r<6;r++)for(let k=0;k<2;k++){const u=-10+k*10,v=-60+r*20;main.quad(Q(u,v),Q(u+10,v),Q(u+10,v+20),Q(u,v+20),((r+k)%2)?[.95,.95,.95]:[.05,.05,.05],8,[0,1,0]);}});
 for(let i=0;i<n;i+=4){const q=out(i,75);main.box(q[0],55,q[1],5,110,5,[.55,.57,.6],10);main.box(q[0],112,q[1],30,10,4,[.25,.26,.3],0);main.box(q[0],112,q[1]+2.2,26,7,0.6,[1,.98,.9],2);}
 {const q=out(Math.floor(n*0.45),260);main.box(q[0],22,q[1],180,44,70,[.82,.83,.86],1);main.box(q[0],46,q[1],190,4,80,[.0,.2,.6],0);} // pit garage / clubhouse
 for(let i=0;i<n;i++){const j=(i+1)%n,a=out(i,120),b=out(j,120),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let t=0;t<l;t+=45)main.box(a[0]+(b[0]-a[0])*t/l,10,a[1]+(b[1]-a[1])*t/l,1.2,20,1.2,[.5,.52,.55],10);
  main.box((a[0]+b[0])/2,19,(a[1]+b[1])/2,l,1,1,[.5,.52,.55],10,ry);main.box((a[0]+b[0])/2,10,(a[1]+b[1])/2,l,14,0.3,[.55,.6,.55],0,ry);}
}
export function buildPadScene(X){
 if(padKey(X.T)==='ml'){mlPadScene(X);return;}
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
 [[SKID.x0-70,SKID.z0-70],[SKID.x1+70,SKID.z0-70],[SKID.x0-70,SKID.z1+70],[SKID.x1+70,SKID.z1+70],[(SKID.x0+SKID.x1)/2,SKID.z0-70],[(SKID.x0+SKID.x1)/2,SKID.z1+70]].forEach(([x,z])=>{
  main.box(x,55,z,5,110,5,[.55,.57,.6],10);main.box(x,112,z,30,10,4,[.25,.26,.3],0);main.box(x,112,z+2.2,26,7,0.6,[1,.98,.9],2);});
 {const x=SKID.x1+190,z=(SKID.z0+SKID.z1)/2;main.box(x,40,z,60,80,60,[.82,.83,.86],1);main.box(x,88,z,74,16,74,[.25,.3,.38],4);main.box(x,98,z,80,4,80,[.0,.2,.6],0);
  main.box(x-34,10,z,2,20,40,[.12,.13,.16],0);}
 for(let x=SKID.x0-110;x<=SKID.x1+110;x+=40)[SKID.z0-110,SKID.z1+110].forEach(z=>main.box(x,10,z,1.2,20,1.2,[.5,.52,.55],10));
 for(let z=SKID.z0-110;z<=SKID.z1+110;z+=40)[SKID.x0-110,SKID.x1+110].forEach(x=>main.box(x,10,z,1.2,20,1.2,[.5,.52,.55],10));
 [[SKID.x0-110,SKID.z0-110,SKID.x1+110,SKID.z0-110],[SKID.x0-110,SKID.z1+110,SKID.x1+110,SKID.z1+110],[SKID.x0-110,SKID.z0-110,SKID.x0-110,SKID.z1+110],[SKID.x1+110,SKID.z0-110,SKID.x1+110,SKID.z1+110]].forEach(([a,b,c,d])=>{
  const cxm=(a+c)/2,czm=(b+d)/2,l=Math.hypot(c-a,d-b),ry=-Math.atan2(d-b,c-a);main.box(cxm,19,czm,l,1,1,[.5,.52,.55],10,ry);main.box(cxm,10,czm,l,14,0.3,[.55,.6,.55],0,ry);});
}
