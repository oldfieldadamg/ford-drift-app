#!/usr/bin/env node
/* Performance regression: published 0-60 / 0-100 / quarter mile / top speed vs the game's car models.
   Usage: node tools/perf-regression.js [--md]
   Runs the model code straight out of v4.8 (Ford_Racing_Drift_App_v4.8.html) (between V4P-MODEL-BEGIN and V4P-MODEL-END),
   plus any "perf" blocks in cars/*.drcar.json. Exits with code 1 if a fitted figure is more than 5% out. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'Ford_Racing_Drift_App_v4.8.html'),'utf8');
const a=html.indexOf('/* V4P-MODEL-BEGIN'),b=html.indexOf('/* V4P-MODEL-END */');
if(a<0||b<0){console.error('Model block not found in v4.8');process.exit(2);}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const M=new Function('clamp',html.slice(a,b)+';return {V4P_SPEC,V4P_TPL,V4P_GEAR,V4P_BRK,V4P_BTPL,v4pFit,v4pRun,v4pStop,v4pBrakeFit};')(clamp);
const cars=[];
for(const [id,sp] of Object.entries(M.V4P_SPEC))cars.push({id,src:'built-in table',sp,base:id==='mustang'?{brake:440,mass:1900,drag:0.18}:null});
const dir=path.join(root,'cars');
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.drcar.json'))){
 try{const p=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));const q=p.perf;if(!q||!(q.hp>0)||!(q.kg>0))continue;
  const sp=Object.assign({n:p.name,drive:p.drive||'rwd',front:(p.base&&p.base.front)||53,gears:6,v1:45,shift:0.12,cda:p.kind==='truck'||p.kind==='suv'?1.3:undefined},q); // same defaults as the game
  const G=M.V4P_GEAR[p.uid]||{};if(!sp.rpm&&G.rpm)sp.rpm=G.rpm;if(!Array.isArray(sp.gr)&&G.gr)sp.gr=G.gr;if(sp.gr){sp.gears=sp.gr.length;sp.v1=sp.gr[0];} // gearbox data, as the game does
  const i=cars.findIndex(c=>c.id===p.uid);const e={id:p.uid,src:'cars/'+f,sp,base:p.base};if(i>=0)cars[i]=e;else cars.push(e);}catch(e){}
}
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.drcar.json'))){try{const p=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));const c=cars.find(c=>c.id===p.uid);if(c&&!c.base)c.base=p.base;}catch(e){}}
for(const [id,sp] of Object.entries(M.V4P_TPL))cars.push({id:'template:'+id,src:'template',sp:Object.assign({n:sp.n+' (template)'},sp)});
const rows=[],pairs=[];let worst=0;
const pct=(g,r)=>r?((g-r)/r*100):null,f=(v,d)=>v==null?'-':v.toFixed(d==null?2:d);
for(const c of cars){const sp=c.sp,Mo=M.v4pFit(sp),o=M.v4pRun(Mo,40),top=M.v4pRun(Mo,120,{full:true}).vmax;
 const fitted=['t60',sp.q?'q':(sp.t100?'t100':null),'vmax'].filter(Boolean); // vmax sets the gearing / drag
 const cmp=[['t60',o.t60,sp.t60],['t100',o.t100,sp.t100],['q',o.q,sp.q],['trap',o.trap,sp.trap],['vmax',top,sp.vmax]];
 const cells=cmp.map(([k,g,r])=>{if(r==null)return f(g,k==='trap'||k==='vmax'?1:2)+' (no data)';const e=pct(g,r);if(!c.id.startsWith('template'))pairs.push([g,r,k,fitted.includes(k)]);
  if(fitted.includes(k))worst=Math.max(worst,Math.abs(e));return f(g,k==='trap'||k==='vmax'?1:2)+' vs '+r+' ('+(e>=0?'+':'')+e.toFixed(1)+'%'+(fitted.includes(k)?'':', check')+')';});
 rows.push([sp.n||c.id,sp.hp+' hp / '+sp.kg+' kg',...cells,'kp '+Mo.kp.toFixed(2)+', mu '+Mo.mu.toFixed(2)+', CdA '+Mo.cda.toFixed(2)]);}
// regression of in-game vs published, per figure (real cars only)
const stat=k=>{const P=pairs.filter(p=>p[2]===k);const n=P.length;if(n<2)return null;const xs=P.map(p=>p[1]),ys=P.map(p=>p[0]),mx=xs.reduce((s,v)=>s+v,0)/n,my=ys.reduce((s,v)=>s+v,0)/n;
 let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;syy+=(ys[i]-my)**2;}
 const e=P.map(p=>Math.abs(p[0]-p[1])/p[1]*100);return {k,n,slope:sxy/sxx,r2:syy?sxy*sxy/(sxx*syy):1,mean:e.reduce((s,v)=>s+v,0)/n,max:Math.max(...e),fit:P.every(p=>p[3])?'fitted':(P.some(p=>p[3])?'partly fitted':'not fitted (check)')};};
