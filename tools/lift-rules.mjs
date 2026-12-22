// What tools/lift.mjs keeps, drops and rewrites.

export const ROOTS = ['step', 'startSession', 'readInput', 'v35Reset', 'v4pShift', 'carFromPkg',
  'padLay', 'skidCones', 'CAP_KIND', 'v27ColFinish'];

// Called by the driving model only to update the screen, menus or sound.
export const SILENT = `updateAudio refreshMenu buildSliders applyHelp v27MusicStart
  v4pHUD v39HUD v41HUD v28MapInit v38TuneUI v41Inc v48Flags v4pTouch v4pPad v32Dice`.split(/\s+/);

// Called to tell the player something: [event name, its fields].
export const EVENTS = {
  toast: ['toast', 'text,color,big'],
  v26Sub: ['note', 'text,color,secs'],
  addMark: ['mark', 'x0,y0,x1,y1,alpha,z0,z1'],
  engBurst: ['sound', 'freq,q,secs,gain'],
  persist: ['save', ''],
  v26GhostStore: ['ghost', 'key,ghost'],
  v48KitBox: ['refused', 'car'],
};

// Rewritten by hand.
export const REPLACE = {
  v26GhostLoad: 'function v26GhostLoad(){return null;}', // ghosts come back with slice 6
  finishSession: "function finishSession(done){const c=G;if(c.over)return;bank(c,'silent');c.over=true;mode='over';env.emit('finish',{done:!!done});}",
  // The live game works out what you can hit while it builds the scenery; here it comes from app/data/colliders/.
  buildScene: `function buildScene(key){
 const T=TRACK_DEFS[key],R=env.colliders[key];if(T.pad)T.layout=padLay(T);prepTrack(key);
 T.cones=T.pad?skidCones(T.layout):(R&&R.cones||[]);if(R&&R.walls)T._walls=R.walls;
 T._cap=(R&&R.props||[]).filter(p=>p.kind!=='zflag'||v27GM().mode==='drift').map(p=>{
  const D=Object.assign({shape:'b',hx:p.hx,hz:p.hz,h:p.h,kind:p.kind},CAP_KIND[p.kind]);D.r=Math.min(D.hx,D.hz);D.I=D.m*(D.hx*D.hx+D.hz*D.hz)/3;
  return {D,x:p.x,y:p.y,yb:p.yaw};});
 if(R&&!T.colG)v27ColFinish(T,R);
}`,
};

// Tables other statements add to; those statements come along by themselves.
export const TABLES = ['TRACK_DEFS', 'REAL_TRACKS', 'PARAM_DEFS', 'V38_DEF', 'TYRES', 'VKINDS', 'ML_LAYOUTS', 'PAD_LAYOUTS'];

// Statements that only run code, named by how they start.
export const KEEP = [
  "if(!save.custom||typeof save.custom!=='object')",
  "['tune','tuneBy','colorBy'",
  "if(typeof save.car!=='string')",
  'if(!PAD_LAYOUTS[save.padLayout])',
  'for(const id in save.custom){try{registerCustom',
  "if(!TRACK_DEFS[save.track])save.track='fair'",
  'v47Base(CARS.mustang);',
  'for(const id in CARS)try{v47Base',
  'try{v47Migrate();}',
];
export const DROP = [
  'const $=s=>document', 'let last=env.now()', 'const isTouchDev=',
  '{const _ri=readInput;readInput=function(){const i=_ri();\n if(mode===\'play\'&&G&&TS.on&&vtcSlider()', // thumb slider at the drag strip: slice 5
  "{const _s=startSession;startSession=function(){const r=_s.apply(this,arguments);\n if(save.opts.steerMode==='tilt'", // tilt sensor check: slice 5
  '{const _s=startSession;startSession=function(){v36GoFull()', // full screen
  '{const _s=startSession;startSession=function(){const r=_s.apply(this,arguments);v35Hint(6)', // key hints
  '{const _d=v4pDragStart;v4pDragStart=function(c){const r=_d.apply(this,arguments);\n if(TS.on', // thumb slider hint
];

// Everything from one text up to (not including) another.
const between = (from, to) => ({ from, to });

// [exact text, replacement, number of times it occurs (null: any)]
export const PATCHES = [
  ["try{\n let s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');\n if(!s){", 'try{\n let s=env.save;\n if(!s){'],
  ["const o=JSON.parse(localStorage.getItem('ford_racing_drift_v1')||'null');", 'const o=null;'],
  ['performance.now()', 'env.now()', null],
  ['Date.now()&0xffff', 'Math.floor(env.random()*65536)', null],
  ['Math.random', 'env.random', null],
  // raw driver input; later layers add the clutch kick and the rules for boost
  [between('function readInput(){', '/* ---------- phone / tablet controls'), 'function readInput(){return env.input();}\n'],
  // startSession: full screen, tilt permission and the menu
  [between(' initAudio();prepareEngine(curCar(),true);', ' const T=prepTrack(save.track),sc=buildScene'), ''],
  [between(" $('#menu').classList.add('hidden');$('#hud')", " applyHelp();mode='play';v26Start"), ''],
  [between("\n $('#hTL').style.display=c.noScore", '\n if(c.noScore){c.zones=[]'), ''],
  ["const h=$('#v4pd');if(h)h.style.display='none';", '{}', 2],
  ["const tr=$('#hTR');if(tr)tr.style.display=c.gm==='drag'?'none':'';", ''],
  ["setTimeout(()=>{if(G===c&&c.cd>0)v26Sub", "(f=>f())(()=>{if(G===c&&c.cd>0)v26Sub"],
  ["'#cfe3ff',2.5);},900);", "'#cfe3ff',2.5);});"],
  ['if(imp<70)return;const now=', "env.emit('hit',{impact:imp,player});if(imp<70)return;const now="],
];
export const GLOBALS = `Object Array Math JSON Map Set Number String Boolean Error isFinite isNaN parseFloat parseInt Infinity NaN Symbol
  Float32Array Float64Array Int16Array Int32Array Uint8Array Uint16Array Uint32Array atob`.split(/\s+/);
export const HEAD = `const console={error:(...a)=>env.emit('error',{error:a.find(e=>e instanceof Error)||new Error(a.join(' '))}),warn(){},log(){}};`;
export const TAIL = `return {
 addCar(p){CARS[p.uid]=carFromPkg(p);v47Base(CARS[p.uid]);},
 hasCar:id=>!!CARS[id],hasTrack:id=>!!TRACK_DEFS[id],
 start(car,track,gm){const old=G;mode='menu';save.car=car;save.track=track;v27GM().mode=gm;refreshParams();startSession();return G!==old&&G.track===save.track;},
 step:dt=>{if(mode==='play')step(dt);},shift:dir=>v4pShift(dir),reset:()=>v35Reset(),
 state:()=>G,params:()=>P,mode:()=>mode,save:()=>save,track:()=>G&&TRACK_DEFS[G.track]};`;
