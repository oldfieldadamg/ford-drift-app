// Builds everything there is to see around a track, as plain numbers: no three.js, so it runs in Node.
// The build code is the live game's (same random numbers, same order), so scenery stands exactly where the collider files say.
import { undergrowth } from './woods.js';
import { createGaps, hasGroves, plantGroves } from './groves.js';
import { trackQuery } from '../../physics/track.js';
import { clamp, mulberry } from '../../physics/util.js';
import { THEMES } from '../themes.js';
import { keepPeople } from './capture.js';
import { FAR, FAR_TREES, SMALL, TREES, createChunks } from './chunks.js';
import { addTrackDetail } from './detail.js';
import { buildDirtPad } from './dirt-pad.js';
import { buildFeatures, buildGround } from './features.js';
import { MeshB } from './mesh.js';
import { createPeople, placeWorkers } from './people.js';
import { buildMeasured, buildPark, buildProvingGround, paintSite, paintVenue, placesVenue, plantVenue, siteOf, standSite, v30Env, v30Ground, v30Post, wallVenue } from './door.js';
import { buildNature } from './nature.js';
import { buildPadScene } from './pads.js';
import { buildRoads } from './road.js';
import { v27Scene, v29Crowds, v30Gallery } from './roadside.js';
import { buildStands } from './stands.js';
import { buildStrip } from './strip.js';
import { addUrban } from './urban.js';

/**
 * key    track id, track: sim.track after a start, pad: sim.pad
 * guests   who stands and sits on those pieces, from guestsOf() there
 * dressed  the track has our own scenery (render/dressing.js), its file { country }: leaves out what that replaces
 * countryside  the module countryside.js, if the track's file has a country: it is not in the start download
 * woods  true: the trees of a mountain road go into trees instead of chunks, and more grows under them, see woods.js
 * groves the set of trees (world/grown.js) for the simple trees of the plain and whole woods, which go into trees then, see groves.js
 * only   for the park on several threads (world/helper.js): 'ground' returns { many, make(k): the chunks of a piece of the ground }, 'rest' all of it but the ground
 * Returns { chunks, arch, shapes, objects, solid, cones, walls, trunks, crowd, people }:
 *   chunks   see chunks.js
 *   arch     12-number vertices of the banner over the start
 *   shapes   { [shape key]: { vertices, texture } }, objects: [{ kind, x, y, yaw, turn, parts: [shape key], hx, hz, h }] the car can knock over
 *   solid    { b, c, concrete }, cones, walls, trunks: what the car can hit, in the collider file's form
 *   loose    what can come loose of all that, see physics/standing.js
 *   boards   [{ text: [title, line below, style], corners, normal }], only on the proving ground, the rock trail and in a town
 *   art      murals and the rubber on the ground, only in the Burn Yard, see world/yard-art.js
 *   signals  the lenses of the traffic lights, see drawSignals() in town.js
 *   trees    [{ x, y, z, kind, tall, turn, tint, bush }], only in the park and with woods, see render/trees.js
 *   grove    what grows there, from regions.js, only at real circuits
 *   grown    which files the trees are from, see core/growth.js. free: (x, z, room) => nothing stands there, only with groves
 *   camp     what moves at the park's base camp, see render/camp-life.js
 *   streams  creeks and waterfalls of the park's mountains, see render/streams.js
 *   parked   trucks that stand around, see render/parked.js
 *   pits     [x, y, yaw, side of the road] of the pit building, for tools/venues.mjs
 *   city     which of the solid things are the city's that `country` leaves out, woods: [[x, y, r]] the trees it brings; both for tools/venues.mjs
 *   crowd    [[x, y]] where there are people, for the sound; people: each of them, see people.js
 */
