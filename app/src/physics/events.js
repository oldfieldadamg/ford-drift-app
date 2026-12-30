// Everything the driving model tells the rest of the game. sim.env.emit is onEvent in sim.js.

export function logError(sim,error){sim.env.emit('error',{error:error instanceof Error?error:new Error(String(error))});}
export function toast(sim,text,color,big){sim.env.emit('toast',{text,color,big});}
export function v26Sub(sim,text,color,secs){sim.env.emit('note',{text,color,secs});}
/** half: of the tyre's width, in game units, if it is known. */
export function addMark(sim,x0,y0,x1,y1,alpha,z0,z1,half){sim.env.emit('mark',{x0,y0,x1,y1,alpha,z0,z1,half});}
/** A piece of a rut, see rut() in soil.js. */
export function emitRut(sim,data){sim.env.emit('rut',data);}
/** A lump of earth that flies: everything about its way is known when it starts, so nobody has to follow it. */
export function emitClod(sim,data){sim.env.emit('clod',data);}
export function engBurst(sim,freq,q,secs,gain){sim.env.emit('sound',{freq,q,secs,gain});}
export function persist(sim){sim.env.emit('save',{});}
export function v26GhostStore(sim,key,ghost){sim.env.emit('ghost',{key,ghost});}
export function refuse(sim,car){sim.env.emit('refused',{car});}
export function v26GhostLoad(sim,key){return sim.env.ghost(key);}
/** Shakes the picture after a big hit, a little: how from 0 to 1. The road, bumps and rails that are only touched shake nothing. */
export const shakeView=(sim,how)=>{sim.cam.shake=Math.max(sim.cam.shake,0.5*Math.max(0,Math.min(1,how)));};
