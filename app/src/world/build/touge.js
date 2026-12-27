// Mountain roads: hillside, guard rails, retaining walls, corner boards, forest and lakes.
import { grow } from './woods.js';
import { elevAt } from '../../physics/terrain.js';
import { trackQuery } from '../../physics/track.js';
import { animTag, capBeg, capEnd } from './capture.js';
export function v30Ground(X){
 const {T,main,E}=X,A=T.elev.area,hw=T.width/2,gnd=E.ground;
 // the ground dips a little under the road edges (a roadside gutter), so the coarser ground never shows through the road
 const y0=(x,z)=>elevAt(T,x,z)-1.5,yd=(x,z)=>{let h=elevAt(T,x,z)-1.5;const q=trackQuery(X.sim,T,x,z,hw+90).d;if(q<hw+90)h-=16*Math.min(1,(hw+90-q)/50);return h;};let y=y0;
 const C=500,S=8,gx0=A.x0,gz0=A.z0,ncx=Math.floor((A.nx-1)*A.G/C),ncz=Math.floor((A.nz-1)*A.G/C),band=new Uint8Array(ncx*ncz);
 const RR=hw+520;T.pts.forEach((p,i)=>{if(i%4)return;const a0=Math.floor((p[0]-RR-gx0)/C),a1=Math.floor((p[0]+RR-gx0)/C),b0=Math.floor((p[1]-RR-gz0)/C),b1=Math.floor((p[1]+RR-gz0)/C);
  for(let a=Math.max(0,a0);a<=Math.min(ncx-1,a1);a++)for(let b=Math.max(0,b0);b<=Math.min(ncz-1,b1);b++)band[b*ncx+a]=1;});
 const rock=[.36,.35,.31],nrm=(x,z,e)=>{const dx=y(x+e,z)-y(x-e,z),dz=y(x,z+e)-y(x,z-e),l=Math.hypot(dx,2*e,dz);return [-dx/l,2*e/l,-dz/l];};
 const colAt=(n,h)=>{const st=Math.min(1,Math.max(0,(0.86-n[1])/0.22)),k=0.92+0.1*Math.sin(h*0.0011);return [(gnd[0]+(rock[0]-gnd[0])*st)*k,(gnd[1]+(rock[1]-gnd[1])*st)*k,(gnd[2]+(rock[2]-gnd[2])*st)*k];};
 const isB=(a,b)=>a>=0&&b>=0&&a<ncx&&b<ncz&&band[b*ncx+a]===1;
 // a cliff between two stacked roads stands back a step, so that it does not lean over the lower one
 const e=C/S,F=4,f=e/F,back=(x,z)=>{let h=yd(x,z);if(trackQuery(X.sim,T,x,z,hw+18+f*1.5).d<hw+18+f*1.5)for(let k=0;k<9;k++){const px=x+(k%3-1)*f,pz=z+(Math.floor(k/3)-1)*f,p=elevAt(T,px,pz)-3;if(p<h&&trackQuery(X.sim,T,px,pz,hw+18).d<hw+18)h=p;}return h;};
 // the corners of the fine cells (e apart), counted over the whole map. Beside a coarse cell they follow its straight edge so there are no cracks
 const corners=new Map(),cuts=new Map(),line=(x0,z0,x1,z1,t)=>yd(x0,z0)*(1-t)+yd(x1,z1)*t;
 const corner=(i,j)=>{const key=i+','+j;let h=corners.get(key);if(h!==undefined)return h;const u=i%S,v=j%S,a=(i-u)/S,b=(j-v)/S,x=gx0+i*e,z=gz0+j*e;
  if(!u&&v&&!(isB(a-1,b)&&isB(a,b)))h=line(x,z-v*e,x,z+(S-v)*e,v/S);else if(!v&&u&&!(isB(a,b-1)&&isB(a,b)))h=line(x-u*e,z,x+(S-u)*e,z,u/S);else h=back(x,z);
  corners.set(key,h);return h;};
 const flat=(h,fu,fv)=>fu>=fv?h[0]+(h[1]-h[0])*fu+(h[2]-h[1])*fv:h[0]+(h[2]-h[3])*fu+(h[3]-h[0])*fv; // the height of the two triangles of a cell
 // where switchbacks stack close together the fine cells are too coarse: these are split 4x4, and so are all that would show through the road or its shoulder
 const cut=(i,j)=>{if(i<0||j<0||!isB(Math.floor(i/S),Math.floor(j/S)))return false;const key=i+','+j;let is=cuts.get(key);if(is!==undefined)return is;
  const x=gx0+i*e,z=gz0+j*e,h=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)],edge=hw+18;is=Math.abs(yd(x+e/2,z+e/2)-(h[0]+h[1]+h[2]+h[3])/4)>5;
  if(!is&&trackQuery(X.sim,T,x+e/2,z+e/2,edge+e).d<edge+e*0.71)for(let v=0;v<=F&&!is;v++)for(let u=0;u<=F&&!is;u++){const px=x+e*u/F,pz=z+e*v/F;is=flat(h,u/F,v/F)>elevAt(T,px,pz)-2&&trackQuery(X.sim,T,px,pz,edge).d<edge;}
  cuts.set(key,is);return is;};
 const quad=(q0,q1,q2,q3)=>{for(const q of [q0,q1,q2,q0,q2,q3])main.v(q[0],q[1],q[2],11);};
 for(let b=0;b<ncz;b++)for(let a=0;a<ncx;a++){
  const xa=gx0+a*C,za=gz0+b*C;
  if(!isB(a,b)){y=y0;const V=[[0,0],[C,0],[C,C],[0,C]].map(([u,v])=>{const x=xa+u,z=za+v,h=y(x,z),n=nrm(x,z,60);return [[x,h,z],n,colAt(n,h)];});quad(...V);continue;}
  y=yd;
  const V=[];for(let v=0;v<=S;v++)for(let u=0;u<=S;u++){const x=xa+C*u/S,z=za+C*v/S,h=corner(a*S+u,b*S+v),n=nrm(x,z,20);V.push([[x,h,z],n,colAt(n,h)]);}
  for(let v=0;v<S;v++)for(let u=0;u<S;u++){const q0=V[v*(S+1)+u],q1=V[v*(S+1)+u+1],q2=V[(v+1)*(S+1)+u+1],q3=V[(v+1)*(S+1)+u],i=a*S+u,j=b*S+v;
   if(!cut(i,j)){quad(q0,q1,q2,q3);continue;}
   // an edge beside a cell that is not split stays straight, so neighbours still meet
   const xs=q0[0][0],zs=q0[0][2],h=[q0,q1,q2,q3].map(q=>q[0][1]),left=!cut(i-1,j),right=!cut(i+1,j),top=!cut(i,j-1),low=!cut(i,j+1),W=[];
   for(let vv=0;vv<=F;vv++)for(let uu=0;uu<=F;uu++){const x=xs+e*uu/F,z=zs+e*vv/F,end=(uu===0||uu===F)&&(vv===0||vv===F);
    const g=end||(uu===0&&left)||(uu===F&&right)||(vv===0&&top)||(vv===F&&low)?flat(h,uu/F,vv/F):back(x,z),nn=nrm(x,z,8);W.push([[x,g,z],nn,colAt(nn,g)]);}
   for(let vv=0;vv<F;vv++)for(let uu=0;uu<F;uu++){const k=vv*(F+1)+uu;quad(W[k],W[k+1],W[k+F+2],W[k+F+1]);}}
 }
}
/* road furniture (built flat, then lifted onto the terrain with the road): guard rails on the valley side,
   concrete retaining walls where the hill rises, delineator posts, chevron boards on the hairpins */
