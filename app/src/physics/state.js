// The state of one sim: its save, cars, tracks and current run. Nothing here is shared between sims.
//   sim.G  the current run (position, speed, score...), sim.P  the car's physics numbers from effParams()
import { CAR, TRACK_PACK } from './car-data.js';
import { effParams, v47Base } from './cars.js';
import { logError } from './events.js';
import { v47Migrate, v51Migrate, v53Migrate } from './presets.js';
import { dirtTest } from './dirt-test.js';
import { provingGround } from './proving.js';
import { rockTrail } from './rock-trail.js';
import { riverCrossing } from './river.js';
import { offroadPark } from './park-door.js';
import { ENDLESS, endlessTrack } from './endless-door.js';
import { badlandsHM } from './terrain.js';
import { ML_ROUTES, OFFROAD_SKETCH, PAD_LAYOUTS, SKID_BASE, builtInTracks } from './track-data.js';
import { addOwn } from './own-tracks.js';
import { genTrack, trackDefFrom } from './track-gen.js';

const newSave = () => ({credits:500,track:'fair',car:'mustang',color:CAR.color,tune:{},tuneBy:{},colorBy:{},up:{},best:{},opts:{time:90,zoom:1,vol:0.6,eng:1,skid:1,mute:false,help:true,cam:4,camV:4,res:1,touchMode:'auto',steerMode:'stick',tsize:1,tiltSens:1,tiltInv:false,swap:false,fs:true}});

export function loadSave(from) {
  const save = newSave(), opts = save.opts;
  if (from) { Object.assign(save, from); save.opts = Object.assign(opts, from.opts || {}); }
  for (const k of ['custom', 'tune', 'tuneBy', 'colorBy', 'up', 'best', 'bestT', 'lookBy']) if (!save[k] || typeof save[k] !== 'object') save[k] = {};
  if (typeof save.car !== 'string') save.car = 'mustang';
  if (!PAD_LAYOUTS[save.padLayout]) save.padLayout = 'fig8';
  return save;
}

/** env: { as48, save, drafts, colliders, real, touge, random(), now(), input(), ghost(key), emit(type, data) } */
export function createState(env) {
  const sim = {
    env, save: loadSave(env.save), mode: 'menu', G: null, P: null, TOUGE: env.touge,
    TRACK_DEFS: { ...builtInTracks(), ...env.real, ...env.touge.tracks },
    CARS: { mustang: { id: 'mustang', builtin: true, name: CAR.name, author: 'Built-in', desc: CAR.desc, len: CAR.len, wid: CAR.wid, color: CAR.color, base: env.as48 ? CAR.base : { ...CAR.base, mass: TRACK_PACK.mustang } } },
    SKID: { ...SKID_BASE }, // the pad in use
    V37: { held: false, charge: 0, kick: 0, kickS: 0, thr: 0 }, // clutch kick
    V4P: { cache: {}, dragOn: false }, // fitted engines
    broken: {}, // { track id: why it cannot be driven }
    cam: { yaw: 0, shake: 0 }, // hints for the camera: where to start, how hard the last hit was
    lastHit: 0,
  };
  addTracks(sim);
  const { save, TRACK_DEFS, CARS } = sim;
  for (const [id, spec] of Object.entries({ ...save.custom, ...env.drafts })) addOwn(sim, id, spec);
  if (!TRACK_DEFS[save.track]) save.track = 'fair';
  try { v47Migrate(sim); v51Migrate(sim); v53Migrate(sim); } catch (e) { logError(sim, e); }
  for (const id in CARS) v47Base(CARS[id]);
  sim.P = effParams(sim);
  return sim;
}

function addTracks({TRACK_DEFS,SKID}){ // the pads, the drag strip and the off-road park, whose shapes are worked out here
 TRACK_DEFS.skid={name:'Skid Pad Practice',desc:'A huge open practice pad with selectable layouts. Cones can be knocked over. No time limit.',stars:1,width:240,theme:'city',pad:true,ww:5600,wh:3800,
 ctrl:[[SKID.x0+200,SKID.z0+200],[SKID.x1-200,SKID.z0+200],[SKID.x1-200,SKID.z1-200],[SKID.x0+200,SKID.z1-200]]};
 TRACK_DEFS.motorlandsp={name:'MotorLand SP',desc:'Real place, real scale: the open asphalt drift and kart pad near Hachinohe, Aomori, with its course painted on. Pick a layout: full course, outer loop, long west, east infield or the open pad. No time limit.',stars:1,width:240,theme:'ridge',pad:true,padKey:'ml',rural:true,real:'JP',
 src:'OpenStreetMap: facility outline and raceway centre lines (© OpenStreetMap contributors, ODbL)',ww:5871,wh:6069,ctrl:ML_ROUTES.mlfull.filter((_,i)=>i%8===0)};
 const ctrl=[];for(let x=300;x<=8100;x+=60)ctrl.push([x,800]);
 TRACK_DEFS.drag={name:'Drag Strip',desc:'A dead-straight, two-lane strip: 1/4 mile plus a long shutdown area. Pick Drag strip under Mode to race it with the tree, timing slips and an opponent.',stars:1,width:150,theme:'ddc',ctrl,ww:8400,wh:1600,open:true,surf:'asphalt',dragStrip:true};
 TRACK_DEFS.dirttest=dirtTest();
 TRACK_DEFS.proving=provingGround();
 TRACK_DEFS.rocktrail=rockTrail();
 TRACK_DEFS.river=riverCrossing();
 if(TRACK_DEFS.park)TRACK_DEFS.park=offroadPark(TRACK_DEFS.park); // its ground is a file of its own
 for(const id in ENDLESS)if(TRACK_DEFS[id])TRACK_DEFS[id]=endlessTrack(id,TRACK_DEFS[id].seed,TRACK_DEFS[id].at);
 // the park is generated from a sketch so the corners stay smooth
 const g=genTrack(OFFROAD_SKETCH,{width:210,size:64,minR:170,smooth:3});
 if(g.ok)TRACK_DEFS.offroad=trackDefFrom({name:'Badlands Off-Road Park',desc:'EXPERIMENTAL. Dusty dirt loop with tabletop jumps, crests and whoops. Built for trucks and SUVs: soft suspension, a high off-road rating and off-road tyres all help. Air time adds to your chain.',stars:2,width:210,theme:'dirt'},g);
 Object.assign(TRACK_DEFS.offroad,{hm:badlandsHM(),desc:TRACK_DEFS.offroad.desc+' Rolling hills, too.'});
}
