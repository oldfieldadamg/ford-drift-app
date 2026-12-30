// The forest trees of the mountain roads, also used beside the measured tracks, and what fills an outline with triangles. The rest of those roads is in mountain.js.
import { grow } from './woods.js';
import { elevAt } from '../../physics/terrain.js';
import { animTag } from './capture.js';
import { mulberry } from '../../physics/util.js';
export function inPolygon(poly,x,z){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
export function triangles(poly){ // ear clipping (simple polygons), returns index triples
 const P=poly.slice(),idx=P.map((_,i)=>i),out=[];let area=0;for(let i=0,j=P.length-1;i<P.length;j=i++)area+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);
 const ccw=area<0,cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=0;
 while(idx.length>3&&guard++<20000){let cut=false;
  for(let k=0;k<idx.length;k++){const ia=idx[(k+idx.length-1)%idx.length],ib=idx[k],ic=idx[(k+1)%idx.length],A=P[ia],B=P[ib],Cc=P[ic],cr=cross(A,B,Cc);
   if(ccw?cr>=0:cr<=0)continue;let inside=false;
   for(const m of idx){if(m===ia||m===ib||m===ic)continue;const p=P[m],c1=cross(A,B,p),c2=cross(B,Cc,p),c3=cross(Cc,A,p);if(ccw?(c1<0&&c2<0&&c3<0):(c1>0&&c2>0&&c3>0)){inside=true;break;}}
   if(inside)continue;out.push([ia,ib,ic]);idx.splice(k,1);cut=true;break;}
  if(!cut)break;}
 if(idx.length===3)out.push(idx.slice());return out;
}
/** Plants Japanese forest trees. free(x, z, near): may one stand there? Returns { tree(x, z, lod, near), solid }: lod 0 to 2, from fine to coarse; near: a car can hit it, then it is in solid. */
/** cedars(x, z): how many of the trees there are cedars, 0 to 1. */
export function forester(X,free,cedars=()=>0.68){
 const {T,main}=X,rnd=X.site?mulberry(11):X.rnd,low=X.mLow,occ=new Set(),cell=(x,z)=>Math.floor(x/14)*1e6+Math.floor(z/14),solid=[];
 // leaves: lit like a ball or a cone, with an uneven rim, so that the few triangles do not show. No random numbers: they place the trees.
 const ruffle=(a,from,x,y,z,r,h,ball)=>{for(let i=from;i<a.length;i+=12){const dx=a[i]-x,dz=a[i+2]-z,d=Math.hypot(dx,dz);if(d<r*0.3)continue;
  const w=Math.round(Math.atan2(dz,dx)*20)+Math.round((a[i+1]-y)*3)*7+Math.round(x+z),q=Math.sin(w*12.9898)*43758.5453,u=q-Math.floor(q),k=0.8+0.38*u;
  a[i]=x+dx*k;a[i+2]=z+dz*k;a[i+1]+=(u-0.5)*h*(ball?0.12:0.09);
  if(ball){const v=(a[i+1]-y)/h*2-1,l=Math.hypot(1,v);a[i+3]=dx/d/l;a[i+4]=v/l;a[i+5]=dz/d/l;}}};
 const tree=(x,z,lod,near)=>{const c=cell(x,z);if(occ.has(c)||!free(x,z,near))return false;
  occ.add(c);const y=elevAt(T,x,z)-2,a0=main.a.length,r=X.rnd();if(X.site){if(X.site.plant(X,x,y,z,r<cedars(x,z))&&near)solid.push([x,z,4]);if(X.groves)return true;}
  if(r<cedars(x,z)){ // sugi (Japanese cedar): tall, dark, narrow
   const h=170+rnd()*170,g=0.8+rnd()*0.35,col=[.09*g,.2*g,.1*g];if(near&&!X.site)solid.push([x,z,4]);
   if(X.woods){grow(X,x,y,z,h,g);return true;}
   if(lod<2)main.lathe([[3.2,0],[2,h*0.35]],4,[.3,.2,.13],0,x,y,z);
   const c0=main.a.length;
   if(lod<1){main.lathe([[0,0],[h*0.12,0],[0,h*0.5]],6,col,0,x,y+h*0.22,z);main.lathe([[h*0.085,0],[0,h*0.5]],6,col,0,x,y+h*0.5,z);}
   else main.lathe([[0,0],[h*0.11,0],[0,h*0.82]],5,col,0,x,y+h*0.18,z);
   ruffle(main.a,c0,x,y+h*0.2,z,h*0.1,h*0.8,false);
   {const l0=low.a.length;low.lathe([[h*0.115,0],[0,h*0.8]],4,col,40,x,y+h*0.2,z);ruffle(low.a,l0,x,y+h*0.2,z,h*0.115,h*0.8,false);}
  }else{ // broadleaf: mostly green, some maples turning
   const h=110+rnd()*110,q=X.site?1:rnd(),col=q<0.08?[.72,.2,.08]:(q<0.16?[.78,.55,.1]:[.2+rnd()*.06,.34+rnd()*.08,.14]);if(near&&!X.site)solid.push([x,z,4]);
   if(X.woods){grow(X,x,y,z,h,col[1]*2.6,q);return true;}
   if(lod<2)main.lathe([[3,0],[2,h*0.45]],4,[.32,.24,.16],0,x,y,z);
   {const r0=h*0.3,c0=main.a.length,l0=low.a.length;main.lathe([[0,0],[r0*0.75,0],[r0,h*0.18],[r0*0.8,h*0.4],[0,h*0.52]],lod<1?6:5,col,0,x,y+h*0.38,z);low.lathe([[0,0],[r0,h*0.24],[0,h*0.52]],4,col,40,x,y+h*0.38,z);ruffle(main.a,c0,x,y+h*0.38,z,r0,h*0.52,true);ruffle(low.a,l0,x,y+h*0.38,z,r0,h*0.52,true);}
  }
  animTag(main,a0,2,(x*0.013+z*0.007)%6.28);for(let q=a0;q<main.a.length;q+=12)main.a[q+10]=y;for(let q=0;q<low.a.length;q+=12){low.a[q+9]=(x*0.013+z*0.007)%6.28;low.a[q+10]=y;}X.flushTrees();return true;};
 return {tree,solid};
}
