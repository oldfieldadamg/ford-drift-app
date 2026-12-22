// Builds everything there is to see around a track, as plain numbers: no three.js, so it runs in Node.
// The build code is the live game's (same random numbers, same order), so scenery stands exactly where the collider files say.
import { trackQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { THEMES } from '../themes.js';
import { createChunks } from './chunks.js';
import { addTrackDetail } from './detail.js';
import { buildFeatures, buildGround } from './features.js';
import { MeshB } from './mesh.js';
import { buildNature } from './nature.js';
import { buildPadScene } from './pads.js';
import { buildRoads } from './road.js';
import { v26Scene, v27Scene, v29Crowds, v30Gallery } from './roadside.js';
import { buildStands } from './stands.js';
import { v30Env, v30Ground, v30Post } from './touge.js';
import { addUrban } from './urban.js';

/**
 * key    track id, track: sim.track after a start, pad: sim.pad
 * zones  true draws the drift zone markings (Drift mode)
 * Returns { chunks, arch, shapes, objects, solid, cones, walls, trunks, crowd }:
 *   chunks   see chunks.js
 *   arch     12-number vertices of the banner over the start
 *   shapes   { [shape key]: { vertices, texture } }, objects: [{ kind, x, y, yaw, turn, parts: [shape key], big }] the car can knock over
 *   solid    { b, c }, cones, walls, trunks: what the car can hit, in the collider file's form
 */
export function buildWorld({ key, track: T, pad, zones = false, block = 1600 }) {
 const E=THEMES[T.theme],n=T.pts.length,hw=T.width/2,rnd=mulberry(key.length*9973+n);
 const areaK=clamp(T.ww*T.wh/(3600*2600),1,4),mk=Math.max(1,Math.hypot(T.ww,T.wh)/2/4300);
 const rec={b:[],c:[],off:0},main=new MeshB(rec),mFR=new MeshB(),mDH=new MeshB(),mArch=new MeshB(),mGLH=new MeshB();
 const TG=T.theme==='touge'?(T.touge||{}):null,dirt=T.surf==='dirt',asp=(dirt&&!E.dirt)?[.55,.43,.3]:E.asphalt;
 const sim={SKID:pad}; // all trackQuery needs
 const at=(i,along,across)=>{i=T.open?clamp(i,0,n-1):((i%n)+n)%n;const p=T.pts[i],t=T.tan[i],nn=T.nrm[i];return [p[0]+t[0]*along+nn[0]*across,p[1]+t[1]*along+nn[1]*across];};
 const yawOf=i=>{i=T.open?clamp(i,0,n-1):((i%n)+n)%n;return -Math.atan2(T.tan[i][1],T.tan[i][0]);};
 const onRoad=(x,z,m)=>trackQuery(sim,T,x,z).d<hw+m;
 const farFromTrack=(x,z,m)=>trackQuery(sim,T,x,z).d>hw+m;
 const clearRect=(i,a0,a1,c0,c1,m)=>{const na=Math.max(1,Math.ceil((a1-a0)/15)),nc=Math.max(1,Math.ceil((c1-c0)/15));
  for(let u=0;u<=na;u++)for(let v=0;v<=nc;v++){const p=at(i,a0+(a1-a0)*u/na,c0+(c1-c0)*v/nc);if(onRoad(p[0],p[1],m))return false;}return true;};
 const chunks=createChunks(block);
 let lift=T.elev?T:null; // until the hills are in place, things are built flat and lifted when they are finished
 const flush=()=>{chunks.add(main.a,lift);main.a.length=0;};
 const X={T,TG,E,sim,pad,zones,rec,main,mFR,mDH,mArch,mGLH,rnd,at,yawOf,onRoad,farFromTrack,clearRect,hw,n,areaK,mk,dirt,asp,flush,
  gs:null,crowd:[],cap:[],shapes:new Map(),cones:[],walls:[],trunks:[]};
 if(!T.elev)main.quad([-9000,0,-9000],[T.ww+9000,0,-9000],[T.ww+9000,0,T.wh+9000],[-9000,0,T.wh+9000],E.ground,11,[0,1,0]);
 if(T.pad)buildPadScene(X);else{
  buildRoads(X);flush();
  buildStands(X);
  if(TG)v30Gallery(X);else v29Crowds(X);
  for(let s=-1;s<=1;s+=2)for(let k=0;k<6;k++){const p=at(0,k*40-80,s*(hw+26));if(!onRoad(p[0],p[1],8))X.cones.push(p);} // start straight
  if(!TG)addTrackDetail(X);
  if(zones)v26Scene(X);
  if(TG)v30Env(X);else v27Scene(X);
  rec.off++;buildFeatures(X);rec.off--;
 }
 flush();
 if(!E.dirt&&!TG&&!T.rural)addUrban(X);
 buildNature(X);flush();
 const solid={b:rec.b.slice(),c:rec.c.slice()};
 lift=null;
 if(T.elev){if(T.dem)v30Ground(X);else buildGround(X);flush();}
 if(TG){v30Post(X);flush();}
 return {chunks:chunks.done(),arch:mArch.a,shapes:Object.fromEntries(X.shapes),objects:X.cap,solid,cones:X.cones,walls:X.walls,trunks:X.trunks,crowd:X.crowd};
}
