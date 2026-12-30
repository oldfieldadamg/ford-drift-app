import { KINDS } from '../../physics/smash.js';
import { isRow, slicesOf } from '../../physics/standing.js';
import { elevAt } from '../../physics/terrain.js';
import { CAP_KIND } from '../../physics/track-data.js';

// Turns shapes just built into an object the car can knock over. The physics has its own list of them (the collider file's "props").
export function animTag(m,from,type,phase){for(let i=from;i<m.a.length;i+=12){m.a[i+9]=phase;m.a[i+11]+=20*type;}}

export function capBeg(X){const ms=[X.main,X.mFR,X.mDH,X.mGLH];return {ms,n:ms.map(m=>m.a.length),cb:X.rec.b.length,cc:X.rec.c.length};}
/** yb: which way it faces in the physics. turn: how much further its shape is turned, so that equal shapes are stored once. */
/** kind: any of KINDS (physics/smash.js). */
export function capEnd(X,s,x,z,kind,yb=0,turn=0){
 X.rec.b.length=s.cb;X.rec.c.length=s.cc;
 const face=yb+turn,c0=Math.cos(yb),s0=Math.sin(yb),c=Math.cos(face),sn=Math.sin(face),textures=['','fr','dh','glh'],parts=[];let hx=0.5,hz=0.5,h=1;
 s.ms.forEach((m,k)=>{if(m.a.length<=s.n[k])return;const a=m.a.splice(s.n[k]);
  for(let i=0;i<a.length;i+=12){const dx=a[i]-x,dz=a[i+2]-z,lx=dx*c-dz*sn,lz=dx*sn+dz*c;a[i]=lx;a[i+2]=lz;
   const nx=a[i+3],nz=a[i+5];a[i+3]=nx*c-nz*sn;a[i+5]=nx*sn+nz*c;hx=Math.max(hx,Math.abs(dx*c0-dz*s0));hz=Math.max(hz,Math.abs(dx*s0+dz*c0));h=Math.max(h,a[i+1]);}
  const key=shapeKey(X.shapes,a,textures[k]);
  parts.push(key);});
 if(!parts.length)return;
 // never leave an object standing on a road (tight layouts can fold back past where it was placed). X.byHand: each place was chosen, some on asphalt beside the course
 const nu=Math.max(1,Math.ceil(hx/12)),nv=Math.max(1,Math.ceil(hz/12));
 if(kind==='light'&&X.T.cruise)hx=hz=2.4; // the arms of a street lamp do hang over it
 if(!X.byHand)for(let u=0;u<=nu;u++)for(let v=0;v<=nv;v++){const lx=-hx+2*hx*u/nu,lz=-hz+2*hz*v/nv;if(X.onRoad(x+lx*c0+lz*s0,z-lx*s0+lz*c0,2))return;}
 // what the car hits: only the post of a flag or a sign on one leg, not the cloth or the board above it
 const old=CAP_KIND[kind],tip=old?.tip,post=tip&&!['bill','glh','hoard'].includes(kind),foot=v=>Math.max(1.6,post?Math.min(v,3):v);
 X.cap.push({kind,x,y:z,yaw:yb,turn,parts,hx:tip?foot(hx):hx,hz:tip?foot(hz):hz,h});
}
function shapeKey(shapes,a,texture){ // the shape already stored that looks the same, or a new one
 for(let n=0;;n++){const key=`${texture}|${a.length}|${n}`,s=shapes.get(key);
  if(!s){shapes.set(key,{vertices:a,texture});return key;}
  if(a.every((v,i)=>Math.abs(v-s.vertices[i])<0.03))return key;}
}

/** Builds something that can come loose (physics/smash.js) but stays part of the scenery until a car hits it: what the car can hit and the random numbers stay as they are. X.main is built flat, X.flat and X.small at their heights.
 *  kind: of KINDS. yaw: which way it stands, as MeshB.box turns things. own: it is as wide to the car as it looks, also where it stopped nobody up to now. box: [x, y, half length, half depth, height] of what is drawn elsewhere. */
