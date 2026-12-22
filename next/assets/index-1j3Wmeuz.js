(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=new URL(`mustang-CPL22BO6.bin`,import.meta.url).href,t={length:52,wheels:[{front:1,x:15.205084861575006,y:3.700916521719211,z:-8.490066194693913,r:3.6922852034414793,width:3.0184514529813047},{front:1,x:15.20508321423047,y:3.7009166802149247,z:8.49006620469778,r:3.6922853923244814,width:3.0184529644188283},{front:0,x:-13.907137170045209,y:3.7856218184564745,z:-8.739850689227733,r:3.784198268867939,width:3.1955679625786297},{front:0,x:-13.904863657533848,y:3.785621849026584,z:8.73985068478934,r:3.784198306530196,width:3.195568272147039}],tail:{x:[-99,-21],y:[8,10.4],z:[4.5,8.9]},parts:[{name:`body`,v:67303,t:92619,c:[0,8.233960232111107,0],sc:.0007934812768944364,pos:0,nor:403820,col:605732,mat:807644,idx:874948},{name:`wheel0`,v:6002,t:8743,c:[0,0,0],sc:.00011268307148782249,pos:1986376,nor:2022388,col:2040396,mat:2058404,idx:2064408},{name:`cal0`,v:2979,t:3464,c:[0,0,0],sc:6859939388153851e-20,pos:2169324,nor:2187200,col:2196140,mat:2205080,idx:2208060},{name:`wheel1`,v:6002,t:8743,c:[0,0,0],sc:.00011268307725225019,pos:2249628,nor:2285640,col:2303648,mat:2321656,idx:2327660},{name:`cal1`,v:2979,t:3464,c:[0,0,0],sc:6859934398549006e-20,pos:2432576,nor:2450452,col:2459392,mat:2468332,idx:2471312},{name:`wheel2`,v:5984,t:8743,c:[0,0,0],sc:.00011548812124600785,pos:2512880,nor:2548784,col:2566736,mat:2584688,idx:2590672},{name:`cal2`,v:2816,t:3571,c:[0,0,0],sc:6332131797008308e-20,pos:2695588,nor:2712484,col:2720932,mat:2729380,idx:2732196},{name:`wheel3`,v:5984,t:8743,c:[0,0,0],sc:.00011548812239540379,pos:2775048,nor:2810952,col:2828904,mat:2846856,idx:2852840},{name:`cal3`,v:2816,t:3571,c:[0,0,0],sc:6325193378620653e-20,pos:2957756,nor:2974652,col:2983100,mat:2991548,idx:2994364}]},n=`modulepreload`,r=function(e,t){return new URL(e,t).href},i={},a={},o=function(e){return e.pathname.endsWith(`.css`)},s=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},c=function(e,t,c){let l=Promise.resolve();if(t&&t.length>0){let e,u=document.querySelector(`meta[property=csp-nonce]`),d=u?.nonce||u?.getAttribute(`nonce`);l=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var l;t=r(t,c);let u=(l=t,import.meta.resolve?new URL(import.meta.resolve(l)):new URL(l,import.meta.url)),f=o(u);return s(i,u.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=f?e.styles:e.all,r=f?a[u.href]:void 0;if(!r&&t.has(u.href))return;let i=document.createElement(`link`);if(i.rel=f?`stylesheet`:n,f||(i.as=`script`),i.crossOrigin=``,i.href=u.href,d&&i.setAttribute(`nonce`,d),r&&delete a[u.href],r?.isConnected?r.replaceWith(i):document.head.appendChild(i),f)return new Promise((e,t)=>{let n=r=>{i.removeEventListener(`load`,n),i.removeEventListener(`error`,n),r.type===`error`?(a[u.href]=i,t(Error(`Unable to preload CSS for ${u}`))):e(r)};i.addEventListener(`load`,n),i.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function u(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return l.then(t=>{for(let e of t||[])e.status===`rejected`&&u(e.reason);return e().catch(u)})};async function l(e){let t=await fetch(e);if(!t.ok)throw Error(`${t.status} loading ${e}`);let n=await t.arrayBuffer(),r=new Uint8Array(n,0,2);return r[0]!==31||r[1]!==139?n:new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}var u=async()=>({meta:t,buffer:await l(e)}),d=async()=>(await c(async()=>{let{default:e}=await import(`./skid-HDPkK_G1.js`);return{default:e}},[],import.meta.url)).default,f=1/120,p=.05;function m(e){let t=0;return{advance(n){for(t+=Math.min(Math.max(n,0),p);t>=.008333332333333334;)e(f),t-=f;return Math.max(t/f,0)}}}var h=`ford_racing_drift_next`;function g(e){let t=t=>{try{let n=JSON.parse(e.getItem(t));return n&&typeof n==`object`&&!Array.isArray(n)?n:void 0}catch{}};return{data:t(`ford_racing_drift_next`)||t(`ford_racing_drift_v2`),write(t){try{return e.setItem(h,JSON.stringify(t)),!0}catch{return!1}}}}var _={right:[`ArrowRight`,`KeyD`],left:[`ArrowLeft`,`KeyA`],gas:[`ArrowUp`,`KeyW`],brake:[`ArrowDown`,`KeyS`],hand:[`Space`],boost:[`ShiftLeft`,`ShiftRight`],clutch:[`KeyQ`]},v={Escape:`pause`,KeyP:`pause`,KeyR:`restart`,KeyF:`reset`,KeyC:`camera`,KeyE:`up`,KeyX:`down`},y=[`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Space`];function b(e,t){let n=new Set,r=e=>_[e].some(e=>n.has(e));return e.addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||(y.includes(e.code)&&e.preventDefault(),e.repeat||(n.add(e.code),v[e.code]&&t(v[e.code])))}),e.addEventListener(`keyup`,e=>n.delete(e.code)),e.addEventListener(`blur`,()=>n.clear()),{read:()=>({steer:r(`right`)-r(`left`),throttle:+r(`gas`),brake:+r(`brake`),hand:r(`hand`),boost:r(`boost`),clutch:r(`clutch`)})}}var x={name:`Ford Mustang Dark Horse SC`,desc:`Supercharged 5.0L V8 track weapon. Fast, sharp and loose, but it hates the grass. Tune it, upgrade it, slide it.`,len:52,wid:22,color:`#b3090b`,base:{power:580,maxSpeed:813.6363636363636,brake:440,grip:2.1,hbGrip:1,oversteer:.97,steerRate:3.25,yawResp:5,stability:1.2,drag:.18,offroad:.19,mass:1900,front:53,cgh:.5}},S=[{k:`power`,label:`Engine power`,min:80,max:800,step:4,f:1.25,dstep:5,unit:` hp`,desc:`Peak horsepower (drives acceleration)`},{k:`maxSpeed`,label:`Top speed`,min:50/.22,max:1e3,step:1,f:.22,dstep:1,unit:` mph`,desc:`Speed limit on tarmac`},{k:`brake`,label:`Brake force`,min:300,max:1600,step:10,desc:`Braking strength`},{k:`bbias`,label:`Brake bias (front %)`,min:50,max:85,step:1,desc:`Share of braking on the front wheels. The default balances this car. More front: stable, but it understeers on the brakes. More rear: the rear goes light and the car rotates when you trail-brake; too far and the rear locks first, so stops get longer`},{k:`grip`,label:`Tyre grip`,min:1.4,max:14,step:.14,f:1/1.4,dstep:.1,unit:` / 10`,desc:`0 to 10. Higher = stays planted, lower = slides more`},{k:`hbGrip`,label:`Handbrake grip`,min:.2,max:6,step:.1,desc:`Rear grip while handbrake held`},{k:`oversteer`,label:`Power oversteer`,min:0,max:1,step:.01,desc:`How much throttle breaks the rear loose`},{k:`steerRate`,label:`Steering lock (turn rate)`,min:1,max:5,step:.05,desc:`How fast the car can turn at full steering: how tight it corners (rad/s)`},{k:`yawResp`,label:`Steering response (reaction time)`,min:2,max:20,step:.5,desc:`How quickly the car gets to that turn rate after you steer: low feels lazy and heavy, high feels darty`},{k:`stability`,label:`Stability control`,min:0,max:5,step:.05,desc:`Pulls the nose back towards the direction of travel when the car slides. 0 = off`},{k:`drag`,label:`Aero / engine drag`,min:.02,max:.8,step:.01,desc:`Coasting deceleration`},{k:`offroad`,label:`Off-road ability`,min:0,max:1,step:.01,desc:`Traction & speed kept on grass/gravel`},{k:`mass`,label:`Vehicle weight (kg)`,min:600,max:4e3,step:10,desc:`Heavier = slower to accelerate, brake and change direction`},{k:`front`,label:`Front weight bias (%)`,min:35,max:65,step:1,desc:`Share of weight on the front axle. Lower = rear-heavy, rotates and oversteers more`},{k:`awdF`,label:`AWD torque split (front %)`,min:20,max:60,step:1,desc:`All-wheel-drive cars only. Share of the drive sent to the front axle. Lower = rear-biased: more power oversteer and looser slides. Higher = pulls straight with more exit grip`},{k:`cgh`,label:`Centre of gravity height (m)`,min:.3,max:1.2,step:.05,desc:`Higher = more body roll and pitch`},{k:`ride`,label:`Ride height (mm)`,min:-40,max:100,step:5,unit:` mm`,desc:`Raise or lower the car from stock. Higher clears bumps and jumps and grips better on dirt; it also rolls more and is a little slower to turn on tarmac. Lower is sharper on tarmac and worse off-road`},{k:`soft`,label:`Suspension softness`,min:0,max:1,step:.01,f:100,dstep:1,unit:`%`,desc:`Soft springs and dampers soak up bumps, landings and loose surfaces but let the body roll and pitch more and react slower on tarmac. Stiff is sharp and flat on smooth roads`}],C={car:{n:`Car`,k:1,z:.55,off:0},suv:{n:`SUV / crossover`,k:2,z:.4,off:.15},truck:{n:`Truck / pickup`,k:2.7,z:.32,off:.25},open:{n:`Open-wheel / formula`,k:.6,z:.7,off:0}},w={street:{n:`Street`,g:.92,hb:1.05,off:.05,os:1.05,d:`Everyday road tyre. A little less grip, forgiving and progressive at the limit.`},sport:{n:`Sport (stock)`,g:1,hb:1,off:0,os:1,d:`Balanced performance tyre. The baseline every car is tuned on.`},semi:{n:`Semi-slick (R-compound)`,g:1.15,hb:.92,off:-.15,os:.85,d:`Maximum tarmac grip. Harder to break loose, hopeless on dirt and grass.`},drift:{n:`Drift (hard compound)`,g:.84,hb:.85,off:-.05,os:1.2,smoke:1.6,d:`Low, very progressive grip. Easy to start and hold long slides, lots of smoke.`},rally:{n:`Rally gravel`,g:.86,hb:.95,off:.38,os:1.1,smoke:1.2,d:`Loose-surface tyre. Slides predictably on dirt and stays usable on tarmac.`},at:{n:`All-terrain`,g:.9,hb:1,off:.3,os:1,vs:.98,d:`Good traction on gravel and dirt, a little vague on tarmac.`},mt:{n:`Mud-terrain`,g:.8,hb:1.05,off:.5,os:1.05,vs:.92,d:`Best off-road traction. Squirmy on tarmac and limits top speed.`}},T={none:`None`,lemans:`Le Mans twin`,centre:`Single centre`,offset:`Offset single`,side:`Side (rocker)`,full:`Twin + side`,bee:`Bumblebee nose band`},E={stock:`Stock (model wheels)`,five:`5-spoke`,ten:`10-spoke split`,mesh:`Multi-spoke mesh`,dish:`Deep dish`,fan:`Turbofan`,steel:`Steelie`,bead:`Off-road beadlock`},D={silver:[`Silver`,`#c4c8cf`],chrome:[`Chrome`,`#eef0f4`],gun:[`Gunmetal`,`#4b5058`],black:[`Gloss black`,`#141518`],bronze:[`Bronze`,`#8a6430`],gold:[`Gold`,`#c9a243`],white:[`White`,`#eeeeee`],paint:[`Body colour`,null]},O={stripe:`none`,sCol:`#f4f4f4`,sW:1,pin:!1,wStyle:`stock`,wFin:`silver`,rim:null,side:null,wWid:1,tyre:`sport`},k=3.74;function A(e,t){e.env.emit(`error`,{error:t instanceof Error?t:Error(String(t))})}function j(e,t,n,r){e.env.emit(`toast`,{text:t,color:n,big:r})}function M(e,t,n,r){e.env.emit(`note`,{text:t,color:n,secs:r})}function N(e,t,n,r,i,a,o,s){e.env.emit(`mark`,{x0:t,y0:n,x1:r,y1:i,alpha:a,z0:o,z1:s})}function P(e,t,n,r,i){e.env.emit(`sound`,{freq:t,q:n,secs:r,gain:i})}function F(e){e.env.emit(`save`,{})}var I=(e,t,n)=>Math.max(t,Math.min(n,e)),L=(e,t,n)=>e+(t-e)*n,R=e=>{for(;e>Math.PI;)e-=2*Math.PI;for(;e<-Math.PI;)e+=2*Math.PI;return e};function ee(e){return function(){e|=0,e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}var te=e=>{let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]},ne=e=>250*I(+e.save.opts.jGrav||1,.3,3),z={table:{n:`Tabletop`,len:470,h:24},crest:{n:`Crest`,len:360,h:26},whoops:{n:`Whoops`,len:480,h:6},mud:{n:`Mud pit`,len:230,h:3,liq:`mud`},water:{n:`Water splash`,len:210,h:5,liq:`water`}};function re(e,t){if(e.ty===`table`)return t<130?e.h*(t/130)**1.5:t<280?e.h:e.h*.5*(1+Math.cos(Math.PI*I((t-130-150)/190,0,1)));if(e.ty===`crest`){let n=Math.sin(Math.PI*t/e.len);return e.h*n*n}if(e.ty===`whoops`)return e.h*.5*(1-Math.cos(6.28319*t/80));if(e.ty===`mud`||e.ty===`water`){let n=Math.sin(Math.PI*I(t/e.len,0,1));return-e.h*n*n}return 0}function ie(e,t){let n=t===`lots`,r=n?110:220,i=e.pts.length,a=Ts(e),o=e.clen/(e.open?i-1:i),s=[`table`,`crest`,`whoops`,`table`,`crest`,`table`,`whoops`],c=t=>{let n=[],c=Math.round(320/o),l=0,u=i-Math.round(240/o);for(;c<u;){let i=s[l%s.length],d=z[i].len,f=Math.ceil((d+260)/o),p=c+f<u;for(let n=0;p&&n<f;n++)Math.abs(e.kap[c+n])>t&&(p=!1);p?(n.push({ty:i,s0:a[c]+180,len:d,h:z[i].h}),l++,c+=f+Math.round(r/o)):c++}return n},l=c(n?.0025:1/600);return l.length<4&&(l=c(n?1/260:.0025)),l.length<2&&(l=c(1/260)),l}function ae(e,t,n,r){let i=e.feat,a=e.elev?de(e,t,n):0;if(r|=0,!i||!i.length)return{h:a,i:r,f:0,e:a};let o=e.pts,s=o.length,c=r,l=1e18,u=r=>{let i=e.open?I(r,0,s-1):(r%s+s)%s,a=o[i][0]-t,u=o[i][1]-n,d=a*a+u*u;d<l&&(l=d,c=i)};for(let e=-30;e<=30;e++)u(r+e);if(l>4e4){l=1e18;for(let e=0;e<s;e++)u(e)}let d=e.tan[c],f=e.nrm[c],p=t-o[c][0],m=n-o[c][1],h=p*f[0]+m*f[1],g=e.width/2;if(Math.abs(h)>g+30)return{h:a,i:c,f:0,e:a};let _=Ts(e),v=e.clen,y=_[c]+p*d[0]+m*d[1];for(let t of i){let n=y-t.s0;if(e.open||(n<-v/2?n+=v:n>v/2&&(n-=v)),n>=0&&n<t.len){let e=re(t,n)*I((g+30-Math.abs(h))/30,0,1);return{h:a+e,i:c,f:e,e:a,ty:Math.abs(h)<g+10?t.ty:null}}}return{h:a,i:c,f:0,e:a}}var oe={W:90,H:60,CW:900,CH:600,MAX:260};function se(e,t,n){let r=(t-e.x0)/(e.x1-e.x0)*(e.w-1),i=(n-e.y0)/(e.y1-e.y0)*(e.h-1),a=I(r,0,e.w-1),o=I(i,0,e.h-1),s=I(1-Math.hypot(r-a,i-o)/10,0,1);if(s<=0)return 0;let c=Math.min(e.w-2,Math.floor(a)),l=Math.min(e.h-2,Math.floor(o)),u=a-c,d=o-l,f=e.d,p=e.w,m=f[l*p+c],h=f[l*p+c+1],g=f[(l+1)*p+c],_=f[(l+1)*p+c+1];return((m*(1-u)+h*u)*(1-d)+(g*(1-u)+_*u)*d)*s}function ce(e){return!!(e&&e.d&&e.d.length&&e.d.some(e=>Math.abs(e)>.5))}function le(e){if(!e||typeof e!=`object`)return null;let t=e.w|0,n=e.h|0;if(t<2||n<2||t>200||n>200||!Array.isArray(e.d)||e.d.length!==t*n)return null;let r={w:t,h:n,x0:isFinite(+e.x0)?+e.x0:0,y0:isFinite(+e.y0)?+e.y0:0,x1:isFinite(+e.x1)?+e.x1:oe.CW,y1:isFinite(+e.y1)?+e.y1:oe.CH,d:e.d.map(e=>I(+e||0,-oe.MAX,oe.MAX))};return ce(r)?r:null}function ue(e){let t=e.hm,n=e.map;if(!ce(t)||!n)return null;let r=(r,i)=>se(t,(r-e.ww/2)/n.s+n.cx,(i-e.wh/2)/n.s+n.cy),i=[e].concat(e.br||[]),a=e.width/2,o=a+100,s=a+240,c=new Map;i.forEach(e=>{let t=e.pts.length,n=new Float32Array(t),i=e.pts.map(e=>r(e[0],e[1]));for(let r=0;r<t;r++){let a=0,o=0;for(let n=-8;n<=8;n++){let s=r+n;s=e.open?I(s,0,t-1):(s%t+t)%t;let c=9-Math.abs(n);a+=i[s]*c,o+=c}n[r]=a/o}e.eh=n,e.pts.forEach((e,t)=>{let r=Math.floor(e[0]/80)+`,`+Math.floor(e[1]/80),i=c.get(r);i||c.set(r,i=[]),i.push(e[0],e[1],n[t])})});let l=-420,u=-420,d=Math.ceil((e.ww+840)/16)+1,f=Math.ceil((e.wh+840)/16)+1,p=new Float32Array(d*f),m=Math.ceil(s/80);for(let e=0;e<f;e++)for(let t=0;t<d;t++){let n=l+t*16,i=u+e*16,a=Math.floor(n/80),f=Math.floor(i/80),h=s*s,g=0,_=!1;for(let e=-m;e<=m;e++)for(let t=-m;t<=m;t++){let r=c.get(a+e+`,`+(f+t));if(r)for(let e=0;e<r.length;e+=3){let t=r[e]-n,a=r[e+1]-i,o=t*t+a*a;o<h&&(h=o,g=r[e+2],_=!0)}}let v=r(n,i);if(!_){p[e*d+t]=v;continue}let y=I((Math.sqrt(h)-o)/(s-o),0,1),b=y*y*(3-2*y);p[e*d+t]=g+(v-g)*b}return{g:p,nx:d,nz:f,x0:l,z0:u,G:16,raw:r}}function de(e,t,n){let r=e.elev;if(!r)return 0;if(r.f)return r.f(t,n);let i=(t-r.x0)/r.G,a=(n-r.z0)/r.G;if(i<0||a<0||i>=r.nx-1||a>=r.nz-1)return r.raw(t,n);let o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=r.g,d=r.nx,f=s*d+o;return(u[f]*(1-c)+u[f+1]*c)*(1-l)+(u[f+d]*(1-c)+u[f+d+1]*c)*l}function fe(e,t){let n=t.jumps||(t.surf===`dirt`?`some`:`none`),r=n===`none`?[]:ie(t,n);if(Array.isArray(t.jmp)&&t.jmp.length&&t.map){let e=Ts(t),n=t.map,i=t.pts.length;t.jmp.forEach(a=>{if(!z[a.ty]||!Array.isArray(a.p))return;let o=(a.p[0]-n.cx)*n.s+t.ww/2,s=(a.p[1]-n.cy)*n.s+t.wh/2,c=0,l=1e18;for(let e=0;e<i;e++){let n=t.pts[e][0]-o,r=t.pts[e][1]-s,i=n*n+r*r;i<l&&(l=i,c=e)}let u=z[a.ty].len,d=e[c]-u/2;r=r.filter(e=>Math.abs(e.s0+e.len/2-(d+u/2))>(e.len+u)/2+60),r.push({ty:a.ty,s0:t.open?I(d,40,t.clen-u-40):d,len:u,h:z[a.ty].h,manual:!0})})}r.sort((e,t)=>e.s0-t.s0);try{if(t===e.TRACK_DEFS.offroad&&!t.noLiquids&&r.length>=2){Ts(t);let e=t.clen,n=[];for(let t=0;t<r.length;t++){let i=r[t],a=r[(t+1)%r.length],o=i.s0+i.len+90,s=(t+1<r.length?a.s0:a.s0+e)-90;s-o>280&&n.push([s-o,o])}n.sort((e,t)=>t[0]-e[0]),[`mud`,`water`].forEach((t,i)=>{if(!n[i])return;let a=z[t].len,o=(n[i][1]+n[i][0]/2-a/2)%e;r.push({ty:t,s0:o,len:a,h:z[t].h,auto:!0})}),r.sort((e,t)=>e.s0-t.s0)}}catch(t){A(e,t)}return r}function pe(){let e=-500,t=-400,n=[],r=[[1100,1200,520,95],[300,600,420,70],[1900,400,380,-45],[2100,1500,460,80],[600,1700,360,-40],[1500,300,300,55]];for(let i=0;i<40;i++)for(let a=0;a<48;a++){let o=e+3200*a/47,s=t+2750*i/39,c=0;r.forEach(([e,t,n,r])=>{let i=((o-e)**2+(s-t)**2)/(n*n);c+=r*Math.exp(-i)}),n.push(Math.round(c))}return{w:48,h:40,x0:e,y0:t,x1:2700,y1:2350,d:n}}var me={mud:{grip:.6,k0:.45,k1:.001,col:[.27,.19,.11],spray:[.32,.23,.14]},water:{grip:.75,k0:.15,k1:.003,col:[.17,.32,.4],spray:[.82,.88,.95]}};function he(e,t,n,r){if(!n||!n.feat||!n.feat.some(e=>z[e.ty]&&z[e.ty].liq))return;let i=(i,a,o)=>{let s=i.liq;if(a||(s=(z[ae(n,i.x,i.y,i.gi||i.i||0).ty]||{}).liq||null),!s||i.air)return;let c=me[s],l=Math.hypot(i.vx,i.vy),u=(c.k0+c.k1*l)*(s===`mud`?1.3-.6*o:1.2-.5*o),d=Math.exp(-Math.max(0,u)*r);if(i.vx*=d,i.vy*=d,a&&t.parts&&l>40){let n=Math.min(4,Math.round(l/120+e.env.random()));for(let r=0;r<n&&t.parts.length<420;r++){let n=e.env.random()*6.283;t.parts.push({x:i.x+(e.env.random()-.5)*30,y:i.y+(e.env.random()-.5)*30,h:(i.z||0)+3,vx:i.vx*.25+Math.cos(n)*l*.25,vy:i.vy*.25+Math.sin(n)*l*.25,vh:12+e.env.random()*l*.08,l:0,m:.6+e.env.random()*.5,r:(s===`water`?7:5)+e.env.random()*6,c:c.spray,a:s===`water`?.8:1})}}};if(i(t,!0,I(e.P.dirtK==null?e.P.offroad:e.P.dirtK,0,1)),t.bots)for(let e of t.bots)i(e,!1,I(e.P&&e.P.offroad||0,0,1))}function ge(e,t){let n=e.TOUGE.areas[t.dem];if(!n._h){let e=atob(n.d),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);n._h=new Int16Array(t.buffer)}return n}function _e(e,t,n){let r=new Float32Array(t),i=new Float64Array(t+1);for(let n=0;n<t;n++)i[n+1]=i[n]+e[n];for(let e=0;e<t;e++){let a=Math.max(0,e-n),o=Math.min(t-1,e+n);r[e]=(i[o+1]-i[a])/(o-a+1)}return r}function ve(e,t){let n=ge(e,t),r=n._h,i=n.nx,a=n.nz,o=n.G,s=n.x0,c=n.z0,l=(e,t)=>{let n=(e-s)/o,l=(t-c)/o;n=n<0?0:n>i-1.001?i-1.001:n,l=l<0?0:l>a-1.001?a-1.001:l;let u=n|0,d=l|0,f=n-u,p=l-d,m=d*i+u;return(r[m]*(1-f)+r[m+1]*f)*(1-p)+(r[m+i]*(1-f)+r[m+i+1]*f)*p},u=t.pts,d=u.length,f=new Float32Array(d);for(let e=0;e<d;e++)f[e]=l(u[e][0],u[e][1]);let p=_e(_e(f,d,60),d,60),m=t.width/2+14,h=m+280,g=new Map,_=(e,t)=>e*1048576+t;for(let e=0;e<d;e++){let t=u[e][0],n=u[e][1],r=p[e],i=Math.floor((t-h)/16),a=Math.ceil((t+h)/16),o=Math.floor((n-h)/16),s=Math.ceil((n+h)/16);for(let c=i>>5;c<=a>>5;c++)for(let l=o>>5;l<=s>>5;l++){let u=g.get(_(c,l));u||(u={d:new Float32Array(1024).fill(1e12),d2:new Float32Array(1024).fill(1e12),i:new Int32Array(1024).fill(-1e6),h:new Float32Array(1024),c:new Uint8Array(1024)},g.set(_(c,l),u));let d=Math.max(i,c<<5),f=Math.min(a,(c<<5)+31),p=Math.max(o,l<<5),m=Math.min(s,(l<<5)+31);for(let i=p;i<=m;i++){let a=i*16-n,o=(i&31)<<5;for(let n=d;n<=f;n++){let i=n*16-t,s=i*i+a*a,c=o|n&31;Math.abs(e-u.i[c])>80?s<u.d[c]?(u.d2[c]=u.d[c],u.d[c]=s,u.i[c]=e,u.h[c]=r):s<u.d2[c]&&(u.d2[c]=s):s<u.d[c]&&(u.d[c]=s,u.i[c]=e,u.h[c]=r)}}}}let v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-m)/280)),i=r*r*(3-2*r);return e+(t-e)*i};g.forEach((e,t)=>{let n=Math.floor(t/1048576+1e-9),r=t-n*1048576;for(let t=0;t<1024;t++){let i=(n<<5)+(t&31),a=(r<<5)+(t>>5),o=l(i*16,a*16);if(e.d[t]>=1e12){e.h[t]=o;continue}let s=Math.sqrt(e.d[t]),c=Math.sqrt(e.d2[t]);s<h&&c-s<48&&Math.abs(p[e.i[t]]-v(e.h[t],o,s))>=0&&(e.c[t]=+(c<h)),e.h[t]=v(e.h[t],o,s)}e.d=e.d2=e.i=null});let y=(n,r)=>{let i=ws(e,t,n,r);return v(p[i.mi],l(n,r),i.md)},b=-1,x=null,S=(e,t)=>{let n=_(e>>5,t>>5);return n!==b&&(b=n,x=g.get(n)||null),x?x.h[(t&31)<<5|e&31]:l(e*16,t*16)},C=(e,t)=>{let n=_(e>>5,t>>5);return n!==b&&(b=n,x=g.get(n)||null),x?x.c[(t&31)<<5|e&31]:0};return{f:(e,t)=>{let n=e/16,r=t/16,i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a;if(C(i,a)|C(i+1,a)|C(i,a+1)|C(i+1,a+1))return y(e,t);let c=S(i,a),l=S(i+1,a),u=S(i,a+1),d=S(i+1,a+1);return(c*(1-o)+l*o)*(1-s)+(u*(1-o)+d*o)*s},raw:l,eh:p,x0:0,z0:0,G:16,nx:0,nz:0}}function B(e,t,n,r){let i=e._walls;if(!i||!i.length)return!1;if(!e._wg){let t=new Map;for(let e of i){let n=Math.hypot(e.hx,e.hz);for(let r=Math.floor((e.x-n)/150);r<=Math.floor((e.x+n)/150);r++)for(let i=Math.floor((e.z-n)/150);i<=Math.floor((e.z+n)/150);i++){let n=r*65536+i,a=t.get(n);a||t.set(n,a=[]),a.push(e)}}e._wg=t}let a=e._wg.get(Math.floor(t/150)*65536+Math.floor(r/150));if(!a)return!1;for(let e of a){if(n>e.top+6)continue;let i=t-e.x,a=r-e.z,o=i*e.c-a*e.s,s=i*e.s+a*e.c;if(Math.abs(o)<e.hx&&Math.abs(s)<e.hz)return!0}return!1}var ye={cone:{r:3.8,m:4,tip:1,h:3.6,e:.5,fr:2.2},drum:{r:5.2,m:30,tip:1,h:5.2,e:.4,fr:2.6},tyre:{r:7.2,m:160,tip:0,h:0,e:.25,fr:5},water:{r:6.8,m:240,tip:0,h:0,e:.2,fr:6}};function be(e,t){if(t._props)return t._props;let n=[];if(t.pad)return t._props=n,n;let r=t.pts.length,i=t.width/2,a=Es(t),o=ee(9173+r*31),s=Math.round,c=(r,a,o)=>{let s=ws(e,t,r,a);if(s.d<i+o+3||t.elev&&t.elev.eh&&Math.abs(de(t,r,a)-t.elev.eh[s.mi])>8||t._walls&&B(t,r,0,a))return!1;if(t.colG){let e=t.colG.get(Math.floor(r/t.colC)+`,`+Math.floor(a/t.colC));if(e){for(let t of e)if(is(t,r,a,o+4))return!1}}for(let e of n)if((e.x-r)**2+(e.y-a)**2<(ye[e.t].r+o+3)**2)return!1;for(let e of t._cap||[])if((e.x-r)**2+(e.y-a)**2<(Math.max(e.D.hx,e.D.hz)+o+4)**2)return!1;return!0},l=(e,r,i,a)=>{if(t.theme===`touge`&&e!==`cone`)return;let s=t.pts[ec(t,r)],l=t.nrm[ec(t,r)],u=t.tan[ec(t,r)],d=s[0]+l[0]*i+u[0]*(a||0),f=s[1]+l[1]*i+u[1]*(a||0);c(d,f,ye[e].r)&&n.push({t:e,x:d,y:f,ry:Math.atan2(u[1],u[0])+(e===`water`?0:o()*6.28)})};(t.cones||[]).forEach(e=>{c(e[0],e[1],3.8)&&n.push({t:`cone`,x:e[0],y:e[1],ry:0})});let u=t.open?r-12:r,d=-1e9;for(let e=8;e<u;e++){let n=Math.abs(t.kap[e]);if(n<1/700)continue;let r=Math.abs(t.kap[ec(t,e-1)]),c=Math.abs(t.kap[ec(t,e+1)]);if(n<r||n<c||e-d<s(500/a))continue;d=e;let u=Math.sign(t.kap[e]);for(let t=-1;t<=1;t++)l(`cone`,e+s(t*38/a),u*(i+12));let f=o()<.55?`tyre`:`water`,p=e+s(90/a);for(let e=0;e<(f===`tyre`?4:3);e++)l(f,p+s(e*(f===`tyre`?15:14)/a),-u*(i+44));o()<.5&&l(`drum`,p+s(80/a),-u*(i+30))}let f=0;for(let e=10;e<u;e+=2){if((f+=a*2)<1100||Math.abs(t.kap[e])>625e-6)continue;f=0;let n=o()<.5?1:-1;l(`drum`,e,n*(i+26)),l(`drum`,e+s(12/a),n*(i+30))}return t._props=n.slice(0,160),t._props}function xe(e,t,n){t.props=[],e.save.opts.props!==!1&&!n.pad&&(t.props=be(e,n).map(e=>V(ye[e.t],e.t,e.x,e.y,e.ry,0)),t.cones=[]),n._cap&&n._cap.forEach(e=>t.props.push(V(e.D,`cap`,e.x,e.y,0,e.yb)))}function V(e,t,n,r,i,a){return{D:e,t,x:n,y:r,vx:0,vy:0,ry:i,yb:a,w:0,tilt:0,tv:0,dir:0,spin:0,hit:!1,fallen:!1}}function Se(e,t,n){let r=e.D;if(!(!r.tip||e.tilt>.02)&&(e.tv=Math.max(e.tv,(r.t0||1.5)+n*.02),e.dir=t,r.shape===`b`)){let n=e.yb,i=Math.cos(t)*Math.cos(n)-Math.sin(t)*Math.sin(n),a=Math.cos(t)*Math.sin(n)+Math.sin(t)*Math.cos(n);e.piv=Math.abs(i)*r.hx+Math.abs(a)*r.hz}}function H(e,t,n,r,i){var a,o;let s=n.D,c=(t.P||e.P).mass||1900,l=0;if(n.fallen)return 0;let u=s.shape===`b`?(a=n.D,o=n.yb,{t:1,x:n.x,z:n.y,hx:a.hx,hz:a.hz,c:Math.cos(o),s:Math.sin(o)}):null;for(let[a,o,d,f,p]of as(t)){let m,h,g,_,v;if(u){let e=is(u,a,o,d);if(!e)continue;m=-e[0],h=-e[1],g=e[2],_=a-e[0]*d,v=o-e[1]*d}else{let e=n.x-a,t=n.y-o,r=Math.hypot(e,t);if((g=d+s.r-r)<=0)continue;m=r>.001?e/r:1,h=r>.001?t/r:0,_=a+m*d,v=o+h*d}let y=c/(c+s.m),b=s.m/(c+s.m);n.x+=m*g*y,n.y+=h*g*y,t.x-=m*g*b,t.y-=h*g*b;let x=_-n.x,S=v-n.y,C=-n.w,w=n.vx-C*S,T=n.vy+C*x,E=t.av||0,D=t.vx-E*p,O=t.vy+E*f,k=(D-w)*m+(O-T)*h;if(k<=0)continue;let A=s.I||s.m*s.r*s.r*.5,j=x*h-S*m,M=(1+s.e)*k/(1/c+1/s.m+j*j/A),N=s.tip&&s.shape!==`b`?(e.env.random()-.5)*k*.25:0;n.vx+=m*M/s.m+N,n.vy+=h*M/s.m+N,t.vx-=m*M/c,t.vy-=h*M/c,u?n.w-=j*M/A:n.w+=(e.env.random()-.5)*k*(s.tip?.05:.012),s.tip&&k>(s.tipV||70)&&Se(n,Math.atan2(n.vy,n.vx),k),n.hit||(n.hit=!0,r&&(i.propsHit=(i.propsHit||0)+1)),l=Math.max(l,k*Math.min(1,s.m/120))}return l}function U(e,t,n,r){let i=t.props;if(!i||!i.length)return;let a=[t].concat(t.bots||[]);for(let o of i){let i=o.D;if(o.vx||o.vy){o.x+=o.vx*r,o.y+=o.vy*r;let e=Math.hypot(o.vx,o.vy),t=Math.exp(-(o.tilt>.5?i.fr*1.8:i.fr)*r),a=Math.max(0,e*t-(i.tip&&i.shape!==`b`?4:30)*r);if(a<2?o.vx=o.vy=0:(o.vx*=a/e,o.vy*=a/e),n.colG){let e=i.shape===`b`?Math.min(i.hx,i.hz):i.r,t=n.colG.get(Math.floor(o.x/n.colC)+`,`+Math.floor(o.y/n.colC));if(t)for(let n of t){let t=is(n,o.x,o.y,e);if(!t)continue;o.x+=t[0]*t[2],o.y+=t[1]*t[2];let r=o.vx*t[0]+o.vy*t[1];r<0&&(o.vx-=1.4*r*t[0],o.vy-=1.4*r*t[1])}}}o.w&&(i.shape===`b`?o.yb+=o.w*r:o.ry+=o.w*r,o.w*=Math.exp(-(i.shape===`b`?2.5:3)*r),Math.abs(o.w)<.03&&(o.w=0)),i.tip&&o.tilt<Math.PI/2-.02&&(o.tv||o.tilt>0)&&(o.tv+=9*Math.sin(o.tilt+.05)*r,o.tilt=Math.min(Math.PI/2-.02,o.tilt+o.tv*r),o.tilt>1.2&&i.shape===`b`&&(o.fallen=!0)),i.tip&&i.shape!==`b`&&(o.spin+=Math.hypot(o.vx,o.vy)*(o.tilt>1?.2/i.r:.01)*r);let s=60+(i.shape===`b`?Math.max(i.hx,i.hz):i.r);for(let n=0;n<a.length;n++){let r=a[n],c=o.x-r.x,l=o.y-r.y;if(c*c+l*l>s*s)continue;let u=H(e,r,o,n===0,t);n===0&&u>70&&i.m>=100&&ss(e,t,u,!0)}}let o=e=>e.D.shape===`b`?Math.min(e.D.hx,e.D.hz):e.D.r;for(let e of i){if(!e.vx&&!e.vy)continue;let t=e.D,n=o(e);for(let r of i){if(e===r||r.fallen)continue;let i=r.D,a=r.x-e.x,s=r.y-e.y,c=n+o(r);if(a*a+s*s>=c*c)continue;let l=Math.hypot(a,s)||.001,u=a/l,d=s/l,f=c-l,p=i.m/(t.m+i.m),m=t.m/(t.m+i.m);e.x-=u*f*p,e.y-=d*f*p,r.x+=u*f*m,r.y+=d*f*m;let h=(e.vx-r.vx)*u+(e.vy-r.vy)*d;if(h<=0)continue;let g=1.3*h/(1/t.m+1/i.m);e.vx-=u*g/t.m,e.vy-=d*g/t.m,r.vx+=u*g/i.m,r.vy+=d*g/i.m,i.tip&&h>(i.tipV||40)&&Se(r,Math.atan2(d,u),h)}}}var Ce={mustang:{b60:94,src:`Mustang Dark Horse: 60-0 in 94 ft (Edmunds; Car and Driver measured 70-0 in 142 ft, a softer stop). The SC's own figures are not published yet.`},chevrolet_corvette_c8:{b70:154,src:`Car and Driver test: 70-0 in 154 ft.`},ford_gt_2017:{b60:95,src:`MotorTrend test: 60-0 in 95 ft.`},f150_raptor_r:{b70:190,est:!0,src:`Estimate: 70-0 in about 190 ft (no published test found; typical for a 6,000 lb truck on all-terrain tyres).`},toyota_ae86_trueno:{b60:140,est:!0,src:`Estimate: 60-0 in about 140 ft (1980s tyres and brakes).`},redbull_rb22_2026:{b60:55,est:!0,src:`Estimate: 60-0 in about 55 ft (F1 cars brake at 4-5 g at high speed, much less at low speed).`},ford_mustang_mach1_2021:{b60:94,src:`60-0 in 94 ft (28.7 m, fastestlaps.com list).`},porsche_911_gt3rs_992_2023:{b70:133,src:`Car and Driver test: 70-0 in 133 ft.`},ford_bronco_4dr_2022:{b60:149,src:`Consumer Reports dry test: 60-0 in 149 ft.`}},we={economy:{b70:175},sports:{b70:152},super:{b70:140},hyper:{b70:132},truck:{b70:185}},Te=.08;function Ee(e,t,n,r){r||={};let i=e.kg*(r.m||1),a=.5*mt*t*t;return(n*(ht*i+e.df*a)+a*e.cda+gt*i*ht)/i}function et(e,t,n){let r=t*lt,i=0,a=0,o=1/240;for(;r>0&&a<30;){let t=Ee(e,r,n*Math.min(1,a/Te));r-=t*o,i+=Math.max(0,r)*o,a+=o}return i/ut}function tt(e,t){let n=t.b70?[70,t.b70]:t.b60?[60,t.b60]:t.b100?[100,t.b100]:null;if(!n)return 1.1;let r=.3,i=3.5;for(let t=0;t<30;t++){let t=(r+i)/2;et(e,n[0],t)>n[1]?r=t:i=t}return(r+i)/2}function nt(e,t){let n=e.pkg&&e.pkg.perf,r=e=>n&&isFinite(+n[e])&&+n[e]>0?+n[e]:void 0;if(n&&(r(`b60`)||r(`b70`)||r(`b100`)))return{b60:r(`b60`),b70:r(`b70`),b100:r(`b100`),src:String(n.bsrc||n.src||`From the car file`).slice(0,300)};if(Ce[e.id])return Ce[e.id];let i=t&&!t.real?t.cls:en(e),a=we[i]||we.sports;return Object.assign({est:!0,cls:i,src:`No published braking test: `+pt[i].n+` class figure (70-0 in about `+a.b70+` ft).`},a)}function rt(e,t,n,r,i,a,o){let s=t&&t.v4pB;s&&s.car===n||(s={car:n,M:nn(e,n),E:an(e,n,t),r:0},t&&(t.v4pB=s)),a&&(s.r=Math.min(1,s.r+a/Te));let c=Math.max(0,r*ct),l=s.M.mub*s.E.bk*s.E.mu*(o??1)*(a?s.r:1)*i*(t&&t===e.G&&e.P.bbk||1);return Ee(s.M,c,l,s.E)/ct}function it(e,t){let n=e.G;if(e.mode!==`play`||!n||!at(e,n))return;let r=n.v4pS,i=n.v4pM,a=n.dg;if(t>0){if(r.g>=i.N-1)return;let t=r.x;r.g++,r.sh=Math.max(i.shift,.08);let n=!a||a.left==null?null:t>=.95?[`PERFECT SHIFT`,`#7fe08a`]:t>=.85?[`GOOD SHIFT`,`#cfe3ff`]:[`EARLY SHIFT`,`#ffc83d`];n&&(a.shifts.push(t),M(e,n[0],n[1],.7))}else{if(r.g<=0)return;if(Math.max(0,r.v)/(i.vr[r.g-1]*(n.v4pE.vk||1))>1.05){M(e,`TOO FAST TO DOWNSHIFT`,`#ff8a6a`,.8);return}r.g--,r.sh=Math.max(i.shift,.08)}n.gear=r.g+1}function at(e,t){return!(t||=e.G)||!t.v4p||!t.v4pS||!t.v4pM?!1:t.dg?!!t.dg.manual:e.save.opts.gears===`manual`}function ot(e,t,n,r){if(!t.v4p||!t.v4pS)return;let i=t.vx*Math.cos(t.a)+t.vy*Math.sin(t.a);i<=-5?(t.v4pS.g=0,t.v4px=null):((!((n||=po(e)).throttle>0)||t.air)&&(t.v4pS.v=Math.max(0,i*ct),Ct(t.v4pM,t.v4pS,0,r,Object.assign({},t.v4pE,{rk:0,manual:at(e,t)})),t.v4px=t.v4pS.x),t.gear=t.v4pS.g+1)}function st(e,t,n){t.v4plim?(t.limT=(t.limT||0)+n,t.limT>.25&&!t.limMsg&&(t.limMsg=!0,M(e,`SHIFT!`,`#ff6b4a`,.8))):(t.limT=0,t.limMsg=!1)}var ct=.0983488,lt=.44704,ut=.3048,dt={mustang:{n:`Ford Mustang Dark Horse SC (2026)`,hp:795,kg:1934,drive:`rwd`,front:53,gears:7,v1:52.5,rpm:7500,gr:[52.5,79.8,104,132.5,164.3,191.1,238.1],shift:.06,t60:2.9,t100:6.2,q:10.8,trap:131.8,vmax:180,lim:!0,src:`MotorTrend instrumented test (2026): 795 hp, 4,263 lb. Top speed is not published: 180 mph limiter assumed, like the GT500.`},chevrolet_corvette_c8:{n:`Chevrolet Corvette C8 Stingray Z51 (2020)`,hp:495,kg:1655,drive:`rwd`,front:40,gears:8,v1:35,rpm:6500,gr:[35,57.8,83.4,107.1,132.1,164.1,192,221.2],shift:.06,t60:2.8,q:11.2,trap:122,vmax:194,src:`Car and Driver test: 0-60 2.8 s, 1/4 mile 11.2 s @ 122 mph. 495 hp, 3,649 lb, 194 mph (Chevrolet).`},ford_gt_2017:{n:`Ford GT (2017)`,hp:647,kg:1474,drive:`rwd`,front:42,gears:7,v1:52,rpm:7e3,gr:[52,73.1,98.3,124.2,155.5,190.7,232.1],shift:.06,t60:3,q:10.8,trap:134,vmax:216,src:`Car and Driver test: 0-60 3.0 s, 1/4 mile 10.8 s @ 134 mph. 647 hp, 3,250 lb, 216 mph (Ford).`},f150_raptor_r:{n:`Ford F-150 Raptor R (2024)`,hp:700,kg:2757,drive:`awd`,front:56,gears:10,v1:40,rpm:7e3,gr:[40,62.9,87.5,106.2,123.6,147.3,187.8,219.9,272.6,295.3],shift:.14,t60:3.6,q:12,trap:112,vmax:114,lim:!0,cda:1.3,src:`Car and Driver test: 0-60 3.6 s, 1/4 mile 12.0 s @ 112 mph, 114 mph limiter. 700 hp, 6,077 lb.`},toyota_ae86_trueno:{n:`Toyota AE86 Sprinter Trueno GT-Apex`,hp:118,kg:970,drive:`rwd`,front:53,gears:5,v1:33.4,rpm:7600,gr:[33.4,59.2,86.5,119.8,139.1],shift:.35,t60:8.2,q:16,vmax:124,src:`120 PS, 970 kg, 0-100 km/h 8.5 s (about 8.2 s to 60 mph), 1/4 mile 16.0 s, 124 mph (fastestlaps.com).`},redbull_rb22_2026:{n:`Red Bull RB22 (2026 F1)`,hp:1e3,kg:768,drive:`rwd`,front:45,gears:8,v1:62,rpm:12e3,shift:.03,df:4.5,t60:2.5,pts:[[124.3,4.9]],vmax:215,src:`2026 F1 rules: about 1,000 hp (ICE + electric), 768 kg with driver. Times are typical F1 figures (0-100 km/h about 2.6 s, 0-200 km/h about 4.9 s), estimated.`}},ft={porsche_911_gt3rs_992_2023:{rpm:9e3,gr:[46,72.5,100.3,128.7,155.4,179.7,205.4]},ford_mustang_gtd_2025:{rpm:7500},ford_mustang_mach1_2021:{rpm:7500},ford_bronco_4dr_2022:{rpm:5800,gr:[28.8,45.3,63,76.5,89,106.1,135.3,158.4,196.3,212.7]},cartoon_sports_car_orig:{rpm:7e3}},pt={economy:{n:`Economy car`,rpm:6500,hp:150,kg:1300,drive:`fwd`,front:61,gears:6,v1:33,shift:.2,t60:7.8,q:15.9,vmax:125,lim:!0,cda:.65,d:`About 150 hp: 0-60 in 7.8 s, 1/4 mile in 15.9 s`},sports:{n:`Sports car`,rpm:7e3,hp:450,kg:1600,drive:`rwd`,front:52,gears:8,v1:45,shift:.1,t60:4,q:12.3,vmax:165,d:`About 450 hp: 0-60 in 4.0 s, 1/4 mile in 12.3 s`},super:{n:`Supercar`,rpm:8e3,hp:650,kg:1500,drive:`rwd`,front:42,gears:7,v1:52,shift:.06,t60:2.9,q:10.7,vmax:205,d:`About 650 hp: 0-60 in 2.9 s, 1/4 mile in 10.7 s`},hyper:{n:`Hypercar / F1`,rpm:9e3,hp:1e3,kg:1450,drive:`awd`,front:45,gears:8,v1:60,shift:.04,df:1.2,t60:2.3,q:9.5,vmax:240,d:`About 1,000 hp: 0-60 in 2.3 s, 1/4 mile in 9.5 s`},truck:{n:`Truck / SUV`,rpm:6e3,hp:420,kg:2500,drive:`awd`,front:56,gears:10,v1:33,shift:.15,t60:5.5,q:14,vmax:112,lim:!0,cda:1.3,d:`About 420 hp: 0-60 in 5.5 s, 1/4 mile in 14.0 s`}},mt=1.2,ht=9.81,gt=.013,_t=1.06,vt=.55;function yt(e,t){let n=t?.8:.88;if(e<=n){let t=1-e/n;return 1-t*t}let r=(e-n)/(1-n);return 1-.12*r*r}function bt(e,t){let n=t&&t.drive||e.drive;if(n===`awd`&&t&&t.awdF){let n=e.front/100-.1,r=t.awdF;return Math.min(1,n/r,(1-n)/(1-r))}return n===`awd`?1:n===`fwd`?e.front/100-.08:1-e.front/100+.1}function xt(e,t,n,r){let i=Array.isArray(e.gr)&&e.gr.length?e.gr:null,a=i?i.length:e.gears||6,o=e.vmax*lt*(e.lim?1.1:1.04),s=Math.min(e.v1*lt,o*.6),c=[];if(i)for(let e of i)c.push(e*lt);else for(let e=0;e<a;e++)c.push(a>1?s*(o/s)**(e/(a-1)):o);return{sp:e,hp:e.hp,kg:e.kg,drive:e.drive,front:e.front,N:a,vr:c,shift:e.shift||.1,tc:e.tc||((e.shift||.1)>=.12?1.9:1),df:e.df||0,turbo:!!e.turbo,lim:e.lim?e.vmax*lt:0,rpm:e.rpm||7e3,kp:t,mu:n,cda:r}}function St(){return{v:0,g:0,sh:0,x:vt*.6,spin:!1,lim:!1,s:0}}function Ct(e,t,n,r,i){i||={};let a=i.p||1,o=i.m||1,s=i.vk||1,c=e.kg*o,l=e.N,u=Math.max(0,t.v);if(!i.manual&&t.sh<=0){if(n>.5){let n=t=>{let n=e.vr[t]*s,r=u/n;if(r>=.995&&t<l-1)return-1;let i=Math.max(r,t===0?vt:.2);return r>=1?0:yt(i,e.turbo)/(i*n)},r=t.g,i=n(t.g);for(let e=Math.max(0,t.g-1);e<=Math.min(l-1,t.g+1);e++){let t=n(e);t>i*1.005&&(r=e,i=t)}r!==t.g&&(t.sh=r>t.g?e.shift:0,t.g=r)}else t.g>0&&u<e.vr[t.g-1]*s*.55&&t.g--}let d=e.vr[t.g]*s,f=u/d;t.x=Math.max(f,t.g===0?vt*Math.min(1,n*1.5+.2):.25);let p=0;t.lim=!1,t.spin=!1;let m=1;if(t.sh>0&&(t.sh-=r,m=e.tc>1?.5:0),n>0&&!i.cut&&m>0){if(f>=1||e.lim&&u>=e.lim*s)t.lim=!0,t.x=Math.min(t.x,1.01);else{let r=Math.max(f,t.g===0?vt:.2);p=n*e.kp*e.hp*745.7*a*yt(r,e.turbo)/(r*d),t.g===0&&e.tc>1&&f<.55&&(p*=1+(e.tc-1)*(1-f/vt));let o=((i.muCap?Math.min(e.mu*(i.mu||1),i.muCap):e.mu*(i.mu||1))*ht*c+e.df*.5*mt*u*u)*bt(e,i);(p*=m)>o&&(p=o,t.spin=!0)}}let h=(.5*mt*e.cda*u*u+gt*c*ht*+(u>.05))*(i.rk==null?1:i.rk);return(p-h)/(c*_t)}function wt(e,t,n){let r=St(),i=1/120,a={t60:null,t100:null,q:null,trap:null,e8:null,t60ft:null,vmax:0,at:{}},o=0,s=null;for(t||=40;o<t;){let c=Ct(e,r,1,i,n);r.v=Math.max(0,r.v+c*i),r.s+=r.v*i,o+=i,s==null&&r.s>=.3048&&(s=o);let l=s==null?0:o-s,u=r.v/lt;if(a.t60==null&&u>=60&&(a.t60=l),a.t100==null&&u>=100&&(a.t100=l),e._pts)for(let t of e._pts)a.at[t[0]]==null&&u>=t[0]&&(a.at[t[0]]=l);if(a.t60ft==null&&r.s>=18.288&&(a.t60ft=l),a.e8==null&&r.s>=201.168&&(a.e8=l),a.q==null&&r.s>=402.336&&(a.q=l,a.trap=u,!n||!n.full)||(a.vmax=Math.max(a.vmax,u),n&&n.full&&o>t-.01))break}return a}function Tt(e){let t=e.vmax*lt,n=e.cda||{truck:1.3}[e.cls]||.75,r=.85,i=1.1,a=n,o=e.q?[`q`,e.q]:e.t100?[`t100`,e.t100]:e.pts&&e.pts.length?[`at`,e.pts[e.pts.length-1]]:null,s=(e,t)=>t[0]===`at`?e.at[t[1][0]]:e[t[0]],c=e=>e[0]===`at`?e[1][1]:e[1],l=(e,t,n,r)=>{for(let i=0;i<22;i++){let i=(e+t)/2,a=n(i);a==null||a>r?e=i:t=i}return(e+t)/2},u=(t,n,r)=>{let i=xt(e,t,n,r);return i._pts=e.pts,wt(i,40)};for(let n=0;n<10;n++){if(!e.lim){let n=xt(e,r,i,a),o=r*e.hp*745.7*Math.max(...n.vr.map(n=>t/n<=1?yt(t/n,e.turbo):0)),s=gt*e.kg*ht;a=I((o/t-s-(e.df,0))/(.5*mt*t*t),.25,3)}e.t60&&(i=l(.3,3,e=>u(r,e,a).t60,e.t60)),o&&(r=l(.3,1,e=>s(u(e,i,a),o),c(o)))}let d=xt(e,r,i,a);return d._pts=e.pts,d}function Et(e){let t=e&&e.pkg&&e.pkg.perf;if(!t||typeof t!=`object`||!(+t.hp>0)||!(+t.kg>0))return null;let n=e=>isFinite(+t[e])&&+t[e]>0?+t[e]:void 0,r=Object.assign({},x.base,e.base||{}),i={n:e.name,hp:+t.hp,kg:+t.kg,drive:mc(e),front:n(`front`)||r.front||53,gears:I(Math.round(n(`gears`)||6),1,10),v1:n(`v1`)||45,shift:n(`shift`)||.12,t60:n(`t60`),t100:n(`t100`),q:n(`q`),trap:n(`trap`),vmax:n(`vmax`)||r.maxSpeed*.22,lim:!!t.lim,df:n(`df`)||0,cda:n(`cda`)||(e.kind===`truck`||e.kind===`suv`?1.3:void 0),src:String(t.src||`From the car file`).slice(0,300)},a=ft[e.id]||{};i.rpm=n(`rpm`)||a.rpm;let o=Array.isArray(t.gr)&&t.gr.every(e=>+e>0)?t.gr.map(Number):a.gr;return o&&(i.gr=o.slice(0,10),i.gears=i.gr.length,i.v1=i.gr[0]),!i.t60&&!i.q&&!i.t100?null:i}function en(e){let t=Object.assign({},x.base,e.base||{});if(e.kind===`truck`||e.kind===`suv`&&t.mass>=1800)return`truck`;if(e.kind===`open`)return`hyper`;let n=t.power*1.25/(t.mass/1e3);return n<110?`economy`:n<300?`sports`:n<480?`super`:`hyper`}function tn(e,t){t||=oc(e);let n=Et(t);if(n)return{sp:n,real:!0,src:n.src};let r=dt[t.id];if(r)return{sp:r,real:!0,src:r.src};let i=Object.assign({},x.base,t.base||{}),a=function(e,t){let n=(e.save.perfCls||{})[t.id];return pt[n]?n:en(t)}(e,t),o=pt[a];return{sp:Object.assign({},o,ft[t.id]&&ft[t.id].rpm?{rpm:ft[t.id].rpm}:{},{n:t.name,hp:Math.round(i.power*1.25),kg:i.mass,drive:mc(t),front:i.front,vmax:Math.round(i.maxSpeed*.22),lim:!0,cls:a}),real:!1,cls:a,tpl:o,src:`No published data: `+o.n+` template (`+o.d+`), scaled to this car's `+Math.round(i.power*1.25)+` hp and `+Math.round(i.mass)+` kg.`}}function nn(e,t){let n=tn(e,t),r=n.sp,i=t.id+`|`+(n.real?`r`:n.cls)+`|`+r.hp+`|`+r.kg+`|`+r.vmax+`|`+r.drive+`|`+(r.t60||0)+`|`+(r.q||0),a;if(e.V4P.cache[i])return e.V4P.cache[i];if(n.real)a=Tt(r);else{let t=`tpl|`+n.cls,i=e.V4P.cache[t]||(e.V4P.cache[t]=Tt(n.tpl));a=xt(r,i.kp,i.mu,i.cda),a.df=i.df}return a.info=n,a.bd=nt(t,n),a.mub=tt(a,a.bd),e.V4P.cache[i]=a}var rn=1.2;function an(e,t,n){let r=Object.assign({},x.base,t.base||{},sc(e,t.id)||{}),i=Object.assign({},x.base,t.base||{}),a=e.save.up||{},o=e=>a[e]||0,s=w[ic(e,t).tyre]||w.sport,c=w[t.look&&t.look.tyre||`sport`]||w.sport,l=!!(n&&n.gm===`drag`),u=function(e,t,n){return ic(e,t).tyre===`drift`||!!n&&n.gm===`drift`&&(e.save.opts.acc||`auto`)!==`all`}(e,t,n),d=l||s===w.drift?1:s.g/c.g,f={p:I((+r.power||1)/(+i.power||1),.1,5)*(1+.08*o(`engine`)),m:I((+r.mass||1)/(+i.mass||1),.3,3),vk:I((+r.maxSpeed||1)/(+i.maxSpeed||1),.3,3)*(1+.04*o(`engine`))*(s.vs||1),mu:d*(1+.06*o(`tires`)),muCap:u?rn*(1+.06*o(`tires`)):0,drive:pc(e,t),bk:I((+r.brake||1)/(+i.brake||1),.3,1.1)};return nc(e,n&&n.track?n.track:e.save.track)&&(f.mu*=vc.offG,Cc(t)&&(f.mu*=.8,f.p*=.8,f.vk*=.9)),f}function on(e,t){return t?t.gm===`drag`?!0:(e.save.opts.acc||`auto`)===`arcade`?!1:t.gm===`ta`||t.gm===`race`||t.gm===`drift`:!1}function sn(e,t,n,r,i,a,o,s,c){let l=t.v4pM,u=t.v4pS;if(!l||!u)return r;let d=Object.assign({},t.v4pE);u.v=Math.max(0,r*ct),a&&(d.p*=e.P.boostMul||1.6),d.mu*=o?L(.45,.9,c):s?L(.62,.92,c):1,d.awdF=e.P.drive===`awd`?e.P.awdF:0,d.rk=n.brake>0&&r>5?0:1,d.manual=at(e,t),d.cut=!!(t.dg&&t.dg.fin!=null);let f=Ct(l,u,n.throttle,i,d);u.v>.5&&!(n.brake>0)&&(f-=(1-n.throttle)*(.03+.07*Math.min(1,u.x))*ht),u.wx=u.spin&&n.throttle>.5?Math.min(1.01,Math.max(u.wx||0,u.x)+i*2.2*n.throttle):Math.max(u.x,(u.wx||0)-i*2.5);let p=Math.max(u.x,u.wx||0);return p>=1&&(u.bt=(u.bt||0)+i,p=u.bt*18%1<.5?1.01:.955),t.v4px=p,t.v4pspin=u.spin,t.v4plim=u.lim||p>=1,r+f/ct*i}var cn={clear:`Clear`,overcast:`Overcast`,rain:`Rain`},ln={day:`Day`,golden:`Golden hour`,dusk:`Dusk`,night:`Night`},un={street:[.9,.8,75,100],sport:[1,1,75,100],semi:[1.25,1.5,85,105],drift:[.85,.7,70,100],rally:[1,1.1,70,95],at:[.9,.8,65,95],mt:[.9,.9,65,95]};function dn(e){let t=e.ty;if(!t)return 1;let n=1;return t.T<t.lo?n=.88+.12*I((t.T-t.amb)/Math.max(1,t.lo-t.amb),0,1):t.T>t.hi&&(n=Math.max(.72,1-.009*(t.T-t.hi))),n*(1-.3*t.W)}function fn(e,t,n,r){return function(e,t,n,r){return(e.save.wx||{sky:`clear`,tod:`day`}).sky===`rain`?n?r?.85:.78:.88:1}(e,t,n,r)*(t.ty?dn(t):1)}function pn(e){e.save.fav&&typeof e.save.fav==`object`||(e.save.fav={}),Array.isArray(e.save.recentT)||(e.save.recentT=[]),Array.isArray(e.save.recentC)||(e.save.recentC=[]),e.save.presets&&typeof e.save.presets==`object`||(e.save.presets={}),e.save.laps&&typeof e.save.laps==`object`||(e.save.laps={}),e.save.wx&&typeof e.save.wx==`object`||(e.save.wx={sky:`clear`,tod:`day`}),cn[e.save.wx.sky]||(e.save.wx.sky=`clear`),ln[e.save.wx.tod]||(e.save.wx.tod=`day`);let t=e.save.opts;t.ghost??=!0,t.zones??=!0,t.tyreSim??=!1}var mn={mode:`drift`,taLaps:3,rLaps:3,bots:5,diff:`med`,grid:`back`,botCars:`mine`};function hn(e){e.save.gm&&typeof e.save.gm==`object`||(e.save.gm={});for(let t in mn)e.save.gm[t]??(e.save.gm[t]=mn[t]);return e.save.gm}function gn(e,t){_c(t);let n=Object.assign({},x.base,t.base||{}),r={};S.forEach(e=>r[e.k]=e);let i=(e,t)=>I(t,r[e].min,r[e].max),a=t.kind===`truck`||t.kind===`suv`,o=wc(t),s=i(`front`,n.front-2),c=[{n:`Drift`,s:1,ty:`drift`,d:`Easy slides: drift tyres, low grip, light stability control.`,t:{grip:r.grip.min,oversteer:i(`oversteer`,I(Math.max(n.oversteer*1.2,n.oversteer+.08),.6,1)),steerRate:i(`steerRate`,n.steerRate*1.12),hbGrip:i(`hbGrip`,Math.min(n.hbGrip,1)),stability:0,yawResp:i(`yawResp`,n.yawResp*1.1),front:s,bbias:i(`bbias`,Math.round(gc(s,n.cgh)*100))}}];return xc(t)?c.push({n:`Off-road`,s:1,ty:a?`mt`:`rally`,d:`Loose surfaces: mud-terrain tyres, stability control off, softer suspension, 40/60 front/rear torque split on AWD cars.`,t:{offroad:i(`offroad`,Math.max(n.offroad+.35,.6)),grip:i(`grip`,n.grip*.92),oversteer:i(`oversteer`,n.oversteer*1.1),stability:0,awdF:i(`awdF`,40),soft:i(`soft`,o+.15)}}):Sc(e,t)&&c.push({n:`Rally`,s:1,ty:`rally`,d:`Rally kit: lifted 60 mm, soft rally suspension, gravel tyres, stability control off. Still a road car underneath: an off-roader is quicker on dirt.`,t:{offroad:i(`offroad`,Math.max(n.offroad+.3,.55)),grip:i(`grip`,n.grip*.95),oversteer:i(`oversteer`,n.oversteer*1.1),stability:0,ride:60,soft:i(`soft`,o+.3),awdF:i(`awdF`,40)}}),c.push({n:`Sport / Track`,s:1,ty:`semi`,d:`Grip racing: sticky semi-slicks, planted rear, more stability control.`,t:{grip:i(`grip`,n.grip*1.2),oversteer:i(`oversteer`,n.oversteer*.6),stability:i(`stability`,n.stability*1.2),yawResp:i(`yawResp`,n.yawResp*1.05)}}),c.push({n:`Drag`,s:1,ty:`semi`,d:`Straight-line launches: sticky tyres, calm steering.`,t:{grip:i(`grip`,n.grip*1.25),oversteer:i(`oversteer`,n.oversteer*.5),stability:i(`stability`,n.stability*1.4),yawResp:i(`yawResp`,n.yawResp*.9)}}),c.push({n:`Stock`,s:1,ty:a?`at`:`sport`,d:`The car exactly as it comes`+(a?` (all-terrain tyres).`:`.`),t:{}}),c}function _n(e,t,n){let r={};for(let e in n.t){let t=S.find(t=>t.k===e);t&&isFinite(+n.t[e])&&(r[e]=I(+n.t[e],t.min,t.max))}cc(e,t.id,r),n.ty&&w[n.ty]&&ac(e,t,{tyre:n.ty}),dc(e),F(e),e.mode!==`menu`&&(j(e,`PRESET: `+n.n.toUpperCase(),`#4aa3ff`),e.G&&(e.G.v48off=Tn(e,e.G)))}var vn={drift:`s:Drift`,offroad:`s:Off-road`,ta:`s:Sport / Track`,race:`s:Sport / Track`,drag:`s:Drag`};function yn(e){e.save.gmTune&&typeof e.save.gmTune==`object`||(e.save.gmTune={});for(let t in vn)e.save.gmTune[t]||(e.save.gmTune[t]=vn[t]);e.save.tuneTag&&typeof e.save.tuneTag==`object`||(e.save.tuneTag={}),e.save.myTune&&typeof e.save.myTune==`object`||(e.save.myTune={})}function bn(e,t){pn(e);let n=[];return gn(e,t).forEach(e=>n.push([`s:`+e.n,e])),(e.save.presets[t.id]||[]).forEach(e=>n.push([`u:`+e.n,e])),n}function xn(e,t,n){let r=bn(e,t),i=e=>{let t=r.find(t=>t[0]===e);return t?t[1]:null};return i(n)||(n===`s:Off-road`?i(`s:Rally`):n===`s:Rally`?i(`s:Off-road`):null)}function Sn(e,t,n,r){n=En(e,t,n),yn(e);let i=e.save.tuneTag[t.id]||`mine`;if(!r&&i===n)return;if(n===`mine`){if(i===`mine`)return;let n=e.save.myTune[t.id];_n(e,t,{n:`My tune`,t:n?n.t:{},ty:n?n.ty:`sport`}),e.save.tuneTag[t.id]=`mine`,F(e);return}let a=xn(e,t,n);a&&(i===`mine`&&(e.save.myTune[t.id]={t:Object.assign({},sc(e,t.id)),ty:ic(e,t).tyre||`sport`}),_n(e,t,a),e.save.tuneTag[t.id]=n,F(e))}function Cn(e){let t=e.save.gm&&e.save.gm.mode||`drift`;return t!==`drag`&&nc(e,e.save.track)?`offroad`:t}function wn(e){if(yn(e),e.save.gmTuneV===47)return;let t={"s:Grip":`s:Sport / Track`,"s:Dirt":`s:Off-road`};for(let n in e.save.tuneTag){let r=e.save.tuneTag[n];t[r]&&(e.save.tuneTag[n]=t[r])}Object.assign(e.save.gmTune,{drift:vn.drift,offroad:vn.offroad,ta:vn.ta,race:vn.race,drag:vn.drag}),e.save.gmTuneV=47,F(e)}function Tn(e,t){let n=t&&t.car||oc(e),r=(e.save.tuneTag||{})[n.id];return nc(e,t&&t.track?t.track:e.save.track)||r===`s:Off-road`||r===`s:Rally`}function En(e,t,n){return n===`s:Off-road`&&!xc(t)&&Sc(e,t)?`s:Rally`:n}function er(e,t,n,r){let i=t.id,a=JSON.parse(JSON.stringify(sc(e,i)||{})),o=e.save.lookBy&&e.save.lookBy[i]?JSON.parse(JSON.stringify(e.save.lookBy[i])):void 0;e.botKit=1;try{let a=xn(e,t,En(e,t,n));if(a){let n={};for(let e in a.t){let t=S.find(t=>t.k===e);t&&isFinite(+a.t[e])&&(n[e]=I(+a.t[e],t.min,t.max))}cc(e,i,n),a.ty&&w[a.ty]&&ac(e,t,{tyre:a.ty})}return r()}finally{e.botKit=0,cc(e,i,a),o===void 0?e.save.lookBy&&delete e.save.lookBy[i]:e.save.lookBy[i]=o}}var tr=.75,nr={easy:[`Easy`,.8],med:[`Medium`,.92],hard:[`Hard`,.98],pro:[`Pro`,1.03]},rr=[`Nova`,`Blitz`,`Rook`,`Vega`,`Mako`,`Jett`,`Onyx`,`Kite`],ir=[`#1d8fe0`,`#f4f4f4`,`#ffd21f`,`#141416`,`#ff6a13`,`#2fb34a`,`#8a3ffc`,`#a9adb3`];function ar(e){if(e._rline)return e._rline;let t=e.pts.length,n=e.width/2,r=new Float32Array(t);for(let i=0;i<t;i++){let a=0;for(let n=-12;n<=12;n++){let r=e.open?I(i+n,0,t-1):((i+n)%t+t)%t;a+=e.kap[r]}r[i]=I(-a/25*n*260,-n*.5,n*.5)}return e._rline=r}function or(e,t,n,r){let i=Math.round(t)+`|`+Math.round(n)+`|`+Math.round(r);if(e._prof=e._prof||{},e._prof[i])return e._prof[i];let a=e.pts.length;Ts(e);let o=new Float32Array(a);for(let r=0;r<a;r++){let i=0;for(let t=-4;t<=4;t++){let n=e.open?I(r+t,0,a-1):((r+t)%a+a)%a;i+=Math.abs(e.kap[n])}i/=9,o[r]=Math.min(n,Math.sqrt(t/Math.max(i,1e-6)))}let s=t=>{let n=e.open?Math.min(t+1,a-1):(t+1)%a;return Math.max(.5,Math.hypot(e.pts[n][0]-e.pts[t][0],e.pts[n][1]-e.pts[t][1]))};for(let t=0;t<(e.open?1:2);t++)for(let t=e.open?a-2:a-1;t>=0;t--){let n=e.open?t+1:(t+1)%a;o[t]=Math.min(o[t],Math.sqrt(o[n]*o[n]+2*r*s(t)))}return e._prof[i]=o}function sr(e,t,n){pn(e);let r=hn(e);t.gm=n.pad||t.test?`drift`:r.mode,t.noScore=t.gm!==`drift`,t.bots=[],t.rt=0,t.fin=null,t.rp={lap:0,ps:-1,seen:0,rev:!1,dist:0},t.posN=0,t.noScore&&(t.zones=[],t.za=null,t.unl=!0,t.t=n.open?0:t.t),t.gm===`ta`&&(t.laps=n.open?1:+r.taLaps||0,j(e,`TIME ATTACK`,`#4aa3ff`,!0),M(e,n.open?`Stage time trial`:(t.laps?t.laps+` laps, fastest total time`:`Free laps: chase your best lap`)+(t.ghost?`  ·  ghost on`:``),`#cfe3ff`,3)),t.gm===`race`&&(t.laps=n.open?1:I(+r.rLaps||3,1,20),t.ghost=null,cr(e,t,n,r),j(e,`RACE`,`#4aa3ff`,!0),M(e,(n.open?`Stage race`:t.laps+` lap`+(t.laps>1?`s`:``))+`  ·  `+(t.bots.length+1)+` cars  ·  `+nr[r.diff][0],`#cfe3ff`,3))}function cr(e,t,n,r){n.pts.length;let i=Es(n),a=n.width/2,o=I(+r.bots||5,1,7)+1,s=Math.ceil(o/2),c=r.grid===`front`?0:r.grid===`middle`?Math.floor(o/2):r.grid===`random`?Math.floor(e.env.random()*o):o-1,l=e=>{let t=Math.floor(e/2),r=e%2,o=n.open?-(s-1-t)*80-r*36:44+t*80+r*36,c=ec(n,Math.round(4-o/i)),l=n.pts[c],u=n.tan[c],d=n.nrm[c],f=(r?-1:1)*a*.36;return{x:l[0]+d[0]*f,y:l[1]+d[1]*f,a:Math.atan2(u[1],u[0]),i:c}},u=r.botCars===`mixed`?Object.values(e.CARS).filter(e=>e.builtin||e.pkg):[t.car||oc(e)],d=nr[r.diff]?nr[r.diff][1]:.92,f=ee(Math.floor(e.env.random()*65536)+7),p=0;for(let r=0;r<o;r++){let i=l(r);if(r===c){t.x=i.x,t.y=i.y,t.a=i.a,t.gi=i.i,t.z=null,e.cam.yaw=i.a;continue}let a=u[Math.floor(f()*u.length)]||t.car||oc(e),o=uc(e,a),s=d*(1+(f()-.5)*.05),m=330*(o.grip/7.2)**tr*s*s,h=o.maxSpeed*(.9+.1*s);t.bots.push({name:rr[p%rr.length],car:a,col:te(ir[p%ir.length]),x:i.x,y:i.y,a:i.a,vx:0,vy:0,av:0,i:i.i,P:o,skill:s,prof:or(n,m,h,rt(e,null,a,273,.8,0)),pw:.85+.15*s,lap:0,ps:-1,rev:!1,dist:0,fin:null,avoid:0,stuck:0,spin:0,steer:0,brk:!1,react:.15+f()*.35,wob:f()*6.28}),p++}mr(e,t,n,r)}function lr(e,t,n,r,i){let a=t.pts.length,o=t.width/2,s=Ts(t),c=t.clen;if(t.open){e.dist=s[n];return}if(r>o+90)return;let l=((n-4)%a+a)%a;if(e.ps<0)e.ps=l,e.lap=l>a*.5?-1:0,e.seen=1<<Math.min(7,Math.floor(l/a*8)),e.dist=e.lap*c+s[l];else{if(e.seen|=1<<Math.min(7,Math.floor(l/a*8)),e.ps>a*.75&&l<a*.25){let t=0;for(let n=0;n<8;n++)e.seen&1<<n&&t++;(e.rev||e.lap<0||!i||t>=5)&&(e.lap++,e.rev=!1,e.just=!0),e.seen=1}else e.ps<a*.25&&l>a*.75&&(e.lap--,e.rev=!0);e.ps=l,e.dist=e.lap*c+s[l]}}function ur(e,t,n,r,i,a){if(r.roCool=Math.max(0,(r.roCool||0)-i),r.ro&&xo(e,r,i,n,!1)){r.x+=r.vx*i,r.y+=r.vy*i,r.av=(r.av||0)*Math.exp(-3*i),r.a+=r.av*i,r.brk=!1;return}let o=n.pts.length,s=Es(n),c=n.width/2,l=ar(n),u=r.P,d=r.i,f=1e18;for(let e=-6;e<=30;e++){let t=ec(n,r.i+e),i=n.pts[t],a=(i[0]-r.x)**2+(i[1]-r.y)**2;a<f&&(f=a,d=t)}r.i=d;let p=n.pts[d],m=n.nrm[d],h=(r.x-p[0])*m[0]+(r.y-p[1])*m[1],g=Math.cos(r.a),_=Math.sin(r.a),v=r.vx*g+r.vy*_,y=-r.vx*_+r.vy*g,b=0,x=1e9;for(let e of a){if(e===r)continue;let t=e.x-r.x,n=e.y-r.y,i=t*g+n*_,a=-t*_+n*g;if(i>-30&&i<170&&Math.abs(a)<60){let t=e.vx*g+e.vy*_;if(t<v+8&&i>0){let n=(e.x-p[0])*m[0]+(e.y-p[1])*m[1],r=h>=n?1:-1,o=n+r*62;Math.abs(o)>c-28&&(r=-r,o=n+r*62),b=I(o,-(c-28),c-28)-l[d],i<75&&Math.abs(a)<38&&(x=Math.min(x,Math.max(40,t-12)))}else i<=0&&i>-30&&Math.abs(a)<40&&(b=(a>0?-1:1)*40)}}r.avoid+=(b-r.avoid)*Math.min(1,(b?2.2:.8)*i);let S=55+Math.max(0,v)*.3,C=ec(n,d+Math.round(S/s)),w=n.pts[C],T=n.nrm[C],E=I(l[C]*.85+r.avoid+Math.sin(t.rt*.7+r.wob)*6,-(c-26),c-26),D=w[0]+T[0]*E,O=w[1]+T[1]*E,A=R(Math.atan2(O-r.y,D-r.x)-r.a),j=I(A*5.5,-3.4,3.4);r.a+=j*i+(r.av||0)*i,r.av=(r.av||0)*Math.exp(-4*i),r.steer+=(I(A*2.5,-1,1)-r.steer)*Math.min(1,8*i);let M=1e9;for(let e=0;e<=Math.round(40/s)+2;e++)M=Math.min(M,r.prof[ec(n,d+e)]);Math.abs(h)>c+10&&(M*=.55),M=Math.min(M,x),t.rt<r.react&&(M=0),r.fin!=null&&t.fin==null&&(M=Math.min(M,u.maxSpeed*.75)),r.brk=v>M+8;let N=+(v<M&&!t.v4p);v<M?t.v4p?v=function(e,t,n,r,i){n.v4pM||(n.v4pM=nn(e,n.car),n.v4pS=St(),n.v4pE=an(e,n.car,t));let a=n.v4pS,o=Object.assign({},n.v4pE);return a.v=Math.max(0,r*ct),o.p*=n.pw||1,r+Ct(n.v4pM,a,1,i,o)/ct*i}(e,t,r,v,i):v+=u.power*r.pw*i*I(1-v/u.maxSpeed,0,1):v-=Math.min(v-M,rt(e,null,r.car,v,.9,0)*i),v-=v*u.drag*i*N,v-=Math.sign(v)*Math.min(Math.abs(v),30*i*N),Math.abs(h)>c+14&&(v-=v*1.2*i),y*=Math.exp(-7*i);let P=Math.cos(r.a),F=Math.sin(r.a);if(r.vx=v*P-y*F,r.vy=v*F+y*P,r.x+=r.vx*i,r.y+=r.vy*i,r.spin+=v*i/k,(v<25||Math.abs(h)>c+140)&&t.rt>3?r.stuck+=i:r.stuck=Math.max(0,r.stuck-i*2),r.stuck>2.5&&Math.hypot(t.x-r.x,t.y-r.y)>160){let e=n.pts[d],t=n.tan[d];r.x=e[0]+m[0]*l[d],r.y=e[1]+m[1]*l[d],r.a=Math.atan2(t[1],t[0]),r.vx=t[0]*80,r.vy=t[1]*80,r.av=0,r.stuck=0}lr(r,n,d,Math.sqrt(f),!1),n.open&&d>=o-6&&r.fin==null&&(r.fin=t.rt),!n.open&&r.lap>=t.laps&&r.fin==null&&(r.fin=t.rt)}function dr(e,t,n,r,i){if(t.gm&&t.gm!==`drift`&&t.gm!==`drag`){t.cd>0||pr(e,t,n,r,i);for(let n of t.bots)Eo(e,n,!0)}}function fr(e,t){return[{me:!0,name:`You`,car:t.car||oc(e),dist:t.rp.dist,fin:t.fin}].concat(t.bots.map(e=>({name:e.name,car:e.car,dist:e.dist,fin:e.fin,b:e}))).sort((e,t)=>e.fin!=null&&t.fin!=null?e.fin-t.fin:e.fin==null?t.fin==null?t.dist-e.dist:1:-1)}function pr(e,t,n,r,i){if(t.fin??(t.rt+=r),t.gm===`ta`){!n.open&&t.laps&&t.lap&&t.lap.n>=t.laps&&t.fin==null&&(t.fin=t.lap.laps.reduce((e,t)=>e+t,0),ta(e,!0));return}n.open?t.rp.dist=Ts(n)[Math.max(4,t.prog||4)]:(lr(t.rp,n,i.mi,i.md,!0),t.rp.just&&(t.rp.just=!1,t.rp.lap===t.laps-1&&t.laps>1&&M(e,`FINAL LAP`,`#ffc83d`,2)));let a=[t].concat(t.bots);for(let i of t.bots)ur(e,t,n,i,r,a),cs(i,n,!1);for(let n=0;n<a.length;n++)for(let r=n+1;r<a.length;r++){let i=ls(e,a[n],a[r]);i&&n===0&&ss(e,t,i,!0)}let o=function(e,t){return fr(e,t).findIndex(e=>e.me)+1}(e,t);o!==t.posN&&(t.posN&&t.rt>2&&M(e,`P`+o,o<t.posN?`#7fe08a`:`#ff8a6a`,1.2),t.posN=o),!n.open&&t.rp.lap>=t.laps&&t.fin==null&&(t.fin=t.rt,ta(e,!0))}function mr(e,t,n,r){try{if(!nc(e,t.track||e.save.track)||!t.bots)return;let i=Object.values(e.CARS).filter(e=>(e.builtin||e.pkg)&&!bc(e)),a=ee(Math.floor(e.env.random()*65536)+11),o=n.surf===`dirt`;for(let s of t.bots){bc(s.car)&&i.length&&(s.car=r.botCars===`mixed`?i[Math.floor(a()*i.length)]:t.car||oc(e));let c=s.car;er(e,c,`s:Off-road`,()=>{let r=uc(e,c),i=o?L(.62,.92,r.dirtK):1,a=o?L(.82,1,r.dirtK):1,l=330*(r.grip*i/7.2)**tr*s.skill*s.skill,u=r.maxSpeed*a*(.9+.1*s.skill);s.P=Object.assign({},r,{power:r.power*i}),s.sF=i,s.prof=or(n,l,u,rt(e,null,c,273,.8,0,i)),s.v4pM=nn(e,c),s.v4pS=St(),s.v4pE=an(e,c,t),s.v4pE.mu*=i})}}catch(t){A(e,t)}}var hr={G0:110,WAIT:1500,GO:380,bonus:1.5},gr=[`fair`,`depot`,`ridge`,`ddc`,`tsukuba`,`ebisukita`,`ebisunishi`,`lydden`];function _r(e){return gr.includes(e)}function vr(e){return!!(e.save.gm&&e.save.gm.tandem)}function yr(e,t){let n=Ts(e),r=e.clen,i=e.pts.length,a=(t%r+r)%r,o=0,s=i;for(;s-o>1;){let e=o+s>>1;n[e]<=a?o=e:s=e}let c=o,l=(c+1)%i,u=I((a-n[c])/Math.max(1e-6,n[c+1]-n[c]),0,1),d=e.pts[c],f=e.pts[l],p=e.tan[c],m=e.tan[l],h=p[0]+(m[0]-p[0])*u,g=p[1]+(m[1]-p[1])*u,_=e.nrm[c],v=e.nrm[l];return{x:d[0]+(f[0]-d[0])*u,y:d[1]+(f[1]-d[1])*u,h:Math.atan2(g,h),nx:_[0]+(v[0]-_[0])*u,ny:_[1]+(v[1]-_[1])*u,i:c}}function br(e,t,n){let r=yr(e,t).h;return R(yr(e,t+n).h-r)}function xr(e){if(e._v39p)return e._v39p;let t=e.pts.length,n=Ts(e),r=new Float32Array(t);for(let i=0;i<t;i++){let t=n[i],a=0;for(let n of[120,220,320]){let r=Math.abs(br(e,t-n/2,n))/n;a=Math.max(a,r)}r[i]=a>1e-5?Math.sqrt(88/a):1e9}for(let e=0;e<2;e++)for(let e=t-1;e>=0;e--){let i=(e+1)%t,a=Math.max(1,n[e+1]-n[e]);r[e]=Math.min(r[e],Math.sqrt(r[i]*r[i]+520*a))}return e._v39p=r}function Sr(e,t,n){let r=ws(e,n,t.x,t.y),i=Ts(n),a=n.clen,o=i[r.mi];if(t._v39s==null)t._v39s=o;else{let e=o-(t._v39s%a+a)%a;e>a/2&&(e-=a),e<-a/2&&(e+=a),Math.abs(e)<a/3&&(t._v39s+=e)}return t._v39s}function Cr(e,t,n){let r=t.car||oc(e),i=Ts(n),a=te(lc(e,r)),o=a[0]+a[1]+a[2]>1.6?te(`#1d8fe0`):te(`#f2f2f2`),s=i[4]+hr.G0+20,c=yr(n,s);t._v39s=i[4];let l={name:`Lead`,car:r,col:o,tandem:!0,s,lat:0,v:0,beta:0,a:c.h,x:c.x,y:c.y,vx:0,vy:0,av:0,i:c.i,spin:0,steer:0,brk:!1,state:`go`,dist:0,lap:0,P:e.P,smoke:0,waitAt:0};return t.bots.push(l),t.v39={b:l,tan:0,best:0,cur:0,on:!1},l}function wr(e,t,n,r){let i=t.v39&&t.v39.b;if(!i)return;i.P=e.P;let a=n.clen,o=Ts(n),s=n.width/2,c=xr(n),l=ar(n),u=Sr(e,t,n),d=i.s-u,f=o[4],p=Math.floor((i.s-f)/a);i.state===`go`&&d>hr.WAIT&&(i.state=`wait`,i.waitAt=f+(p+1)*a),i.state===`wait`&&d<hr.GO&&(i.state=`go`,j(e,`LEAD CAR: GO`,`#9fd0ff`));let m=yr(n,i.s),h=c[m.i];h=Math.min(h,e.P.maxSpeed*.6);let g=d<0?1.12:I(1-(d-hr.G0)/1400,.7,1.06);h*=g,t.cd>0&&(h=0),i.state===`wait`&&(h=Math.min(h,Math.sqrt(180*Math.max(0,i.waitAt-12-i.s)))),i.brk=i.v>h+10,i.v=i.v<h?Math.min(h,i.v+e.P.power*.75*r*I(1-i.v/e.P.maxSpeed,.05,1)):Math.max(h,i.v-rt(e,null,t.car||oc(e),i.v,.8,0)*r),i.s+=i.v*r,i.state===`wait`&&i.s>i.waitAt-12&&(i.s=Math.max(i.s-i.v*r,Math.min(i.s,i.waitAt-12)),i.v<1&&(i.v=0));let _=i.state===`wait`?s*.45:I(l[m.i]*.7,-(s-30),s-30);i.lat+=(_-i.lat)*Math.min(1,1.6*r);let v=br(n,i.s+30,230),y=I((Math.abs(v)/230-6e-4)/.0022,0,1),b=(i.v>90?1:I(i.v/90,0,1))*Math.sign(v)*(y>.05?.28+.42*y:0);i.beta,i.beta+=I(b-i.beta,-2.6*r,2.6*r);let S=yr(n,i.s),C=S.x+S.nx*i.lat,w=S.y+S.ny*i.lat,T=i.a;if(i.vx=(C-i.x)/Math.max(r,1e-4),i.vy=(w-i.y)/Math.max(r,1e-4),i.x=C,i.y=w,i.a=(i.v>5?Math.atan2(i.vy,i.vx):S.h)+i.beta,i.av=R(i.a-T)/Math.max(r,1e-4),i.i=S.i,i.gi=S.i,i.spin+=i.v*r/k,i.steer+=(I(-i.beta/.5,-1,1)*+(Math.abs(i.beta)>.08)+I(v*1.5,-.4,.4)*+(Math.abs(i.beta)<.08)-i.steer)*Math.min(1,10*r),i.dist=i.s,Math.abs(i.beta)>.18&&i.v>70&&t.parts.length<560){let n=Math.cos(i.a),a=Math.sin(i.a),o=i.car||x,s=-(o.len||52)*.32,c=(o.wid||22)*.45,l=ho(e,{sp:i.v,slip:Math.abs(i.beta)*57})*.8,u=I(.7+.35*l,.75,1.5),d=l*Math.min(3,r*60);for(let r of[-1,1]){let o=Math.floor(d);e.env.random()<d-o&&o++;let l=i.x+n*s-a*c*r,f=i.y+a*s+n*c*r;for(let n=0;n<o;n++)t.parts.push({x:l+(e.env.random()-.5)*6,y:f+(e.env.random()-.5)*6,h:2+(t.gh||0),vx:i.vx*.15+(e.env.random()-.5)*50*u,vy:i.vy*.15+(e.env.random()-.5)*50*u,vh:8+e.env.random()*10,l:0,m:(.8+e.env.random()*.7)*u,r:(6+e.env.random()*6)*u,c:[.88,.88,.9],a:1})}}let E=ls(e,t,i);E&&ss(e,t,E,!0);let D=t.v39,O=d>0&&d<300&&Math.hypot(t.x-i.x,t.y-i.y)<340&&(t.slip||0)>15&&Math.abs(i.beta)>.2&&t.on&&i.state===`go`;O?(D.tan+=r,D.cur+=r,D.best=Math.max(D.best,D.cur)):D.cur>0&&(D.cur>2&&M(e,`TANDEM `+D.cur.toFixed(1)+` s`,`#9fd0ff`,1.4),D.cur=0),D.on=O,D.gap=d}var Tr=()=>({fair:{name:`Fairlane Sweepers`,desc:`Big, fast, flowing sweepers. Min corner radius ~490. Perfect for learning to hold a long slide.`,stars:1,width:240,theme:`fair`,ctrl:[[2385,705],[2471,753],[2557,799],[2645,843],[2732,888],[2818,935],[2901,987],[2980,1045],[3051,1112],[3114,1188],[3163,1272],[3198,1363],[3217,1459],[3217,1557],[3200,1653],[3164,1745],[3112,1827],[3045,1899],[2967,1958],[2880,2003],[2788,2034],[2691,2053],[2594,2060],[2496,2060],[2398,2056],[2300,2049],[2202,2044],[2104,2041],[2006,2043],[1908,2049],[1811,2059],[1714,2074],[1617,2090],[1521,2106],[1424,2120],[1326,2129],[1228,2131],[1131,2123],[1035,2103],[942,2071],[855,2026],[776,1968],[706,1900],[647,1822],[600,1736],[565,1644],[542,1549],[531,1452],[530,1354],[538,1256],[553,1159],[575,1064],[603,970],[636,878],[675,788],[721,701],[772,618],[831,539],[898,467],[972,403],[1053,348],[1140,304],[1233,272],[1329,253],[1427,247],[1524,254],[1620,274],[1714,303],[1804,342],[1890,388],[1974,439],[2056,492],[2137,547],[2219,601],[2301,654]]},depot:{name:`Dearborn Depot`,desc:`Long straights into wide, committed corners between containers and warehouses.`,stars:2,width:230,theme:`depot`,ctrl:[[2319,1656],[2340,1762],[2365,1869],[2361,1977],[2320,2078],[2248,2159],[2152,2211],[2045,2227],[1938,2206],[1845,2150],[1777,2066],[1739,1963],[1721,1856],[1683,1754],[1614,1670],[1521,1613],[1415,1592],[1307,1608],[1211,1660],[1137,1739],[1070,1826],[984,1892],[881,1925],[772,1921],[671,1881],[590,1808],[539,1713],[523,1605],[544,1499],[600,1406],[685,1338],[788,1302],[896,1298],[1005,1294],[1109,1261],[1196,1195],[1255,1105],[1282,999],[1273,891],[1245,785],[1233,677],[1255,571],[1312,478],[1398,411],[1501,376],[1609,379],[1711,418],[1793,489],[1846,584],[1870,690],[1894,797],[1948,891],[2030,963],[2131,1002],[2240,1004],[2343,970],[2429,903],[2495,816],[2570,737],[2666,687],[2774,672],[2880,694],[2972,752],[3040,837],[3074,940],[3071,1049],[3032,1150],[2960,1232],[2865,1285],[2758,1303],[2649,1301],[2541,1318],[2445,1368],[2371,1447],[2327,1547]]},ridge:{name:`Ridge Run`,desc:`Golden-hour mountain esses. Linked sweepers that reward rhythm and angle.`,stars:3,width:220,theme:`ridge`,ctrl:[[2192,1735],[2111,1794],[2055,1876],[2029,1973],[2015,2073],[1976,2165],[1908,2238],[1820,2284],[1720,2297],[1623,2276],[1538,2222],[1477,2143],[1446,2048],[1449,1948],[1486,1855],[1536,1768],[1561,1672],[1552,1572],[1509,1481],[1438,1411],[1348,1368],[1248,1359],[1151,1384],[1057,1419],[957,1423],[862,1394],[782,1333],[727,1250],[704,1152],[716,1053],[761,963],[833,894],[925,854],[1025,847],[1121,874],[1214,912],[1314,921],[1411,896],[1493,839],[1552,758],[1580,662],[1585,562],[1611,465],[1668,383],[1750,325],[1846,298],[1946,306],[2037,347],[2109,417],[2153,506],[2164,606],[2140,703],[2086,788],[2035,873],[2014,971],[2029,1070],[2075,1159],[2149,1226],[2242,1264],[2342,1268],[2438,1239],[2530,1201],[2630,1193],[2726,1220],[2808,1278],[2865,1360],[2891,1457],[2882,1557],[2840,1648],[2769,1719],[2679,1761],[2580,1771],[2482,1747],[2388,1713],[2288,1707]]},ddc:{name:`DDC Handling Track`,desc:`Traced from the Dearborn handling course layout: a very long, wide proving ground with a fast back straight, big sweepers and a technical infield. Tightest corner about 120.`,stars:3,width:190,theme:`ddc`,ww:8631,wh:3467,ctrl:[[5747,2103],[5707,2103],[5667,2103],[5627,2103],[5587,2102],[5547,2099],[5507,2097],[5467,2095],[5427,2092],[5387,2090],[5347,2088],[5307,2085],[5267,2081],[5228,2076],[5188,2071],[5148,2064],[5109,2056],[5070,2046],[5032,2036],[4994,2023],[4957,2008],[4920,1993],[4883,1978],[4845,1963],[4809,1947],[4772,1931],[4735,1916],[4697,1903],[4659,1891],[4621,1878],[4585,1862],[4550,1842],[4515,1822],[4478,1806],[4441,1792],[4403,1779],[4366,1765],[4328,1751],[4291,1737],[4253,1722],[4216,1707],[4180,1691],[4143,1675],[4106,1659],[4070,1641],[4036,1621],[4001,1601],[3966,1582],[3929,1568],[3890,1555],[3852,1543],[3814,1531],[3776,1519],[3738,1506],[3701,1492],[3664,1476],[3628,1458],[3593,1440],[3557,1421],[3522,1403],[3486,1384],[3451,1365],[3417,1344],[3383,1323],[3348,1303],[3312,1286],[3275,1270],[3237,1259],[3199,1247],[3162,1230],[3128,1210],[3093,1190],[3057,1173],[3018,1162],[2979,1156],[2939,1150],[2900,1143],[2860,1138],[2820,1136],[2780,1135],[2740,1133],[2700,1130],[2660,1129],[2620,1128],[2580,1126],[2540,1123],[2501,1118],[2461,1111],[2422,1102],[2384,1089],[2347,1075],[2310,1060],[2274,1043],[2239,1022],[2207,999],[2175,974],[2144,949],[2113,924],[2082,899],[2052,872],[2023,845],[1993,819],[1961,794],[1928,771],[1894,750],[1859,731],[1822,716],[1783,706],[1743,703],[1703,705],[1663,707],[1623,709],[1583,712],[1543,715],[1504,721],[1466,733],[1429,749],[1392,764],[1355,780],[1319,796],[1283,814],[1247,831],[1210,847],[1173,863],[1137,880],[1101,898],[1065,916],[1029,933],[993,950],[958,969],[925,991],[893,1016],[864,1043],[837,1073],[814,1106],[794,1140],[775,1175],[756,1211],[738,1246],[725,1284],[715,1323],[709,1363],[705,1402],[704,1442],[705,1482],[706,1522],[707,1562],[708,1602],[710,1642],[715,1682],[723,1721],[732,1760],[743,1799],[756,1837],[770,1874],[787,1910],[807,1945],[831,1977],[857,2007],[886,2035],[916,2061],[947,2087],[979,2111],[1011,2135],[1044,2157],[1080,2176],[1116,2192],[1154,2206],[1192,2217],[1231,2226],[1271,2231],[1311,2232],[1351,2231],[1391,2228],[1431,2224],[1470,2219],[1510,2212],[1548,2202],[1586,2189],[1624,2175],[1661,2161],[1699,2147],[1736,2133],[1774,2119],[1812,2106],[1850,2095],[1889,2084],[1927,2073],[1965,2059],[2002,2044],[2040,2033],[2080,2030],[2120,2033],[2159,2041],[2197,2052],[2235,2067],[2272,2082],[2309,2097],[2346,2112],[2384,2124],[2423,2131],[2463,2135],[2503,2137],[2543,2137],[2583,2136],[2623,2132],[2662,2124],[2702,2117],[2741,2112],[2781,2109],[2821,2107],[2861,2106],[2901,2107],[2941,2109],[2981,2109],[3021,2109],[3061,2109],[3101,2107],[3141,2104],[3181,2099],[3220,2093],[3260,2085],[3299,2077],[3338,2067],[3376,2056],[3414,2042],[3450,2025],[3486,2007],[3521,1988],[3557,1971],[3595,1957],[3633,1947],[3673,1939],[3712,1935],[3752,1933],[3792,1933],[3832,1933],[3872,1934],[3912,1937],[3952,1942],[3991,1950],[4029,1964],[4065,1981],[4101,1999],[4136,2017],[4171,2036],[4206,2057],[4240,2077],[4275,2098],[4310,2117],[4345,2135],[4379,2156],[4412,2179],[4446,2200],[4482,2218],[4519,2234],[4556,2248],[4594,2262],[4632,2273],[4671,2283],[4710,2291],[4750,2298],[4789,2303],[4829,2308],[4869,2315],[4908,2322],[4947,2329],[4987,2335],[5026,2342],[5066,2349],[5105,2355],[5145,2360],[5184,2367],[5224,2376],[5263,2383],[5303,2387],[5343,2389],[5383,2390],[5422,2394],[5462,2401],[5501,2410],[5539,2421],[5577,2435],[5612,2454],[5646,2474],[5680,2496],[5713,2518],[5746,2542],[5778,2566],[5811,2589],[5844,2610],[5880,2628],[5918,2642],[5956,2653],[5995,2661],[6035,2666],[6075,2671],[6115,2673],[6155,2675],[6195,2675],[6235,2675],[6275,2675],[6315,2674],[6355,2672],[6395,2671],[6435,2673],[6475,2674],[6515,2675],[6555,2675],[6595,2675],[6635,2674],[6675,2672],[6715,2669],[6755,2665],[6795,2663],[6835,2661],[6875,2661],[6915,2662],[6955,2663],[6995,2666],[7034,2670],[7074,2675],[7114,2680],[7153,2686],[7193,2693],[7232,2700],[7272,2708],[7311,2715],[7350,2721],[7390,2726],[7430,2730],[7470,2735],[7509,2740],[7549,2745],[7589,2750],[7629,2755],[7668,2759],[7708,2762],[7748,2765],[7788,2767],[7828,2764],[7866,2751],[7898,2727],[7920,2695],[7931,2656],[7930,2616],[7916,2579],[7891,2548],[7858,2526],[7820,2515],[7780,2510],[7740,2506],[7700,2500],[7661,2494],[7622,2486],[7582,2480],[7543,2475],[7503,2469],[7463,2463],[7424,2454],[7386,2443],[7348,2430],[7310,2416],[7273,2402],[7235,2388],[7198,2375],[7159,2364],[7120,2358],[7080,2355],[7040,2356],[7e3,2358],[6960,2363],[6921,2370],[6881,2377],[6842,2386],[6803,2395],[6764,2404],[6725,2412],[6685,2415],[6645,2416],[6605,2416],[6565,2414],[6525,2409],[6486,2402],[6447,2394],[6409,2381],[6372,2366],[6335,2351],[6298,2334],[6265,2313],[6235,2286],[6209,2256],[6184,2224],[6159,2193],[6132,2164],[6101,2139],[6065,2120],[6027,2109],[5987,2104],[5947,2103],[5907,2103],[5867,2103],[5827,2103],[5787,2103]]}}),Er=[[0,0],[600,0],[1e3,80],[1250,300],[1300,600],[1150,850],[900,900],[700,1050],[700,1300],[950,1450],[1300,1450],[1550,1300],[1700,1e3],[1900,850],[2200,900],[2350,1200],[2300,1600],[2e3,1850],[1500,1950],[900,1950],[400,1850],[100,1600],[-50,1200],[-100,800],[-150,400],[-80,120]],ei={fig8:{n:`Figure 8`,d:`Two cone circles for constant-radius drifts and transitions, plus a slalom along the bottom edge.`,spawn:[2280,2420,0]},circle:{n:`Big circle`,d:`One large ring between two cone walls. Hold a long, fast constant-radius drift.`,spawn:[2800,2700,0]},slalom:{n:`Slalom lanes`,d:`Three slalom lanes with wide, medium and tight cone spacing.`,spawn:[700,1100,0]},gym:{n:`Gymkhana`,d:`A short course of gates, donut posts and a parking box. Link the elements in one run.`,spawn:[800,3e3,0]},open:{n:`Open pad`,d:`Empty pad with painted guide rings and no cones. Free practice.`,spawn:[2800,2600,0]}},ti={x0:400,z0:400,x1:5200,z1:3400,c1:[2280,1900],c2:[3320,1900],r:430,poly:null},ni={x0:1500,z0:1500,x1:4371,z1:4569,poly:[[1748,4201],[2042,4308],[2492,4344],[3046,4557],[3104,4569],[3151,4548],[3192,4331],[3319,3514],[3356,3374],[3665,2936],[4328,2010],[4360,1938],[4369,1857],[4371,1782],[4355,1694],[4303,1644],[4233,1617],[3865,1504],[3755,1500],[3705,1532],[2883,2123],[2760,2186],[2601,2204],[2065,2128],[1891,2120],[1738,2164],[1603,2224],[1542,2245],[1500,2309],[1502,2414],[1510,2606],[1633,3450],[1715,4146]]},ri={mlfull:[[2460,3775],[2469,3824],[2479,3873],[2489,3922],[2502,3970],[2517,4018],[2534,4065],[2555,4109],[2580,4153],[2608,4194],[2639,4233],[2677,4266],[2719,4292],[2765,4312],[2813,4323],[2863,4323],[2910,4307],[2947,4275],[2969,4230],[2970,4181],[2952,4135],[2918,4098],[2873,4078],[2825,4065],[2776,4052],[2730,4035],[2690,4005],[2662,3964],[2644,3918],[2632,3869],[2625,3820],[2620,3770],[2617,3721],[2622,3671],[2648,3630],[2694,3613],[2740,3629],[2773,3665],[2796,3710],[2815,3756],[2839,3800],[2872,3837],[2915,3859],[2965,3861],[3009,3840],[3045,3805],[3069,3761],[3081,3713],[3088,3664],[3095,3614],[3101,3565],[3108,3515],[3116,3466],[3129,3418],[3147,3371],[3169,3327],[3193,3283],[3218,3240],[3242,3196],[3267,3153],[3291,3110],[3316,3066],[3341,3023],[3367,2981],[3397,2940],[3427,2901],[3458,2862],[3489,2822],[3519,2783],[3550,2744],[3581,2704],[3612,2665],[3643,2626],[3674,2587],[3705,2548],[3736,2509],[3767,2470],[3798,2431],[3828,2392],[3859,2352],[3889,2312],[3919,2272],[3949,2232],[3979,2193],[4009,2153],[4038,2113],[4065,2071],[4084,2025],[4094,1976],[4095,1926],[4085,1877],[4066,1831],[4039,1790],[4004,1754],[3963,1726],[3917,1707],[3868,1699],[3818,1699],[3769,1706],[3721,1720],[3676,1742],[3635,1770],[3599,1804],[3571,1845],[3555,1892],[3546,1941],[3546,1991],[3557,2040],[3578,2085],[3601,2129],[3621,2175],[3632,2223],[3632,2273],[3623,2322],[3606,2369],[3578,2410],[3543,2446],[3501,2473],[3455,2490],[3405,2494],[3357,2482],[3314,2458],[3278,2423],[3250,2382],[3222,2341],[3190,2302],[3151,2271],[3105,2252],[3057,2240],[3007,2234],[2958,2239],[2911,2256],[2866,2276],[2820,2296],[2773,2314],[2726,2330],[2678,2343],[2629,2353],[2580,2358],[2530,2361],[2480,2362],[2430,2364],[2380,2367],[2331,2373],[2282,2383],[2234,2397],[2187,2414],[2144,2438],[2104,2469],[2070,2505],[2043,2547],[2021,2592],[2006,2639],[1999,2688],[2001,2738],[2012,2787],[2032,2832],[2055,2876],[2081,2919],[2108,2961],[2135,3003],[2162,3045],[2191,3086],[2219,3126],[2247,3168],[2274,3210],[2299,3253],[2322,3297],[2342,3343],[2361,3389],[2378,3436],[2393,3484],[2406,3532],[2419,3580],[2430,3628],[2440,3677],[2450,3726]],mlouter:[[2460,3775],[2469,3824],[2479,3873],[2489,3922],[2502,3970],[2517,4018],[2534,4065],[2555,4110],[2580,4153],[2608,4195],[2639,4233],[2677,4266],[2719,4292],[2765,4312],[2814,4323],[2864,4323],[2910,4307],[2947,4274],[2972,4231],[2986,4183],[2997,4134],[3007,4085],[3018,4036],[3028,3988],[3038,3939],[3048,3890],[3058,3841],[3068,3792],[3077,3743],[3084,3693],[3091,3644],[3097,3594],[3104,3545],[3111,3496],[3121,3447],[3136,3399],[3155,3353],[3179,3309],[3203,3265],[3228,3222],[3252,3179],[3277,3135],[3301,3092],[3326,3048],[3351,3005],[3379,2964],[3409,2924],[3440,2885],[3471,2845],[3501,2806],[3532,2766],[3563,2727],[3594,2688],[3625,2649],[3656,2610],[3687,2571],[3718,2531],[3749,2492],[3780,2453],[3811,2414],[3841,2375],[3872,2335],[3902,2295],[3932,2255],[3962,2215],[3992,2175],[4022,2135],[4051,2095],[4074,2051],[4090,2004],[4096,1954],[4092,1904],[4078,1857],[4055,1812],[4024,1774],[3986,1741],[3943,1716],[3895,1702],[3846,1698],[3796,1701],[3747,1711],[3700,1729],[3657,1754],[3618,1784],[3578,1815],[3538,1844],[3497,1873],[3457,1902],[3416,1931],[3376,1960],[3335,1989],[3294,2018],[3254,2047],[3213,2076],[3172,2105],[3131,2134],[3089,2160],[3046,2185],[3002,2209],[2958,2233],[2913,2254],[2868,2275],[2822,2295],[2775,2313],[2728,2329],[2680,2343],[2631,2353],[2582,2358],[2532,2361],[2482,2362],[2432,2364],[2382,2367],[2332,2373],[2284,2383],[2236,2396],[2189,2414],[2145,2437],[2105,2468],[2071,2504],[2044,2546],[2022,2590],[2006,2638],[1999,2687],[2001,2737],[2012,2785],[2031,2832],[2055,2876],[2081,2918],[2107,2960],[2134,3002],[2162,3044],[2190,3085],[2219,3126],[2247,3167],[2274,3209],[2299,3253],[2321,3297],[2342,3342],[2361,3389],[2378,3436],[2393,3483],[2406,3531],[2419,3580],[2430,3628],[2440,3677],[2450,3726]],mlwest:[[2610,4212],[2649,4244],[2689,4274],[2732,4298],[2779,4316],[2828,4325],[2877,4321],[2922,4299],[2955,4263],[2977,4218],[2990,4170],[3e3,4121],[3010,4072],[3020,4023],[3030,3974],[3041,3925],[3051,3877],[3061,3828],[3071,3779],[3079,3730],[3086,3680],[3092,3631],[3099,3581],[3105,3532],[3113,3483],[3124,3434],[3140,3387],[3161,3341],[3185,3298],[3209,3254],[3234,3211],[3259,3167],[3283,3124],[3308,3081],[3333,3037],[3358,2994],[3387,2954],[3417,2914],[3448,2875],[3479,2835],[3509,2796],[3540,2757],[3570,2717],[3601,2678],[3632,2639],[3663,2600],[3694,2561],[3725,2522],[3756,2483],[3788,2444],[3818,2405],[3849,2365],[3879,2325],[3909,2285],[3939,2245],[3969,2206],[3999,2166],[4029,2126],[4057,2085],[4079,2040],[4092,1992],[4096,1942],[4090,1893],[4074,1846],[4048,1803],[4016,1765],[3977,1734],[3932,1712],[3884,1700],[3834,1698],[3784,1703],[3736,1714],[3690,1734],[3648,1760],[3609,1791],[3569,1821],[3529,1851],[3488,1880],[3448,1909],[3407,1938],[3367,1967],[3326,1996],[3285,2025],[3245,2054],[3204,2083],[3163,2112],[3122,2140],[3079,2165],[3036,2190],[2993,2214],[2948,2238],[2903,2259],[2858,2280],[2812,2299],[2765,2317],[2718,2332],[2670,2345],[2621,2354],[2571,2359],[2521,2361],[2471,2363],[2422,2365],[2372,2367],[2322,2362],[2278,2340],[2239,2309],[2201,2276],[2161,2247],[2115,2226],[2067,2214],[2018,2208],[1968,2207],[1918,2211],[1869,2218],[1820,2227],[1771,2240],[1727,2261],[1692,2296],[1673,2342],[1670,2392],[1681,2440],[1703,2485],[1729,2527],[1757,2569],[1784,2611],[1810,2653],[1837,2695],[1863,2738],[1890,2780],[1916,2822],[1943,2864],[1970,2906],[1996,2949],[2023,2991],[2049,3033],[2076,3075],[2102,3117],[2129,3160],[2156,3202],[2182,3244],[2208,3287],[2233,3330],[2257,3374],[2279,3418],[2298,3464],[2314,3512],[2327,3560],[2339,3608],[2350,3657],[2362,3706],[2373,3754],[2385,3803],[2396,3851],[2408,3900],[2419,3948],[2431,3997],[2443,4045],[2459,4092],[2484,4135],[2521,4168],[2566,4190]],mleast:[[3084,3639],[3057,3598],[3037,3552],[3019,3506],[3003,3458],[2990,3410],[2979,3361],[2968,3312],[2958,3263],[2943,3215],[2923,3170],[2892,3130],[2850,3102],[2803,3086],[2754,3080],[2704,3082],[2654,3091],[2605,3099],[2555,3102],[2505,3096],[2458,3081],[2414,3057],[2376,3024],[2349,2983],[2331,2936],[2321,2887],[2319,2837],[2329,2788],[2355,2745],[2393,2714],[2437,2689],[2482,2667],[2527,2646],[2573,2627],[2619,2607],[2666,2587],[2711,2567],[2757,2547],[2803,2526],[2848,2505],[2894,2486],[2942,2471],[2992,2472],[3037,2492],[3071,2529],[3092,2574],[3105,2622],[3113,2672],[3121,2721],[3138,2768],[3174,2802],[3219,2824],[3268,2832],[3318,2831],[3368,2822],[3415,2806],[3460,2784],[3503,2759],[3546,2732],[3535,2762],[3505,2802],[3474,2841],[3443,2881],[3412,2920],[3382,2960],[3354,3001],[3328,3045],[3304,3088],[3279,3132],[3254,3175],[3229,3219],[3205,3262],[3180,3306],[3157,3350],[3137,3396],[3122,3444],[3111,3493],[3104,3542],[3097,3592]]},ii={mlfull:{n:`Full course`,d:`The long route: the outer loop with both infield hairpin sections, about 0.88 km.`},mlouter:{n:`Outer loop`,d:`Flowing outer loop, about 0.73 km: a long sweeper, the far hairpin and the back straight.`},mlwest:{n:`Long west`,d:`Outer loop with the wide western bypass, about 0.8 km. Fast entries.`},mleast:{n:`East infield`,d:`Short, tight infield loop, about 0.39 km. Transition practice.`},mlopen:{n:`Open pad`,d:`Every layout painted faintly, no cones. Make your own lines on the whole pad.`}},ai={fair:`Fairlane - sunny, trees`,depot:`Depot - industrial, overcast`,ridge:`Ridge - golden hour, pines`,ddc:`Proving ground - bright, open`,city:`City - concrete, late afternoon`,dirt:`Off-road - dusty dirt with jumps (experimental)`,touge:`Touge - mountain road, dense forest, guard rails`},oi={tyres:{m:160,e:.25,fr:5,tip:0},hay:{m:220,e:.15,fr:6,tip:0},flag:{m:30,e:.3,fr:4,tip:1,tipV:25,t0:2},bill:{m:420,e:.2,fr:6,tip:1,tipV:60,t0:1},light:{m:320,e:.2,fr:6,tip:1,tipV:55,t0:1},hoard:{m:140,e:.3,fr:5,tip:1,tipV:45,t0:1.5},board:{m:25,e:.3,fr:4,tip:1,tipV:20,t0:2.2},glh:{m:300,e:.2,fr:6,tip:1,tipV:55,t0:1},zflag:{m:18,e:.3,fr:4,tip:1,tipV:15,t0:2.5},flood:{m:260,e:.2,fr:6,tip:1,tipV:50,t0:1}},si={eighth:{n:`1/8 mile`,ft:660},quarter:{n:`1/4 mile`,ft:1320}},ci={fair:`drift`,depot:`drift`,ridge:`drift`,skid:`drift`,motorlandsp:`drift`,ebisukita:`drift`,ddc:`race drift`,ebisunishi:`race drift`,lydden:`race drift`,offroad:`off`,drag:`drag`};function li(e,t,n){if(e.SKID.poly)return hi(t,n,e.SKID.poly);let r=Math.max(e.SKID.x0-t,0,t-e.SKID.x1),i=Math.max(e.SKID.z0-n,0,n-e.SKID.z1);return Math.hypot(r,i)}function ui(e,t){if(ii[t])return pi(t);t=t||e.save.padLayout||`fig8`;let n=[],r=(e,t,r,i)=>{let a=Math.max(3,Math.round(6.28319*t/r));for(let r=0;r<a;r++){let o=r/a*6.28319,s=e[0]+Math.cos(o)*t,c=e[1]+Math.sin(o)*t;i&&i(s,c)||n.push([s,c])}},i=(e,t,r,i)=>{let a=-Math.sin(r),o=Math.cos(r);n.push([e+a*i/2,t+o*i/2],[e-a*i/2,t-o*i/2])};if(t===`fig8`){r(e.SKID.c1,200,44),r(e.SKID.c2,200,44),r(e.SKID.c1,660,90,(t,n)=>Math.hypot(t-e.SKID.c2[0],n-e.SKID.c2[1])<700),r(e.SKID.c2,660,90,(t,n)=>Math.hypot(t-e.SKID.c1[0],n-e.SKID.c1[1])<700);for(let e=1300;e<=4300;e+=160)n.push([e,3150+(e/160%2?-28:28)])}if(t===`circle`&&(r([2800,1900],470,60),r([2800,1900],930,110),r([2800,1900],26,10)),t===`slalom`&&[[1100,230],[1900,175],[2700,135]].forEach(([e,t])=>{for(let r=1e3;r<=4600;r+=t)n.push([r,e])}),t===`gym`){i(1250,3e3,0,140),i(1650,2850,-.4,140),[[1900,2300],[3e3,1300],[3900,2500]].forEach(e=>r(e,24,9)),i(2300,1750,-.7,150),i(2600,1450,-.5,150),i(3450,1750,.9,150),i(3700,2900,0,150),i(4300,2700,-.6,150);for(let e=4300;e<=4700;e+=50)n.push([e,690]);for(let e=740;e<=1100;e+=60)n.push([4290,e]),n.push([4710,e])}return n.filter(t=>li(e,t[0],t[1])===0)}function di(e){return e&&e.padKey===`ml`?`ml`:`skid`}function fi(e,t){let n=di(t);e.SKID._k!==n&&(Object.assign(e.SKID,ti,n===`ml`?ni:{}),e.SKID._k=n)}function pi(e){let t=ri[e];if(!t)return[];let n=t.length,r=[];for(let e=0;e<n;e+=2){let i=t[(e-3+n)%n],a=t[e],o=t[(e+3)%n],s=Math.atan2(a[1]-i[1],a[0]-i[0]),c=Math.atan2(o[1]-a[1],o[0]-a[0])-s;c=Math.atan2(Math.sin(c),Math.cos(c));let l=Math.hypot(o[0]-i[0],o[1]-i[1]),u=c/Math.max(l,1);if(Math.abs(u)<1/450)continue;let d=Math.cos(s),f=Math.sin(s),p=u>0?1:-1;r.push([a[0]-f*p*70,a[1]+d*p*70])}return r}function mi(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o[1]>t!=s[1]>t&&e<(s[0]-o[0])*(t-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r}function hi(e,t,n){if(mi(e,t,n))return 0;let r=1e18;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[a],s=n[i],c=s[0]-o[0],l=s[1]-o[1],u=I(((e-o[0])*c+(t-o[1])*l)/(c*c+l*l||1),0,1);r=Math.min(r,Math.hypot(e-o[0]-c*u,t-o[1]-l*u))}return r}function gi(e,t,n){let r=t.car||x,i=r.len/2,a=r.wid/2,o=3.8,s=Math.cos(t.a),c=Math.sin(t.a);for(let r of t.cones){if(r.vx||r.vy){r.x+=r.vx*n,r.y+=r.vy*n;let e=Math.exp(-(r.tilt>.5?4:2.2)*n);r.vx*=e,r.vy*=e,Math.hypot(r.vx,r.vy)<2&&(r.vx=r.vy=0)}r.tilt<Math.PI/2-.02&&(r.tv||r.tilt>0)&&(r.tv+=9*Math.sin(r.tilt+.05)*n,r.tilt=Math.min(Math.PI/2-.02,r.tilt+r.tv*n)),r.spin+=Math.hypot(r.vx,r.vy)*.04*n*(r.tilt>1?6:1);let l=r.x-t.x,u=r.y-t.y;if(l*l+u*u>(i+o+6)*(i+o+6))continue;let d=l*s+u*c,f=-l*c+u*s;if(Math.abs(d)>i+o||Math.abs(f)>a+o)continue;let p=i+o-Math.abs(d),m=a+o-Math.abs(f),h,g,_;p<m?(h=Math.sign(d)*s,g=Math.sign(d)*c,_=p):(h=-Math.sign(f)*c,g=Math.sign(f)*s,_=m),r.x+=h*(_+.5),r.y+=g*(_+.5);let v=r.x-t.x,y=r.y-t.y,b=t.vx-t.av*y,x=t.vy+t.av*v,S=b*h+x*g;S>0&&(r.vx=b*1.15+h*(20+S*.35)+(e.env.random()-.5)*30,r.vy=x*1.15+g*(20+S*.35)+(e.env.random()-.5)*30,S>25&&(r.tv=Math.max(r.tv,2+S*.02),r.dir=Math.atan2(r.vy,r.vx)),t.vx*=.992,t.vy*=.992,r.hit||(r.hit=!0,t.conesHit=(t.conesHit||0)+1,t.pad&&j(e,`CONE! (`+t.conesHit+`)`,`#ff8a3d`)))}}function _i(e,t,n){t.chain>0&&(t.score+=t.chain,t.bestChain=Math.max(t.bestChain,t.chain),t.drifts++,n!==`silent`&&j(e,`BANKED +`+Math.floor(t.chain).toLocaleString(),`#ffc83d`)),t.chain=0,t.chainT=0,t.mult=1,t.grace=0}var vi=e=>{e=Math.max(0,+e||0);let t=Math.floor(e/60),n=e-t*60;return t+`:`+(n<10?`0`:``)+n.toFixed(2)},yi=e=>(e<0?`-`:`+`)+Math.abs(e).toFixed(2),bi=e=>(e.car?e.car.id:`mustang`)+`|`+e.track;function xi(e,t){t<e.recN||(e.recN=t+.1,e.rec.push(Math.round(e.x),Math.round(e.y),Math.round(R(e.a)*1e3),Math.round((e.z||0)*10)),e.rec.length>8e4&&(e.rec.length=8e4))}function Si(e,t,n){pn(e),t.test=t.track===`__test`,t.tt=0,t.rec=[],t.recN=0,t.lap=!n.open&&!n.pad?{on:!1,n:0,t:0,seen:0,ps:-1,sp:[],last:null,sbest:null,laps:[]}:null,t.zones=!n.pad&&e.save.opts.zones!==!1?wi(n):[],t.za=null,t.zres=[],t.trk={n:0,combo:0,bestCombo:0,lastLand:-9,names:{}},t.tk=null;let r=bi(t);if(t.ghost=(e.save.opts.ghost!==!1&&!t.test&&n.pad,null),t.lbest=e.save.laps[r]||null,e.save.opts.tyreSim){let n=ic(e,t.car||oc(e)).tyre||`sport`,r=un[n]||un.sport,i=e.save.wx.sky===`rain`?14:e.save.wx.tod===`night`?16:24;t.ty={T:i+22,W:0,h:r[0],w:r[1],lo:r[2],hi:r[3],amb:i,tl:n}}else t.ty=null;if(t.test)t.unl=!0,j(e,`TEST DRIVE`,`#4aa3ff`,!0),M(e,`Esc (or pause) returns to the builder. Nothing is saved.`,`#9cc4ff`,4);else{let n=t.track,r=t.car?t.car.id:`mustang`;e.save.recentT=[n].concat(e.save.recentT.filter(e=>e!==n)).slice(0,10),e.save.recentC=[r].concat(e.save.recentC.filter(e=>e!==r)).slice(0,10),F(e)}let i=e.save.wx;(i.sky!==`clear`||i.tod!==`day`)&&(e=>e())(()=>{e.G===t&&t.cd>0&&M(e,cn[i.sky]+` · `+ln[i.tod]+(i.sky===`rain`?`  (wet: less grip)`:``),`#cfe3ff`,2.5)})}function Ci(e,t,n,r,i){let a=t.lap,o=n.pts.length,s=n.width/2;if(!a||t.cd>0||(a.on||(a.on=!0,a.t=0,a.seen=1,a.ps=0,a.sp=[],t.rec=[],t.recN=0),a.t+=r,xi(t,a.t),i.md>s+60))return;let c=((i.mi-4)%o+o)%o,l=a.ps;if(a.ps=c,!(l<0)){if(a.seen|=1<<Math.min(7,Math.floor(c/o*8)),[1/3,2/3].forEach((n,r)=>{let i=o*n;if(a.sp.length===r&&l<i&&c>=i&&c-l<o*.2){a.sp.push(a.t);let n=t.lbest&&t.lbest.sp&&t.lbest.sp[r];M(e,`SPLIT `+(r+1)+`  `+vi(a.t)+(n?`  `+yi(a.t-n):``),n?a.t<=n?`#7fe08a`:`#ff8a6a`:`#fff`,2)}}),l>o*.75&&c<o*.25){let n=0;for(let e=0;e<8;e++)a.seen&1<<e&&n++;if(n>=5){let n=a.t,r=bi(t),i=t.lbest&&t.lbest.t,o=!i||n<i;if(a.n++,a.last=n,a.laps.push(n),(!a.sbest||n<a.sbest)&&(a.sbest=n),o){t.lbest={t:n,sp:a.sp.slice()},t.test||(e.save.laps[r]=t.lbest,F(e));let o={t:n,d:t.rec.slice(),v:1};t.test||function(e,t,n){e.env.emit(`ghost`,{key:t,ghost:n})}(e,r,o),e.save.opts.ghost!==!1&&t.gm!==`race`&&(t.ghost=o),j(e,(i?`BEST LAP `:`LAP `)+vi(n),`#ffc83d`,!0),i&&M(e,`New lap record  `+yi(n-i),`#ffc83d`,3)}else j(e,`LAP `+vi(n),`#fff`),M(e,yi(n-i)+` vs best`,`#ff8a6a`,2.5)}a.t=0,a.seen=1,a.sp=[],t.rec=[],t.recN=0}else l<o*.25&&c>o*.75&&(a.seen=0)}}function wi(e){if(e._zones)return e._zones;let t=[];if(e._zones=t,e.pad||!e.kap||e.pts.length<40)return t;let n=e.pts.length,r=!!e.open,i=e.len/(r?n-1:n),a=e.kap,o=e=>r?I(e,0,n-1):(e%n+n)%n,s=new Float32Array(n);for(let e=0;e<n;e++){let t=0,n=0;for(let r=-3;r<=3;r++)t+=a[o(e+r)],n++;s[e]=t/n}let c=0;if(!r){let e=1e9;for(let t=0;t<n;t++)Math.abs(s[t])<e&&(e=Math.abs(s[t]),c=t)}let l=[],u=null;for(let e=0;e<n;e++){let t=r?e:c+e,n=s[o(t)],a=Math.abs(n)>.0010526315789473684?Math.sign(n):0;a&&u&&u.sg===a?(u.b=t,u.turn+=n*i,Math.abs(n)>u.km&&(u.km=Math.abs(n),u.apex=t)):a&&u&&u.sg!==a&&t-u.b<=2?(l.push(u),u={a:t,b:t,sg:a,turn:n*i,km:Math.abs(n),apex:t}):a?(u&&l.push(u),u={a:t,b:t,sg:a,turn:n*i,km:Math.abs(n),apex:t}):u&&t-u.b>Math.max(2,Math.round(50/i))&&(l.push(u),u=null)}u&&l.push(u);let d=Math.round(90/i),f=Math.round(60/i),p=l.filter(e=>Math.abs(e.turn)>.85&&(e.b-e.a)*i>180).map(e=>({i0:e.a-d,i1:e.b+f,apex:e.apex,sg:e.sg,turn:Math.abs(e.turn)}));r&&(p=p.filter(e=>e.i0>12&&e.i1<n-10)),p.sort((e,t)=>t.turn-e.turn);let m=[];for(let e of p){if(m.length>=4)break;m.every(t=>e.i1+8<t.i0||e.i0>t.i1+8)&&m.push(e)}return m.sort((e,t)=>o(e.i0)-o(t.i0)),m.forEach((e,n)=>{let r=o(e.i0),i=e.i1-e.i0,a=e.apex-e.i0,s=Math.round(a*.35);t.push({k:n+1,i0:r,len:i,clips:[{r:s,side:-e.sg,inner:!1},{r:a,side:e.sg,inner:!0}]})}),t}function Ti(e,t,n,r,i,a){if(!t.zones.length||t.cd>0)return;let o=n.pts.length,s=n.width/2,c=i.mi,l=e=>n.open?c-e.i0:((c-e.i0)%o+o)%o;if(i.md>s+90){t.za&&(t.za=null,M(e,`ZONE ABANDONED`,`#ff8a6a`,1.5));return}if(!t.za){for(let n of t.zones){let r=l(n);if(r>=0&&r<=3){t.za={z:n,t:0,td:0,ang:0,spd:0,cl:n.clips.map(()=>({best:-1e9,done:!1,hit:!1}))},M(e,`DRIFT ZONE `+n.k,`#e48cff`,1.4);break}}return}let u=t.za,d=u.z,f=l(d);if(f<0||f>d.len+40)t.za=null;else if(u.t+=r,t.drifting&&(u.td+=r,u.ang+=Math.min(a,70)*r,u.spd+=t.sp*r),d.clips.forEach((r,i)=>{let a=u.cl[i];if(!a.done){if(Math.abs(f-r.r)<=3){let e=n.open?I(d.i0+r.r,0,o-1):(d.i0+r.r)%o,i=n.pts[e],s=n.nrm[e],c=((t.x-i[0])*s[0]+(t.y-i[1])*s[1])*r.side;t.slip>10&&(a.best=Math.max(a.best,c))}else f>r.r+3&&(a.done=!0,a.hit=a.best>=s-75,a.hit&&M(e,(r.inner?`INNER`:`OUTER`)+` CLIP ✓`,`#7fe08a`,1.2))}}),f>d.len){let n=I(u.td/Math.max(u.t,.01),0,1),r=u.td>0?u.ang/u.td:0,i=u.td>0?u.spd/u.td:0,a=u.cl.filter(e=>e.hit).length,o=40*I(r/42,0,1)*n,s=30*I(i/(e.P.maxSpeed*.5),0,1)*n,c=30*a/d.clips.length,l=Math.round(o+s+c),f=Math.round(l*l*.6*e.P.scoreMul);t.score+=f,t.zres.push(l),t.za=null;let p=l>=90?`PERFECT`:l>=75?`GREAT`:l>=50?`GOOD`:l>=25?`OK`:`MISSED`;j(e,`ZONE `+d.k+`  `+l+`/100`,`#e48cff`),M(e,p+`  ·  angle `+Math.round(o)+`/40  speed `+Math.round(s)+`/30  line `+Math.round(c)+`/30  +`+f.toLocaleString(),`#f0c8ff`,3)}}function Ei(e,t,n,r){if(t.noScore)return;let i=t.airT,a=Math.abs(r)*57.2958,o=t.tk||{slip:0,sp:0,t:0},s=t.trk,c=Math.round(i*t.sp*1.5*t.mult*e.P.scoreMul),l=[],u=1;s.combo=o.t-s.lastLand<2.2?s.combo+1:1,s.lastLand=t.tt||0,s.bestCombo=Math.max(s.bestCombo,s.combo),o.slip>20&&o.sp>150&&(l.push(`DRIFT JUMP`),u+=.5),n<.12&&a>25&&a<85?(l.push(`SIDEWAYS LANDING`),u+=.6):n<.04&&a<8&&(l.push(`CLEAN LANDING`),u+=.2),i>1.1&&(l.push(`BIG AIR`),u+=.4),s.combo>1&&(l.push(`COMBO x`+s.combo),u*=1+.25*(s.combo-1)),n>.1&&(l.push(`HARD LANDING`),u*=.6);let d=Math.round(c*u);t.chain+=d,t.grace=1,s.n++,l.forEach(e=>{let t=e.replace(/ x\d+$/,``);s.names[t]=(s.names[t]||0)+1}),j(e,`AIR `+i.toFixed(1)+`s  +`+d.toLocaleString(),n>.1?`#ff8a3d`:`#7fe08a`),l.length&&M(e,l.join(`  ·  `)+(u===1?``:`  (x`+u.toFixed(2)+`)`),n>.1?`#ffb08a`:`#b8f5c0`,2.4)}function ea(e,t,n,r,i,a,o,s,c,l){if(!t.trk)return;t.tt+=r,t.lap?Ci(e,t,n,r,a):t.stage&&t.cd<=0&&xi(t,t.t),Ti(e,t,n,r,a,s),t.trk.combo>1&&!t.air&&t.tt-t.trk.lastLand>2.2&&(t.trk.combo=0);let u=t.ty;if(u){let n=I(t.sp/Math.max(1,e.P.maxSpeed),0,1.2),a=t.air?0:I(t.slip/60,0,1.2)*I(t.sp/300,0,1.4),o=(i.throttle>0&&t.slip>12?.25:0)+(i.hand&&t.sp>40?.35:0);u.T+=(u.h*(7.5*a+2.5*o+.8*n)-(.075+.075*n+(e.save.wx.sky===`rain`?.04:0))*.6*(u.T-u.amb))*r,u.T=I(u.T,u.amb-5,160),u.W=I(u.W+u.w*(.0045*a+.0012*o)*(u.T>u.hi?1+(u.T-u.hi)/25:1)*r,0,1)}if(dr(e,t,n,r,a),e.save.wx.sky===`rain`&&!t.air&&t.sp>140&&t.parts.length<400&&e.env.random()<(l?.7:.55)){let n=Math.cos(t.a),r=Math.sin(t.a),i=t.car||x,a=i.wid/2-2,s=t.x-n*i.len*.42,c=t.y-r*i.len*.42;[1,-1].forEach(i=>t.parts.push({x:s+r*a*i,y:c-n*a*i,h:3+(t.gh||0),vx:t.vx*.35+(e.env.random()-.5)*40,vy:t.vy*.35+(e.env.random()-.5)*40,vh:5+e.env.random()*6,l:0,m:.35+e.env.random()*.3,r:3+e.env.random()*3.5,c:l||!o?[.36,.27,.18]:[.8,.82,.86],a:l||!o?1.1:.5}))}}function ta(e,t){let n=e.G;n.over||(_i(e,n,`silent`),n.over=!0,e.mode=`over`,e.env.emit(`finish`,{done:!!t}))}function na(e){let t=oc(e),n=hn(e);if(nc(e,e.save.track)&&!function(e,t){return xc(t)||Sc(e,t)}(e,t)){(function(e,t){e.env.emit(`refused`,{car:t})})(e,t);return}n.mode===`drag`?e.save.track!==`drag`&&(e.save.dragPrev=e.save.track,e.save.track=`drag`):e.save.track===`drag`&&!e.save.custom.drag&&(n.mode=`drag`),e.V4P.dragOn=n.mode===`drag`;try{yn(e),e.save.v40d=e.save.v40d||{},e.save.v40d[t.id]||(e.save.v40d[t.id]=1,e.save.tuneTag[t.id]===`s:Drift`&&Sn(e,t,`s:Drift`,!0),F(e)),Sn(e,t,e.save.gmTune[Cn(e)]||`mine`)}catch(t){A(e,t)}let r=Cs(e,e.save.track);xs(e,e.save.track),dc(e);let i=e.G=ia(e,r);e.cam.yaw=i.a,e.mode=`play`,Si(e,i,r),sr(e,i,r),xe(e,i,r);try{i.gm===`drift`&&vr(e)&&_r(i.track)&&!r.open&&(Cr(e,i,r),M(e,`Tandem: follow the lead car`,`#9fd0ff`,3))}catch(t){A(e,t)}i.gm===`drift`&&!i.stage&&!i.test&&e.save.opts.time===0&&(i.unl=!0);try{i.v4p=on(e,i),i.v4px=null,i.v4p&&(i.v4pM=nn(e,i.car),i.v4pS=St(),i.v4pE=an(e,i.car,i)),i.gm===`drag`&&oa(e,i)}catch(t){A(e,t)}i.w46=null,i.s46=!1;try{i.v48off=Tn(e,i)}catch(t){A(e,t)}}function ra(e){let t=e.G;if(e.mode!==`play`||!t||t.cd>0||t.over||(t.resetT||0)>e.env.now()-1e3)return;t.resetT=e.env.now();let n=e.TRACK_DEFS[t.track];if(n.pad){t.vx=t.vy=0,t.av=0,t.ro=null,j(e,`RESET`,`#7fe08a`);return}let r=ws(e,n,t.x,t.y).mi,i=n.pts.length;t.stage&&t.prog!=null&&(r=Math.max(r,Math.min(i-8,t.prog))),r=n.open?I(r,2,i-8):r;let a=n.pts[r],o=n.tan[r];t.x=a[0],t.y=a[1],t.a=Math.atan2(o[1],o[0]),t.vx=t.vy=0,t.av=0,t.steer=t.vsteer=0,t.ro=null,t.roCool=1,t.z=null,t.vz=0,t.air=!1,t.gi=r,t.roll=t.pitch=t.heave=0,t.rollV=t.pitchV=t.heaveV=0,t.pl=t.pr=null,e.cam.yaw=t.a,t.chain>0&&!t.noScore&&(t.chain=0,t.chainT=0,t.mult=1,t.grace=0),j(e,`RESET TO TRACK`,`#7fe08a`)}function ia(e,t){let n=t.pts,r=Math.atan2(n[8][1]-n[4][1],n[8][0]-n[4][0]),i={track:e.save.track,x:n[4][0],y:n[4][1],a:r,vx:0,vy:0,av:0,steer:0,vsteer:0,t:t.open?0:e.save.opts.time,unl:t.pad||!t.open&&e.save.opts.time===0,pad:!!t.pad,cones:(t.cones||[]).map(e=>({x:e[0],y:e[1],x0:e[0],y0:e[1],vx:0,vy:0,tilt:0,tv:0,dir:0,spin:0,hit:!1})),conesHit:0,stage:!!t.open,prog:4,odo:0,progOdo:0,brT:0,score:0,chain:0,chainT:0,mult:1,grace:0,boost:100,cd:3,cdN:4,parts:[],slip:0,sp:0,on:!0,gear:1,drifting:!1,pl:null,pr:null,bestChain:0,maxAngle:0,drifts:0,over:!1,braking:!1,boosting:!1,roll:0,pitch:0,rollV:0,pitchV:0,heave:0,heaveV:0,z:null,vz:0,gh:0,gi:4,air:!1,airT:0,maxAir:0,gp:0,gr:0,fh:0,pvf:0,spin:0,spinR:0,hand:!1,car:oc(e)};if(t.pad){fi(e,t);let n=di(t)===`ml`?function(e){let t=ri[e]||ri.mlfull,n=t[0],r=t[1],i=Math.atan2(r[1]-n[1],r[0]-n[0]);return[n[0]-Math.cos(i)*30,n[1]-Math.sin(i)*30,i]}(t.layout):ei[t.layout||`fig8`].spawn;i.x=n[0],i.y=n[1],i.a=n[2]}return i}var aa=700;function oa(e,t){let n=function(e){let t=hn(e);return si[t.dDist]||(t.dDist=`quarter`),t.dGear!==`manual`&&(t.dGear=`auto`),t.dTree!==`pro`&&(t.dTree=`sport`),t.dOpp??=`same`,t}(e);e.TRACK_DEFS[t.track];let r=t.car||oc(e),i=(r.len||52)/2;t.cd=0,t.cdN=0,t.ghost=null,t.unl=!0,t.x=aa-i-1,t.y=776,t.a=0,t.vx=t.vy=0,t.av=0,e.cam.yaw=0,t.z=null;let a=e.env.random;t.dg={ft:si[n.dDist].ft,dn:si[n.dDist].n,manual:n.dGear===`manual`,pro:n.dTree===`pro`,clk:0,stageT:1.3,amb:0,green:null,left:null,rt:null,roll:null,fin:null,sp:{},mph:{},t60:null,t100:null,top:0,half:i,x0:t.x,y0:t.y,shifts:[],msg:null,end:null,limT:0};let o=t.dg;o.amb=o.stageT+.5+a()*.9,o.green=o.amb+(o.pro?.4:1.5);let s=n.dOpp===`none`?null:n.dOpp===`same`?r:e.CARS[n.dOpp];if(s){let n=(s.len||52)/2;o.opp={car:s,M:nn(e,s),E:an(e,s,t),S:St(),x:aa-n-1,y:824,a:0,half:n,spin:0,rt:.03+a()*.17,roll:null,fin:null,s:0,col:te(s===r?lc(e,r).toLowerCase()===`#f4f4f4`?`#1d8fe0`:`#f4f4f4`:lc(e,s)),name:s===r?`Twin`:s.name||`Opponent`}}M(e,`Hold BRAKE + GAS to stage, let go of the brake on the green`,`#ffd36b`,3.5)}function sa(e,t){return(e+t-aa)*ct/ut}function ca(e,t,n){let r=t.dg;r&&r.left==null&&n.throttle>.1&&!(n.brake>0)&&r.clk>=r.stageT&&(r.left=r.clk,r.rt=r.green==null?-1:r.clk-r.green,r.rt<0&&(r.red=!0,M(e,`RED LIGHT`,`#ff4a4a`,2.5)))}function la(e,t,n,r){let i=t.dg;if(!i)return;if(i.left==null){t.x=i.x0,t.y=i.y0,t.a=0,t.vx=t.vy=0,t.av=0,t.sp=0,t.slip=0,t.v4pS&&(t.v4pS.v=0,t.v4pS.g=0);return}let a=sa(t.x,i.half),o=t.sp*.22,s=i.clk;if(i.roll==null&&a>=1&&(i.roll=s),i.roll!=null&&i.fin==null){let t=s-i.roll;for(let e of[60,330,660,1e3,1320])i.sp[e]==null&&a>=e&&e<=i.ft&&(i.sp[e]=t,i.mph[e]=o);i.t60==null&&o>=60&&(i.t60=t),i.t100==null&&o>=100&&(i.t100=t),i.top=Math.max(i.top,o),a>=i.ft&&(i.fin=s,i.et=t,i.trap=o,M(e,i.et.toFixed(3)+` s @ `+o.toFixed(1)+` mph`,`#ffd36b`,3))}t.v4plim&&i.manual?(i.limT+=n,i.limT>.25&&!i.limMsg&&(i.limMsg=!0,M(e,`SHIFT!`,`#ff6b4a`,.8))):(i.limT=0,i.limMsg=!1)}function ua(e,t){let n=e.dg,r=n&&n.opp;if(!r)return;if(n.green==null||n.clk<n.green+r.rt){r.S.v=0;return}let i=r.S;if(r.fin!=null&&n.clk>r.fin+.4)i.v=Math.max(0,i.v-9*t);else{let e=Ct(r.M,i,1,t,Object.assign({},r.E,{rk:1}));i.v=Math.max(0,i.v+e*t)}r.x+=i.v/ct*t,r.spin+=i.v/ct*t/k;let a=sa(r.x,r.half);r.roll==null&&a>=1&&(r.roll=n.clk),r.fin==null&&a>=n.ft&&(r.fin=n.clk,r.et=n.clk-r.roll,r.trap=i.v/lt)}function da(e,t){let n=t.dg;if(!n||n.done)return;let r=n.opp,i=n.fin!=null,a=!r||r.fin!=null;i&&a&&n.end==null&&(n.end=n.clk+1.6),i&&!a&&n.clk>n.fin+8&&n.end==null&&(n.end=n.clk),n.end!=null&&n.clk>=n.end&&(n.done=!0,ta(e,!0))}function fa(e,t,n,r,i){let a=n.throttle*+(i>0),o;return o=t.drive===`fwd`?a>0?1+.2*a*r:r>.3&&!n.brake?.9:1:t.drive===`awd`?1-t.oversteer*.62*a*r:1-t.oversteer*a*r,e.V37.kick>0&&t.drive!==`fwd`&&(o*=1-(t.drive===`awd`?.3:.55)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`&&(o+=t.oversteer*.62*a*r*(1-(t.awdR||1))),n.brake>0&&i>40&&t.bbOver>0&&(o*=1-.4*t.bbOver*n.brake*I(r*3,0,1)),o}function pa(e,t,n,r){let i=t.drive===`fwd`?1-.32*n.throttle*r:t.drive===`awd`?1-.08*n.throttle*r:1;return e.V37.kick>0&&t.drive!==`fwd`&&(i*=1+(t.drive===`awd`?.4:.8)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`&&(i+=.08*n.throttle*r*(1-(t.awdF||.5)/.5)),n.brake>0&&t.bbOver<0&&(i*=1+.18*t.bbOver*n.brake*I(r*3,0,1)),i}function ma(e,t,n){let r=t.drive===`fwd`?2.4*n.throttle:t.drive===`awd`?.45*n.throttle:0;return e.V37.kick>0&&t.drive!==`fwd`&&(r-=t.stability*(t.drive===`awd`?.35:.7)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`?r*(t.awdF||.5)/.5:r}function ha(e){return I(1.75-(e.P.power||500)/550,.8,1.9)}var ga=Math.PI/4;function _a(e){return e.mode!==`menu`&&e.G&&e.G.gm===`drift`?65*Math.PI/180:ga}var va={Vs:190,mu:.8,kS:9,regrip:.5,front:1.6,KD:.42,Ve:120,swing:3.4,hb:5,snap:.3,align:0,fs:1.4};function ya(e,t,n){return t.gm===`drift`&&e.save.opts.tyreModel!==`classic`&&!t.bot}function ba(e,t,n){if(e.P.drive===`fwd`)return 0;let r=(e.P.power||500)*t.throttle*+(n>0)*I(1-n/Math.max(e.P.maxSpeed,100),0,1)*I(e.P.oversteer,0,1)*va.KD;return e.P.drive===`awd`&&(r*=.55*(e.P.awdR||1)),e.G&&e.G.gm===`drift`&&n>0&&(r=Math.max(r,no.dFloor*Math.max(e.P.grip,.3)*va.Vs*t.throttle*I((e.P.maxSpeed*.85-n)/100,0,1))),e.V37.kick>0&&(r*=1+1.6*e.V37.kickS*(e.V37.kick/.55)*ha(e)),r}function xa(e,t,n,r,i,a,o){let s=hc(e),c=Math.max(a,.3)*va.Vs,l=c*va.mu,u=va.kS/Math.sqrt(s),d=!!n.hand;if(t.tg??(t.tg=1,t.wr=r,t.hbT=0,t.snapT=0,t.brkT=0,t.ls=1,t.spun=0),t.gS=a,t.hbT=d?t.hbT+o:Math.max(0,t.hbT-3*o),t.snapT>0&&(t.snapT-=o),t.brkT>0&&(t.brkT-=o),Math.hypot(r,i)<40&&!(d&&r>15))return t.tg=1,t.wr=r,t.ls=1,t.snapT=0,i*Math.exp(-Math.max(u*.6,a*1.5)*o);let f=ba(e,n,r);if(t.tg===2){if(d||f>c*to.rb)t.tg=0;else{t.wr=r,t.ls=1,u*Math.abs(i)<=c*to.out&&(t.tg=1);let e=Math.min(Math.abs(i)*(1-Math.exp(-u*1.5*o)),c*to.hook*o);return i-Math.sign(i)*e}}if(t.tg===1){let e=u*Math.abs(i);if(!d&&Math.hypot(e,f)<=c)return t.wr=r,t.ls=1,i*Math.exp(-u*o);t.tg=0,t.brkT=.18,t.snapT=0,t.spun=0,t.slT=0,t.wr=d?r*.4:r+Math.max(20,f/l*va.Ve*.5)}let p=t.wr-r,m=d?-r:f>0?f/l*va.Ve:0;p+=(m-p)*Math.min(1,(d?14:m>p?6:11)*o),t.wr=r+p;let h=Math.max(18,.05*r);(d||Math.abs(p)>h*2.5)&&(t.spun=1);let g=Math.hypot(i,p),_=va.regrip*c/u,v=Math.abs(Math.atan2(i,r))*57.3;if(!d&&(g<_||t.spun&&m<h&&Math.abs(p)<h&&v<60)&&(t.tg=2,t.wr=r,t.ls=1,t.spun=0,v>4&&(t.snapT=va.snap,t===e.G&&v>10&&(e.cam.shake=Math.max(e.cam.shake||0,.12)))),t.tg===2){let e=Math.min(Math.abs(i)*(1-Math.exp(-u*1.5*o)),c*to.hook*o);return i-Math.sign(i)*e}let y=Math.abs(i)/Math.max(g,.001);t.ls=y,t.slT=(t.slT||0)+o;let b=(l+(c-l)*Math.max(0,1-t.slT/ro.fade))*y*(d?I(Math.sqrt(Math.max(e.P.hbGrip,.05)),.3,1.6):1)*(1+ro.fLat),x=Math.min(Math.abs(i),b*o),S=i-Math.sign(i)*x;return t.gm===`drift`&&r>0&&(t.k45=(t.k45||0)+(Math.hypot(r,i)-Math.hypot(r,S))*no.keep*Math.max(I((v-to.k0)/to.k1,0,1),I((ha(e)-.8)/.3,0,1))),S}function Sa(e,t,n,r,i,a,o,s,c,l,u){let d=hc(e),f=I(o/Math.max(e.P.maxSpeed,100),0,1),p=t.steer*e.P.steerRate*s*c*(n.hand?1.4:1)*pa(e,e.P,n,f);if(r>80&&!t.trT){let n=(t.gS||e.P.grip)*va.Vs*va.front*(t.tg===0?va.fs:1)/o;p=I(p,-n,n)}r>1&&(p+=a*(e.P.stability+ma(e,e.P,n,a))*(l?1:.6)*I(o/150,0,1)),t.snapT>0&&(p+=a*va.align*Math.min(1,t.snapT/.1)),t.k42&&t.l42>0&&(t.tg===2||t.snapT>0)&&!t.trT&&(p+=(t.k42*o-p)*eo.lineYaw);{let i=Math.abs(a)*57.3,o=Math.sign(a);if(!t.trT&&r>80&&i>eo.trMin&&t.steer*o>.45&&t.tg!==1&&(t.trT=eo.trTime,t.trB=i,t.trS=o),t.trT){if(t.trT=Math.max(0,t.trT-u),(Math.sign(a)===t.trS?i:-i)<-t.trB*eo.trTo||t.steer*t.trS<.1||n.hand)t.trT=0;else{let n=t.tg===0?I(1-((t.wr||r)-r)/120,.35,1):1,i=I((r-60)/260,.25,1),a=t.trS*Math.min(no.trMax,Math.max(Math.abs(t.steer)*e.P.steerRate*s*no.trSteer,(eo.trK*(t.trB/57.3)*n+.3)*i));t.av*t.trS<a*t.trS&&(t.av+=(a-t.av)*Math.min(1,eo.trRate*u)),p=t.av}}}let m=e.P.yawResp*(t.snapT>0?ro.snapResp:1);if(t.av+=(p-t.av)*Math.min(1,m*u),t.tg===0&&r>20&&!t.trT){let s=I((100-(+e.P.front||53))/47,.7,1.4),l=1-t.ls*va.mu,f=Math.abs(i)>12?-Math.sign(i):Math.sign(t.steer)*c||Math.sign(t.av)||1,p=va.swing*l*s*Math.min(1,Math.abs(i)/80)*(t.brkT>0?ro.kick:1);n.hand&&(p+=va.hb*s*(.6+1.5*Math.min(2,t.hbT))*I(o/250,.3,1.2)),n.hand&&t.hbT<=u*1.5&&o>120&&(t.av+=f*Ta.hbKick*I(o/300,.5,1.2)),t.av+=f*p*u/Math.sqrt(d);let m=Math.abs(a)*57.3,h=-Math.sign(a);if(r>60&&m>3){let e=0;m<ro.lo&&t.av*h>0?e=(ro.lo-m)/ro.lo:m>ro.hi&&(e=-Math.min(1,(m-ro.hi)/25)),t.av+=h*e*ro.band*u}}o>60&&!n.hand&&(t.av=ao(t.av,a*57.3,u,io.old))}var Ca={v0:20,v1:150,min:10/45};function wa(e,t){if(!t||t.v48off||t.gm===`drift`||!t.gm||e.save.opts.sss===!1)return 1;let n=Math.hypot(t.vx||0,t.vy||0)*.22;return 1-(1-Ca.min)*I((n-Ca.v0)/(Ca.v1-Ca.v0),0,1)}var Ta={offG:.3,offDrag:.25,hook:2.2,hbKick:.35},Ea={hold:1,scrub:.55,fade:1.2},eo={thrust:1,lineYaw:.85,trMin:10,trTime:.9,trTo:.8,trK:3,trRate:8},to={rb:.45,out:1.6,hook:1.1,k0:15,k1:25},no={dFloor:.68,keep:.55,trSteer:1.15,trMax:2.4},ro={fade:.3,kick:1.15,fLat:.45,hbDrag:.12,snapResp:1.6,lo:15,hi:45,band:1.4},io={o0:65,o1:90,damp:9,push:1.6,old:{o0:55,o1:80,damp:15,push:5}};function ao(e,t,n,r){r||=io;let i=Math.abs(t);if(!(i>r.o0))return e;let a=-Math.sign(t),o=Math.min(1.5,(i-r.o0)/(r.o1-r.o0)),s=e*a;return s>0&&(e-=a*s*(1-Math.exp(-r.damp*o*n))),e-a*r.push*o*n}function oo(e,t,n){if(t.cd>0||t.ro&&t.ro.ph){e.V37.held=!1,e.V37.charge=0,e.V37.kick=0;return}if(po(e).clutch)e.V37.held=!0,e.V37.thr>.1?e.V37.charge=Math.min(1,e.V37.charge+n*1.8*e.V37.thr):e.V37.charge=Math.max(0,e.V37.charge-n*2.5);else if(e.V37.held){if(e.V37.held=!1,e.V37.charge>.2&&e.V37.thr>.5&&!t.air){e.V37.kickS=e.V37.charge,e.V37.kick=.55;let n=Math.hypot(t.vx,t.vy);if(e.P.drive!==`fwd`&&n>40){let r=Math.cos(t.a),i=Math.sin(t.a),a=-t.vx*i+t.vy*r,o=Math.sign(t.steer)||Math.sign(t.av)||Math.sign(a)||1;t.av+=o*(e.P.drive===`awd`?.5:.9)*e.V37.kickS*I(n/250,.4,1)*ha(e)}t.gm===`drift`&&j(e,`CLUTCH KICK`,`#6fe0f5`)}e.V37.charge=0}e.V37.kick>0&&(e.V37.kick=Math.max(0,e.V37.kick-n));let r=e.P.power,i=e.V37.kick>0?e.V37.kick/.55:0;i>0&&(e.P.power=r*(1+.9*e.V37.kickS*i*ha(e)))}function so(e,t,n,r,i){if(t.k45>0){let e=Math.hypot(t.vx,t.vy);if(e>1){let n=(e+t.k45)/e;t.vx*=n,t.vy*=n}t.k45=0}if(t.cd>0||t.air||t.ro&&t.ro.full||t.tg==null||t.s46||!(n>0))return;let a=Math.hypot(t.vx,t.vy);if(a<120||i<120){t.k42=0,t.l42=0;return}let o=Math.atan2(t.vy,t.vx)-r;o=Math.atan2(Math.sin(o),Math.cos(o));let s=o/n/a,c=po(e),l=Math.max(c.throttle||0,c.clutch&&e.V37.thr||0),u=t.tg!==1&&t.slip>8;if(t.k42&&t.av*t.k42<-.25*Math.abs(t.k42)*a&&(t.k42=0),t.tg===0&&t.gm===`drift`&&t.v4pM&&l>.05&&!t.hand){let r=t.v4pM,i=Math.cos(t.a),a=Math.sin(t.a),o=t.vx*i+t.vy*a,s=-t.vx*a+t.vy*i,c=(t.wr||o)-o;if(o>40&&c>0){let u=Math.hypot(s,c),d=(t.gS||e.P.grip)*va.Vs*va.mu,f=10*(r.hp||400)*745.7*l/((r.kg||1500)*Math.max(o/10,6)),p=rn*98*.5,m=Math.max(0,Math.min(d*c/u,f)-p)*eo.thrust*n;t.vx+=i*m,t.vy+=a*m}}if(u&&l>.3&&!t.hand){t.k42=(t.k42||0)+(s-(t.k42||0))*Math.min(1,n*4),t.l42=0;return}if(!t.k42)return;if(t.l42=(t.l42||0)+n,l>.3||t.hand||t.l42>Ea.fade||!(t.tg!==1||t.snapT>0)){t.k42=0;return}let d=t.k42*Ea.hold*(1-t.l42/Ea.fade*.5),f=(d-s)*Math.sign(d);if(f>0){let e=Math.sign(d)*f*a*n,r=Math.cos(e),i=Math.sin(e),o=t.vx*r-t.vy*i,s=t.vx*i+t.vy*r,c=Math.min(a*.5,Math.abs(e)*a*Ea.scrub),l=Math.max(0,(a-c)/a);t.vx=o*l,t.vy=s*l,t.sp=a*l}}var W={sub:1/360,muA:1.6,muE:.5,muX:.55,xA:30,front:1.25,spx:.1,spy:.17,fall:3,slide:.74,v0:2.5,wI:.07,wI0:.035,hb:1.4,bias:.64,dHi:13,align:.8,yawCap:1.3,bHi:45,bBand:3.2,bDon:28,bD:2.5,inSl:.45,lagT:.07,dFloor:1.6,lc:.97,lcV:9};function co(e){if(e<=1)return e*(2-e);let t=Math.min(1,(e-1)/W.fall);return 1-(1-W.slide)*t*t*(3-2*t)}function lo(e,t){let n=t.car||x,r=(n.len||52)*ct,i=(n.wid||22)*ct,a=I(r*.57,1.8,3.6),o=I((+e.P.front||53)/100,.3,.7);return{L:a,a:a*(1-o),b:a*o,tw:I(i*.78,1.2,2.1),h:I(+e.P.cgh||.5,.25,1.3)}}function uo(e,t,n,r,i,a,o){let s=r/ct;if(n.brake>0&&r<.6&&!(n.throttle>0))return s>-a.mx*.35?-o*e.P.power*.6*n.brake*ct:0;if(t.v4p&&t.v4pM&&t.v4pS&&t.v4pE&&s>-5){let c=t.v4pE,l=c.mu,u=c.muCap;c.mu=60,c.muCap=0;{let i=t.v4pS,o=t.v4pM,s=c.vk||1;!at(e,t)&&n.throttle>.5&&i.sh<=0&&i.g<o.N-1&&r>=o.vr[i.g]*s*.97&&a.vx>=o.vr[i.g]*s*.8&&(i.g++,i.sh=o.shift)}let d=t.v4pS.g,f;try{f=sn(e,t,n,Math.max(0,s),i,a.boosting,a.off,a.dirt,a.ofr)}finally{c.mu=l,c.muCap=u}!at(e,t)&&(t.v4pS.g<d&&n.throttle>.5||t.v4pS.g>d&&r-a.vx>3&&a.vx<t.v4pM.vr[d]*(c.vk||1)*.8)&&(t.v4pS.g=d,t.v4pS.sh=0);let p=t.v4pM,m=p.kg*(c.m||1),h=Math.max(0,r),g=(f-Math.max(0,s))*ct/Math.max(i,1e-4),_=n.brake>0&&s>5?0:.5*mt*p.cda*h*h+gt*m*ht*+(h>.05);return(g*m*_t+_)*(o/m)}if(n.throttle>0){let t=e.P.power*(a.boosting?e.P.boostMul:1);return o*ct*t*n.throttle*I(1-s/a.mx,0,1)}return 0}function fo(e,t,n,r,i,a,o,s){let c=9.81,l=I(+e.P.mass||1500,500,4500),u=lo(e,t),d=hc(e),f=I(W.muA*Math.max(a,.3)**+W.muE,.35,3.6),p=l*u.a*u.b*1.05*d,m=e.P.drive===`fwd`?[1,0]:e.P.drive===`awd`?[.4,.6]:[0,1],h=t.w46;h||=t.w46={w:[r*ct,r*ct],ax:0,ay:0},t.w46air&&=(h.w[0]=h.w[1]=Math.max(h.w[1],r*ct),!1);let g=!!n.hand&&r>2;s.vx=r*ct;let _=uo(e,t,n,h.w[+(m[1]>0)],o,s,l);{let o=Math.abs(Math.atan2(i,Math.max(r,1)));if(n.throttle>0&&r>40&&m[1]>0&&(Math.abs(t.steer)>.3||o>.09)&&r<e.P.maxSpeed*.85){let e=I(W.muA*Math.max(a,.3)**+W.muE,.35,3.6);_=Math.max(_,W.dFloor*W.muX*e*l*9.81*(u.a/u.L)*m[1]*n.throttle)}}{let o=Math.hypot(r,i)*ct,s=Math.abs(Math.atan2(i,Math.max(r,1)));if(_>0&&o<W.lcV&&s<.12&&Math.abs(t.steer)<.35&&!n.hand){let t=I(W.muA*Math.max(a,.3)**+W.muE,.35,3.6),n=e.P.drive===`fwd`?u.b/u.L:e.P.drive===`awd`?1:u.a/u.L,r=t*W.muX*l*(9.81*n+(e.P.drive===`fwd`?-1:1)*Math.max(0,h.ax)*u.h/u.L)*W.lc;_=Math.min(_,r+(_-r)*I((o-W.lcV*.6)/(W.lcV*.4),0,1))}}let v=0;if(n.brake>0&&r>5){let i=s.off?L(Ta.offG,.9,s.ofr):s.dirt?L(.62,.92,s.ofr):1;v=l*rt(e,t,t.car||oc(e),r,n.brake,o,i)*ct*1.15}else t.v4pB&&(t.v4pB.r=0);let y=g?I(Math.sqrt(Math.max(e.P.hbGrip,.05)),.45,1.4):1,b=_a(e),x=Math.hypot(r,i)*ct,S=function(e){let t=+e.save.opts.csHelp;return isFinite(t)?I(t,0,1):W.align}(e),C=Math.min(b,W.dHi*Math.PI/180+(b-W.dHi*Math.PI/180)*I((12-x)/9,0,1)),w=t.v4pM?t.v4pM.cda:0,T=Math.atan2(i,Math.max(r,1)),E=r*ct,D=i*ct,O=t.av||0,k=0,A=h.ax,j=h.ay,M=0,N=0,P=0,F=Math.max(1,Math.min(24,Math.ceil(o/W.sub))),R=o/F,ee=Math.min(1,R/W.lagT),te=[u.a,u.a,-u.b,-u.b],ne=[u.tw/2,-u.tw/2,u.tw/2,-u.tw/2];for(let r=0;r<F;r++){let i=Math.cos(k),a=Math.sin(k),o=E*i+D*a,d=-E*a+D*i,x=o>.5?Math.atan2(d+O*u.a,o):0,F=o>.5?Math.abs(Math.atan2(d,o)):0,L=1-(1-W.inSl)*I((F*57.3-10)/30,0,1)*S;P=I(S*I(x,-b,b)*I((o-.5)/3,0,1)+t.steer*C*L,-b,b);let z=Math.cos(P),re=Math.sin(P),ie=l*A*u.h/u.L,ae=Math.max(.1*l*c,l*c*u.b/u.L-ie),oe=Math.max(.1*l*c,l*c*u.a/u.L+ie),se=l*j*u.h/u.tw,ce=[ae/2-se*.52/2,ae/2+se*.52/2,oe/2-se*.48/2,oe/2+se*.48/2].map(e=>Math.max(0,e)),le=0,ue=0,de=0,fe=[0,0],pe=[0,0],me=[0,0],he=[0,0];for(let e=0;e<4;e++){let t=e<2?0:1,n=o-O*ne[e],r=d+O*te[e],i=n,a=r;t===0&&(i=n*z+r*re,a=-n*re+r*z);let s=Math.max(Math.abs(i),W.v0),c=h.w[t],l=f*(t===0?W.front:y),u=W.muX+(1-W.muX)*I(Math.abs(Math.atan2(a,Math.abs(i)+.5))*57.3/W.xA,0,1),p=c-i,m=p/s/W.spx,g=a/s/W.spy,_=Math.hypot(m,g),v=l*ce[e]*co(_),b=0,x=0;if(_>1e-6){let e=Math.hypot(p,a)||1,t=I(_-1,0,1),n=m/_*(1-t)+p/e*t,r=g/_*(1-t)+a/e*t,i=Math.hypot(n,r)||1;b=v*n/i*u,x=-v*r/i}fe[t]+=b,pe[t]+=2*l*u*ce[e]/(W.spx*s),me[t]+=i/2,he[t]=Math.max(he[t],_);let S=b,C=x;t===0&&(S=b*z-x*re,C=b*re+x*z),le+=S,ue+=C,de+=te[e]*C-ne[e]*S}for(let e=0;e<2;e++){let t=l*(m[e]>0?W.wI:W.wI0),n=_*m[e],r=h.w[e];r+=R*(n-fe[e])/(t+R*pe[e]);let i=(e===0?v*W.bias:v*(1-W.bias))+(e===1&&g?W.hb*f*y*oe:0);if(i>0){let n=R*i/(t+R*pe[e]*.25);r=r>0?Math.max(0,r-n):Math.min(0,r+n),!(e===1&&g)&&me[e]>1&&(r=Math.max(r,me[e]*(1-W.spx*.9)))}h.w[e]=r}let ge=Math.hypot(o,d);if(ge>.01){let n=w?.5*mt*w*ge*ge:l*e.P.drag*ge*(t.v4p?.35:1);n+=l*ge*(s.off?(1-s.ofr)*Ta.offDrag:0),n=Math.min(n,l*ge/R*.5),le-=n*o/ge,ue-=n*d/ge}let _e=o>1?Math.atan2(d,o):0,ve=de/p-(e.P.stability||0)*_e*1.4*I(ge/12,0,1)*(s.on?1:.6),B=le*i-ue*a,ye=le*a+ue*i;if(E+=B/l*R,D+=ye/l*R,O+=ve*R,o>3&&r>0&&S>0&&Math.abs(_e)>W.bDon/57.3){let e=(_e-T)/R;(e*_e>0||Math.abs(_e)>W.bHi/57.3*.8)&&(O+=W.bD*S*I(e,-3,3)*R)}T=_e;let be=_e*57.3;if(o>3&&Math.abs(be)>W.bHi&&S>0){let e=-Math.sign(be);O-=e*Math.min(1.5,(Math.abs(be)-W.bHi)/25)*W.bBand*S/W.align*R}o>1&&!g&&(O=ao(O,be,R));let xe=f*9.81/Math.max(ge,4)+W.yawCap;Math.abs(O)>xe&&(O-=(O-Math.sign(O)*xe)*Math.min(1,12*R)),k+=O*R,A+=(le/l-A)*ee,j+=(ue/l-j)*ee,N=he[0],M=he[1],Math.abs(E)<.25&&Math.abs(D)<.25&&!(n.throttle>0)&&!(n.brake>0)&&(E*=.9,D*=.9,O*=.9)}return h.ax=A,h.ay=j,t.av=O,t.a+=k-O*o,t.d46=P,t.gS=a,t.ls=1,t.wr=h.w[1]/ct,t.tg=M>1.25||g?0:1,t.v4pspin=h.w[+(m[1]>0)]-(E*Math.cos(k)+D*Math.sin(k))>3&&n.throttle>.3,t.s46r=M,t.s46f=N,[E/ct,D/ct]}function po(e){let t=e.env.input();if(e.mode!==`play`||!e.G)return e.V37.thr=t.throttle,t;let n=e.G.ro&&e.G.ro.full;return n&&e.G.ro.ph&&(t.throttle=0,t.brake=0,t.steer=0,t.hand=!1,t.boost=!1),e.V37.thr=t.throttle,t.clutch&&(t.throttle=0),function(e,t){return!!((t||=e.G)&&t.gm&&t.gm!==`drift`&&((e.save.up||{}).turbo||0)>0)}(e,e.G)||(t.boost=!1),t.hand&&t.throttle>.1&&!n&&e.P.drive!==`fwd`&&(t.clutch=!0,t.throttle=0),t}function mo(e,t){let n=e.G,r=e.TRACK_DEFS[n.track],i={grip:e.P.grip,hbGrip:e.P.hbGrip},a=!n.dg&&at(e,n),o=n.liq&&!n.air?me[n.liq]:null;o&&(e.P.grip*=o.grip,e.P.hbGrip*=o.grip),a&&n.v4pS.g>0&&n.v4pS.v<1.3&&(n.v4pS.g=0);let s=Math.atan2(n.vy,n.vx),c=Math.hypot(n.vx,n.vy);n.k45=0;let l=null;if(n.dg&&(n.dg.clk+=t,l=po(e),ca(e,n,l)),n.v39)try{wr(e,n,r,t)}catch(t){A(e,t)}let u=e.P.scoreMul,d=e.P.power;n.v39&&n.v39.on&&(e.P.scoreMul=u*hr.bonus),oo(e,n,t);try{ts(e,n,r,t)}finally{e.P.power=d,e.P.scoreMul=u}if(ot(e,n,l,t),n.dg&&(la(e,n,t),ua(n,t),da(e,n)),e.mode===`play`&&so(e,n,t,s,c),a&&st(e,n,t),e.P.grip=i.grip,e.P.hbGrip=i.hbGrip,!n.over)try{he(e,n,r,t)}catch(t){A(e,t)}n.air&&n.w46&&(n.w46air=!0)}function ho(e,t){let n=I((e.P.power||500)/560,.25,1.7),r=I((t.sp||0)/420,0,1.6),i=I(((t.slip||0)+8)/38,.4,1.3);return(e.P.smoke||1)*(.25+.75*n)*(.3+.85*r)*i}function go(e,t,n,r){let i=po(e);if(t.cd>0){let n=Math.ceil(t.cd);n!==t.cdN&&(t.cdN=n,j(e,String(n),`#fff`,!0)),t.cd-=r,t.cd<=0&&j(e,`GO!`,`#4aa3ff`,!0),i.throttle=i.brake=0,i.steer=0,i.hand=i.boost=!1}else if(t.stage){if(t.t+=r,t.t>=900){ta(e,!1);return}}else if(!t.unl&&(t.t-=r,t.t<=0)){t.t=0,ta(e);return}t.hand=i.hand;let a=i.steer*wa(e,t),o=a===0?12:8;t.steer+=I(a-t.steer,-o*r,o*r);let s=Math.cos(t.a),c=Math.sin(t.a),l=t.vx*s+t.vy*c,u=-t.vx*c+t.vy*s,d=ws(e,n,t.x,t.y),f=d.d,p=f<n.width/2+14,m=+!p;t.on=p;let h=n.surf===`dirt`,g=!!t.air,_=h?e.P.dirtK:e.P.offroad;if(t.stage&&t.cd<=0){let i=n.pts.length,a=n.len/Math.max(1,i-1),o=n.width/2;t.odo+=Math.hypot(t.vx,t.vy)*r,t.brT=p&&d.md>o+14?2:Math.max(0,t.brT-r);let s=d.mi-t.prog;if(s>0&&d.md<o+40&&(s<=12||t.brT>0||s*a<=(t.odo-t.progOdo)*1.25+150||t.odo-t.progOdo>800)&&(t.prog=d.mi,t.progOdo=t.odo),t.prog>=i-6){ta(e,!0);return}}let v=i.boost&&t.boost>0&&i.throttle>0&&t.cd<=0;t.boosting=v,t.boost=v?Math.max(0,t.boost-32*r):Math.min(100,t.boost+e.P.boostRegen*r);let y=e.P.power*(v?e.P.boostMul:1),b=e.P.maxSpeed*(v?1.15:1);m?b*=L(.5,.95,_):h&&(b*=L(.82,1,_));let S=!g&&function(e,t){return!!t&&ya(e,t,0)&&function(e){let t=e.save.opts.tyreModel;return t===`new`||t===`classic`?t:`sim`}(e)===`sim`}(e,t);t.s46=S;let C=t.v4p;if(S||(C&&!g&&l>-5?l=sn(e,t,i,l,r,v,m,h,_):i.throttle>0&&!g&&(l+=y*i.throttle*r*I(1-l/b,0,1)*(e.P.drive===`awd`&&(m||h)?1.15:1)*(e.P.drive===`fwd`&&(m||h)?.92:1))),t.braking=i.brake>0,S||(i.brake>0&&!g?l=l>5?Math.max(0,l-rt(e,t,t.car||oc(e),l,i.brake,r,m?L(Ta.offG,.9,_):h?L(.62,.92,_):1)*r):Math.max(-b*.35,l-e.P.power*.6*i.brake*r):t.v4pB&&(t.v4pB.r=0)),!S){if(g)l-=l*e.P.drag*.3*r;else{let t=i.brake>0&&l>5||C&&l>-5?0:1;l-=l*(e.P.drag*t+m*(1-_)*Ta.offDrag)*r,l-=Math.sign(l)*Math.min(Math.abs(l),30*t*r)}}let w=I(Math.hypot(t.vx,t.vy)/e.P.maxSpeed,0,1),T=e.P.grip*(m?L(Ta.offG,.9,_):h?L(.62,.92,_):1);T*=fa(e,e.P,i,w,l),i.hand&&!g&&!S&&(T=Math.min(T,e.P.hbGrip),l-=l*(ya(e,t,l)?ro.hbDrag:.9)*r);let E=e.P.grip*(m?L(Ta.offG,.9,_):h?L(.62,.92,_):1)*fn(e,t,p,h);T*=fn(e,t,p,h),T=Math.max(T,.4);let D=ya(e,t,l);if(S){let n=fo(e,t,i,l,u,E,r,{on:p,off:m,dirt:h,ofr:_,boosting:v,mx:b});l=n[0],u=n[1]}else g||(D?u=xa(e,t,i,l,u,E,r):(u*=Math.exp(-T*r),t.tg=null));t.vx=l*s-u*c,t.vy=l*c+u*s;let O=Math.hypot(l,u),A=l<-30?-1:1,M=I(O/200,0,1)*(1-.45*I(O/e.P.maxSpeed,0,1)),P=Math.atan2(u,Math.max(l,1));{let n=l>1&&O>40?I((Math.abs(P)*57.2958-3)/9,0,1):0,i=I(P/_a(e),-1,1),a=t.steer+(i-t.steer)*n;t.vsteer+=(a-t.vsteer)*Math.min(1,16*r),S&&(t.vsteer=t.d46/_a(e))}let F=t.steer*e.P.steerRate*M*A*(i.hand?1.4:1)*pa(e,e.P,i,w);if(l>1&&(F+=P*(e.P.stability+ma(e,e.P,i,P))*(p?1:.6)*I(O/150,0,1)),S||(D&&!g?Sa(e,t,i,l,u,P,O,M,A,p,r):g?t.av*=Math.exp(-.6*r):t.av+=(F-t.av)*Math.min(1,e.P.yawResp*r)),t.a+=t.av*r,t.x+=t.vx*r,t.y+=t.vy*r,n.feat&&n.feat.length||n.elev){let i=ne(e),a=e.save.opts,o=ae(n,t.x,t.y,t.gi);t.gi=o.i;let u=o.h;t.fh=o.f||0,t.liq=(z[o.ty]||{}).liq||null;{let e=((t.car||x).len||48)*.32,r=ae(n,t.x+s*e,t.y+c*e,t.gi).h,i=ae(n,t.x-s*e,t.y-c*e,t.gi).h;u=Math.max(u,(r+i)/2),t.gpg=Math.atan2(r-i,2*e)}t.z??(t.z=u,t.gh=u,t.vz=0),u-t.z>6&&(t.x-=t.vx*r,t.y-=t.vy*r,t.vx*=-.25,t.vy*=-.25,u=t.gh);let d=(u-t.gh)/Math.max(r,1e-4);if(t.vz-=i*r,t.z+=t.vz*r,t.z<=u){if(t.air){let n=I(+a.jLand||1,.2,3),r=Math.max(0,d-t.vz)*n,i=e.P.bodyK||1;t.air=!1,t.heaveV-=r*.045*i,t.pitchV-=r*9e-4,e.cam.shake=Math.min(1,r/500);let o=I((r-140)/900,0,.35)/i;o>0&&(t.vx*=1-o,t.vy*=1-o),t.airT>.35&&t.cd<=0?Ei(e,t,o,P):o>.1&&j(e,`HARD LANDING`,`#ff8a3d`);for(let n=0;n<14&&t.parts.length<400;n++)t.parts.push({x:t.x+(e.env.random()-.5)*40,y:t.y+(e.env.random()-.5)*30,h:u+2,vx:t.vx*.1+(e.env.random()-.5)*80,vy:t.vy*.1+(e.env.random()-.5)*80,vh:10+e.env.random()*14,l:0,m:.9+e.env.random()*.8,r:8+e.env.random()*8,c:[.66,.55,.4],a:1})}t.z=u,t.vz=d}else t.z>u+.8&&!t.air&&(t.air=!0,t.airT=0,t.vz*=I(+a.jKick||.88,.3,1.5)*function(e){let t=I(((e.dirtK==null?e.offroad:e.dirtK)-.45)/.45,0,1),n=I(((e.bodyK||1)-1)/1.2,0,1);return 1+.42*t*n}(e.P),function(e,t){e.tk={slip:Math.abs(t)*57.2958,sp:e.sp,t:e.tt||0}}(t,P));t.air&&(t.airT+=r,t.maxAir=Math.max(t.maxAir||0,t.airT)),t.gh=u;let f=t.air?Math.atan2(t.vz,Math.max(Math.abs(l),80))*(l<0?-1:1)*.6:t.gpg||0;if(t.gp=(t.gp||0)+(f-(t.gp||0))*Math.min(1,r*(t.air?2.5:14)),n.elev&&!t.air){let e=(de(n,t.x+s*14,t.y+c*14)-de(n,t.x-s*14,t.y-c*14))/28,a=-i*.8*e*r;t.vx+=s*a,t.vy+=c*a}if(!t.air){let e=((t.car||x).wid||22)*.45,i=ae(n,t.x+c*e,t.y-s*e,t.gi).h,a=ae(n,t.x-c*e,t.y+s*e,t.gi).h;t.gr=(t.gr||0)+(Math.atan2(a-i,2*e)-(t.gr||0))*Math.min(1,r*10)}}t.x<60&&(t.x=60,t.vx=Math.abs(t.vx)*.3),t.x>n.ww-60&&(t.x=n.ww-60,t.vx=-Math.abs(t.vx)*.3),t.y<60&&(t.y=60,t.vy=Math.abs(t.vy)*.3),t.y>n.wh-60&&(t.y=n.wh-60,t.vy=-Math.abs(t.vy)*.3),t.cones.length&&gi(e,t,r),function(e,t,n,r){let i=cs(t,n,!0);i&&ss(e,t,i,!0),U(e,t,n,r)}(e,t,n,r),t.sp=Math.hypot(t.vx,t.vy);let R=Math.abs(P)*57.2958;t.slip=l>1?R:t.sp>40?90:0,t.maxAngle=Math.max(t.maxAngle,Math.min(t.slip,120)),t.gear=l<-5?0:Math.min(5,1+Math.floor(I(l/e.P.maxSpeed,0,.999)*5));let ee=(l-t.pvf)/Math.max(r,1e-4);t.pvf=l;{let i=e.P.bodyK||1,a=(e.P.rollK||1)*i,o=e.P.bodyZ||.55,s=i>1.5?8.5:13,c=s*s,l=2*o*s,u=-I(t.av*t.sp*9e-5*a,-.075*a,.075*a),d=I(ee*5e-5*a,-.035*a,.035*a);t.rollV+=((u-t.roll)*c-t.rollV*l)*r,t.roll+=t.rollV*r,t.pitchV+=((d-t.pitch)*c-t.pitchV*l)*r,t.pitch+=t.pitchV*r;let m=n.width/2,g=0;if(t.sp>20&&!t.air&&(g=p?n.pad?.05:f>m-6?.55:h?.3:.05:1),g&&e.env.random()<r*16){let n=g*Math.min(1,t.sp/400);t.heaveV+=(e.env.random()-.45)*n*7*i,t.rollV+=(e.env.random()-.5)*n*.25*i,t.pitchV+=(e.env.random()-.5)*n*.12*i}let _=t.air?1.1*i:0;t.heaveV+=((_-t.heave)*c*1.4-t.heaveV*l*1.1)*r,t.heave=I(t.heave+t.heaveV*r,-3.2*i,2.2*i)}if(t.spin+=l*r/k,t.tg==null?i.hand||(t.spinR+=l*r/k):t.spinR+=Math.max(0,t.wr)*r/k,t.drifting=p&&t.sp>110&&R>14&&R<115&&l>1,t.drifting&&!t.noScore){t.grace=1,t.chainT+=r;let n=1+Math.min(9,Math.floor(t.chainT/1.5));n>t.mult&&n>1&&j(e,`x`+n+` MULTIPLIER`,`#ffc83d`),t.mult=n,t.chain+=t.sp*Math.min(R,70)*.006*r*t.mult*e.P.scoreMul}else t.grace>0&&!t.air&&(t.grace-=r,t.grace<=0&&_i(e,t));!p&&t.chain>0&&(j(e,`CHAIN LOST - OFF TRACK`,`#ff4b2b`),t.chain=0,t.chainT=0,t.mult=1,t.grace=0);let te=t.car||x,re=te.wid/2-2,ie=t.x-s*te.len*.3,oe=t.y-c*te.len*.3,se=[ie+c*re,oe-s*re],ce=[ie-c*re,oe+s*re],le=t.tg===0&&(t.wr||0)-l>45,ue=(t.slip>9||i.hand||le)&&t.sp>(le?25:60)&&!t.air&&!(t.fh>.5);if(ue&&p){let r=I(.22+t.slip*.004,.2,.5);if(t.pl){let i=n.elev?(e=>de(n,e[0],e[1])):(()=>0);N(e,t.pl[0],t.pl[1],se[0],se[1],r,i(t.pl),i(se)),N(e,t.pr[0],t.pr[1],ce[0],ce[1],r,i(t.pr),i(ce))}t.pl=se,t.pr=ce}else t.pl=t.pr=null;if(t.parts.length<560&&(ue&&p||t.v4pspin&&p&&!t.air&&i.throttle>.4&&t.sp<300||!p&&t.sp>100&&!t.air||v||h&&p&&!t.air&&t.sp>160&&e.env.random()<.45)){let n=ho(e,t),i=I(.7+.35*n,.75,1.5),a=n*.8*Math.min(3,r*60);[se,ce].forEach(n=>{let r=Math.floor(a);e.env.random()<a-r&&r++;for(let a=0;a<r&&t.parts.length<560;a++)t.parts.push({x:n[0]+(e.env.random()-.5)*6,y:n[1]+(e.env.random()-.5)*6,h:2+(t.gh||0),vx:t.vx*.15+(e.env.random()-.5)*50*i,vy:t.vy*.15+(e.env.random()-.5)*50*i,vh:8+e.env.random()*10,l:0,m:(.8+e.env.random()*.7)*i,r:(6+e.env.random()*6)*i,c:p&&!h?[.88,.88,.9]:[.62,.52,.36],a:1})})}if(ea(e,t,n,r,i,d,p,R,l,h),e.mode===`play`)for(let e=t.parts.length-1;e>=0;e--){let n=t.parts[e];n.l+=r,n.x+=n.vx*r,n.y+=n.vy*r,n.h+=n.vh*r,n.l>n.m&&t.parts.splice(e,1)}}var _o={g:160,wait:1.1,recT:1.15};function vo(e,t){let n=t.car||oc(e),r=Math.max(n.wid||22,12),i=Math.max(n.h||n.pkg&&n.pkg.dims&&n.pkg.dims.h||14,8),a=r+`|`+i+`|`+((t.P||e.P).cgh||.5);if(t._g34&&t._g34.key===a)return t._g34;let o=I(((t.P||e.P).cgh||.5)*10,3,i*.72),s=r*.42,c=[[s,-o],[r*.5,-o+i*.25],[r*.47,-o+i*.6],[r*.32,-o+i]],l=c.concat(c.slice().reverse().map(e=>[-e[0],e[1]])),u=(r*r+i*i)/12;return t._g34={key:a,W:r,H:i,h:o,tw:s,pts:l,k2:u,kp:s*s+o*o+u,th0:Math.atan2(s,o),wheel:[0,7]}}function yo(e,t,n){let r=Math.cos(t),i=Math.sin(t),a=0,o=1e9,s=0;return e.pts.forEach((e,t)=>{let c=e[0]*r+e[1]*i,l=-e[0]*i+e[1]*r;(l<o-1e-6||Math.abs(l-o)<=1e-6&&(n>=0?c>s:c<s))&&(o=l,a=t,s=c)}),{i:a,u:s,y:o}}function bo(e,t,n,r,i){if(function(e,t){let n=(t.car||oc(e)).kind;return n!==`suv`&&n!==`truck`}(e,t)){if(i!==`hit`)return;n*=.75}let a=function(e){let t=e.save.opts.roll;return t===`off`?0:t===`more`?1.7:1}(e);if(!a||!(n>0)||t===e.G&&(e.G.cd>0||e.mode!==`play`))return;let o=vo(e,t),s=n*a*o.h/o.kp;s<.55||(t.ro?!t.ro.full&&t.ro.s===r&&(t.ro.w+=s*.6):(t.roCool||0)>0||(t.ro={s:r,phi:0,w:s,pv:0,full:!1,ph:`tip`,calm:0,t:0,why:i,cg:0,pg:0,yc:o.h,quarter:0,maxPhi:0}))}function xo(e,t,n,r,i){let a=t.ro,o=ns(e,t,n,r,i);return i&&a&&t.ro===a&&!a.full&&!a.v41two&&Math.abs(a.phi)>.14&&(a.v41two=!0,j(e,`2 WHEELS!`,`#ffc83d`)),o}function So(e,t,n){if(!n)return;let r=e.G;r._v41chain=r.chain>0&&!r.noScore,r.chain=0,r.chainT=0,r.mult=1,r.grace=0,r.rolls=(r.rolls||0)+1}function Co(e,t,n,r,i){let a=t.ro;r||a.quarter++;let o=e.G,s=r?5:9,c=Math.cos(t.a),l=Math.sin(t.a),u=t===o&&o.gh||0;if(o.parts&&t===o||o.parts&&Math.hypot(t.x-o.x,t.y-o.y)<1500)for(let n=0;n<s&&o.parts.length<420;n++)o.parts.push({x:t.x+-l*a.s*(e.env.random()*16)+(e.env.random()-.5)*30,y:t.y+c*a.s*(e.env.random()*16)+(e.env.random()-.5)*20,h:u+2,vx:t.vx*.2+(e.env.random()-.5)*70,vy:t.vy*.2+(e.env.random()-.5)*70,vh:8+e.env.random()*16,l:0,m:.7+e.env.random()*.7,r:7+e.env.random()*7,c:t.on===!1?[.5,.45,.3]:[.7,.7,.72],a:1});if(i){e.cam.shake=Math.max(e.cam.shake,Math.min(1,n/5));try{P(e,140+e.env.random()*60,.8,.22,Math.min(1.2,n/3)),r||P(e,1400+e.env.random()*600,1.4,.06,Math.min(.5,n/8))}catch{}}if(!i||r||a.v41roof)return;let d=yo(vo(e,t),a.phi,a.w);(d.i===3||d.i===4)&&(a.v41roof=!0,es(e,`rollovers`),j(e,o._v41chain?`ROLLOVER - CHAIN LOST`:`ROLLOVER!`,`#ff4b2b`,!0))}function wo(e,t,n,r,i){let a=t.ro;t.ro=null,t.roCool=1.2,(r||i)&&(t.heaveV=(t.heaveV||0)-6),n?(r?j(e,`BACK ON YOUR WHEELS`,`#7fe08a`):i&&j(e,`LANDED ON ITS WHEELS!`,`#ffc83d`,!0),a&&!a.full&&a.v41two&&(j(e,`SAVED IT!`,`#7fe08a`,!0),es(e,`twoWheelSaves`))):r&&(t.stuck=0)}function To(e,t,n){e._dvx=(e._dvx||0)+t,e._dvy=(e._dvy||0)+n}function Eo(e,t,n){let r=Math.cos(t.a),i=Math.sin(t.a),a=-(t._dvx||0)*i+(t._dvy||0)*r;t._dvx=t._dvy=0,n&&Math.abs(a)>100&&bo(e,t,(Math.abs(a)-100)*.55,Math.sign(a),`hit`)}function es(e,t,n){e.save.stats&&typeof e.save.stats==`object`||(e.save.stats={}),e.save.stats[t]=(e.save.stats[t]||0)+(n??1)}function ts(e,t,n,r){t.roCool=Math.max(0,(t.roCool||0)-r);let i=!!(t.ro&&t.ro.full),a=i?{x:t.x,y:t.y,vx:t.vx,vy:t.vy,a:t.a,av:t.av||0,np:t.parts.length,ns:t.noScore}:null,o=!!t.air,s=Math.cos(t.a),c=Math.sin(t.a),l=-t.vx*c+t.vy*s,u=t.on;if(i&&(t.noScore=!0),t._dvx=t._dvy=0,go(e,t,n,r),e.mode!==`play`)return;if(i){t.noScore=a.ns,t.parts.length>a.np&&(t.parts.length=a.np),t.pl=t.pr=null,t.x=a.x,t.y=a.y,t.vx=a.vx+(t._dvx||0),t.vy=a.vy+(t._dvy||0),t.a=a.a,t.av=a.av*Math.exp(-2.5*r),t.a+=t.av*r;let i=xo(e,t,r,n,!0);t.x+=t.vx*r,t.y+=t.vy*r,cs(t,n,!0),t.sp=Math.hypot(t.vx,t.vy),t.slip=0,t.drifting=!1,t._dvx=t._dvy=0,!i&&t.ro==null&&(t.steer=0,t.vsteer=0);return}if(t.ro&&xo(e,t,r,n,!0),t.cd>0||t.over)return;Eo(e,t,!0);let d=n.surf===`dirt`,f=Math.cos(t.a),p=Math.sin(t.a),m=-t.vx*p+t.vy*f;if(!t.air&&!t.on&&u===!1){let n=vo(e,t),r=n.tw/n.h,i=(d?320:220)*I(r/1.6,.6,1.3);Math.abs(l)>i&&bo(e,t,(Math.abs(l)-i)*1,Math.sign(l),`soil`)}o&&!t.air&&Math.abs(m)>150&&bo(e,t,Math.abs(m)-150,Math.sign(m),`land`)}function ns(e,t,n,r,i){let a=t.ro;if(!a)return!1;let o=vo(e,t),s=_o.g;if(a.ph===`rest`){if(a.t+=n,t.vx*=Math.exp(-6*n),t.vy*=Math.exp(-6*n),a.t>=_o.wait){a.ph=`rec`,a.t=0,a.p0=a.phi,a.y0=a.yc;let e=2*Math.PI;a.p1=Math.round(a.phi/e)*e}return!0}if(a.ph===`rec`){a.t+=n;let r=I(a.t/_o.recT,0,1),s=r*r*(3-2*r);return a.phi=a.p0+(a.p1-a.p0)*s,a.yc=a.y0+(o.h-a.y0)*s+Math.sin(Math.PI*r)*o.H*.55,t.vx=t.vy=0,t.av=0,r>=1&&wo(e,t,i,!0),!!t.ro}let c=Math.max(1,Math.ceil(n/(1/240))),l=n/c,u=Math.cos(t.a),d=-Math.sin(t.a)*a.s,f=u*a.s,p=!i||t.on!==!1,m=a.full?p?.55:.8:0;for(let n=0;n<c;n++){let n=yo(o,a.phi,a.w),r=n.u*n.u+n.y*n.y+o.k2,c=a.full?t.vx*d+t.vy*f:0,u=-s*n.u/r;if(a.full&&Math.abs(c)>2){u+=Math.sign(c)*m*s*-n.y/r;let e=Math.hypot(t.vx,t.vy),i=Math.min(e,m*s*l*1.2);e>0&&(t.vx-=t.vx/e*i,t.vy-=t.vy/e*i)}a.w+=u*l,a.w*=Math.exp(-(Math.abs(a.w)<1?2.2:.35)*l),-n.y;let p=a.phi+a.w*l,h=yo(o,p,a.w),g=Math.cos(a.phi),_=Math.sin(a.phi),v=Math.cos(p),y=Math.sin(p),b=o.pts[n.i],x=b[0]*g+b[1]*_,S=-(b[0]*v+b[1]*y-x);if(a.full&&(t.x+=d*S,t.y+=f*S),a.phi=p,a.yc=-h.y,h.i!==n.i){let n=o.wheel.includes(h.i),r=n?.32:.45,s=Math.abs(a.w);a.w*=r,a.full&&(t.vx*=.9,t.vy*=.9),s>1.2&&Co(e,t,s,n,i)}!a.full&&Math.abs(a.phi)>o.th0&&(a.full=!0,So(e,t,i))}a.maxPhi=Math.max(a.maxPhi,Math.abs(a.phi));let h=Math.hypot(t.vx,t.vy);Math.abs(a.w)<.3&&(h<45||!a.full)?a.calm+=n:a.calm=0;let g=2*Math.PI,_=Math.abs(a.phi-Math.round(a.phi/g)*g);if(!a.full)return(a.calm>.15&&_<.12||(a.t+=n)>4)&&wo(e,t,i,!1),!1;if(a.calm>.45){if(_<.35)return wo(e,t,i,!1,!0),!1;a.ph=`rest`,a.t=0,a.w=0,i&&j(e,a.quarter>=4?`BARREL ROLL`:a.v41roof?`ROLLED OVER`:`ON ITS SIDE`,`#ff8a3d`)}return!0}function rs(e,t,n){if(!n)return;let r=t.width/2,i=[],a=new Map,o=(e,t)=>{let n=Math.floor((e.x-t)/150),r=Math.floor((e.x+t)/150),i=Math.floor((e.z-t)/150),o=Math.floor((e.z+t)/150);for(let t=n;t<=r;t++)for(let n=i;n<=o;n++){let r=t+`,`+n,i=a.get(r);i||(i=[],a.set(r,i)),i.push(e)}};for(let a of n.b){let[n,s,c,l,u]=a;if(c>600||l>600)continue;let d={t:1,x:n,z:s,hx:c,hz:l,c:Math.cos(u),s:Math.sin(u)},f=Math.hypot(c,l);Math.min(c,l)<60&&ws(e,t,n,s).d<r+2||(i.push(d),o(d,f))}for(let a of n.c){let[n,s,c]=a;if(ws(e,t,n,s).d<r+2)continue;let l={t:0,x:n,z:s,r:c};i.push(l),o(l,c)}t.colL=i,t.colG=a,t.colC=150}function is(e,t,n,r){if(e.t===0){let i=t-e.x,a=n-e.z,o=Math.hypot(i,a),s=e.r+r-o;return s<=0?null:o>.001?[i/o,a/o,s]:[1,0,s]}let i=t-e.x,a=n-e.z,o=i*e.c-a*e.s,s=i*e.s+a*e.c,c=I(o,-e.hx,e.hx),l=I(s,-e.hz,e.hz),u,d,f;if(c===o&&l===s){let t=e.hx-Math.abs(o),n=e.hz-Math.abs(s);t<n?(u=Math.sign(o)||1,d=0,f=t+r):(u=0,d=Math.sign(s)||1,f=n+r)}else{let e=o-c,t=s-l,n=Math.hypot(e,t);if((f=r-n)<=0)return null;u=e/n,d=t/n}return[u*e.c+d*e.s,-u*e.s+d*e.c,f]}function as(e){let t=e.car||x,n=t.len||52,r=t.wid||22,i=Math.cos(e.a),a=Math.sin(e.a),o=r*.5;return[-.33,0,.33].map(t=>[e.x+i*n*t,e.y+a*n*t,o,i*n*t,a*n*t])}function os(e,t,n,r,i,a,o){let s=e.av||0,c=e.vx-s*i,l=e.vy+s*r,u=c*t+l*n,d=e.vx,f=e.vy;if(u>=0)return 0;let p=e.car&&e.car.len||52,m=e.car&&e.car.wid||22,h=(p*p+m*m)/12,g=r*n-i*t,_=-(1+a)*u/(1+g*g/h);e.vx+=_*t,e.vy+=_*n,e.av=s+g*_/h*(o?1:.5);let v=-n,y=t,b=e.vx*v+e.vy*y;return e.vx-=v*b*.18,e.vy-=y*b*.18,To(e,e.vx-d,e.vy-f),-u}function ss(e,t,n,r){if(e.env.emit(`hit`,{impact:n,player:r}),n<70)return;let i=e.env.now();if(r&&(t.lastHitT=t.tt),r){if(e.cam.shake=Math.max(e.cam.shake,Math.min(1,n/450)),i-e.lastHit>250){e.lastHit=i;try{P(e,180+e.env.random()*80,.7,.18+Math.min(.25,n/1500),Math.min(1.2,n/260)),P(e,900,1.2,.08,Math.min(.6,n/500))}catch{}}n>170&&t.chain>0&&!t.noScore&&(j(e,`CHAIN LOST - CRASH`,`#ff4b2b`),t.chain=0,t.chainT=0,t.mult=1,t.grace=0)}}function cs(e,t,n){if(!t.colG)return 0;let r=0,i=t.colC;for(let[a,o,s,c,l]of as(e)){let u=t.colG.get(Math.floor(a/i)+`,`+Math.floor(o/i));if(u)for(let t of u){let i=is(t,a,o,s);i&&(e.x+=i[0]*i[2],e.y+=i[1]*i[2],r=Math.max(r,os(e,i[0],i[1],c,l,.3,n)))}}return r}function ls(e,t,n){let r=as(t),i=as(n),a=0,o=[t.vx,t.vy],s=[n.vx,n.vy],c=(t.P||e.P).mass||1900,l=(n.P||e.P).mass||1900;for(let e of r)for(let r of i){let i=r[0]-e[0],o=r[1]-e[1],s=Math.hypot(i,o),u=e[2]+r[2]-s;if(u<=0||s<.001)continue;let d=i/s,f=o/s,p=l/(c+l),m=c/(c+l);t.x-=d*u*p,t.y-=f*u*p,n.x+=d*u*m,n.y+=f*u*m;let h=n.vx-t.vx,g=n.vy-t.vy,_=h*d+g*f;if(_>=0)continue;let v=-1.25*_;t.vx-=d*v*p,t.vy-=f*v*p,n.vx+=d*v*m,n.vy+=f*v*m;let y=e[3]*f-e[4]*d,b=r[3]*f-r[4]*d;t.av=(t.av||0)-y*v*p*9e-4,n.av=(n.av||0)+b*v*m*9e-4,a=Math.max(a,-_)}return a&&(To(t,t.vx-o[0],t.vy-o[1]),To(n,n.vx-s[0],n.vy-s[1])),a}function us(e,t){let n=[],r=[],i=e.length;if(i<2)return{pts:e.map(e=>[e[0],e[1]]),seg:e.map(()=>0)};let a=n=>t?n<0?[2*e[0][0]-e[1][0],2*e[0][1]-e[1][1]]:n>i-1?[2*e[i-1][0]-e[i-2][0],2*e[i-1][1]-e[i-2][1]]:e[n]:e[(n%i+i)%i],o=t?i-1:i;for(let e=0;e<o;e++){let t=a(e-1),i=a(e),o=a(e+1),s=a(e+2),c=Math.hypot(o[0]-i[0],o[1]-i[1]),l=Math.max(4,Math.ceil(c/10));for(let a=0;a<l;a++){let c=a/l,u=c*c,d=u*c,f=(e,t,n,r)=>.5*(2*t+(-e+n)*c+(2*e-5*t+4*n-r)*u+(-e+3*t-3*n+r)*d);n.push([f(t[0],i[0],o[0],s[0]),f(t[1],i[1],o[1],s[1])]),r.push(e)}}return t&&(n.push([e[i-1][0],e[i-1][1]]),r.push(i-2)),{pts:n,seg:r}}function ds(e){return us(e,!1).pts}function fs(e){return us(e,!0).pts}var ps={MAXW:9e3,MAXH:6e3,MINW:3600,MINH:2600,PAD:700};function ms(e,t,n){let r=e.length,i=0,a=[0],o=n?r-1:r;for(let t=0;t<o;t++)i+=Math.hypot(e[(t+1)%r][0]-e[t][0],e[(t+1)%r][1]-e[t][1]),a.push(i);let s=Math.max(n?2:8,Math.round(i/t)),c=[],l=n?s+1:s,u=0;for(let t=0;t<l;t++){let n=t/s*i;for(;u<o-1&&a[u+1]<n;)u++;let l=e[u],d=e[(u+1)%r],f=a[u+1]-a[u]||1,p=(n-a[u])/f;c.push([l[0]+(d[0]-l[0])*p,l[1]+(d[1]-l[1])*p])}return c}function hs(e,t,n){let r=e.length,i=Array(r);for(let a=0;a<r;a++){let o=n?e[Math.max(0,a-t)]:e[(a-t+r)%r],s=e[a],c=n?e[Math.min(r-1,a+t)]:e[(a+t)%r],l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=Math.hypot(c[0]-s[0],c[1]-s[1]),d=Math.hypot(c[0]-o[0],c[1]-o[1]),f=Math.abs((s[0]-o[0])*(c[1]-o[1])-(s[1]-o[1])*(c[0]-o[0]));i[a]=f<1e-9||l<1e-9||u<1e-9?1e9:l*u*d/(2*f)}return i}function gs(e,t){let n=0,r=t?e.length-1:e.length;for(let t=0;t<r;t++){let r=e[t],i=e[(t+1)%e.length];n+=Math.hypot(i[0]-r[0],i[1]-r[1])}return n}function _s(e,t){let n=e.length,r=Array(n);for(let i=0;i<n;i++){if(t&&(i===0||i===n-1)){r[i]=e[i];continue}let a=e[(i-1+n)%n],o=e[i],s=e[(i+1)%n];r[i]=[(a[0]+2*o[0]+s[0])/4,(a[1]+2*o[1]+s[1])/4]}return r}function vs(e,t){t=Object.assign({width:200,size:60,minR:150,smooth:4,reverse:!1,start:0,open:!1,branches:[]},t||{});let n=!!t.open,r=[],i=[];for(let t of e||[]){let e=+t[0],n=+t[1];isFinite(e)&&isFinite(n)&&(!i.length||Math.hypot(e-i[i.length-1][0],n-i[i.length-1][1])>1e-6)&&i.push([e,n])}if(!n&&i.length>2&&Math.hypot(i[0][0]-i[i.length-1][0],i[0][1]-i[i.length-1][1])<1e-6&&i.pop(),i.length<(n?2:4))return{ok:!1,err:n?`A stage needs at least a start and a finish point.`:`Draw or import a loop with at least 4 points.`};t.reverse&&i.reverse();let a=(t.branches||[]).map(e=>(e||[]).map(e=>[+e[0],+e[1]]).filter(e=>isFinite(e[0])&&isFinite(e[1]))).filter(e=>e.length>=2),o=1e18,s=-1e18,c=1e18,l=-1e18;i.concat(...a).forEach(e=>{o=Math.min(o,e[0]),s=Math.max(s,e[0]),c=Math.min(c,e[1]),l=Math.max(l,e[1])});let u=Math.max(s-o,1e-6),d=Math.max(l-c,1e-6);if(Math.max(u,d)<.001)return{ok:!1,err:`The points are all in one place.`};let f=gs(i,n);n||Math.hypot(i[0][0]-i[i.length-1][0],i[0][1]-i[i.length-1][1])>.2*f&&r.push(`The end of your line is far from the start, so it is joined with a straight. Draw a closed loop, or switch the track type to Stage (A to B).`);let p=Math.min((ps.MAXW-2*ps.PAD)/u,(ps.MAXH-2*ps.PAD)/d)*I(t.size,10,100)/100,m=Math.round(I(u*p+2*ps.PAD,ps.MINW,ps.MAXW)),h=Math.round(I(d*p+2*ps.PAD,ps.MINH,ps.MAXH)),g=(o+s)/2,_=(c+l)/2,v=e=>[(e[0]-g)*p+m/2,(e[1]-_)*p+h/2],y=i.map(v);if(y=ms(y,20,n),n&&gs(y,!0)<300)return{ok:!1,err:`The stage is too short. Make it longer or raise the track size.`};let b=Math.round(I(t.smooth,0,10)**2*.5);for(let e=0;e<b;e++)y=_s(y,n);y=ms(y,20,n);let x=gs(y,n),S=Math.max(40,t.minR),C=!1;for(let e=0;e<500;e++){let t=y.length,i=hs(y,2,n),a=new Float32Array(t),o=!1;for(let e=0;e<t;e++)if(i[e]<S*.97){o=!0;for(let r=-4;r<=4;r++){let i=e+r;if(n){if(i<0||i>=t)continue}else i=(i+t)%t;a[i]=Math.max(a[i],1-Math.abs(r)/5)}}if(!o)break;C=!0;let s=Array(t);for(let e=0;e<t;e++){if(n&&(e===0||e===t-1)){s[e]=y[e];continue}let r=y[(e-1+t)%t],i=y[e],o=y[(e+1)%t],c=.5*a[e];s[e]=[i[0]+((r[0]+o[0])/2-i[0])*c,i[1]+((r[1]+o[1])/2-i[1])*c]}if(y=s,e%40==39&&(y=ms(y,20,n)),gs(y,n)<x*.82){r.push(`Corner smoothing hit its limit. Lower the minimum corner radius or draw wider turns.`);break}}y=ms(y,20,n);let w=y.length;if(!n){let e=hs(y,2).map(e=>1/e),n=1e18,r=0;for(let t=0;t<w;t++){let i=0;for(let n=0;n<35;n++)i+=e[(t+n)%w];i<n&&(n=i,r=t)}let i=(r+9+Math.round(I(t.start,0,100)/100*w))%w;y=y.slice(i).concat(y.slice(0,i))}let T=ms(y,40,n).map(e=>[Math.round(e[0]),Math.round(e[1])]),E=n?fs(T):ds(T);w=E.length;let D=hs(E,4,n),O=1e9;for(let e of D)O=Math.min(O,e);let k=gs(E,n);O<S*.9&&r.push(`Tightest corner is about `+Math.round(O)+` units, below your minimum of `+Math.round(S)+`. It will be a hairpin.`),O<t.width*.5&&r.push(`Some corners are tighter than half the road width. Expect hairpins and kerb overlap.`);let A=1e18,j=0,M=Math.max(1,Math.round(w/700)),N=[];for(let e=0;e<w;e+=M)N.push(E[e]);let P=N.length,F=Math.max(8,Math.round(P*.04));for(let e=0;e<P;e++)for(let t=e+F;t<P;t++){if(!n&&P-(t-e)<F)continue;let r=Math.hypot(N[e][0]-N[t][0],N[e][1]-N[t][1]);r<A&&(A=r)}let L=n?P-1:P;for(let e=0;e<L;e++)for(let t=e+2;t<L;t++){if(!n&&e===0&&t===P-1)continue;let r=N[e],i=N[(e+1)%P],a=N[t],o=N[(t+1)%P],s=(e,t,n)=>(n[1]-e[1])*(t[0]-e[0])-(t[1]-e[1])*(n[0]-e[0]);s(r,a,o)*s(i,a,o)<0&&s(r,i,a)*s(r,i,o)<0&&j++}j>0?r.push(`The track crosses itself `+j+` time`+(j>1?`s`:``)+`. It is drivable (it becomes a flat crossroads) but can be confusing.`):A<t.width*1.05?r.push(`Two parts of the road overlap or touch (closest centre-lines are `+Math.round(A)+` units apart). Lower the size or width, or spread the line out.`):A<t.width+120&&r.push(`Two parts of the road run very close together (`+Math.round(A)+` units between centre-lines). Scenery and barriers are skipped there.`),k<2500&&r.push(`Very short `+(n?`stage`:`lap`)+` (about `+Math.round(k)+` units). Increase the size.`);let R=[],ee=0;for(let e of a){ee++;let n=e.map(v),i=e=>{let t=1e18,n=e;for(let r of E){let i=(r[0]-e[0])*(r[0]-e[0])+(r[1]-e[1])*(r[1]-e[1]);i<t&&(t=i,n=r)}return{p:[n[0],n[1]],d:Math.sqrt(t)}},a=i(n[0]),o=i(n[n.length-1]);if((a.d>t.width*1.5||o.d>t.width*1.5)&&r.push(`Route `+ee+` did not start and end on the main road, so its ends were joined to the nearest point.`),n[0]=a.p,n[n.length-1]=o.p,Math.hypot(a.p[0]-o.p[0],a.p[1]-o.p[1])<t.width*1.2){r.push(`Route `+ee+` starts and ends in the same place, so it was skipped.`);continue}n=ms(n,20,!0);let s=Math.max(1,Math.round(b*.6));for(let e=0;e<s;e++)n=_s(n,!0);let c=ms(n,40,!0).map(e=>[Math.round(e[0]),Math.round(e[1])]),l=hs(fs(c),4,!0),u=1e9;for(let e=6;e<l.length-6;e++)u=Math.min(u,l[e]);u<t.width*.5&&r.push(`Route `+ee+` has a very tight corner (about `+Math.round(u)+`).`),R.push(c)}return{ok:!0,ctrl:T,ww:m,wh:h,len:k,minR:O,near:A,cross:j,warn:r,relaxed:C,map:{cx:g,cy:_,s:p},open:n,branches:R}}function ys(e,t){return{name:e.name||`Custom track`,desc:e.desc||``,stars:I(e.stars|0,1,3),width:I(e.width||200,100,360),theme:ai[e.theme]?e.theme:`fair`,ctrl:t.ctrl,ww:t.ww,wh:t.wh,custom:!!e.custom,open:!!t.open,branches:t.branches||[],info:{len:t.len,minR:t.minR},map:t.map,surf:e.opts&&e.opts.surf||(e.theme===`dirt`?`dirt`:`asphalt`),jumps:e.opts&&e.opts.jumps,jmp:Array.isArray(e.jmp)?e.jmp:[],hm:e.hm||null}}function bs(e,t,n){let r=vs(n.raw,Object.assign({},n.opts,{branches:n.branches||[]}));return r.ok&&(e.TRACK_DEFS[t]=ys(Object.assign({},n,{width:n.opts.width,custom:!0}),r)),r}function xs(e,t){let n=e.TRACK_DEFS[t],r=e.env.colliders[t];n.pad&&(n.layout=function(e,t){return di(t)===`ml`?(ii[e.save.mlLayout]||(e.save.mlLayout=`mlfull`),e.save.mlLayout):e.save.padLayout}(e,n)),Cs(e,t),n.cones=n.pad?ui(e,n.layout):r&&r.cones||[],r&&r.walls&&(n._walls=r.walls),n._cap=(r&&r.props||[]).filter(t=>t.kind!==`zflag`||hn(e).mode===`drift`).map(e=>{let t=Object.assign({shape:`b`,hx:e.hx,hz:e.hz,h:e.h,kind:e.kind},oi[e.kind]);return t.r=Math.min(t.hx,t.hz),t.I=t.m*(t.hx*t.hx+t.hz*t.hz)/3,{D:t,x:e.x,y:e.y,yb:e.yaw}}),r&&!n.colG&&rs(e,n,r)}function Ss(e,t){let n=e.length,r=[],i=[],a=0,o=e=>t?I(e,0,n-1):(e%n+n)%n;for(let s=0;s<n;s++){let c=e[o(s-1)],l=e[o(s+1)],u=l[0]-c[0],d=l[1]-c[1],f=Math.hypot(u,d)||1;u/=f,d/=f,r.push([u,d]),i.push([-d,u]),(!t||s<n-1)&&(a+=Math.hypot(e[(s+1)%n][0]-e[s][0],e[(s+1)%n][1]-e[s][1]))}let s=a/(t?Math.max(1,n-1):n),c=[];for(let e=0;e<n;e++){let t=r[o(e-4)],n=r[o(e+4)],i=t[0]*n[1]-t[1]*n[0];c.push(Math.asin(I(i,-1,1))/(8*s))}let l=c.slice();for(let e=0;e<n;e++){let t=0;for(let n=-3;n<=3;n++)t+=c[o(e+n)];l[e]=t/7}return{pts:e,tan:r,nrm:i,kap:l,len:a,open:!!t}}function Cs(e,t){let n=e.TRACK_DEFS[t];if(n.pts)return n;n.key=t,n.ww=n.ww||3600,n.wh=n.wh||2600;let r=Ss(n.open?fs(n.ctrl):ds(n.ctrl),!!n.open);return n.pts=r.pts,n.tan=r.tan,n.nrm=r.nrm,n.kap=r.kap,n.len=r.len,n.br=(n.branches||[]).map(e=>Ss(fs(e),!0)),n.pad||(n.feat||=fe(e,n),n.elev===void 0&&(n.dem?n.elev=ve(e,n):(n.hm=n.hm?le(n.hm):null,n.elev=n.hm?ue(n):null))),n}function ws(e,t,n,r){if(t.pad){fi(e,t);let i=t.width/2-10+li(e,n,r);return{d:i,md:i,mi:0}}if(t.pts.length>1500){if(!t._qg){let e=new Map,n=(t,n)=>{let r=Math.floor(t[0]/250)+`,`+Math.floor(t[1]/250),i=e.get(r);i||e.set(r,i=[]),i.push(t[0],t[1],n)};t.pts.forEach((e,t)=>n(e,t)),(t.br||[]).forEach(e=>e.pts.forEach(e=>n(e,-1))),t._qg={g:e,C:250}}let{g:e,C:i}=t._qg,a=Math.floor(n/i),o=Math.floor(r/i),s=1e18,c=1e18,l=0;for(let t=0;t<=14;t++){for(let i=-t;i<=t;i++)for(let u=-t;u<=t;u++){if(Math.max(Math.abs(i),Math.abs(u))!==t)continue;let d=e.get(a+i+`,`+(o+u));if(d)for(let e=0;e<d.length;e+=3){let t=d[e]-n,i=d[e+1]-r,a=t*t+i*i;a<c&&(c=a),d[e+2]>=0&&a<s&&(s=a,l=d[e+2])}}let u=t*i*(t*i);if(s<u)return{d:Math.sqrt(c),md:Math.sqrt(s),mi:l}}}let i=1e18,a=0,o=t.pts;for(let e=0;e<o.length;e++){let t=o[e][0]-n,s=o[e][1]-r,c=t*t+s*s;c<i&&(i=c,a=e)}let s=i;if(t.br)for(let e of t.br){let t=e.pts;for(let e=0;e<t.length;e++){let i=t[e][0]-n,a=t[e][1]-r,o=i*i+a*a;o<s&&(s=o)}}return{d:Math.sqrt(s),md:Math.sqrt(i),mi:a}}function Ts(e){if(e.cum)return e.cum;let t=e.pts,n=t.length,r=new Float64Array(n+1);for(let i=1;i<=n;i++){let a=t[i-1],o=t[i%n];r[i]=r[i-1]+(e.open&&i===n?0:Math.hypot(o[0]-a[0],o[1]-a[1]))}return e.cum=r,e.clen=e.open?r[n-1]:r[n],r}function Es(e){let t=e.pts.length;return e.len/(e.open?t-1:t)}function ec(e,t){let n=e.pts.length;return e.open?I(t,0,n-1):(t%n+n)%n}function tc(e,t){let n=e.TRACK_DEFS[t];return n?n.tags?[].concat(n.tags):ci[t]?ci[t].split(` `):n.surf===`dirt`?[`off`]:n.theme===`touge`?[`race`,`drift`]:n.pad?[`drift`]:n.real?[`race`]:[`race`,`drift`]:[]}function nc(e,t){try{let n=tc(e,t);return n.includes(`off`)&&!n.includes(`race`)}catch{return!1}}function rc(e){e=e&&typeof e==`object`?e:{};let t={};return T[e.stripe]&&(t.stripe=e.stripe),/^#[0-9a-f]{6}$/i.test(e.sCol||``)&&(t.sCol=e.sCol.toLowerCase()),isFinite(+e.sW)&&e.sW!=null&&(t.sW=I(+e.sW,.5,1.8)),e.pin!=null&&(t.pin=!!e.pin),E[e.wStyle]&&(t.wStyle=e.wStyle),D[e.wFin]&&(t.wFin=e.wFin),e.rim!=null&&isFinite(+e.rim)&&(t.rim=I(+e.rim,14,26)),e.side!=null&&isFinite(+e.side)&&(t.side=I(+e.side,2,9)),isFinite(+e.wWid)&&e.wWid!=null&&(t.wWid=I(+e.wWid,.7,1.6)),w[e.tyre]&&(t.tyre=e.tyre),t}function ic(e,t){return t||=oc(e),Object.assign({},O,rc(t.look),rc((e.save.lookBy||{})[t.id]))}function ac(e,t,n){e.save.lookBy&&typeof e.save.lookBy==`object`||(e.save.lookBy={}),e.save.lookBy[t.id]=rc(Object.assign({},e.save.lookBy[t.id]||{},n))}var oc=e=>e.CARS[e.save.car]||e.CARS.mustang;function sc(e,t){return t===`mustang`?e.save.tune:e.save.tuneBy[t]||(e.save.tuneBy[t]={})}function cc(e,t,n){t===`mustang`?e.save.tune=n:e.save.tuneBy[t]=n}function lc(e,t){return(t||=oc(e)).id===`mustang`?e.save.color:e.save.colorBy[t.id]||t.color||`#b3090b`}function uc(e,t){t||=oc(e),_c(t);let n=Object.assign({},x.base,t.base||{},sc(e,t.id)||{}),r=e.save.up||{},i=e=>r[e]||0;S.forEach(e=>{let t=+n[e.k];n[e.k]=isFinite(t)?I(t,e.min,e.max):x.base[e.k]});let a=C[t.kind]||C.car;n.bodyK=a.k,n.bodyZ=a.z;let o=1900/I(+n.mass||1900,300,6e3),s=((+n.front||53)-53)/10;n.power*=o,n.brake*=Math.sqrt(o),n.yawResp*=o**.35,n.grip*=o**.08,n.oversteer=I(n.oversteer*(1-.35*s),0,1),n.stability*=Math.max(.2,1+.25*s),n.steerRate*=1-.08*s,n.rollK=I((+n.cgh||.5)/.5,.4,3);let c=w[ic(e,t).tyre]||w.sport;n.tyre=c,n.grip*=c.g,n.hbGrip*=c.hb,n.offroad=I(n.offroad+c.off,0,1),n.oversteer=I(n.oversteer*c.os,0,1),n.maxSpeed*=c.vs||1,n.smoke=c.smoke||1,n.dirtK=I(n.offroad+a.off,0,1),n.power*=1+.08*i(`engine`),n.maxSpeed*=1+.04*i(`engine`),n.grip*=1+.06*i(`tires`),n.stability*=1+.12*i(`susp`),n.yawResp*=1+.05*i(`susp`),n.steerRate*=1+.05*i(`steer`),n.boostMul=1.6+.15*i(`turbo`),n.boostRegen=8+4*i(`turbo`),n.scoreMul=1+.1*i(`kit`),n.drive=pc(e,t),n.drive===`awd`&&(n.power*=.96);let l=hc(e);n.yawResp*=o**.2/l**.6,n.rollK*=l**.5,n.wfeel=l,e.V4P.dragOn&&(n.grip=Math.max(n.grip*2.2,9),n.oversteer*=.15,n.stability=Math.max(n.stability*2,4),n.steerRate*=.6,n.hbGrip=Math.max(n.hbGrip,1.5));let u=gc(n.front,n.cgh),d=I((+n.bbias||u*100)/100,.4,.9);n.bbk=I(Math.min(u/d,(1-u)/(1-d)),.55,1),n.bbOver=I((u-d)/.15,-1,1),n.awdF=I((+n.awdF||50)/100,.1,.9),n.awdR=(1-n.awdF)/.5;let f=I(+n.ride||0,-40,100),p=I(+n.soft,0,1)-wc(t),m=Math.max(+n.cgh||.5,.3);return n.rollK*=I(1+f/1e3/m,.7,1.5)*(1+.9*p),n.cgh=m+f/1e3,n.grip*=f>0?1-4e-4*f:1-3e-4*f,n.grip*=1-.04*p,n.yawResp*=(1-.001*f)*(1-.2*p),n.bodyZ=I((n.bodyZ||.55)*(1-.3*p),.2,.9),n.dirtK=I((n.dirtK||0)+.002*f+.2*p,0,1),n.softD=p,nc(e,e.mode!==`menu`&&e.G&&e.G.track?e.G.track:e.save.track)&&(n.grip*=vc.offG,n.v48off=1,Cc(t)&&(n.grip*=.74,n.power*=.8,n.maxSpeed*=.9,n.dirtK=Math.min(n.dirtK,.65))),n}var dc=e=>{e.P=uc(e)};function fc(e){return{id:e.uid,name:e.name,author:e.author,desc:e.desc||`Imported car`+(e.author?` by `+e.author:``),color:e.color,kind:e.kind||`car`,drive:e.drive||`rwd`,look:e.look||{},h:e.dims.h,len:e.dims.len,wid:e.dims.wid,base:e.base,pkg:e,custom:!0}}function pc(e,t){t||={};let n=e.save.driveBy&&e.save.driveBy[t.id];if(n===`rwd`||n===`fwd`||n===`awd`)return n;let r=t.drive||t.pkg&&t.pkg.drive;return r===`fwd`||r===`awd`?r:`rwd`}function mc(e){let t=e.drive||e.pkg&&e.pkg.drive;return t===`fwd`||t===`awd`?t:`rwd`}function hc(e){let t=+e.save.opts.wfeel;return isFinite(t)&&t>0?I(t,1,1.8):1.3}function gc(e,t){return I((+e||53)/100+.17*((+t||.5)/.5),.5,.85)}function _c(e){if(!e)return;e.base===x.base&&(e.base=Object.assign({},x.base));let t=e.base||={},n=Object.assign({},x.base,t),r=e.pkg&&e.pkg.base;isFinite(+t.bbias)&&t.bbias!==null||(t.bbias=Math.round(gc(n.front,n.cgh)*100)),isFinite(+t.awdF)&&t.awdF!==null||(t.awdF=Math.round(I((+n.front||53)/100-.1,.3,.6)*100)),isFinite(+t.ride)&&t.ride!==null||(t.ride=0),!(r&&isFinite(+r.soft))&&!t._v48s&&(t.soft=wc(e)),t._v48s=1}var vc={kitCost:5e3,offG:.9,soft:{car:.3,suv:.55,truck:.65,open:.1}};function yc(e){return e&&e.kind||`car`}function bc(e){return yc(e)===`open`||/\b(F1|formula)\b/i.test(e&&e.name||``)}function xc(e){if(!e)return!1;let t=yc(e),n=Object.assign({},x.base,e.base||{});return(t===`truck`||t===`suv`)&&(+n.offroad||0)>=.5}function Sc(e,t){return!!t&&!bc(t)&&!xc(t)&&(!!e.botKit||!!(e.save.rally&&e.save.rally[t.id]))}function Cc(e){return!xc(e)}function wc(e){return vc.soft[yc(e)]??.3}var Tc=()=>({credits:500,track:`fair`,car:`mustang`,color:x.color,tune:{},tuneBy:{},colorBy:{},up:{},best:{},opts:{time:90,zoom:1,vol:.6,eng:1,skid:1,mute:!1,help:!0,cam:4,camV:4,res:1,touchMode:`auto`,steerMode:`stick`,tsize:1,tiltSens:1,tiltInv:!1,swap:!1,fs:!0}});function Ec(e){let t=Tc(),n=t.opts;e&&(Object.assign(t,e),t.opts=Object.assign(n,e.opts||{}));for(let e of[`custom`,`tune`,`tuneBy`,`colorBy`,`up`,`best`,`bestT`,`lookBy`])t[e]&&typeof t[e]==`object`||(t[e]={});return typeof t.car!=`string`&&(t.car=`mustang`),ei[t.padLayout]||(t.padLayout=`fig8`),t}function el(e){let t={env:e,save:Ec(e.save),mode:`menu`,G:null,P:null,TOUGE:e.touge,TRACK_DEFS:{...Tr(),...e.real,...e.touge.tracks},CARS:{mustang:{id:`mustang`,builtin:!0,name:x.name,author:`Built-in`,desc:x.desc,len:x.len,wid:x.wid,color:x.color,base:x.base}},SKID:{...ti},V37:{held:!1,charge:0,kick:0,kickS:0,thr:0},V4P:{cache:{},dragOn:!1},cam:{yaw:0,shake:0},lastHit:0,botKit:0};tl(t);let{save:n,TRACK_DEFS:r,CARS:i}=t;for(let e in n.custom)try{bs(t,e,n.custom[e])}catch{}r[n.track]||(n.track=`fair`);try{wn(t)}catch(e){A(t,e)}for(let e in i)_c(i[e]);return t.P=uc(t),t}function tl({TRACK_DEFS:e,SKID:t}){e.skid={name:`Skid Pad Practice`,desc:`A huge open practice pad with selectable layouts. Cones can be knocked over. No time limit.`,stars:1,width:240,theme:`city`,pad:!0,ww:5600,wh:3800,ctrl:[[t.x0+200,t.z0+200],[t.x1-200,t.z0+200],[t.x1-200,t.z1-200],[t.x0+200,t.z1-200]]},e.motorlandsp={name:`MotorLand SP`,desc:`Real place, real scale: the open asphalt drift and kart pad near Hachinohe, Aomori, with its course painted on. Pick a layout: full course, outer loop, long west, east infield or the open pad. No time limit.`,stars:1,width:240,theme:`ridge`,pad:!0,padKey:`ml`,rural:!0,real:`JP`,src:`OpenStreetMap: facility outline and raceway centre lines (© OpenStreetMap contributors, ODbL)`,ww:5871,wh:6069,ctrl:ri.mlfull.filter((e,t)=>t%8==0)};let n=[];for(let e=300;e<=8100;e+=60)n.push([e,800]);e.drag={name:`Drag Strip`,desc:`A dead-straight, two-lane strip: 1/4 mile plus a long shutdown area. Pick Drag strip under Mode to race it with the tree, timing slips and an opponent.`,stars:1,width:150,theme:`ddc`,ctrl:n,ww:8400,wh:1600,open:!0,surf:`asphalt`,dragStrip:!0};let r=vs(Er,{width:210,size:64,minR:170,smooth:3});r.ok&&(e.offroad=ys({name:`Badlands Off-Road Park`,desc:`EXPERIMENTAL. Dusty dirt loop with tabletop jumps, crests and whoops. Built for trucks and SUVs: soft suspension, a high off-road rating and off-road tyres all help. Air time adds to your chain.`,stars:2,width:210,theme:`dirt`},r)),Object.assign(e.offroad,{hm:pe(),desc:e.offroad.desc+` Rolling hills, too.`})}var nl=e=>e==null?e:JSON.parse(JSON.stringify(e)),rl={steer:0,throttle:0,brake:0,hand:!1,boost:!1,clutch:!1};function il({save:e,colliders:t={},tracks:n={},cars:r={},random:i=Math.random,onEvent:a=()=>{}}={}){let o=rl,s=!1,c=0,l=e=>Object.fromEntries(Object.entries(e||{}).map(([e,t])=>[e,{...t}])),u=el({save:nl(e),colliders:t,random:i,real:l(n.real),touge:{areas:n.touge?.areas||{},tracks:l(n.touge?.tracks)},input:()=>({...rl,...o}),now:()=>c*1e3,emit:(e,t)=>{(s||e===`error`)&&a(e,t)}});for(let e of Object.values(r))_c(u.CARS[e.uid]=fc(nl(e)));return s=!0,{start({car:e,track:t,mode:n}){if(!u.CARS[e])throw Error(`Unknown car: ${e}`);if(!u.TRACK_DEFS[t])throw Error(`Unknown track: ${t}`);let r=u.G;if(o=rl,u.mode=`menu`,Object.assign(u.save,{car:e,track:t}),hn(u).mode=n,dc(u),na(u),u.G===r||u.G.track!==u.save.track)throw Error(`${e} is not allowed on ${t}`)},step(e,t){o=t||rl,c+=e,u.mode===`play`&&mo(u,e)},shift:e=>it(u,e),reset:()=>ra(u),get state(){return u.G},get params(){return u.P},get lock(){return _a(u)},get mode(){return u.mode},get save(){return u.save},get track(){return u.G&&u.TRACK_DEFS[u.G.track]},get pad(){return u.SKID},get cam(){return u.cam}}}var al=Math.PI/180,ol=[{id:0,name:`CHASE`,dist:142,h:106,look:44,fov:60,pull:.06},{id:4,name:`CLOSE CHASE`,dist:58,h:22,look:38,fov:64,pull:.03,close:!0}];function sl(e,t,n,r){let{camera:i,time:a=0,random:o=Math.random}=n,s=!!i.close,c=(n.zoom||1)/I((t.len||52)/52,.8,2.2),l=t.a;t.sp>70&&(l+=R(Math.atan2(t.vy,t.vx)-t.a)*.55),e.yaw+=R(l-e.yaw)*Math.min(1,3.4*r);let u=(i.fov+I(t.sp/t.maxSpeed,0,1.2)*9+(t.boosting?6:0))*al;e.fov||=i.fov*al,e.fov+=(u-e.fov)*Math.min(1,4*r);let d=Math.cos(e.yaw),f=Math.sin(e.yaw),p=s?t.h||14:0,m=(i.dist+t.sp*i.pull)/c,h=(s?Math.max(i.h,p*1.45):i.h)/Math.sqrt(c),g=t.gh+(t.z-t.gh)*.75,_=[t.x-d*m,h+g,t.y-f*m],v=[t.x+d*i.look,(s?Math.max(7,p*.75):7)+g,t.y+f*i.look];return e.shake>.01&&(_[1]-=e.shake*6*Math.sin(a*50),e.shake*=Math.exp(-r*7)),t.boosting&&(_[0]+=(o()-.5)*1.6,_[1]+=(o()-.5)*1.2),{eye:_,target:v,fov:e.fov/al}}var cl=1e3,ll=1001,ul=1002,dl=1003,fl=1004,pl=1005,ml=1006,hl=1007,gl=1008,_l=1009,vl=1010,yl=1011,bl=1012,xl=1013,Sl=1014,Cl=1015,wl=1016,Tl=1017,El=1018,eu=1020,tu=35902,nu=35899,ru=1021,iu=1022,au=1023,ou=1026,su=1027,cu=1028,lu=1029,uu=1030,du=1031,fu=1033,pu=33776,mu=33777,hu=33778,gu=33779,_u=35840,vu=35841,yu=35842,bu=35843,xu=36196,Su=37492,Cu=37496,wu=37488,Tu=37489,Eu=37490,ed=37491,td=37808,nd=37809,rd=37810,id=37811,ad=37812,od=37813,sd=37814,cd=37815,ld=37816,ud=37817,dd=37818,fd=37819,pd=37820,md=37821,hd=36492,gd=36494,_d=36495,vd=36283,yd=36284,bd=36285,xd=36286,Sd=2300,Cd=2301,wd=2302,Td=2303,Ed=2400,ef=2401,tf=2402,nf=3200,rf=`srgb`,af=`srgb-linear`,of=`linear`,sf=`srgb`,cf=7680,lf=35044,uf=35048,df=2e3;function ff(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function pf(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function mf(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function hf(){let e=mf(`canvas`);return e.style.display=`block`,e}var gf={};function _f(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function vf(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function G(...e){e=vf(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function K(...e){e=vf(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function yf(...e){let t=e.join(` `);t in gf||(gf[t]=!0,G(...e))}function bf(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var xf={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Sf=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Cf=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),wf=Math.PI/180,Tf=180/Math.PI;function Ef(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Cf[e&255]+Cf[e>>8&255]+Cf[e>>16&255]+Cf[e>>24&255]+`-`+Cf[t&255]+Cf[t>>8&255]+`-`+Cf[t>>16&15|64]+Cf[t>>24&255]+`-`+Cf[n&63|128]+Cf[n>>8&255]+`-`+Cf[n>>16&255]+Cf[n>>24&255]+Cf[r&255]+Cf[r>>8&255]+Cf[r>>16&255]+Cf[r>>24&255]).toLowerCase()}function q(e,t,n){return Math.max(t,Math.min(n,e))}function ep(e,t){return(e%t+t)%t}function tp(e,t,n){return(1-n)*e+n*t}function np(e){return 2**Math.floor(Math.log2(e))}function rp(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ip(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=rp(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ap(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=rp(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var J=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=q(this.x,e.x,t.x),this.y=q(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=q(this.x,e,t),this.y=q(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(q(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(q(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},op=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:G(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(q(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Y=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(cp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(cp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=q(this.x,e.x,t.x),this.y=q(this.y,e.y,t.y),this.z=q(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=q(this.x,e,t),this.y=q(this.y,e,t),this.z=q(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(q(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return sp.copy(this).projectOnVector(e),this.sub(sp)}reflect(e){return this.sub(sp.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(q(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},sp=new Y,cp=new op,X=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return yf(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(lp.makeScale(e,t)),this}rotate(e){return yf(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(lp.makeRotation(-e)),this}translate(e,t){return yf(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(lp.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},lp=new X,up=new X().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),dp=new X().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),fp=function(){let e={enabled:!0,workingColorSpace:af,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=pp(e.r),e.g=pp(e.g),e.b=pp(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=mp(e.r),e.g=mp(e.g),e.b=mp(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?of:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[af]:{primaries:t,whitePoint:r,transfer:of,toXYZ:up,fromXYZ:dp,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:rf},outputColorSpaceConfig:{drawingBufferColorSpace:rf}},[rf]:{primaries:t,whitePoint:r,transfer:sf,toXYZ:up,fromXYZ:dp,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:rf}}}),e}();function pp(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function mp(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var hp,gp=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{hp===void 0&&(hp=mf(`canvas`)),hp.width=e.width,hp.height=e.height;let t=hp.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=hp}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=mf(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=pp(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(pp(t[e]/255)*255):t[e]=pp(t[e]);return{data:t,width:e.width,height:e.height}}return G(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},_p=0,vp=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=Ef(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(yp(r[t].image)):e.push(yp(r[t]))}else e=yp(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function yp(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?gp.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(G(`Texture: Unable to serialize Texture.`),{})}var bp=0,xp=new Y,Sp=class e extends Sf{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=ll,i=ll,a=ml,o=gl,s=au,c=_l,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bp++}),this.uuid=Ef(),this.name=``,this.source=new vp(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new X,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(xp).x}get height(){return this.source.getSize(xp).y}get depth(){return this.source.getSize(xp).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){G(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?G(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case cl:e.x-=Math.floor(e.x);break;case ll:e.x=e.x<0?0:1;break;case ul:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case cl:e.y-=Math.floor(e.y);break;case ll:e.y=e.y<0?0:1;break;case ul:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sp.DEFAULT_IMAGE=null,Sp.DEFAULT_MAPPING=300,Sp.DEFAULT_ANISOTROPY=1;var Cp=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=q(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=q(this.x,e.x,t.x),this.y=q(this.y,e.y,t.y),this.z=q(this.z,e.z,t.z),this.w=q(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=q(this.x,e,t),this.y=q(this.y,e,t),this.z=q(this.z,e,t),this.w=q(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(q(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wp=class extends Sf{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ml,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Cp(0,0,e,t),this.scissorTest=!1,this.viewport=new Cp(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Sp({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ml,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new vp(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Tp=class extends wp{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ep=class extends Sp{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=dl,this.minFilter=dl,this.wrapR=ll,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},em=class extends Sp{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=dl,this.minFilter=dl,this.wrapR=ll,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},tm=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/nm.setFromMatrixColumn(e,0).length(),i=1/nm.setFromMatrixColumn(e,1).length(),a=1/nm.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(im,e,am)}lookAt(e,t,n){let r=this.elements;return cm.subVectors(e,t),cm.lengthSq()===0&&(cm.z=1),cm.normalize(),om.crossVectors(n,cm),om.lengthSq()===0&&(Math.abs(n.z)===1?cm.x+=1e-4:cm.z+=1e-4,cm.normalize(),om.crossVectors(n,cm)),om.normalize(),sm.crossVectors(cm,om),r[0]=om.x,r[4]=sm.x,r[8]=cm.x,r[1]=om.y,r[5]=sm.y,r[9]=cm.y,r[2]=om.z,r[6]=sm.z,r[10]=cm.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=nm.set(r[0],r[1],r[2]).length(),o=nm.set(r[4],r[5],r[6]).length(),s=nm.set(r[8],r[9],r[10]).length();i<0&&(a=-a),rm.copy(this);let c=1/a,l=1/o,u=1/s;return rm.elements[0]*=c,rm.elements[1]*=c,rm.elements[2]*=c,rm.elements[4]*=l,rm.elements[5]*=l,rm.elements[6]*=l,rm.elements[8]*=u,rm.elements[9]*=u,rm.elements[10]*=u,t.setFromRotationMatrix(rm),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=df,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=df,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},nm=new Y,rm=new tm,im=new Y(0,0,0),am=new Y(1,1,1),om=new Y,sm=new Y,cm=new Y,lm=new tm,um=new op,dm=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(q(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-q(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(q(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-q(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(q(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-q(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:G(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return lm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(lm,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return um.setFromEuler(this),this.setFromQuaternion(um,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dm.DEFAULT_ORDER=`XYZ`;var fm=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},pm=0,mm=new Y,hm=new op,gm=new tm,_m=new Y,vm=new Y,ym=new Y,bm=new op,xm=new Y(1,0,0),Sm=new Y(0,1,0),Cm=new Y(0,0,1),wm={type:`added`},Tm={type:`removed`},Em={type:`childadded`,child:null},eh={type:`childremoved`,child:null},th=!0,nh=!0,rh=class e extends Sf{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=Ef(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new Y,n=new dm,r=new op,i=new Y(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new tm},normalMatrix:{value:new X}}),this.matrix=new tm,this.matrixWorld=new tm,this.matrixAutoUpdate=th,this.matrixWorldAutoUpdate=nh,this.matrixWorldNeedsUpdate=!1,this.layers=new fm,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return hm.setFromAxisAngle(e,t),this.quaternion.multiply(hm),this}rotateOnWorldAxis(e,t){return hm.setFromAxisAngle(e,t),this.quaternion.premultiply(hm),this}rotateX(e){return this.rotateOnAxis(xm,e)}rotateY(e){return this.rotateOnAxis(Sm,e)}rotateZ(e){return this.rotateOnAxis(Cm,e)}translateOnAxis(e,t){return mm.copy(e).applyQuaternion(this.quaternion),this.position.add(mm.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xm,e)}translateY(e){return this.translateOnAxis(Sm,e)}translateZ(e){return this.translateOnAxis(Cm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gm.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_m.copy(e):_m.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vm.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gm.lookAt(vm,_m,this.up):gm.lookAt(_m,vm,this.up),this.quaternion.setFromRotationMatrix(gm),r&&(gm.extractRotation(r.matrixWorld),hm.setFromRotationMatrix(gm),this.quaternion.premultiply(hm.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(K(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wm),Em.child=e,this.dispatchEvent(Em),Em.child=null):K(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tm),eh.child=e,this.dispatchEvent(eh),eh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gm.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gm.multiply(e.parent.matrixWorld)),e.applyMatrix4(gm),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wm),Em.child=e,this.dispatchEvent(Em),Em.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vm,e,ym),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vm,bm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return yf(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),th}static set DEFAULT_MATRIX_AUTO_UPDATE(e){yf(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),th=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return yf(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),nh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){yf(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),nh=e}};rh.DEFAULT_UP=new Y(0,1,0);var ih=class extends rh{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ah={type:`move`},oh=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ih,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ih,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ih,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ah)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ih;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},sh={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ch={h:0,s:0,l:0},lh={h:0,s:0,l:0};function uh(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Z=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rf){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,fp.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=fp.workingColorSpace){return this.r=e,this.g=t,this.b=n,fp.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=fp.workingColorSpace){if(e=ep(e,1),t=q(t,0,1),n=q(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=uh(i,r,e+1/3),this.g=uh(i,r,e),this.b=uh(i,r,e-1/3)}return fp.colorSpaceToWorking(this,r),this}setStyle(e,t=rf){function n(t){t!==void 0&&parseFloat(t)<1&&G(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:G(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);G(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rf){let n=sh[e.toLowerCase()];return n===void 0?G(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=pp(e.r),this.g=pp(e.g),this.b=pp(e.b),this}copyLinearToSRGB(e){return this.r=mp(e.r),this.g=mp(e.g),this.b=mp(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rf){return fp.workingToColorSpace(dh.copy(this),e),Math.round(q(dh.r*255,0,255))*65536+Math.round(q(dh.g*255,0,255))*256+Math.round(q(dh.b*255,0,255))}getHexString(e=rf){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=fp.workingColorSpace){fp.workingToColorSpace(dh.copy(this),t);let n=dh.r,r=dh.g,i=dh.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=fp.workingColorSpace){return fp.workingToColorSpace(dh.copy(this),t),e.r=dh.r,e.g=dh.g,e.b=dh.b,e}getStyle(e=rf){fp.workingToColorSpace(dh.copy(this),e);let t=dh.r,n=dh.g,r=dh.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ch),this.setHSL(ch.h+e,ch.s+t,ch.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ch),e.getHSL(lh),ch.s===0&&(ch.h=lh.h),lh.s===0&&(lh.h=ch.h);let n=tp(ch.h,lh.h,t),r=tp(ch.s,lh.s,t),i=tp(ch.l,lh.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},dh=new Z;Z.NAMES=sh;var fh=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new Z(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},ph=class extends rh{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dm,this.environmentIntensity=1,this.environmentRotation=new dm,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},mh=new Y,hh=new Y,gh=new Y,_h=new Y,vh=new Y,yh=new Y,bh=new Y,xh=new Y,Sh=new Y,Ch=new Y,wh=new Cp,Th=new Cp,Eh=new Cp,eg=class e{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),mh.subVectors(e,t),r.cross(mh);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){mh.subVectors(r,t),hh.subVectors(n,t),gh.subVectors(e,t);let a=mh.dot(mh),o=mh.dot(hh),s=mh.dot(gh),c=hh.dot(hh),l=hh.dot(gh),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_h)!==null&&_h.x>=0&&_h.y>=0&&_h.x+_h.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,_h)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,_h.x),s.addScaledVector(a,_h.y),s.addScaledVector(o,_h.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return wh.setScalar(0),Th.setScalar(0),Eh.setScalar(0),wh.fromBufferAttribute(e,t),Th.fromBufferAttribute(e,n),Eh.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(wh,i.x),a.addScaledVector(Th,i.y),a.addScaledVector(Eh,i.z),a}static isFrontFacing(e,t,n,r){return mh.subVectors(n,t),hh.subVectors(e,t),mh.cross(hh).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mh.subVectors(this.c,this.b),hh.subVectors(this.a,this.b),mh.cross(hh).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;vh.subVectors(r,n),yh.subVectors(i,n),xh.subVectors(e,n);let s=vh.dot(xh),c=yh.dot(xh);if(s<=0&&c<=0)return t.copy(n);Sh.subVectors(e,r);let l=vh.dot(Sh),u=yh.dot(Sh);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(vh,a);Ch.subVectors(e,i);let f=vh.dot(Ch),p=yh.dot(Ch);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(yh,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return bh.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(bh,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(vh,a).addScaledVector(yh,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},tg=class{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(rg.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(rg.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=rg.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,rg):rg.fromBufferAttribute(r,t),rg.applyMatrix4(e.matrixWorld),this.expandByPoint(rg);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ig.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ig.copy(e.boundingBox)),ig.applyMatrix4(e.matrixWorld),this.union(ig)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,rg),rg.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(dg),fg.subVectors(this.max,dg),ag.subVectors(e.a,dg),og.subVectors(e.b,dg),sg.subVectors(e.c,dg),!gg(hg,ag,og,sg,fg)))return!1;cg.subVectors(og,ag),lg.subVectors(sg,og),ug.subVectors(ag,sg);let t=[0,-cg.z,cg.y,0,-lg.z,lg.y,0,-ug.z,ug.y,cg.z,0,-cg.x,lg.z,0,-lg.x,ug.z,0,-ug.x,-cg.y,cg.x,0,-lg.y,lg.x,0,-ug.y,ug.x,0];return gg(t,ag,og,sg,fg)?(pg.crossVectors(cg,lg),t=[pg.x,pg.y,pg.z],gg(t,ag,og,sg,fg)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,rg).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(rg).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ng[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ng[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ng[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ng[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ng[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ng[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ng[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ng[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ng)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ng=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],rg=new Y,ig=new tg,ag=new Y,og=new Y,sg=new Y,cg=new Y,lg=new Y,ug=new Y,dg=new Y,fg=new Y,pg=new Y,mg=new Y,hg=[1,0,0,0,1,0,0,0,1];function gg(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){mg.fromArray(e,a);let o=i.x*Math.abs(mg.x)+i.y*Math.abs(mg.y)+i.z*Math.abs(mg.z),s=t.dot(mg),c=n.dot(mg),l=r.dot(mg);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var _g=new Y,vg=new J,yg=0,bg=class extends Sf{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yg++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=lf,this.updateRanges=[],this.gpuType=Cl,this.version=0,this._normalizationScale=e===void 0?void 0:rp(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vg.fromBufferAttribute(this,t),vg.applyMatrix3(e),this.setXY(t,vg.x,vg.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_g.fromBufferAttribute(this,t),_g.applyMatrix3(e),this.setXYZ(t,_g.x,_g.y,_g.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_g.fromBufferAttribute(this,t),_g.applyMatrix4(e),this.setXYZ(t,_g.x,_g.y,_g.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_g.fromBufferAttribute(this,t),_g.applyNormalMatrix(e),this.setXYZ(t,_g.x,_g.y,_g.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_g.fromBufferAttribute(this,t),_g.transformDirection(e),this.setXYZ(t,_g.x,_g.y,_g.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ip(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ap(e,this.array):Math.round(e*t)}},xg=class extends bg{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Sg=class extends bg{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Cg=class extends bg{constructor(e,t,n){super(new Float32Array(e),t,n)}},wg=new tg,Tg=new Y,Eg=new Y,e_=class{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?wg.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Tg.subVectors(e,this.center);let t=Tg.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Tg,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Eg.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Tg.copy(e.center).add(Eg)),this.expandByPoint(Tg.copy(e.center).sub(Eg))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},t_=0,n_=new tm,r_=new rh,i_=new Y,a_=new tg,o_=new tg,s_=new Y,c_=new Y,l_=new Y,u_=class e extends Sf{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:t_++}),this.uuid=Ef(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ff(e)?Sg:xg)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new X().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return n_.makeRotationFromQuaternion(e),this.applyMatrix4(n_),this}rotateX(e){return n_.makeRotationX(e),this.applyMatrix4(n_),this}rotateY(e){return n_.makeRotationY(e),this.applyMatrix4(n_),this}rotateZ(e){return n_.makeRotationZ(e),this.applyMatrix4(n_),this}translate(e,t,n){return n_.makeTranslation(e,t,n),this.applyMatrix4(n_),this}scale(e,t,n){return n_.makeScale(e,t,n),this.applyMatrix4(n_),this}lookAt(e){return r_.lookAt(e),r_.updateMatrix(),this.applyMatrix4(r_.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(i_).negate(),this.translate(i_.x,i_.y,i_.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Cg(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&G(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tg);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)K(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];a_.setFromBufferAttribute(n),this.morphTargetsRelative?(c_.addVectors(this.boundingBox.min,a_.min),l_.addVectors(this.boundingBox.max,a_.max),this.boundingBox.expandByPoint(c_),this.boundingBox.expandByPoint(l_)):(this.boundingBox.expandByPoint(a_.min),this.boundingBox.expandByPoint(a_.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&K(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new e_);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)K(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new Y,1/0);else if(e){let n=this.boundingSphere.center;if(a_.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];o_.setFromBufferAttribute(n),this.morphTargetsRelative?(c_.addVectors(a_.min,o_.min),l_.addVectors(a_.max,o_.max),a_.expandByPoint(c_),a_.expandByPoint(l_)):(a_.expandByPoint(o_.min),a_.expandByPoint(o_.max))}a_.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)s_.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(s_));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)s_.fromBufferAttribute(a,t),o&&(i_.fromBufferAttribute(e,t),s_.add(i_)),r=Math.max(r,n.distanceToSquared(s_))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&K(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){K(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new bg(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new Y,s[e]=new Y;let l=new Y,u=new Y,d=new Y,f=new J,p=new J,m=new J,h=new Y,g=new Y;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new Y,b=new Y,x=new Y,S=new Y;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new bg(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new Y,i=new Y,a=new Y,o=new Y,s=new Y,c=new Y,l=new Y,u=new Y;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)s_.fromBufferAttribute(e,t),s_.normalize(),e.setXYZ(t,s_.x,s_.y,s_.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new bg(a,r,i)}if(this.index===null)return G(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},d_=new Y,f_=new Y,p_=new X,m_=class{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=d_.subVectors(n,t).cross(f_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(d_),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||p_.getNormalMatrix(e),r=this.coplanarPoint(d_).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},h_=0,g_=class extends Sf{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:h_++}),this.uuid=Ef(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Z(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cf,this.stencilZFail=cf,this.stencilZPass=cf,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){G(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?G(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Z().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new m_().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new J().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new J().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},__=new Y,v_=new Y,y_=new Y,b_=new Y,x_=class{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,__)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=__.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(__.copy(this.origin).addScaledVector(this.direction,t),__.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){v_.copy(e).add(t).multiplyScalar(.5),y_.copy(t).sub(e).normalize(),b_.copy(this.origin).sub(v_);let i=e.distanceTo(t)*.5,a=-this.direction.dot(y_),o=b_.dot(this.direction),s=-b_.dot(y_),c=b_.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(v_).addScaledVector(y_,d),f}intersectSphere(e,t){if(e.radius<0)return null;__.subVectors(e.center,this.origin);let n=__.dot(this.direction),r=__.dot(__)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,__)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,L=T-P*D,R=E-F*D,ee=O-P*A,te=k-F*A,ne=j-P*N,z=M-F*N,re=ne*te-z*ee,ie=L*z-R*ne,ae=ee*R-te*L;if(r){if(re<0||ie<0||ae<0)return null}else if((re<0||ie<0||ae<0)&&(re>0||ie>0||ae>0))return null;let oe=re+ie+ae;if(oe===0)return null;let se=I*(re*D+ie*A+ae*N);return(oe>0?se<0:se>0)?null:this.at(se/oe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},S_=class extends g_{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Z(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dm,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},C_=new tm,w_=new x_,T_=new e_,E_=new Y,e1=new Y,t1=new Y,n1=new Y,r1=new Y,i1=new Y,a1=new Y,o1=new J,s1=new J,c1=new J,l1=new Cp,u1=new Cp,d1=new Y,f1=new Y,p1=class extends rh{constructor(e=new u_,t=new S_){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){u1.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(l1.fromBufferAttribute(a[e],t),o?u1.addScaledVector(l1,r):u1.addScaledVector(l1.sub(n),r))}n.add(u1)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),T_.copy(n.boundingSphere),T_.applyMatrix4(i),w_.copy(e.ray).recast(e.near),T_.containsPoint(w_.origin)===!1&&(w_.intersectSphere(T_,E_)===null||w_.origin.distanceToSquared(E_)>(e.far-e.near)**2)||(C_.copy(i).invert(),w_.copy(e.ray).applyMatrix4(C_),(n.boundingBox===null||w_.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,w_)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=h1(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=h1(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=h1(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=h1(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function m1(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;f1.copy(s),f1.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(f1);return c<n.near||c>n.far?null:{distance:c,point:f1.clone(),object:e}}function h1(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,e1),e.getVertexAttribute(`position`,c,t1),e.getVertexAttribute(`position`,l,n1);let u=m1(e,t,n,r,e1,t1,n1,d1);if(u){let t=new Y;eg.getBarycoord(d1,e1,t1,n1,t),i&&(e.getVertexAttribute(`uv`,s,o1),e.getVertexAttribute(`uv`,c,s1),e.getVertexAttribute(`uv`,l,c1),u.uv=new J().addScaledVector(o1,t.x).addScaledVector(s1,t.y).addScaledVector(c1,t.z)),a&&(e.getVertexAttribute(`uv1`,s,o1),e.getVertexAttribute(`uv1`,c,s1),e.getVertexAttribute(`uv1`,l,c1),u.uv1=new J().addScaledVector(o1,t.x).addScaledVector(s1,t.y).addScaledVector(c1,t.z)),o&&(e.getVertexAttribute(`normal`,s,r1),e.getVertexAttribute(`normal`,c,i1),e.getVertexAttribute(`normal`,l,a1),u.normal=new Y().addScaledVector(r1,t.x).addScaledVector(i1,t.y).addScaledVector(a1,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new Y,materialIndex:0};eg.getNormal(e1,t1,n1,n.normal),u.face=n,u.barycoord=t}return u}var g1=class extends Sp{constructor(e=null,t=1,n=1,r,i,a,o,s,c=dl,l=dl,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},_1=class extends bg{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},v1=new tm,y1=new tm,b1=[],x1=new tg,S1=new tm,C1=new p1,w1=new e_,T1=class extends p1{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new _1(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,S1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new tg),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,v1),x1.copy(e.boundingBox).applyMatrix4(v1),this.boundingBox.union(x1)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new e_),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,v1),w1.copy(e.boundingSphere).applyMatrix4(v1),this.boundingSphere.union(w1)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(C1.geometry=this.geometry,C1.material=this.material,C1.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),w1.copy(this.boundingSphere),w1.applyMatrix4(n),e.ray.intersectsSphere(w1)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,v1),y1.multiplyMatrices(n,v1),C1.matrixWorld=y1,C1.raycast(e,b1);for(let e=0,n=b1.length;e<n;e++){let n=b1[e];n.instanceId=i,n.object=this,t.push(n)}b1.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new _1(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new g1(new Float32Array(r*this.count),r,this.count,cu,Cl));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},E1=new e_,e0=new J(.5,.5),t0=new Y,n0=class{constructor(e=new m_,t=new m_,n=new m_,r=new m_,i=new m_,a=new m_){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=df,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),E1.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),E1.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(E1)}intersectsSprite(e){return E1.center.set(0,0,0),E1.radius=.7071067811865476+e0.distanceTo(e.center),E1.applyMatrix4(e.matrixWorld),this.intersectsSphere(E1)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(t0.x=r.normal.x>0?e.max.x:e.min.x,t0.y=r.normal.y>0?e.max.y:e.min.y,t0.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(t0)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},r0=new tm,i0=class e{constructor(){this.coordinateSystem=df,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];r0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new n0),n[e].setFromProjectionMatrix(r0,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new n0),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},a0=class extends Sp{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},o0=class extends Sp{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},s0=class extends Sp{constructor(e,t,n=Sl,r,i,a,o=dl,s=dl,c,l=ou,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new vp(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},c0=class extends s0{constructor(e,t=Sl,n=301,r,i,a=dl,o=dl,s,c=ou){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},l0=class extends Sp{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},u0=class e extends u_{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Cg(c,3)),this.setAttribute(`normal`,new Cg(l,3)),this.setAttribute(`uv`,new Cg(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new Y;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},d0=class e extends u_{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new Y,_=new Y,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new Cg(u,3)),this.setAttribute(`normal`,new Cg(d,3)),this.setAttribute(`uv`,new Cg(f,2));function _(n){let i=p,a=new J,m=new Y,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},f0=class e extends u_{constructor(e=[new J(0,-.5),new J(.5,0),new J(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=q(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new Y,d=new J,f=new Y,p=new Y,m=new Y,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new Cg(a,3)),this.setAttribute(`uv`,new Cg(o,2)),this.setAttribute(`normal`,new Cg(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},p0=class e extends u_{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Cg(p,3)),this.setAttribute(`normal`,new Cg(m,3)),this.setAttribute(`uv`,new Cg(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},m0=class e extends u_{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new Y,d=new Y,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Cg(p,3)),this.setAttribute(`normal`,new Cg(m,3)),this.setAttribute(`uv`,new Cg(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function h0(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(_0(i))i.isRenderTargetTexture?(G(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(_0(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function g0(e){let t={};for(let n=0;n<e.length;n++){let r=h0(e[n]);for(let e in r)t[e]=r[e]}return t}function _0(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function v0(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function y0(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:fp.workingColorSpace}var b0={clone:h0,merge:g0},x0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,S0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,C0=class extends g_{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=x0,this.fragmentShader=S0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=h0(e.uniforms),this.uniformsGroups=v0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Z().setHex(r.value);break;case`v2`:this.uniforms[n].value=new J().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Cp().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new X().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new tm().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},w0=class extends C0{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},T0=class extends g_{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Z(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Z(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dm,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},E0=class extends T0{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Z(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Z(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Z(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return q(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return yf(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){yf(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},ev=class extends g_{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=nf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},tv=class extends g_{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function nv(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function rv(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var iv=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},av=class extends iv{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ed,endingEnd:Ed}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ef:i=e,o=2*t-n;break;case tf:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ef:a=e,s=2*n-t;break;case tf:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ov=class extends iv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},sv=class extends iv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},cv=class extends iv{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=dv(n,t,g,y,r);i[p]=lv(x,o,_,b,m)}return i}};function lv(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function uv(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function dv(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=lv(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=uv(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var fv=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=nv(t,this.TimeBufferType),this.values=nv(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:nv(e.times,Array),values:nv(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),rv(e.settings)&&(n.settings={inTangents:nv(e.settings.inTangents,Array),outTangents:nv(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new sv(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ov(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new av(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new cv(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Sd:t=this.InterpolantFactoryMethodDiscrete;break;case Cd:t=this.InterpolantFactoryMethodLinear;break;case wd:t=this.InterpolantFactoryMethodSmooth;break;case Td:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return G(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sd;case this.InterpolantFactoryMethodLinear:return Cd;case this.InterpolantFactoryMethodSmooth:return wd;case this.InterpolantFactoryMethodBezier:return Td}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;rv(this.settings)&&(pv(this.settings.inTangents,e),pv(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;rv(this.settings)&&(mv(this.settings.inTangents,e),mv(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(K(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(K(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){K(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){K(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&pf(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){K(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===wd,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,rv(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function pv(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function mv(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}fv.prototype.ValueTypeName=``,fv.prototype.TimeBufferType=Float32Array,fv.prototype.ValueBufferType=Float32Array,fv.prototype.DefaultInterpolation=Cd;var hv=class extends fv{constructor(e,t,n){super(e,t,n)}};hv.prototype.ValueTypeName=`bool`,hv.prototype.ValueBufferType=Array,hv.prototype.DefaultInterpolation=Sd,hv.prototype.InterpolantFactoryMethodLinear=void 0,hv.prototype.InterpolantFactoryMethodSmooth=void 0;var gv=class extends fv{constructor(e,t,n,r){super(e,t,n,r)}};gv.prototype.ValueTypeName=`color`;var _v=class extends fv{constructor(e,t,n,r){super(e,t,n,r)}};_v.prototype.ValueTypeName=`number`;var vv=class extends iv{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)op.slerpFlat(i,0,a,c-o,a,c,s);return i}},yv=class extends fv{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new vv(this.times,this.values,this.getValueSize(),e)}};yv.prototype.ValueTypeName=`quaternion`,yv.prototype.InterpolantFactoryMethodSmooth=void 0;var bv=class extends fv{constructor(e,t,n){super(e,t,n)}};bv.prototype.ValueTypeName=`string`,bv.prototype.ValueBufferType=Array,bv.prototype.DefaultInterpolation=Sd,bv.prototype.InterpolantFactoryMethodLinear=void 0,bv.prototype.InterpolantFactoryMethodSmooth=void 0;var xv=class extends fv{constructor(e,t,n,r){super(e,t,n,r)}};xv.prototype.ValueTypeName=`vector`;var Sv=class extends rh{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Z(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Cv=class extends Sv{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(rh.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Z(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},wv=new tm,Tv=new Y,Ev=new Y,ey=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.mapType=_l,this.map=null,this.mapPass=null,this.matrix=new tm,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new n0,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new Cp(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Tv.setFromMatrixPosition(e.matrixWorld),t.position.copy(Tv),Ev.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ev),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){wv.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(wv,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(wv)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ty=new Y,ny=new op,ry=new Y,iy=class extends rh{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new tm,this.projectionMatrix=new tm,this.projectionMatrixInverse=new tm,this.coordinateSystem=df,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ty,ny,ry),ry.x===1&&ry.y===1&&ry.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ty,ny,ry.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ty,ny,ry),ry.x===1&&ry.y===1&&ry.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ty,ny,ry.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},ay=new Y,oy=new J,sy=new J,cy=class extends iy{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Tf*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(wf*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Tf*2*Math.atan(Math.tan(wf*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ay.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ay.x,ay.y).multiplyScalar(-e/ay.z),ay.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ay.x,ay.y).multiplyScalar(-e/ay.z)}getViewSize(e,t){return this.getViewBounds(e,oy,sy),t.subVectors(sy,oy)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(wf*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ly=class extends iy{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},uy=class extends ey{constructor(){super(new ly(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},dy=class extends Sv{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(rh.DEFAULT_UP),this.updateMatrix(),this.target=new rh,this.shadow=new uy}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},fy=class extends u_{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},py=-90,my=1,hy=class extends rh{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new cy(py,my,e,t);r.layers=this.layers,this.add(r);let i=new cy(py,my,e,t);i.layers=this.layers,this.add(i);let a=new cy(py,my,e,t);a.layers=this.layers,this.add(a);let o=new cy(py,my,e,t);o.layers=this.layers,this.add(o);let s=new cy(py,my,e,t);s.layers=this.layers,this.add(s);let c=new cy(py,my,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},gy=class extends cy{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},_y=RegExp(`[\\[\\]\\.:\\/]`,`g`),vy=`[^\\[\\]\\.:\\/]`,yy=`((?:WC+[\\/:])*)`.replace(`WC`,vy),by=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,vy),xy=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,vy),Sy=RegExp(`^`+yy+`([^\\[\\]:\\/]+)?`+by+xy+`$`),Cy=[`material`,`materials`,`bones`,`map`],wy=[`__proto__`,`constructor`,`prototype`],Ty=class{constructor(e,t,n){let r=n||Ey.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ey=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(_y,``)}static parseTrackName(e){let t=Sy.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Cy.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){G(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(wy.includes(r)||wy.includes(n.objectIndex)||wy.includes(i)||wy.includes(a)){K(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){K(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){K(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){K(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){K(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){K(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){K(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){K(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){K(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){K(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){K(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){K(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ey.Composite=Ty,Ey.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ey.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ey.prototype.GetterByBindingType=[Ey.prototype._getValue_direct,Ey.prototype._getValue_array,Ey.prototype._getValue_arrayElement,Ey.prototype._getValue_toArray],Ey.prototype.SetterByBindingTypeAndVersioning=[[Ey.prototype._setValue_direct,Ey.prototype._setValue_direct_setNeedsUpdate,Ey.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ey.prototype._setValue_array,Ey.prototype._setValue_array_setNeedsUpdate,Ey.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ey.prototype._setValue_arrayElement,Ey.prototype._setValue_arrayElement_setNeedsUpdate,Ey.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ey.prototype._setValue_fromArray,Ey.prototype._setValue_fromArray_setNeedsUpdate,Ey.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function e2(e,t,n,r){let i=t2(r);switch(n){case ru:return e*t;case cu:case lu:return e*t/i.components*i.byteLength;case uu:case du:return e*t*2/i.components*i.byteLength;case iu:return e*t*3/i.components*i.byteLength;case au:case fu:return e*t*4/i.components*i.byteLength;case pu:case mu:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case hu:case gu:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case vu:case bu:return Math.max(e,16)*Math.max(t,8)/4;case _u:case yu:return Math.max(e,8)*Math.max(t,8)/2;case xu:case Su:case wu:case Tu:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Cu:case Eu:case ed:case td:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case nd:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case rd:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case id:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ad:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case od:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case sd:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case cd:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ld:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ud:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case dd:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case fd:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case pd:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case md:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case hd:case gd:case _d:return Math.ceil(e/4)*Math.ceil(t/4)*16;case vd:case yd:return Math.ceil(e/4)*Math.ceil(t/4)*8;case bd:case xd:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function t2(e){switch(e){case _l:case vl:return{byteLength:1,components:1};case bl:case yl:case wl:return{byteLength:2,components:1};case Tl:case El:return{byteLength:2,components:4};case Sl:case xl:case Cl:return{byteLength:4,components:1};case tu:case nu:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?G(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function n2(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function r2(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},i2=class extends Tp{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new a0(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new u0(5,5,5),i=new C0({name:`CubemapFromEquirect`,uniforms:h0(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new p1(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ml),new hy(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},a2=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new hy(1,10,null),this._boxMesh=new p1(new u0(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=l2(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=c2(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=l2(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=c2(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function o2(e,t,n){return new i2(e,{minFilter:gl,generateMipmaps:t,type:wl,colorSpace:af,depthBuffer:n})}function s2(e,t,n){return new C0({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function c2(e){return s2(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function l2(e){return s2(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var u2=256,d2=256,f2=512,p2=class{constructor(e){this._cubeMapGenerator=new a2(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(np(6/i),16),u2),o=Math.min(2*a,d2),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=o2(a,!1,!1),n.texture.minFilter=ml);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=m2());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(np(n),d2),f2);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=o2(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function m2(){return s2(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var $={common:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new X}},envmap:{envMap:{value:null},envMapRotation:{value:new X},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new X}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new X}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new X},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new X},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new X},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new X}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new X}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new X}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Z(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0},uvTransform:{value:new X}},sprite:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}}},h2={basic:{uniforms:g0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:g0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:g0([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},specular:{value:new Z(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:g0([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new Z(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:g0([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new Z(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:g0([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:g0([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:g0([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:g0([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:g0([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:g0([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new X},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new X}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:g0([$.common,$.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:g0([$.lights,$.fog,{color:{value:new Z(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};h2.physical={uniforms:g0([h2.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new X},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new X},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new X},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new X},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new X},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new X},sheen:{value:0},sheenColor:{value:new Z(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new X},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new X},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new X},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new X},attenuationDistance:{value:0},attenuationColor:{value:new Z(0)},specularColor:{value:new Z(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new X},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new X},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new X}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var g2={r:0,b:0,g:0},_2=new tm,v2=new X;v2.set(-1,0,0,0,1,0,0,0,1);function y2(e,t,n,r,i,a){let o=new Z(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new p2(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(g2,y0(e)),n.buffers.color.setClear(g2.r,g2.g,g2.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new p1(new u0(1,1,1),new C0({name:`BackgroundCubeMaterial`,uniforms:h0(h2.backgroundCube.uniforms),vertexShader:h2.backgroundCube.vertexShader,fragmentShader:h2.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(_2.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(v2),l.material.toneMapped=fp.getTransfer(i.colorSpace)!==sf,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new p1(new p0(2,2),new C0({name:`BackgroundMaterial`,uniforms:h0(h2.background.uniforms),vertexShader:h2.background.vertexShader,fragmentShader:h2.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=fp.getTransfer(i.colorSpace)!==sf,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function b2(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function x2(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function S2(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(G(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&G(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&G(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function C2(e){let t=this,n=null,r=0,i=!1,a=!1,o=new m_,s=new X,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var w2=256,T2=3,E2=20,e4=256,t4=16,n4=3,r4=new Y,i4=new Z,a4=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new a2(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=r4}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(i4));let h=new hy(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(w2,np(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?w2:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=o2(e,!1,!1),n=Math.log2(e)-T2;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=o2(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=o4(),this._integrationMaterial=s4());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/t4);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-n4)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(e4*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=c4());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function o4(){return s2(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${e4}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function s4(){return s2(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:t4}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function c4(){return s2(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${E2}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function l4(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new i2(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new a4(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new a4(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function u4(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&yf(`WebGLRenderer: `+e+` extension not supported.`),t}}}function d4(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Sg:xg)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function f4(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function p4(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:K(`WebGLInfo: Unknown draw mode:`,r)}}}}function m4(e,t,n){let r=new WeakMap,i=new Cp;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Ep(h,p,m,u);g.type=Cl,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new J(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function h4(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var g4={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function _4(e,t,n,r,i,a){let o=new Tp(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new u_;u.setAttribute(`position`,new Cg([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Cg([0,2,0,0,2,0],2));let d=new w0({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new p1(u,d),p=new ly(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Tp(t,n,{type:wl,depthBuffer:!1,stencilBuffer:!1}),c=new Tp(t,n,{type:wl,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new s0(t,n),a===!0&&(l.format=su,l.type=eu)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},fp.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=g4[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var v4=new Sp,y4=new s0(1,1),b4=new c0(1),x4=new Ep,S4=new em,C4=new a0,w4=[],T4=[],E4=new Float32Array(16),e3=new Float32Array(9),t3=new Float32Array(4);function n3(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=w4[i];if(a===void 0&&(a=new Float32Array(i),w4[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function r3(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function i3(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function a3(e,t){let n=T4[t];n===void 0&&(n=new Int32Array(t),T4[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function o3(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function s3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(r3(n,t))return;e.uniform2fv(this.addr,t),i3(n,t)}}function c3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(r3(n,t))return;e.uniform3fv(this.addr,t),i3(n,t)}}function l3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(r3(n,t))return;e.uniform4fv(this.addr,t),i3(n,t)}}function u3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(r3(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),i3(n,t)}else{if(r3(n,r))return;t3.set(r),e.uniformMatrix2fv(this.addr,!1,t3),i3(n,r)}}function d3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(r3(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),i3(n,t)}else{if(r3(n,r))return;e3.set(r),e.uniformMatrix3fv(this.addr,!1,e3),i3(n,r)}}function f3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(r3(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),i3(n,t)}else{if(r3(n,r))return;E4.set(r),e.uniformMatrix4fv(this.addr,!1,E4),i3(n,r)}}function p3(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function m3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(r3(n,t))return;e.uniform2iv(this.addr,t),i3(n,t)}}function h3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(r3(n,t))return;e.uniform3iv(this.addr,t),i3(n,t)}}function g3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(r3(n,t))return;e.uniform4iv(this.addr,t),i3(n,t)}}function _3(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function v3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(r3(n,t))return;e.uniform2uiv(this.addr,t),i3(n,t)}}function y3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(r3(n,t))return;e.uniform3uiv(this.addr,t),i3(n,t)}}function b3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(r3(n,t))return;e.uniform4uiv(this.addr,t),i3(n,t)}}function x3(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function S3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?x3(y4):v4,n.setTexture2D(t||a,i)}function C3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||S4,i)}function w3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?x3(b4):C4,n.setTextureCube(t||a,i)}function T3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||x4,i)}function E3(e){switch(e){case 5126:return o3;case 35664:return s3;case 35665:return c3;case 35666:return l3;case 35674:return u3;case 35675:return d3;case 35676:return f3;case 5124:case 35670:return p3;case 35667:case 35671:return m3;case 35668:case 35672:return h3;case 35669:case 35673:return g3;case 5125:return _3;case 36294:return v3;case 36295:return y3;case 36296:return b3;case 35678:case 36198:case 36298:case 36306:case 35682:return S3;case 35679:case 36299:case 36307:return C3;case 35680:case 36300:case 36308:case 36293:return w3;case 36289:case 36303:case 36311:case 36292:return T3}}function e6(e,t){e.uniform1fv(this.addr,t)}function t6(e,t){let n=n3(t,this.size,2);e.uniform2fv(this.addr,n)}function n6(e,t){let n=n3(t,this.size,3);e.uniform3fv(this.addr,n)}function r6(e,t){let n=n3(t,this.size,4);e.uniform4fv(this.addr,n)}function i6(e,t){let n=n3(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function a6(e,t){let n=n3(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function o6(e,t){let n=n3(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function s6(e,t){e.uniform1iv(this.addr,t)}function c6(e,t){e.uniform2iv(this.addr,t)}function l6(e,t){e.uniform3iv(this.addr,t)}function u6(e,t){e.uniform4iv(this.addr,t)}function d6(e,t){e.uniform1uiv(this.addr,t)}function f6(e,t){e.uniform2uiv(this.addr,t)}function p6(e,t){e.uniform3uiv(this.addr,t)}function m6(e,t){e.uniform4uiv(this.addr,t)}function h6(e,t,n){let r=this.cache,i=t.length,a=a3(n,i),o;r3(r,a)||(e.uniform1iv(this.addr,a),i3(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?x3(y4):v4;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function g6(e,t,n){let r=this.cache,i=t.length,a=a3(n,i);r3(r,a)||(e.uniform1iv(this.addr,a),i3(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||S4,a[e])}function _6(e,t,n){let r=this.cache,i=t.length,a=a3(n,i),o;r3(r,a)||(e.uniform1iv(this.addr,a),i3(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?x3(b4):C4;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function v6(e,t,n){let r=this.cache,i=t.length,a=a3(n,i);r3(r,a)||(e.uniform1iv(this.addr,a),i3(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||x4,a[e])}function y6(e){switch(e){case 5126:return e6;case 35664:return t6;case 35665:return n6;case 35666:return r6;case 35674:return i6;case 35675:return a6;case 35676:return o6;case 5124:case 35670:return s6;case 35667:case 35671:return c6;case 35668:case 35672:return l6;case 35669:case 35673:return u6;case 5125:return d6;case 36294:return f6;case 36295:return p6;case 36296:return m6;case 35678:case 36198:case 36298:case 36306:case 35682:return h6;case 35679:case 36299:case 36307:return g6;case 35680:case 36300:case 36308:case 36293:return _6;case 36289:case 36303:case 36311:case 36292:return v6}}var b6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=E3(t.type)}},x6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=y6(t.type)}},S6=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},C6=/(\w+)(\])?(\[|\.)?/g;function w6(e,t){e.seq.push(t),e.map[t.id]=t}function T6(e,t,n){let r=e.name,i=r.length;for(C6.lastIndex=0;;){let a=C6.exec(r),o=C6.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){w6(n,l===void 0?new b6(s,e,t):new x6(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new S6(s),w6(n,e)),n=e}}}var E6=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);T6(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function eb(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var tb=37297,nb=0;function rb(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var ib=new X;function ab(e){fp._getMatrix(ib,fp.workingColorSpace,e);let t=`mat3( ${ib.elements.map(e=>e.toFixed(4))} )`;switch(fp.getTransfer(e)){case of:return[t,`LinearTransferOETF`];case sf:return[t,`sRGBTransferOETF`];default:return G(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function ob(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+rb(e.getShaderSource(t),r)}return i}var sb={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},cb=new Y;function lb(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ub(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function db(e){return e!==``}function fb(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function pb(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mb=/^[ \t]*#include +<([\w\d./]+)>/gm;function hb(e){return e.replace(mb,gb)}function gb(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return hb(n)}var _b=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vb(e){return e.replace(_b,yb)}function yb(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function bb(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var xb={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},Sb={302:`ENVMAP_MODE_REFRACTION`},Cb={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function wb(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return xb[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:Sb[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:Cb[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(db).join(`
`),p=lb(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(db).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(db).join(`
`)).length>0&&(g+=`
`)):(h=[bb(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(db).join(`
`),g=[bb(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=sb[t];return n===void 0?(G(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,function(e,t){let n=ab(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(fp.getLuminanceCoefficients(cb),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${cb.x.toFixed(4)}, ${cb.y.toFixed(4)}, ${cb.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(db).join(`
`)),o=hb(o),o=fb(o,n),o=pb(o,n),s=hb(s),s=fb(s,n),s=pb(s,n),o=vb(o),s=vb(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=eb(i,i.VERTEX_SHADER,v),x=eb(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=ob(i,b,`vertex`),n=ob(i,x,`fragment`);K(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):G(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new E6(i,m),w=ub(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,tb)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=nb++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Tb=0,Eb=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new e8(e),t.set(e,n)),n}},e8=class{constructor(e){this.id=Tb++,this.code=e,this.usedTimes=0}};function t8(e,t,n,r,i,a){let o=new fm,s=new Eb,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&G(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=h2[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,F=!!i.map,I=!!i.matcap,L=!!x,R=L&&x.isPMREMTexture===!0,ee=!!i.aoMap,te=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,z=!!i.normalMap,re=!!i.displacementMap,ie=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,se=i.anisotropy>0,ce=i.clearcoat>0,le=i.diffuseRoughness>0,ue=i.dispersion>0,de=i.retroreflectivity>0,fe=i.iridescence>0,pe=i.sheen>0,me=i.transmission>0,he=se&&!!i.anisotropyMap,ge=ce&&!!i.clearcoatMap,_e=ce&&!!i.clearcoatNormalMap,ve=ce&&!!i.clearcoatRoughnessMap,B=le&&!!i.diffuseRoughnessMap,ye=fe&&!!i.iridescenceMap,be=fe&&!!i.iridescenceThicknessMap,xe=pe&&!!i.sheenColorMap,V=pe&&!!i.sheenRoughnessMap,Se=!!i.specularMap,H=!!i.specularColorMap,U=!!i.specularIntensityMap,Ce=me&&!!i.transmissionMap,we=me&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,et=i.alphaTest>0,tt=!!i.alphaHash,nt=!!i.extensions,rt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(rt=e.toneMapping);let it=R?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,at={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:fp.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:I,envMap:L,envMapMode:L&&x.mapping,envMapPMREM:R,envMapMaxLod:R?it.length-1:null,envMapSize:R?it[0].width:null,aoMap:ee,lightMap:te,bumpMap:ne,normalMap:z,displacementMap:re,emissiveMap:ie,normalMapObjectSpace:z&&i.normalMapType===1,normalMapTangentSpace:z&&i.normalMapType===0,packedNormalMap:z&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ae,roughnessMap:oe,anisotropy:se,anisotropyMap:he,clearcoat:ce,clearcoatMap:ge,clearcoatNormalMap:_e,clearcoatRoughnessMap:ve,diffuseRoughness:le,diffuseRoughnessMap:B,dispersion:ue,retroreflection:de,iridescence:fe,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:pe,sheenColorMap:xe,sheenRoughnessMap:V,specularMap:Se,specularColorMap:H,specularIntensityMap:U,transmission:me,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:et,alphaHash:tt,combine:i.combine,mapUv:F&&p(i.map.channel),aoMapUv:ee&&p(i.aoMap.channel),lightMapUv:te&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:z&&p(i.normalMap.channel),displacementMapUv:re&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:he&&p(i.anisotropyMap.channel),clearcoatMapUv:ge&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:_e&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:B&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ye&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:V&&p(i.sheenRoughnessMap.channel),specularMapUv:Se&&p(i.specularMap.channel),specularColorMapUv:H&&p(i.specularColorMap.channel),specularIntensityMapUv:U&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(z||se),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(F||Ee),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&z===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:rt,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&fp.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&fp.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:nt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(nt&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return at.vertexUv1s=c.has(1),at.vertexUv2s=c.has(2),at.vertexUv3s=c.has(3),c.clear(),at},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=h2[t];n=b0.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new wb(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function n8(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function r8(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function i8(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function a8(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||r8),r.length>1&&r.sort(t||i8),i.length>1&&i.sort(t||i8)}}}function o8(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new a8,e.set(t,[i])):n>=r.length?(i=new a8,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function s8(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new Y,color:new Z};break;case`SpotLight`:n={position:new Y,direction:new Y,color:new Z,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Y,color:new Z,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Y,skyColor:new Z,groundColor:new Z};break;case`RectAreaLight`:n={color:new Z,position:new Y,halfWidth:new Y,halfHeight:new Y}}return e[t.id]=n,n}}}function c8(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var l8=0;function u8(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function d8(e){let t=new s8,n=c8(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new Y,a=new tm,o=new tm;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(u8);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=l8++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function f8(e){let t=new d8(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function p8(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new f8(e),t.set(n,[a])):r>=i.length?(a=new f8(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var m8=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,h8=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,g8=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],_8=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],v8=new tm,y8=new Y,b8=new Y;function x8(e,t,n){let r=new n0,i=new J,a=new J,o=new Cp,s=new ev,c=new tv,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new C0({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:m8,fragmentShader:h8}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new u_;m.setAttribute(`position`,new bg(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new p1(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(G(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){G(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){G(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Tp(i.x,i.y,{format:uu,type:wl,minFilter:ml,magFilter:ml,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new s0(i.x,i.y,Cl),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ou,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=dl,d.map.depthTexture.magFilter=dl}else l.isPointLight?(d.map=new i2(i.x),d.map.depthTexture=new c0(i.x,Sl)):(d.map=new Tp(i.x,i.y),d.map.depthTexture=new s0(i.x,i.y,Sl)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ou,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ml,d.map.depthTexture.magFilter=ml):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=dl,d.map.depthTexture.magFilter=dl);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),y8.setFromMatrixPosition(l.matrixWorld),e.position.copy(y8),b8.copy(e.position),b8.add(g8[t]),e.up.copy(_8[t]),e.lookAt(b8),e.updateMatrixWorld(),n.makeTranslation(-y8.x,-y8.y,-y8.z),v8.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(v8,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Tp(i.x,i.y,{format:uu,type:wl}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function S8(e,t){let n=new function(){let t=!1,n=new Cp,r=null,i=new Cp(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ne(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=xf[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ne(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Z(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),I=e.getParameter(e.VIEWPORT),L=new Cp().fromArray(F),R=new Cp().fromArray(I);function ee(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let te={};te[e.TEXTURE_2D]=ee(e.TEXTURE_2D,e.TEXTURE_2D,1),te[e.TEXTURE_CUBE_MAP]=ee(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[e.TEXTURE_2D_ARRAY]=ee(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),te[e.TEXTURE_3D]=ee(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ne(e.DEPTH_TEST),r.setFunc(3),oe(!1),se(1),ne(e.CULL_FACE),ae(0);function ne(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function z(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let re={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};re[103]=e.MIN,re[104]=e.MAX;let ie={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ae(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(z(e.BLEND),p=!1);else if(p===!1&&(ne(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:K(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:K(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:K(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:K(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(re[n],re[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ie[r],ie[i],ie[o],ie[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function oe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function se(t){t===0?z(e.CULL_FACE):(ne(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ce(t,n,i){t?(ne(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):z(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ne,disable:z,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ae,setMaterial:function(t,a){t.side===2?z(e.CULL_FACE):ne(e.CULL_FACE);let o=t.side===1;a&&(o=!o),oe(o),t.blending===1&&t.transparent===!1?ae(0):ae(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ne(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:oe,setCullFace:se,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ce,setScissorTest:function(t){t?ne(e.SCISSOR_TEST):z(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||te[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){K(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){K(`WebGLState:`,e)}},scissor:function(t){L.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),L.copy(t))},viewport:function(t){R.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),R.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Z(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,L.set(0,0,e.canvas.width,e.canvas.height),R.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function C8(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new J,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):mf(`canvas`)}function v(e,t,n){let r=1,i=he(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),G(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&G(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];G(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||G(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?of:fp.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,G(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)G(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)G(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ae(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function L(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let R={[cl]:e.REPEAT,[ll]:e.CLAMP_TO_EDGE,[ul]:e.MIRRORED_REPEAT},ee={[dl]:e.NEAREST,[fl]:e.NEAREST_MIPMAP_NEAREST,[pl]:e.NEAREST_MIPMAP_LINEAR,[ml]:e.LINEAR,[hl]:e.LINEAR_MIPMAP_NEAREST,[gl]:e.LINEAR_MIPMAP_LINEAR},te={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ne(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&yf(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=dl,s=s!==1003&&s!==1006&&a.mipmaps.length>0?fl:dl),e.texParameteri(n,e.TEXTURE_WRAP_S,R[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,R[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,R[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ee[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ee[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,te[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function z(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function re(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ie(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=re(n.start,r.width,4),c=re(t.start,r.width,4);n.start<=i+1&&a===c&&re(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ae(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=z(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=fp.getPrimaries(fp.workingColorSpace),r=o.colorSpace===``?null:fp.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=me(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ne(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===su,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&ie(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=e2(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=e2(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=he(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=he(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,o,s){if(o.image.length!==6)return;let c=z(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=fp.getPrimaries(fp.workingColorSpace),r=o.colorSpace===``?null:fp.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=me(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(ne(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===su,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?G(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=he(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function se(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,fe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ce(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function le(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?L(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=fe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ue(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)le(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?le(i.__webglFramebuffer[0],t,0):le(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ce(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ce(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let de=[];function fe(e){return Math.min(i.maxSamples,e.samples)}function pe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(fp.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&G(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):K(`WebGLTextures: Unsupported texture color space:`,n)),t}function he(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&G(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=L,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&se(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ue(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&pe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=fe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ce(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ne(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)se(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ne(c,a),se(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ne(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else se(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ue(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(pe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(de.length=0,de.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&de.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,de))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ue,this.setupFrameBufferTexture=se,this.useMultisampledRTT=pe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function w8(e,t){return{convert:function(n,r=``){let i,a=fp.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var T8=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,E8=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ex=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new l0(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new C0({vertexShader:T8,fragmentShader:E8,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new p1(new p0(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tx=class extends Sf{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new ex,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new J,C=null,w=null,T=new cy;T.viewport=new Cp;let E=new cy;E.viewport=new Cp;let D=[T,E],O=new gy,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new oh,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new oh,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new oh,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,L.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&G(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&G(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?su:ou,a=_.stencil?eu:Sl);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Tp(d.textureWidth,d.textureHeight,{format:au,type:_l,depthTexture:new s0(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Tp(f.framebufferWidth,f.framebufferHeight,{format:au,type:_l,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),L.setContext(r),L.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Tf*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null,L=new n2;L.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new cy,o.layers.enable(n),o.viewport=new Cp,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new l0,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},nx=new tm,rx=new X;rx.set(-1,0,0,0,1,0,0,0,1);function ix(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(nx.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(rx),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,y0(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ax(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?G(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):G(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var ox=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),sx=null;function cx(){return sx===null&&(sx=new g1(ox,16,16,uu,wl),sx.name=`DFG_LUT`,sx.minFilter=ml,sx.magFilter=ml,sx.wrapS=ll,sx.wrapT=ll,sx.generateMipmaps=!1,sx.needsUpdate=!0),sx}var lx=class{constructor(e={}){let{canvas:t=hf(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=_l}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([fu,du,lu]),g=new Set([_l,Sl,bl,eu,Tl,El]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=rf;let j=0,M=0,N=null,P=-1,F=null,I=new Cp,L=new Cp,R=null,ee=new Z(0),te=0,ne=t.width,z=t.height,re=1,ie=null,ae=null,oe=new Cp(0,0,ne,z),se=new Cp(0,0,ne,z),ce=!1,le=new n0,ue=new i0,de=!1,fe=!1,pe=new tm,me=new Y,he=new Cp,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_e=!1;function ve(){return N===null?re:1}let B=n;function ye(e,n){return t.getContext(e,n)}let be,xe,V,Se,H,U,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,ht,!1),t.addEventListener(`webglcontextrestored`,gt,!1),t.addEventListener(`webglcontextcreationerror`,_t,!1),B===null){let t=`webgl2`;if((B=ye(t,e))===null)throw ye(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}pt()}catch(e){throw t.removeEventListener(`webglcontextlost`,ht,!1),t.removeEventListener(`webglcontextrestored`,gt,!1),t.removeEventListener(`webglcontextcreationerror`,_t,!1),K(`WebGLRenderer: `+e.message),e}function pt(){be=new u4(B),be.init(),ut=new w8(B,be),xe=new S2(B,be,e,ut),V=new S8(B,be),xe.reversedDepthBuffer&&d&&V.buffers.depth.setReversed(!0),O=B.createFramebuffer(),k=B.createFramebuffer(),A=B.createFramebuffer(),Se=new p4(B),H=new n8,U=new C8(B,be,V,H,xe,ut,Se),Ce=new l4(T),we=new r2(B),dt=new b2(B,we),Te=new d4(B,we,Se,dt),Ee=new h4(B,Te,we,dt,Se),st=new m4(B,xe,U),it=new C2(H),et=new t8(T,Ce,be,xe,dt,it),tt=new ix(T,H),nt=new o8,rt=new p8(be),ot=new y2(T,Ce,V,Ee,p,s),at=new x8(T,Ee,xe),ft=new ax(B,Se,xe,V),ct=new x2(B,be,Se),lt=new f4(B,be,Se),Se.programs=et.programs,T.capabilities=xe,T.extensions=be,T.properties=H,T.renderLists=nt,T.shadowMap=at,T.state=V,T.info=Se}m!==1009&&(w=new _4(m,t.width,t.height,o,r,i));let mt=new tx(T,B);this.xr=mt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=be.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=be.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(e){e!==void 0&&e!==re&&(re=e,this.setSize(ne,z,!1))},this.getSize=function(e){return e.set(ne,z)},this.setSize=function(e,n,r=!0){mt.isPresenting?G(`WebGLRenderer: Can't change size while VR device is presenting.`):(ne=e,z=n,t.width=Math.floor(e*re),t.height=Math.floor(n*re),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ne*re,z*re).floor()},this.setDrawingBufferSize=function(e,n,r){ne=e,z=n,re=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)K(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){G(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(oe)},this.setViewport=function(e,t,n,r){e.isVector4?oe.set(e.x,e.y,e.z,e.w):oe.set(e,t,n,r),V.viewport(I.copy(oe).multiplyScalar(ve()).round())},this.getScissor=function(e){return e.copy(se)},this.setScissor=function(e,t,n,r){e.isVector4?se.set(e.x,e.y,e.z,e.w):se.set(e,t,n,r),V.scissor(L.copy(se).multiplyScalar(ve()).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(e){V.setScissorTest(ce=e)},this.setOpaqueSort=function(e){ie=e},this.setTransparentSort=function(e){ae=e},this.getClearColor=function(e){return e.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor(...arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=ot.getClearColor(),r=ot.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,B.clearBufferuiv(B.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,B.clearBufferiv(B.COLOR,0,v))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ht,!1),t.removeEventListener(`webglcontextrestored`,gt,!1),t.removeEventListener(`webglcontextcreationerror`,_t,!1),w!==null&&w.dispose(),ot.dispose(),nt.dispose(),rt.dispose(),U.dispose(),H.dispose(),Ce.dispose(),Ee.dispose(),Te.dispose(),dt.dispose(),ft.dispose(),et.dispose(),mt.dispose(),mt.removeEventListener(`sessionstart`,xt),mt.removeEventListener(`sessionend`,St),Ct.stop()};function ht(e){e.preventDefault(),_f(`WebGLRenderer: Context Lost.`),E=!0}function gt(){_f(`WebGLRenderer: Context Restored.`),E=!1;let e=Se.autoReset,t=at.enabled,n=at.autoUpdate,r=at.needsUpdate,i=at.type;pt(),Se.autoReset=e,at.enabled=t,at.autoUpdate=n,at.needsUpdate=r,at.type=i}function _t(e){K(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function vt(e){let t=e.target;t.removeEventListener(`dispose`,vt),function(e){(function(e){let t=H.get(e).programs;t!==void 0&&(t.forEach(function(e){et.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&et.releaseShaderCache(e)})(e),H.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ge);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=cn(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Te.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;dt.setup(i,r,s,n,c);let h,g=ct;if(c!==null&&(h=we.get(c),(g=lt).setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*ve()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*ve()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(be.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?we.get(c).bytesPerElement:1,o=H.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function yt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),de===!0&&it.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,rn(e,t,r),e.side=0,e.needsUpdate=!0,rn(e,t,r),e.side=2):rn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=rt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),fe=this.localClippingEnabled,(de=it.init(this.clippingPlanes,fe))===!0&&it.setGlobalState(this.clippingPlanes,t),D!==null&&at.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];yt(o,n,t,e),r.add(o)}else yt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=H.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}be.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let bt=null;function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new n2;Ct.setAnimationLoop(function(e){bt&&bt(e)}),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){bt=e,mt.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},mt.addEventListener(`sessionstart`,xt),mt.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){K(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=mt.enabled===!0&&mt.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(t),t=mt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=rt.get(e,C.length),x.init(t),x.state.textureUnits=U.getTextureUnits(),C.push(x),pe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ue.setFromArrayCamera(t):le.setFromProjectionMatrix(pe,df,t.reversedDepth),fe=this.localClippingEnabled,de=it.init(this.clippingPlanes,fe),b=nt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,mt.enabled===!0&&mt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,T.sortObjects)}wt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ie,ae),(_e=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1)&&ot.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),de===!0&&it.beginShadows();let i=x.state.shadowsArray;if(at.render(i,e,t),de===!0&&it.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Et(n,r,e,i[t]);_e&&ot.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Tt(b,e,n,n.viewport)}}else r.length>0&&Et(n,r,e,t),_e&&ot.render(e),Tt(b,e,t)}N!==null&&M===0&&(U.updateMultisampleRenderTarget(N),U.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),dt.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],U.setTextureUnits(x.state.textureUnits),de===!0&&it.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ue:le;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&he.setFromMatrixPosition(e.matrixWorld).applyMatrix4(pe);let i=Ee.update(e),a=e.material;a.visible&&b.push(e,i,a,n,he.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ue:le;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ee.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),he.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),he.copy(e.boundingSphere.center)),he.applyMatrix4(e.matrixWorld).applyMatrix4(pe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,he.z,s,t)}}else a.visible&&b.push(e,i,a,n,he.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),de===!0&&it.setGlobalState(T.clippingPlanes,n),r&&V.viewport(I.copy(r)),i.length>0&&en(i,t,n),a.length>0&&en(a,t,n),o.length>0&&en(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function Et(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=be.has(`EXT_color_buffer_half_float`)||be.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Tp(1,1,{generateMipmaps:!0,type:e?wl:_l,minFilter:gl,samples:Math.max(4,xe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:fp.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ee),(te=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),_e&&ot.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),de===!0&&it.setGlobalState(T.clippingPlanes,r),en(e,n,r),U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a),be.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,tn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ee,te),d!==void 0&&(r.viewport=d),T.toneMapping=u}function en(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&tn(o,t,n,s,l,c)}}function tn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function nn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function rn(e,t,n){t.isScene!==!0&&(t=ge);let r=H.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=et.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=et.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ce.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,vt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return sn(e,s),d}else s.uniforms=et.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=et.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=it.uniform),sn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=nn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function an(e,t,n,r,i){let a=H.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=rn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function on(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=E6.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function sn(e,t){let n=H.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function cn(e,t,n,r,i){t.isScene!==!0&&(t=ge),U.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:fp.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ce.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=H.get(r),b=x.state.lights;if(de===!0&&(fe===!0||e!==F)){let t=e===F&&r.id===P;it.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==it.numPlanes||v.numIntersection!==it.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===nn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?an(r,t,i,s,h):rn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(V.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(B,`projectionMatrix`,e.projectionMatrix),A.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(B,me.setFromMatrixPosition(e.matrixWorld)),xe.logarithmicDepthBuffer&&A.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(B,`sunShadowMap`,b.state.sunShadowMap,U),b.state.directionalShadowMap.length>0&&A.setValue(B,`directionalShadowMap`,b.state.directionalShadowMap,U),b.state.spotShadowMap.length>0&&A.setValue(B,`spotShadowMap`,b.state.spotShadowMap,U),b.state.pointShadowMap.length>0&&A.setValue(B,`pointShadowMap`,b.state.pointShadowMap,U)),i.isSkinnedMesh){A.setOptional(B,i,`bindMatrix`),A.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(B,`boneTexture`,e.boneTexture,U))}i.isBatchedMesh&&(A.setOptional(B,i,`batchingTexture`),A.setValue(B,`batchingTexture`,i._matricesTexture,U),A.setOptional(B,i,`batchingIdTexture`),A.setValue(B,`batchingIdTexture`,i._indirectTexture,U),A.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(B,`batchingColorTexture`,i._colorsTexture,U));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&st.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(B,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=cx()),O){if(A.setValue(B,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ln(j,k),a&&r.fog===!0&&tt.refreshFogUniforms(j,a),tt.refreshMaterialUniforms(j,r,re,z,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}E6.upload(B,on(v),j,U)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(E6.upload(B,on(v),j,U),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(B,`center`,i.center),A.setValue(B,`modelViewMatrix`,i.modelViewMatrix),A.setValue(B,`normalMatrix`,i.normalMatrix),A.setValue(B,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ft.update(n,w),ft.bind(n,w)}}return w}function ln(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=H.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),H.get(e.texture).__webglTexture=t,H.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=H.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=H.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(B.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),L.copy(e.scissor),R=e.scissorTest,V.viewport(I),V.scissor(L),V.setScissorTest(R),P=-1;return}if(o.__webglFramebuffer===void 0)U.setupRenderTarget(e);else if(o.__hasExternalTextures)U.rebindTextures(e,H.get(e.texture).__webglTexture,H.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&H.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);U.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=H.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&U.useMultisampledRTT(e)===!1?H.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),L.copy(e.scissor),R=e.scissorTest}else I.copy(oe).multiplyScalar(re).round(),L.copy(se).multiplyScalar(re).round(),R=ce;if(n!==0&&(r=O),V.bindFramebuffer(B.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(I),V.scissor(L),V.setScissorTest(R),i){let r=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=H.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}P=-1};function un(e){let t=H.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=xe.textureFormatReadable(e.format),t.__typeReadable=xe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let u=un(o);if(u.__formatReadable===!1){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){K(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&B.readPixels(t,n,r,i,ut.convert(c),ut.convert(l),a)}finally{V.bindFramebuffer(B.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let f=un(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),B.readPixels(t,n,r,i,ut.convert(u),ut.convert(d),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),V.bindFramebuffer(B.READ_FRAMEBUFFER,o);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await bf(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(p),B.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;U.setTexture2D(e,0),V.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ut.convert(t.format),_=ut.convert(t.type),v;t.isData3DTexture?(U.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(U.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(U.setTexture2D(t,0),v=B.TEXTURE_2D),V.activeTexture(B.TEXTURE0),V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(B.UNPACK_ROW_LENGTH),b=V.getParameter(B.UNPACK_IMAGE_HEIGHT),x=V.getParameter(B.UNPACK_SKIP_PIXELS),S=V.getParameter(B.UNPACK_SKIP_ROWS),C=V.getParameter(B.UNPACK_SKIP_IMAGES);V.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(B.UNPACK_SKIP_PIXELS,l),V.pixelStorei(B.UNPACK_SKIP_ROWS,u),V.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=H.get(e),r=H.get(t),h=H.get(n.__renderTarget),g=H.get(r.__renderTarget);V.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.DEPTH_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||H.has(e)){let n=H.get(e),r=H.get(t);V.bindFramebuffer(B.READ_FRAMEBUFFER,k),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.COLOR_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(B.UNPACK_ROW_LENGTH,y),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(B.UNPACK_SKIP_PIXELS,x),V.pixelStorei(B.UNPACK_SKIP_ROWS,S),V.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&B.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){H.get(e).__webglFramebuffer===void 0&&U.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?U.setTextureCube(e,0):e.isData3DTexture?U.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?U.setTexture2DArray(e,0):U.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,V.reset(),dt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return df}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=fp._getDrawingBufferColorSpace(e),t.unpackColorSpace=fp._getUnpackColorSpace()}};function ux(e){let t={envMap:e,envMapIntensity:.7},n=new E0({...t,roughness:.6,specularIntensity:.25,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.4}),r=new T0({...t,color:new Z(.5,.012,.01),emissive:new Z(1,.03,.02),roughness:.3}),i=e=>{r.emissiveIntensity=e?2.6:.25};return i(!1),{0:new T0({...t,vertexColors:!0,roughness:.6,envMapIntensity:.45}),1:n,2:new S_({vertexColors:!0}),3:r,4:new E0({...t,color:new Z(.004,.006,.01),roughness:.05,envMapIntensity:1}),10:new T0({...t,vertexColors:!0,roughness:.32,metalness:.85,envMapIntensity:1.1}),setPaint:e=>n.color.set(e),setBrake:i}}var dx=Uint16Array.from({length:256},(e,t)=>Math.round((t/255)**2.2*65535));function fx(e,t,n){let{v:r,t:i}=t,a=new Int16Array(e,t.pos,r*3),o=new Uint32Array(e,t.idx,i*3),s=new Uint8Array(e,t.mat,r);if(o.some(e=>e>=r))throw Error(`Corrupt mesh: ${t.name}`);let c=(e,n)=>(a[o[e*3]*3+n]+a[o[e*3+1]*3+n]+a[o[e*3+2]*3+n])/3*t.sc+t.c[n],l=(e,[t,n])=>e>t&&e<n,u=new Map;for(let e=0;e<i;e++){let t=s[o[e*3]];t===4&&n&&l(c(e,0),n.x)&&l(c(e,1),n.y)&&l(Math.abs(c(e,2)),n.z)&&(t=3),u.has(t)||u.set(t,[]),u.get(t).push(e)}let d=r>65535?new Uint32Array(i*3):new Uint16Array(i*3),f=new u_,p=[],m=0;for(let[e,t]of u){f.addGroup(m,t.length*3,p.length),p.push(e);for(let e of t)d.set(o.subarray(e*3,e*3+3),m),m+=3}return f.setAttribute(`position`,new bg(a,3)),f.setAttribute(`normal`,new bg(new Int8Array(e,t.nor,r*3),3,!0)),f.setAttribute(`color`,new bg(Uint16Array.from(new Uint8Array(e,t.col,r*3),e=>dx[e]),3,!0)),f.setIndex(new bg(d,1)),{geometry:f,materials:p}}function px(e,t){return e.scale.setScalar(t.sc),e.position.set(...t.c),e}function mx({geometry:e},t,n=1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,a=n/t.sc,o=new Map,s=e=>(Math.round(r[e*3]/a)+512)*1048576+(Math.round(r[e*3+1]/a)+512)*1024+Math.round(r[e*3+2]/a)+512,c=Array.from({length:r.length/3},(e,t)=>{let n=s(t);return o.has(n)||o.set(n,t),o.get(n)}),l=[],u=new Set;for(let e=0;e<i.length;e+=3){let[t,n,r]=[c[i[e]],c[i[e+1]],c[i[e+2]]];if(t===n||n===r||t===r)continue;let a=[t,n,r].sort((e,t)=>e-t).join();u.has(a)||(u.add(a),l.push(t,n,r))}let d=new u_;return d.setAttribute(`position`,e.getAttribute(`position`)),d.setIndex(l),d}var hx=3.74,gx=3;function _x({meta:e,buffer:t},n){let r=ux(n),i=new ih,a=new ih,o=new ih,s=new ih;i.rotation.order=`YZX`,o.rotation.order=`XZY`,i.add(a),a.add(o),o.add(s),s.position.y=-3;let c=new S_({colorWrite:!1,depthWrite:!1,side:2}),l=Object.fromEntries(e.parts.map(e=>[e.name,e])),u=n=>fx(t,n,n.name===`body`&&e.tail),d=(e,t=u(e))=>{let n=px(new p1(t.geometry,t.materials.map(e=>r[e]||r[0])),e);return n.receiveShadow=!0,n},f=(e,t)=>{let n=new p1(e,c);return n.castShadow=!0,t.add(n),n},p=u(l.body);s.add(d(l.body,p)),px(f(mx(p,l.body),s),l.body);let m=e.wheels.map((e,t)=>{let n=new ih,r=new ih;return n.position.set(e.x,e.y,e.z),r.add(d(l[`wheel${t}`])),n.add(r,d(l[`cal${t}`])),f(new d0(e.r,e.r,e.width,16).rotateX(Math.PI/2),n),a.add(n),{hub:n,turning:r,front:!!e.front,r:e.r}});return{group:i,setPaint:r.setPaint,update(e,t){i.position.set(e.x,e.z,e.y),i.rotation.set(e.gr,-e.a,e.gp),a.matrixAutoUpdate=!1,a.matrix.identity(),e.rolling&&a.matrix.makeRotationX(e.phi).setPosition(0,e.yc-t.cgHeight*Math.cos(e.phi),-t.cgHeight*Math.sin(e.phi)),o.position.y=gx+e.heave,o.rotation.set(e.roll,0,e.pitch);for(let n of m)n.front&&(n.hub.rotation.y=-e.vsteer*t.lock),n.turning.rotation.z=-(n.front||!t.hand?e.spin:e.spinR)*(hx/n.r);r.setBrake(t.braking)}}}var vx=6e3,yx=2.4,bx=640;function xx(){let e=new bg(new Float32Array(vx*12),3).setUsage(uf),t=new bg(new Float32Array(vx*4),1).setUsage(uf),n=new Uint32Array(vx*6);for(let e=0;e<vx;e++)n.set([0,1,2,0,2,3].map(t=>e*4+t),e*6);let r=new u_().setAttribute(`position`,e).setAttribute(`alpha`,t).setIndex(new bg(n,1));r.setDrawRange(0,0);let i=new p1(r,new C0({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:2,vertexShader:`attribute float alpha; varying float a; void main() { a = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying float a; void main() { gl_FragColor = vec4(0.004, 0.004, 0.005, a); }`}));i.frustumCulled=!1,i.renderOrder=1;let a=0,o=0;return{mesh:i,add({x0:n,y0:i,x1:s,y1:c,alpha:l,z0:u=0,z1:d=0}){let f=s-n,p=c-i,m=Math.hypot(f,p);if(m<.25||m>40)return;let h=-p/m*yx,g=f/m*yx,_=.9+u,v=.9+d;e.array.set([n-h,_,i-g,n+h,_,i+g,s+h,v,c+g,s-h,v,c-g],a*12),t.array.fill(l,a*4,a*4+4),e.addUpdateRange(a*12,12),t.addUpdateRange(a*4,4),e.needsUpdate=t.needsUpdate=!0,a=(a+1)%vx,o=Math.min(vx,o+1),r.setDrawRange(0,o*6)},clear(){a=o=0,r.setDrawRange(0,0)}}}function Sx(){let e=new _1(new Float32Array(bx*4),4).setUsage(uf),t=new _1(new Float32Array(bx*4),4).setUsage(uf),n=new fy;n.setAttribute(`position`,new bg(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setAttribute(`centre`,e).setAttribute(`tint`,t).setIndex([0,1,2,0,2,3]),n.instanceCount=0;let r=new p1(n,new C0({transparent:!0,depthWrite:!1,fog:!0,uniforms:b0.clone($.fog),vertexShader:`attribute vec4 centre; attribute vec4 tint; varying vec4 colour; varying vec2 at;
#include <fog_pars_vertex>
void main() { at = position.xy; colour = tint; vec4 mvPosition = viewMatrix * vec4(centre.xyz, 1.0); mvPosition.xy += position.xy * centre.w; gl_Position = projectionMatrix * mvPosition;
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, centre.w * 3.0, 0.0)); // so the ground does not cut puffs in half
gl_Position.z = nearer.z / nearer.w * gl_Position.w;
#include <fog_vertex>
}`,fragmentShader:`varying vec4 colour; varying vec2 at;
#include <fog_pars_fragment>
void main() { gl_FragColor = vec4(colour.rgb, colour.a * (1.0 - smoothstep(0.15, 1.0, length(at))));
#include <colorspace_fragment>
#include <fog_fragment>
}`}));return r.frustumCulled=!1,r.renderOrder=2,{mesh:r,update(r){let i=Math.min(r.length,bx),a=r.length-i;for(let n=0;n<i;n++){let i=r[a+n],o=i.l/i.m;e.setXYZW(n,i.x,i.h,i.y,i.r*(1+o*1.8)),t.setXYZW(n,i.c[0]**2.2,i.c[1]**2.2,i.c[2]**2.2,(1-o)*.42*(i.a||1))}n.instanceCount=i,e.needsUpdate=t.needsUpdate=!0}}}var Cx=[`x`,`y`,`a`,`z`,`gh`,`vx`,`vy`,`sp`,`gp`,`gr`,`roll`,`pitch`,`heave`,`vsteer`,`spin`,`spinR`,`phi`,`yc`],wx=60;function Tx(e,t={}){for(let n of Cx)t[n]=e[n]||0;let n=e.ro;return t.phi=n?n.s*n.phi:0,t.yc=n?n.yc:0,t.rolling=!!n&&(Math.abs(n.phi)>1e-4||n.full),t}function Ex(e,t,n,r={}){Math.hypot(t.x-e.x,t.y-e.y)>wx&&(n=1);for(let i of Cx)r[i]=e[i]+(t[i]-e[i])*n;return e.rolling||(r.phi=t.phi,r.yc=t.yc),r.rolling=t.rolling,r}var e5={top:[.22,.36,.62],horizon:[.86,.8,.72],fog:[.8,.76,.72],density:15e-5,sun:[.55,.5,-.45],sunColour:[1.5,1.3,1.05],skyLight:[.48,.52,.6],groundLight:[.3,.29,.27]},t5=90,n5=e=>new Z().setRGB(...e,rf);function r5(e,t){return new p1(new m0(9e3,48,24),new C0({side:1,depthWrite:!1,fog:!1,uniforms:{top:{value:n5(e.top)},horizon:{value:n5(e.horizon)},haze:{value:n5(e.fog)},sun:{value:t},glow:{value:new Z(...e.sunColour)}},vertexShader:`varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform vec3 top, horizon, haze, sun, glow; varying vec3 dir;
void main() { vec3 d = normalize(dir); float s = max(dot(d, sun), 0.0);
vec3 c = d.y < 0.0 ? haze : mix(horizon, top, pow(d.y, 0.55));
c = mix(haze, c, smoothstep(0.0, 0.06, d.y));
c += glow * (pow(s, 40.0) * 0.18 + pow(s, 6.0) * 0.05 + pow(s, 1200.0) * 3.0);
gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`}))}function i5(e){let t=new lx({canvas:e,antialias:!0,powerPreference:`high-performance`});t.shadowMap.enabled=!0,t.shadowMap.type=1;let n=new ph,r=new cy(60,1,8,2e4),i=new Y(...e5.sun).normalize();n.fog=new fh(n5(e5.fog),e5.density);let a=r5(e5,i);a.frustumCulled=!1,a.renderOrder=-1;let o=new ph,s=r5({...e5,fog:[.42,.42,.42]},i);s.scale.setScalar(.01),o.add(s);let c=new a4(t),l=c.fromScene(o,0,.1,200).texture;c.dispose();let u=new dy(new Z(...e5.sunColour),Math.PI*.8);u.castShadow=!0,u.shadow.mapSize.set(1024,1024),Object.assign(u.shadow.camera,{left:-90,right:t5,top:t5,bottom:-90,near:1,far:600}),u.shadow.normalBias=.6,u.shadow.radius=2,n.add(a,u,u.target,new Cv(new Z(...e5.skyLight),new Z(...e5.groundLight),Math.PI*.6));function d(){let n=e.clientWidth||1,i=e.clientHeight||1;t.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),t.setSize(n,i,!1),r.aspect=n/i}return window.addEventListener(`resize`,d),d(),{scene:n,env:l,draw(e,o){r.position.set(...e.eye),r.lookAt(...e.target),r.fov=e.fov,r.updateProjectionMatrix(),a.position.copy(r.position);let s=180/1024;u.target.position.set(...o.map(e=>Math.round(e/s)*s)),u.position.copy(u.target.position).addScaledVector(i,300),t.render(n,r)},get info(){return{draws:t.info.render.calls,triangles:t.info.render.triangles}}}}var a5=.22,o5=[.92,.92,.92],s5=[.95,.75,.1],c5=[.7,.72,.75];function l5(e,t){let n=[],r=[],i=[];if(e===`circle`)n.push([2800,1900,700,2.5,o5],[2800,1900,500,1.5,s5],[2800,1900,900,1.5,s5]),i.push([2800,2700]);else if(e===`slalom`){for(let e of[1100,1900,2700])r.push([600,e,5e3,e,1.5,s5]),i.push([700,e]);r.push([4800,800,4800,3e3,2.5,o5])}else if(e===`gym`){i.push([800,3e3]),r.push([4300,700,4700,700,2.5,o5],[4300,700,4300,1100,2.5,o5],[4700,700,4700,1100,2.5,o5]);for(let[e,t]of[[1900,2300],[3e3,1300],[3900,2500]])n.push([e,t,150,1.5,s5])}else if(e===`open`){for(let[e,t,r]of[[1500,400,200],[2800,600,300],[4100,400,200]])n.push([e,1900,t,2.5,o5],[e,1900,r,1.5,s5]);i.push([2800,2600]);for(let e=800;e<=4800;e+=1e3)r.push([e,500,e,3300,1,c5])}else{for(let[e,r]of[t.c1,t.c2])n.push([e,r,t.r,2.5,o5],[e,r,224,1.5,s5]);i.push([2280,2460]),r.push([1200,3150,4400,3150,1.5,s5])}return{rings:n,lines:r,boxes:i}}var u5=new u0(1,1,1).toNonIndexed(),d5=u5.getAttribute(`position`).array,f5=u5.getAttribute(`normal`).array;function p5(){let e=[],t=[],n=[],r=new Z,i=([e,t,i],a)=>{r.setRGB(e,t,i,rf);for(let e=0;e<a;e++)n.push(r.r,r.g,r.b)};return{quad(n,r,a,o,s){let c=(r[2]-n[2])*(o[0]-n[0])-(r[0]-n[0])*(o[2]-n[2])>0;e.push(...(c?[n,r,a,n,a,o]:[n,a,r,n,o,a]).flat());for(let e=0;e<6;e++)t.push(0,1,0);i(s,6)},box(n,r,a,o,s,c,l,u=0){let d=Math.cos(u),f=Math.sin(u);for(let i=0;i<d5.length;i+=3){let l=d5[i]*o,u=d5[i+2]*c;e.push(n+l*d+u*f,r+d5[i+1]*s,a-l*f+u*d),t.push(f5[i]*d+f5[i+2]*f,f5[i+1],-f5[i]*f+f5[i+2]*d)}i(l,d5.length/3)},geometry(){let r=new u_;return r.setAttribute(`position`,new Cg(e,3)),r.setAttribute(`normal`,new Cg(t,3)),r.setAttribute(`color`,new Cg(n,3)),r}}}var m5=[.16,.165,.18],h5=[.13,.135,.15],g5=[.6,.6,.6],_5=[.38,.4,.36],v5=[.5,.52,.55],y5=[[.62,.58,.52],[.5,.53,.58],[.68,.66,.62],[.42,.46,.53],[.56,.47,.42]],b5=[[.72,.73,.75],[.12,.13,.15],[.45,.08,.07],[.1,.2,.4],[.35,.36,.38]],x5=Math.PI*2;function S5(e,t){let n=document.createElement(`canvas`),r=n.getContext(`2d`);n.width=n.height=256;let i=r.createImageData(256,256),a=7;for(let e=0;e<65536;e++){a=a*1664525+0x3c6ef35f>>>0;let n=a/4294967296,r=255*(1-t*(n>.96?-.4:n));i.data.set([r,r,r,255],e*4)}r.putImageData(i,0,0);let o=new o0(n);return o.wrapS=o.wrapT=cl,o.colorSpace=rf,o.anisotropy=8,o.repeat.setScalar(1/e),o}function C5(e){let t=e.getAttribute(`position`),n=t.clone();n.itemSize=2,n.array=new Float32Array(t.count*2),n.count=t.count;for(let e=0;e<t.count;e++)n.setXY(e,t.getX(e),t.getZ(e));return e.setAttribute(`uv`,n)}var w5=(e,t,n,r,i,a,o)=>e.quad([t,a,n],[r,a,n],[r,a,i],[t,a,i],o);function T5(e,t,n){let r=e.geometry();n&&C5(r);let i=new p1(r,new T0({vertexColors:!0,map:n||null,roughness:.92,polygonOffset:!0,polygonOffsetFactor:-t,polygonOffsetUnits:-t}));return i.receiveShadow=!0,i}function E5(e,t){let n=p5(),r=p5(),i=p5(),a=l5(e.layout,t);w5(n,t.x0,t.z0,t.x1,t.z1,.3,m5);for(let e of[[t.x0-40,t.z0-40,t.x1+40,t.z0],[t.x0-40,t.z1,t.x1+40,t.z1+40],[t.x0-40,t.z0,t.x0,t.z1],[t.x1,t.z0,t.x1+40,t.z1]])w5(n,...e,.25,g5);let o=(e,t,n,r,i,a,o)=>{let s=Math.max(48,Math.round(r/7)),c=(e,r)=>[t+Math.cos(e/s*x5)*r,a,n+Math.sin(e/s*x5)*r];for(let t=0;t<s;t++)e.quad(c(t,r-i),c(t+1,r-i),c(t+1,r+i),c(t,r+i),o)};for(let[e,t,n,s,c]of a.rings)s>2&&o(r,e,t,n,26,.42,h5),o(i,e,t,n,s,.6,c);for(let[e,t,n,r,o,s]of a.lines){let a=Math.hypot(n-e,r-t)||1,c=-(r-t)/a*o,l=(n-e)/a*o;i.quad([e+c,.6,t+l],[n+c,.6,r+l],[n-c,.6,r-l],[e-c,.6,t-l],s)}for(let[e,t]of a.boxes)for(let n=0;n<3;n++)for(let r=0;r<6;r++)w5(i,e-60+r*20,t-30+n*20,e-40+r*20,t-10+n*20,.65,(n+r)%2?[.95,.95,.95]:[.05,.05,.05]);return[T5(n,1,S5(90,.35)),T5(r,2,S5(90,.35)),T5(i,3)]}function e7(e,t){let n=p5();for(let t of[e.x0-70,(e.x0+e.x1)/2,e.x1+70])for(let r of[e.z0-70,e.z1+70])n.box(t,55,r,5,110,5,v5),n.box(t,112,r,30,10,4,[.25,.26,.3]);let r=e.x1+190,i=(e.z0+e.z1)/2;n.box(r,40,i,60,80,60,[.82,.83,.86]),n.box(r,88,i,74,16,74,[.1,.13,.18]),n.box(r,98,i,80,4,80,[0,.2,.6]);let a=e.x1-e.x0+220,o=e.z1-e.z0+220;for(let t of[10,19]){for(let r of[e.z0-110,e.z1+110])n.box((e.x0+e.x1)/2,t,r,a,1,1,v5);for(let r of[e.x0-110,e.x1+110])n.box(r,t,(e.z0+e.z1)/2,1,1,o,v5)}t.b.forEach(([e,t,r,i,a],o)=>{Math.max(r,i)<1?n.box(e,10,t,r*2,20,i*2,v5,a):Math.min(r,i)<7&&Math.max(r,i)===16?n.box(e,8,t,r*2,16,i*2,b5[o%b5.length],a):Math.min(r,i)>31&&n.box(e,0,t,r*2,120+o*97%260,i*2,y5[o%y5.length],a)});let s=new p1(n.geometry(),new T0({vertexColors:!0,roughness:.85}));return s.receiveShadow=!0,s}var t7=new f0([[4.4,0],[4.4,.8],[3.4,.8],[2.3,4.4],[1.8,6.6],[.35,11],[0,11]].map(e=>new J(...e)),12);function n7(){let e=document.createElement(`canvas`),t=e.getContext(`2d`);e.width=1,e.height=6,[`#ff6a10`,`#ff6a10`,`#f5f5f5`,`#ff6a10`,`#141416`,`#141416`].forEach((e,n)=>{t.fillStyle=e,t.fillRect(0,n,1,1)});let n=new o0(e);return n.colorSpace=rf,n.magFilter=1003,n.generateMipmaps=!1,n.minFilter=1003,n}function r7({track:e,pad:t,colliders:n}){let r=new ih,i=p5();w5(i,t.x0-15e3,t.z0-15e3,t.x1+15e3,t.z1+15e3,0,_5),r.add(T5(i,0,S5(420,.3)),...E5(e,t),e7(t,n));let a=new T1(t7,new T0({map:n7(),roughness:.6}),400);a.castShadow=!0,a.frustumCulled=!1;let o=new T1(function(){let e=p5();return e.box(0,36,0,3,72,3,v5),e.box(0,73,0,16,5,4,[.9,.9,.85]),e.geometry()}(),new T0({vertexColors:!0,roughness:.7}),Math.max(1,n.props.length));o.frustumCulled=!1,r.add(a,o);let s=new rh,c=new rh;s.add(c);let l=(e,t,n,r)=>{s.position.set(n.x,Math.sin(n.tilt)*r,n.y),s.rotation.set(0,-n.dir,0),c.rotation.set(0,n.spin,-n.tilt,`ZYX`),s.updateMatrixWorld(!0),e.setMatrixAt(t,c.matrixWorld)};return{group:r,update(e){a.count=Math.min(e.cones.length,400);for(let t=0;t<a.count;t++)l(a,t,e.cones[t],3.6);o.count=e.props.length,e.props.forEach((e,t)=>l(o,t,e,2)),a.instanceMatrix.needsUpdate=o.instanceMatrix.needsUpdate=!0},dispose(){r.traverse(e=>{e.geometry?.dispose(),e.material?.map?.dispose(),e.material?.dispose?.()})}}}var i7={car:`mustang`,track:`skid`,mode:`drift`},a7=function(e){let t=t=>e.querySelector(`[data-hud="${t}"]`),n=t(`speed`),r=t(`gear`),i=t(`angle`),a=t(`score`),o=t(`toast`),s=t(`note`),c=t(`shade`),l=(e,t)=>{e.textContent!==t&&(e.textContent=t)},u=new Map,d=(e,{text:t,color:n},r)=>{clearTimeout(u.get(e)),e.style.color=n||`#fff`,l(e,t),u.set(e,setTimeout(()=>l(e,``),r*1e3))};return{toast:e=>d(o,e,1.4),note:e=>d(s,e,e.secs||1.5),cover(e,t=``){c.hidden=!e,l(c.querySelector(`strong`),e||``),l(c.querySelector(`span`),t)},update(e){l(n,String(Math.round(e.sp*a5))),l(r,e.gear<1?`R`:String(e.gear)),l(i,`${Math.round(Math.min(e.slip,180))}°`),l(a,Math.floor(e.score+e.chain).toLocaleString()+(e.chain>0?`  x${e.mult}`:``))}}}(document.body);(async function(){a7.cover(`Loading`);let[e,t]=await Promise.all([u(),d()]),n=i5(document.querySelector(`canvas`)),r=g(function(){try{return window.localStorage}catch{}}()),i=xx(),a=Sx(),o=!1,s=!1,c={toast:a7.toast,note:a7.note,mark:i.add,save(){o=!0},error:e=>console.error(e.error)},l=il({save:r.data,colliders:{skid:t},onEvent:(e,t)=>c[e]?.(t)}),f=_x(e,n.env),p,h,_;function v(){l.start(i7),p||n.scene.add((p=r7({track:l.track,pad:l.pad,colliders:t})).group),f.setPaint(l.save.color),i.clear(),h=Tx(l.state),_=Tx(l.state),y(!1)}function y(e){s=e,a7.cover(e&&`Paused`,`Esc to go on`)}function x(){o&&(o=!1,r.write(l.save))}let S=ol.find(e=>e.id===l.save.opts.camDr)||ol[0],C={pause:()=>y(!s),restart:v,reset:()=>l.reset(),camera(){S=ol[(ol.indexOf(S)+1)%ol.length],l.save.opts.camDr=S.id,o=!0,a7.toast({text:`CAMERA: ${S.name}`})},up:()=>l.shift(1),down:()=>l.shift(-1)},w=b(window,e=>{s&&e!==`pause`&&e!==`restart`||C[e]()}),T=m(e=>{[h,_]=[_,h],l.step(e,w.read()),Tx(l.state,_)});v(),n.scene.add(f.group,i.mesh,a.mesh);let E={};function D(e,t,r){let{state:i,params:o,save:s}=l;Ex(h,_,e,E),f.update(E,{lock:l.lock,hand:i.hand,braking:i.braking||i.cd>0,cgHeight:i._g34?.h||5}),p.update(i),a.update(i.parts),a7.update(i);let c=Object.assign({len:i.car.len,h:i.car.h,maxSpeed:o.maxSpeed,boosting:i.boosting},E);n.draw(sl(l.cam,c,{camera:S,zoom:s.opts.zoom,time:r},t),[E.x,E.z,E.y])}let O;function k(e){requestAnimationFrame(k);let t=Math.max(0,(e-(O??e))/1e3);O=e,s||(D(T.advance(t),Math.min(t,.05),e/1e3),x())}window.addEventListener(`pagehide`,x),location.hash===`#test`&&(window.game={sim:l,renderer:n,pause:y,draw:D}),requestAnimationFrame(k)})().catch(e=>{console.error(e),a7.cover(`The game could not start`,`This browser may be too old, or the download was cut off. Reload to try again.`)});