// Shape building for scenery, copied from the live game's MeshB. A vertex is 12 numbers: position, normal, colour, uv, material.
// Materials: 0 plain, 1 wall with windows, 2 lamp, 3 ribbed steel, 4 glass, 5 picture, 6 flat colour, 7 concrete, 8 paint on the road, 9 rock, 10 metal, 11 ground, 12 asphalt, 14 a building's strip of windows.
// 15 gravel and 16 grass whatever their colour, 17 ribbed steel without rust, 18 a wall of brick or plaster without windows, 19 shop windows: as 14, but dark, since what they mirror is the street and not the sky.
// Plus 40 for a tree, 60 for flag cloth: things that can move.
import { putRock } from './rock.js';
function normalOf(a,b,c){
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
 const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;return [nx/l,ny/l,nz/l];
}
export class MeshB {
 /** rec notes the outline of every solid shape, exactly as the live game does: { b: boxes, c: circles, off } */
 constructor(rec){this.a=[];this.rec=rec;}
 v(p,n,c,m,u,w){const a=this.a,i=a.length;a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];a[i+3]=n[0];a[i+4]=n[1];a[i+5]=n[2];a[i+6]=c[0];a[i+7]=c[1];a[i+8]=c[2];a[i+9]=u||0;a[i+10]=w||0;a[i+11]=m;} // millions of times: quicker than push
 tri(a,b,c,col,m,n=normalOf(a,b,c)){this.v(a,n,col,m);this.v(b,n,col,m);this.v(c,n,col,m);}
 quad(a,b,c,d,col,m,n=normalOf(a,b,c),uv){
  const t=uv||[0,0,1,1];
  this.v(a,n,col,m,t[0],t[1]);this.v(b,n,col,m,t[2],t[1]);this.v(c,n,col,m,t[2],t[3]);
  this.v(a,n,col,m,t[0],t[1]);this.v(c,n,col,m,t[2],t[3]);this.v(d,n,col,m,t[0],t[3]);
 }
 box(cx,cy,cz,sx,sy,sz,col,m,ry=0){
  const rec=this.rec;if(rec&&!rec.off&&cy-sy/2<3.5&&sy>=3&&sx>=0.8&&sz>=0.8){if(m===7&&Math.min(sx,sz)<=5)rec.concrete?.push(rec.b.length);rec.b.push([cx,cz,sx/2,sz/2,ry]);} // concrete: numbers of the boxes that are barriers or walls of concrete, for the sparks
  const c=Math.cos(ry),s=Math.sin(ry),hx=sx/2,hy=sy/2,hz=sz/2;
  const P=(x,y,z)=>[cx+x*c+z*s,cy+y,cz-x*s+z*c],N=(x,y,z)=>[x*c+z*s,y,-x*s+z*c];
  const f=(p,q,r,t,n)=>this.quad(P(...p),P(...q),P(...r),P(...t),col,m,N(...n));
  f([-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz],[0,0,1]);
  f([hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz],[0,0,-1]);
  f([hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz],[1,0,0]);
  f([-hx,-hy,-hz],[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz],[-1,0,0]);
  f([-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz],[-hx,hy,-hz],[0,1,0]);
  f([-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[0,-1,0]);
 }
 lathe(prof,seg,col,m,cx=0,cy=0,cz=0){
  for(let i=0;i<prof.length-1;i++){
   const r0=prof[i][0],y0=prof[i][1],r1=prof[i+1][0],y1=prof[i+1][1],nr=y1-y0,ny=-(r1-r0),l=Math.hypot(nr,ny)||1;
   for(let k=0;k<seg;k++){
    const a0=k/seg*6.28319,a1=(k+1)/seg*6.28319,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const A=[cx+r0*c0,cy+y0,cz+r0*s0],B=[cx+r0*c1,cy+y0,cz+r0*s1],C=[cx+r1*c1,cy+y1,cz+r1*s1],D=[cx+r1*c0,cy+y1,cz+r1*s0];
    const n0=[nr/l*c0,ny/l,nr/l*s0],n1=[nr/l*c1,ny/l,nr/l*s1];
    if(r0>0){this.v(A,n0,col,m);this.v(B,n1,col,m);this.v(C,n1,col,m);} // a point has no area
    if(r1>0){this.v(A,n0,col,m);this.v(C,n1,col,m);this.v(D,n0,col,m);}
   }
  }
 }
 cyl(cx,cy,cz,r,h,seg,col,m){const rec=this.rec;if(rec&&!rec.off&&cy<1&&h>=3&&r>=0.5)rec.c.push([cx,cz,Math.max(r,2.5)]);this.lathe([[0,0],[r,0],[r,h],[0,h]],seg,col,m,cx,cy,cz);}
 cone(cx,cy,cz,r,h,seg,col,m){this.lathe([[r,0],[0,h]],seg,col,m,cx,cy,cz);}
 /** round: light it like a ball, for leaves; without it every face is flat, for rocks. */
 blob(cx,cy,cz,rx,ry,rz,seg,col,m,rnd,round=false){
  const from=this.a.length;
  const rec=this.rec;if(rec&&!rec.off&&cy-ry<2&&Math.min(rx,rz)>=4)rec.c.push([cx,cz,Math.min(rx,rz)*0.85]);
  if(m===9&&!round){let luck=0,turn=0;for(let k=0;k<seg*7;k++){const r=rnd();if(k===0)luck=r;else if(k===1)turn=r*6.28319;}return putRock(this,[cx,cy,cz],[rx,ry,rz],col,m,luck,turn);} // as many random numbers as below
  const rows=4,pts=[];
  for(let i=0;i<=rows;i++){const el=-Math.PI/2+Math.PI*i/rows,row=[];
   for(let k=0;k<seg;k++){const az=k/seg*6.28319,j=(i===0||i===rows)?1:(0.82+0.3*rnd());
    row.push([cx+Math.cos(el)*Math.cos(az)*rx*j,cy+Math.sin(el)*ry*j,cz+Math.cos(el)*Math.sin(az)*rz*j]);}
   pts.push(row);}
  for(let i=0;i<rows;i++)for(let k=0;k<seg;k++){
   const k2=(k+1)%seg,sh=0.85+0.3*rnd();
   const a=pts[i][k],b=pts[i][k2],c=pts[i+1][k2],d=pts[i+1][k],cc=[col[0]*sh,col[1]*sh,col[2]*sh];
   if(i===0)this.tri(a,c,d,cc,m);else if(i===rows-1)this.tri(a,b,c,cc,m);else this.quad(a,b,c,d,cc,m); // triangles at the ends
  }
  if(round)for(let i=from,a=this.a;i<a.length;i+=12){const x=(a[i]-cx)/rx,y=(a[i+1]-cy)/ry,z=(a[i+2]-cz)/rz,l=Math.hypot(x,y,z)||1;a[i+3]=x/l;a[i+4]=y/l;a[i+5]=z/l;}
 }
}