export function buildWorld({ key, track: T, pad, woods = false, groves = false, dressed = false, guests = [], countryside, asked, only, block = T.dem ? 2000 : T.circuit ? 960 : T.survey ? 900 : 1300 }) {
 const place=dressed&&dressed.country,look=place&&countryside.LOOK[place],E=look?{...THEMES[T.theme],...look}:THEMES[T.theme],n=T.pts.length,hw=T.width/2,rnd=mulberry(key.length*9973+n);
 const areaK=clamp(T.ww*T.wh/(3600*2600),1,4),mk=Math.max(1,Math.hypot(T.ww,T.wh)/2/4300);
 const rec={b:[],c:[],concrete:[],off:0},main=new MeshB(rec),mFR=new MeshB(),mDH=new MeshB(),mArch=new MeshB(),mGLH=new MeshB(),mLow=new MeshB();
 const TG=T.theme==='touge'?(T.touge||{}):null,dirt=T.surf==='dirt',asp=(dirt&&!E.dirt)?[.55,.43,.3]:E.asphalt;
 const sim={SKID:pad}; // all trackQuery needs
 const at=(i,along,across)=>{i=T.open?clamp(i,0,n-1):((i%n)+n)%n;const p=T.pts[i],t=T.tan[i],nn=T.nrm[i];return [p[0]+t[0]*along+nn[0]*across,p[1]+t[1]*along+nn[1]*across];};
 const yawOf=i=>{i=T.open?clamp(i,0,n-1):((i%n)+n)%n;return -Math.atan2(T.tan[i][1],T.tan[i][0]);};
 const facing=(i,side)=>yawOf(i)+side*Math.PI/2; // of someone beside the road who looks at it
 const onRoad=(x,z,m)=>trackQuery(sim,T,x,z,hw+m).d<hw+m;
 const farFromTrack=(x,z,m)=>trackQuery(sim,T,x,z,hw+m+1).d>hw+m;
 const clearRect=(i,a0,a1,c0,c1,m)=>{const na=Math.max(1,Math.ceil((a1-a0)/15)),nc=Math.max(1,Math.ceil((c1-c0)/15));
  for(let u=0;u<=na;u++)for(let v=0;v<=nc;v++){const p=at(i,a0+(a1-a0)*u/na,c0+(c1-c0)*v/nc);if(onRoad(p[0],p[1],m))return false;}return true;};
 const chunks=createChunks(block,T.dem?4000:T.ww>9500?2800:1600);
 let lift=T.elev?T:null; // until the hills are in place, things are built flat and lifted when they are finished
 const METAL=10,layer=TG?m=>m===METAL?SMALL:'':undefined;
 const gaps=groves&&(hasGroves(T.theme)||T.venue?.site)&&createGaps();
 const flush=()=>{gaps&&gaps.note(main.a);chunks.add(main.a,lift,layer);main.a.length=0;};
 const flushWide=(layer,snap)=>{chunks.add(main.a,null,layer,snap);main.a.length=0;};
 // each forest tree twice: as it is, and with few triangles for when it is far away
 const flushTrees=()=>{chunks.add(main.a,null,()=>TREES);chunks.add(mLow.a,null,()=>FAR_TREES);main.a.length=mLow.a.length=0;};
 const X={chunks,asked,dressed,look,grove:place&&countryside.GROVES[place],T,TG,E,sim,pad,rec,main,mFR,mDH,mArch,mGLH,mLow,rnd,at,yawOf,facing,onRoad,farFromTrack,clearRect,hw,n,areaK,mk,dirt,asp,block,flushWide,flushTrees,
  gs:null,crowd:[],cap:[],loose:[],shapes:new Map(),cones:[],walls:[],trunks:[],people:[],woods,trees:[],groves:gaps&&groves,planted:[]};
 Object.assign(X,createPeople(X));
 const solids=()=>({b:rec.b.slice(),c:rec.c.slice(),...(rec.concrete.length&&{concrete:rec.concrete})});
 const done=(solid=solids())=>(X.visit(guests),{loose:keepPeople(X.loose,rec.b,X.people),chunks:chunks.done(),arch:mArch.a,shapes:Object.fromEntries(X.shapes),objects:X.cap,solid,cones:X.cones,walls:X.walls,trunks:X.trunks,crowd:X.crowd,people:X.people,pits:X.pits,city:X.city,woods:X.woods,...(woods&&{trees:X.trees,grown:'woods',floor:X.floor}),...(gaps&&{trees:X.trees,grown:groves,grove:X.grove,free:X.free||gaps.free})});
 if(T.circuit){countryside.buildCircuit(X);return {...done(),parked:X.parked,...(X.boards&&{boards:X.boards}),...(X.art&&{art:X.art}),...(X.lit&&{lit:X.lit}),...(T.cruise&&{signals:X.signals})};}
 if(T.survey){ // a measured track has its own ground and its own things on it
  if(T.venue?.site)X.site=siteOf(X);
  if(only==='ground'){X.apart=true;const pieces=buildMeasured(X);return {many:pieces.length,make(k){pieces[k]();const made=chunks.done();chunks.clear();return made;}};}
  if(only!=='rest'){buildMeasured(X);flushWide();}
  paintVenue(X);wallVenue(X);if(X.site)paintSite(X);chunks.add(main.a,lift,m=>m===METAL?SMALL:'');main.a.length=0;
  if(T.course){ // the proving ground and the park: things on uneven ground, then what stands in the plain
   X.flat=new MeshB();X.small=new MeshB();(T.park?buildPark:buildProvingGround)(X);flush();chunks.add(X.flat.a,null);chunks.add(X.small.a,null,()=>SMALL);buildNature(X);flush();if(gaps)plantGroves(X,gaps);
   return {...done(),boards:X.boards,trees:X.trees,camp:X.camp,parked:X.parked,streams:X.streams};
  }
  const taken=placesVenue(X);if(X.site)standSite(X,taken);flushWide();
  plantVenue(X,taken);flushWide();
  return X.site?{...done(),parked:X.parked,boards:X.boards,grass:X.site.grass}:done();
 }
 if(!T.elev){ // the plain, in tiles: one huge piece is too coarse for the depth buffer and hides the road
  const N=20,w=(T.ww+18000)/N,d=(T.wh+18000)/N,A=(i,j)=>[-9000+i*w,0,-9000+j*d];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)main.quad(A(i,j),A(i+1,j),A(i+1,j+1),A(i,j+1),E.ground,11,[0,1,0]);
  chunks.add(main.a,null,()=>FAR);main.a.length=0;
 }
 if(T.pad)buildPadScene(X);else{
  buildRoads(X);if(T.area)buildDirtPad(X);if(T.dragStrip)buildStrip(X);flush();
  buildStands(X);
  if(TG)v30Gallery(X);else{v29Crowds(X);placeWorkers(X);}
  for(let s=-1;s<=1;s+=2)for(let k=0;k<6;k++){const p=at(0,k*40-80,s*(hw+26));if(!onRoad(p[0],p[1],8))X.cones.push(p);} // start straight
  if(!TG)addTrackDetail(X);
  if(TG)v30Env(X);else v27Scene(X);
  rec.off++;buildFeatures(X);rec.off--;
 }
 flush();
 
 if(!E.dirt&&!TG&&!T.rural){if(place)X.city=countryside.leaveOutCity(X);else addUrban(X);}
 buildNature(X);flush();
 if(place)X.woods=countryside.addCountryside(X,place);flush();
 const solid=solids();
 lift=null;
 if(T.elev){if(T.dem)v30Ground(X);else buildGround(X);flush();}
 if(TG){v30Post(X);flush();if(woods)undergrowth(X);}
 if(gaps)plantGroves(X,gaps);
 return done(solid);
}