const names={t60:'0-60 mph',t100:'0-100 mph',q:'1/4 mile ET',trap:'Trap speed',vmax:'Top speed'};
const stats=['t60','t100','q','trap','vmax'].map(stat).filter(Boolean);
const head=['Car','Spec','0-60 mph (s)','0-100 mph (s)','1/4 mile (s)','Trap (mph)','Top speed (mph)','Fitted'];
if(process.argv.includes('--md')){
 console.log('| '+head.join(' | ')+' |\n|'+head.map(()=>'---').join('|')+'|');rows.forEach(r=>console.log('| '+r.join(' | ')+' |'));
}else{console.log(head.join(' | '));rows.forEach(r=>console.log(r.join(' | ')));}
console.log('');for(const t of stats)console.log(names[t.k]+': '+t.n+' cars, in-game = '+t.slope.toFixed(3)+' x published, R^2 '+t.r2.toFixed(4)+', mean error '+t.mean.toFixed(1)+'%, worst '+t.max.toFixed(1)+'% ('+t.fit+')');
console.log('Worst fitted figure: '+worst.toFixed(1)+'%.');

// ---------- braking ----------
// v3.9 / early v4.0 arcade brakes: constant P.brake (scaled by sqrt(1900/mass)) plus the arcade coast drag, in world units (x0.22 = mph)
const arcadeStop=(b,mph)=>{if(!b)return null;const U=0.22*0.44704,dec=(+b.brake||440)*Math.sqrt(1900/Math.max(300,+b.mass||1900)),dr=+b.drag||0.18;let v=mph/0.22,s=0;const dt=1/240;
 while(v>0){v-=(dec+v*dr+30)*dt;s+=Math.max(0,v)*dt;}return s*U/0.3048;};
const brows=[],bp=[];let bworst=0;
for(const c of cars){const sp=c.sp,Mo=M.v4pFit(sp);let bd=null;
 if(c.id.startsWith('template:'))bd=Object.assign({est:true,src:'class figure'},M.V4P_BTPL[c.id.slice(9)]);
 else if(sp.b60||sp.b70||sp.b100)bd={b60:sp.b60,b70:sp.b70,b100:sp.b100,src:sp.bsrc||'car file'};else bd=M.V4P_BRK[c.id]||null;
 if(!bd){brows.push([sp.n||c.id,'no braking data: uses its class template','-','-','-','-']);continue;}
 const mub=M.v4pBrakeFit(Mo,bd),fk=bd.b70?'b70':(bd.b60?'b60':'b100');
 const cell=(k,mph)=>{const g=M.v4pStop(Mo,mph,mub),r=bd[k];if(!r)return g.toFixed(0)+' (no data)';const e=(g-r)/r*100;if(!c.id.startsWith('template')&&!bd.est)bp.push([g,r,k===fk]);if(k===fk)bworst=Math.max(bworst,Math.abs(e));return g.toFixed(0)+' vs '+r+' ('+(e>=0?'+':'')+e.toFixed(1)+'%'+(k===fk?'':', check')+')';};
 const old=arcadeStop(c.base,60);
 brows.push([sp.n||c.id+(bd.est?' (estimate)':''),cell('b60',60),cell('b70',70),cell('b100',100),old==null?'-':old.toFixed(0)+' ft','brake grip '+mub.toFixed(2)+' g']);}
const bh=['Car','60-0 mph (ft)','70-0 mph (ft)','100-0 mph (ft)','60-0 before (arcade)','Fitted'];
console.log('');
if(process.argv.includes('--md')){console.log('| '+bh.join(' | ')+' |\n|'+bh.map(()=>'---').join('|')+'|');brows.forEach(r=>console.log('| '+r.join(' | ')+' |'));}
else{console.log(bh.join(' | '));brows.forEach(r=>console.log(r.join(' | ')));}
const be=bp.map(p=>Math.abs(p[0]-p[1])/p[1]*100),bc=bp.filter(p=>!p[2]).map(p=>Math.abs(p[0]-p[1])/p[1]*100);
console.log('\nBraking: '+bp.length+' published distances (estimates left out), mean error '+(be.reduce((s,v)=>s+v,0)/Math.max(1,be.length)).toFixed(1)+'%, worst '+Math.max(0,...be).toFixed(1)+'%. Not used for fitting: '+(bc.length?bc.map(v=>v.toFixed(1)+'%').join(', '):'none')+'. Worst fitted: '+bworst.toFixed(1)+'%.');
process.exit(worst>5||bworst>2?1:0);
