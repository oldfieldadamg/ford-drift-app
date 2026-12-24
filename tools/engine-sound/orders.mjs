// Levels by engine order, dB below the whole: node orders.mjs file.wasm car in|ex|me|all mic rpm gas [rpm gas ...]
import fs from 'fs'; const [,,file,car,part,mic,...rg]=process.argv, none=()=>8, S=[0.001,0.001,1,0.005];
const w=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(file)),{wasi_snapshot_preview1:{fd_close:none,fd_seek:none,fd_write:none}}).exports; w._initialize();
w.begin(48000,+car,0,0,0,0); const k=[0,1,2,3].map(i=>w.setting(i)); if(part==='in'){k[0]=1e-12;k[2]=0} if(part==='ex'){k[1]=0;k[2]=0} if(part==='me'){k[0]=1e-12;k[1]=0}
for(let j=0;j<rg.length;j+=2){ const rpm=+rg[j],gas=+rg[j+1]; w.begin(48000,+car,...k); w.mic(+mic); const N=48000*2; const x=new Float64Array(N); let e=0;
 for(let i=0;i<375;i++) w.render(128,rpm,gas,0); for(let i=0;i<750;i++){const a=new Float32Array(w.memory.buffer,w.render(128,rpm,gas,0),256); for(let q=0;q<128;q++){x[i*128+q]=(a[2*q]+a[2*q+1])/2}}
 for(const v of x)e+=v*v; const out=[]; for(let o=0.5;o<=24;o+=0.5){const f=o*rpm/60; let c=0,s=0,W=0; for(let i=0;i<N;i++){const h=1-Math.cos(2*Math.PI*i/N),t=2*Math.PI*f*i/48000; c+=x[i]*h*Math.cos(t); s+=x[i]*h*Math.sin(t); W+=h;} out.push([o,20*Math.log10(Math.hypot(c,s)/W*Math.SQRT2/Math.sqrt(e/N)+1e-6)]);}
 console.log(car,part,'mic',mic,rpm,gas,'rms',Math.sqrt(e/N).toFixed(3),out.filter(o=>o[1]>-30).map(o=>o[0]+':'+o[1].toFixed(0)).join(' ')); }