export function v30Env(X){
 const {T,main,at,yawOf,hw,n,rnd}=X,EL=T.elev,eh=EL&&EL.eh;
 const side=(i,s)=>{if(!EL)return 0;let r=-1e9,lo=1e9;for(const o of [hw+30,hw+70,hw+150]){const p=at(i,0,s*o);const h=(o<hw+100?EL.f(p[0],p[1]):EL.raw(p[0],p[1]))-eh[i];r=Math.max(r,h);lo=Math.min(lo,h);}
  return r>25?r:lo;}; // terrain rise (+) or drop (-) beside the road, in units
 const rail=[.9,.9,.88],post=[.55,.56,.58],conc=[.6,.6,.57];
 const seg=(i,j,off,sy,sz,y,col,m)=>{const a=at(i,0,off),b=at(j,0,off),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return;
  main.box((a[0]+b[0])/2,y,(a[1]+b[1])/2,L+0.6,sy,sz,col,m,-Math.atan2(b[1]-a[1],b[0]-a[0]));};
 const tall=r=>Math.min(320,Math.max(26,(r||0)+10));
 // the top of a wall runs on to the pieces beside it, without steps. before, after: how far the hill rises there, null at the end of the wall
 const slope=(from,p,q,h,before,after)=>{const hp=before===null?h:(h+tall(before))/2,hq=after===null?h:(h+tall(after))/2;
  for(let v=from,a=main.a;v<a.length;v+=12)if(a[v+1]<h/2)a[v+1]-=30;else a[v+1]=Math.hypot(a[v]-p[0],a[v+2]-p[1])<Math.hypot(a[v]-q[0],a[v+2]-q[1])?hp:hq;};
 // rails and walls keep to the height of their road, also where another bend of it lies right below
 const level=(from,i,j,p,q)=>{if(!eh)return;for(let v=from,a=main.a;v<a.length;v+=12){const x=a[v],z=a[v+2],k=Math.hypot(x-p[0],z-p[1])<Math.hypot(x-q[0],z-q[1])?i:j;a[v+1]+=eh[k]-elevAt(T,x,z);}};
 const ST=4,kind=[[],[]],rises=[[],[]],WL=X.walls;
 [1,-1].forEach((s,si)=>{for(let i=0;i<n-1;i+=ST){
  const rise=side(Math.min(n-1,i+ST/2),s),k=T.kap[i],outer=(k>0?-1:1)===s&&Math.abs(k)>1/400;
  const pc=at(i,0,s*(hw+12)),pe=at(Math.min(n-1,i+ST),0,s*(hw+12)),pm=at(Math.min(n-1,i+ST/2),0,s*(hw+12));kind[si].push(X.onRoad(pc[0],pc[1],5)||X.onRoad(pe[0],pe[1],5)||X.onRoad(pm[0],pm[1],5)?3:(rise<-25||outer||!EL?(rise>40?2:1):(rise>40?2:0)));rises[si].push(rise);}});
 [1,-1].forEach((s,si)=>{const K=kind[si];
  for(let q=0;q<K.length;q++){const i=q*ST,j=Math.min(n-1,i+ST);
   if(i<6||i>n-8)continue; // leave the start and finish clear
   if(K[q]===1){const from=main.a.length;seg(i,j,s*(hw+9),3.4,0.9,6.2,rail,10);{const a=at(i,0,s*(hw+9)),b=at(j,0,s*(hw+9));X.rec.b.push([(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])/2+0.3,1.5,-Math.atan2(b[1]-a[1],b[0]-a[0])]);}X.rec.off++;const p=at(i,0,s*(hw+9.8));main.box(p[0],3.6,p[1],1.2,7.2,1.2,post,10,yawOf(i));X.rec.off--;level(from,i,j,at(i,0,s*(hw+9)),at(j,0,s*(hw+9)));}
   else if(K[q]===2){const hh=tall(rises[si][q]);{const from=main.a.length;seg(i,j,s*(hw+12),hh,4,hh/2,conc,7);slope(from,at(i,0,s*(hw+12)),at(j,0,s*(hw+12)),hh,q&&K[q-1]===2?rises[si][q-1]:null,K[q+1]===2?rises[si][q+1]:null);level(from,i,j,at(i,0,s*(hw+12)),at(j,0,s*(hw+12)));}{const A=at(i,0,s*(hw+12)),B=at(j,0,s*(hw+12)),ry=-Math.atan2(B[1]-A[1],B[0]-A[0]);WL.push({x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,hx:Math.hypot(B[0]-A[0],B[1]-A[1])/2+4,hz:8,c:Math.cos(ry),s:Math.sin(ry),top:(eh?eh[i]:0)+hh});}if(q%3===0){X.rec.off++;seg(i,j,s*(hw+11.4),1.2,0.4,0.7,[.25,.27,.24],0);X.rec.off--;}}
   else if(q%8===0&&(()=>{const p=at(i,0,s*(hw+11));return trackQuery(X.sim,T,p[0],p[1]).d>hw+4;})()){X.rec.off++;const p=at(i,0,s*(hw+11));main.box(p[0],4.5,p[1],0.9,9,0.9,[.95,.95,.95],0,yawOf(i));main.box(p[0],8.6,p[1],1,1.2,1.1,[1,.5,.1],2,yawOf(i));X.rec.off--;}
  }});
 // chevron boards on the outside of every tight bend, pointing the way round
 let last=-99;
 for(let i=20;i<n-20;i++){const k=T.kap[i];if(Math.abs(k)<1/230||i-last<45)continue;
  if(Math.abs(k)<Math.abs(T.kap[i-1])||Math.abs(k)<Math.abs(T.kap[i+1]))continue;last=i;
  const outer=k>0?-1:1,dir=-outer;
  for(let o=-24;o<=24;o+=12){const j=Math.max(0,Math.min(n-1,i+o)),t=T.tan[j],nn=T.nrm[j],c=at(j,0,outer*(hw+21));
   if(X.onRoad(c[0],c[1],8))continue;
   const P=(u,v,f)=>[c[0]+nn[0]*u*dir-t[0]*f,v,c[1]+nn[1]*u*dir-t[1]*f],nf=[-t[0],0,-t[1]];
   const cs=capBeg(X);X.rec.off++;
   main.box(c[0],6,c[1],1,12,1,post,10,yawOf(j));
   main.quad(P(-7,12,0),P(7,12,0),P(7,28,0),P(-7,28,0),[1,.82,.05],6,nf);
   main.quad(P(7,12,-0.05),P(-7,12,-0.05),P(-7,28,-0.05),P(7,28,-0.05),[.4,.4,.42],0,[t[0],0,t[1]]);
   main.quad(P(-5.5,26,0.3),P(-2.3,26,0.3),P(4.5,20,0.3),P(1.3,20,0.3),[.05,.05,.05],6,nf);
   main.quad(P(1.3,20,0.3),P(4.5,20,0.3),P(-2.3,14,0.3),P(-5.5,14,0.3),[.05,.05,.05],6,nf);
   X.rec.off--;capEnd(X,cs,c[0],c[1],'board',yawOf(j));}
 }
}
/* after the terrain is applied: dense cedar-and-maple forest, lakes */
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
export function forester(X,free){
 const {T,main,rnd}=X,low=X.mLow,occ=new Set(),cell=(x,z)=>Math.floor(x/14)*1e6+Math.floor(z/14),solid=[];
 // leaves: lit like a ball or a cone, with an uneven rim, so that the few triangles do not show. No random numbers: they place the trees.
 const ruffle=(a,from,x,y,z,r,h,ball)=>{for(let i=from;i<a.length;i+=12){const dx=a[i]-x,dz=a[i+2]-z,d=Math.hypot(dx,dz);if(d<r*0.3)continue;
  const w=Math.round(Math.atan2(dz,dx)*20)+Math.round((a[i+1]-y)*3)*7+Math.round(x+z),q=Math.sin(w*12.9898)*43758.5453,u=q-Math.floor(q),k=0.8+0.38*u;
  a[i]=x+dx*k;a[i+2]=z+dz*k;a[i+1]+=(u-0.5)*h*(ball?0.12:0.09);
  if(ball){const v=(a[i+1]-y)/h*2-1,l=Math.hypot(1,v);a[i+3]=dx/d/l;a[i+4]=v/l;a[i+5]=dz/d/l;}}};
 const tree=(x,z,lod,near)=>{const c=cell(x,z);if(occ.has(c)||!free(x,z,near))return false;
  occ.add(c);const y=elevAt(T,x,z)-2,a0=main.a.length,r=rnd();
  if(r<0.68){ // sugi (Japanese cedar): tall, dark, narrow
   const h=170+rnd()*170,g=0.8+rnd()*0.35,col=[.09*g,.2*g,.1*g];if(near)solid.push([x,z,4]);
   if(X.woods){grow(X,x,y,z,h,g);return true;}
   if(lod<2)main.lathe([[3.2,0],[2,h*0.35]],4,[.3,.2,.13],0,x,y,z);
   const c0=main.a.length;
   if(lod<1){main.lathe([[0,0],[h*0.12,0],[0,h*0.5]],6,col,0,x,y+h*0.22,z);main.lathe([[h*0.085,0],[0,h*0.5]],6,col,0,x,y+h*0.5,z);}
   else main.lathe([[0,0],[h*0.11,0],[0,h*0.82]],5,col,0,x,y+h*0.18,z);
   ruffle(main.a,c0,x,y+h*0.2,z,h*0.1,h*0.8,false);
   {const l0=low.a.length;low.lathe([[h*0.115,0],[0,h*0.8]],4,col,40,x,y+h*0.2,z);ruffle(low.a,l0,x,y+h*0.2,z,h*0.115,h*0.8,false);}
  }else{ // broadleaf: mostly green, some maples turning
   const h=110+rnd()*110,q=rnd(),col=q<0.08?[.72,.2,.08]:(q<0.16?[.78,.55,.1]:[.2+rnd()*.06,.34+rnd()*.08,.14]);if(near)solid.push([x,z,4]);
   if(X.woods){grow(X,x,y,z,h,col[1]*2.6,q);return true;}
   if(lod<2)main.lathe([[3,0],[2,h*0.45]],4,[.32,.24,.16],0,x,y,z);
   {const r0=h*0.3,c0=main.a.length,l0=low.a.length;main.lathe([[0,0],[r0*0.75,0],[r0,h*0.18],[r0*0.8,h*0.4],[0,h*0.52]],lod<1?6:5,col,0,x,y+h*0.38,z);low.lathe([[0,0],[r0,h*0.24],[0,h*0.52]],4,col,40,x,y+h*0.38,z);ruffle(main.a,c0,x,y+h*0.38,z,r0,h*0.52,true);ruffle(low.a,l0,x,y+h*0.38,z,r0,h*0.52,true);}
  }
  animTag(main,a0,2,(x*0.013+z*0.007)%6.28);for(let q=a0;q<main.a.length;q+=12)main.a[q+10]=y;for(let q=0;q<low.a.length;q+=12){low.a[q+9]=(x*0.013+z*0.007)%6.28;low.a[q+10]=y;}X.flushTrees();return true;};
 return {tree,solid};
}
export function v30Post(X){
 const {T,main,rnd,hw}=X,A=T.dem?T.elev.area:null,lakes=A?A.lakes:[];
 const inLake=(x,z)=>lakes.some(L=>inPolygon(L.poly,x,z));
 for(const L of lakes){const tr=triangles(L.poly),y=L.y+2,col=[.12,.25,.33];
  for(const t of tr){const a=L.poly[t[0]],b=L.poly[t[1]],c=L.poly[t[2]];main.v([a[0],y,a[1]],[0,1,0],col,10);main.v([b[0],y,b[1]],[0,1,0],col,10);main.v([c[0],y,c[1]],[0,1,0],col,10);
   main.v([a[0],y,a[1]],[0,1,0],col,10);main.v([c[0],y,c[1]],[0,1,0],col,10);main.v([b[0],y,b[1]],[0,1,0],col,10);}}
 X.flushWide(); // lakes show from any distance
 const P=T.pts,n=P.length;
 const {tree,solid}=forester(X,(x,z,near)=>{const d=trackQuery(X.sim,T,x,z,hw+58).d;return d>=hw+(near?58:42)&&Math.hypot(x-P[0][0],z-P[0][1])>=420&&!(lakes.length&&inLake(x,z));});
 // band right beside the road (dense), the slopes beyond, then scattered over the rest of the map
 for(let k=0;k<n*0.75;k++){const i=(rnd()*n)|0,s=rnd()<.5?-1:1,ac=s*(hw+60+Math.pow(rnd(),1.4)*300),p=X.at(i,(rnd()-.5)*10,ac);tree(p[0],p[1],0,true);}
 for(let k=0;k<n*0.6;k++){const i=(rnd()*n)|0,s=rnd()<.5?-1:1,ac=s*(hw+340+rnd()*1300),p=X.at(i,(rnd()-.5)*30,ac);tree(p[0],p[1],1,false);}
 for(let k=0;k<4500;k++){const x=rnd()*T.ww,z=rnd()*T.wh;tree(x,z,2,false);}
 X.trunks=solid.filter(([x,z])=>trackQuery(X.sim,T,x,z).d<=hw+140);
}
