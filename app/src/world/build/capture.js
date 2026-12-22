// Turns shapes just built into an object the car can knock over. The physics has its own list of them (the collider file's "props").
export function animTag(m,from,type,phase){for(let i=from;i<m.a.length;i+=12){m.a[i+9]=phase;m.a[i+11]+=20*type;}}

export function capBeg(X){const ms=[X.main,X.mFR,X.mDH,X.mGLH];return {ms,n:ms.map(m=>m.a.length),cb:X.rec.b.length,cc:X.rec.c.length};}
/** yb: which way it faces in the physics. turn: how much further its shape is turned, so that equal shapes are stored once. */
export function capEnd(X,s,x,z,kind,yb=0,turn=0){
 X.rec.b.length=s.cb;X.rec.c.length=s.cc;
 const face=yb+turn,c=Math.cos(face),sn=Math.sin(face),textures=['','fr','dh','glh'],parts=[];let hx=0.5,hz=0.5;
 s.ms.forEach((m,k)=>{if(m.a.length<=s.n[k])return;const a=m.a.splice(s.n[k]);
  for(let i=0;i<a.length;i+=12){const dx=a[i]-x,dz=a[i+2]-z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;a[i]=lx;a[i+2]=lz;
   const nx=a[i+3],nz=a[i+5];a[i+3]=nx*c-nz*sn;a[i+5]=nx*sn+nz*c;hx=Math.max(hx,Math.abs(lx));hz=Math.max(hz,Math.abs(lz));}
  const key=shapeKey(X.shapes,a,textures[k]);
  parts.push(key);});
 if(!parts.length)return;
 // never leave an object standing on a road (tight layouts can fold back past where it was placed)
 const nu=Math.max(1,Math.ceil(hx/12)),nv=Math.max(1,Math.ceil(hz/12));
 for(let u=0;u<=nu;u++)for(let v=0;v<=nv;v++){const lx=-hx+2*hx*u/nu,lz=-hz+2*hz*v/nv;if(X.onRoad(x+lx*c+lz*sn,z-lx*sn+lz*c,2))return;}
 const big=Math.max(hx,hz);
 X.cap.push({kind,x,y:z,yaw:yb,turn,parts,big});
}
function shapeKey(shapes,a,texture){ // the shape already stored that looks the same, or a new one
 for(let n=0;;n++){const key=`${texture}|${a.length}|${n}`,s=shapes.get(key);
  if(!s){shapes.set(key,{vertices:a,texture});return key;}
  if(a.every((v,i)=>Math.abs(v-s.vertices[i])<0.03))return key;}
}