export function loose(X,kind,yaw,build,{own=false,box}={}){
 if(!X.loose)return build(); // only the look is wanted
 const ms=[X.main,X.flat,X.small],from=ms.map(m=>m?.a?m.a.length:0),nb=X.rec.b.length,nc=X.rec.c.length,out=build();
 const c=Math.cos(yaw),s=Math.sin(yaw),lo=[Infinity,Infinity],hi=[-Infinity,-Infinity];
 if(!box){let top=0,x=0,z=0;
  ms.forEach((m,k)=>{if(m?.a)for(let i=from[k],a=m.a;i<a.length;i+=12){const u=a[i]*c-a[i+2]*s,v=a[i]*s+a[i+2]*c;lo[0]=Math.min(lo[0],u);hi[0]=Math.max(hi[0],u);lo[1]=Math.min(lo[1],v);hi[1]=Math.max(hi[1],v);}});
  if(lo[0]>hi[0])return out;
  const u=(lo[0]+hi[0])/2,v=(lo[1]+hi[1])/2;x=u*c+v*s;z=-u*s+v*c;const up=X.T.elev?elevAt(X.T,x,z):0;
  ms.forEach((m,k)=>{if(m?.a)for(let i=from[k],a=m.a;i<a.length;i+=12)top=Math.max(top,a[i+1]-(k?up:0));});
  box=[x,z,(hi[0]-lo[0])/2,(hi[1]-lo[1])/2,top];}
 const range=(a,b)=>Array.from({length:b-a},(_,k)=>a+k),[x,y,hx,hz,h]=box.map(tidy);
 X.loose.push([kind,x,y,Math.round(yaw*1e4)/1e4,hx,hz,h,range(nb,X.rec.b.length),range(nc,X.rec.c.length),...(own?[-1]:[])]);
 return out;
}
const TRUCKS=new Set(['f150_raptor_r','ford_bronco_4dr_2022','ford_f100_1970','chevrolet_s10_1990','ford_explorer_2020','chrysler_town_country_2005']);
/** A car that stands there until it is shoved. p: as in render/parked.js, half as long as hx, half as wide as hz. */
export function parkCar(X,p,hx,hz){const big=TRUCKS.has(p.id);X.parked.push(p);loose(X,big?'truck':'parked',-p.a,()=>X.rec.b.push([p.x,p.y,hx,hz,-p.a]),{box:[p.x,p.y,hx,hz,big?19:14]});}
const tidy=v=>Math.round(v*100)/100;
/** The wall that the last solid box is comes loose in so many pieces. off: middle of what is seen of it, across the box. */
export function looseWall(X,kind,many,off,deep,h){X.loose.push([kind,X.rec.b.length-1,many,tidy(off),deep,h]);}

const NEAR_PEOPLE=45,BEHIND=420; // units: nothing falls on people, and what keeps cars away from them stays
/** The list without what has to stay for the sake of the people. boxes: the solid boxes. */
export function keepPeople(list,boxes,people){
 if(!people.length)return list;
 const S=200,grid=new Map();for(const p of people){const k=Math.floor(p.x/S)+','+Math.floor(p.z/S);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);}
 const near=(x,z,r)=>{const n=Math.ceil(r/S),i=Math.floor(x/S),j=Math.floor(z/S);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(const p of grid.get((i+a)+','+(j+b))||[])if((p.x-x)**2+(p.z-z)**2<r*r)return true;return false;};
 const room=(kind,x,z,r)=>near(x,z,KINDS[kind].guard?BEHIND:NEAR_PEOPLE+r);
 return list.flatMap(l=>{
  if(!isRow(l))return room(l[0],l[1],l[2],Math.min(l[4],l[5]))?[]:[l];
  const stays=slicesOf(boxes[l[1]],l[2]).flatMap((p,k)=>room(l[0],p.x,p.z,0)?[k]:[]);
  return stays.length===l[2]?[]:[stays.length?[...l.slice(0,6),stays]:l];});
}
