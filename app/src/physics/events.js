// Everything the driving model tells the rest of the game. sim.env.emit is onEvent in sim.js.

export function logError(sim,error){sim.env.emit('error',{error:error instanceof Error?error:new Error(String(error))});}
export function toast(sim,text,color,big){sim.env.emit('toast',{text,color,big});}
export function v26Sub(sim,text,color,secs){sim.env.emit('note',{text,color,secs});}
export function addMark(sim,x0,y0,x1,y1,alpha,z0,z1){sim.env.emit('mark',{x0,y0,x1,y1,alpha,z0,z1});}
export function engBurst(sim,freq,q,secs,gain){sim.env.emit('sound',{freq,q,secs,gain});}
export function persist(sim){sim.env.emit('save',{});}
export function v26GhostStore(sim,key,ghost){sim.env.emit('ghost',{key,ghost});}
export function v48KitBox(sim,car){sim.env.emit('refused',{car});}
export function v26GhostLoad(sim,key){return sim.env.ghost(key);}
