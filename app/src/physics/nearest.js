// The nearest of thousands of points, asked for millions of times while a track is built: boxes around 8 points in a row, boxes around two of those, and so on. A box that is further away than the best point so far is left out.
const EACH=8,stack=new Int32Array(64),far=new Float64Array(64);

/** lists: [[[x, y], ...], ...], numbered one after the other. Points in a row should lie close together, as those of a road do. */
export function pointTree(lists){
 const n=lists.reduce((s,l)=>s+l.length,0),px=new Float64Array(n),py=new Float64Array(n);let q=0;for(const l of lists)for(const p of l){px[q]=p[0];py[q++]=p[1];}
 let first=1;while(first*EACH<n)first*=2; // node 1 is around everything, 2k and 2k + 1 are inside k
 const box=new Float64Array(first*8);for(let k=0;k<first*2;k++){box[k*4]=box[k*4+1]=Infinity;box[k*4+2]=box[k*4+3]=-Infinity;}
 for(let i=0;i<n;i++){const k=(first+(i/EACH|0))*4;box[k]=Math.min(box[k],px[i]);box[k+1]=Math.min(box[k+1],py[i]);box[k+2]=Math.max(box[k+2],px[i]);box[k+3]=Math.max(box[k+3],py[i]);}
 for(let k=first-1;k>0;k--){const o=k*4,a=k*8,b=a+4;box[o]=Math.min(box[a],box[b]);box[o+1]=Math.min(box[a+1],box[b+1]);box[o+2]=Math.max(box[a+2],box[b+2]);box[o+3]=Math.max(box[a+3],box[b+3]);}
 return {n,px,py,first,box};
}

/** The number of the nearest point, the lower one of two that are equally near, or -1 if none is nearer than the root of `within`. nearestPoint.best: its distance, squared. */
export function nearestPoint({n,px,py,first,box},x,y,within=Infinity){
 let best=within,index=-1,top=1;stack[0]=1;far[0]=0;
 while(top){
  let k=stack[--top];if(far[top]>best)continue;
  while(k<first){ // down to 8 points, the nearer box first
   const a=k*8,b=a+4,ax=box[a]>x?box[a]-x:x>box[a+2]?x-box[a+2]:0,ay=box[a+1]>y?box[a+1]-y:y>box[a+3]?y-box[a+3]:0,bx=box[b]>x?box[b]-x:x>box[b+2]?x-box[b+2]:0,by=box[b+1]>y?box[b+1]-y:y>box[b+3]?y-box[b+3]:0,da=ax*ax+ay*ay,db=bx*bx+by*by;
   if(da<=db){if(db<=best){stack[top]=k*2+1;far[top++]=db;}if(!(da<=best)){k=0;break;}k=k*2;}
   else{if(da<=best){stack[top]=k*2;far[top++]=da;}if(!(db<=best)){k=0;break;}k=k*2+1;}
  }
  if(!k)continue;
  for(let i=(k-first)*EACH,e=Math.min(i+EACH,n);i<e;i++){const dx=px[i]-x,dy=py[i]-y,d=dx*dx+dy*dy;if(d<best||d===best&&i<index){best=d;index=i;}}
 }
 nearestPoint.best=best;return index;
}
