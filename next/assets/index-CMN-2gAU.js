(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e={name:`Ford Mustang Dark Horse SC`,desc:`Supercharged 5.0L V8 track weapon. Fast, sharp and loose, but it hates the grass. Tune it, upgrade it, slide it.`,len:52,wid:22,color:`#b3090b`,base:{power:580,maxSpeed:813.6363636363636,brake:440,grip:2.1,hbGrip:1,oversteer:.97,steerRate:3.25,yawResp:5,stability:1.2,drag:.18,offroad:.19,mass:1900,front:53,cgh:.5}},t=[{k:`power`,label:`Engine power`,min:80,max:800,step:4,f:1.25,dstep:5,unit:` hp`,desc:`Peak horsepower (drives acceleration)`},{k:`maxSpeed`,label:`Top speed`,min:50/.22,max:1e3,step:1,f:.22,dstep:1,unit:` mph`,desc:`Speed limit on tarmac`},{k:`brake`,label:`Brake force`,min:300,max:1600,step:10,desc:`Braking strength`},{k:`bbias`,label:`Brake bias (front %)`,min:50,max:85,step:1,desc:`Share of braking on the front wheels. The default balances this car. More front: stable, but it understeers on the brakes. More rear: the rear goes light and the car rotates when you trail-brake; too far and the rear locks first, so stops get longer`},{k:`grip`,label:`Tyre grip`,min:1.4,max:14,step:.14,f:1/1.4,dstep:.1,unit:` / 10`,desc:`0 to 10. Higher = stays planted, lower = slides more`},{k:`hbGrip`,label:`Handbrake grip`,min:.2,max:6,step:.1,desc:`Rear grip while handbrake held`},{k:`oversteer`,label:`Power oversteer`,min:0,max:1,step:.01,desc:`How much throttle breaks the rear loose`},{k:`steerRate`,label:`Steering lock (turn rate)`,min:1,max:5,step:.05,desc:`How fast the car can turn at full steering: how tight it corners (rad/s)`},{k:`yawResp`,label:`Steering response (reaction time)`,min:2,max:20,step:.5,desc:`How quickly the car gets to that turn rate after you steer: low feels lazy and heavy, high feels darty`},{k:`stability`,label:`Stability control`,min:0,max:5,step:.05,desc:`Pulls the nose back towards the direction of travel when the car slides. 0 = off`},{k:`drag`,label:`Aero / engine drag`,min:.02,max:.8,step:.01,desc:`Coasting deceleration`},{k:`offroad`,label:`Off-road ability`,min:0,max:1,step:.01,desc:`Traction & speed kept on grass/gravel`},{k:`mass`,label:`Vehicle weight (kg)`,min:600,max:4e3,step:10,desc:`Heavier = slower to accelerate, brake and change direction`},{k:`front`,label:`Front weight bias (%)`,min:35,max:65,step:1,desc:`Share of weight on the front axle. Lower = rear-heavy, rotates and oversteers more`},{k:`awdF`,label:`AWD torque split (front %)`,min:20,max:60,step:1,desc:`All-wheel-drive cars only. Share of the drive sent to the front axle. Lower = rear-biased: more power oversteer and looser slides. Higher = pulls straight with more exit grip`},{k:`cgh`,label:`Centre of gravity height (m)`,min:.3,max:1.2,step:.05,desc:`Higher = more body roll and pitch`},{k:`ride`,label:`Ride height (mm)`,min:-40,max:100,step:5,unit:` mm`,desc:`Raise or lower the car from stock. Higher clears bumps and jumps and grips better on dirt; it also rolls more and is a little slower to turn on tarmac. Lower is sharper on tarmac and worse off-road`},{k:`soft`,label:`Suspension softness`,min:0,max:1,step:.01,f:100,dstep:1,unit:`%`,desc:`Soft springs and dampers soak up bumps, landings and loose surfaces but let the body roll and pitch more and react slower on tarmac. Stiff is sharp and flat on smooth roads`}],n={car:{n:`Car`,k:1,z:.55,off:0},suv:{n:`SUV / crossover`,k:2,z:.4,off:.15},truck:{n:`Truck / pickup`,k:2.7,z:.32,off:.25},open:{n:`Open-wheel / formula`,k:.6,z:.7,off:0}},r={street:{n:`Street`,g:.92,hb:1.05,off:.05,os:1.05,d:`Everyday road tyre. A little less grip, forgiving and progressive at the limit.`},sport:{n:`Sport (stock)`,g:1,hb:1,off:0,os:1,d:`Balanced performance tyre. The baseline every car is tuned on.`},semi:{n:`Semi-slick (R-compound)`,g:1.15,hb:.92,off:-.15,os:.85,d:`Maximum tarmac grip. Harder to break loose, hopeless on dirt and grass.`},drift:{n:`Drift (hard compound)`,g:.84,hb:.85,off:-.05,os:1.2,smoke:1.6,d:`Low, very progressive grip. Easy to start and hold long slides, lots of smoke.`},rally:{n:`Rally gravel`,g:.86,hb:.95,off:.38,os:1.1,smoke:1.2,d:`Loose-surface tyre. Slides predictably on dirt and stays usable on tarmac.`},at:{n:`All-terrain`,g:.9,hb:1,off:.3,os:1,vs:.98,d:`Good traction on gravel and dirt, a little vague on tarmac.`},mt:{n:`Mud-terrain`,g:.8,hb:1.05,off:.5,os:1.05,vs:.92,d:`Best off-road traction. Squirmy on tarmac and limits top speed.`}},i={none:`None`,lemans:`Le Mans twin`,centre:`Single centre`,offset:`Offset single`,side:`Side (rocker)`,full:`Twin + side`,bee:`Bumblebee nose band`},a={stock:`Stock (model wheels)`,five:`5-spoke`,ten:`10-spoke split`,mesh:`Multi-spoke mesh`,dish:`Deep dish`,fan:`Turbofan`,steel:`Steelie`,bead:`Off-road beadlock`},o={silver:[`Silver`,`#c4c8cf`],chrome:[`Chrome`,`#eef0f4`],gun:[`Gunmetal`,`#4b5058`],black:[`Gloss black`,`#141518`],bronze:[`Bronze`,`#8a6430`],gold:[`Gold`,`#c9a243`],white:[`White`,`#eeeeee`],paint:[`Body colour`,null]},s={stripe:`none`,sCol:`#f4f4f4`,sW:1,pin:!1,wStyle:`stock`,wFin:`silver`,rim:null,side:null,wWid:1,tyre:`sport`},c=3.74;function l(e,t){e.env.emit(`error`,{error:t instanceof Error?t:Error(String(t))})}function u(e,t,n,r){e.env.emit(`toast`,{text:t,color:n,big:r})}function d(e,t,n,r){e.env.emit(`note`,{text:t,color:n,secs:r})}function f(e,t,n,r,i,a,o,s){e.env.emit(`mark`,{x0:t,y0:n,x1:r,y1:i,alpha:a,z0:o,z1:s})}function p(e,t,n,r,i){e.env.emit(`sound`,{freq:t,q:n,secs:r,gain:i})}function m(e){e.env.emit(`save`,{})}var h=(e,t,n)=>Math.max(t,Math.min(n,e)),g=(e,t,n)=>e+(t-e)*n,_=e=>{for(;e>Math.PI;)e-=2*Math.PI;for(;e<-Math.PI;)e+=2*Math.PI;return e};function v(e){return function(){e|=0,e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}var y=e=>{let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]},b=e=>250*h(+e.save.opts.jGrav||1,.3,3),x={table:{n:`Tabletop`,len:470,h:24},crest:{n:`Crest`,len:360,h:26},whoops:{n:`Whoops`,len:480,h:6},mud:{n:`Mud pit`,len:230,h:3,liq:`mud`},water:{n:`Water splash`,len:210,h:5,liq:`water`}};function S(e,t){if(e.ty===`table`)return t<130?e.h*(t/130)**1.5:t<280?e.h:e.h*.5*(1+Math.cos(Math.PI*h((t-130-150)/190,0,1)));if(e.ty===`crest`){let n=Math.sin(Math.PI*t/e.len);return e.h*n*n}if(e.ty===`whoops`)return e.h*.5*(1-Math.cos(6.28319*t/80));if(e.ty===`mud`||e.ty===`water`){let n=Math.sin(Math.PI*h(t/e.len,0,1));return-e.h*n*n}return 0}function C(e,t){let n=t===`lots`,r=n?110:220,i=e.pts.length,a=ta(e),o=e.clen/(e.open?i-1:i),s=[`table`,`crest`,`whoops`,`table`,`crest`,`table`,`whoops`],c=t=>{let n=[],c=Math.round(320/o),l=0,u=i-Math.round(240/o);for(;c<u;){let i=s[l%s.length],d=x[i].len,f=Math.ceil((d+260)/o),p=c+f<u;for(let n=0;p&&n<f;n++)Math.abs(e.kap[c+n])>t&&(p=!1);p?(n.push({ty:i,s0:a[c]+180,len:d,h:x[i].h}),l++,c+=f+Math.round(r/o)):c++}return n},l=c(n?.0025:1/600);return l.length<4&&(l=c(n?1/260:.0025)),l.length<2&&(l=c(1/260)),l}function w(e,t,n,r){let i=e.feat,a=e.elev?A(e,t,n):0;if(r|=0,!i||!i.length)return{h:a,i:r,f:0,e:a};let o=e.pts,s=o.length,c=r,l=1e18,u=r=>{let i=e.open?h(r,0,s-1):(r%s+s)%s,a=o[i][0]-t,u=o[i][1]-n,d=a*a+u*u;d<l&&(l=d,c=i)};for(let e=-30;e<=30;e++)u(r+e);if(l>4e4){l=1e18;for(let e=0;e<s;e++)u(e)}let d=e.tan[c],f=e.nrm[c],p=t-o[c][0],m=n-o[c][1],g=p*f[0]+m*f[1],_=e.width/2;if(Math.abs(g)>_+30)return{h:a,i:c,f:0,e:a};let v=ta(e),y=e.clen,b=v[c]+p*d[0]+m*d[1];for(let t of i){let n=b-t.s0;if(e.open||(n<-y/2?n+=y:n>y/2&&(n-=y)),n>=0&&n<t.len){let e=S(t,n)*h((_+30-Math.abs(g))/30,0,1);return{h:a+e,i:c,f:e,e:a,ty:Math.abs(g)<_+10?t.ty:null}}}return{h:a,i:c,f:0,e:a}}var T={W:90,H:60,CW:900,CH:600,MAX:260};function E(e,t,n){let r=(t-e.x0)/(e.x1-e.x0)*(e.w-1),i=(n-e.y0)/(e.y1-e.y0)*(e.h-1),a=h(r,0,e.w-1),o=h(i,0,e.h-1),s=h(1-Math.hypot(r-a,i-o)/10,0,1);if(s<=0)return 0;let c=Math.min(e.w-2,Math.floor(a)),l=Math.min(e.h-2,Math.floor(o)),u=a-c,d=o-l,f=e.d,p=e.w,m=f[l*p+c],g=f[l*p+c+1],_=f[(l+1)*p+c],v=f[(l+1)*p+c+1];return((m*(1-u)+g*u)*(1-d)+(_*(1-u)+v*u)*d)*s}function D(e){return!!(e&&e.d&&e.d.length&&e.d.some(e=>Math.abs(e)>.5))}function O(e){if(!e||typeof e!=`object`)return null;let t=e.w|0,n=e.h|0;if(t<2||n<2||t>200||n>200||!Array.isArray(e.d)||e.d.length!==t*n)return null;let r={w:t,h:n,x0:isFinite(+e.x0)?+e.x0:0,y0:isFinite(+e.y0)?+e.y0:0,x1:isFinite(+e.x1)?+e.x1:T.CW,y1:isFinite(+e.y1)?+e.y1:T.CH,d:e.d.map(e=>h(+e||0,-T.MAX,T.MAX))};return D(r)?r:null}function k(e){let t=e.hm,n=e.map;if(!D(t)||!n)return null;let r=(r,i)=>E(t,(r-e.ww/2)/n.s+n.cx,(i-e.wh/2)/n.s+n.cy),i=[e].concat(e.br||[]),a=e.width/2,o=a+100,s=a+240,c=new Map;i.forEach(e=>{let t=e.pts.length,n=new Float32Array(t),i=e.pts.map(e=>r(e[0],e[1]));for(let r=0;r<t;r++){let a=0,o=0;for(let n=-8;n<=8;n++){let s=r+n;s=e.open?h(s,0,t-1):(s%t+t)%t;let c=9-Math.abs(n);a+=i[s]*c,o+=c}n[r]=a/o}e.eh=n,e.pts.forEach((e,t)=>{let r=Math.floor(e[0]/80)+`,`+Math.floor(e[1]/80),i=c.get(r);i||c.set(r,i=[]),i.push(e[0],e[1],n[t])})});let l=-420,u=-420,d=Math.ceil((e.ww+840)/16)+1,f=Math.ceil((e.wh+840)/16)+1,p=new Float32Array(d*f),m=Math.ceil(s/80);for(let e=0;e<f;e++)for(let t=0;t<d;t++){let n=l+t*16,i=u+e*16,a=Math.floor(n/80),f=Math.floor(i/80),g=s*s,_=0,v=!1;for(let e=-m;e<=m;e++)for(let t=-m;t<=m;t++){let r=c.get(a+e+`,`+(f+t));if(r)for(let e=0;e<r.length;e+=3){let t=r[e]-n,a=r[e+1]-i,o=t*t+a*a;o<g&&(g=o,_=r[e+2],v=!0)}}let y=r(n,i);if(!v){p[e*d+t]=y;continue}let b=h((Math.sqrt(g)-o)/(s-o),0,1),x=b*b*(3-2*b);p[e*d+t]=_+(y-_)*x}return{g:p,nx:d,nz:f,x0:l,z0:u,G:16,raw:r}}function A(e,t,n){let r=e.elev;if(!r)return 0;if(r.f)return r.f(t,n);let i=(t-r.x0)/r.G,a=(n-r.z0)/r.G;if(i<0||a<0||i>=r.nx-1||a>=r.nz-1)return r.raw(t,n);let o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=r.g,d=r.nx,f=s*d+o;return(u[f]*(1-c)+u[f+1]*c)*(1-l)+(u[f+d]*(1-c)+u[f+d+1]*c)*l}function j(e,t){let n=t.jumps||(t.surf===`dirt`?`some`:`none`),r=n===`none`?[]:C(t,n);if(Array.isArray(t.jmp)&&t.jmp.length&&t.map){let e=ta(t),n=t.map,i=t.pts.length;t.jmp.forEach(a=>{if(!x[a.ty]||!Array.isArray(a.p))return;let o=(a.p[0]-n.cx)*n.s+t.ww/2,s=(a.p[1]-n.cy)*n.s+t.wh/2,c=0,l=1e18;for(let e=0;e<i;e++){let n=t.pts[e][0]-o,r=t.pts[e][1]-s,i=n*n+r*r;i<l&&(l=i,c=e)}let u=x[a.ty].len,d=e[c]-u/2;r=r.filter(e=>Math.abs(e.s0+e.len/2-(d+u/2))>(e.len+u)/2+60),r.push({ty:a.ty,s0:t.open?h(d,40,t.clen-u-40):d,len:u,h:x[a.ty].h,manual:!0})})}r.sort((e,t)=>e.s0-t.s0);try{if(t===e.TRACK_DEFS.offroad&&!t.noLiquids&&r.length>=2){ta(t);let e=t.clen,n=[];for(let t=0;t<r.length;t++){let i=r[t],a=r[(t+1)%r.length],o=i.s0+i.len+90,s=(t+1<r.length?a.s0:a.s0+e)-90;s-o>280&&n.push([s-o,o])}n.sort((e,t)=>t[0]-e[0]),[`mud`,`water`].forEach((t,i)=>{if(!n[i])return;let a=x[t].len,o=(n[i][1]+n[i][0]/2-a/2)%e;r.push({ty:t,s0:o,len:a,h:x[t].h,auto:!0})}),r.sort((e,t)=>e.s0-t.s0)}}catch(t){l(e,t)}return r}function M(){let e=-500,t=-400,n=[],r=[[1100,1200,520,95],[300,600,420,70],[1900,400,380,-45],[2100,1500,460,80],[600,1700,360,-40],[1500,300,300,55]];for(let i=0;i<40;i++)for(let a=0;a<48;a++){let o=e+3200*a/47,s=t+2750*i/39,c=0;r.forEach(([e,t,n,r])=>{let i=((o-e)**2+(s-t)**2)/(n*n);c+=r*Math.exp(-i)}),n.push(Math.round(c))}return{w:48,h:40,x0:e,y0:t,x1:2700,y1:2350,d:n}}var N={mud:{grip:.6,k0:.45,k1:.001,col:[.27,.19,.11],spray:[.32,.23,.14]},water:{grip:.75,k0:.15,k1:.003,col:[.17,.32,.4],spray:[.82,.88,.95]}};function P(e,t,n,r){if(!n||!n.feat||!n.feat.some(e=>x[e.ty]&&x[e.ty].liq))return;let i=(i,a,o)=>{let s=i.liq;if(a||(s=(x[w(n,i.x,i.y,i.gi||i.i||0).ty]||{}).liq||null),!s||i.air)return;let c=N[s],l=Math.hypot(i.vx,i.vy),u=(c.k0+c.k1*l)*(s===`mud`?1.3-.6*o:1.2-.5*o),d=Math.exp(-Math.max(0,u)*r);if(i.vx*=d,i.vy*=d,a&&t.parts&&l>40){let n=Math.min(4,Math.round(l/120+e.env.random()));for(let r=0;r<n&&t.parts.length<420;r++){let n=e.env.random()*6.283;t.parts.push({x:i.x+(e.env.random()-.5)*30,y:i.y+(e.env.random()-.5)*30,h:(i.z||0)+3,vx:i.vx*.25+Math.cos(n)*l*.25,vy:i.vy*.25+Math.sin(n)*l*.25,vh:12+e.env.random()*l*.08,l:0,m:.6+e.env.random()*.5,r:(s===`water`?7:5)+e.env.random()*6,c:c.spray,a:s===`water`?.8:1})}}};if(i(t,!0,h(e.P.dirtK==null?e.P.offroad:e.P.dirtK,0,1)),t.bots)for(let e of t.bots)i(e,!1,h(e.P&&e.P.offroad||0,0,1))}function F(e,t){let n=e.TOUGE.areas[t.dem];if(!n._h){let e=atob(n.d),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);n._h=new Int16Array(t.buffer)}return n}function I(e,t,n){let r=new Float32Array(t),i=new Float64Array(t+1);for(let n=0;n<t;n++)i[n+1]=i[n]+e[n];for(let e=0;e<t;e++){let a=Math.max(0,e-n),o=Math.min(t-1,e+n);r[e]=(i[o+1]-i[a])/(o-a+1)}return r}function ee(e,t){let n=F(e,t),r=n._h,i=n.nx,a=n.nz,o=n.G,s=n.x0,c=n.z0,l=(e,t)=>{let n=(e-s)/o,l=(t-c)/o;n=n<0?0:n>i-1.001?i-1.001:n,l=l<0?0:l>a-1.001?a-1.001:l;let u=n|0,d=l|0,f=n-u,p=l-d,m=d*i+u;return(r[m]*(1-f)+r[m+1]*f)*(1-p)+(r[m+i]*(1-f)+r[m+i+1]*f)*p},u=t.pts,d=u.length,f=new Float32Array(d);for(let e=0;e<d;e++)f[e]=l(u[e][0],u[e][1]);let p=I(I(f,d,60),d,60),m=t.width/2+14,h=m+280,g=new Map,_=(e,t)=>e*1048576+t;for(let e=0;e<d;e++){let t=u[e][0],n=u[e][1],r=p[e],i=Math.floor((t-h)/16),a=Math.ceil((t+h)/16),o=Math.floor((n-h)/16),s=Math.ceil((n+h)/16);for(let c=i>>5;c<=a>>5;c++)for(let l=o>>5;l<=s>>5;l++){let u=g.get(_(c,l));u||(u={d:new Float32Array(1024).fill(1e12),d2:new Float32Array(1024).fill(1e12),i:new Int32Array(1024).fill(-1e6),h:new Float32Array(1024),c:new Uint8Array(1024)},g.set(_(c,l),u));let d=Math.max(i,c<<5),f=Math.min(a,(c<<5)+31),p=Math.max(o,l<<5),m=Math.min(s,(l<<5)+31);for(let i=p;i<=m;i++){let a=i*16-n,o=(i&31)<<5;for(let n=d;n<=f;n++){let i=n*16-t,s=i*i+a*a,c=o|n&31;Math.abs(e-u.i[c])>80?s<u.d[c]?(u.d2[c]=u.d[c],u.d[c]=s,u.i[c]=e,u.h[c]=r):s<u.d2[c]&&(u.d2[c]=s):s<u.d[c]&&(u.d[c]=s,u.i[c]=e,u.h[c]=r)}}}}let v=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-m)/280)),i=r*r*(3-2*r);return e+(t-e)*i};g.forEach((e,t)=>{let n=Math.floor(t/1048576+1e-9),r=t-n*1048576;for(let t=0;t<1024;t++){let i=(n<<5)+(t&31),a=(r<<5)+(t>>5),o=l(i*16,a*16);if(e.d[t]>=1e12){e.h[t]=o;continue}let s=Math.sqrt(e.d[t]),c=Math.sqrt(e.d2[t]);s<h&&c-s<48&&Math.abs(p[e.i[t]]-v(e.h[t],o,s))>=0&&(e.c[t]=+(c<h)),e.h[t]=v(e.h[t],o,s)}e.d=e.d2=e.i=null});let y=(n,r)=>{let i=ea(e,t,n,r);return v(p[i.mi],l(n,r),i.md)},b=-1,x=null,S=(e,t)=>{let n=_(e>>5,t>>5);return n!==b&&(b=n,x=g.get(n)||null),x?x.h[(t&31)<<5|e&31]:l(e*16,t*16)},C=(e,t)=>{let n=_(e>>5,t>>5);return n!==b&&(b=n,x=g.get(n)||null),x?x.c[(t&31)<<5|e&31]:0};return{f:(e,t)=>{let n=e/16,r=t/16,i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a;if(C(i,a)|C(i+1,a)|C(i,a+1)|C(i+1,a+1))return y(e,t);let c=S(i,a),l=S(i+1,a),u=S(i,a+1),d=S(i+1,a+1);return(c*(1-o)+l*o)*(1-s)+(u*(1-o)+d*o)*s},raw:l,eh:p,area:n,x0:0,z0:0,G:16,nx:0,nz:0}}function L(e,t,n,r){let i=e._walls;if(!i||!i.length)return!1;if(!e._wg){let t=new Map;for(let e of i){let n=Math.hypot(e.hx,e.hz);for(let r=Math.floor((e.x-n)/150);r<=Math.floor((e.x+n)/150);r++)for(let i=Math.floor((e.z-n)/150);i<=Math.floor((e.z+n)/150);i++){let n=r*65536+i,a=t.get(n);a||t.set(n,a=[]),a.push(e)}}e._wg=t}let a=e._wg.get(Math.floor(t/150)*65536+Math.floor(r/150));if(!a)return!1;for(let e of a){if(n>e.top+6)continue;let i=t-e.x,a=r-e.z,o=i*e.c-a*e.s,s=i*e.s+a*e.c;if(Math.abs(o)<e.hx&&Math.abs(s)<e.hz)return!0}return!1}var te={cone:{r:3.8,m:4,tip:1,h:3.6,e:.5,fr:2.2},drum:{r:5.2,m:30,tip:1,h:5.2,e:.4,fr:2.6},tyre:{r:7.2,m:160,tip:0,h:0,e:.25,fr:5},water:{r:6.8,m:240,tip:0,h:0,e:.2,fr:6}};function ne(e,t){if(t._props)return t._props;let n=[];if(t.pad)return t._props=n,n;let r=t.pts.length,i=t.width/2,a=na(t),o=v(9173+r*31),s=Math.round,c=(r,a,o)=>{let s=ea(e,t,r,a);if(s.d<i+o+3||t.elev&&t.elev.eh&&Math.abs(A(t,r,a)-t.elev.eh[s.mi])>8||t._walls&&L(t,r,0,a))return!1;if(t.colG){let e=t.colG.get(Math.floor(r/t.colC)+`,`+Math.floor(a/t.colC));if(e){for(let t of e)if(si(t,r,a,o+4))return!1}}for(let e of n)if((e.x-r)**2+(e.y-a)**2<(te[e.t].r+o+3)**2)return!1;for(let e of t._cap||[])if((e.x-r)**2+(e.y-a)**2<(Math.max(e.D.hx,e.D.hz)+o+4)**2)return!1;return!0},l=(e,r,i,a)=>{if(t.theme===`touge`&&e!==`cone`)return;let s=t.pts[ra(t,r)],l=t.nrm[ra(t,r)],u=t.tan[ra(t,r)],d=s[0]+l[0]*i+u[0]*(a||0),f=s[1]+l[1]*i+u[1]*(a||0);c(d,f,te[e].r)&&n.push({t:e,x:d,y:f,ry:Math.atan2(u[1],u[0])+(e===`water`?0:o()*6.28)})};(t.cones||[]).forEach(e=>{c(e[0],e[1],3.8)&&n.push({t:`cone`,x:e[0],y:e[1],ry:0})});let u=t.open?r-12:r,d=-1e9;for(let e=8;e<u;e++){let n=Math.abs(t.kap[e]);if(n<1/700)continue;let r=Math.abs(t.kap[ra(t,e-1)]),c=Math.abs(t.kap[ra(t,e+1)]);if(n<r||n<c||e-d<s(500/a))continue;d=e;let u=Math.sign(t.kap[e]);for(let t=-1;t<=1;t++)l(`cone`,e+s(t*38/a),u*(i+12));let f=o()<.55?`tyre`:`water`,p=e+s(90/a);for(let e=0;e<(f===`tyre`?4:3);e++)l(f,p+s(e*(f===`tyre`?15:14)/a),-u*(i+44));o()<.5&&l(`drum`,p+s(80/a),-u*(i+30))}let f=0;for(let e=10;e<u;e+=2){if((f+=a*2)<1100||Math.abs(t.kap[e])>625e-6)continue;f=0;let n=o()<.5?1:-1;l(`drum`,e,n*(i+26)),l(`drum`,e+s(12/a),n*(i+30))}return t._props=n.slice(0,160),t._props}function re(e,t,n){t.props=[],e.save.opts.props!==!1&&!n.pad&&(t.props=ne(e,n).map(e=>R(te[e.t],e.t,e.x,e.y,e.ry,0)),t.cones=[]),n._cap&&n._cap.forEach(e=>t.props.push(R(e.D,`cap`,e.x,e.y,0,e.yb)))}function R(e,t,n,r,i,a){return{D:e,t,x:n,y:r,vx:0,vy:0,ry:i,yb:a,w:0,tilt:0,tv:0,dir:0,spin:0,hit:!1,fallen:!1}}function z(e,t,n){let r=e.D;if(!(!r.tip||e.tilt>.02)&&(e.tv=Math.max(e.tv,(r.t0||1.5)+n*.02),e.dir=t,r.shape===`b`)){let n=e.yb,i=Math.cos(t)*Math.cos(n)-Math.sin(t)*Math.sin(n),a=Math.cos(t)*Math.sin(n)+Math.sin(t)*Math.cos(n);e.piv=Math.abs(i)*r.hx+Math.abs(a)*r.hz}}function ie(e,t,n,r,i){var a,o;let s=n.D,c=(t.P||e.P).mass||1900,l=0;if(n.fallen)return 0;let u=s.shape===`b`?(a=n.D,o=n.yb,{t:1,x:n.x,z:n.y,hx:a.hx,hz:a.hz,c:Math.cos(o),s:Math.sin(o)}):null;for(let[a,o,d,f,p]of ci(t)){let m,h,g,_,v;if(u){let e=si(u,a,o,d);if(!e)continue;m=-e[0],h=-e[1],g=e[2],_=a-e[0]*d,v=o-e[1]*d}else{let e=n.x-a,t=n.y-o,r=Math.hypot(e,t);if((g=d+s.r-r)<=0)continue;m=r>.001?e/r:1,h=r>.001?t/r:0,_=a+m*d,v=o+h*d}let y=c/(c+s.m),b=s.m/(c+s.m);n.x+=m*g*y,n.y+=h*g*y,t.x-=m*g*b,t.y-=h*g*b;let x=_-n.x,S=v-n.y,C=-n.w,w=n.vx-C*S,T=n.vy+C*x,E=t.av||0,D=t.vx-E*p,O=t.vy+E*f,k=(D-w)*m+(O-T)*h;if(k<=0)continue;let A=s.I||s.m*s.r*s.r*.5,j=x*h-S*m,M=(1+s.e)*k/(1/c+1/s.m+j*j/A),N=s.tip&&s.shape!==`b`?(e.env.random()-.5)*k*.25:0;n.vx+=m*M/s.m+N,n.vy+=h*M/s.m+N,t.vx-=m*M/c,t.vy-=h*M/c,u?n.w-=j*M/A:n.w+=(e.env.random()-.5)*k*(s.tip?.05:.012),s.tip&&k>(s.tipV||70)&&z(n,Math.atan2(n.vy,n.vx),k),n.hit||(n.hit=!0,r&&(i.propsHit=(i.propsHit||0)+1)),l=Math.max(l,k*Math.min(1,s.m/120))}return l}function ae(e,t,n,r){let i=t.props;if(!i||!i.length)return;let a=[t].concat(t.bots||[]);for(let o of i){let i=o.D;if(o.vx||o.vy){o.x+=o.vx*r,o.y+=o.vy*r;let e=Math.hypot(o.vx,o.vy),t=Math.exp(-(o.tilt>.5?i.fr*1.8:i.fr)*r),a=Math.max(0,e*t-(i.tip&&i.shape!==`b`?4:30)*r);if(a<2?o.vx=o.vy=0:(o.vx*=a/e,o.vy*=a/e),n.colG){let e=i.shape===`b`?Math.min(i.hx,i.hz):i.r,t=n.colG.get(Math.floor(o.x/n.colC)+`,`+Math.floor(o.y/n.colC));if(t)for(let n of t){let t=si(n,o.x,o.y,e);if(!t)continue;o.x+=t[0]*t[2],o.y+=t[1]*t[2];let r=o.vx*t[0]+o.vy*t[1];r<0&&(o.vx-=1.4*r*t[0],o.vy-=1.4*r*t[1])}}}o.w&&(i.shape===`b`?o.yb+=o.w*r:o.ry+=o.w*r,o.w*=Math.exp(-(i.shape===`b`?2.5:3)*r),Math.abs(o.w)<.03&&(o.w=0)),i.tip&&o.tilt<Math.PI/2-.02&&(o.tv||o.tilt>0)&&(o.tv+=9*Math.sin(o.tilt+.05)*r,o.tilt=Math.min(Math.PI/2-.02,o.tilt+o.tv*r),o.tilt>1.2&&i.shape===`b`&&(o.fallen=!0)),i.tip&&i.shape!==`b`&&(o.spin+=Math.hypot(o.vx,o.vy)*(o.tilt>1?.2/i.r:.01)*r);let s=60+(i.shape===`b`?Math.max(i.hx,i.hz):i.r);for(let n=0;n<a.length;n++){let r=a[n],c=o.x-r.x,l=o.y-r.y;if(c*c+l*l>s*s)continue;let u=ie(e,r,o,n===0,t);n===0&&u>70&&i.m>=100&&ui(e,t,u,!0)}}let o=e=>e.D.shape===`b`?Math.min(e.D.hx,e.D.hz):e.D.r;for(let e of i){if(!e.vx&&!e.vy)continue;let t=e.D,n=o(e);for(let r of i){if(e===r||r.fallen)continue;let i=r.D,a=r.x-e.x,s=r.y-e.y,c=n+o(r);if(a*a+s*s>=c*c)continue;let l=Math.hypot(a,s)||.001,u=a/l,d=s/l,f=c-l,p=i.m/(t.m+i.m),m=t.m/(t.m+i.m);e.x-=u*f*p,e.y-=d*f*p,r.x+=u*f*m,r.y+=d*f*m;let h=(e.vx-r.vx)*u+(e.vy-r.vy)*d;if(h<=0)continue;let g=1.3*h/(1/t.m+1/i.m);e.vx-=u*g/t.m,e.vy-=d*g/t.m,r.vx+=u*g/i.m,r.vy+=d*g/i.m,i.tip&&h>(i.tipV||40)&&z(r,Math.atan2(d,u),h)}}}var oe=()=>({fair:{name:`Fairlane Sweepers`,desc:`Big, fast, flowing sweepers. Min corner radius ~490. Perfect for learning to hold a long slide.`,stars:1,width:240,theme:`fair`,ctrl:[[2385,705],[2471,753],[2557,799],[2645,843],[2732,888],[2818,935],[2901,987],[2980,1045],[3051,1112],[3114,1188],[3163,1272],[3198,1363],[3217,1459],[3217,1557],[3200,1653],[3164,1745],[3112,1827],[3045,1899],[2967,1958],[2880,2003],[2788,2034],[2691,2053],[2594,2060],[2496,2060],[2398,2056],[2300,2049],[2202,2044],[2104,2041],[2006,2043],[1908,2049],[1811,2059],[1714,2074],[1617,2090],[1521,2106],[1424,2120],[1326,2129],[1228,2131],[1131,2123],[1035,2103],[942,2071],[855,2026],[776,1968],[706,1900],[647,1822],[600,1736],[565,1644],[542,1549],[531,1452],[530,1354],[538,1256],[553,1159],[575,1064],[603,970],[636,878],[675,788],[721,701],[772,618],[831,539],[898,467],[972,403],[1053,348],[1140,304],[1233,272],[1329,253],[1427,247],[1524,254],[1620,274],[1714,303],[1804,342],[1890,388],[1974,439],[2056,492],[2137,547],[2219,601],[2301,654]]},depot:{name:`Dearborn Depot`,desc:`Long straights into wide, committed corners between containers and warehouses.`,stars:2,width:230,theme:`depot`,ctrl:[[2319,1656],[2340,1762],[2365,1869],[2361,1977],[2320,2078],[2248,2159],[2152,2211],[2045,2227],[1938,2206],[1845,2150],[1777,2066],[1739,1963],[1721,1856],[1683,1754],[1614,1670],[1521,1613],[1415,1592],[1307,1608],[1211,1660],[1137,1739],[1070,1826],[984,1892],[881,1925],[772,1921],[671,1881],[590,1808],[539,1713],[523,1605],[544,1499],[600,1406],[685,1338],[788,1302],[896,1298],[1005,1294],[1109,1261],[1196,1195],[1255,1105],[1282,999],[1273,891],[1245,785],[1233,677],[1255,571],[1312,478],[1398,411],[1501,376],[1609,379],[1711,418],[1793,489],[1846,584],[1870,690],[1894,797],[1948,891],[2030,963],[2131,1002],[2240,1004],[2343,970],[2429,903],[2495,816],[2570,737],[2666,687],[2774,672],[2880,694],[2972,752],[3040,837],[3074,940],[3071,1049],[3032,1150],[2960,1232],[2865,1285],[2758,1303],[2649,1301],[2541,1318],[2445,1368],[2371,1447],[2327,1547]]},ridge:{name:`Ridge Run`,desc:`Golden-hour mountain esses. Linked sweepers that reward rhythm and angle.`,stars:3,width:220,theme:`ridge`,ctrl:[[2192,1735],[2111,1794],[2055,1876],[2029,1973],[2015,2073],[1976,2165],[1908,2238],[1820,2284],[1720,2297],[1623,2276],[1538,2222],[1477,2143],[1446,2048],[1449,1948],[1486,1855],[1536,1768],[1561,1672],[1552,1572],[1509,1481],[1438,1411],[1348,1368],[1248,1359],[1151,1384],[1057,1419],[957,1423],[862,1394],[782,1333],[727,1250],[704,1152],[716,1053],[761,963],[833,894],[925,854],[1025,847],[1121,874],[1214,912],[1314,921],[1411,896],[1493,839],[1552,758],[1580,662],[1585,562],[1611,465],[1668,383],[1750,325],[1846,298],[1946,306],[2037,347],[2109,417],[2153,506],[2164,606],[2140,703],[2086,788],[2035,873],[2014,971],[2029,1070],[2075,1159],[2149,1226],[2242,1264],[2342,1268],[2438,1239],[2530,1201],[2630,1193],[2726,1220],[2808,1278],[2865,1360],[2891,1457],[2882,1557],[2840,1648],[2769,1719],[2679,1761],[2580,1771],[2482,1747],[2388,1713],[2288,1707]]},ddc:{name:`DDC Handling Track`,desc:`Traced from the Dearborn handling course layout: a very long, wide proving ground with a fast back straight, big sweepers and a technical infield. Tightest corner about 120.`,stars:3,width:190,theme:`ddc`,ww:8631,wh:3467,ctrl:[[5747,2103],[5707,2103],[5667,2103],[5627,2103],[5587,2102],[5547,2099],[5507,2097],[5467,2095],[5427,2092],[5387,2090],[5347,2088],[5307,2085],[5267,2081],[5228,2076],[5188,2071],[5148,2064],[5109,2056],[5070,2046],[5032,2036],[4994,2023],[4957,2008],[4920,1993],[4883,1978],[4845,1963],[4809,1947],[4772,1931],[4735,1916],[4697,1903],[4659,1891],[4621,1878],[4585,1862],[4550,1842],[4515,1822],[4478,1806],[4441,1792],[4403,1779],[4366,1765],[4328,1751],[4291,1737],[4253,1722],[4216,1707],[4180,1691],[4143,1675],[4106,1659],[4070,1641],[4036,1621],[4001,1601],[3966,1582],[3929,1568],[3890,1555],[3852,1543],[3814,1531],[3776,1519],[3738,1506],[3701,1492],[3664,1476],[3628,1458],[3593,1440],[3557,1421],[3522,1403],[3486,1384],[3451,1365],[3417,1344],[3383,1323],[3348,1303],[3312,1286],[3275,1270],[3237,1259],[3199,1247],[3162,1230],[3128,1210],[3093,1190],[3057,1173],[3018,1162],[2979,1156],[2939,1150],[2900,1143],[2860,1138],[2820,1136],[2780,1135],[2740,1133],[2700,1130],[2660,1129],[2620,1128],[2580,1126],[2540,1123],[2501,1118],[2461,1111],[2422,1102],[2384,1089],[2347,1075],[2310,1060],[2274,1043],[2239,1022],[2207,999],[2175,974],[2144,949],[2113,924],[2082,899],[2052,872],[2023,845],[1993,819],[1961,794],[1928,771],[1894,750],[1859,731],[1822,716],[1783,706],[1743,703],[1703,705],[1663,707],[1623,709],[1583,712],[1543,715],[1504,721],[1466,733],[1429,749],[1392,764],[1355,780],[1319,796],[1283,814],[1247,831],[1210,847],[1173,863],[1137,880],[1101,898],[1065,916],[1029,933],[993,950],[958,969],[925,991],[893,1016],[864,1043],[837,1073],[814,1106],[794,1140],[775,1175],[756,1211],[738,1246],[725,1284],[715,1323],[709,1363],[705,1402],[704,1442],[705,1482],[706,1522],[707,1562],[708,1602],[710,1642],[715,1682],[723,1721],[732,1760],[743,1799],[756,1837],[770,1874],[787,1910],[807,1945],[831,1977],[857,2007],[886,2035],[916,2061],[947,2087],[979,2111],[1011,2135],[1044,2157],[1080,2176],[1116,2192],[1154,2206],[1192,2217],[1231,2226],[1271,2231],[1311,2232],[1351,2231],[1391,2228],[1431,2224],[1470,2219],[1510,2212],[1548,2202],[1586,2189],[1624,2175],[1661,2161],[1699,2147],[1736,2133],[1774,2119],[1812,2106],[1850,2095],[1889,2084],[1927,2073],[1965,2059],[2002,2044],[2040,2033],[2080,2030],[2120,2033],[2159,2041],[2197,2052],[2235,2067],[2272,2082],[2309,2097],[2346,2112],[2384,2124],[2423,2131],[2463,2135],[2503,2137],[2543,2137],[2583,2136],[2623,2132],[2662,2124],[2702,2117],[2741,2112],[2781,2109],[2821,2107],[2861,2106],[2901,2107],[2941,2109],[2981,2109],[3021,2109],[3061,2109],[3101,2107],[3141,2104],[3181,2099],[3220,2093],[3260,2085],[3299,2077],[3338,2067],[3376,2056],[3414,2042],[3450,2025],[3486,2007],[3521,1988],[3557,1971],[3595,1957],[3633,1947],[3673,1939],[3712,1935],[3752,1933],[3792,1933],[3832,1933],[3872,1934],[3912,1937],[3952,1942],[3991,1950],[4029,1964],[4065,1981],[4101,1999],[4136,2017],[4171,2036],[4206,2057],[4240,2077],[4275,2098],[4310,2117],[4345,2135],[4379,2156],[4412,2179],[4446,2200],[4482,2218],[4519,2234],[4556,2248],[4594,2262],[4632,2273],[4671,2283],[4710,2291],[4750,2298],[4789,2303],[4829,2308],[4869,2315],[4908,2322],[4947,2329],[4987,2335],[5026,2342],[5066,2349],[5105,2355],[5145,2360],[5184,2367],[5224,2376],[5263,2383],[5303,2387],[5343,2389],[5383,2390],[5422,2394],[5462,2401],[5501,2410],[5539,2421],[5577,2435],[5612,2454],[5646,2474],[5680,2496],[5713,2518],[5746,2542],[5778,2566],[5811,2589],[5844,2610],[5880,2628],[5918,2642],[5956,2653],[5995,2661],[6035,2666],[6075,2671],[6115,2673],[6155,2675],[6195,2675],[6235,2675],[6275,2675],[6315,2674],[6355,2672],[6395,2671],[6435,2673],[6475,2674],[6515,2675],[6555,2675],[6595,2675],[6635,2674],[6675,2672],[6715,2669],[6755,2665],[6795,2663],[6835,2661],[6875,2661],[6915,2662],[6955,2663],[6995,2666],[7034,2670],[7074,2675],[7114,2680],[7153,2686],[7193,2693],[7232,2700],[7272,2708],[7311,2715],[7350,2721],[7390,2726],[7430,2730],[7470,2735],[7509,2740],[7549,2745],[7589,2750],[7629,2755],[7668,2759],[7708,2762],[7748,2765],[7788,2767],[7828,2764],[7866,2751],[7898,2727],[7920,2695],[7931,2656],[7930,2616],[7916,2579],[7891,2548],[7858,2526],[7820,2515],[7780,2510],[7740,2506],[7700,2500],[7661,2494],[7622,2486],[7582,2480],[7543,2475],[7503,2469],[7463,2463],[7424,2454],[7386,2443],[7348,2430],[7310,2416],[7273,2402],[7235,2388],[7198,2375],[7159,2364],[7120,2358],[7080,2355],[7040,2356],[7e3,2358],[6960,2363],[6921,2370],[6881,2377],[6842,2386],[6803,2395],[6764,2404],[6725,2412],[6685,2415],[6645,2416],[6605,2416],[6565,2414],[6525,2409],[6486,2402],[6447,2394],[6409,2381],[6372,2366],[6335,2351],[6298,2334],[6265,2313],[6235,2286],[6209,2256],[6184,2224],[6159,2193],[6132,2164],[6101,2139],[6065,2120],[6027,2109],[5987,2104],[5947,2103],[5907,2103],[5867,2103],[5827,2103],[5787,2103]]}}),se=[[0,0],[600,0],[1e3,80],[1250,300],[1300,600],[1150,850],[900,900],[700,1050],[700,1300],[950,1450],[1300,1450],[1550,1300],[1700,1e3],[1900,850],[2200,900],[2350,1200],[2300,1600],[2e3,1850],[1500,1950],[900,1950],[400,1850],[100,1600],[-50,1200],[-100,800],[-150,400],[-80,120]],ce={fig8:{n:`Figure 8`,d:`Two cone circles for constant-radius drifts and transitions, plus a slalom along the bottom edge.`,spawn:[2280,2420,0]},circle:{n:`Big circle`,d:`One large ring between two cone walls. Hold a long, fast constant-radius drift.`,spawn:[2800,2700,0]},slalom:{n:`Slalom lanes`,d:`Three slalom lanes with wide, medium and tight cone spacing.`,spawn:[700,1100,0]},gym:{n:`Gymkhana`,d:`A short course of gates, donut posts and a parking box. Link the elements in one run.`,spawn:[800,3e3,0]},open:{n:`Open pad`,d:`Empty pad with painted guide rings and no cones. Free practice.`,spawn:[2800,2600,0]}},le={x0:400,z0:400,x1:5200,z1:3400,c1:[2280,1900],c2:[3320,1900],r:430,poly:null},ue={x0:1500,z0:1500,x1:4371,z1:4569,poly:[[1748,4201],[2042,4308],[2492,4344],[3046,4557],[3104,4569],[3151,4548],[3192,4331],[3319,3514],[3356,3374],[3665,2936],[4328,2010],[4360,1938],[4369,1857],[4371,1782],[4355,1694],[4303,1644],[4233,1617],[3865,1504],[3755,1500],[3705,1532],[2883,2123],[2760,2186],[2601,2204],[2065,2128],[1891,2120],[1738,2164],[1603,2224],[1542,2245],[1500,2309],[1502,2414],[1510,2606],[1633,3450],[1715,4146]]},de={mlfull:[[2460,3775],[2469,3824],[2479,3873],[2489,3922],[2502,3970],[2517,4018],[2534,4065],[2555,4109],[2580,4153],[2608,4194],[2639,4233],[2677,4266],[2719,4292],[2765,4312],[2813,4323],[2863,4323],[2910,4307],[2947,4275],[2969,4230],[2970,4181],[2952,4135],[2918,4098],[2873,4078],[2825,4065],[2776,4052],[2730,4035],[2690,4005],[2662,3964],[2644,3918],[2632,3869],[2625,3820],[2620,3770],[2617,3721],[2622,3671],[2648,3630],[2694,3613],[2740,3629],[2773,3665],[2796,3710],[2815,3756],[2839,3800],[2872,3837],[2915,3859],[2965,3861],[3009,3840],[3045,3805],[3069,3761],[3081,3713],[3088,3664],[3095,3614],[3101,3565],[3108,3515],[3116,3466],[3129,3418],[3147,3371],[3169,3327],[3193,3283],[3218,3240],[3242,3196],[3267,3153],[3291,3110],[3316,3066],[3341,3023],[3367,2981],[3397,2940],[3427,2901],[3458,2862],[3489,2822],[3519,2783],[3550,2744],[3581,2704],[3612,2665],[3643,2626],[3674,2587],[3705,2548],[3736,2509],[3767,2470],[3798,2431],[3828,2392],[3859,2352],[3889,2312],[3919,2272],[3949,2232],[3979,2193],[4009,2153],[4038,2113],[4065,2071],[4084,2025],[4094,1976],[4095,1926],[4085,1877],[4066,1831],[4039,1790],[4004,1754],[3963,1726],[3917,1707],[3868,1699],[3818,1699],[3769,1706],[3721,1720],[3676,1742],[3635,1770],[3599,1804],[3571,1845],[3555,1892],[3546,1941],[3546,1991],[3557,2040],[3578,2085],[3601,2129],[3621,2175],[3632,2223],[3632,2273],[3623,2322],[3606,2369],[3578,2410],[3543,2446],[3501,2473],[3455,2490],[3405,2494],[3357,2482],[3314,2458],[3278,2423],[3250,2382],[3222,2341],[3190,2302],[3151,2271],[3105,2252],[3057,2240],[3007,2234],[2958,2239],[2911,2256],[2866,2276],[2820,2296],[2773,2314],[2726,2330],[2678,2343],[2629,2353],[2580,2358],[2530,2361],[2480,2362],[2430,2364],[2380,2367],[2331,2373],[2282,2383],[2234,2397],[2187,2414],[2144,2438],[2104,2469],[2070,2505],[2043,2547],[2021,2592],[2006,2639],[1999,2688],[2001,2738],[2012,2787],[2032,2832],[2055,2876],[2081,2919],[2108,2961],[2135,3003],[2162,3045],[2191,3086],[2219,3126],[2247,3168],[2274,3210],[2299,3253],[2322,3297],[2342,3343],[2361,3389],[2378,3436],[2393,3484],[2406,3532],[2419,3580],[2430,3628],[2440,3677],[2450,3726]],mlouter:[[2460,3775],[2469,3824],[2479,3873],[2489,3922],[2502,3970],[2517,4018],[2534,4065],[2555,4110],[2580,4153],[2608,4195],[2639,4233],[2677,4266],[2719,4292],[2765,4312],[2814,4323],[2864,4323],[2910,4307],[2947,4274],[2972,4231],[2986,4183],[2997,4134],[3007,4085],[3018,4036],[3028,3988],[3038,3939],[3048,3890],[3058,3841],[3068,3792],[3077,3743],[3084,3693],[3091,3644],[3097,3594],[3104,3545],[3111,3496],[3121,3447],[3136,3399],[3155,3353],[3179,3309],[3203,3265],[3228,3222],[3252,3179],[3277,3135],[3301,3092],[3326,3048],[3351,3005],[3379,2964],[3409,2924],[3440,2885],[3471,2845],[3501,2806],[3532,2766],[3563,2727],[3594,2688],[3625,2649],[3656,2610],[3687,2571],[3718,2531],[3749,2492],[3780,2453],[3811,2414],[3841,2375],[3872,2335],[3902,2295],[3932,2255],[3962,2215],[3992,2175],[4022,2135],[4051,2095],[4074,2051],[4090,2004],[4096,1954],[4092,1904],[4078,1857],[4055,1812],[4024,1774],[3986,1741],[3943,1716],[3895,1702],[3846,1698],[3796,1701],[3747,1711],[3700,1729],[3657,1754],[3618,1784],[3578,1815],[3538,1844],[3497,1873],[3457,1902],[3416,1931],[3376,1960],[3335,1989],[3294,2018],[3254,2047],[3213,2076],[3172,2105],[3131,2134],[3089,2160],[3046,2185],[3002,2209],[2958,2233],[2913,2254],[2868,2275],[2822,2295],[2775,2313],[2728,2329],[2680,2343],[2631,2353],[2582,2358],[2532,2361],[2482,2362],[2432,2364],[2382,2367],[2332,2373],[2284,2383],[2236,2396],[2189,2414],[2145,2437],[2105,2468],[2071,2504],[2044,2546],[2022,2590],[2006,2638],[1999,2687],[2001,2737],[2012,2785],[2031,2832],[2055,2876],[2081,2918],[2107,2960],[2134,3002],[2162,3044],[2190,3085],[2219,3126],[2247,3167],[2274,3209],[2299,3253],[2321,3297],[2342,3342],[2361,3389],[2378,3436],[2393,3483],[2406,3531],[2419,3580],[2430,3628],[2440,3677],[2450,3726]],mlwest:[[2610,4212],[2649,4244],[2689,4274],[2732,4298],[2779,4316],[2828,4325],[2877,4321],[2922,4299],[2955,4263],[2977,4218],[2990,4170],[3e3,4121],[3010,4072],[3020,4023],[3030,3974],[3041,3925],[3051,3877],[3061,3828],[3071,3779],[3079,3730],[3086,3680],[3092,3631],[3099,3581],[3105,3532],[3113,3483],[3124,3434],[3140,3387],[3161,3341],[3185,3298],[3209,3254],[3234,3211],[3259,3167],[3283,3124],[3308,3081],[3333,3037],[3358,2994],[3387,2954],[3417,2914],[3448,2875],[3479,2835],[3509,2796],[3540,2757],[3570,2717],[3601,2678],[3632,2639],[3663,2600],[3694,2561],[3725,2522],[3756,2483],[3788,2444],[3818,2405],[3849,2365],[3879,2325],[3909,2285],[3939,2245],[3969,2206],[3999,2166],[4029,2126],[4057,2085],[4079,2040],[4092,1992],[4096,1942],[4090,1893],[4074,1846],[4048,1803],[4016,1765],[3977,1734],[3932,1712],[3884,1700],[3834,1698],[3784,1703],[3736,1714],[3690,1734],[3648,1760],[3609,1791],[3569,1821],[3529,1851],[3488,1880],[3448,1909],[3407,1938],[3367,1967],[3326,1996],[3285,2025],[3245,2054],[3204,2083],[3163,2112],[3122,2140],[3079,2165],[3036,2190],[2993,2214],[2948,2238],[2903,2259],[2858,2280],[2812,2299],[2765,2317],[2718,2332],[2670,2345],[2621,2354],[2571,2359],[2521,2361],[2471,2363],[2422,2365],[2372,2367],[2322,2362],[2278,2340],[2239,2309],[2201,2276],[2161,2247],[2115,2226],[2067,2214],[2018,2208],[1968,2207],[1918,2211],[1869,2218],[1820,2227],[1771,2240],[1727,2261],[1692,2296],[1673,2342],[1670,2392],[1681,2440],[1703,2485],[1729,2527],[1757,2569],[1784,2611],[1810,2653],[1837,2695],[1863,2738],[1890,2780],[1916,2822],[1943,2864],[1970,2906],[1996,2949],[2023,2991],[2049,3033],[2076,3075],[2102,3117],[2129,3160],[2156,3202],[2182,3244],[2208,3287],[2233,3330],[2257,3374],[2279,3418],[2298,3464],[2314,3512],[2327,3560],[2339,3608],[2350,3657],[2362,3706],[2373,3754],[2385,3803],[2396,3851],[2408,3900],[2419,3948],[2431,3997],[2443,4045],[2459,4092],[2484,4135],[2521,4168],[2566,4190]],mleast:[[3084,3639],[3057,3598],[3037,3552],[3019,3506],[3003,3458],[2990,3410],[2979,3361],[2968,3312],[2958,3263],[2943,3215],[2923,3170],[2892,3130],[2850,3102],[2803,3086],[2754,3080],[2704,3082],[2654,3091],[2605,3099],[2555,3102],[2505,3096],[2458,3081],[2414,3057],[2376,3024],[2349,2983],[2331,2936],[2321,2887],[2319,2837],[2329,2788],[2355,2745],[2393,2714],[2437,2689],[2482,2667],[2527,2646],[2573,2627],[2619,2607],[2666,2587],[2711,2567],[2757,2547],[2803,2526],[2848,2505],[2894,2486],[2942,2471],[2992,2472],[3037,2492],[3071,2529],[3092,2574],[3105,2622],[3113,2672],[3121,2721],[3138,2768],[3174,2802],[3219,2824],[3268,2832],[3318,2831],[3368,2822],[3415,2806],[3460,2784],[3503,2759],[3546,2732],[3535,2762],[3505,2802],[3474,2841],[3443,2881],[3412,2920],[3382,2960],[3354,3001],[3328,3045],[3304,3088],[3279,3132],[3254,3175],[3229,3219],[3205,3262],[3180,3306],[3157,3350],[3137,3396],[3122,3444],[3111,3493],[3104,3542],[3097,3592]]},fe={mlfull:{n:`Full course`,d:`The long route: the outer loop with both infield hairpin sections, about 0.88 km.`},mlouter:{n:`Outer loop`,d:`Flowing outer loop, about 0.73 km: a long sweeper, the far hairpin and the back straight.`},mlwest:{n:`Long west`,d:`Outer loop with the wide western bypass, about 0.8 km. Fast entries.`},mleast:{n:`East infield`,d:`Short, tight infield loop, about 0.39 km. Transition practice.`},mlopen:{n:`Open pad`,d:`Every layout painted faintly, no cones. Make your own lines on the whole pad.`}},pe={fair:`Fairlane - sunny, trees`,depot:`Depot - industrial, overcast`,ridge:`Ridge - golden hour, pines`,ddc:`Proving ground - bright, open`,city:`City - concrete, late afternoon`,dirt:`Off-road - dusty dirt with jumps (experimental)`,touge:`Touge - mountain road, dense forest, guard rails`},me={tyres:{m:160,e:.25,fr:5,tip:0},hay:{m:220,e:.15,fr:6,tip:0},flag:{m:30,e:.3,fr:4,tip:1,tipV:25,t0:2},bill:{m:420,e:.2,fr:6,tip:1,tipV:60,t0:1},light:{m:320,e:.2,fr:6,tip:1,tipV:55,t0:1},hoard:{m:140,e:.3,fr:5,tip:1,tipV:45,t0:1.5},board:{m:25,e:.3,fr:4,tip:1,tipV:20,t0:2.2},glh:{m:300,e:.2,fr:6,tip:1,tipV:55,t0:1},zflag:{m:18,e:.3,fr:4,tip:1,tipV:15,t0:2.5},flood:{m:260,e:.2,fr:6,tip:1,tipV:50,t0:1}},he={eighth:{n:`1/8 mile`,ft:660},quarter:{n:`1/4 mile`,ft:1320}},ge={fair:`drift`,depot:`drift`,ridge:`drift`,skid:`drift`,motorlandsp:`drift`,ebisukita:`drift`,ddc:`race drift`,ebisunishi:`race drift`,lydden:`race drift`,offroad:`off`,drag:`drag`};function _e(e,t,n){if(e.SKID.poly)return Se(t,n,e.SKID.poly);let r=Math.max(e.SKID.x0-t,0,t-e.SKID.x1),i=Math.max(e.SKID.z0-n,0,n-e.SKID.z1);return Math.hypot(r,i)}function ve(e,t){if(fe[t])return xe(t);t=t||e.save.padLayout||`fig8`;let n=[],r=(e,t,r,i)=>{let a=Math.max(3,Math.round(6.28319*t/r));for(let r=0;r<a;r++){let o=r/a*6.28319,s=e[0]+Math.cos(o)*t,c=e[1]+Math.sin(o)*t;i&&i(s,c)||n.push([s,c])}},i=(e,t,r,i)=>{let a=-Math.sin(r),o=Math.cos(r);n.push([e+a*i/2,t+o*i/2],[e-a*i/2,t-o*i/2])};if(t===`fig8`){r(e.SKID.c1,200,44),r(e.SKID.c2,200,44),r(e.SKID.c1,660,90,(t,n)=>Math.hypot(t-e.SKID.c2[0],n-e.SKID.c2[1])<700),r(e.SKID.c2,660,90,(t,n)=>Math.hypot(t-e.SKID.c1[0],n-e.SKID.c1[1])<700);for(let e=1300;e<=4300;e+=160)n.push([e,3150+(e/160%2?-28:28)])}if(t===`circle`&&(r([2800,1900],470,60),r([2800,1900],930,110),r([2800,1900],26,10)),t===`slalom`&&[[1100,230],[1900,175],[2700,135]].forEach(([e,t])=>{for(let r=1e3;r<=4600;r+=t)n.push([r,e])}),t===`gym`){i(1250,3e3,0,140),i(1650,2850,-.4,140),[[1900,2300],[3e3,1300],[3900,2500]].forEach(e=>r(e,24,9)),i(2300,1750,-.7,150),i(2600,1450,-.5,150),i(3450,1750,.9,150),i(3700,2900,0,150),i(4300,2700,-.6,150);for(let e=4300;e<=4700;e+=50)n.push([e,690]);for(let e=740;e<=1100;e+=60)n.push([4290,e]),n.push([4710,e])}return n.filter(t=>_e(e,t[0],t[1])===0)}function B(e){return e&&e.padKey===`ml`?`ml`:`skid`}function ye(e,t){let n=B(t);e.SKID._k!==n&&(Object.assign(e.SKID,le,n===`ml`?ue:{}),e.SKID._k=n)}function be(e){let t=de[e]||de.mlfull,n=t[0],r=t[1],i=Math.atan2(r[1]-n[1],r[0]-n[0]);return[n[0]-Math.cos(i)*30,n[1]-Math.sin(i)*30,i]}function xe(e){let t=de[e];if(!t)return[];let n=t.length,r=[];for(let e=0;e<n;e+=2){let i=t[(e-3+n)%n],a=t[e],o=t[(e+3)%n],s=Math.atan2(a[1]-i[1],a[0]-i[0]),c=Math.atan2(o[1]-a[1],o[0]-a[0])-s;c=Math.atan2(Math.sin(c),Math.cos(c));let l=Math.hypot(o[0]-i[0],o[1]-i[1]),u=c/Math.max(l,1);if(Math.abs(u)<1/450)continue;let d=Math.cos(s),f=Math.sin(s),p=u>0?1:-1;r.push([a[0]-f*p*70,a[1]+d*p*70])}return r}function V(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o[1]>t!=s[1]>t&&e<(s[0]-o[0])*(t-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r}function Se(e,t,n){if(V(e,t,n))return 0;let r=1e18;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[a],s=n[i],c=s[0]-o[0],l=s[1]-o[1],u=h(((e-o[0])*c+(t-o[1])*l)/(c*c+l*l||1),0,1);r=Math.min(r,Math.hypot(e-o[0]-c*u,t-o[1]-l*u))}return r}function H(t,n,r){let i=n.car||e,a=i.len/2,o=i.wid/2,s=3.8,c=Math.cos(n.a),l=Math.sin(n.a);for(let e of n.cones){if(e.vx||e.vy){e.x+=e.vx*r,e.y+=e.vy*r;let t=Math.exp(-(e.tilt>.5?4:2.2)*r);e.vx*=t,e.vy*=t,Math.hypot(e.vx,e.vy)<2&&(e.vx=e.vy=0)}e.tilt<Math.PI/2-.02&&(e.tv||e.tilt>0)&&(e.tv+=9*Math.sin(e.tilt+.05)*r,e.tilt=Math.min(Math.PI/2-.02,e.tilt+e.tv*r)),e.spin+=Math.hypot(e.vx,e.vy)*.04*r*(e.tilt>1?6:1);let i=e.x-n.x,d=e.y-n.y;if(i*i+d*d>(a+s+6)*(a+s+6))continue;let f=i*c+d*l,p=-i*l+d*c;if(Math.abs(f)>a+s||Math.abs(p)>o+s)continue;let m=a+s-Math.abs(f),h=o+s-Math.abs(p),g,_,v;m<h?(g=Math.sign(f)*c,_=Math.sign(f)*l,v=m):(g=-Math.sign(p)*l,_=Math.sign(p)*c,v=h),e.x+=g*(v+.5),e.y+=_*(v+.5);let y=e.x-n.x,b=e.y-n.y,x=n.vx-n.av*b,S=n.vy+n.av*y,C=x*g+S*_;C>0&&(e.vx=x*1.15+g*(20+C*.35)+(t.env.random()-.5)*30,e.vy=S*1.15+_*(20+C*.35)+(t.env.random()-.5)*30,C>25&&(e.tv=Math.max(e.tv,2+C*.02),e.dir=Math.atan2(e.vy,e.vx)),n.vx*=.992,n.vy*=.992,e.hit||(e.hit=!0,n.conesHit=(n.conesHit||0)+1,n.pad&&u(t,`CONE! (`+n.conesHit+`)`,`#ff8a3d`)))}}var U={clear:`Clear`,overcast:`Overcast`,rain:`Rain`},Ce={day:`Day`,golden:`Golden hour`,dusk:`Dusk`,night:`Night`},we={street:[.9,.8,75,100],sport:[1,1,75,100],semi:[1.25,1.5,85,105],drift:[.85,.7,70,100],rally:[1,1.1,70,95],at:[.9,.8,65,95],mt:[.9,.9,65,95]};function Te(e){let t=e.ty;if(!t)return 1;let n=1;return t.T<t.lo?n=.88+.12*h((t.T-t.amb)/Math.max(1,t.lo-t.amb),0,1):t.T>t.hi&&(n=Math.max(.72,1-.009*(t.T-t.hi))),n*(1-.3*t.W)}function Ee(e,t,n,r){return function(e,t,n,r){return(e.save.wx||{sky:`clear`,tod:`day`}).sky===`rain`?n?r?.85:.78:.88:1}(e,t,n,r)*(t.ty?Te(t):1)}function et(e){e.save.fav&&typeof e.save.fav==`object`||(e.save.fav={}),Array.isArray(e.save.recentT)||(e.save.recentT=[]),Array.isArray(e.save.recentC)||(e.save.recentC=[]),e.save.presets&&typeof e.save.presets==`object`||(e.save.presets={}),e.save.laps&&typeof e.save.laps==`object`||(e.save.laps={}),e.save.wx&&typeof e.save.wx==`object`||(e.save.wx={sky:`clear`,tod:`day`}),U[e.save.wx.sky]||(e.save.wx.sky=`clear`),Ce[e.save.wx.tod]||(e.save.wx.tod=`day`);let t=e.save.opts;t.ghost??=!0,t.zones??=!0,t.tyreSim??=!1}var tt={mode:`drift`,taLaps:3,rLaps:3,bots:5,diff:`med`,grid:`back`,botCars:`mine`};function nt(e){e.save.gm&&typeof e.save.gm==`object`||(e.save.gm={});for(let t in tt)e.save.gm[t]??(e.save.gm[t]=tt[t]);return e.save.gm}function rt(n,r){ba(r);let i=Object.assign({},e.base,r.base||{}),a={};t.forEach(e=>a[e.k]=e);let o=(e,t)=>h(t,a[e].min,a[e].max),s=r.kind===`truck`||r.kind===`suv`,c=eo(r),l=o(`front`,i.front-2),u=[{n:`Drift`,s:1,ty:`drift`,d:`Easy slides: drift tyres, low grip, light stability control.`,t:{grip:a.grip.min,oversteer:o(`oversteer`,h(Math.max(i.oversteer*1.2,i.oversteer+.08),.6,1)),steerRate:o(`steerRate`,i.steerRate*1.12),hbGrip:o(`hbGrip`,Math.min(i.hbGrip,1)),stability:0,yawResp:o(`yawResp`,i.yawResp*1.1),front:l,bbias:o(`bbias`,Math.round(ya(l,i.cgh)*100))}}];return wa(r)?u.push({n:`Off-road`,s:1,ty:s?`mt`:`rally`,d:`Loose surfaces: mud-terrain tyres, stability control off, softer suspension, 40/60 front/rear torque split on AWD cars.`,t:{offroad:o(`offroad`,Math.max(i.offroad+.35,.6)),grip:o(`grip`,i.grip*.92),oversteer:o(`oversteer`,i.oversteer*1.1),stability:0,awdF:o(`awdF`,40),soft:o(`soft`,c+.15)}}):Ta(n,r)&&u.push({n:`Rally`,s:1,ty:`rally`,d:`Rally kit: lifted 60 mm, soft rally suspension, gravel tyres, stability control off. Still a road car underneath: an off-roader is quicker on dirt.`,t:{offroad:o(`offroad`,Math.max(i.offroad+.3,.55)),grip:o(`grip`,i.grip*.95),oversteer:o(`oversteer`,i.oversteer*1.1),stability:0,ride:60,soft:o(`soft`,c+.3),awdF:o(`awdF`,40)}}),u.push({n:`Sport / Track`,s:1,ty:`semi`,d:`Grip racing: sticky semi-slicks, planted rear, more stability control.`,t:{grip:o(`grip`,i.grip*1.2),oversteer:o(`oversteer`,i.oversteer*.6),stability:o(`stability`,i.stability*1.2),yawResp:o(`yawResp`,i.yawResp*1.05)}}),u.push({n:`Drag`,s:1,ty:`semi`,d:`Straight-line launches: sticky tyres, calm steering.`,t:{grip:o(`grip`,i.grip*1.25),oversteer:o(`oversteer`,i.oversteer*.5),stability:o(`stability`,i.stability*1.4),yawResp:o(`yawResp`,i.yawResp*.9)}}),u.push({n:`Stock`,s:1,ty:s?`at`:`sport`,d:`The car exactly as it comes`+(s?` (all-terrain tyres).`:`.`),t:{}}),u}function it(e,n,i){let a={};for(let e in i.t){let n=t.find(t=>t.k===e);n&&isFinite(+i.t[e])&&(a[e]=h(+i.t[e],n.min,n.max))}da(e,n.id,a),i.ty&&r[i.ty]&&ca(e,n,{tyre:i.ty}),ma(e),m(e),e.mode!==`menu`&&(u(e,`PRESET: `+i.n.toUpperCase(),`#4aa3ff`),e.G&&(e.G.v48off=ft(e,e.G)))}var at={drift:`s:Drift`,offroad:`s:Off-road`,ta:`s:Sport / Track`,race:`s:Sport / Track`,drag:`s:Drag`};function ot(e){e.save.gmTune&&typeof e.save.gmTune==`object`||(e.save.gmTune={});for(let t in at)e.save.gmTune[t]||(e.save.gmTune[t]=at[t]);e.save.tuneTag&&typeof e.save.tuneTag==`object`||(e.save.tuneTag={}),e.save.myTune&&typeof e.save.myTune==`object`||(e.save.myTune={})}function st(e,t){et(e);let n=[];return rt(e,t).forEach(e=>n.push([`s:`+e.n,e])),(e.save.presets[t.id]||[]).forEach(e=>n.push([`u:`+e.n,e])),n}function ct(e,t,n){let r=st(e,t),i=e=>{let t=r.find(t=>t[0]===e);return t?t[1]:null};return i(n)||(n===`s:Off-road`?i(`s:Rally`):n===`s:Rally`?i(`s:Off-road`):null)}function lt(e,t,n,r){n=pt(e,t,n),ot(e);let i=e.save.tuneTag[t.id]||`mine`;if(!r&&i===n)return;if(n===`mine`){if(i===`mine`)return;let n=e.save.myTune[t.id];it(e,t,{n:`My tune`,t:n?n.t:{},ty:n?n.ty:`sport`}),e.save.tuneTag[t.id]=`mine`,m(e);return}let a=ct(e,t,n);a&&(i===`mine`&&(e.save.myTune[t.id]={t:Object.assign({},ua(e,t.id)),ty:sa(e,t).tyre||`sport`}),it(e,t,a),e.save.tuneTag[t.id]=n,m(e))}function ut(e){let t=e.save.gm&&e.save.gm.mode||`drift`;return t!==`drag`&&aa(e,e.save.track)?`offroad`:t}function dt(e){if(ot(e),e.save.gmTuneV===47)return;let t={"s:Grip":`s:Sport / Track`,"s:Dirt":`s:Off-road`};for(let n in e.save.tuneTag){let r=e.save.tuneTag[n];t[r]&&(e.save.tuneTag[n]=t[r])}Object.assign(e.save.gmTune,{drift:at.drift,offroad:at.offroad,ta:at.ta,race:at.race,drag:at.drag}),e.save.gmTuneV=47,m(e)}function ft(e,t){let n=t&&t.car||la(e),r=(e.save.tuneTag||{})[n.id];return aa(e,t&&t.track?t.track:e.save.track)||r===`s:Off-road`||r===`s:Rally`}function pt(e,t,n){return n===`s:Off-road`&&!wa(t)&&Ta(e,t)?`s:Rally`:n}function mt(e,n,i,a){let o=n.id,s=JSON.parse(JSON.stringify(ua(e,o)||{})),c=e.save.lookBy&&e.save.lookBy[o]?JSON.parse(JSON.stringify(e.save.lookBy[o])):void 0;e.botKit=1;try{let s=ct(e,n,pt(e,n,i));if(s){let i={};for(let e in s.t){let n=t.find(t=>t.k===e);n&&isFinite(+s.t[e])&&(i[e]=h(+s.t[e],n.min,n.max))}da(e,o,i),s.ty&&r[s.ty]&&ca(e,n,{tyre:s.ty})}return a()}finally{e.botKit=0,da(e,o,s),c===void 0?e.save.lookBy&&delete e.save.lookBy[o]:e.save.lookBy[o]=c}}function ht(e,t,n){t.chain>0&&(t.score+=t.chain,t.bestChain=Math.max(t.bestChain,t.chain),t.drifts++,n!==`silent`&&u(e,`BANKED +`+Math.floor(t.chain).toLocaleString(),`#ffc83d`)),t.chain=0,t.chainT=0,t.mult=1,t.grace=0}var gt=e=>{e=Math.max(0,+e||0);let t=Math.floor(e/60),n=e-t*60;return t+`:`+(n<10?`0`:``)+n.toFixed(2)},_t=e=>(e<0?`-`:`+`)+Math.abs(e).toFixed(2),vt=e=>(e.car?e.car.id:`mustang`)+`|`+e.track;function yt(e,t){t<e.recN||(e.recN=t+.1,e.rec.push(Math.round(e.x),Math.round(e.y),Math.round(_(e.a)*1e3),Math.round((e.z||0)*10)),e.rec.length>8e4&&(e.rec.length=8e4))}function bt(e,t,n){et(e),t.test=t.track===`__test`,t.tt=0,t.rec=[],t.recN=0,t.lap=!n.open&&!n.pad?{on:!1,n:0,t:0,seen:0,ps:-1,sp:[],last:null,sbest:null,laps:[]}:null,t.zones=!n.pad&&e.save.opts.zones!==!1?St(n):[],t.za=null,t.zres=[],t.trk={n:0,combo:0,bestCombo:0,lastLand:-9,names:{}},t.tk=null;let r=vt(t);if(t.ghost=e.save.opts.ghost!==!1&&!t.test&&!n.pad?function(e,t){return e.env.ghost(t)}(e,r):null,t.lbest=e.save.laps[r]||null,e.save.opts.tyreSim){let n=sa(e,t.car||la(e)).tyre||`sport`,r=we[n]||we.sport,i=e.save.wx.sky===`rain`?14:e.save.wx.tod===`night`?16:24;t.ty={T:i+22,W:0,h:r[0],w:r[1],lo:r[2],hi:r[3],amb:i,tl:n}}else t.ty=null;if(t.test)t.unl=!0,u(e,`TEST DRIVE`,`#4aa3ff`,!0),d(e,`Esc (or pause) returns to the builder. Nothing is saved.`,`#9cc4ff`,4);else{let n=t.track,r=t.car?t.car.id:`mustang`;e.save.recentT=[n].concat(e.save.recentT.filter(e=>e!==n)).slice(0,10),e.save.recentC=[r].concat(e.save.recentC.filter(e=>e!==r)).slice(0,10),m(e)}t.wxT=e.save.wx.sky!==`clear`||e.save.wx.tod!==`day`?e.env.now()+900:null}function xt(e,t,n,r,i){let a=t.lap,o=n.pts.length,s=n.width/2;if(!a||t.cd>0||(a.on||(a.on=!0,a.t=0,a.seen=1,a.ps=0,a.sp=[],t.rec=[],t.recN=0),a.t+=r,yt(t,a.t),i.md>s+60))return;let c=((i.mi-4)%o+o)%o,l=a.ps;if(a.ps=c,!(l<0)){if(a.seen|=1<<Math.min(7,Math.floor(c/o*8)),[1/3,2/3].forEach((n,r)=>{let i=o*n;if(a.sp.length===r&&l<i&&c>=i&&c-l<o*.2){a.sp.push(a.t);let n=t.lbest&&t.lbest.sp&&t.lbest.sp[r];d(e,`SPLIT `+(r+1)+`  `+gt(a.t)+(n?`  `+_t(a.t-n):``),n?a.t<=n?`#7fe08a`:`#ff8a6a`:`#fff`,2)}}),l>o*.75&&c<o*.25){let n=0;for(let e=0;e<8;e++)a.seen&1<<e&&n++;if(n>=5){let n=a.t,r=vt(t),i=t.lbest&&t.lbest.t,o=!i||n<i;if(a.n++,a.last=n,a.laps.push(n),(!a.sbest||n<a.sbest)&&(a.sbest=n),o){t.lbest={t:n,sp:a.sp.slice()},t.test||(e.save.laps[r]=t.lbest,m(e));let o={t:n,d:t.rec.slice(),v:1};t.test||function(e,t,n){e.env.emit(`ghost`,{key:t,ghost:n})}(e,r,o),e.save.opts.ghost!==!1&&t.gm!==`race`&&(t.ghost=o),u(e,(i?`BEST LAP `:`LAP `)+gt(n),`#ffc83d`,!0),i&&d(e,`New lap record  `+_t(n-i),`#ffc83d`,3)}else u(e,`LAP `+gt(n),`#fff`),d(e,_t(n-i)+` vs best`,`#ff8a6a`,2.5)}a.t=0,a.seen=1,a.sp=[],t.rec=[],t.recN=0}else l<o*.25&&c>o*.75&&(a.seen=0)}}function St(e){if(e._zones)return e._zones;let t=[];if(e._zones=t,e.pad||!e.kap||e.pts.length<40)return t;let n=e.pts.length,r=!!e.open,i=e.len/(r?n-1:n),a=e.kap,o=e=>r?h(e,0,n-1):(e%n+n)%n,s=new Float32Array(n);for(let e=0;e<n;e++){let t=0,n=0;for(let r=-3;r<=3;r++)t+=a[o(e+r)],n++;s[e]=t/n}let c=0;if(!r){let e=1e9;for(let t=0;t<n;t++)Math.abs(s[t])<e&&(e=Math.abs(s[t]),c=t)}let l=[],u=null;for(let e=0;e<n;e++){let t=r?e:c+e,n=s[o(t)],a=Math.abs(n)>.0010526315789473684?Math.sign(n):0;a&&u&&u.sg===a?(u.b=t,u.turn+=n*i,Math.abs(n)>u.km&&(u.km=Math.abs(n),u.apex=t)):a&&u&&u.sg!==a&&t-u.b<=2?(l.push(u),u={a:t,b:t,sg:a,turn:n*i,km:Math.abs(n),apex:t}):a?(u&&l.push(u),u={a:t,b:t,sg:a,turn:n*i,km:Math.abs(n),apex:t}):u&&t-u.b>Math.max(2,Math.round(50/i))&&(l.push(u),u=null)}u&&l.push(u);let d=Math.round(90/i),f=Math.round(60/i),p=l.filter(e=>Math.abs(e.turn)>.85&&(e.b-e.a)*i>180).map(e=>({i0:e.a-d,i1:e.b+f,apex:e.apex,sg:e.sg,turn:Math.abs(e.turn)}));r&&(p=p.filter(e=>e.i0>12&&e.i1<n-10)),p.sort((e,t)=>t.turn-e.turn);let m=[];for(let e of p){if(m.length>=4)break;m.every(t=>e.i1+8<t.i0||e.i0>t.i1+8)&&m.push(e)}return m.sort((e,t)=>o(e.i0)-o(t.i0)),m.forEach((e,n)=>{let r=o(e.i0),i=e.i1-e.i0,a=e.apex-e.i0,s=Math.round(a*.35);t.push({k:n+1,i0:r,len:i,clips:[{r:s,side:-e.sg,inner:!1},{r:a,side:e.sg,inner:!0}]})}),t}function Ct(e,t,n,r,i,a){if(!t.zones.length||t.cd>0)return;let o=n.pts.length,s=n.width/2,c=i.mi,l=e=>n.open?c-e.i0:((c-e.i0)%o+o)%o;if(i.md>s+90){t.za&&(t.za=null,d(e,`ZONE ABANDONED`,`#ff8a6a`,1.5));return}if(!t.za){for(let n of t.zones){let r=l(n);if(r>=0&&r<=3){t.za={z:n,t:0,td:0,ang:0,spd:0,cl:n.clips.map(()=>({best:-1e9,done:!1,hit:!1}))},d(e,`DRIFT ZONE `+n.k,`#e48cff`,1.4);break}}return}let f=t.za,p=f.z,m=l(p);if(m<0||m>p.len+40)t.za=null;else if(f.t+=r,t.drifting&&(f.td+=r,f.ang+=Math.min(a,70)*r,f.spd+=t.sp*r),p.clips.forEach((r,i)=>{let a=f.cl[i];if(!a.done){if(Math.abs(m-r.r)<=3){let e=n.open?h(p.i0+r.r,0,o-1):(p.i0+r.r)%o,i=n.pts[e],s=n.nrm[e],c=((t.x-i[0])*s[0]+(t.y-i[1])*s[1])*r.side;t.slip>10&&(a.best=Math.max(a.best,c))}else m>r.r+3&&(a.done=!0,a.hit=a.best>=s-75,a.hit&&d(e,(r.inner?`INNER`:`OUTER`)+` CLIP ✓`,`#7fe08a`,1.2))}}),m>p.len){let n=h(f.td/Math.max(f.t,.01),0,1),r=f.td>0?f.ang/f.td:0,i=f.td>0?f.spd/f.td:0,a=f.cl.filter(e=>e.hit).length,o=40*h(r/42,0,1)*n,s=30*h(i/(e.P.maxSpeed*.5),0,1)*n,c=30*a/p.clips.length,l=Math.round(o+s+c),m=Math.round(l*l*.6*e.P.scoreMul);t.score+=m,t.zres.push(l),t.za=null;let g=l>=90?`PERFECT`:l>=75?`GREAT`:l>=50?`GOOD`:l>=25?`OK`:`MISSED`;u(e,`ZONE `+p.k+`  `+l+`/100`,`#e48cff`),d(e,g+`  ·  angle `+Math.round(o)+`/40  speed `+Math.round(s)+`/30  line `+Math.round(c)+`/30  +`+m.toLocaleString(),`#f0c8ff`,3)}}function wt(e,t,n,r){if(t.noScore)return;let i=t.airT,a=Math.abs(r)*57.2958,o=t.tk||{slip:0,sp:0,t:0},s=t.trk,c=Math.round(i*t.sp*1.5*t.mult*e.P.scoreMul),l=[],f=1;s.combo=o.t-s.lastLand<2.2?s.combo+1:1,s.lastLand=t.tt||0,s.bestCombo=Math.max(s.bestCombo,s.combo),o.slip>20&&o.sp>150&&(l.push(`DRIFT JUMP`),f+=.5),n<.12&&a>25&&a<85?(l.push(`SIDEWAYS LANDING`),f+=.6):n<.04&&a<8&&(l.push(`CLEAN LANDING`),f+=.2),i>1.1&&(l.push(`BIG AIR`),f+=.4),s.combo>1&&(l.push(`COMBO x`+s.combo),f*=1+.25*(s.combo-1)),n>.1&&(l.push(`HARD LANDING`),f*=.6);let p=Math.round(c*f);t.chain+=p,t.grace=1,s.n++,l.forEach(e=>{let t=e.replace(/ x\d+$/,``);s.names[t]=(s.names[t]||0)+1}),u(e,`AIR `+i.toFixed(1)+`s  +`+p.toLocaleString(),n>.1?`#ff8a3d`:`#7fe08a`),l.length&&d(e,l.join(`  ·  `)+(f===1?``:`  (x`+f.toFixed(2)+`)`),n>.1?`#ffb08a`:`#b8f5c0`,2.4)}function Tt(e,t){if(t.wxT==null||e.env.now()<t.wxT-1e-6)return;t.wxT=null;let n=e.save.wx;t.cd>0&&d(e,U[n.sky]+` · `+Ce[n.tod]+(n.sky===`rain`?`  (wet: less grip)`:``),`#cfe3ff`,2.5)}function Et(t,n,r,i,a,o,s,c,l,u){if(!n.trk)return;n.tt+=i,n.lap?xt(t,n,r,i,o):n.stage&&n.cd<=0&&yt(n,n.t),Ct(t,n,r,i,o,c),n.trk.combo>1&&!n.air&&n.tt-n.trk.lastLand>2.2&&(n.trk.combo=0);let d=n.ty;if(d){let e=h(n.sp/Math.max(1,t.P.maxSpeed),0,1.2),r=n.air?0:h(n.slip/60,0,1.2)*h(n.sp/300,0,1.4),o=(a.throttle>0&&n.slip>12?.25:0)+(a.hand&&n.sp>40?.35:0);d.T+=(d.h*(7.5*r+2.5*o+.8*e)-(.075+.075*e+(t.save.wx.sky===`rain`?.04:0))*.6*(d.T-d.amb))*i,d.T=h(d.T,d.amb-5,160),d.W=h(d.W+d.w*(.0045*r+.0012*o)*(d.T>d.hi?1+(d.T-d.hi)/25:1)*i,0,1)}if(ys(t,n,r,i,o),t.save.wx.sky===`rain`&&!n.air&&n.sp>140&&n.parts.length<400&&t.env.random()<(u?.7:.55)){let r=Math.cos(n.a),i=Math.sin(n.a),a=n.car||e,o=a.wid/2-2,c=n.x-r*a.len*.42,l=n.y-i*a.len*.42;[1,-1].forEach(e=>n.parts.push({x:c+i*o*e,y:l-r*o*e,h:3+(n.gh||0),vx:n.vx*.35+(t.env.random()-.5)*40,vy:n.vy*.35+(t.env.random()-.5)*40,vh:5+t.env.random()*6,l:0,m:.35+t.env.random()*.3,r:3+t.env.random()*3.5,c:u||!s?[.36,.27,.18]:[.8,.82,.86],a:u||!s?1.1:.5}))}}function en(e,t){let n=e.G;n.over||(ht(e,n,`silent`),n.over=!0,e.mode=`over`,e.env.emit(`finish`,{done:!!t}))}function tn(e){let t=la(e),n=nt(e);if(aa(e,e.save.track)&&!function(e,t){return wa(t)||Ta(e,t)}(e,t)){(function(e,t){e.env.emit(`refused`,{car:t})})(e,t);return}n.mode===`drag`?e.save.track!==`drag`&&(e.save.dragPrev=e.save.track,e.save.track=`drag`):e.save.track===`drag`&&!e.save.custom.drag&&(n.mode=`drag`),e.V4P.dragOn=n.mode===`drag`;try{ot(e),e.save.v40d=e.save.v40d||{},e.save.v40d[t.id]||(e.save.v40d[t.id]=1,e.save.tuneTag[t.id]===`s:Drift`&&lt(e,t,`s:Drift`,!0),m(e)),lt(e,t,e.save.gmTune[ut(e)]||`mine`)}catch(t){l(e,t)}let r=Ei(e,e.save.track);wi(e,e.save.track),ma(e);let i=e.G=rn(e,r);e.cam.yaw=i.a,e.mode=`play`,bt(e,i,r),hs(e,i,r),re(e,i,r);try{i.gm===`drift`&&Es(e)&&Ts(i.track)&&!r.open&&(ic(e,i,r),d(e,`Tandem: follow the lead car`,`#9fd0ff`,3))}catch(t){l(e,t)}i.gm===`drift`&&!i.stage&&!i.test&&e.save.opts.time===0&&(i.unl=!0);try{i.v4p=Eo(e,i),i.v4px=null,i.v4p&&(i.v4pM=Co(e,i.car),i.v4pS=go(),i.v4pE=To(e,i.car,i)),i.gm===`drag`&&on(e,i)}catch(t){l(e,t)}i.w46=null,i.s46=!1;try{i.v48off=ft(e,i)}catch(t){l(e,t)}}function nn(e){let t=e.G;if(e.mode!==`play`||!t||t.cd>0||t.over||(t.resetT||0)>e.env.now()-1e3)return;t.resetT=e.env.now();let n=e.TRACK_DEFS[t.track];if(n.pad){t.vx=t.vy=0,t.av=0,t.ro=null,u(e,`RESET`,`#7fe08a`);return}let r=ea(e,n,t.x,t.y).mi,i=n.pts.length;t.stage&&t.prog!=null&&(r=Math.max(r,Math.min(i-8,t.prog))),r=n.open?h(r,2,i-8):r;let a=n.pts[r],o=n.tan[r];t.x=a[0],t.y=a[1],t.a=Math.atan2(o[1],o[0]),t.vx=t.vy=0,t.av=0,t.steer=t.vsteer=0,t.ro=null,t.roCool=1,t.z=null,t.vz=0,t.air=!1,t.gi=r,t.roll=t.pitch=t.heave=0,t.rollV=t.pitchV=t.heaveV=0,t.pl=t.pr=null,e.cam.yaw=t.a,t.chain>0&&!t.noScore&&(t.chain=0,t.chainT=0,t.mult=1,t.grace=0),u(e,`RESET TO TRACK`,`#7fe08a`)}function rn(e,t){let n=t.pts,r=Math.atan2(n[8][1]-n[4][1],n[8][0]-n[4][0]),i={track:e.save.track,x:n[4][0],y:n[4][1],a:r,vx:0,vy:0,av:0,steer:0,vsteer:0,t:t.open?0:e.save.opts.time,unl:t.pad||!t.open&&e.save.opts.time===0,pad:!!t.pad,cones:(t.cones||[]).map(e=>({x:e[0],y:e[1],x0:e[0],y0:e[1],vx:0,vy:0,tilt:0,tv:0,dir:0,spin:0,hit:!1})),conesHit:0,stage:!!t.open,prog:4,odo:0,progOdo:0,brT:0,score:0,chain:0,chainT:0,mult:1,grace:0,boost:100,cd:3,cdN:4,parts:[],slip:0,sp:0,on:!0,gear:1,drifting:!1,pl:null,pr:null,bestChain:0,maxAngle:0,drifts:0,over:!1,braking:!1,boosting:!1,roll:0,pitch:0,rollV:0,pitchV:0,heave:0,heaveV:0,z:null,vz:0,gh:0,gi:4,air:!1,airT:0,maxAir:0,gp:0,gr:0,fh:0,pvf:0,spin:0,spinR:0,hand:!1,car:la(e)};if(t.pad){ye(e,t);let n=B(t)===`ml`?be(t.layout):ce[t.layout||`fig8`].spawn;i.x=n[0],i.y=n[1],i.a=n[2]}return i}var an=700;function on(e,t){let n=function(e){let t=nt(e);return he[t.dDist]||(t.dDist=`quarter`),t.dGear!==`manual`&&(t.dGear=`auto`),t.dTree!==`pro`&&(t.dTree=`sport`),t.dOpp??=`same`,t}(e);e.TRACK_DEFS[t.track];let r=t.car||la(e),i=(r.len||52)/2;t.cd=0,t.cdN=0,t.ghost=null,t.unl=!0,t.x=an-i-1,t.y=776,t.a=0,t.vx=t.vy=0,t.av=0,e.cam.yaw=0,t.z=null;let a=e.env.random;t.dg={ft:he[n.dDist].ft,dn:he[n.dDist].n,manual:n.dGear===`manual`,pro:n.dTree===`pro`,clk:0,stageT:1.3,amb:0,green:null,left:null,rt:null,roll:null,fin:null,sp:{},mph:{},t60:null,t100:null,top:0,half:i,x0:t.x,y0:t.y,shifts:[],msg:null,end:null,limT:0};let o=t.dg;o.amb=o.stageT+.5+a()*.9,o.green=o.amb+(o.pro?.4:1.5);let s=n.dOpp===`none`?null:n.dOpp===`same`?r:e.CARS[n.dOpp];if(s){let n=(s.len||52)/2;o.opp={car:s,M:Co(e,s),E:To(e,s,t),S:go(),x:an-n-1,y:824,a:0,half:n,spin:0,rt:.03+a()*.17,roll:null,fin:null,s:0,col:y(s===r?fa(e,r).toLowerCase()===`#f4f4f4`?`#1d8fe0`:`#f4f4f4`:fa(e,s)),name:s===r?`Twin`:s.name||`Opponent`}}d(e,`Hold BRAKE + GAS to stage, let go of the brake on the green`,`#ffd36b`,3.5)}function sn(e,t){return(e+t-an)*to/ro}function cn(e,t,n){let r=t.dg;r&&r.left==null&&n.throttle>.1&&!(n.brake>0)&&r.clk>=r.stageT&&(r.left=r.clk,r.rt=r.green==null?-1:r.clk-r.green,r.rt<0&&(r.red=!0,d(e,`RED LIGHT`,`#ff4a4a`,2.5)))}function ln(e,t,n,r){let i=t.dg;if(!i)return;if(i.left==null){t.x=i.x0,t.y=i.y0,t.a=0,t.vx=t.vy=0,t.av=0,t.sp=0,t.slip=0,t.v4pS&&(t.v4pS.v=0,t.v4pS.g=0);return}let a=sn(t.x,i.half),o=t.sp*.22,s=i.clk;if(i.roll==null&&a>=1&&(i.roll=s),i.roll!=null&&i.fin==null){let t=s-i.roll;for(let e of[60,330,660,1e3,1320])i.sp[e]==null&&a>=e&&e<=i.ft&&(i.sp[e]=t,i.mph[e]=o);i.t60==null&&o>=60&&(i.t60=t),i.t100==null&&o>=100&&(i.t100=t),i.top=Math.max(i.top,o),a>=i.ft&&(i.fin=s,i.et=t,i.trap=o,d(e,i.et.toFixed(3)+` s @ `+o.toFixed(1)+` mph`,`#ffd36b`,3))}t.v4plim&&i.manual?(i.limT+=n,i.limT>.25&&!i.limMsg&&(i.limMsg=!0,d(e,`SHIFT!`,`#ff6b4a`,.8))):(i.limT=0,i.limMsg=!1)}function un(e,t){let n=e.dg,r=n&&n.opp;if(!r)return;if(n.green==null||n.clk<n.green+r.rt){r.S.v=0;return}let i=r.S;if(r.fin!=null&&n.clk>r.fin+.4)i.v=Math.max(0,i.v-9*t);else{let e=_o(r.M,i,1,t,Object.assign({},r.E,{rk:1}));i.v=Math.max(0,i.v+e*t)}r.x+=i.v/to*t,r.spin+=i.v/to*t/c;let a=sn(r.x,r.half);r.roll==null&&a>=1&&(r.roll=n.clk),r.fin==null&&a>=n.ft&&(r.fin=n.clk,r.et=n.clk-r.roll,r.trap=i.v/no)}function dn(e,t){let n=t.dg;if(!n||n.done)return;let r=n.opp,i=n.fin!=null,a=!r||r.fin!=null;i&&a&&n.end==null&&(n.end=n.clk+1.6),i&&!a&&n.clk>n.fin+8&&n.end==null&&(n.end=n.clk),n.end!=null&&n.clk>=n.end&&(n.done=!0,en(e,!0))}function fn(e,t){let n=e.G;if(e.mode!==`play`||!n||!pn(e,n))return;let r=n.v4pS,i=n.v4pM,a=n.dg;if(t>0){if(r.g>=i.N-1)return;let t=r.x;r.g++,r.sh=Math.max(i.shift,.08);let n=!a||a.left==null?null:t>=.95?[`PERFECT SHIFT`,`#7fe08a`]:t>=.85?[`GOOD SHIFT`,`#cfe3ff`]:[`EARLY SHIFT`,`#ffc83d`];n&&(a.shifts.push(t),d(e,n[0],n[1],.7))}else{if(r.g<=0)return;if(Math.max(0,r.v)/(i.vr[r.g-1]*(n.v4pE.vk||1))>1.05){d(e,`TOO FAST TO DOWNSHIFT`,`#ff8a6a`,.8);return}r.g--,r.sh=Math.max(i.shift,.08)}n.gear=r.g+1}function pn(e,t){return!(t||=e.G)||!t.v4p||!t.v4pS||!t.v4pM?!1:t.dg?!!t.dg.manual:e.save.opts.gears===`manual`}function mn(e,t,n,r){if(!t.v4p||!t.v4pS)return;let i=t.vx*Math.cos(t.a)+t.vy*Math.sin(t.a);i<=-5?(t.v4pS.g=0,t.v4px=null):((!((n||=gr(e)).throttle>0)||t.air)&&(t.v4pS.v=Math.max(0,i*to),_o(t.v4pM,t.v4pS,0,r,Object.assign({},t.v4pE,{rk:0,manual:pn(e,t)})),t.v4px=t.v4pS.x),t.gear=t.v4pS.g+1)}function hn(e,t,n){t.v4plim?(t.limT=(t.limT||0)+n,t.limT>.25&&!t.limMsg&&(t.limMsg=!0,d(e,`SHIFT!`,`#ff6b4a`,.8))):(t.limT=0,t.limMsg=!1)}function gn(e,t,n,r,i){let a=n.throttle*+(i>0),o;return o=t.drive===`fwd`?a>0?1+.2*a*r:r>.3&&!n.brake?.9:1:t.drive===`awd`?1-t.oversteer*.62*a*r:1-t.oversteer*a*r,e.V37.kick>0&&t.drive!==`fwd`&&(o*=1-(t.drive===`awd`?.3:.55)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`&&(o+=t.oversteer*.62*a*r*(1-(t.awdR||1))),n.brake>0&&i>40&&t.bbOver>0&&(o*=1-.4*t.bbOver*n.brake*h(r*3,0,1)),o}function _n(e,t,n,r){let i=t.drive===`fwd`?1-.32*n.throttle*r:t.drive===`awd`?1-.08*n.throttle*r:1;return e.V37.kick>0&&t.drive!==`fwd`&&(i*=1+(t.drive===`awd`?.4:.8)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`&&(i+=.08*n.throttle*r*(1-(t.awdF||.5)/.5)),n.brake>0&&t.bbOver<0&&(i*=1+.18*t.bbOver*n.brake*h(r*3,0,1)),i}function vn(e,t,n){let r=t.drive===`fwd`?2.4*n.throttle:t.drive===`awd`?.45*n.throttle:0;return e.V37.kick>0&&t.drive!==`fwd`&&(r-=t.stability*(t.drive===`awd`?.35:.7)*e.V37.kickS*(e.V37.kick/.55)),t.drive===`awd`?r*(t.awdF||.5)/.5:r}function yn(e){return h(1.75-(e.P.power||500)/550,.8,1.9)}var bn=Math.PI/4;function xn(e){return e.mode!==`menu`&&e.G&&e.G.gm===`drift`?65*Math.PI/180:bn}var Sn={Vs:190,mu:.8,kS:9,regrip:.5,front:1.6,KD:.42,Ve:120,swing:3.4,hb:5,snap:.3,align:0,fs:1.4};function Cn(e,t,n){return t.gm===`drift`&&e.save.opts.tyreModel!==`classic`&&!t.bot}function wn(e,t,n){if(e.P.drive===`fwd`)return 0;let r=(e.P.power||500)*t.throttle*+(n>0)*h(1-n/Math.max(e.P.maxSpeed,100),0,1)*h(e.P.oversteer,0,1)*Sn.KD;return e.P.drive===`awd`&&(r*=.55*(e.P.awdR||1)),e.G&&e.G.gm===`drift`&&n>0&&(r=Math.max(r,or.dFloor*Math.max(e.P.grip,.3)*Sn.Vs*t.throttle*h((e.P.maxSpeed*.85-n)/100,0,1))),e.V37.kick>0&&(r*=1+1.6*e.V37.kickS*(e.V37.kick/.55)*yn(e)),r}function Tn(e,t,n,r,i,a,o){let s=va(e),c=Math.max(a,.3)*Sn.Vs,l=c*Sn.mu,u=Sn.kS/Math.sqrt(s),d=!!n.hand;if(t.tg??(t.tg=1,t.wr=r,t.hbT=0,t.snapT=0,t.brkT=0,t.ls=1,t.spun=0),t.gS=a,t.hbT=d?t.hbT+o:Math.max(0,t.hbT-3*o),t.snapT>0&&(t.snapT-=o),t.brkT>0&&(t.brkT-=o),Math.hypot(r,i)<40&&!(d&&r>15))return t.tg=1,t.wr=r,t.ls=1,t.snapT=0,i*Math.exp(-Math.max(u*.6,a*1.5)*o);let f=wn(e,n,r);if(t.tg===2){if(d||f>c*ar.rb)t.tg=0;else{t.wr=r,t.ls=1,u*Math.abs(i)<=c*ar.out&&(t.tg=1);let e=Math.min(Math.abs(i)*(1-Math.exp(-u*1.5*o)),c*ar.hook*o);return i-Math.sign(i)*e}}if(t.tg===1){let e=u*Math.abs(i);if(!d&&Math.hypot(e,f)<=c)return t.wr=r,t.ls=1,i*Math.exp(-u*o);t.tg=0,t.brkT=.18,t.snapT=0,t.spun=0,t.slT=0,t.wr=d?r*.4:r+Math.max(20,f/l*Sn.Ve*.5)}let p=t.wr-r,m=d?-r:f>0?f/l*Sn.Ve:0;p+=(m-p)*Math.min(1,(d?14:m>p?6:11)*o),t.wr=r+p;let g=Math.max(18,.05*r);(d||Math.abs(p)>g*2.5)&&(t.spun=1);let _=Math.hypot(i,p),v=Sn.regrip*c/u,y=Math.abs(Math.atan2(i,r))*57.3;if(!d&&(_<v||t.spun&&m<g&&Math.abs(p)<g&&y<60)&&(t.tg=2,t.wr=r,t.ls=1,t.spun=0,y>4&&(t.snapT=Sn.snap,t===e.G&&y>10&&(e.cam.shake=Math.max(e.cam.shake||0,.12)))),t.tg===2){let e=Math.min(Math.abs(i)*(1-Math.exp(-u*1.5*o)),c*ar.hook*o);return i-Math.sign(i)*e}let b=Math.abs(i)/Math.max(_,.001);t.ls=b,t.slT=(t.slT||0)+o;let x=(l+(c-l)*Math.max(0,1-t.slT/sr.fade))*b*(d?h(Math.sqrt(Math.max(e.P.hbGrip,.05)),.3,1.6):1)*(1+sr.fLat),S=Math.min(Math.abs(i),x*o),C=i-Math.sign(i)*S;return t.gm===`drift`&&r>0&&(t.k45=(t.k45||0)+(Math.hypot(r,i)-Math.hypot(r,C))*or.keep*Math.max(h((y-ar.k0)/ar.k1,0,1),h((yn(e)-.8)/.3,0,1))),C}function En(e,t,n,r,i,a,o,s,c,l,u){let d=va(e),f=h(o/Math.max(e.P.maxSpeed,100),0,1),p=t.steer*e.P.steerRate*s*c*(n.hand?1.4:1)*_n(e,e.P,n,f);if(r>80&&!t.trT){let n=(t.gS||e.P.grip)*Sn.Vs*Sn.front*(t.tg===0?Sn.fs:1)/o;p=h(p,-n,n)}r>1&&(p+=a*(e.P.stability+vn(e,e.P,n,a))*(l?1:.6)*h(o/150,0,1)),t.snapT>0&&(p+=a*Sn.align*Math.min(1,t.snapT/.1)),t.k42&&t.l42>0&&(t.tg===2||t.snapT>0)&&!t.trT&&(p+=(t.k42*o-p)*ir.lineYaw);{let i=Math.abs(a)*57.3,o=Math.sign(a);if(!t.trT&&r>80&&i>ir.trMin&&t.steer*o>.45&&t.tg!==1&&(t.trT=ir.trTime,t.trB=i,t.trS=o),t.trT){if(t.trT=Math.max(0,t.trT-u),(Math.sign(a)===t.trS?i:-i)<-t.trB*ir.trTo||t.steer*t.trS<.1||n.hand)t.trT=0;else{let n=t.tg===0?h(1-((t.wr||r)-r)/120,.35,1):1,i=h((r-60)/260,.25,1),a=t.trS*Math.min(or.trMax,Math.max(Math.abs(t.steer)*e.P.steerRate*s*or.trSteer,(ir.trK*(t.trB/57.3)*n+.3)*i));t.av*t.trS<a*t.trS&&(t.av+=(a-t.av)*Math.min(1,ir.trRate*u)),p=t.av}}}let m=e.P.yawResp*(t.snapT>0?sr.snapResp:1);if(t.av+=(p-t.av)*Math.min(1,m*u),t.tg===0&&r>20&&!t.trT){let s=h((100-(+e.P.front||53))/47,.7,1.4),l=1-t.ls*Sn.mu,f=Math.abs(i)>12?-Math.sign(i):Math.sign(t.steer)*c||Math.sign(t.av)||1,p=Sn.swing*l*s*Math.min(1,Math.abs(i)/80)*(t.brkT>0?sr.kick:1);n.hand&&(p+=Sn.hb*s*(.6+1.5*Math.min(2,t.hbT))*h(o/250,.3,1.2)),n.hand&&t.hbT<=u*1.5&&o>120&&(t.av+=f*nr.hbKick*h(o/300,.5,1.2)),t.av+=f*p*u/Math.sqrt(d);let m=Math.abs(a)*57.3,g=-Math.sign(a);if(r>60&&m>3){let e=0;m<sr.lo&&t.av*g>0?e=(sr.lo-m)/sr.lo:m>sr.hi&&(e=-Math.min(1,(m-sr.hi)/25)),t.av+=g*e*sr.band*u}}o>60&&!n.hand&&(t.av=lr(t.av,a*57.3,u,cr.old))}var er={v0:20,v1:150,min:10/45};function tr(e,t){if(!t||t.v48off||t.gm===`drift`||!t.gm||e.save.opts.sss===!1)return 1;let n=Math.hypot(t.vx||0,t.vy||0)*.22;return 1-(1-er.min)*h((n-er.v0)/(er.v1-er.v0),0,1)}var nr={offG:.3,offDrag:.25,hook:2.2,hbKick:.35},rr={hold:1,scrub:.55,fade:1.2},ir={thrust:1,lineYaw:.85,trMin:10,trTime:.9,trTo:.8,trK:3,trRate:8},ar={rb:.45,out:1.6,hook:1.1,k0:15,k1:25},or={dFloor:.68,keep:.55,trSteer:1.15,trMax:2.4},sr={fade:.3,kick:1.15,fLat:.45,hbDrag:.12,snapResp:1.6,lo:15,hi:45,band:1.4},cr={o0:65,o1:90,damp:9,push:1.6,old:{o0:55,o1:80,damp:15,push:5}};function lr(e,t,n,r){r||=cr;let i=Math.abs(t);if(!(i>r.o0))return e;let a=-Math.sign(t),o=Math.min(1.5,(i-r.o0)/(r.o1-r.o0)),s=e*a;return s>0&&(e-=a*s*(1-Math.exp(-r.damp*o*n))),e-a*r.push*o*n}function ur(e,t,n){if(t.cd>0||t.ro&&t.ro.ph){e.V37.held=!1,e.V37.charge=0,e.V37.kick=0;return}if(gr(e).clutch)e.V37.held=!0,e.V37.thr>.1?e.V37.charge=Math.min(1,e.V37.charge+n*1.8*e.V37.thr):e.V37.charge=Math.max(0,e.V37.charge-n*2.5);else if(e.V37.held){if(e.V37.held=!1,e.V37.charge>.2&&e.V37.thr>.5&&!t.air){e.V37.kickS=e.V37.charge,e.V37.kick=.55;let n=Math.hypot(t.vx,t.vy);if(e.P.drive!==`fwd`&&n>40){let r=Math.cos(t.a),i=Math.sin(t.a),a=-t.vx*i+t.vy*r,o=Math.sign(t.steer)||Math.sign(t.av)||Math.sign(a)||1;t.av+=o*(e.P.drive===`awd`?.5:.9)*e.V37.kickS*h(n/250,.4,1)*yn(e)}t.gm===`drift`&&u(e,`CLUTCH KICK`,`#6fe0f5`)}e.V37.charge=0}e.V37.kick>0&&(e.V37.kick=Math.max(0,e.V37.kick-n));let r=e.P.power,i=e.V37.kick>0?e.V37.kick/.55:0;i>0&&(e.P.power=r*(1+.9*e.V37.kickS*i*yn(e)))}function dr(e,t,n,r,i){if(t.k45>0){let e=Math.hypot(t.vx,t.vy);if(e>1){let n=(e+t.k45)/e;t.vx*=n,t.vy*=n}t.k45=0}if(t.cd>0||t.air||t.ro&&t.ro.full||t.tg==null||t.s46||!(n>0))return;let a=Math.hypot(t.vx,t.vy);if(a<120||i<120){t.k42=0,t.l42=0;return}let o=Math.atan2(t.vy,t.vx)-r;o=Math.atan2(Math.sin(o),Math.cos(o));let s=o/n/a,c=gr(e),l=Math.max(c.throttle||0,c.clutch&&e.V37.thr||0),u=t.tg!==1&&t.slip>8;if(t.k42&&t.av*t.k42<-.25*Math.abs(t.k42)*a&&(t.k42=0),t.tg===0&&t.gm===`drift`&&t.v4pM&&l>.05&&!t.hand){let r=t.v4pM,i=Math.cos(t.a),a=Math.sin(t.a),o=t.vx*i+t.vy*a,s=-t.vx*a+t.vy*i,c=(t.wr||o)-o;if(o>40&&c>0){let u=Math.hypot(s,c),d=(t.gS||e.P.grip)*Sn.Vs*Sn.mu,f=10*(r.hp||400)*745.7*l/((r.kg||1500)*Math.max(o/10,6)),p=wo*98*.5,m=Math.max(0,Math.min(d*c/u,f)-p)*ir.thrust*n;t.vx+=i*m,t.vy+=a*m}}if(u&&l>.3&&!t.hand){t.k42=(t.k42||0)+(s-(t.k42||0))*Math.min(1,n*4),t.l42=0;return}if(!t.k42)return;if(t.l42=(t.l42||0)+n,l>.3||t.hand||t.l42>rr.fade||!(t.tg!==1||t.snapT>0)){t.k42=0;return}let d=t.k42*rr.hold*(1-t.l42/rr.fade*.5),f=(d-s)*Math.sign(d);if(f>0){let e=Math.sign(d)*f*a*n,r=Math.cos(e),i=Math.sin(e),o=t.vx*r-t.vy*i,s=t.vx*i+t.vy*r,c=Math.min(a*.5,Math.abs(e)*a*rr.scrub),l=Math.max(0,(a-c)/a);t.vx=o*l,t.vy=s*l,t.sp=a*l}}var W={sub:1/360,muA:1.6,muE:.5,muX:.55,xA:30,front:1.25,spx:.1,spy:.17,fall:3,slide:.74,v0:2.5,wI:.07,wI0:.035,hb:1.4,bias:.64,dHi:13,align:.8,yawCap:1.3,bHi:45,bBand:3.2,bDon:28,bD:2.5,inSl:.45,lagT:.07,dFloor:1.6,lc:.97,lcV:9};function fr(e){if(e<=1)return e*(2-e);let t=Math.min(1,(e-1)/W.fall);return 1-(1-W.slide)*t*t*(3-2*t)}function pr(t,n){let r=n.car||e,i=(r.len||52)*to,a=(r.wid||22)*to,o=h(i*.57,1.8,3.6),s=h((+t.P.front||53)/100,.3,.7);return{L:o,a:o*(1-s),b:o*s,tw:h(a*.78,1.2,2.1),h:h(+t.P.cgh||.5,.25,1.3)}}function mr(e,t,n,r,i,a,o){let s=r/to;if(n.brake>0&&r<.6&&!(n.throttle>0))return s>-a.mx*.35?-o*e.P.power*.6*n.brake*to:0;if(t.v4p&&t.v4pM&&t.v4pS&&t.v4pE&&s>-5){let c=t.v4pE,l=c.mu,u=c.muCap;c.mu=60,c.muCap=0;{let i=t.v4pS,o=t.v4pM,s=c.vk||1;!pn(e,t)&&n.throttle>.5&&i.sh<=0&&i.g<o.N-1&&r>=o.vr[i.g]*s*.97&&a.vx>=o.vr[i.g]*s*.8&&(i.g++,i.sh=o.shift)}let d=t.v4pS.g,f;try{f=es(e,t,n,Math.max(0,s),i,a.boosting,a.off,a.dirt,a.ofr)}finally{c.mu=l,c.muCap=u}!pn(e,t)&&(t.v4pS.g<d&&n.throttle>.5||t.v4pS.g>d&&r-a.vx>3&&a.vx<t.v4pM.vr[d]*(c.vk||1)*.8)&&(t.v4pS.g=d,t.v4pS.sh=0);let p=t.v4pM,m=p.kg*(c.m||1),h=Math.max(0,r),g=(f-Math.max(0,s))*to/Math.max(i,1e-4),_=n.brake>0&&s>5?0:.5*so*p.cda*h*h+lo*m*co*+(h>.05);return(g*m*uo+_)*(o/m)}if(n.throttle>0){let t=e.P.power*(a.boosting?e.P.boostMul:1);return o*to*t*n.throttle*h(1-s/a.mx,0,1)}return 0}function hr(e,t,n,r,i,a,o,s){let c=9.81,l=h(+e.P.mass||1500,500,4500),u=pr(e,t),d=va(e),f=h(W.muA*Math.max(a,.3)**+W.muE,.35,3.6),p=l*u.a*u.b*1.05*d,m=e.P.drive===`fwd`?[1,0]:e.P.drive===`awd`?[.4,.6]:[0,1],_=t.w46;_||=t.w46={w:[r*to,r*to],ax:0,ay:0},t.w46air&&=(_.w[0]=_.w[1]=Math.max(_.w[1],r*to),!1);let v=!!n.hand&&r>2;s.vx=r*to;let y=mr(e,t,n,_.w[+(m[1]>0)],o,s,l);{let o=Math.abs(Math.atan2(i,Math.max(r,1)));if(n.throttle>0&&r>40&&m[1]>0&&(Math.abs(t.steer)>.3||o>.09)&&r<e.P.maxSpeed*.85){let e=h(W.muA*Math.max(a,.3)**+W.muE,.35,3.6);y=Math.max(y,W.dFloor*W.muX*e*l*9.81*(u.a/u.L)*m[1]*n.throttle)}}{let o=Math.hypot(r,i)*to,s=Math.abs(Math.atan2(i,Math.max(r,1)));if(y>0&&o<W.lcV&&s<.12&&Math.abs(t.steer)<.35&&!n.hand){let t=h(W.muA*Math.max(a,.3)**+W.muE,.35,3.6),n=e.P.drive===`fwd`?u.b/u.L:e.P.drive===`awd`?1:u.a/u.L,r=t*W.muX*l*(9.81*n+(e.P.drive===`fwd`?-1:1)*Math.max(0,_.ax)*u.h/u.L)*W.lc;y=Math.min(y,r+(y-r)*h((o-W.lcV*.6)/(W.lcV*.4),0,1))}}let b=0;if(n.brake>0&&r>5){let i=s.off?g(nr.offG,.9,s.ofr):s.dirt?g(.62,.92,s.ofr):1;b=l*cs(e,t,t.car||la(e),r,n.brake,o,i)*to*1.15}else t.v4pB&&(t.v4pB.r=0);let x=v?h(Math.sqrt(Math.max(e.P.hbGrip,.05)),.45,1.4):1,S=xn(e),C=Math.hypot(r,i)*to,w=function(e){let t=+e.save.opts.csHelp;return isFinite(t)?h(t,0,1):W.align}(e),T=Math.min(S,W.dHi*Math.PI/180+(S-W.dHi*Math.PI/180)*h((12-C)/9,0,1)),E=t.v4pM?t.v4pM.cda:0,D=Math.atan2(i,Math.max(r,1)),O=r*to,k=i*to,A=t.av||0,j=0,M=_.ax,N=_.ay,P=0,F=0,I=0,ee=Math.max(1,Math.min(24,Math.ceil(o/W.sub))),L=o/ee,te=Math.min(1,L/W.lagT),ne=[u.a,u.a,-u.b,-u.b],re=[u.tw/2,-u.tw/2,u.tw/2,-u.tw/2];for(let r=0;r<ee;r++){let i=Math.cos(j),a=Math.sin(j),o=O*i+k*a,d=-O*a+k*i,g=o>.5?Math.atan2(d+A*u.a,o):0,C=o>.5?Math.abs(Math.atan2(d,o)):0,ee=1-(1-W.inSl)*h((C*57.3-10)/30,0,1)*w;I=h(w*h(g,-S,S)*h((o-.5)/3,0,1)+t.steer*T*ee,-S,S);let R=Math.cos(I),z=Math.sin(I),ie=l*M*u.h/u.L,ae=Math.max(.1*l*c,l*c*u.b/u.L-ie),oe=Math.max(.1*l*c,l*c*u.a/u.L+ie),se=l*N*u.h/u.tw,ce=[ae/2-se*.52/2,ae/2+se*.52/2,oe/2-se*.48/2,oe/2+se*.48/2].map(e=>Math.max(0,e)),le=0,ue=0,de=0,fe=[0,0],pe=[0,0],me=[0,0],he=[0,0];for(let e=0;e<4;e++){let t=e<2?0:1,n=o-A*re[e],r=d+A*ne[e],i=n,a=r;t===0&&(i=n*R+r*z,a=-n*z+r*R);let s=Math.max(Math.abs(i),W.v0),c=_.w[t],l=f*(t===0?W.front:x),u=W.muX+(1-W.muX)*h(Math.abs(Math.atan2(a,Math.abs(i)+.5))*57.3/W.xA,0,1),p=c-i,m=p/s/W.spx,g=a/s/W.spy,v=Math.hypot(m,g),y=l*ce[e]*fr(v),b=0,S=0;if(v>1e-6){let e=Math.hypot(p,a)||1,t=h(v-1,0,1),n=m/v*(1-t)+p/e*t,r=g/v*(1-t)+a/e*t,i=Math.hypot(n,r)||1;b=y*n/i*u,S=-y*r/i}fe[t]+=b,pe[t]+=2*l*u*ce[e]/(W.spx*s),me[t]+=i/2,he[t]=Math.max(he[t],v);let C=b,w=S;t===0&&(C=b*R-S*z,w=b*z+S*R),le+=C,ue+=w,de+=ne[e]*w-re[e]*C}for(let e=0;e<2;e++){let t=l*(m[e]>0?W.wI:W.wI0),n=y*m[e],r=_.w[e];r+=L*(n-fe[e])/(t+L*pe[e]);let i=(e===0?b*W.bias:b*(1-W.bias))+(e===1&&v?W.hb*f*x*oe:0);if(i>0){let n=L*i/(t+L*pe[e]*.25);r=r>0?Math.max(0,r-n):Math.min(0,r+n),!(e===1&&v)&&me[e]>1&&(r=Math.max(r,me[e]*(1-W.spx*.9)))}_.w[e]=r}let ge=Math.hypot(o,d);if(ge>.01){let n=E?.5*so*E*ge*ge:l*e.P.drag*ge*(t.v4p?.35:1);n+=l*ge*(s.off?(1-s.ofr)*nr.offDrag:0),n=Math.min(n,l*ge/L*.5),le-=n*o/ge,ue-=n*d/ge}let _e=o>1?Math.atan2(d,o):0,ve=de/p-(e.P.stability||0)*_e*1.4*h(ge/12,0,1)*(s.on?1:.6),B=le*i-ue*a,ye=le*a+ue*i;if(O+=B/l*L,k+=ye/l*L,A+=ve*L,o>3&&r>0&&w>0&&Math.abs(_e)>W.bDon/57.3){let e=(_e-D)/L;(e*_e>0||Math.abs(_e)>W.bHi/57.3*.8)&&(A+=W.bD*w*h(e,-3,3)*L)}D=_e;let be=_e*57.3;if(o>3&&Math.abs(be)>W.bHi&&w>0){let e=-Math.sign(be);A-=e*Math.min(1.5,(Math.abs(be)-W.bHi)/25)*W.bBand*w/W.align*L}o>1&&!v&&(A=lr(A,be,L));let xe=f*9.81/Math.max(ge,4)+W.yawCap;Math.abs(A)>xe&&(A-=(A-Math.sign(A)*xe)*Math.min(1,12*L)),j+=A*L,M+=(le/l-M)*te,N+=(ue/l-N)*te,F=he[0],P=he[1],Math.abs(O)<.25&&Math.abs(k)<.25&&!(n.throttle>0)&&!(n.brake>0)&&(O*=.9,k*=.9,A*=.9)}return _.ax=M,_.ay=N,t.av=A,t.a+=j-A*o,t.d46=I,t.gS=a,t.ls=1,t.wr=_.w[1]/to,t.tg=P>1.25||v?0:1,t.v4pspin=_.w[+(m[1]>0)]-(O*Math.cos(j)+k*Math.sin(j))>3&&n.throttle>.3,t.s46r=P,t.s46f=F,[O/to,k/to]}function gr(e){let t=e.env.input();if(e.mode!==`play`||!e.G)return e.V37.thr=t.throttle,t;let n=e.G.ro&&e.G.ro.full;return n&&e.G.ro.ph&&(t.throttle=0,t.brake=0,t.steer=0,t.hand=!1,t.boost=!1),e.V37.thr=t.throttle,t.clutch&&(t.throttle=0),function(e,t){return!!((t||=e.G)&&t.gm&&t.gm!==`drift`&&((e.save.up||{}).turbo||0)>0)}(e,e.G)||(t.boost=!1),t.hand&&t.throttle>.1&&!n&&e.P.drive!==`fwd`&&(t.clutch=!0,t.throttle=0),t}function _r(e,t){let n=e.G,r=e.TRACK_DEFS[n.track],i={grip:e.P.grip,hbGrip:e.P.hbGrip},a=!n.dg&&pn(e,n),o=n.liq&&!n.air?N[n.liq]:null;o&&(e.P.grip*=o.grip,e.P.hbGrip*=o.grip),a&&n.v4pS.g>0&&n.v4pS.v<1.3&&(n.v4pS.g=0);let s=Math.atan2(n.vy,n.vx),c=Math.hypot(n.vx,n.vy);n.k45=0;let u=null;if(n.dg&&(n.dg.clk+=t,u=gr(e),cn(e,n,u)),n.v39)try{ac(e,n,r,t)}catch(t){l(e,t)}let d=e.P.scoreMul,f=e.P.power;n.v39&&n.v39.on&&(e.P.scoreMul=d*Cs.bonus),ur(e,n,t);try{ii(e,n,r,t)}finally{e.P.power=f,e.P.scoreMul=d}if(mn(e,n,u,t),n.dg&&(ln(e,n,t),un(n,t),dn(e,n)),e.mode===`play`&&dr(e,n,t,s,c),a&&hn(e,n,t),e.P.grip=i.grip,e.P.hbGrip=i.hbGrip,!n.over)try{P(e,n,r,t)}catch(t){l(e,t)}n.air&&n.w46&&(n.w46air=!0),Tt(e,n)}function vr(e,t){let n=h((e.P.power||500)/560,.25,1.7),r=h((t.sp||0)/420,0,1.6),i=h(((t.slip||0)+8)/38,.4,1.3);return(e.P.smoke||1)*(.25+.75*n)*(.3+.85*r)*i}function yr(t,n,r,i){let a=gr(t);if(n.cd>0){let e=Math.ceil(n.cd);e!==n.cdN&&(n.cdN=e,u(t,String(e),`#fff`,!0)),n.cd-=i,n.cd<=0&&u(t,`GO!`,`#4aa3ff`,!0),a.throttle=a.brake=0,a.steer=0,a.hand=a.boost=!1}else if(n.stage){if(n.t+=i,n.t>=900){en(t,!1);return}}else if(!n.unl&&(n.t-=i,n.t<=0)){n.t=0,en(t);return}n.hand=a.hand;let o=a.steer*tr(t,n),s=o===0?12:8;n.steer+=h(o-n.steer,-s*i,s*i);let l=Math.cos(n.a),d=Math.sin(n.a),p=n.vx*l+n.vy*d,m=-n.vx*d+n.vy*l,_=ea(t,r,n.x,n.y),v=_.d,y=v<r.width/2+14,S=+!y;n.on=y;let C=r.surf===`dirt`,T=!!n.air,E=C?t.P.dirtK:t.P.offroad;if(n.stage&&n.cd<=0){let e=r.pts.length,a=r.len/Math.max(1,e-1),o=r.width/2;n.odo+=Math.hypot(n.vx,n.vy)*i,n.brT=y&&_.md>o+14?2:Math.max(0,n.brT-i);let s=_.mi-n.prog;if(s>0&&_.md<o+40&&(s<=12||n.brT>0||s*a<=(n.odo-n.progOdo)*1.25+150||n.odo-n.progOdo>800)&&(n.prog=_.mi,n.progOdo=n.odo),n.prog>=e-6){en(t,!0);return}}let D=a.boost&&n.boost>0&&a.throttle>0&&n.cd<=0;n.boosting=D,n.boost=D?Math.max(0,n.boost-32*i):Math.min(100,n.boost+t.P.boostRegen*i);let O=t.P.power*(D?t.P.boostMul:1),k=t.P.maxSpeed*(D?1.15:1);S?k*=g(.5,.95,E):C&&(k*=g(.82,1,E));let j=!T&&function(e,t){return!!t&&Cn(e,t,0)&&function(e){let t=e.save.opts.tyreModel;return t===`new`||t===`classic`?t:`sim`}(e)===`sim`}(t,n);n.s46=j;let M=n.v4p;if(j||(M&&!T&&p>-5?p=es(t,n,a,p,i,D,S,C,E):a.throttle>0&&!T&&(p+=O*a.throttle*i*h(1-p/k,0,1)*(t.P.drive===`awd`&&(S||C)?1.15:1)*(t.P.drive===`fwd`&&(S||C)?.92:1))),n.braking=a.brake>0,j||(a.brake>0&&!T?p=p>5?Math.max(0,p-cs(t,n,n.car||la(t),p,a.brake,i,S?g(nr.offG,.9,E):C?g(.62,.92,E):1)*i):Math.max(-k*.35,p-t.P.power*.6*a.brake*i):n.v4pB&&(n.v4pB.r=0)),!j){if(T)p-=p*t.P.drag*.3*i;else{let e=a.brake>0&&p>5||M&&p>-5?0:1;p-=p*(t.P.drag*e+S*(1-E)*nr.offDrag)*i,p-=Math.sign(p)*Math.min(Math.abs(p),30*e*i)}}let N=h(Math.hypot(n.vx,n.vy)/t.P.maxSpeed,0,1),P=t.P.grip*(S?g(nr.offG,.9,E):C?g(.62,.92,E):1);P*=gn(t,t.P,a,N,p),a.hand&&!T&&!j&&(P=Math.min(P,t.P.hbGrip),p-=p*(Cn(t,n,p)?sr.hbDrag:.9)*i);let F=t.P.grip*(S?g(nr.offG,.9,E):C?g(.62,.92,E):1)*Ee(t,n,y,C);P*=Ee(t,n,y,C),P=Math.max(P,.4);let I=Cn(t,n,p);if(j){let e=hr(t,n,a,p,m,F,i,{on:y,off:S,dirt:C,ofr:E,boosting:D,mx:k});p=e[0],m=e[1]}else T||(I?m=Tn(t,n,a,p,m,F,i):(m*=Math.exp(-P*i),n.tg=null));n.vx=p*l-m*d,n.vy=p*d+m*l;let ee=Math.hypot(p,m),L=p<-30?-1:1,te=h(ee/200,0,1)*(1-.45*h(ee/t.P.maxSpeed,0,1)),ne=Math.atan2(m,Math.max(p,1));{let e=p>1&&ee>40?h((Math.abs(ne)*57.2958-3)/9,0,1):0,r=h(ne/xn(t),-1,1),a=n.steer+(r-n.steer)*e;n.vsteer+=(a-n.vsteer)*Math.min(1,16*i),j&&(n.vsteer=n.d46/xn(t))}let re=n.steer*t.P.steerRate*te*L*(a.hand?1.4:1)*_n(t,t.P,a,N);if(p>1&&(re+=ne*(t.P.stability+vn(t,t.P,a,ne))*(y?1:.6)*h(ee/150,0,1)),j||(I&&!T?En(t,n,a,p,m,ne,ee,te,L,y,i):T?n.av*=Math.exp(-.6*i):n.av+=(re-n.av)*Math.min(1,t.P.yawResp*i)),n.a+=n.av*i,n.x+=n.vx*i,n.y+=n.vy*i,r.feat&&r.feat.length||r.elev){let a=b(t),o=t.save.opts,s=w(r,n.x,n.y,n.gi);n.gi=s.i;let c=s.h;n.fh=s.f||0,n.liq=(x[s.ty]||{}).liq||null;{let t=((n.car||e).len||48)*.32,i=w(r,n.x+l*t,n.y+d*t,n.gi).h,a=w(r,n.x-l*t,n.y-d*t,n.gi).h;c=Math.max(c,(i+a)/2),n.gpg=Math.atan2(i-a,2*t)}n.z??(n.z=c,n.gh=c,n.vz=0),c-n.z>6&&(n.x-=n.vx*i,n.y-=n.vy*i,n.vx*=-.25,n.vy*=-.25,c=n.gh);let f=(c-n.gh)/Math.max(i,1e-4);if(n.vz-=a*i,n.z+=n.vz*i,n.z<=c){if(n.air){let e=h(+o.jLand||1,.2,3),r=Math.max(0,f-n.vz)*e,i=t.P.bodyK||1;n.air=!1,n.heaveV-=r*.045*i,n.pitchV-=r*9e-4,t.cam.shake=Math.min(1,r/500);let a=h((r-140)/900,0,.35)/i;a>0&&(n.vx*=1-a,n.vy*=1-a),n.airT>.35&&n.cd<=0?wt(t,n,a,ne):a>.1&&u(t,`HARD LANDING`,`#ff8a3d`);for(let e=0;e<14&&n.parts.length<400;e++)n.parts.push({x:n.x+(t.env.random()-.5)*40,y:n.y+(t.env.random()-.5)*30,h:c+2,vx:n.vx*.1+(t.env.random()-.5)*80,vy:n.vy*.1+(t.env.random()-.5)*80,vh:10+t.env.random()*14,l:0,m:.9+t.env.random()*.8,r:8+t.env.random()*8,c:[.66,.55,.4],a:1})}n.z=c,n.vz=f}else n.z>c+.8&&!n.air&&(n.air=!0,n.airT=0,n.vz*=h(+o.jKick||.88,.3,1.5)*function(e){let t=h(((e.dirtK==null?e.offroad:e.dirtK)-.45)/.45,0,1),n=h(((e.bodyK||1)-1)/1.2,0,1);return 1+.42*t*n}(t.P),function(e,t){e.tk={slip:Math.abs(t)*57.2958,sp:e.sp,t:e.tt||0}}(n,ne));n.air&&(n.airT+=i,n.maxAir=Math.max(n.maxAir||0,n.airT)),n.gh=c;let m=n.air?Math.atan2(n.vz,Math.max(Math.abs(p),80))*(p<0?-1:1)*.6:n.gpg||0;if(n.gp=(n.gp||0)+(m-(n.gp||0))*Math.min(1,i*(n.air?2.5:14)),r.elev&&!n.air){let e=(A(r,n.x+l*14,n.y+d*14)-A(r,n.x-l*14,n.y-d*14))/28,t=-a*.8*e*i;n.vx+=l*t,n.vy+=d*t}if(!n.air){let t=((n.car||e).wid||22)*.45,a=w(r,n.x+d*t,n.y-l*t,n.gi).h,o=w(r,n.x-d*t,n.y+l*t,n.gi).h;n.gr=(n.gr||0)+(Math.atan2(o-a,2*t)-(n.gr||0))*Math.min(1,i*10)}}n.x<60&&(n.x=60,n.vx=Math.abs(n.vx)*.3),n.x>r.ww-60&&(n.x=r.ww-60,n.vx=-Math.abs(n.vx)*.3),n.y<60&&(n.y=60,n.vy=Math.abs(n.vy)*.3),n.y>r.wh-60&&(n.y=r.wh-60,n.vy=-Math.abs(n.vy)*.3),n.cones.length&&H(t,n,i),function(e,t,n,r){let i=di(t,n,!0);i&&ui(e,t,i,!0),ae(e,t,n,r)}(t,n,r,i),n.sp=Math.hypot(n.vx,n.vy);let R=Math.abs(ne)*57.2958;n.slip=p>1?R:n.sp>40?90:0,n.maxAngle=Math.max(n.maxAngle,Math.min(n.slip,120)),n.gear=p<-5?0:Math.min(5,1+Math.floor(h(p/t.P.maxSpeed,0,.999)*5));let z=(p-n.pvf)/Math.max(i,1e-4);n.pvf=p;{let e=t.P.bodyK||1,a=(t.P.rollK||1)*e,o=t.P.bodyZ||.55,s=e>1.5?8.5:13,c=s*s,l=2*o*s,u=-h(n.av*n.sp*9e-5*a,-.075*a,.075*a),d=h(z*5e-5*a,-.035*a,.035*a);n.rollV+=((u-n.roll)*c-n.rollV*l)*i,n.roll+=n.rollV*i,n.pitchV+=((d-n.pitch)*c-n.pitchV*l)*i,n.pitch+=n.pitchV*i;let f=r.width/2,p=0;if(n.sp>20&&!n.air&&(p=y?r.pad?.05:v>f-6?.55:C?.3:.05:1),p&&t.env.random()<i*16){let r=p*Math.min(1,n.sp/400);n.heaveV+=(t.env.random()-.45)*r*7*e,n.rollV+=(t.env.random()-.5)*r*.25*e,n.pitchV+=(t.env.random()-.5)*r*.12*e}let m=n.air?1.1*e:0;n.heaveV+=((m-n.heave)*c*1.4-n.heaveV*l*1.1)*i,n.heave=h(n.heave+n.heaveV*i,-3.2*e,2.2*e)}if(n.spin+=p*i/c,n.tg==null?a.hand||(n.spinR+=p*i/c):n.spinR+=Math.max(0,n.wr)*i/c,n.drifting=y&&n.sp>110&&R>14&&R<115&&p>1,n.drifting&&!n.noScore){n.grace=1,n.chainT+=i;let e=1+Math.min(9,Math.floor(n.chainT/1.5));e>n.mult&&e>1&&u(t,`x`+e+` MULTIPLIER`,`#ffc83d`),n.mult=e,n.chain+=n.sp*Math.min(R,70)*.006*i*n.mult*t.P.scoreMul}else n.grace>0&&!n.air&&(n.grace-=i,n.grace<=0&&ht(t,n));!y&&n.chain>0&&(u(t,`CHAIN LOST - OFF TRACK`,`#ff4b2b`),n.chain=0,n.chainT=0,n.mult=1,n.grace=0);let ie=n.car||e,oe=ie.wid/2-2,se=n.x-l*ie.len*.3,ce=n.y-d*ie.len*.3,le=[se+d*oe,ce-l*oe],ue=[se-d*oe,ce+l*oe],de=n.tg===0&&(n.wr||0)-p>45,fe=(n.slip>9||a.hand||de)&&n.sp>(de?25:60)&&!n.air&&!(n.fh>.5);if(fe&&y){let e=h(.22+n.slip*.004,.2,.5);if(n.pl){let i=r.elev?(e=>A(r,e[0],e[1])):(()=>0);f(t,n.pl[0],n.pl[1],le[0],le[1],e,i(n.pl),i(le)),f(t,n.pr[0],n.pr[1],ue[0],ue[1],e,i(n.pr),i(ue))}n.pl=le,n.pr=ue}else n.pl=n.pr=null;if(n.parts.length<560&&(fe&&y||n.v4pspin&&y&&!n.air&&a.throttle>.4&&n.sp<300||!y&&n.sp>100&&!n.air||D||C&&y&&!n.air&&n.sp>160&&t.env.random()<.45)){let e=vr(t,n),r=h(.7+.35*e,.75,1.5),a=e*.8*Math.min(3,i*60);[le,ue].forEach(e=>{let i=Math.floor(a);t.env.random()<a-i&&i++;for(let a=0;a<i&&n.parts.length<560;a++)n.parts.push({x:e[0]+(t.env.random()-.5)*6,y:e[1]+(t.env.random()-.5)*6,h:2+(n.gh||0),vx:n.vx*.15+(t.env.random()-.5)*50*r,vy:n.vy*.15+(t.env.random()-.5)*50*r,vh:8+t.env.random()*10,l:0,m:(.8+t.env.random()*.7)*r,r:(6+t.env.random()*6)*r,c:y&&!C?[.88,.88,.9]:[.62,.52,.36],a:1})})}if(Et(t,n,r,i,a,_,y,R,p,C),t.mode===`play`)for(let e=n.parts.length-1;e>=0;e--){let t=n.parts[e];t.l+=i,t.x+=t.vx*i,t.y+=t.vy*i,t.h+=t.vh*i,t.l>t.m&&n.parts.splice(e,1)}}var br={g:160,wait:1.1,recT:1.15};function xr(e,t){let n=t.car||la(e),r=Math.max(n.wid||22,12),i=Math.max(n.h||n.pkg&&n.pkg.dims&&n.pkg.dims.h||14,8),a=r+`|`+i+`|`+((t.P||e.P).cgh||.5);if(t._g34&&t._g34.key===a)return t._g34;let o=h(((t.P||e.P).cgh||.5)*10,3,i*.72),s=r*.42,c=[[s,-o],[r*.5,-o+i*.25],[r*.47,-o+i*.6],[r*.32,-o+i]],l=c.concat(c.slice().reverse().map(e=>[-e[0],e[1]])),u=(r*r+i*i)/12;return t._g34={key:a,W:r,H:i,h:o,tw:s,pts:l,k2:u,kp:s*s+o*o+u,th0:Math.atan2(s,o),wheel:[0,7]}}function Sr(e,t,n){let r=Math.cos(t),i=Math.sin(t),a=0,o=1e9,s=0;return e.pts.forEach((e,t)=>{let c=e[0]*r+e[1]*i,l=-e[0]*i+e[1]*r;(l<o-1e-6||Math.abs(l-o)<=1e-6&&(n>=0?c>s:c<s))&&(o=l,a=t,s=c)}),{i:a,u:s,y:o}}function Cr(e,t,n,r,i){if(function(e,t){let n=(t.car||la(e)).kind;return n!==`suv`&&n!==`truck`}(e,t)){if(i!==`hit`)return;n*=.75}let a=function(e){let t=e.save.opts.roll;return t===`off`?0:t===`more`?1.7:1}(e);if(!a||!(n>0)||t===e.G&&(e.G.cd>0||e.mode!==`play`))return;let o=xr(e,t),s=n*a*o.h/o.kp;s<.55||(t.ro?!t.ro.full&&t.ro.s===r&&(t.ro.w+=s*.6):(t.roCool||0)>0||(t.ro={s:r,phi:0,w:s,pv:0,full:!1,ph:`tip`,calm:0,t:0,why:i,cg:0,pg:0,yc:o.h,quarter:0,maxPhi:0}))}function wr(e,t,n,r,i){let a=t.ro,o=ai(e,t,n,r,i);return i&&a&&t.ro===a&&!a.full&&!a.v41two&&Math.abs(a.phi)>.14&&(a.v41two=!0,u(e,`2 WHEELS!`,`#ffc83d`)),o}function Tr(e,t,n){if(!n)return;let r=e.G;r._v41chain=r.chain>0&&!r.noScore,r.chain=0,r.chainT=0,r.mult=1,r.grace=0,r.rolls=(r.rolls||0)+1}function Er(e,t,n,r,i){let a=t.ro;r||a.quarter++;let o=e.G,s=r?5:9,c=Math.cos(t.a),l=Math.sin(t.a),d=t===o&&o.gh||0;if(o.parts&&t===o||o.parts&&Math.hypot(t.x-o.x,t.y-o.y)<1500)for(let n=0;n<s&&o.parts.length<420;n++)o.parts.push({x:t.x+-l*a.s*(e.env.random()*16)+(e.env.random()-.5)*30,y:t.y+c*a.s*(e.env.random()*16)+(e.env.random()-.5)*20,h:d+2,vx:t.vx*.2+(e.env.random()-.5)*70,vy:t.vy*.2+(e.env.random()-.5)*70,vh:8+e.env.random()*16,l:0,m:.7+e.env.random()*.7,r:7+e.env.random()*7,c:t.on===!1?[.5,.45,.3]:[.7,.7,.72],a:1});if(i){e.cam.shake=Math.max(e.cam.shake,Math.min(1,n/5));try{p(e,140+e.env.random()*60,.8,.22,Math.min(1.2,n/3)),r||p(e,1400+e.env.random()*600,1.4,.06,Math.min(.5,n/8))}catch{}}if(!i||r||a.v41roof)return;let f=Sr(xr(e,t),a.phi,a.w);(f.i===3||f.i===4)&&(a.v41roof=!0,ri(e,`rollovers`),u(e,o._v41chain?`ROLLOVER - CHAIN LOST`:`ROLLOVER!`,`#ff4b2b`,!0))}function ei(e,t,n,r,i){let a=t.ro;t.ro=null,t.roCool=1.2,(r||i)&&(t.heaveV=(t.heaveV||0)-6),n?(r?u(e,`BACK ON YOUR WHEELS`,`#7fe08a`):i&&u(e,`LANDED ON ITS WHEELS!`,`#ffc83d`,!0),a&&!a.full&&a.v41two&&(u(e,`SAVED IT!`,`#7fe08a`,!0),ri(e,`twoWheelSaves`))):r&&(t.stuck=0)}function ti(e,t,n){e._dvx=(e._dvx||0)+t,e._dvy=(e._dvy||0)+n}function ni(e,t,n){let r=Math.cos(t.a),i=Math.sin(t.a),a=-(t._dvx||0)*i+(t._dvy||0)*r;t._dvx=t._dvy=0,n&&Math.abs(a)>100&&Cr(e,t,(Math.abs(a)-100)*.55,Math.sign(a),`hit`)}function ri(e,t,n){e.save.stats&&typeof e.save.stats==`object`||(e.save.stats={}),e.save.stats[t]=(e.save.stats[t]||0)+(n??1)}function ii(e,t,n,r){t.roCool=Math.max(0,(t.roCool||0)-r);let i=!!(t.ro&&t.ro.full),a=i?{x:t.x,y:t.y,vx:t.vx,vy:t.vy,a:t.a,av:t.av||0,np:t.parts.length,ns:t.noScore}:null,o=!!t.air,s=Math.cos(t.a),c=Math.sin(t.a),l=-t.vx*c+t.vy*s,u=t.on;if(i&&(t.noScore=!0),t._dvx=t._dvy=0,yr(e,t,n,r),e.mode!==`play`)return;if(i){t.noScore=a.ns,t.parts.length>a.np&&(t.parts.length=a.np),t.pl=t.pr=null,t.x=a.x,t.y=a.y,t.vx=a.vx+(t._dvx||0),t.vy=a.vy+(t._dvy||0),t.a=a.a,t.av=a.av*Math.exp(-2.5*r),t.a+=t.av*r;let i=wr(e,t,r,n,!0);t.x+=t.vx*r,t.y+=t.vy*r,di(t,n,!0),t.sp=Math.hypot(t.vx,t.vy),t.slip=0,t.drifting=!1,t._dvx=t._dvy=0,!i&&t.ro==null&&(t.steer=0,t.vsteer=0);return}if(t.ro&&wr(e,t,r,n,!0),t.cd>0||t.over)return;ni(e,t,!0);let d=n.surf===`dirt`,f=Math.cos(t.a),p=Math.sin(t.a),m=-t.vx*p+t.vy*f;if(!t.air&&!t.on&&u===!1){let n=xr(e,t),r=n.tw/n.h,i=(d?320:220)*h(r/1.6,.6,1.3);Math.abs(l)>i&&Cr(e,t,(Math.abs(l)-i)*1,Math.sign(l),`soil`)}o&&!t.air&&Math.abs(m)>150&&Cr(e,t,Math.abs(m)-150,Math.sign(m),`land`)}function ai(e,t,n,r,i){let a=t.ro;if(!a)return!1;let o=xr(e,t),s=br.g;if(a.ph===`rest`){if(a.t+=n,t.vx*=Math.exp(-6*n),t.vy*=Math.exp(-6*n),a.t>=br.wait){a.ph=`rec`,a.t=0,a.p0=a.phi,a.y0=a.yc;let e=2*Math.PI;a.p1=Math.round(a.phi/e)*e}return!0}if(a.ph===`rec`){a.t+=n;let r=h(a.t/br.recT,0,1),s=r*r*(3-2*r);return a.phi=a.p0+(a.p1-a.p0)*s,a.yc=a.y0+(o.h-a.y0)*s+Math.sin(Math.PI*r)*o.H*.55,t.vx=t.vy=0,t.av=0,r>=1&&ei(e,t,i,!0),!!t.ro}let c=Math.max(1,Math.ceil(n/(1/240))),l=n/c,d=Math.cos(t.a),f=-Math.sin(t.a)*a.s,p=d*a.s,m=!i||t.on!==!1,g=a.full?m?.55:.8:0;for(let n=0;n<c;n++){let n=Sr(o,a.phi,a.w),r=n.u*n.u+n.y*n.y+o.k2,c=a.full?t.vx*f+t.vy*p:0,u=-s*n.u/r;if(a.full&&Math.abs(c)>2){u+=Math.sign(c)*g*s*-n.y/r;let e=Math.hypot(t.vx,t.vy),i=Math.min(e,g*s*l*1.2);e>0&&(t.vx-=t.vx/e*i,t.vy-=t.vy/e*i)}a.w+=u*l,a.w*=Math.exp(-(Math.abs(a.w)<1?2.2:.35)*l),-n.y;let d=a.phi+a.w*l,m=Sr(o,d,a.w),h=Math.cos(a.phi),_=Math.sin(a.phi),v=Math.cos(d),y=Math.sin(d),b=o.pts[n.i],x=b[0]*h+b[1]*_,S=-(b[0]*v+b[1]*y-x);if(a.full&&(t.x+=f*S,t.y+=p*S),a.phi=d,a.yc=-m.y,m.i!==n.i){let n=o.wheel.includes(m.i),r=n?.32:.45,s=Math.abs(a.w);a.w*=r,a.full&&(t.vx*=.9,t.vy*=.9),s>1.2&&Er(e,t,s,n,i)}!a.full&&Math.abs(a.phi)>o.th0&&(a.full=!0,Tr(e,t,i))}a.maxPhi=Math.max(a.maxPhi,Math.abs(a.phi));let _=Math.hypot(t.vx,t.vy);Math.abs(a.w)<.3&&(_<45||!a.full)?a.calm+=n:a.calm=0;let v=2*Math.PI,y=Math.abs(a.phi-Math.round(a.phi/v)*v);if(!a.full)return(a.calm>.15&&y<.12||(a.t+=n)>4)&&ei(e,t,i,!1),!1;if(a.calm>.45){if(y<.35)return ei(e,t,i,!1,!0),!1;a.ph=`rest`,a.t=0,a.w=0,i&&u(e,a.quarter>=4?`BARREL ROLL`:a.v41roof?`ROLLED OVER`:`ON ITS SIDE`,`#ff8a3d`)}return!0}function oi(e,t,n){if(!n)return;let r=t.width/2,i=[],a=new Map,o=(e,t)=>{let n=Math.floor((e.x-t)/150),r=Math.floor((e.x+t)/150),i=Math.floor((e.z-t)/150),o=Math.floor((e.z+t)/150);for(let t=n;t<=r;t++)for(let n=i;n<=o;n++){let r=t+`,`+n,i=a.get(r);i||(i=[],a.set(r,i)),i.push(e)}};for(let a of n.b){let[n,s,c,l,u]=a;if(c>600||l>600)continue;let d={t:1,x:n,z:s,hx:c,hz:l,c:Math.cos(u),s:Math.sin(u)},f=Math.hypot(c,l);Math.min(c,l)<60&&ea(e,t,n,s).d<r+2||(i.push(d),o(d,f))}for(let a of n.c){let[n,s,c]=a;if(ea(e,t,n,s).d<r+2)continue;let l={t:0,x:n,z:s,r:c};i.push(l),o(l,c)}for(let[e,t,r]of n.trunks||[]){let n={t:0,x:e,z:t,r};i.push(n),o(n,r)}t.colL=i,t.colG=a,t.colC=150}function si(e,t,n,r){if(e.t===0){let i=t-e.x,a=n-e.z,o=Math.hypot(i,a),s=e.r+r-o;return s<=0?null:o>.001?[i/o,a/o,s]:[1,0,s]}let i=t-e.x,a=n-e.z,o=i*e.c-a*e.s,s=i*e.s+a*e.c,c=h(o,-e.hx,e.hx),l=h(s,-e.hz,e.hz),u,d,f;if(c===o&&l===s){let t=e.hx-Math.abs(o),n=e.hz-Math.abs(s);t<n?(u=Math.sign(o)||1,d=0,f=t+r):(u=0,d=Math.sign(s)||1,f=n+r)}else{let e=o-c,t=s-l,n=Math.hypot(e,t);if((f=r-n)<=0)return null;u=e/n,d=t/n}return[u*e.c+d*e.s,-u*e.s+d*e.c,f]}function ci(t){let n=t.car||e,r=n.len||52,i=n.wid||22,a=Math.cos(t.a),o=Math.sin(t.a),s=i*.5;return[-.33,0,.33].map(e=>[t.x+a*r*e,t.y+o*r*e,s,a*r*e,o*r*e])}function li(e,t,n,r,i,a,o){let s=e.av||0,c=e.vx-s*i,l=e.vy+s*r,u=c*t+l*n,d=e.vx,f=e.vy;if(u>=0)return 0;let p=e.car&&e.car.len||52,m=e.car&&e.car.wid||22,h=(p*p+m*m)/12,g=r*n-i*t,_=-(1+a)*u/(1+g*g/h);e.vx+=_*t,e.vy+=_*n,e.av=s+g*_/h*(o?1:.5);let v=-n,y=t,b=e.vx*v+e.vy*y;return e.vx-=v*b*.18,e.vy-=y*b*.18,ti(e,e.vx-d,e.vy-f),-u}function ui(e,t,n,r){if(e.env.emit(`hit`,{impact:n,player:r}),n<70)return;let i=e.env.now();if(r&&(t.lastHitT=t.tt),r){if(e.cam.shake=Math.max(e.cam.shake,Math.min(1,n/450)),i-e.lastHit>250){e.lastHit=i;try{p(e,180+e.env.random()*80,.7,.18+Math.min(.25,n/1500),Math.min(1.2,n/260)),p(e,900,1.2,.08,Math.min(.6,n/500))}catch{}}n>170&&t.chain>0&&!t.noScore&&(u(e,`CHAIN LOST - CRASH`,`#ff4b2b`),t.chain=0,t.chainT=0,t.mult=1,t.grace=0)}}function di(e,t,n){if(!t.colG)return 0;let r=0,i=t.colC;for(let[a,o,s,c,l]of ci(e)){let u=t.colG.get(Math.floor(a/i)+`,`+Math.floor(o/i));if(u)for(let t of u){let i=si(t,a,o,s);i&&(e.x+=i[0]*i[2],e.y+=i[1]*i[2],r=Math.max(r,li(e,i[0],i[1],c,l,.3,n)))}}return r}function fi(e,t,n){let r=ci(t),i=ci(n),a=0,o=[t.vx,t.vy],s=[n.vx,n.vy],c=(t.P||e.P).mass||1900,l=(n.P||e.P).mass||1900;for(let e of r)for(let r of i){let i=r[0]-e[0],o=r[1]-e[1],s=Math.hypot(i,o),u=e[2]+r[2]-s;if(u<=0||s<.001)continue;let d=i/s,f=o/s,p=l/(c+l),m=c/(c+l);t.x-=d*u*p,t.y-=f*u*p,n.x+=d*u*m,n.y+=f*u*m;let h=n.vx-t.vx,g=n.vy-t.vy,_=h*d+g*f;if(_>=0)continue;let v=-1.25*_;t.vx-=d*v*p,t.vy-=f*v*p,n.vx+=d*v*m,n.vy+=f*v*m;let y=e[3]*f-e[4]*d,b=r[3]*f-r[4]*d;t.av=(t.av||0)-y*v*p*9e-4,n.av=(n.av||0)+b*v*m*9e-4,a=Math.max(a,-_)}return a&&(ti(t,t.vx-o[0],t.vy-o[1]),ti(n,n.vx-s[0],n.vy-s[1])),a}function pi(e,t){let n=[],r=[],i=e.length;if(i<2)return{pts:e.map(e=>[e[0],e[1]]),seg:e.map(()=>0)};let a=n=>t?n<0?[2*e[0][0]-e[1][0],2*e[0][1]-e[1][1]]:n>i-1?[2*e[i-1][0]-e[i-2][0],2*e[i-1][1]-e[i-2][1]]:e[n]:e[(n%i+i)%i],o=t?i-1:i;for(let e=0;e<o;e++){let t=a(e-1),i=a(e),o=a(e+1),s=a(e+2),c=Math.hypot(o[0]-i[0],o[1]-i[1]),l=Math.max(4,Math.ceil(c/10));for(let a=0;a<l;a++){let c=a/l,u=c*c,d=u*c,f=(e,t,n,r)=>.5*(2*t+(-e+n)*c+(2*e-5*t+4*n-r)*u+(-e+3*t-3*n+r)*d);n.push([f(t[0],i[0],o[0],s[0]),f(t[1],i[1],o[1],s[1])]),r.push(e)}}return t&&(n.push([e[i-1][0],e[i-1][1]]),r.push(i-2)),{pts:n,seg:r}}function mi(e){return pi(e,!1).pts}function hi(e){return pi(e,!0).pts}var gi={MAXW:9e3,MAXH:6e3,MINW:3600,MINH:2600,PAD:700};function _i(e,t,n){let r=e.length,i=0,a=[0],o=n?r-1:r;for(let t=0;t<o;t++)i+=Math.hypot(e[(t+1)%r][0]-e[t][0],e[(t+1)%r][1]-e[t][1]),a.push(i);let s=Math.max(n?2:8,Math.round(i/t)),c=[],l=n?s+1:s,u=0;for(let t=0;t<l;t++){let n=t/s*i;for(;u<o-1&&a[u+1]<n;)u++;let l=e[u],d=e[(u+1)%r],f=a[u+1]-a[u]||1,p=(n-a[u])/f;c.push([l[0]+(d[0]-l[0])*p,l[1]+(d[1]-l[1])*p])}return c}function vi(e,t,n){let r=e.length,i=Array(r);for(let a=0;a<r;a++){let o=n?e[Math.max(0,a-t)]:e[(a-t+r)%r],s=e[a],c=n?e[Math.min(r-1,a+t)]:e[(a+t)%r],l=Math.hypot(s[0]-o[0],s[1]-o[1]),u=Math.hypot(c[0]-s[0],c[1]-s[1]),d=Math.hypot(c[0]-o[0],c[1]-o[1]),f=Math.abs((s[0]-o[0])*(c[1]-o[1])-(s[1]-o[1])*(c[0]-o[0]));i[a]=f<1e-9||l<1e-9||u<1e-9?1e9:l*u*d/(2*f)}return i}function yi(e,t){let n=0,r=t?e.length-1:e.length;for(let t=0;t<r;t++){let r=e[t],i=e[(t+1)%e.length];n+=Math.hypot(i[0]-r[0],i[1]-r[1])}return n}function bi(e,t){let n=e.length,r=Array(n);for(let i=0;i<n;i++){if(t&&(i===0||i===n-1)){r[i]=e[i];continue}let a=e[(i-1+n)%n],o=e[i],s=e[(i+1)%n];r[i]=[(a[0]+2*o[0]+s[0])/4,(a[1]+2*o[1]+s[1])/4]}return r}function xi(e,t){t=Object.assign({width:200,size:60,minR:150,smooth:4,reverse:!1,start:0,open:!1,branches:[]},t||{});let n=!!t.open,r=[],i=[];for(let t of e||[]){let e=+t[0],n=+t[1];isFinite(e)&&isFinite(n)&&(!i.length||Math.hypot(e-i[i.length-1][0],n-i[i.length-1][1])>1e-6)&&i.push([e,n])}if(!n&&i.length>2&&Math.hypot(i[0][0]-i[i.length-1][0],i[0][1]-i[i.length-1][1])<1e-6&&i.pop(),i.length<(n?2:4))return{ok:!1,err:n?`A stage needs at least a start and a finish point.`:`Draw or import a loop with at least 4 points.`};t.reverse&&i.reverse();let a=(t.branches||[]).map(e=>(e||[]).map(e=>[+e[0],+e[1]]).filter(e=>isFinite(e[0])&&isFinite(e[1]))).filter(e=>e.length>=2),o=1e18,s=-1e18,c=1e18,l=-1e18;i.concat(...a).forEach(e=>{o=Math.min(o,e[0]),s=Math.max(s,e[0]),c=Math.min(c,e[1]),l=Math.max(l,e[1])});let u=Math.max(s-o,1e-6),d=Math.max(l-c,1e-6);if(Math.max(u,d)<.001)return{ok:!1,err:`The points are all in one place.`};let f=yi(i,n);n||Math.hypot(i[0][0]-i[i.length-1][0],i[0][1]-i[i.length-1][1])>.2*f&&r.push(`The end of your line is far from the start, so it is joined with a straight. Draw a closed loop, or switch the track type to Stage (A to B).`);let p=Math.min((gi.MAXW-2*gi.PAD)/u,(gi.MAXH-2*gi.PAD)/d)*h(t.size,10,100)/100,m=Math.round(h(u*p+2*gi.PAD,gi.MINW,gi.MAXW)),g=Math.round(h(d*p+2*gi.PAD,gi.MINH,gi.MAXH)),_=(o+s)/2,v=(c+l)/2,y=e=>[(e[0]-_)*p+m/2,(e[1]-v)*p+g/2],b=i.map(y);if(b=_i(b,20,n),n&&yi(b,!0)<300)return{ok:!1,err:`The stage is too short. Make it longer or raise the track size.`};let x=Math.round(h(t.smooth,0,10)**2*.5);for(let e=0;e<x;e++)b=bi(b,n);b=_i(b,20,n);let S=yi(b,n),C=Math.max(40,t.minR),w=!1;for(let e=0;e<500;e++){let t=b.length,i=vi(b,2,n),a=new Float32Array(t),o=!1;for(let e=0;e<t;e++)if(i[e]<C*.97){o=!0;for(let r=-4;r<=4;r++){let i=e+r;if(n){if(i<0||i>=t)continue}else i=(i+t)%t;a[i]=Math.max(a[i],1-Math.abs(r)/5)}}if(!o)break;w=!0;let s=Array(t);for(let e=0;e<t;e++){if(n&&(e===0||e===t-1)){s[e]=b[e];continue}let r=b[(e-1+t)%t],i=b[e],o=b[(e+1)%t],c=.5*a[e];s[e]=[i[0]+((r[0]+o[0])/2-i[0])*c,i[1]+((r[1]+o[1])/2-i[1])*c]}if(b=s,e%40==39&&(b=_i(b,20,n)),yi(b,n)<S*.82){r.push(`Corner smoothing hit its limit. Lower the minimum corner radius or draw wider turns.`);break}}b=_i(b,20,n);let T=b.length;if(!n){let e=vi(b,2).map(e=>1/e),n=1e18,r=0;for(let t=0;t<T;t++){let i=0;for(let n=0;n<35;n++)i+=e[(t+n)%T];i<n&&(n=i,r=t)}let i=(r+9+Math.round(h(t.start,0,100)/100*T))%T;b=b.slice(i).concat(b.slice(0,i))}let E=_i(b,40,n).map(e=>[Math.round(e[0]),Math.round(e[1])]),D=n?hi(E):mi(E);T=D.length;let O=vi(D,4,n),k=1e9;for(let e of O)k=Math.min(k,e);let A=yi(D,n);k<C*.9&&r.push(`Tightest corner is about `+Math.round(k)+` units, below your minimum of `+Math.round(C)+`. It will be a hairpin.`),k<t.width*.5&&r.push(`Some corners are tighter than half the road width. Expect hairpins and kerb overlap.`);let j=1e18,M=0,N=Math.max(1,Math.round(T/700)),P=[];for(let e=0;e<T;e+=N)P.push(D[e]);let F=P.length,I=Math.max(8,Math.round(F*.04));for(let e=0;e<F;e++)for(let t=e+I;t<F;t++){if(!n&&F-(t-e)<I)continue;let r=Math.hypot(P[e][0]-P[t][0],P[e][1]-P[t][1]);r<j&&(j=r)}let ee=n?F-1:F;for(let e=0;e<ee;e++)for(let t=e+2;t<ee;t++){if(!n&&e===0&&t===F-1)continue;let r=P[e],i=P[(e+1)%F],a=P[t],o=P[(t+1)%F],s=(e,t,n)=>(n[1]-e[1])*(t[0]-e[0])-(t[1]-e[1])*(n[0]-e[0]);s(r,a,o)*s(i,a,o)<0&&s(r,i,a)*s(r,i,o)<0&&M++}M>0?r.push(`The track crosses itself `+M+` time`+(M>1?`s`:``)+`. It is drivable (it becomes a flat crossroads) but can be confusing.`):j<t.width*1.05?r.push(`Two parts of the road overlap or touch (closest centre-lines are `+Math.round(j)+` units apart). Lower the size or width, or spread the line out.`):j<t.width+120&&r.push(`Two parts of the road run very close together (`+Math.round(j)+` units between centre-lines). Scenery and barriers are skipped there.`),A<2500&&r.push(`Very short `+(n?`stage`:`lap`)+` (about `+Math.round(A)+` units). Increase the size.`);let L=[],te=0;for(let e of a){te++;let n=e.map(y),i=e=>{let t=1e18,n=e;for(let r of D){let i=(r[0]-e[0])*(r[0]-e[0])+(r[1]-e[1])*(r[1]-e[1]);i<t&&(t=i,n=r)}return{p:[n[0],n[1]],d:Math.sqrt(t)}},a=i(n[0]),o=i(n[n.length-1]);if((a.d>t.width*1.5||o.d>t.width*1.5)&&r.push(`Route `+te+` did not start and end on the main road, so its ends were joined to the nearest point.`),n[0]=a.p,n[n.length-1]=o.p,Math.hypot(a.p[0]-o.p[0],a.p[1]-o.p[1])<t.width*1.2){r.push(`Route `+te+` starts and ends in the same place, so it was skipped.`);continue}n=_i(n,20,!0);let s=Math.max(1,Math.round(x*.6));for(let e=0;e<s;e++)n=bi(n,!0);let c=_i(n,40,!0).map(e=>[Math.round(e[0]),Math.round(e[1])]),l=vi(hi(c),4,!0),u=1e9;for(let e=6;e<l.length-6;e++)u=Math.min(u,l[e]);u<t.width*.5&&r.push(`Route `+te+` has a very tight corner (about `+Math.round(u)+`).`),L.push(c)}return{ok:!0,ctrl:E,ww:m,wh:g,len:A,minR:k,near:j,cross:M,warn:r,relaxed:w,map:{cx:_,cy:v,s:p},open:n,branches:L}}function Si(e,t){return{name:e.name||`Custom track`,desc:e.desc||``,stars:h(e.stars|0,1,3),width:h(e.width||200,100,360),theme:pe[e.theme]?e.theme:`fair`,ctrl:t.ctrl,ww:t.ww,wh:t.wh,custom:!!e.custom,open:!!t.open,branches:t.branches||[],info:{len:t.len,minR:t.minR},map:t.map,surf:e.opts&&e.opts.surf||(e.theme===`dirt`?`dirt`:`asphalt`),jumps:e.opts&&e.opts.jumps,jmp:Array.isArray(e.jmp)?e.jmp:[],hm:e.hm||null}}function Ci(e,t,n){let r=xi(n.raw,Object.assign({},n.opts,{branches:n.branches||[]}));return r.ok&&(e.TRACK_DEFS[t]=Si(Object.assign({},n,{width:n.opts.width,custom:!0}),r)),r}function wi(e,t){let n=e.TRACK_DEFS[t],r=e.env.colliders[t];n.pad&&(n.layout=function(e,t){return B(t)===`ml`?(fe[e.save.mlLayout]||(e.save.mlLayout=`mlfull`),e.save.mlLayout):e.save.padLayout}(e,n)),Ei(e,t),n.cones=n.pad?ve(e,n.layout):r&&r.cones||[],r&&r.walls&&(n._walls=r.walls),n._cap=(r&&r.props||[]).filter(t=>t.kind!==`zflag`||nt(e).mode===`drift`).map(e=>{let t=Object.assign({shape:`b`,hx:e.hx,hz:e.hz,h:e.h,kind:e.kind},me[e.kind]);return t.r=Math.min(t.hx,t.hz),t.I=t.m*(t.hx*t.hx+t.hz*t.hz)/3,{D:t,x:e.x,y:e.y,yb:e.yaw}}),r&&!n.colG&&oi(e,n,r)}function Ti(e,t){let n=e.length,r=[],i=[],a=0,o=e=>t?h(e,0,n-1):(e%n+n)%n;for(let s=0;s<n;s++){let c=e[o(s-1)],l=e[o(s+1)],u=l[0]-c[0],d=l[1]-c[1],f=Math.hypot(u,d)||1;u/=f,d/=f,r.push([u,d]),i.push([-d,u]),(!t||s<n-1)&&(a+=Math.hypot(e[(s+1)%n][0]-e[s][0],e[(s+1)%n][1]-e[s][1]))}let s=a/(t?Math.max(1,n-1):n),c=[];for(let e=0;e<n;e++){let t=r[o(e-4)],n=r[o(e+4)],i=t[0]*n[1]-t[1]*n[0];c.push(Math.asin(h(i,-1,1))/(8*s))}let l=c.slice();for(let e=0;e<n;e++){let t=0;for(let n=-3;n<=3;n++)t+=c[o(e+n)];l[e]=t/7}return{pts:e,tan:r,nrm:i,kap:l,len:a,open:!!t}}function Ei(e,t){let n=e.TRACK_DEFS[t];if(n.pts)return n;n.key=t,n.ww=n.ww||3600,n.wh=n.wh||2600;let r=Ti(n.open?hi(n.ctrl):mi(n.ctrl),!!n.open);return n.pts=r.pts,n.tan=r.tan,n.nrm=r.nrm,n.kap=r.kap,n.len=r.len,n.br=(n.branches||[]).map(e=>Ti(hi(e),!0)),n.pad||(n.feat||=j(e,n),n.elev===void 0&&(n.dem?n.elev=ee(e,n):(n.hm=n.hm?O(n.hm):null,n.elev=n.hm?k(n):null))),n}function ea(e,t,n,r){if(t.pad){ye(e,t);let i=t.width/2-10+_e(e,n,r);return{d:i,md:i,mi:0}}if(t.pts.length>1500){if(!t._qg){let e=new Map,n=(t,n)=>{let r=Math.floor(t[0]/250)+`,`+Math.floor(t[1]/250),i=e.get(r);i||e.set(r,i=[]),i.push(t[0],t[1],n)};t.pts.forEach((e,t)=>n(e,t)),(t.br||[]).forEach(e=>e.pts.forEach(e=>n(e,-1))),t._qg={g:e,C:250}}let{g:e,C:i}=t._qg,a=Math.floor(n/i),o=Math.floor(r/i),s=1e18,c=1e18,l=0;for(let t=0;t<=14;t++){for(let i=-t;i<=t;i++)for(let u=-t;u<=t;u++){if(Math.max(Math.abs(i),Math.abs(u))!==t)continue;let d=e.get(a+i+`,`+(o+u));if(d)for(let e=0;e<d.length;e+=3){let t=d[e]-n,i=d[e+1]-r,a=t*t+i*i;a<c&&(c=a),d[e+2]>=0&&a<s&&(s=a,l=d[e+2])}}let u=t*i*(t*i);if(s<u)return{d:Math.sqrt(c),md:Math.sqrt(s),mi:l}}}let i=1e18,a=0,o=t.pts;for(let e=0;e<o.length;e++){let t=o[e][0]-n,s=o[e][1]-r,c=t*t+s*s;c<i&&(i=c,a=e)}let s=i;if(t.br)for(let e of t.br){let t=e.pts;for(let e=0;e<t.length;e++){let i=t[e][0]-n,a=t[e][1]-r,o=i*i+a*a;o<s&&(s=o)}}return{d:Math.sqrt(s),md:Math.sqrt(i),mi:a}}function ta(e){if(e.cum)return e.cum;let t=e.pts,n=t.length,r=new Float64Array(n+1);for(let i=1;i<=n;i++){let a=t[i-1],o=t[i%n];r[i]=r[i-1]+(e.open&&i===n?0:Math.hypot(o[0]-a[0],o[1]-a[1]))}return e.cum=r,e.clen=e.open?r[n-1]:r[n],r}function na(e){let t=e.pts.length;return e.len/(e.open?t-1:t)}function ra(e,t){let n=e.pts.length;return e.open?h(t,0,n-1):(t%n+n)%n}function ia(e,t){let n=e.TRACK_DEFS[t];return n?n.tags?[].concat(n.tags):ge[t]?ge[t].split(` `):n.surf===`dirt`?[`off`]:n.theme===`touge`?[`race`,`drift`]:n.pad?[`drift`]:n.real?[`race`]:[`race`,`drift`]:[]}function aa(e,t){try{let n=ia(e,t);return n.includes(`off`)&&!n.includes(`race`)}catch{return!1}}function oa(e){e=e&&typeof e==`object`?e:{};let t={};return i[e.stripe]&&(t.stripe=e.stripe),/^#[0-9a-f]{6}$/i.test(e.sCol||``)&&(t.sCol=e.sCol.toLowerCase()),isFinite(+e.sW)&&e.sW!=null&&(t.sW=h(+e.sW,.5,1.8)),e.pin!=null&&(t.pin=!!e.pin),a[e.wStyle]&&(t.wStyle=e.wStyle),o[e.wFin]&&(t.wFin=e.wFin),e.rim!=null&&isFinite(+e.rim)&&(t.rim=h(+e.rim,14,26)),e.side!=null&&isFinite(+e.side)&&(t.side=h(+e.side,2,9)),isFinite(+e.wWid)&&e.wWid!=null&&(t.wWid=h(+e.wWid,.7,1.6)),r[e.tyre]&&(t.tyre=e.tyre),t}function sa(e,t){return t||=la(e),Object.assign({},s,oa(t.look),oa((e.save.lookBy||{})[t.id]))}function ca(e,t,n){e.save.lookBy&&typeof e.save.lookBy==`object`||(e.save.lookBy={}),e.save.lookBy[t.id]=oa(Object.assign({},e.save.lookBy[t.id]||{},n))}var la=e=>e.CARS[e.save.car]||e.CARS.mustang;function ua(e,t){return t===`mustang`?e.save.tune:e.save.tuneBy[t]||(e.save.tuneBy[t]={})}function da(e,t,n){t===`mustang`?e.save.tune=n:e.save.tuneBy[t]=n}function fa(e,t){return(t||=la(e)).id===`mustang`?e.save.color:e.save.colorBy[t.id]||t.color||`#b3090b`}function pa(i,a){a||=la(i),ba(a);let o=Object.assign({},e.base,a.base||{},ua(i,a.id)||{}),s=i.save.up||{},c=e=>s[e]||0;t.forEach(t=>{let n=+o[t.k];o[t.k]=isFinite(n)?h(n,t.min,t.max):e.base[t.k]});let l=n[a.kind]||n.car;o.bodyK=l.k,o.bodyZ=l.z;let u=1900/h(+o.mass||1900,300,6e3),d=((+o.front||53)-53)/10;o.power*=u,o.brake*=Math.sqrt(u),o.yawResp*=u**.35,o.grip*=u**.08,o.oversteer=h(o.oversteer*(1-.35*d),0,1),o.stability*=Math.max(.2,1+.25*d),o.steerRate*=1-.08*d,o.rollK=h((+o.cgh||.5)/.5,.4,3);let f=r[sa(i,a).tyre]||r.sport;o.tyre=f,o.grip*=f.g,o.hbGrip*=f.hb,o.offroad=h(o.offroad+f.off,0,1),o.oversteer=h(o.oversteer*f.os,0,1),o.maxSpeed*=f.vs||1,o.smoke=f.smoke||1,o.dirtK=h(o.offroad+l.off,0,1),o.power*=1+.08*c(`engine`),o.maxSpeed*=1+.04*c(`engine`),o.grip*=1+.06*c(`tires`),o.stability*=1+.12*c(`susp`),o.yawResp*=1+.05*c(`susp`),o.steerRate*=1+.05*c(`steer`),o.boostMul=1.6+.15*c(`turbo`),o.boostRegen=8+4*c(`turbo`),o.scoreMul=1+.1*c(`kit`),o.drive=ga(i,a),o.drive===`awd`&&(o.power*=.96);let p=va(i);o.yawResp*=u**.2/p**.6,o.rollK*=p**.5,o.wfeel=p,i.V4P.dragOn&&(o.grip=Math.max(o.grip*2.2,9),o.oversteer*=.15,o.stability=Math.max(o.stability*2,4),o.steerRate*=.6,o.hbGrip=Math.max(o.hbGrip,1.5));let m=ya(o.front,o.cgh),g=h((+o.bbias||m*100)/100,.4,.9);o.bbk=h(Math.min(m/g,(1-m)/(1-g)),.55,1),o.bbOver=h((m-g)/.15,-1,1),o.awdF=h((+o.awdF||50)/100,.1,.9),o.awdR=(1-o.awdF)/.5;let _=h(+o.ride||0,-40,100),v=h(+o.soft,0,1)-eo(a),y=Math.max(+o.cgh||.5,.3);return o.rollK*=h(1+_/1e3/y,.7,1.5)*(1+.9*v),o.cgh=y+_/1e3,o.grip*=_>0?1-4e-4*_:1-3e-4*_,o.grip*=1-.04*v,o.yawResp*=(1-.001*_)*(1-.2*v),o.bodyZ=h((o.bodyZ||.55)*(1-.3*v),.2,.9),o.dirtK=h((o.dirtK||0)+.002*_+.2*v,0,1),o.softD=v,aa(i,i.mode!==`menu`&&i.G&&i.G.track?i.G.track:i.save.track)&&(o.grip*=xa.offG,o.v48off=1,Ea(a)&&(o.grip*=.74,o.power*=.8,o.maxSpeed*=.9,o.dirtK=Math.min(o.dirtK,.65))),o}var ma=e=>{e.P=pa(e)};function ha(e){return{id:e.uid,name:e.name,author:e.author,desc:e.desc||`Imported car`+(e.author?` by `+e.author:``),color:e.color,kind:e.kind||`car`,drive:e.drive||`rwd`,look:e.look||{},h:e.dims.h,len:e.dims.len,wid:e.dims.wid,base:e.base,pkg:e,custom:!0}}function ga(e,t){t||={};let n=e.save.driveBy&&e.save.driveBy[t.id];if(n===`rwd`||n===`fwd`||n===`awd`)return n;let r=t.drive||t.pkg&&t.pkg.drive;return r===`fwd`||r===`awd`?r:`rwd`}function _a(e){let t=e.drive||e.pkg&&e.pkg.drive;return t===`fwd`||t===`awd`?t:`rwd`}function va(e){let t=+e.save.opts.wfeel;return isFinite(t)&&t>0?h(t,1,1.8):1.3}function ya(e,t){return h((+e||53)/100+.17*((+t||.5)/.5),.5,.85)}function ba(t){if(!t)return;t.base===e.base&&(t.base=Object.assign({},e.base));let n=t.base||={},r=Object.assign({},e.base,n),i=t.pkg&&t.pkg.base;isFinite(+n.bbias)&&n.bbias!==null||(n.bbias=Math.round(ya(r.front,r.cgh)*100)),isFinite(+n.awdF)&&n.awdF!==null||(n.awdF=Math.round(h((+r.front||53)/100-.1,.3,.6)*100)),isFinite(+n.ride)&&n.ride!==null||(n.ride=0),!(i&&isFinite(+i.soft))&&!n._v48s&&(n.soft=eo(t)),n._v48s=1}var xa={kitCost:5e3,offG:.9,soft:{car:.3,suv:.55,truck:.65,open:.1}};function Sa(e){return e&&e.kind||`car`}function Ca(e){return Sa(e)===`open`||/\b(F1|formula)\b/i.test(e&&e.name||``)}function wa(t){if(!t)return!1;let n=Sa(t),r=Object.assign({},e.base,t.base||{});return(n===`truck`||n===`suv`)&&(+r.offroad||0)>=.5}function Ta(e,t){return!!t&&!Ca(t)&&!wa(t)&&(!!e.botKit||!!(e.save.rally&&e.save.rally[t.id]))}function Ea(e){return!wa(e)}function eo(e){return xa.soft[Sa(e)]??.3}var to=.0983488,no=.44704,ro=.3048,io={mustang:{n:`Ford Mustang Dark Horse SC (2026)`,hp:795,kg:1934,drive:`rwd`,front:53,gears:7,v1:52.5,rpm:7500,gr:[52.5,79.8,104,132.5,164.3,191.1,238.1],shift:.06,t60:2.9,t100:6.2,q:10.8,trap:131.8,vmax:180,lim:!0,src:`MotorTrend instrumented test (2026): 795 hp, 4,263 lb. Top speed is not published: 180 mph limiter assumed, like the GT500.`},chevrolet_corvette_c8:{n:`Chevrolet Corvette C8 Stingray Z51 (2020)`,hp:495,kg:1655,drive:`rwd`,front:40,gears:8,v1:35,rpm:6500,gr:[35,57.8,83.4,107.1,132.1,164.1,192,221.2],shift:.06,t60:2.8,q:11.2,trap:122,vmax:194,src:`Car and Driver test: 0-60 2.8 s, 1/4 mile 11.2 s @ 122 mph. 495 hp, 3,649 lb, 194 mph (Chevrolet).`},ford_gt_2017:{n:`Ford GT (2017)`,hp:647,kg:1474,drive:`rwd`,front:42,gears:7,v1:52,rpm:7e3,gr:[52,73.1,98.3,124.2,155.5,190.7,232.1],shift:.06,t60:3,q:10.8,trap:134,vmax:216,src:`Car and Driver test: 0-60 3.0 s, 1/4 mile 10.8 s @ 134 mph. 647 hp, 3,250 lb, 216 mph (Ford).`},f150_raptor_r:{n:`Ford F-150 Raptor R (2024)`,hp:700,kg:2757,drive:`awd`,front:56,gears:10,v1:40,rpm:7e3,gr:[40,62.9,87.5,106.2,123.6,147.3,187.8,219.9,272.6,295.3],shift:.14,t60:3.6,q:12,trap:112,vmax:114,lim:!0,cda:1.3,src:`Car and Driver test: 0-60 3.6 s, 1/4 mile 12.0 s @ 112 mph, 114 mph limiter. 700 hp, 6,077 lb.`},toyota_ae86_trueno:{n:`Toyota AE86 Sprinter Trueno GT-Apex`,hp:118,kg:970,drive:`rwd`,front:53,gears:5,v1:33.4,rpm:7600,gr:[33.4,59.2,86.5,119.8,139.1],shift:.35,t60:8.2,q:16,vmax:124,src:`120 PS, 970 kg, 0-100 km/h 8.5 s (about 8.2 s to 60 mph), 1/4 mile 16.0 s, 124 mph (fastestlaps.com).`},redbull_rb22_2026:{n:`Red Bull RB22 (2026 F1)`,hp:1e3,kg:768,drive:`rwd`,front:45,gears:8,v1:62,rpm:12e3,shift:.03,df:4.5,t60:2.5,pts:[[124.3,4.9]],vmax:215,src:`2026 F1 rules: about 1,000 hp (ICE + electric), 768 kg with driver. Times are typical F1 figures (0-100 km/h about 2.6 s, 0-200 km/h about 4.9 s), estimated.`}},ao={porsche_911_gt3rs_992_2023:{rpm:9e3,gr:[46,72.5,100.3,128.7,155.4,179.7,205.4]},ford_mustang_gtd_2025:{rpm:7500},ford_mustang_mach1_2021:{rpm:7500},ford_bronco_4dr_2022:{rpm:5800,gr:[28.8,45.3,63,76.5,89,106.1,135.3,158.4,196.3,212.7]},cartoon_sports_car_orig:{rpm:7e3}},oo={economy:{n:`Economy car`,rpm:6500,hp:150,kg:1300,drive:`fwd`,front:61,gears:6,v1:33,shift:.2,t60:7.8,q:15.9,vmax:125,lim:!0,cda:.65,d:`About 150 hp: 0-60 in 7.8 s, 1/4 mile in 15.9 s`},sports:{n:`Sports car`,rpm:7e3,hp:450,kg:1600,drive:`rwd`,front:52,gears:8,v1:45,shift:.1,t60:4,q:12.3,vmax:165,d:`About 450 hp: 0-60 in 4.0 s, 1/4 mile in 12.3 s`},super:{n:`Supercar`,rpm:8e3,hp:650,kg:1500,drive:`rwd`,front:42,gears:7,v1:52,shift:.06,t60:2.9,q:10.7,vmax:205,d:`About 650 hp: 0-60 in 2.9 s, 1/4 mile in 10.7 s`},hyper:{n:`Hypercar / F1`,rpm:9e3,hp:1e3,kg:1450,drive:`awd`,front:45,gears:8,v1:60,shift:.04,df:1.2,t60:2.3,q:9.5,vmax:240,d:`About 1,000 hp: 0-60 in 2.3 s, 1/4 mile in 9.5 s`},truck:{n:`Truck / SUV`,rpm:6e3,hp:420,kg:2500,drive:`awd`,front:56,gears:10,v1:33,shift:.15,t60:5.5,q:14,vmax:112,lim:!0,cda:1.3,d:`About 420 hp: 0-60 in 5.5 s, 1/4 mile in 14.0 s`}},so=1.2,co=9.81,lo=.013,uo=1.06,fo=.55;function po(e,t){let n=t?.8:.88;if(e<=n){let t=1-e/n;return 1-t*t}let r=(e-n)/(1-n);return 1-.12*r*r}function mo(e,t){let n=t&&t.drive||e.drive;if(n===`awd`&&t&&t.awdF){let n=e.front/100-.1,r=t.awdF;return Math.min(1,n/r,(1-n)/(1-r))}return n===`awd`?1:n===`fwd`?e.front/100-.08:1-e.front/100+.1}function ho(e,t,n,r){let i=Array.isArray(e.gr)&&e.gr.length?e.gr:null,a=i?i.length:e.gears||6,o=e.vmax*no*(e.lim?1.1:1.04),s=Math.min(e.v1*no,o*.6),c=[];if(i)for(let e of i)c.push(e*no);else for(let e=0;e<a;e++)c.push(a>1?s*(o/s)**(e/(a-1)):o);return{sp:e,hp:e.hp,kg:e.kg,drive:e.drive,front:e.front,N:a,vr:c,shift:e.shift||.1,tc:e.tc||((e.shift||.1)>=.12?1.9:1),df:e.df||0,turbo:!!e.turbo,lim:e.lim?e.vmax*no:0,rpm:e.rpm||7e3,kp:t,mu:n,cda:r}}function go(){return{v:0,g:0,sh:0,x:fo*.6,spin:!1,lim:!1,s:0}}function _o(e,t,n,r,i){i||={};let a=i.p||1,o=i.m||1,s=i.vk||1,c=e.kg*o,l=e.N,u=Math.max(0,t.v);if(!i.manual&&t.sh<=0){if(n>.5){let n=t=>{let n=e.vr[t]*s,r=u/n;if(r>=.995&&t<l-1)return-1;let i=Math.max(r,t===0?fo:.2);return r>=1?0:po(i,e.turbo)/(i*n)},r=t.g,i=n(t.g);for(let e=Math.max(0,t.g-1);e<=Math.min(l-1,t.g+1);e++){let t=n(e);t>i*1.005&&(r=e,i=t)}r!==t.g&&(t.sh=r>t.g?e.shift:0,t.g=r)}else t.g>0&&u<e.vr[t.g-1]*s*.55&&t.g--}let d=e.vr[t.g]*s,f=u/d;t.x=Math.max(f,t.g===0?fo*Math.min(1,n*1.5+.2):.25);let p=0;t.lim=!1,t.spin=!1;let m=1;if(t.sh>0&&(t.sh-=r,m=e.tc>1?.5:0),n>0&&!i.cut&&m>0){if(f>=1||e.lim&&u>=e.lim*s)t.lim=!0,t.x=Math.min(t.x,1.01);else{let r=Math.max(f,t.g===0?fo:.2);p=n*e.kp*e.hp*745.7*a*po(r,e.turbo)/(r*d),t.g===0&&e.tc>1&&f<.55&&(p*=1+(e.tc-1)*(1-f/fo));let o=((i.muCap?Math.min(e.mu*(i.mu||1),i.muCap):e.mu*(i.mu||1))*co*c+e.df*.5*so*u*u)*mo(e,i);(p*=m)>o&&(p=o,t.spin=!0)}}let h=(.5*so*e.cda*u*u+lo*c*co*+(u>.05))*(i.rk==null?1:i.rk);return(p-h)/(c*uo)}function vo(e,t,n){let r=go(),i=1/120,a={t60:null,t100:null,q:null,trap:null,e8:null,t60ft:null,vmax:0,at:{}},o=0,s=null;for(t||=40;o<t;){let c=_o(e,r,1,i,n);r.v=Math.max(0,r.v+c*i),r.s+=r.v*i,o+=i,s==null&&r.s>=.3048&&(s=o);let l=s==null?0:o-s,u=r.v/no;if(a.t60==null&&u>=60&&(a.t60=l),a.t100==null&&u>=100&&(a.t100=l),e._pts)for(let t of e._pts)a.at[t[0]]==null&&u>=t[0]&&(a.at[t[0]]=l);if(a.t60ft==null&&r.s>=18.288&&(a.t60ft=l),a.e8==null&&r.s>=201.168&&(a.e8=l),a.q==null&&r.s>=402.336&&(a.q=l,a.trap=u,!n||!n.full)||(a.vmax=Math.max(a.vmax,u),n&&n.full&&o>t-.01))break}return a}function yo(e){let t=e.vmax*no,n=e.cda||{truck:1.3}[e.cls]||.75,r=.85,i=1.1,a=n,o=e.q?[`q`,e.q]:e.t100?[`t100`,e.t100]:e.pts&&e.pts.length?[`at`,e.pts[e.pts.length-1]]:null,s=(e,t)=>t[0]===`at`?e.at[t[1][0]]:e[t[0]],c=e=>e[0]===`at`?e[1][1]:e[1],l=(e,t,n,r)=>{for(let i=0;i<22;i++){let i=(e+t)/2,a=n(i);a==null||a>r?e=i:t=i}return(e+t)/2},u=(t,n,r)=>{let i=ho(e,t,n,r);return i._pts=e.pts,vo(i,40)};for(let n=0;n<10;n++){if(!e.lim){let n=ho(e,r,i,a),o=r*e.hp*745.7*Math.max(...n.vr.map(n=>t/n<=1?po(t/n,e.turbo):0)),s=lo*e.kg*co;a=h((o/t-s-(e.df,0))/(.5*so*t*t),.25,3)}e.t60&&(i=l(.3,3,e=>u(r,e,a).t60,e.t60)),o&&(r=l(.3,1,e=>s(u(e,i,a),o),c(o)))}let d=ho(e,r,i,a);return d._pts=e.pts,d}function bo(t){let n=t&&t.pkg&&t.pkg.perf;if(!n||typeof n!=`object`||!(+n.hp>0)||!(+n.kg>0))return null;let r=e=>isFinite(+n[e])&&+n[e]>0?+n[e]:void 0,i=Object.assign({},e.base,t.base||{}),a={n:t.name,hp:+n.hp,kg:+n.kg,drive:_a(t),front:r(`front`)||i.front||53,gears:h(Math.round(r(`gears`)||6),1,10),v1:r(`v1`)||45,shift:r(`shift`)||.12,t60:r(`t60`),t100:r(`t100`),q:r(`q`),trap:r(`trap`),vmax:r(`vmax`)||i.maxSpeed*.22,lim:!!n.lim,df:r(`df`)||0,cda:r(`cda`)||(t.kind===`truck`||t.kind===`suv`?1.3:void 0),src:String(n.src||`From the car file`).slice(0,300)},o=ao[t.id]||{};a.rpm=r(`rpm`)||o.rpm;let s=Array.isArray(n.gr)&&n.gr.every(e=>+e>0)?n.gr.map(Number):o.gr;return s&&(a.gr=s.slice(0,10),a.gears=a.gr.length,a.v1=a.gr[0]),!a.t60&&!a.q&&!a.t100?null:a}function xo(t){let n=Object.assign({},e.base,t.base||{});if(t.kind===`truck`||t.kind===`suv`&&n.mass>=1800)return`truck`;if(t.kind===`open`)return`hyper`;let r=n.power*1.25/(n.mass/1e3);return r<110?`economy`:r<300?`sports`:r<480?`super`:`hyper`}function So(t,n){n||=la(t);let r=bo(n);if(r)return{sp:r,real:!0,src:r.src};let i=io[n.id];if(i)return{sp:i,real:!0,src:i.src};let a=Object.assign({},e.base,n.base||{}),o=function(e,t){let n=(e.save.perfCls||{})[t.id];return oo[n]?n:xo(t)}(t,n),s=oo[o];return{sp:Object.assign({},s,ao[n.id]&&ao[n.id].rpm?{rpm:ao[n.id].rpm}:{},{n:n.name,hp:Math.round(a.power*1.25),kg:a.mass,drive:_a(n),front:a.front,vmax:Math.round(a.maxSpeed*.22),lim:!0,cls:o}),real:!1,cls:o,tpl:s,src:`No published data: `+s.n+` template (`+s.d+`), scaled to this car's `+Math.round(a.power*1.25)+` hp and `+Math.round(a.mass)+` kg.`}}function Co(e,t){let n=So(e,t),r=n.sp,i=t.id+`|`+(n.real?`r`:n.cls)+`|`+r.hp+`|`+r.kg+`|`+r.vmax+`|`+r.drive+`|`+(r.t60||0)+`|`+(r.q||0),a;if(e.V4P.cache[i])return e.V4P.cache[i];if(n.real)a=yo(r);else{let t=`tpl|`+n.cls,i=e.V4P.cache[t]||(e.V4P.cache[t]=yo(n.tpl));a=ho(r,i.kp,i.mu,i.cda),a.df=i.df}return a.info=n,a.bd=ss(t,n),a.mub=os(a,a.bd),e.V4P.cache[i]=a}var wo=1.2;function To(t,n,i){let a=Object.assign({},e.base,n.base||{},ua(t,n.id)||{}),o=Object.assign({},e.base,n.base||{}),s=t.save.up||{},c=e=>s[e]||0,l=r[sa(t,n).tyre]||r.sport,u=r[n.look&&n.look.tyre||`sport`]||r.sport,d=!!(i&&i.gm===`drag`),f=function(e,t,n){return sa(e,t).tyre===`drift`||!!n&&n.gm===`drift`&&(e.save.opts.acc||`auto`)!==`all`}(t,n,i),p=d||l===r.drift?1:l.g/u.g,m={p:h((+a.power||1)/(+o.power||1),.1,5)*(1+.08*c(`engine`)),m:h((+a.mass||1)/(+o.mass||1),.3,3),vk:h((+a.maxSpeed||1)/(+o.maxSpeed||1),.3,3)*(1+.04*c(`engine`))*(l.vs||1),mu:p*(1+.06*c(`tires`)),muCap:f?wo*(1+.06*c(`tires`)):0,drive:ga(t,n),bk:h((+a.brake||1)/(+o.brake||1),.3,1.1)};return aa(t,i&&i.track?i.track:t.save.track)&&(m.mu*=xa.offG,Ea(n)&&(m.mu*=.8,m.p*=.8,m.vk*=.9)),m}function Eo(e,t){return t?t.gm===`drag`?!0:(e.save.opts.acc||`auto`)===`arcade`?!1:t.gm===`ta`||t.gm===`race`||t.gm===`drift`:!1}function es(e,t,n,r,i,a,o,s,c){let l=t.v4pM,u=t.v4pS;if(!l||!u)return r;let d=Object.assign({},t.v4pE);u.v=Math.max(0,r*to),a&&(d.p*=e.P.boostMul||1.6),d.mu*=o?g(.45,.9,c):s?g(.62,.92,c):1,d.awdF=e.P.drive===`awd`?e.P.awdF:0,d.rk=n.brake>0&&r>5?0:1,d.manual=pn(e,t),d.cut=!!(t.dg&&t.dg.fin!=null);let f=_o(l,u,n.throttle,i,d);u.v>.5&&!(n.brake>0)&&(f-=(1-n.throttle)*(.03+.07*Math.min(1,u.x))*co),u.wx=u.spin&&n.throttle>.5?Math.min(1.01,Math.max(u.wx||0,u.x)+i*2.2*n.throttle):Math.max(u.x,(u.wx||0)-i*2.5);let p=Math.max(u.x,u.wx||0);return p>=1&&(u.bt=(u.bt||0)+i,p=u.bt*18%1<.5?1.01:.955),t.v4px=p,t.v4pspin=u.spin,t.v4plim=u.lim||p>=1,r+f/to*i}var ts={mustang:{b60:94,src:`Mustang Dark Horse: 60-0 in 94 ft (Edmunds; Car and Driver measured 70-0 in 142 ft, a softer stop). The SC's own figures are not published yet.`},chevrolet_corvette_c8:{b70:154,src:`Car and Driver test: 70-0 in 154 ft.`},ford_gt_2017:{b60:95,src:`MotorTrend test: 60-0 in 95 ft.`},f150_raptor_r:{b70:190,est:!0,src:`Estimate: 70-0 in about 190 ft (no published test found; typical for a 6,000 lb truck on all-terrain tyres).`},toyota_ae86_trueno:{b60:140,est:!0,src:`Estimate: 60-0 in about 140 ft (1980s tyres and brakes).`},redbull_rb22_2026:{b60:55,est:!0,src:`Estimate: 60-0 in about 55 ft (F1 cars brake at 4-5 g at high speed, much less at low speed).`},ford_mustang_mach1_2021:{b60:94,src:`60-0 in 94 ft (28.7 m, fastestlaps.com list).`},porsche_911_gt3rs_992_2023:{b70:133,src:`Car and Driver test: 70-0 in 133 ft.`},ford_bronco_4dr_2022:{b60:149,src:`Consumer Reports dry test: 60-0 in 149 ft.`}},ns={economy:{b70:175},sports:{b70:152},super:{b70:140},hyper:{b70:132},truck:{b70:185}},rs=.08;function is(e,t,n,r){r||={};let i=e.kg*(r.m||1),a=.5*so*t*t;return(n*(co*i+e.df*a)+a*e.cda+lo*i*co)/i}function as(e,t,n){let r=t*no,i=0,a=0,o=1/240;for(;r>0&&a<30;){let t=is(e,r,n*Math.min(1,a/rs));r-=t*o,i+=Math.max(0,r)*o,a+=o}return i/ro}function os(e,t){let n=t.b70?[70,t.b70]:t.b60?[60,t.b60]:t.b100?[100,t.b100]:null;if(!n)return 1.1;let r=.3,i=3.5;for(let t=0;t<30;t++){let t=(r+i)/2;as(e,n[0],t)>n[1]?r=t:i=t}return(r+i)/2}function ss(e,t){let n=e.pkg&&e.pkg.perf,r=e=>n&&isFinite(+n[e])&&+n[e]>0?+n[e]:void 0;if(n&&(r(`b60`)||r(`b70`)||r(`b100`)))return{b60:r(`b60`),b70:r(`b70`),b100:r(`b100`),src:String(n.bsrc||n.src||`From the car file`).slice(0,300)};if(ts[e.id])return ts[e.id];let i=t&&!t.real?t.cls:xo(e),a=ns[i]||ns.sports;return Object.assign({est:!0,cls:i,src:`No published braking test: `+oo[i].n+` class figure (70-0 in about `+a.b70+` ft).`},a)}function cs(e,t,n,r,i,a,o){let s=t&&t.v4pB;s&&s.car===n||(s={car:n,M:Co(e,n),E:To(e,n,t),r:0},t&&(t.v4pB=s)),a&&(s.r=Math.min(1,s.r+a/rs));let c=Math.max(0,r*to),l=s.M.mub*s.E.bk*s.E.mu*(o??1)*(a?s.r:1)*i*(t&&t===e.G&&e.P.bbk||1);return is(s.M,c,l,s.E)/to}var ls=.75,us={easy:[`Easy`,.8],med:[`Medium`,.92],hard:[`Hard`,.98],pro:[`Pro`,1.03]},ds=[`Nova`,`Blitz`,`Rook`,`Vega`,`Mako`,`Jett`,`Onyx`,`Kite`],fs=[`#1d8fe0`,`#f4f4f4`,`#ffd21f`,`#141416`,`#ff6a13`,`#2fb34a`,`#8a3ffc`,`#a9adb3`];function ps(e){if(e._rline)return e._rline;let t=e.pts.length,n=e.width/2,r=new Float32Array(t);for(let i=0;i<t;i++){let a=0;for(let n=-12;n<=12;n++){let r=e.open?h(i+n,0,t-1):((i+n)%t+t)%t;a+=e.kap[r]}r[i]=h(-a/25*n*260,-n*.5,n*.5)}return e._rline=r}function ms(e,t,n,r){let i=Math.round(t)+`|`+Math.round(n)+`|`+Math.round(r);if(e._prof=e._prof||{},e._prof[i])return e._prof[i];let a=e.pts.length;ta(e);let o=new Float32Array(a);for(let r=0;r<a;r++){let i=0;for(let t=-4;t<=4;t++){let n=e.open?h(r+t,0,a-1):((r+t)%a+a)%a;i+=Math.abs(e.kap[n])}i/=9,o[r]=Math.min(n,Math.sqrt(t/Math.max(i,1e-6)))}let s=t=>{let n=e.open?Math.min(t+1,a-1):(t+1)%a;return Math.max(.5,Math.hypot(e.pts[n][0]-e.pts[t][0],e.pts[n][1]-e.pts[t][1]))};for(let t=0;t<(e.open?1:2);t++)for(let t=e.open?a-2:a-1;t>=0;t--){let n=e.open?t+1:(t+1)%a;o[t]=Math.min(o[t],Math.sqrt(o[n]*o[n]+2*r*s(t)))}return e._prof[i]=o}function hs(e,t,n){et(e);let r=nt(e);t.gm=n.pad||t.test?`drift`:r.mode,t.noScore=t.gm!==`drift`,t.bots=[],t.rt=0,t.fin=null,t.rp={lap:0,ps:-1,seen:0,rev:!1,dist:0},t.posN=0,t.noScore&&(t.zones=[],t.za=null,t.unl=!0,t.t=n.open?0:t.t),t.gm===`ta`&&(t.laps=n.open?1:+r.taLaps||0,u(e,`TIME ATTACK`,`#4aa3ff`,!0),d(e,n.open?`Stage time trial`:(t.laps?t.laps+` laps, fastest total time`:`Free laps: chase your best lap`)+(t.ghost?`  ·  ghost on`:``),`#cfe3ff`,3)),t.gm===`race`&&(t.laps=n.open?1:h(+r.rLaps||3,1,20),t.ghost=null,gs(e,t,n,r),u(e,`RACE`,`#4aa3ff`,!0),d(e,(n.open?`Stage race`:t.laps+` lap`+(t.laps>1?`s`:``))+`  ·  `+(t.bots.length+1)+` cars  ·  `+us[r.diff][0],`#cfe3ff`,3))}function gs(e,t,n,r){n.pts.length;let i=na(n),a=n.width/2,o=h(+r.bots||5,1,7)+1,s=Math.ceil(o/2),c=r.grid===`front`?0:r.grid===`middle`?Math.floor(o/2):r.grid===`random`?Math.floor(e.env.random()*o):o-1,l=e=>{let t=Math.floor(e/2),r=e%2,o=n.open?-(s-1-t)*80-r*36:44+t*80+r*36,c=ra(n,Math.round(4-o/i)),l=n.pts[c],u=n.tan[c],d=n.nrm[c],f=(r?-1:1)*a*.36;return{x:l[0]+d[0]*f,y:l[1]+d[1]*f,a:Math.atan2(u[1],u[0]),i:c}},u=r.botCars===`mixed`?Object.values(e.CARS).filter(e=>e.builtin||e.pkg):[t.car||la(e)],d=us[r.diff]?us[r.diff][1]:.92,f=v(Math.floor(e.env.random()*65536)+7),p=0;for(let r=0;r<o;r++){let i=l(r);if(r===c){t.x=i.x,t.y=i.y,t.a=i.a,t.gi=i.i,t.z=null,e.cam.yaw=i.a;continue}let a=u[Math.floor(f()*u.length)]||t.car||la(e),o=pa(e,a),s=d*(1+(f()-.5)*.05),m=330*(o.grip/7.2)**ls*s*s,h=o.maxSpeed*(.9+.1*s);t.bots.push({name:ds[p%ds.length],car:a,col:y(fs[p%fs.length]),x:i.x,y:i.y,a:i.a,vx:0,vy:0,av:0,i:i.i,P:o,skill:s,prof:ms(n,m,h,cs(e,null,a,273,.8,0)),pw:.85+.15*s,lap:0,ps:-1,rev:!1,dist:0,fin:null,avoid:0,stuck:0,spin:0,steer:0,brk:!1,react:.15+f()*.35,wob:f()*6.28}),p++}Ss(e,t,n,r)}function _s(e,t,n,r,i){let a=t.pts.length,o=t.width/2,s=ta(t),c=t.clen;if(t.open){e.dist=s[n];return}if(r>o+90)return;let l=((n-4)%a+a)%a;if(e.ps<0)e.ps=l,e.lap=l>a*.5?-1:0,e.seen=1<<Math.min(7,Math.floor(l/a*8)),e.dist=e.lap*c+s[l];else{if(e.seen|=1<<Math.min(7,Math.floor(l/a*8)),e.ps>a*.75&&l<a*.25){let t=0;for(let n=0;n<8;n++)e.seen&1<<n&&t++;(e.rev||e.lap<0||!i||t>=5)&&(e.lap++,e.rev=!1,e.just=!0),e.seen=1}else e.ps<a*.25&&l>a*.75&&(e.lap--,e.rev=!0);e.ps=l,e.dist=e.lap*c+s[l]}}function vs(e,t,n,r,i,a){if(r.roCool=Math.max(0,(r.roCool||0)-i),r.ro&&wr(e,r,i,n,!1)){r.x+=r.vx*i,r.y+=r.vy*i,r.av=(r.av||0)*Math.exp(-3*i),r.a+=r.av*i,r.brk=!1;return}let o=n.pts.length,s=na(n),l=n.width/2,u=ps(n),d=r.P,f=r.i,p=1e18;for(let e=-6;e<=30;e++){let t=ra(n,r.i+e),i=n.pts[t],a=(i[0]-r.x)**2+(i[1]-r.y)**2;a<p&&(p=a,f=t)}r.i=f;let m=n.pts[f],g=n.nrm[f],v=(r.x-m[0])*g[0]+(r.y-m[1])*g[1],y=Math.cos(r.a),b=Math.sin(r.a),x=r.vx*y+r.vy*b,S=-r.vx*b+r.vy*y,C=0,w=1e9;for(let e of a){if(e===r)continue;let t=e.x-r.x,n=e.y-r.y,i=t*y+n*b,a=-t*b+n*y;if(i>-30&&i<170&&Math.abs(a)<60){let t=e.vx*y+e.vy*b;if(t<x+8&&i>0){let n=(e.x-m[0])*g[0]+(e.y-m[1])*g[1],r=v>=n?1:-1,o=n+r*62;Math.abs(o)>l-28&&(r=-r,o=n+r*62),C=h(o,-(l-28),l-28)-u[f],i<75&&Math.abs(a)<38&&(w=Math.min(w,Math.max(40,t-12)))}else i<=0&&i>-30&&Math.abs(a)<40&&(C=(a>0?-1:1)*40)}}r.avoid+=(C-r.avoid)*Math.min(1,(C?2.2:.8)*i);let T=55+Math.max(0,x)*.3,E=ra(n,f+Math.round(T/s)),D=n.pts[E],O=n.nrm[E],k=h(u[E]*.85+r.avoid+Math.sin(t.rt*.7+r.wob)*6,-(l-26),l-26),A=D[0]+O[0]*k,j=D[1]+O[1]*k,M=_(Math.atan2(j-r.y,A-r.x)-r.a),N=h(M*5.5,-3.4,3.4);r.a+=N*i+(r.av||0)*i,r.av=(r.av||0)*Math.exp(-4*i),r.steer+=(h(M*2.5,-1,1)-r.steer)*Math.min(1,8*i);let P=1e9;for(let e=0;e<=Math.round(40/s)+2;e++)P=Math.min(P,r.prof[ra(n,f+e)]);Math.abs(v)>l+10&&(P*=.55),P=Math.min(P,w),t.rt<r.react&&(P=0),r.fin!=null&&t.fin==null&&(P=Math.min(P,d.maxSpeed*.75)),r.brk=x>P+8;let F=+(x<P&&!t.v4p);x<P?t.v4p?x=function(e,t,n,r,i){n.v4pM||(n.v4pM=Co(e,n.car),n.v4pS=go(),n.v4pE=To(e,n.car,t));let a=n.v4pS,o=Object.assign({},n.v4pE);return a.v=Math.max(0,r*to),o.p*=n.pw||1,r+_o(n.v4pM,a,1,i,o)/to*i}(e,t,r,x,i):x+=d.power*r.pw*i*h(1-x/d.maxSpeed,0,1):x-=Math.min(x-P,cs(e,null,r.car,x,.9,0)*i),x-=x*d.drag*i*F,x-=Math.sign(x)*Math.min(Math.abs(x),30*i*F),Math.abs(v)>l+14&&(x-=x*1.2*i),S*=Math.exp(-7*i);let I=Math.cos(r.a),ee=Math.sin(r.a);if(r.vx=x*I-S*ee,r.vy=x*ee+S*I,r.x+=r.vx*i,r.y+=r.vy*i,r.spin+=x*i/c,(x<25||Math.abs(v)>l+140)&&t.rt>3?r.stuck+=i:r.stuck=Math.max(0,r.stuck-i*2),r.stuck>2.5&&Math.hypot(t.x-r.x,t.y-r.y)>160){let e=n.pts[f],t=n.tan[f];r.x=e[0]+g[0]*u[f],r.y=e[1]+g[1]*u[f],r.a=Math.atan2(t[1],t[0]),r.vx=t[0]*80,r.vy=t[1]*80,r.av=0,r.stuck=0}_s(r,n,f,Math.sqrt(p),!1),n.open&&f>=o-6&&r.fin==null&&(r.fin=t.rt),!n.open&&r.lap>=t.laps&&r.fin==null&&(r.fin=t.rt)}function ys(e,t,n,r,i){if(t.gm&&t.gm!==`drift`&&t.gm!==`drag`){t.cd>0||xs(e,t,n,r,i);for(let n of t.bots)ni(e,n,!0)}}function bs(e,t){return[{me:!0,name:`You`,car:t.car||la(e),dist:t.rp.dist,fin:t.fin}].concat(t.bots.map(e=>({name:e.name,car:e.car,dist:e.dist,fin:e.fin,b:e}))).sort((e,t)=>e.fin!=null&&t.fin!=null?e.fin-t.fin:e.fin==null?t.fin==null?t.dist-e.dist:1:-1)}function xs(e,t,n,r,i){if(t.fin??(t.rt+=r),t.gm===`ta`){!n.open&&t.laps&&t.lap&&t.lap.n>=t.laps&&t.fin==null&&(t.fin=t.lap.laps.reduce((e,t)=>e+t,0),en(e,!0));return}n.open?t.rp.dist=ta(n)[Math.max(4,t.prog||4)]:(_s(t.rp,n,i.mi,i.md,!0),t.rp.just&&(t.rp.just=!1,t.rp.lap===t.laps-1&&t.laps>1&&d(e,`FINAL LAP`,`#ffc83d`,2)));let a=[t].concat(t.bots);for(let i of t.bots)vs(e,t,n,i,r,a),di(i,n,!1);for(let n=0;n<a.length;n++)for(let r=n+1;r<a.length;r++){let i=fi(e,a[n],a[r]);i&&n===0&&ui(e,t,i,!0)}let o=function(e,t){return bs(e,t).findIndex(e=>e.me)+1}(e,t);o!==t.posN&&(t.posN&&t.rt>2&&d(e,`P`+o,o<t.posN?`#7fe08a`:`#ff8a6a`,1.2),t.posN=o),!n.open&&t.rp.lap>=t.laps&&t.fin==null&&(t.fin=t.rt,en(e,!0))}function Ss(e,t,n,r){try{if(!aa(e,t.track||e.save.track)||!t.bots)return;let i=Object.values(e.CARS).filter(e=>(e.builtin||e.pkg)&&!Ca(e)),a=v(Math.floor(e.env.random()*65536)+11),o=n.surf===`dirt`;for(let s of t.bots){Ca(s.car)&&i.length&&(s.car=r.botCars===`mixed`?i[Math.floor(a()*i.length)]:t.car||la(e));let c=s.car;mt(e,c,`s:Off-road`,()=>{let r=pa(e,c),i=o?g(.62,.92,r.dirtK):1,a=o?g(.82,1,r.dirtK):1,l=330*(r.grip*i/7.2)**ls*s.skill*s.skill,u=r.maxSpeed*a*(.9+.1*s.skill);s.P=Object.assign({},r,{power:r.power*i}),s.sF=i,s.prof=ms(n,l,u,cs(e,null,c,273,.8,0,i)),s.v4pM=Co(e,c),s.v4pS=go(),s.v4pE=To(e,c,t),s.v4pE.mu*=i})}}catch(t){l(e,t)}}var Cs={G0:110,WAIT:1500,GO:380,bonus:1.5},ws=[`fair`,`depot`,`ridge`,`ddc`,`tsukuba`,`ebisukita`,`ebisunishi`,`lydden`];function Ts(e){return ws.includes(e)}function Es(e){return!!(e.save.gm&&e.save.gm.tandem)}function ec(e,t){let n=ta(e),r=e.clen,i=e.pts.length,a=(t%r+r)%r,o=0,s=i;for(;s-o>1;){let e=o+s>>1;n[e]<=a?o=e:s=e}let c=o,l=(c+1)%i,u=h((a-n[c])/Math.max(1e-6,n[c+1]-n[c]),0,1),d=e.pts[c],f=e.pts[l],p=e.tan[c],m=e.tan[l],g=p[0]+(m[0]-p[0])*u,_=p[1]+(m[1]-p[1])*u,v=e.nrm[c],y=e.nrm[l];return{x:d[0]+(f[0]-d[0])*u,y:d[1]+(f[1]-d[1])*u,h:Math.atan2(_,g),nx:v[0]+(y[0]-v[0])*u,ny:v[1]+(y[1]-v[1])*u,i:c}}function tc(e,t,n){let r=ec(e,t).h;return _(ec(e,t+n).h-r)}function nc(e){if(e._v39p)return e._v39p;let t=e.pts.length,n=ta(e),r=new Float32Array(t);for(let i=0;i<t;i++){let t=n[i],a=0;for(let n of[120,220,320]){let r=Math.abs(tc(e,t-n/2,n))/n;a=Math.max(a,r)}r[i]=a>1e-5?Math.sqrt(88/a):1e9}for(let e=0;e<2;e++)for(let e=t-1;e>=0;e--){let i=(e+1)%t,a=Math.max(1,n[e+1]-n[e]);r[e]=Math.min(r[e],Math.sqrt(r[i]*r[i]+520*a))}return e._v39p=r}function rc(e,t,n){let r=ea(e,n,t.x,t.y),i=ta(n),a=n.clen,o=i[r.mi];if(t._v39s==null)t._v39s=o;else{let e=o-(t._v39s%a+a)%a;e>a/2&&(e-=a),e<-a/2&&(e+=a),Math.abs(e)<a/3&&(t._v39s+=e)}return t._v39s}function ic(e,t,n){let r=t.car||la(e),i=ta(n),a=y(fa(e,r)),o=a[0]+a[1]+a[2]>1.6?y(`#1d8fe0`):y(`#f2f2f2`),s=i[4]+Cs.G0+20,c=ec(n,s);t._v39s=i[4];let l={name:`Lead`,car:r,col:o,tandem:!0,s,lat:0,v:0,beta:0,a:c.h,x:c.x,y:c.y,vx:0,vy:0,av:0,i:c.i,spin:0,steer:0,brk:!1,state:`go`,dist:0,lap:0,P:e.P,smoke:0,waitAt:0};return t.bots.push(l),t.v39={b:l,tan:0,best:0,cur:0,on:!1},l}function ac(t,n,r,i){let a=n.v39&&n.v39.b;if(!a)return;a.P=t.P;let o=r.clen,s=ta(r),l=r.width/2,f=nc(r),p=ps(r),m=rc(t,n,r),g=a.s-m,v=s[4],y=Math.floor((a.s-v)/o);a.state===`go`&&g>Cs.WAIT&&(a.state=`wait`,a.waitAt=v+(y+1)*o),a.state===`wait`&&g<Cs.GO&&(a.state=`go`,u(t,`LEAD CAR: GO`,`#9fd0ff`));let b=ec(r,a.s),x=f[b.i];x=Math.min(x,t.P.maxSpeed*.6);let S=g<0?1.12:h(1-(g-Cs.G0)/1400,.7,1.06);x*=S,n.cd>0&&(x=0),a.state===`wait`&&(x=Math.min(x,Math.sqrt(180*Math.max(0,a.waitAt-12-a.s)))),a.brk=a.v>x+10,a.v=a.v<x?Math.min(x,a.v+t.P.power*.75*i*h(1-a.v/t.P.maxSpeed,.05,1)):Math.max(x,a.v-cs(t,null,n.car||la(t),a.v,.8,0)*i),a.s+=a.v*i,a.state===`wait`&&a.s>a.waitAt-12&&(a.s=Math.max(a.s-a.v*i,Math.min(a.s,a.waitAt-12)),a.v<1&&(a.v=0));let C=a.state===`wait`?l*.45:h(p[b.i]*.7,-(l-30),l-30);a.lat+=(C-a.lat)*Math.min(1,1.6*i);let w=tc(r,a.s+30,230),T=h((Math.abs(w)/230-6e-4)/.0022,0,1),E=(a.v>90?1:h(a.v/90,0,1))*Math.sign(w)*(T>.05?.28+.42*T:0);a.beta,a.beta+=h(E-a.beta,-2.6*i,2.6*i);let D=ec(r,a.s),O=D.x+D.nx*a.lat,k=D.y+D.ny*a.lat,A=a.a;if(a.vx=(O-a.x)/Math.max(i,1e-4),a.vy=(k-a.y)/Math.max(i,1e-4),a.x=O,a.y=k,a.a=(a.v>5?Math.atan2(a.vy,a.vx):D.h)+a.beta,a.av=_(a.a-A)/Math.max(i,1e-4),a.i=D.i,a.gi=D.i,a.spin+=a.v*i/c,a.steer+=(h(-a.beta/.5,-1,1)*+(Math.abs(a.beta)>.08)+h(w*1.5,-.4,.4)*+(Math.abs(a.beta)<.08)-a.steer)*Math.min(1,10*i),a.dist=a.s,Math.abs(a.beta)>.18&&a.v>70&&n.parts.length<560){let r=Math.cos(a.a),o=Math.sin(a.a),s=a.car||e,c=-(s.len||52)*.32,l=(s.wid||22)*.45,u=vr(t,{sp:a.v,slip:Math.abs(a.beta)*57})*.8,d=h(.7+.35*u,.75,1.5),f=u*Math.min(3,i*60);for(let e of[-1,1]){let i=Math.floor(f);t.env.random()<f-i&&i++;let s=a.x+r*c-o*l*e,u=a.y+o*c+r*l*e;for(let e=0;e<i;e++)n.parts.push({x:s+(t.env.random()-.5)*6,y:u+(t.env.random()-.5)*6,h:2+(n.gh||0),vx:a.vx*.15+(t.env.random()-.5)*50*d,vy:a.vy*.15+(t.env.random()-.5)*50*d,vh:8+t.env.random()*10,l:0,m:(.8+t.env.random()*.7)*d,r:(6+t.env.random()*6)*d,c:[.88,.88,.9],a:1})}}let j=fi(t,n,a);j&&ui(t,n,j,!0);let M=n.v39,N=g>0&&g<300&&Math.hypot(n.x-a.x,n.y-a.y)<340&&(n.slip||0)>15&&Math.abs(a.beta)>.2&&n.on&&a.state===`go`;N?(M.tan+=i,M.cur+=i,M.best=Math.max(M.best,M.cur)):M.cur>0&&(M.cur>2&&d(t,`TANDEM `+M.cur.toFixed(1)+` s`,`#9fd0ff`,1.4),M.cur=0),M.on=N,M.gap=g}var oc={mustang:`Mustang Dark Horse SC`,ford_mustang_gtd_2025:`Mustang GTD`,ford_mustang_mach1_2021:`Mustang Mach 1`,ford_gt_2017:`Ford GT`,f150_raptor_r:`F-150 Raptor R`,ford_bronco_4dr_2022:`Bronco 4-Door`,chevrolet_corvette_c8:`Corvette C8 Stingray`,porsche_911_gt3rs_992_2023:`Porsche 911 GT3 RS`,toyota_ae86_trueno:`Toyota AE86 Trueno`,redbull_rb22_2026:`Red Bull RB22 (F1)`,cartoon_sports_car_orig:`Cartoon Sports Car`},sc={skid:`Skid Pad Practice`,motorlandsp:`MotorLand SP`,fair:`Fairlane Sweepers`,depot:`Dearborn Depot`,ridge:`Ridge Run`,ddc:`DDC Handling Track`,drag:`Drag Strip`,offroad:`Badlands Off-Road Park`},cc={suzuka:`Suzuka`,spa:`Spa-Francorchamps`,nurb:`Nürburgring GP`,brands:`Brands Hatch GP`,zandvoort:`Zandvoort`,rbring:`Red Bull Ring`,ebisukita:`Ebisu Kita`,ebisunishi:`Ebisu Nishi`,tsukuba:`Tsukuba`,laguna:`Laguna Seca`,roadatlanta:`Road Atlanta`,lydden:`Lydden Hill`},lc={haruna:`Mt. Haruna`,irohadown:`Irohazaka downhill`,irohaup:`Irohazaka uphill`},uc={haruna:`haruna`,irohadown:`iroha`,irohaup:`iroha`},dc={...sc,...cc,...lc},fc=e=>({real:e in cc,touge:uc[e]}),pc={drift:`Drift`,tandem:`Tandem drift`,ta:`Time attack`,race:`Race`,drag:`Drag run`};function mc(e){return e===`drag`?[`drag`]:e===`offroad`?[`ta`,`drift`,`race`]:[`drift`,`ta`,...[`skid`,`motorlandsp`].includes(e)?[]:[`race`],...Ts(e)?[`tandem`]:[]]}function hc(e,t){let n=Object.keys(dc).filter(e=>mc(e).includes(t));return n.length>1?n[(n.indexOf(e)+1)%n.length]:void 0}function gc(e,t,n={}){let r=new URLSearchParams(e),i=(e,t,n)=>t.includes(r.get(e))?r.get(e):n,a=i(`track`,Object.keys(dc),`skid`),o=t?.wx||{},s=[...Object.keys(oc),...Object.keys(n)];return{car:i(`car`,s,s.includes(t?.car)?t.car:`mustang`),track:a,mode:i(`mode`,mc(a),mc(a)[0]),weather:{sky:i(`sky`,Object.keys(U),Object.hasOwn(U,o.sky)?o.sky:`clear`),tod:i(`tod`,Object.keys(Ce),Object.hasOwn(Ce,o.tod)?o.tod:`day`)}}}var _c=e=>`ontouchstart`in e||e.navigator.maxTouchPoints>0,vc=e=>/iPhone|iPad|iPod/.test(e.navigator.userAgent)||e.navigator.platform===`MacIntel`&&e.navigator.maxTouchPoints>1,yc=e=>_c(e)&&Math.min(e.screen.width,e.screen.height)<=600&&(e.matchMedia(`(pointer:coarse)`).matches||!e.matchMedia(`(pointer:fine)`).matches),bc=(e,t)=>e.touchMode===`on`||e.touchMode!==`off`&&_c(t);function xc(e,t){let n={...e};return n.v37||(n.v37=1,n.tiltInv=!1,t&&(n.steerMode=`tilt`)),n.vtc2||(Object.assign(n,{vtc2:1,pedals:`slider`,gears:`auto`,footTwo:!0,camDr:0,camGr:4}),t&&(n.steerMode=`tilt`)),n}var Sc=e=>!!(e.navigator.standalone||e.matchMedia(`(display-mode: standalone), (display-mode: fullscreen)`).matches);function Cc(e,t){let{document:n}=e,r=n.documentElement;if(!(t.fs===!1||n.fullscreenElement||n.webkitFullscreenElement))try{n.fullscreenEnabled?r.requestFullscreen({navigationUI:`hide`}).then(()=>e.screen.orientation?.lock?.(`landscape`).catch(()=>{}),()=>{}):n.webkitFullscreenEnabled&&r.webkitRequestFullscreen()}catch{}}var wc=(e,t)=>!t.a2hs&&vc(e)&&!Sc(e)&&!e.document.fullscreenEnabled&&!e.document.webkitFullscreenEnabled;function Tc(e,t){let n=e=>{t()&&e.cancelable&&e.preventDefault()};for(let t of[`gesturestart`,`gesturechange`,`dblclick`])e.document.addEventListener(t,n,{passive:!1});e.document.addEventListener(`contextmenu`,n)}var Ec=`frd_g|`,el=`frd_next_g|`;function tl(e){let t=t=>{try{let n=JSON.parse(e.getItem(t));return n&&Array.isArray(n.d)&&n.t>0?n:null}catch{return null}},n=e=>{let[n,r]=[t(el+e),t(Ec+e)];return n&&r?r.t<n.t?r:n:n||r};return{load:n,store(t,r){let i=n(t);if(i&&i.t<=r.t)return;let a=JSON.stringify(r);try{e.setItem(el+t,a)}catch{try{for(let t of Object.keys(e))t.startsWith(el)&&e.removeItem(t);e.setItem(el+t,a)}catch{}}}}}var nl=3,rl=10;function il(e,t,n){let r=t.v|0,i=t.t|0,a=e.byteLength,o=(e,t)=>e>=0&&e+t<=a;if(!(r>0&&i>0)||t.pos%2||t.idx%4||!o(t.pos,r*6)||!o(t.nor,r*3)||!o(t.col,r*3)||!o(t.mat,r)||!o(t.idx,i*12)||!Number.isFinite(+t.sc)||!Array.isArray(t.c)||!t.c.slice(0,3).every(e=>Number.isFinite(+e)))throw Error(`Corrupt mesh data`);let s=new Uint8Array(e,t.mat,r).slice();return n&&s.forEach((e,t)=>{s[t]=n[e]||0}),al({name:t.name,c:[+t.c[0],+t.c[1],+t.c[2]],sc:+t.sc,mat:s,pos:new Int16Array(e,t.pos,r*3).slice(),nor:new Int8Array(e,t.nor,r*3).slice(),col:new Uint8Array(e,t.col,r*3).slice(),idx:new Uint32Array(e,t.idx,i*3).map(e=>e<r?e:0)})}function al(e){let{pos:t,nor:n,idx:r}=e,i=new Map;for(let e=0;e<n.length;e+=3)n[e]||n[e+1]||n[e+2]||i.set(e/3,[0,0,0]);if(!i.size)return e;for(let e=0;e<r.length;e+=3){let n=[r[e],r[e+1],r[e+2]];if(!n.some(e=>i.has(e)))continue;let[a,o,s]=n.map(e=>t.subarray(e*3,e*3+3)),c=[0,1,2].map(e=>o[e]-a[e]),l=[0,1,2].map(e=>s[e]-a[e]),u=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]];for(let e of n)i.get(e)?.forEach((e,t,n)=>{n[t]+=u[t]})}for(let[e,t]of i){let r=Math.hypot(...t);n.set(r?t.map(e=>Math.round(e/r*127)):[0,127,0],e*3)}return e}function ol(e){let t=0,n=e=>{let n=t;return t+=Math.ceil(e/4)*4,n},r=e.map(e=>({name:e.name,v:e.mat.length,t:e.idx.length/3,c:e.c,sc:e.sc,pos:n(e.pos.byteLength),nor:n(e.nor.byteLength),col:n(e.col.byteLength),mat:n(e.mat.byteLength),idx:n(e.idx.byteLength)})),i=new Uint8Array(t);return e.forEach((e,t)=>{for(let n of[`pos`,`nor`,`col`,`mat`,`idx`])i.set(new Uint8Array(e[n].buffer,e[n].byteOffset,e[n].byteLength),r[t][n])}),{parts:r,buffer:i.buffer}}function sl(e,t,n){let{pos:r,nor:i,col:a,mat:o,c:s,sc:c}=e,l=e.idx.slice(),u=[],d=new Map,f=o.length,p=(e,t,n)=>(e[l[t]*3+n]+e[l[t+1]*3+n]+e[l[t+2]*3+n])/3;for(let e=0;e<l.length;e+=3){let i=[0,1,2].map(t=>p(a,e,t)/255);if(t([0,1,2].map(t=>p(r,e,t)*c+s[t]),i,o[l[e]]))for(let t=e;t<e+3;t++){let e=l[t];d.has(e)||(d.set(e,f+u.length),u.push([e,n([0,1,2].map(t=>a[e*3+t]/255),i)])),l[t]=d.get(e)}}let m=(e,t,n)=>{let r=new e.constructor(e.length+u.length*t);return r.set(e),u.forEach((i,a)=>r.set(n(i),e.length+a*t)),r},h=(e,t)=>e.subarray(t*3,t*3+3);return{...e,idx:l,pos:m(r,3,([e])=>h(r,e)),nor:m(i,3,([e])=>h(i,e)),mat:m(o,1,()=>[nl]),col:m(a,3,([,e])=>e.map(e=>Math.min(255,Math.round(e*255))))}}function cl(e){let{pos:t,mat:n,idx:r,c:i,sc:a}=e;if(r.reduce((e,t)=>e+(n[t]===nl),0)>=300)return e;let o=1/0,s=-1/0;for(let e of r){let n=t[e*3]*a+i[0];n<o&&(o=n),n>s&&(s=n)}let c=o+(s-o)*.1;return sl(e,([e],[t,n,r],i)=>(i===0||i===rl)&&e<c&&t>.18&&t>n*2.5&&t>r*2.5,(e,[t])=>e.map(e=>e*Math.min(3,.8/t)))}var ll=`ford-racing-drift-car`,ul={paint:1,plain:0,glass:4,chrome:10,head:2,tail:3},dl=(e,t,n=``)=>String(e||n).slice(0,t);function fl(r){if(!r||r.format!==ll)throw Error(`That is not a Ford Racing Drift car package.`);if(!r.mesh||!Array.isArray(r.mesh.parts)||!r.mesh.parts.length||typeof r.bin!=`string`)throw Error(`The car package is incomplete.`);let i=e=>Array.isArray(e)?e:[],a=e=>/^wheel\d$/.test(e?.name),o=r.mesh.parts.filter(e=>e&&typeof e==`object`),s=i(r.mesh.wheels).slice(0,8).map(e=>({x:+e?.x||0,y:+e?.y||3.74,z:+e?.z||0,r:h(+e?.r||3.74,.5,40),front:+!!e?.front}));if(o.filter(a).length!==s.length&&(o=o.filter(e=>!a(e)),s=[]),!o.some(e=>e.name===`body`))throw Error(`The car package has no body mesh.`);let c=dl(r.uid,1/0).replace(/[^\w-]/g,``).slice(0,40),{bin:l,...u}=r,d=r.dims||{};if(!c)throw Error(`The car package has no id.`);return{settings:{...u,uid:c,name:dl(r.name,40,`Imported car`),author:dl(r.author,40),desc:dl(r.desc,300),color:/^#[0-9a-f]{6}$/i.test(r.color||``)?r.color.toLowerCase():`#b3090b`,kind:Object.hasOwn(n,r.kind)?r.kind:`car`,drive:[`fwd`,`awd`].includes(r.drive)?r.drive:`rwd`,look:oa(r.look),dims:{len:h(+d.len||52,5,300),wid:h(+d.wid||22,2,150),h:h(+d.h||14,1,150)},base:Object.fromEntries(t.map(t=>[t.k,r.base&&Number.isFinite(+r.base[t.k])?h(+r.base[t.k],t.min,t.max):e.base[t.k]]).filter(([,e])=>e!==void 0)),mesh:{wheels:s}},mesh:{parts:o,kinds:i(r.mesh.mats).slice(0,256).map(e=>Object.hasOwn(ul,e?.role)?ul[e.role]:0)}}}function pl({settings:e,mesh:t},n){let r=ol(t.parts.filter(e=>e.name===`body`||/^wheel\d$/.test(e.name)).map(e=>il(n,e,t.kinds)).map(e=>e.name===`body`?cl(e):e));return{meta:{dims:e.dims,wheels:e.mesh.wheels,parts:r.parts},buffer:r.buffer}}var ml=e=>new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error||Error(`Storage unavailable`))});async function hl(e){let t=e.open(`ford_racing_drift`,1);t.onupgradeneeded=()=>t.transaction.abort();let n=await ml(t).catch(()=>void 0);if(n&&!n.objectStoreNames.contains(`cars`))n.close();else return n&&(n.onversionchange=()=>n.close()),n}async function gl(e,t){let n=await hl(e);try{return n&&await t(n.transaction(`cars`,`readonly`).objectStore(`cars`))}finally{n?.close()}}async function _l(e,t=globalThis.indexedDB){let n={};try{await gl(t,t=>new Promise((r,i)=>{let a=t.openCursor();a.onerror=()=>i(a.error),a.onsuccess=()=>{let t=a.result;if(!t)return r();let{uid:i,name:o,pack:s}=t.value||{};typeof i==`string`&&i!==`mustang`&&!(s?.id===`online`&&e.includes(i))&&(n[i]=String(o||`Imported car`).slice(0,40)),t.continue()}}))}catch(e){console.info(`Saved cars are not available`,e)}return n}async function vl(e,t=globalThis.indexedDB){let n=await gl(t,t=>ml(t.get(e)));if(!n)throw Error(`That car is no longer stored in this browser.`);let r=fl(n),i;try{i=Uint8Array.from(atob(n.bin),e=>e.charCodeAt(0))}catch{throw Error(`Corrupt mesh data`)}return{settings:r.settings,model:pl(r,i.buffer)}}var yl=`modulepreload`,bl=function(e,t){return new URL(e,t).href},xl={},Sl={},Cl=function(e){return e.pathname.endsWith(`.css`)},wl=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},G=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=bl(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=Cl(i);return wl(xl,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?Sl[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:yl,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete Sl[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(Sl[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Tl=Object.assign({"../../data/colliders/brands.json":()=>G(()=>import(`./brands-C5eSoX9Z.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/ddc.json":()=>G(()=>import(`./ddc-BgXdtYWr.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/depot.json":()=>G(()=>import(`./depot-CS5Xyi82.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/drag.json":()=>G(()=>import(`./drag-CL-Bx-27.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/ebisukita.json":()=>G(()=>import(`./ebisukita-Dl1kGBs4.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/ebisunishi.json":()=>G(()=>import(`./ebisunishi-sQupX4u-.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/fair.json":()=>G(()=>import(`./fair-CN-4V0fM.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/haruna.json":()=>G(()=>import(`./haruna-gJ4ePxuB.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/irohadown.json":()=>G(()=>import(`./irohadown-yx-jnVsJ.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/irohaup.json":()=>G(()=>import(`./irohaup-gYLH3E9i.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/laguna.json":()=>G(()=>import(`./laguna-Cny0SoqN.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/lydden.json":()=>G(()=>import(`./lydden-CkRAjyhq.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/motorlandsp.json":()=>G(()=>import(`./motorlandsp-CDVvQ-Iq.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/nurb.json":()=>G(()=>import(`./nurb-BYdvSHsC.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/offroad.json":()=>G(()=>import(`./offroad-Dc9Corku.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/rbring.json":()=>G(()=>import(`./rbring-BtfIZLIi.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/ridge.json":()=>G(()=>import(`./ridge-9LfFsF6H.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/roadatlanta.json":()=>G(()=>import(`./roadatlanta-De5CJdsX.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/skid.json":()=>G(()=>import(`./skid-HDPkK_G1.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/spa.json":()=>G(()=>import(`./spa-GFyJrmjN.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/suzuka.json":()=>G(()=>import(`./suzuka-L8TBuU6o.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/tsukuba.json":()=>G(()=>import(`./tsukuba-Cd_LxlRh.js`).then(e=>e.default),[],import.meta.url),"../../data/colliders/zandvoort.json":()=>G(()=>import(`./zandvoort-kEszRv_W.js`).then(e=>e.default),[],import.meta.url)}),El=Object.assign({"../../data/cars/cartoon_sports_car_orig.json":()=>G(()=>import(`./cartoon_sports_car_orig-DEABWhWN.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/chevrolet_corvette_c8.json":()=>G(()=>import(`./chevrolet_corvette_c8-CPCcNqUn.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/f150_raptor_r.json":()=>G(()=>import(`./f150_raptor_r-BDMuKyW2.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/ford_bronco_4dr_2022.json":()=>G(()=>import(`./ford_bronco_4dr_2022-MsT7NvHD.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/ford_gt_2017.json":()=>G(()=>import(`./ford_gt_2017-7ejaklzR.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/ford_mustang_gtd_2025.json":()=>G(()=>import(`./ford_mustang_gtd_2025-3y3CtBJu.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/ford_mustang_mach1_2021.json":()=>G(()=>import(`./ford_mustang_mach1_2021-C8tn1LwJ.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/porsche_911_gt3rs_992_2023.json":()=>G(()=>import(`./porsche_911_gt3rs_992_2023-DL9WZoLC.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/redbull_rb22_2026.json":()=>G(()=>import(`./redbull_rb22_2026-Bzn2vhf9.js`).then(e=>e.default),[],import.meta.url),"../../data/cars/toyota_ae86_trueno.json":()=>G(()=>import(`./toyota_ae86_trueno-oEO7Q_Rb.js`).then(e=>e.default),[],import.meta.url)}),eu=Object.assign({"../../data/models/cartoon_sports_car_orig.json":()=>G(()=>import(`./cartoon_sports_car_orig-C-qkC2zG.js`).then(e=>e.default),[],import.meta.url),"../../data/models/chevrolet_corvette_c8.json":()=>G(()=>import(`./chevrolet_corvette_c8-DD7JRHER.js`).then(e=>e.default),[],import.meta.url),"../../data/models/f150_raptor_r.json":()=>G(()=>import(`./f150_raptor_r-Cg09OKp6.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_bronco_4dr_2022.json":()=>G(()=>import(`./ford_bronco_4dr_2022-DVsCAyqu.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_gt_2017.json":()=>G(()=>import(`./ford_gt_2017-YKoHvGfu.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_mustang_gtd_2025.json":()=>G(()=>import(`./ford_mustang_gtd_2025-m0brBpvk.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_mustang_mach1_2021.json":()=>G(()=>import(`./ford_mustang_mach1_2021-OjazxGiB.js`).then(e=>e.default),[],import.meta.url),"../../data/models/mustang.json":()=>G(()=>import(`./mustang-HhXeyXlI.js`).then(e=>e.default),[],import.meta.url),"../../data/models/porsche_911_gt3rs_992_2023.json":()=>G(()=>import(`./porsche_911_gt3rs_992_2023-X4hWNyTh.js`).then(e=>e.default),[],import.meta.url),"../../data/models/redbull_rb22_2026.json":()=>G(()=>import(`./redbull_rb22_2026-CRszw1wu.js`).then(e=>e.default),[],import.meta.url),"../../data/models/toyota_ae86_trueno.json":()=>G(()=>import(`./toyota_ae86_trueno-S3B6uM2C.js`).then(e=>e.default),[],import.meta.url)}),tu=Object.assign({"../../data/models/cartoon_sports_car_orig.bin":()=>G(()=>import(`./cartoon_sports_car_orig-BYV4lrKm.js`).then(e=>e.default),[],import.meta.url),"../../data/models/chevrolet_corvette_c8.bin":()=>G(()=>import(`./chevrolet_corvette_c8-CX5VwPqd.js`).then(e=>e.default),[],import.meta.url),"../../data/models/f150_raptor_r.bin":()=>G(()=>import(`./f150_raptor_r-BBOSnUnj.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_bronco_4dr_2022.bin":()=>G(()=>import(`./ford_bronco_4dr_2022-I429hKZV.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_gt_2017.bin":()=>G(()=>import(`./ford_gt_2017-D4YD71e5.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_mustang_gtd_2025.bin":()=>G(()=>import(`./ford_mustang_gtd_2025-D5jv83qp.js`).then(e=>e.default),[],import.meta.url),"../../data/models/ford_mustang_mach1_2021.bin":()=>G(()=>import(`./ford_mustang_mach1_2021-DtjKzIbl.js`).then(e=>e.default),[],import.meta.url),"../../data/models/mustang.bin":()=>G(()=>import(`./mustang-FxZ9fnOR.js`).then(e=>e.default),[],import.meta.url),"../../data/models/porsche_911_gt3rs_992_2023.bin":()=>G(()=>import(`./porsche_911_gt3rs_992_2023-Djm54cr9.js`).then(e=>e.default),[],import.meta.url),"../../data/models/redbull_rb22_2026.bin":()=>G(()=>import(`./redbull_rb22_2026-BkxVbG1R.js`).then(e=>e.default),[],import.meta.url),"../../data/models/toyota_ae86_trueno.bin":()=>G(()=>import(`./toyota_ae86_trueno-DwryZEjd.js`).then(e=>e.default),[],import.meta.url)}),nu=Object.assign({"../../data/models-small/cartoon_sports_car_orig.json":()=>G(()=>import(`./cartoon_sports_car_orig-B1cOP8Er.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/chevrolet_corvette_c8.json":()=>G(()=>import(`./chevrolet_corvette_c8-0uahlGs_.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/f150_raptor_r.json":()=>G(()=>import(`./f150_raptor_r-B4h0xrVh.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_bronco_4dr_2022.json":()=>G(()=>import(`./ford_bronco_4dr_2022-CAei4Xzt.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_gt_2017.json":()=>G(()=>import(`./ford_gt_2017-8KY0CBMG.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_mustang_gtd_2025.json":()=>G(()=>import(`./ford_mustang_gtd_2025-CyAWyt1s.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_mustang_mach1_2021.json":()=>G(()=>import(`./ford_mustang_mach1_2021-D1vSIwU3.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/mustang.json":()=>G(()=>import(`./mustang-tFy1UBC5.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/porsche_911_gt3rs_992_2023.json":()=>G(()=>import(`./porsche_911_gt3rs_992_2023-CFkrCakY.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/redbull_rb22_2026.json":()=>G(()=>import(`./redbull_rb22_2026-CGTVq66x.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/toyota_ae86_trueno.json":()=>G(()=>import(`./toyota_ae86_trueno-C4Mh-oxd.js`).then(e=>e.default),[],import.meta.url)}),ru=Object.assign({"../../data/models-small/cartoon_sports_car_orig.bin":()=>G(()=>import(`./cartoon_sports_car_orig-B-lYi-nd.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/chevrolet_corvette_c8.bin":()=>G(()=>import(`./chevrolet_corvette_c8-B0Ze1ziU.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/f150_raptor_r.bin":()=>G(()=>import(`./f150_raptor_r--9jsqsAX.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_bronco_4dr_2022.bin":()=>G(()=>import(`./ford_bronco_4dr_2022-CBHBNkVj.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_gt_2017.bin":()=>G(()=>import(`./ford_gt_2017-BQiLfHWy.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_mustang_gtd_2025.bin":()=>G(()=>import(`./ford_mustang_gtd_2025-BhMJHdtI.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/ford_mustang_mach1_2021.bin":()=>G(()=>import(`./ford_mustang_mach1_2021-BbCk1kfx.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/mustang.bin":()=>G(()=>import(`./mustang-o1jEUOnO.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/porsche_911_gt3rs_992_2023.bin":()=>G(()=>import(`./porsche_911_gt3rs_992_2023-DfzB-PZw.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/redbull_rb22_2026.bin":()=>G(()=>import(`./redbull_rb22_2026-Cm6dv4rO.js`).then(e=>e.default),[],import.meta.url),"../../data/models-small/toyota_ae86_trueno.bin":()=>G(()=>import(`./toyota_ae86_trueno-bsWGH_me.js`).then(e=>e.default),[],import.meta.url)}),iu=Object.assign({"../../data/tracks/real.json":()=>G(()=>import(`./real-DdGm_jhG.js`).then(e=>e.default),[],import.meta.url),"../../data/tracks/touge-haruna.json":()=>G(()=>import(`./touge-haruna-BRdl3RNP.js`).then(e=>e.default),[],import.meta.url),"../../data/tracks/touge-iroha.json":()=>G(()=>import(`./touge-iroha-DbGuU17q.js`).then(e=>e.default),[],import.meta.url)});async function au(e){let t=await fetch(e);if(!t.ok)throw Error(`${t.status} loading ${e}`);let n=await t.arrayBuffer(),r=new Uint8Array(n,0,2);return r[0]!==31||r[1]!==139?n:new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}async function ou(e,{saved:t=!1}={}){if(t)return vl(e);if(!Object.hasOwn(oc,e))throw Error(`Unknown car: ${e}`);let n=e=>`../../data/${e}`,[r,i,a]=await Promise.all([El[n(`cars/${e}.json`)]?.(),eu[n(`models/${e}.json`)](),tu[n(`models/${e}.bin`)]().then(au)]);return{settings:r,model:{meta:i,buffer:a}}}async function su(e){let t=await Promise.all(e.map(e=>El[`../../data/cars/${e}.json`]?.()));return Object.fromEntries(e.map((e,n)=>[e,t[n]]).filter(([,e])=>e))}var cu=new Map;function lu(e,t){if(!t&&cu.has(e))return cu.get(e);let n=`../../data/models-small/${e}`,r=t?Promise.all([G(()=>import(`./simple-model-1iDfjNCu.js`),[],import.meta.url),G(()=>import(`./meshopt_simplifier.module-1H9o8Uei.js`),[],import.meta.url)]).then(([{simpleModel:e},{MeshoptSimplifier:n}])=>n.ready.then(()=>e(t,n))):Promise.all([nu[`${n}.json`](),ru[`${n}.bin`]().then(au)]).then(([e,t])=>({meta:e,buffer:t}));return t||(cu.set(e,r),r.catch(()=>cu.delete(e))),r}async function uu(e){let t=fc(e),n=e=>iu[`../../data/tracks/${e}.json`](),[r,i,a]=await Promise.all([Tl[`../../data/colliders/${e}.json`](),t.real&&n(`real`),t.touge&&n(`touge-${t.touge}`)]);return{colliders:{[e]:r},tracks:{...i&&{real:i},...a&&{touge:a}}}}var du=1/120,fu=.05;function pu(e){let t=0;return{advance(n){for(t+=Math.min(Math.max(n,0),fu);t>=.008333332333333334;)e(du),t-=du;return Math.max(t/du,0)}}}var mu=e=>t=>{let n=Math.max(0,+t||0),r=Math.floor(n/60);return`${r}:${(n-r*60).toFixed(e).padStart(e+3,`0`)}`},hu=mu(2),gu=mu(1),_u=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,`0`)}`,vu=[1500,1e3,700,450,300,250,200,150],yu={easy:.7,med:1,hard:1.3,pro:1.6},bu=e=>Math.floor(e).toLocaleString(`en-US`),xu=e=>Math.round(e*100)/100;function Su(e,t,n,r){let i=e,a=`${i.car?.id||`mustang`}|${i.track}`;for(let e of[`best`,`bestT`,`ta`])n[e]&&typeof n[e]==`object`||(n[e]={});let o=[],s=i.gm===`race`?function(){r&&i.fin==null&&(i.fin=i.rt);let e=bs({G:i},i),a=e.findIndex(e=>e.me)+1,s=Math.max(120,(i.rp.dist||1)/Math.max(i.rt,1)),c=t.open?t.clen:i.laps*t.clen;return e.forEach((e,t)=>{let n=!e.me&&r?`~${hu(i.rt+Math.max(0,c-e.dist)/s)}`:e.me?`DNF`:`-`;o.push([`P${t+1}  ${e.me?`YOU`:e.name} ${e.car.name||``}`,e.fin==null?n:hu(e.fin)])}),i.lap?.sbest&&o.push([`Your best lap`,hu(i.lap.sbest)]),r?(a===1&&(n.raceWins=(n.raceWins||0)+1),{title:a===1?`YOU WIN!`:`FINISHED P${a}`,earned:Math.round((vu[a-1]||150)*(yu[nt({save:n}).diff]||1)*(t.open?1:Math.sqrt(i.laps/3)))}):{title:`RACE ABANDONED`,earned:0}}:i.gm===`drag`?_:i.gm===`ta`?t.open?function(){return{title:p(),earned:r?Math.round(t.len/40):0,ghost:r&&i.rec?.length?{t:i.t,d:i.rec.slice(),v:1,stage:!0}:void 0}}:function(){let e=i.lap||{laps:[],n:0},t=e.laps.reduce((e,t)=>e+t,0),s=`${a}|${i.laps}`,c=r&&i.laps&&e.n>=i.laps,l=n.ta[s],u=c&&(!l||t<l);return u&&(n.ta[s]=xu(t)),i.laps&&o.push([`Total (${i.laps} laps)`,c?hu(t):`DNF`],[`Record (${i.laps} laps)`,n.ta[s]?hu(n.ta[s]):`-`]),e.laps.forEach((t,n)=>o.push([`Lap ${n+1}`,hu(t)+(t===e.sbest?`  ★`:``)])),o.push([`Lap record`,i.lbest?hu(i.lbest.t):`-`]),{title:c?u&&l?`NEW TIME ATTACK RECORD!`:`TIME ATTACK COMPLETE`:`SESSION OVER`,earned:e.n*60}}:i.noScore?function(){return{title:r?`RUN COMPLETE`:`RUN ABANDONED`,earned:0}}:i.stage?g:m,{title:c,earned:l,ghost:u}=s();n.credits=(+n.credits||0)+l,(s===m||s===g)&&(i.lap?.n&&o.push([`Laps completed`,String(i.lap.n)],[`Best lap this run`,hu(i.lap.sbest)],[`Lap record`,i.lbest?hu(i.lbest.t):`-`]),i.zres?.length&&o.push([`Drift zones judged`,`${i.zres.length}  (avg ${Math.round(i.zres.reduce((e,t)=>e+t,0)/i.zres.length)}/100, best ${Math.max(...i.zres)})`]),i.trk?.n&&o.push([`Jumps landed`,`${i.trk.n}${i.trk.bestCombo>1?`  (best combo x${i.trk.bestCombo})`:``}`])),o.push([`Credits earned`,`+${bu(l)}`]);let{sky:d,tod:f}=n.wx||{};return s!==_&&U[d]&&Ce[f]&&(d!==`clear`||f!==`day`)&&o.push([`Conditions`,`${U[d]} · ${Ce[f]}`]),{title:c,rows:o,...u&&{ghost:{key:a,ghost:u}}};function p(){let e=n.bestT[a],t=r&&(!e||i.t<e);return t&&(n.bestT[a]=xu(i.t)),o.push([`Stage time`,r?gu(i.t):`DNF`],[`Best stage time`,n.bestT[a]?gu(n.bestT[a]):`-`]),r?t&&e?`NEW STAGE RECORD!`:`STAGE COMPLETE`:`STAGE ABANDONED`}function m(){let e=i.score>(n.best[a]||0);return e&&(n.best[a]=Math.floor(i.score)),o.push([`Total drift score`,bu(i.score)],[`Best chain`,bu(i.bestChain)],[`Max slip angle`,`${Math.round(i.maxAngle)}°`],[`Drift chains banked`,String(i.drifts)]),i.conesHit&&o.push([`Cones hit`,String(i.conesHit)]),i.maxAir>.3&&o.push([`Longest air`,`${i.maxAir.toFixed(2)} s`]),o.push([`Personal best`,bu(n.best[a]||0)]),{title:e?`NEW PERSONAL BEST!`:`RUN COMPLETE`,earned:Math.floor(i.score/10)}}function g(){let e=p(),s=r?Math.round(t.len*.5*h(t.len/330/Math.max(i.t,1),.3,1.6)):0,c=i.score+s;return c>(n.best[a]||0)&&(n.best[a]=Math.floor(c)),o.push([`Drift score`,bu(i.score)],[`Completion bonus`,`+${bu(s)}`],[`Best chain`,bu(i.bestChain)],[`Max slip angle`,`${Math.round(i.maxAngle)}°`]),{title:e,earned:Math.floor(c/10)}}function _(){let e=i.dg,t=e.opp,r=i.v4pM?.info,a=e.fin!=null,s=a&&!e.red&&(t?.fin==null||e.fin<t.fin),c=e=>e==null?`-`:`${e.toFixed(3)} s`,l=e=>e==null?`-`:`${e.toFixed(2)} s`,u=(e,t)=>e==null?`-`:`${c(e)} @ ${t.toFixed(1)} mph`;if(o.push([`Reaction time`,c(e.rt)+(e.red?` (red light)`:``)],[`60 ft`,c(e.sp[60])],[`330 ft`,c(e.sp[330])],[`1/8 mile`,u(e.sp[660],e.mph[660])]),e.ft>=1320&&o.push([`1000 ft`,c(e.sp[1e3])],[`1/4 mile`,a?u(e.et,e.trap):`-`]),o.push([`0-60 mph`,l(e.t60)],[`0-100 mph`,l(e.t100)]),e.shifts.length&&o.push([`Shifts`,`${e.shifts.length} (avg at ${Math.round(e.shifts.reduce((e,t)=>e+t,0)/e.shifts.length*100)}% of redline)`]),t&&o.push([`Opponent: ${t.name}`,t.fin==null?`-`:`${u(t.et,t.trap)} (RT ${t.rt.toFixed(3)})`]),r){let{t60:e,t100:t,q:n,trap:i}=r.sp;o.push([r.real?`Real-world figures`:`Class estimate (${r.tpl.n})`,[e&&`0-60 ${e} s`,t&&`0-100 ${t} s`,n&&`1/4 ${n} s${i?` @ ${i} mph`:``}`].filter(Boolean).join(` · `)||`-`])}let d=a?`RUN COMPLETE`:`NO TIME`;if(e.red&&(d=`RED LIGHT`),t&&a&&(d=e.red?`RED LIGHT: YOU LOSE`:s?`YOU WIN!`:`YOU LOSE`),!a||e.red)return{title:d,earned:0};n.drag&&typeof n.drag==`object`||(n.drag={});let f=`${i.car?.id||`mustang`}|${e.ft}`,p=n.drag[f];return(!p||e.et<p)&&(n.drag[f]=Math.round(e.et*1e3)/1e3,p&&(d=d===`YOU LOSE`?`YOU LOSE (NEW BEST ET)`:`NEW BEST ET!`)),o.push([`Best ET (${e.dn})`,c(n.drag[f])]),{title:d,earned:Math.round(e.ft/1320*150+(t?.fin!=null&&e.fin<t.fin?250:0))}}}var Cu=`ford_racing_drift_next`;function wu(e){let t=t=>{try{let n=JSON.parse(e.getItem(t));return n&&typeof n==`object`&&!Array.isArray(n)?n:void 0}catch{}};return{data:t(`ford_racing_drift_next`)||t(`ford_racing_drift_v2`),write(t){try{return e.setItem(Cu,JSON.stringify(t)),!0}catch{return!1}}}}var Tu=.12,Eu=.1,ed={0:`ok`,1:`down`,3:`up`,8:`camera`,9:`pause`};function td(e,t){let n=null,r={},i=()=>{try{return[...e.getGamepads?.()||[]].find(e=>e?.connected!==!1&&e)||null}catch{return null}};return{poll(){let e=i(),a=t=>!!e?.buttons[t]?.pressed,o=t=>{let n=e.buttons[t]?.value||0;return n>Eu?n:0},s=e?.axes[0]||0;n=e&&{steer:Math.abs(s)>Tu?Math.max(-1,Math.min(1,s)):null,throttle:o(7),brake:o(6),hand:a(0),boost:a(2)||a(5),clutch:a(4)};let c=r;r=Object.fromEntries(Object.keys(ed).map(e=>[e,a(e)]));for(let e of Object.keys(ed))r[e]&&!c[e]&&t(ed[e])},read:()=>n}}var nd=Object.freeze({steer:0,throttle:0,brake:0,hand:!1,boost:!1,clutch:!1});function rd(e=nd,t,n=nd){let r={steer:e.steer||n.steer,throttle:e.throttle||n.throttle,brake:e.brake||n.brake,hand:e.hand||n.hand,boost:e.boost||n.boost,clutch:e.clutch||n.clutch};if(!t)return r;t.steer!==null&&(r.steer=t.steer),r.throttle=Math.max(r.throttle,t.throttle),r.brake=Math.max(r.brake,t.brake);for(let e of[`hand`,`boost`,`clutch`])r[e]||=t[e];return r}var id=e=>e.hand?{...e,hand:!1,brake:1}:e,ad={right:[`ArrowRight`,`KeyD`],left:[`ArrowLeft`,`KeyA`],gas:[`ArrowUp`,`KeyW`],brake:[`ArrowDown`,`KeyS`],hand:[`Space`],boost:[`ShiftLeft`,`ShiftRight`],clutch:[`KeyQ`]},od={Escape:`pause`,KeyP:`pause`,KeyR:`restart`,KeyF:`reset`,KeyC:`camera`,KeyE:`up`,KeyX:`down`},sd=[`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Space`];function cd(e,t){let n=new Set,r=e=>ad[e].some(e=>n.has(e));return e.addEventListener(`keydown`,e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;let r=e.target?.tagName;r===`SELECT`&&e.code!==`Escape`||r===`BUTTON`&&(e.code===`Space`||e.code===`Enter`)||(sd.includes(e.code)&&e.preventDefault(),e.repeat||(n.add(e.code),od[e.code]&&t(od[e.code])))}),e.addEventListener(`keyup`,e=>n.delete(e.code)),e.addEventListener(`blur`,()=>n.clear()),{read:()=>({steer:r(`right`)-r(`left`),throttle:+r(`gas`),brake:+r(`brake`),hand:r(`hand`),boost:r(`boost`),clutch:r(`clutch`)})}}var ld=9.81,ud=.4,dd=e=>Math.atan2(Math.sin(e),Math.cos(e));function fd(e,t,n){let r=(e.x*Math.cos(t)-e.y*Math.sin(t))*(n?-1:1),i=Math.abs(e.x*Math.sin(t)+e.y*Math.cos(t));return{across:r,roll:Math.atan2(-r,i),upright:Math.hypot(r,i)/ld}}function pd(e,t){let n=null,r=null,i=null,a=0,o=0,s=0,c=0;return e.addEventListener(`devicemotion`,r=>{let a=r.accelerationIncludingGravity;if(a?.x==null)return;let s=(e.screen?.orientation?.angle??(+e.orientation||0))*Math.PI/180,l=r.timeStamp/1e3,u=h(l-c||.016,.004,.1),d=fd(a,s,t);if(c=l,{across:n,upright:o}=d,i==null)i=d.roll;else{let e=dd(d.roll-i);i+=e*(1-Math.exp(-u/h(.06/(1+Math.abs(e)/u*1.2),.012,.06)))}}),{get works(){return n!=null},async allow(){try{await e.DeviceMotionEvent?.requestPermission?.()}catch{}},centre(){r=null},steer(e){return n==null?0:(r??(r=n,a=i),function(e,t,n){let r=h(-(e-t)/(ld*Math.sin(ud))*(n.tiltSens||1)*(n.tiltInv?-1:1),-1,1);return Math.abs(r)<.05?0:r}(n,r,e))},horizon(e,t,n){let c=0;return e&&r!=null&&t.tiltLevel!==!1&&(c=h(dd(i-a),-1.2,1.2)*h((o-.3)/.3,0,1)*(t.tiltInv?-1:1)),s+=(c-s)*(1-Math.exp(-n/.045)),Math.abs(s)<1e-4?0:s}}}var md=.06,hd=.92,gd=.94;function _d(e){let t=h(e.sSplit==null?.6:+e.sSplit,.3,.85),n=h(e.sDead==null?.12:+e.sDead,0,.3)/2;return{line:t,gasFrom:t-n,brakeFrom:t+n}}function vd(e,t,n){let r=e=>h(e,0,1)**+h(n.gCurve||1,.4,3),i=e=>h(e,0,1)**+h(n.bCurve||1,.4,3),a=(hd-e)/.8600000000000001;if(t===`gas`)return{gas:r(a),brake:0};if(t===`brake`)return{gas:0,brake:i(a)};let{gasFrom:o,brakeFrom:s}=_d(n);return e<o?{gas:r((o-e)/Math.max(.05,o-md)),brake:0}:e>s?{gas:0,brake:i((e-s)/Math.max(.05,gd-s))}:{gas:0,brake:0}}var yd={pause:`<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>`,camera:`<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>`,centre:`<circle cx="12" cy="12" r="8"/><path d="M3 12h18"/><path d="M12 9v6"/>`,reset:`<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 3v5h5"/>`},bd={pause:`PAUSE`,camera:`CAM`,centre:`RECENTRE TILT`,reset:`RECOVER`},xd=390;function Sd(e,t,n=``){let r=document.createElement(`div`);return r.className=e,r.innerHTML=n,t.append(r),r}function Cd(e,{down:t,move:n,up:r},i){let a=new Set,o=e=>{a.delete(e.pointerId)&&r(e.pointerId)};e.addEventListener(`pointerdown`,n=>{if(n.preventDefault(),!a.size||i){a.add(n.pointerId);try{e.setPointerCapture(n.pointerId)}catch{}t(n)}}),e.addEventListener(`pointermove`,e=>{a.has(e.pointerId)&&(e.preventDefault(),n(e))});for(let t of[`pointerup`,`pointercancel`,`lostpointercapture`])e.addEventListener(t,o);e.addEventListener(`contextmenu`,e=>e.preventDefault());for(let t of[`touchstart`,`touchmove`,`touchend`])e.addEventListener(t,e=>{e.cancelable&&e.preventDefault()},{passive:!1});return()=>{for(let e of[...a])a.delete(e),r(e)}}function wd(e,t,n){let r=!1,i={},a,o={},s=[],c=!1,l=()=>({left:0,right:0,stick:0,gas:0,brake:0,hand:0,clutch:0});function u(e,t){let n=new Map,r=t.map(([t,n])=>Object.assign(Sd(`tb ${t}`,e,n),{key:t})),i=({clientX:e,clientY:t})=>{let n=null,i=1/0;for(let a of r){let r=a.getBoundingClientRect(),o=Math.hypot(e-(r.left+r.right)/2,t-(r.top+r.bottom)/2);o<i&&e>=r.left-12&&e<=r.right+12&&t>=r.top-12&&t<=r.bottom+12&&(i=o,n=a.key)}return n},a=()=>{let e=new Set(n.values());for(let t of r)o[t.key]=+e.has(t.key),t.classList.toggle(`on`,e.has(t.key))},c=e=>{n.set(e.pointerId,i(e)),a()};s.push(Cd(e,{down:c,move:c,up:e=>{n.delete(e),a()}},!0))}function d(e,t){let n=Sd(`tstick`,e,`<i></i>`),r=n.firstChild,i=62*t,a=0;n.hidden=!0;let c=e=>{let t=h(e.clientX-a,-i,i);r.style.translate=`${t}px 0`,o.stick=function(e){let t=Math.max(0,(Math.abs(e)-.06)/.94);return Math.sign(e)*t**1.25}(t/i)};s.push(Cd(e,{down(t){let r=e.getBoundingClientRect();a=t.clientX,n.style.left=`${t.clientX-r.left}px`,n.style.top=`${t.clientY-r.top}px`,n.hidden=!1,c(t)},move:c,up(){o.stick=0,n.hidden=!0}}))}function f(e,t){let n={gas:`<span class="top">GAS &#9650;</span>`,brake:`<span class="top">BRAKE &#9650;</span>`,both:`<span class="top">GAS</span><span class="low">BRAKE</span><i class="line"></i>`}[t],r=Sd(`tbar ${t}`,e,`${n}<b></b><i class="dot"></i>`),a=r.querySelector(`b`),c=r.querySelector(`.dot`),{line:l,gasFrom:u,brakeFrom:d}=_d(i),f=e=>`${(e*100).toFixed(1)}%`;for(let[e,t]of Object.entries({line:l,gas:u,brake:1-d}))r.style.setProperty(`--${e}`,f(t));let p=(e,n)=>{t!==`brake`&&(o.gas=n.gas),t!==`gas`&&(o.brake=n.brake),r.classList.toggle(`g`,n.gas>0),r.classList.toggle(`b`,n.brake>0),c.style.top=f(e),c.hidden=!n.on;let[i,s]=t===`both`?n.gas>0?[e,u]:[d,e]:[Math.max(.06,e),.92];Object.assign(a.style,{top:f(i),bottom:f(1-s)}),a.hidden=!(n.gas>0||n.brake>0)},m=e=>{let n=r.getBoundingClientRect(),a=h((e.clientY-n.top)/Math.max(1,n.height),0,1);p(a,{...vd(a,t,i),on:!0})},g=()=>p(.5,{gas:0,brake:0});s.push(Cd(e,{down:m,move:m,up:g})),g()}function p(){for(let e of s)e();o=l()}return{get on(){return r},release:p,build({show:t,opts:o,mode:l,clutch:m=!0,manual:g=!1}){if(p(),s=[],e.replaceChildren(),r=t,e.hidden=!t,!t)return;i=o,a=[`tilt`,`buttons`].includes(i.steerMode)?i.steerMode:`stick`;let _=function(e,t){return e.pedals===`buttons`?`buttons`:e.footTwo!==!1&&t!==`drift`?`two`:`one`}(i,l),v=Math.min(h(i.tsize||1,.6,1.6),Math.min(window.innerWidth,window.innerHeight)/xd*1.02);if(c=_===`one`,e.className=`${i.swap?`swap `:``}steer-${a} pedals-${_}`,e.style.setProperty(`--ts`,v),a!==`tilt`){let t=Sd(`tzone steering`,e);a===`buttons`?u(t,[[`left`,`&#9664;`],[`right`,`&#9654;`]]):(Sd(`thint`,t,`DRAG<br>TO STEER`),d(t,v))}u(Sd(`tzone hands`,e),[[`hand`,`HAND<br>BRAKE`],...m?[[`clutch`,`CLUTCH`]]:[]]),_===`buttons`?u(Sd(`tzone pedals`,e),[[`gas`,`GAS`],[`brake`,`BRAKE`]]):f(Sd(`tzone pedals`,e),c?`both`:`gas`),_===`two`&&f(Sd(`tzone left-foot`,e),`brake`),g&&b(Sd(`gears`,e),[[`up`,a===`tilt`?`+`:`SHIFT &#9650;`,`Gear up`],[`down`,a===`tilt`?`&minus;`:`SHIFT &#9660;`,`Gear down`]],`pointerdown`);let y=[`pause`,`camera`,...a===`tilt`?[`centre`]:[],`reset`];b(Sd(`ttop`,e),y.map(e=>[e,`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${yd[e]}</svg><span>${bd[e]}</span>`,bd[e]]),`click`),Sd(`rotate`,e,`Turn your phone sideways (landscape) for the best view`);function b(e,t,r){for(let[i,a,o]of t){let t=document.createElement(`button`);Object.assign(t,{type:`button`,innerHTML:a}),t.dataset.do=i,t.setAttribute(`aria-label`,o),t.addEventListener(r,e=>{e.preventDefault(),t.blur(),n(i)}),e.append(t)}}},get oneBar(){return r&&c},read(){return r?{steer:o.right-o.left||(a===`tilt`?t.steer(i):o.stick),throttle:o.gas,brake:o.brake,hand:!!o.hand,boost:!1,clutch:!!o.clutch}:nd}}}var Td=()=>({credits:500,track:`fair`,car:`mustang`,color:e.color,tune:{},tuneBy:{},colorBy:{},up:{},best:{},opts:{time:90,zoom:1,vol:.6,eng:1,skid:1,mute:!1,help:!0,cam:4,camV:4,res:1,touchMode:`auto`,steerMode:`stick`,tsize:1,tiltSens:1,tiltInv:!1,swap:!1,fs:!0}});function Ed(e){let t=Td(),n=t.opts;e&&(Object.assign(t,e),t.opts=Object.assign(n,e.opts||{}));for(let e of[`custom`,`tune`,`tuneBy`,`colorBy`,`up`,`best`,`bestT`,`lookBy`])t[e]&&typeof t[e]==`object`||(t[e]={});return typeof t.car!=`string`&&(t.car=`mustang`),ce[t.padLayout]||(t.padLayout=`fig8`),t}function ef(t){let n={env:t,save:Ed(t.save),mode:`menu`,G:null,P:null,TOUGE:t.touge,TRACK_DEFS:{...oe(),...t.real,...t.touge.tracks},CARS:{mustang:{id:`mustang`,builtin:!0,name:e.name,author:`Built-in`,desc:e.desc,len:e.len,wid:e.wid,color:e.color,base:e.base}},SKID:{...le},V37:{held:!1,charge:0,kick:0,kickS:0,thr:0},V4P:{cache:{},dragOn:!1},cam:{yaw:0,shake:0},lastHit:0,botKit:0};tf(n);let{save:r,TRACK_DEFS:i,CARS:a}=n;for(let e in r.custom)try{Ci(n,e,r.custom[e])}catch{}i[r.track]||(r.track=`fair`);try{dt(n)}catch(e){l(n,e)}for(let e in a)ba(a[e]);return n.P=pa(n),n}function tf({TRACK_DEFS:e,SKID:t}){e.skid={name:`Skid Pad Practice`,desc:`A huge open practice pad with selectable layouts. Cones can be knocked over. No time limit.`,stars:1,width:240,theme:`city`,pad:!0,ww:5600,wh:3800,ctrl:[[t.x0+200,t.z0+200],[t.x1-200,t.z0+200],[t.x1-200,t.z1-200],[t.x0+200,t.z1-200]]},e.motorlandsp={name:`MotorLand SP`,desc:`Real place, real scale: the open asphalt drift and kart pad near Hachinohe, Aomori, with its course painted on. Pick a layout: full course, outer loop, long west, east infield or the open pad. No time limit.`,stars:1,width:240,theme:`ridge`,pad:!0,padKey:`ml`,rural:!0,real:`JP`,src:`OpenStreetMap: facility outline and raceway centre lines (© OpenStreetMap contributors, ODbL)`,ww:5871,wh:6069,ctrl:de.mlfull.filter((e,t)=>t%8==0)};let n=[];for(let e=300;e<=8100;e+=60)n.push([e,800]);e.drag={name:`Drag Strip`,desc:`A dead-straight, two-lane strip: 1/4 mile plus a long shutdown area. Pick Drag strip under Mode to race it with the tree, timing slips and an opponent.`,stars:1,width:150,theme:`ddc`,ctrl:n,ww:8400,wh:1600,open:!0,surf:`asphalt`,dragStrip:!0};let r=xi(se,{width:210,size:64,minR:170,smooth:3});r.ok&&(e.offroad=Si({name:`Badlands Off-Road Park`,desc:`EXPERIMENTAL. Dusty dirt loop with tabletop jumps, crests and whoops. Built for trucks and SUVs: soft suspension, a high off-road rating and off-road tyres all help. Air time adds to your chain.`,stars:2,width:210,theme:`dirt`},r)),Object.assign(e.offroad,{hm:M(),desc:e.offroad.desc+` Rolling hills, too.`})}var nf=e=>e==null?e:JSON.parse(JSON.stringify(e)),rf={steer:0,throttle:0,brake:0,hand:!1,boost:!1,clutch:!1};function af({save:t,colliders:n={},tracks:r={},cars:i={},random:a=Math.random,ghost:o=()=>null,onEvent:s=()=>{}}={}){let c=rf,l=!1,u=0,d=e=>Object.fromEntries(Object.entries(e||{}).map(([e,t])=>[e,{...t}])),f=ef({save:nf(t),colliders:n,random:a,real:d(r.real),touge:{areas:r.touge?.areas||{},tracks:d(r.touge?.tracks)},input:()=>({...rf,...c}),now:()=>u*1e3,ghost:o,emit:(e,t)=>{(l||e===`error`)&&s(e,t)}});for(let e of Object.values(i))ba(f.CARS[e.uid]=ha(nf(e)));return l=!0,{start({car:e,track:t,mode:n}){if(!f.CARS[e])throw Error(`Unknown car: ${e}`);if(!f.TRACK_DEFS[t])throw Error(`Unknown track: ${t}`);let r=f.G;if(c=rf,f.mode=`menu`,Object.assign(f.save,{car:e,track:t}),nt(f).mode=n,ma(f),tn(f),f.G===r||f.G.track!==f.save.track)throw Object.assign(Error(`${e} is not allowed on ${t}`),{refused:!0})},step(e,t){c=t||rf,u+=e,f.mode===`play`&&_r(f,e)},shift:e=>fn(f,e),reset:()=>nn(f),finish(){f.mode===`play`&&en(f)},get state(){return f.G},get car(){return this.dressOf(la(f))},dressOf(t){let n=ua(f,t.id)?.ride,r=Number.isFinite(+n)?+n:+(t.base?.ride??e.base.ride);return{id:t.id,builtin:!!t.builtin,look:sa(f,t),paint:fa(f,t),ride:h(r||0,-40,100)}},get params(){return f.P},get lock(){return xn(f)},get redline(){return Co(f,f.G?.car||la(f))?.rpm||7e3},get manual(){return pn(f,f.G)},get mode(){return f.mode},get save(){return f.save},get track(){return f.G&&f.TRACK_DEFS[f.G.track]},get pad(){return f.SKID},get cam(){return f.cam}}}var of=Math.PI/180,sf=[{id:0,name:`CHASE`,dist:142,h:106,look:44,fov:60,pull:.06},{id:1,name:`HIGH`,dist:135,h:270,look:60,fov:56,pull:.06},{id:2,name:`TOP-DOWN`,h:560,fov:50,top:!0},{id:5,name:`DRONE`,dist:150,h:58,look:30,fov:58,pull:.06,side:62},{id:4,name:`CLOSE CHASE`,dist:58,h:22,look:38,fov:64,pull:.03,close:!0}],cf={camDr:0,camGr:4},lf=e=>e===`drift`?`camDr`:`camGr`,uf=e=>sf[(sf.indexOf(e)+1)%sf.length];function df(e,t,n,r){let{camera:i,time:a=0,random:o=Math.random}=n,s=!!i.close,c=(n.zoom||1)/h((t.len||52)/52,.8,2.2),l=t.a;t.sp>70&&(l+=_(Math.atan2(t.vy,t.vx)-t.a)*.55),e.yaw+=_(l-e.yaw)*Math.min(1,3.4*r);let u=(i.fov+h(t.sp/t.maxSpeed,0,1.2)*9+(t.boosting?6:0))*of;if(e.fov||=i.fov*of,e.fov+=(u-e.fov)*Math.min(1,4*r),i.top){let s=n.hills?t.gh:0,l=[t.x,s+i.h/c,t.y+.01];return ff(e,l,t,a,o,r),{eye:l,target:[t.x+t.vx*.15,s,t.y+t.vy*.15],up:[0,0,-1],fov:e.fov/of}}let d=Math.cos(e.yaw),f=Math.sin(e.yaw),p=s?t.h||14:0,m=(i.dist+t.sp*i.pull)/c,g=(s?Math.max(i.h,p*1.45):i.h)/Math.sqrt(c),v=t.gh+(t.z-t.gh)*.75,y=[t.x-d*m,g+v,t.y-f*m],b=[t.x+d*i.look,(s?Math.max(7,p*.75):7)+v,t.y+f*i.look];return i.side&&pf(e,t,y,i.side/c,a,r),n.hills&&mf(e,t,y,v+12,n.hills,r),ff(e,y,t,a,o,r),{eye:y,target:b,fov:e.fov/of}}function ff(e,t,n,r,i,a){e.shake>.01&&(t[1]-=e.shake*6*Math.sin(r*50),e.shake*=Math.exp(-a*7)),n.boosting&&(t[0]+=(i()-.5)*1.6,t[1]+=(i()-.5)*1.2)}function pf(e,t,n,r,i,a){let o=t.sp>60?_(Math.atan2(t.vy,t.vx)-t.a):0,s=Math.abs(o)>.12?h(o*2.5,-1,1):0;e.drone=(e.drone||0)+(s-(e.drone||0))*Math.min(1,1.6*a),n[0]-=Math.sin(e.yaw)*r*e.drone,n[1]+=Math.sin(i*.9)*3,n[2]+=Math.cos(e.yaw)*r*e.drone}function mf(e,t,n,r,{height:i,wall:a},o){let s=1;for(let e=1;e<=8;e++){let o=e/8,c=t.x+(n[0]-t.x)*o,l=t.y+(n[2]-t.y)*o,u=r+(n[1]-r)*o;if(i(c,l)+10>u||a(c,u,l)){s=Math.max(.3,(e-1)/8);break}}let c=e.pull||1;e.pull=c+(s-c)*Math.min(1,(s<c?10:2.5)*o),n[0]=t.x+(n[0]-t.x)*e.pull,n[1]=r+(n[1]-r)*e.pull+(1-e.pull)*40,n[2]=t.y+(n[2]-t.y)*e.pull,n[1]=Math.max(n[1],i(n[0],n[2])+30)}var hf=1e3,gf=1001,_f=1002,vf=1003,yf=1004,bf=1005,xf=1006,Sf=1007,Cf=1008,wf=1009,Tf=1010,Ef=1011,ep=1012,tp=1013,np=1014,rp=1015,ip=1016,ap=1017,op=1018,sp=1020,cp=35902,lp=35899,up=1021,dp=1022,fp=1023,pp=1026,mp=1027,hp=1028,gp=1029,_p=1030,vp=1031,yp=1033,bp=33776,xp=33777,Sp=33778,Cp=33779,wp=35840,Tp=35841,Ep=35842,em=35843,tm=36196,nm=37492,rm=37496,im=37488,am=37489,om=37490,sm=37491,cm=37808,lm=37809,um=37810,dm=37811,fm=37812,pm=37813,mm=37814,hm=37815,gm=37816,_m=37817,vm=37818,ym=37819,bm=37820,xm=37821,Sm=36492,Cm=36494,wm=36495,Tm=36283,Em=36284,eh=36285,th=36286,nh=2300,rh=2301,ih=2302,ah=2303,oh=2400,sh=2401,ch=2402,lh=3200,uh=`srgb`,dh=`srgb-linear`,fh=`linear`,ph=`srgb`,mh=7680,hh=35044,gh=35048,_h=2e3;function vh(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function yh(e,t){let n=e.length;for(e.push(t);n>0;){let r=n-1>>1;if(e[r]<=t)break;e[n]=e[r],n=r}e[n]=t}function bh(e){let t=e[0],n=e.pop(),r=e.length;if(r===0)return t;let i=0,a;for(;(a=2*i+1)<r&&(a+1<r&&e[a+1]<e[a]&&a++,!(e[a]>=n));)e[i]=e[a],i=a;return e[i]=n,t}function xh(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Sh(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ch(){let e=Sh(`canvas`);return e.style.display=`block`,e}var wh={};function Th(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Eh(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function K(...e){e=Eh(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function q(...e){e=Eh(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function eg(...e){let t=e.join(` `);t in wh||(wh[t]=!0,K(...e))}function tg(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ng={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},rg=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ig=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ag=Math.PI/180,og=180/Math.PI;function sg(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ig[e&255]+ig[e>>8&255]+ig[e>>16&255]+ig[e>>24&255]+`-`+ig[t&255]+ig[t>>8&255]+`-`+ig[t>>16&15|64]+ig[t>>24&255]+`-`+ig[n&63|128]+ig[n>>8&255]+`-`+ig[n>>16&255]+ig[n>>24&255]+ig[r&255]+ig[r>>8&255]+ig[r>>16&255]+ig[r>>24&255]).toLowerCase()}function J(e,t,n){return Math.max(t,Math.min(n,e))}function cg(e,t){return(e%t+t)%t}function lg(e,t,n){return(1-n)*e+n*t}function ug(e){return 2**Math.floor(Math.log2(e))}function dg(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function fg(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=dg(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function pg(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=dg(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var mg=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(J(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},hg=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:K(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(J(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Y=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(_g.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(_g.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this.z=J(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this.z=J(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return gg.copy(this).projectOnVector(e),this.sub(gg)}reflect(e){return this.sub(gg.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(J(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},gg=new Y,_g=new hg,X=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return eg(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(vg.makeScale(e,t)),this}rotate(e){return eg(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(vg.makeRotation(-e)),this}translate(e,t){return eg(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(vg.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},vg=new X,yg=new X().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bg=new X().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),xg=function(){let e={enabled:!0,workingColorSpace:dh,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Sg(e.r),e.g=Sg(e.g),e.b=Sg(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Cg(e.r),e.g=Cg(e.g),e.b=Cg(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?fh:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[dh]:{primaries:t,whitePoint:r,transfer:fh,toXYZ:yg,fromXYZ:bg,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:uh},outputColorSpaceConfig:{drawingBufferColorSpace:uh}},[uh]:{primaries:t,whitePoint:r,transfer:ph,toXYZ:yg,fromXYZ:bg,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:uh}}}),e}();function Sg(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Cg(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var wg,Tg=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{wg===void 0&&(wg=Sh(`canvas`)),wg.width=e.width,wg.height=e.height;let t=wg.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=wg}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Sh(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Sg(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Sg(t[e]/255)*255):t[e]=Sg(t[e]);return{data:t,width:e.width,height:e.height}}return K(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Eg=0,e_=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Eg++}),this.uuid=sg(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(t_(r[t].image)):e.push(t_(r[t]))}else e=t_(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function t_(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Tg.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(K(`Texture: Unable to serialize Texture.`),{})}var n_=0,r_=new Y,i_=class e extends rg{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=gf,i=gf,a=xf,o=Cf,s=fp,c=wf,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:n_++}),this.uuid=sg(),this.name=``,this.source=new e_(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new mg(0,0),this.repeat=new mg(1,1),this.center=new mg(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new X,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(r_).x}get height(){return this.source.getSize(r_).y}get depth(){return this.source.getSize(r_).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){K(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?K(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hf:e.x-=Math.floor(e.x);break;case gf:e.x=e.x<0?0:1;break;case _f:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case hf:e.y-=Math.floor(e.y);break;case gf:e.y=e.y<0?0:1;break;case _f:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};i_.DEFAULT_IMAGE=null,i_.DEFAULT_MAPPING=300,i_.DEFAULT_ANISOTROPY=1;var a_=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=J(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=J(this.x,e.x,t.x),this.y=J(this.y,e.y,t.y),this.z=J(this.z,e.z,t.z),this.w=J(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=J(this.x,e,t),this.y=J(this.y,e,t),this.z=J(this.z,e,t),this.w=J(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(J(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},o_=class extends rg{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xf,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new a_(0,0,e,t),this.scissorTest=!1,this.viewport=new a_(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new i_({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xf,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new e_(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},s_=class extends o_{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},c_=class extends i_{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vf,this.minFilter=vf,this.wrapR=gf,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},l_=class extends i_{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vf,this.minFilter=vf,this.wrapR=gf,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},u_=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/d_.setFromMatrixColumn(e,0).length(),i=1/d_.setFromMatrixColumn(e,1).length(),a=1/d_.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(p_,e,m_)}lookAt(e,t,n){let r=this.elements;return __.subVectors(e,t),__.lengthSq()===0&&(__.z=1),__.normalize(),h_.crossVectors(n,__),h_.lengthSq()===0&&(Math.abs(n.z)===1?__.x+=1e-4:__.z+=1e-4,__.normalize(),h_.crossVectors(n,__)),h_.normalize(),g_.crossVectors(__,h_),r[0]=h_.x,r[4]=g_.x,r[8]=__.x,r[1]=h_.y,r[5]=g_.y,r[9]=__.y,r[2]=h_.z,r[6]=g_.z,r[10]=__.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=d_.set(r[0],r[1],r[2]).length(),o=d_.set(r[4],r[5],r[6]).length(),s=d_.set(r[8],r[9],r[10]).length();i<0&&(a=-a),f_.copy(this);let c=1/a,l=1/o,u=1/s;return f_.elements[0]*=c,f_.elements[1]*=c,f_.elements[2]*=c,f_.elements[4]*=l,f_.elements[5]*=l,f_.elements[6]*=l,f_.elements[8]*=u,f_.elements[9]*=u,f_.elements[10]*=u,t.setFromRotationMatrix(f_),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=_h,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=_h,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},d_=new Y,f_=new u_,p_=new Y(0,0,0),m_=new Y(1,1,1),h_=new Y,g_=new Y,__=new Y,v_=new u_,y_=new hg,b_=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(J(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-J(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(J(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-J(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(J(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-J(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:K(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return v_.makeRotationFromQuaternion(e),this.setFromRotationMatrix(v_,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return y_.setFromEuler(this),this.setFromQuaternion(y_,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};b_.DEFAULT_ORDER=`XYZ`;var x_=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},S_=0,C_=new Y,w_=new hg,T_=new u_,E_=new Y,e1=new Y,t1=new Y,n1=new hg,r1=new Y(1,0,0),i1=new Y(0,1,0),a1=new Y(0,0,1),o1={type:`added`},s1={type:`removed`},c1={type:`childadded`,child:null},l1={type:`childremoved`,child:null},u1=!0,d1=!0,f1=class e extends rg{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:S_++}),this.uuid=sg(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new Y,n=new b_,r=new hg,i=new Y(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new u_},normalMatrix:{value:new X}}),this.matrix=new u_,this.matrixWorld=new u_,this.matrixAutoUpdate=u1,this.matrixWorldAutoUpdate=d1,this.matrixWorldNeedsUpdate=!1,this.layers=new x_,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return w_.setFromAxisAngle(e,t),this.quaternion.multiply(w_),this}rotateOnWorldAxis(e,t){return w_.setFromAxisAngle(e,t),this.quaternion.premultiply(w_),this}rotateX(e){return this.rotateOnAxis(r1,e)}rotateY(e){return this.rotateOnAxis(i1,e)}rotateZ(e){return this.rotateOnAxis(a1,e)}translateOnAxis(e,t){return C_.copy(e).applyQuaternion(this.quaternion),this.position.add(C_.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(r1,e)}translateY(e){return this.translateOnAxis(i1,e)}translateZ(e){return this.translateOnAxis(a1,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(T_.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?E_.copy(e):E_.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),e1.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?T_.lookAt(e1,E_,this.up):T_.lookAt(E_,e1,this.up),this.quaternion.setFromRotationMatrix(T_),r&&(T_.extractRotation(r.matrixWorld),w_.setFromRotationMatrix(T_),this.quaternion.premultiply(w_.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(q(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(o1),c1.child=e,this.dispatchEvent(c1),c1.child=null):q(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(s1),l1.child=e,this.dispatchEvent(l1),l1.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),T_.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),T_.multiply(e.parent.matrixWorld)),e.applyMatrix4(T_),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(o1),c1.child=e,this.dispatchEvent(c1),c1.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(e1,e,t1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(e1,n1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return eg(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),u1}static set DEFAULT_MATRIX_AUTO_UPDATE(e){eg(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),u1=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return eg(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),d1}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){eg(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),d1=e}};f1.DEFAULT_UP=new Y(0,1,0);var p1=class extends f1{constructor(){super(),this.isGroup=!0,this.type=`Group`}},m1={type:`move`},h1=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new p1,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new p1,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new p1,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(m1)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new p1;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},g1={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},_1={h:0,s:0,l:0},v1={h:0,s:0,l:0};function y1(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Z=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=uh){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,xg.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=xg.workingColorSpace){return this.r=e,this.g=t,this.b=n,xg.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=xg.workingColorSpace){if(e=cg(e,1),t=J(t,0,1),n=J(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=y1(i,r,e+1/3),this.g=y1(i,r,e),this.b=y1(i,r,e-1/3)}return xg.colorSpaceToWorking(this,r),this}setStyle(e,t=uh){function n(t){t!==void 0&&parseFloat(t)<1&&K(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:K(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);K(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=uh){let n=g1[e.toLowerCase()];return n===void 0?K(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Sg(e.r),this.g=Sg(e.g),this.b=Sg(e.b),this}copyLinearToSRGB(e){return this.r=Cg(e.r),this.g=Cg(e.g),this.b=Cg(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=uh){return xg.workingToColorSpace(b1.copy(this),e),Math.round(J(b1.r*255,0,255))*65536+Math.round(J(b1.g*255,0,255))*256+Math.round(J(b1.b*255,0,255))}getHexString(e=uh){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=xg.workingColorSpace){xg.workingToColorSpace(b1.copy(this),t);let n=b1.r,r=b1.g,i=b1.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=xg.workingColorSpace){return xg.workingToColorSpace(b1.copy(this),t),e.r=b1.r,e.g=b1.g,e.b=b1.b,e}getStyle(e=uh){xg.workingToColorSpace(b1.copy(this),e);let t=b1.r,n=b1.g,r=b1.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(_1),this.setHSL(_1.h+e,_1.s+t,_1.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_1),e.getHSL(v1),_1.s===0&&(_1.h=v1.h),v1.s===0&&(v1.h=_1.h);let n=lg(_1.h,v1.h,t),r=lg(_1.s,v1.s,t),i=lg(_1.l,v1.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},b1=new Z;Z.NAMES=g1;var x1=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new Z(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},S1=class extends f1{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new b_,this.environmentIntensity=1,this.environmentRotation=new b_,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},C1=new Y,w1=new Y,T1=new Y,E1=new Y,e0=new Y,t0=new Y,n0=new Y,r0=new Y,i0=new Y,a0=new Y,o0=new a_,s0=new a_,c0=new a_,l0=class e{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),C1.subVectors(e,t),r.cross(C1);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){C1.subVectors(r,t),w1.subVectors(n,t),T1.subVectors(e,t);let a=C1.dot(C1),o=C1.dot(w1),s=C1.dot(T1),c=w1.dot(w1),l=w1.dot(T1),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,E1)!==null&&E1.x>=0&&E1.y>=0&&E1.x+E1.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,E1)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,E1.x),s.addScaledVector(a,E1.y),s.addScaledVector(o,E1.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return o0.setScalar(0),s0.setScalar(0),c0.setScalar(0),o0.fromBufferAttribute(e,t),s0.fromBufferAttribute(e,n),c0.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(o0,i.x),a.addScaledVector(s0,i.y),a.addScaledVector(c0,i.z),a}static isFrontFacing(e,t,n,r){return C1.subVectors(n,t),w1.subVectors(e,t),C1.cross(w1).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return C1.subVectors(this.c,this.b),w1.subVectors(this.a,this.b),C1.cross(w1).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;e0.subVectors(r,n),t0.subVectors(i,n),r0.subVectors(e,n);let s=e0.dot(r0),c=t0.dot(r0);if(s<=0&&c<=0)return t.copy(n);i0.subVectors(e,r);let l=e0.dot(i0),u=t0.dot(i0);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(e0,a);a0.subVectors(e,i);let f=e0.dot(a0),p=t0.dot(a0);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(t0,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return n0.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(n0,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(e0,a).addScaledVector(t0,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},u0=class{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(f0.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(f0.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=f0.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,f0):f0.fromBufferAttribute(r,t),f0.applyMatrix4(e.matrixWorld),this.expandByPoint(f0);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),p0.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),p0.copy(e.boundingBox)),p0.applyMatrix4(e.matrixWorld),this.union(p0)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,f0),f0.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(b0),x0.subVectors(this.max,b0),m0.subVectors(e.a,b0),h0.subVectors(e.b,b0),g0.subVectors(e.c,b0),!T0(w0,m0,h0,g0,x0)))return!1;_0.subVectors(h0,m0),v0.subVectors(g0,h0),y0.subVectors(m0,g0);let t=[0,-_0.z,_0.y,0,-v0.z,v0.y,0,-y0.z,y0.y,_0.z,0,-_0.x,v0.z,0,-v0.x,y0.z,0,-y0.x,-_0.y,_0.x,0,-v0.y,v0.x,0,-y0.y,y0.x,0];return T0(t,m0,h0,g0,x0)?(S0.crossVectors(_0,v0),t=[S0.x,S0.y,S0.z],T0(t,m0,h0,g0,x0)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,f0).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(f0).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(d0[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),d0[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),d0[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),d0[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),d0[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),d0[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),d0[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),d0[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(d0)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},d0=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],f0=new Y,p0=new u0,m0=new Y,h0=new Y,g0=new Y,_0=new Y,v0=new Y,y0=new Y,b0=new Y,x0=new Y,S0=new Y,C0=new Y,w0=[1,0,0,0,1,0,0,0,1];function T0(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){C0.fromArray(e,a);let o=i.x*Math.abs(C0.x)+i.y*Math.abs(C0.y)+i.z*Math.abs(C0.z),s=t.dot(C0),c=n.dot(C0),l=r.dot(C0);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var E0=new Y,ev=new mg,tv=0,nv=class extends rg{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tv++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=hh,this.updateRanges=[],this.gpuType=rp,this.version=0,this._normalizationScale=e===void 0?void 0:dg(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ev.fromBufferAttribute(this,t),ev.applyMatrix3(e),this.setXY(t,ev.x,ev.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)E0.fromBufferAttribute(this,t),E0.applyMatrix3(e),this.setXYZ(t,E0.x,E0.y,E0.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)E0.fromBufferAttribute(this,t),E0.applyMatrix4(e),this.setXYZ(t,E0.x,E0.y,E0.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)E0.fromBufferAttribute(this,t),E0.applyNormalMatrix(e),this.setXYZ(t,E0.x,E0.y,E0.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)E0.fromBufferAttribute(this,t),E0.transformDirection(e),this.setXYZ(t,E0.x,E0.y,E0.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?fg(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?pg(e,this.array):Math.round(e*t)}},rv=class extends nv{constructor(e,t,n){super(new Uint16Array(e),t,n)}},iv=class extends nv{constructor(e,t,n){super(new Uint32Array(e),t,n)}},av=class extends nv{constructor(e,t,n){super(new Float32Array(e),t,n)}},ov=new u0,sv=new Y,cv=new Y,lv=class{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ov.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;sv.subVectors(e,this.center);let t=sv.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(sv,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(cv.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(sv.copy(e.center).add(cv)),this.expandByPoint(sv.copy(e.center).sub(cv))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},uv=0,dv=new u_,fv=new f1,pv=new Y,mv=new u0,hv=new u0,gv=new Y,_v=new Y,vv=new Y,yv=class e extends rg{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uv++}),this.uuid=sg(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(vh(e)?iv:rv)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new X().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return dv.makeRotationFromQuaternion(e),this.applyMatrix4(dv),this}rotateX(e){return dv.makeRotationX(e),this.applyMatrix4(dv),this}rotateY(e){return dv.makeRotationY(e),this.applyMatrix4(dv),this}rotateZ(e){return dv.makeRotationZ(e),this.applyMatrix4(dv),this}translate(e,t,n){return dv.makeTranslation(e,t,n),this.applyMatrix4(dv),this}scale(e,t,n){return dv.makeScale(e,t,n),this.applyMatrix4(dv),this}lookAt(e){return fv.lookAt(e),fv.updateMatrix(),this.applyMatrix4(fv.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(pv).negate(),this.translate(pv.x,pv.y,pv.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new av(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&K(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new u0);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)q(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];mv.setFromBufferAttribute(n),this.morphTargetsRelative?(_v.addVectors(this.boundingBox.min,mv.min),vv.addVectors(this.boundingBox.max,mv.max),this.boundingBox.expandByPoint(_v),this.boundingBox.expandByPoint(vv)):(this.boundingBox.expandByPoint(mv.min),this.boundingBox.expandByPoint(mv.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&q(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new lv);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)q(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new Y,1/0);else if(e){let n=this.boundingSphere.center;if(mv.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];hv.setFromBufferAttribute(n),this.morphTargetsRelative?(_v.addVectors(mv.min,hv.min),vv.addVectors(mv.max,hv.max),mv.expandByPoint(_v),mv.expandByPoint(vv)):(mv.expandByPoint(hv.min),mv.expandByPoint(hv.max))}mv.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)gv.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(gv));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)gv.fromBufferAttribute(a,t),o&&(pv.fromBufferAttribute(e,t),gv.add(pv)),r=Math.max(r,n.distanceToSquared(gv))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&q(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){q(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new nv(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new Y,s[e]=new Y;let l=new Y,u=new Y,d=new Y,f=new mg,p=new mg,m=new mg,h=new Y,g=new Y;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new Y,b=new Y,x=new Y,S=new Y;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new nv(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new Y,i=new Y,a=new Y,o=new Y,s=new Y,c=new Y,l=new Y,u=new Y;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)gv.fromBufferAttribute(e,t),gv.normalize(),e.setXYZ(t,gv.x,gv.y,gv.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new nv(a,r,i)}if(this.index===null)return K(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},bv=new Y,xv=new Y,Sv=new X,Cv=class{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=bv.subVectors(n,t).cross(xv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(bv),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Sv.getNormalMatrix(e),r=this.coplanarPoint(bv).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},wv=0,Tv=class extends rg{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wv++}),this.uuid=sg(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Z(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mh,this.stencilZFail=mh,this.stencilZPass=mh,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){K(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?K(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Z().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Cv().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new mg().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new mg().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Ev=new Y,ey=new Y,ty=new Y,ny=new Y,ry=class{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ev)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ev.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ev.copy(this.origin).addScaledVector(this.direction,t),Ev.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ey.copy(e).add(t).multiplyScalar(.5),ty.copy(t).sub(e).normalize(),ny.copy(this.origin).sub(ey);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ty),o=ny.dot(this.direction),s=-ny.dot(ty),c=ny.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ey).addScaledVector(ty,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ev.subVectors(e.center,this.origin);let n=Ev.dot(this.direction),r=Ev.dot(Ev)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Ev)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,L=E-F*D,te=O-P*A,ne=k-F*A,re=j-P*N,R=M-F*N,z=re*ne-R*te,ie=ee*R-L*re,ae=te*L-ne*ee;if(r){if(z<0||ie<0||ae<0)return null}else if((z<0||ie<0||ae<0)&&(z>0||ie>0||ae>0))return null;let oe=z+ie+ae;if(oe===0)return null;let se=I*(z*D+ie*A+ae*N);return(oe>0?se<0:se>0)?null:this.at(se/oe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},iy=class extends Tv{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Z(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new b_,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ay=new u_,oy=new ry,sy=new lv,cy=new Y,ly=new Y,uy=new Y,dy=new Y,fy=new Y,py=new Y,my=new Y,hy=new mg,gy=new mg,_y=new mg,vy=new a_,yy=new a_,by=new Y,xy=new Y,Sy=class extends f1{constructor(e=new yv,t=new iy){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){yy.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(vy.fromBufferAttribute(a[e],t),o?yy.addScaledVector(vy,r):yy.addScaledVector(vy.sub(n),r))}n.add(yy)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),sy.copy(n.boundingSphere),sy.applyMatrix4(i),oy.copy(e.ray).recast(e.near),sy.containsPoint(oy.origin)===!1&&(oy.intersectSphere(sy,cy)===null||oy.origin.distanceToSquared(cy)>(e.far-e.near)**2)||(ay.copy(i).invert(),oy.copy(e.ray).applyMatrix4(ay),(n.boundingBox===null||oy.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,oy)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=wy(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=wy(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=wy(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=wy(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Cy(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;xy.copy(s),xy.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(xy);return c<n.near||c>n.far?null:{distance:c,point:xy.clone(),object:e}}function wy(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ly),e.getVertexAttribute(`position`,c,uy),e.getVertexAttribute(`position`,l,dy);let u=Cy(e,t,n,r,ly,uy,dy,by);if(u){let t=new Y;l0.getBarycoord(by,ly,uy,dy,t),i&&(e.getVertexAttribute(`uv`,s,hy),e.getVertexAttribute(`uv`,c,gy),e.getVertexAttribute(`uv`,l,_y),u.uv=new mg().addScaledVector(hy,t.x).addScaledVector(gy,t.y).addScaledVector(_y,t.z)),a&&(e.getVertexAttribute(`uv1`,s,hy),e.getVertexAttribute(`uv1`,c,gy),e.getVertexAttribute(`uv1`,l,_y),u.uv1=new mg().addScaledVector(hy,t.x).addScaledVector(gy,t.y).addScaledVector(_y,t.z)),o&&(e.getVertexAttribute(`normal`,s,fy),e.getVertexAttribute(`normal`,c,py),e.getVertexAttribute(`normal`,l,my),u.normal=new Y().addScaledVector(fy,t.x).addScaledVector(py,t.y).addScaledVector(my,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new Y,materialIndex:0};l0.getNormal(ly,uy,dy,n.normal),u.face=n,u.barycoord=t}return u}var Ty=class extends i_{constructor(e=null,t=1,n=1,r,i,a,o,s,c=vf,l=vf,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ey=class extends nv{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},e2=new u_,t2=new u_,n2=[],r2=new u0,i2=new u_,a2=new Sy,o2=new lv,s2=class extends Sy{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ey(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,i2)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new u0),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,e2),r2.copy(e.boundingBox).applyMatrix4(e2),this.boundingBox.union(r2)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new lv),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,e2),o2.copy(e.boundingSphere).applyMatrix4(e2),this.boundingSphere.union(o2)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(a2.geometry=this.geometry,a2.material=this.material,a2.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),o2.copy(this.boundingSphere),o2.applyMatrix4(n),e.ray.intersectsSphere(o2)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,e2),t2.multiplyMatrices(n,e2),a2.matrixWorld=t2,a2.raycast(e,n2);for(let e=0,n=n2.length;e<n;e++){let n=n2[e];n.instanceId=i,n.object=this,t.push(n)}n2.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ey(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ty(new Float32Array(r*this.count),r,this.count,hp,rp));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},c2=new lv,l2=new mg(.5,.5),u2=new Y,d2=class{constructor(e=new Cv,t=new Cv,n=new Cv,r=new Cv,i=new Cv,a=new Cv){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=_h,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),c2.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),c2.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(c2)}intersectsSprite(e){return c2.center.set(0,0,0),c2.radius=.7071067811865476+l2.distanceTo(e.center),c2.applyMatrix4(e.matrixWorld),this.intersectsSphere(c2)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(u2.x=r.normal.x>0?e.max.x:e.min.x,u2.y=r.normal.y>0?e.max.y:e.min.y,u2.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(u2)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},f2=new u_,p2=class e{constructor(){this.coordinateSystem=_h,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];f2.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new d2),n[e].setFromProjectionMatrix(f2,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new d2),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}};function m2(e,t){return e-t}function h2(e,t){return e.z-t.z}function g2(e,t){return t.z-e.z}var _2=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,r){let i=this.pool,a=this.list;this.index>=i.length&&i.push({start:-1,count:-1,z:-1,index:-1});let o=i[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=r}reset(){this.list.length=0,this.index=0}},v2=new u_,y2=new Z(1,1,1),b2=new d2,x2=new p2,S2=new u0,C2=new lv,w2=new Y,T2=new Y,E2=new Y,e4=new Y,t4=new _2,n4=new Sy,r4=[];function i4(e,t,n=0){let r=t.itemSize;if(e.isInterleavedBufferAttribute||e.array.constructor!==t.array.constructor){let i=e.count;for(let a=0;a<i;a++)for(let i=0;i<r;i++)t.setComponent(a+n,i,e.getComponent(a,i))}else t.array.set(e.array,n*r);t.needsUpdate=!0}function a4(e,t){if(e.constructor!==t.constructor){let n=Math.min(e.length,t.length);for(let r=0;r<n;r++)t[r]=e[r]}else{let n=Math.min(e.length,t.length);t.set(new e.constructor(e.buffer,0,n))}}var o4=class extends Sy{constructor(e,t,n=t*2,r){super(new yv,r),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(e),this._mergedDrawStarts=new Int32Array(e),this._mergedDrawInstanceCounts=new Int32Array(e),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(e){if(e===0)return this._indirectTexture;let t=this._indirectTextures,n=t[e-1];return n===void 0&&(n=this._createIndirectTexture(),t[e-1]=n),n}_createIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);return e=Math.ceil(e),new Ty(new Uint32Array(e*e),e,e,gp,np)}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Ty(new Float32Array(e*e*4),e,e,fp,rp);this._matricesTexture=t}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Ty(new Float32Array(e*e*4).fill(1),e,e,fp,rp);t.colorSpace=xg.workingColorSpace,this._colorsTexture=t}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,r=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let{array:i,itemSize:a,normalized:o}=e.getAttribute(r),s=new nv(new i.constructor(n*a),a,o);t.setAttribute(r,s)}if(e.getIndex()!==null){let e=n>65535?new Uint32Array(r):new Uint16Array(r);t.setIndex(new nv(e,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw Error(`THREE.BatchedMesh: All geometries must consistently have "index".`);for(let n in t.attributes){if(!e.hasAttribute(n))throw Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let r=e.getAttribute(n),i=t.getAttribute(n);if(r.itemSize!==i.itemSize||r.normalized!==i.normalized)throw Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new u0);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,r=t.length;n<r;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,v2),this.getBoundingBoxAt(r,S2).applyMatrix4(v2),e.union(S2)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new lv);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,r=t.length;n<r;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,v2),this.getBoundingSphereAt(r,C2).applyMatrix4(v2),e.union(C2)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw Error(`THREE.BatchedMesh: Maximum item count reached.`);let t={visible:!0,active:!0,geometryIndex:e},n=null;this._availableInstanceIds.length>0?(n=bh(this._availableInstanceIds),this._instanceInfo[n]=t):(n=this._instanceInfo.length,this._instanceInfo.push(t));let r=this._matricesTexture;v2.identity().toArray(r.image.data,n*16),r.needsUpdate=!0;let i=this._colorsTexture;return i&&(y2.toArray(i.image.data,n*4),i.needsUpdate=!0),this._visibilityChanged=!0,n}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let r={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},i=this._geometryInfo;r.vertexStart=this._nextVertexStart,r.reservedVertexCount=t===-1?e.getAttribute(`position`).count:t;let a=e.getIndex(),o;if(a!==null&&(r.indexStart=this._nextIndexStart,r.reservedIndexCount=n===-1?a.count:n),r.indexStart!==-1&&r.indexStart+r.reservedIndexCount>this._maxIndexCount||r.vertexStart+r.reservedVertexCount>this._maxVertexCount)throw Error(`THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.`);return this._availableGeometryIds.length>0?(o=bh(this._availableGeometryIds),i[o]=r):(o=this._geometryCount,this._geometryCount++,i.push(r)),this.setGeometryAt(o,e),this._nextIndexStart=r.indexStart+r.reservedIndexCount,this._nextVertexStart=r.vertexStart+r.reservedVertexCount,o}setGeometryAt(e,t){if(e>=this._geometryCount)throw Error(`THREE.BatchedMesh: Maximum geometry count reached.`);this._validateGeometry(t);let n=this.geometry,r=n.getIndex()!==null,i=n.getIndex(),a=t.getIndex(),o=this._geometryInfo[e];if(r&&a.count>o.reservedIndexCount||t.attributes.position.count>o.reservedVertexCount)throw Error(`THREE.BatchedMesh: Reserved space not large enough for provided geometry.`);let s=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=t.getAttribute(`position`).count;for(let e in n.attributes){let r=t.getAttribute(e),i=n.getAttribute(e);i4(r,i,s);let a=r.itemSize;for(let e=r.count,t=c;e<t;e++){let t=s+e;for(let e=0;e<a;e++)i.setComponent(t,e,0)}i.needsUpdate=!0,i.addUpdateRange(s*a,c*a)}if(r){let e=o.indexStart,n=o.reservedIndexCount;o.indexCount=t.getIndex().count;for(let t=0;t<a.count;t++)i.setX(e+t,s+a.getX(t));for(let t=a.count,r=n;t<r;t++)i.setX(e+t,s);i.needsUpdate=!0,i.addUpdateRange(e,o.reservedIndexCount)}return o.start=r?o.indexStart:o.vertexStart,o.count=r?o.indexCount:o.vertexCount,o.boundingBox=null,t.boundingBox!==null&&(o.boundingBox=t.boundingBox.clone()),o.boundingSphere=null,t.boundingSphere!==null&&(o.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let t=0,r=n.length;t<r;t++)n[t].active&&n[t].geometryIndex===e&&this.deleteInstance(t);return t[e].active=!1,yh(this._availableGeometryIds,e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,yh(this._availableInstanceIds,e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,r=n.map((e,t)=>t).sort((e,t)=>n[e].vertexStart-n[t].vertexStart),i=this.geometry;for(let a=0,o=n.length;a<o;a++){let o=n[r[a]];if(o.active!==!1){if(i.index!==null){if(o.indexStart!==t){let{indexStart:n,vertexStart:r,reservedIndexCount:a}=o,s=i.index,c=s.array,l=e-r;for(let e=n;e<n+a;e++)c[e]=c[e]+l;s.array.copyWithin(t,n,n+a),s.addUpdateRange(t,a),s.needsUpdate=!0,o.indexStart=t}t+=o.reservedIndexCount}if(o.vertexStart!==e){let{vertexStart:t,reservedVertexCount:n}=o,r=i.attributes;for(let i in r){let a=r[i],{array:o,itemSize:s}=a;o.copyWithin(e*s,t*s,(t+n)*s),a.addUpdateRange(e*s,n*s),a.needsUpdate=!0}o.vertexStart=e}e+=o.reservedVertexCount,o.start=i.index?o.indexStart:o.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,r=this._geometryInfo[e];if(r.boundingBox===null){let e=new u0,t=n.index,i=n.attributes.position;for(let n=r.start,a=r.start+r.count;n<a;n++){let r=n;t&&(r=t.getX(r)),e.expandByPoint(w2.fromBufferAttribute(i,r))}r.boundingBox=e}return t.copy(r.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,r=this._geometryInfo[e];if(r.boundingSphere===null){let t=new lv;this.getBoundingBoxAt(e,S2),S2.getCenter(t.center);let i=n.index,a=n.attributes.position,o=0;for(let e=r.start,n=r.start+r.count;e<n;e++){let n=e;i&&(n=i.getX(n)),w2.fromBufferAttribute(a,n),o=Math.max(o,t.center.distanceToSquared(w2))}t.radius=Math.sqrt(o),r.boundingSphere=t}return t.copy(r.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,r=this._matricesTexture.image.data;return t.toArray(r,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t||(this._instanceInfo[e].visible=t,this._visibilityChanged=!0),this}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(m2);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let r=new Int32Array(e),i=new Int32Array(e);a4(this._multiDrawCounts,r),a4(this._multiDrawStarts,i),this._multiDrawCounts=r,this._multiDrawStarts=i;let a=new Int32Array(e),o=new Int32Array(e),s=new Int32Array(e);a4(this._mergedDrawCounts,a),a4(this._mergedDrawStarts,o),a4(this._mergedDrawInstanceCounts,s),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=s,this._maxInstanceCount=e;let c=this._indirectTexture,l=this._matricesTexture,u=this._colorsTexture;c.dispose(),this._indirectTexture=this._createIndirectTexture(),a4(c.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),l.dispose(),this._initMatricesTexture(),a4(l.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),a4(u.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(e=>e.active);if(Math.max(...n.map(e=>e.vertexStart+e.reservedVertexCount))>e)throw Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(e=>e.indexStart+e.reservedIndexCount))>t)throw Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new yv,this._initializeGeometry(r));let i=this.geometry;r.index&&a4(r.index.array,i.index.array);for(let e in r.attributes)a4(r.attributes[e].array,i.attributes[e].array);this._visibilityChanged=!0}raycast(e,t){let n=this._instanceInfo,r=this._geometryInfo,i=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),C2.copy(this.boundingSphere),C2.applyMatrix4(i),e.ray.intersectsSphere(C2)!==!1){n4.material=this.material,n4.geometry.index=a.index,n4.geometry.attributes=a.attributes,n4.geometry.boundingBox===null&&(n4.geometry.boundingBox=new u0),n4.geometry.boundingSphere===null&&(n4.geometry.boundingSphere=new lv);for(let a=0,o=n.length;a<o;a++){if(!n[a].visible||!n[a].active)continue;let o=n[a].geometryIndex,s=r[o];n4.geometry.setDrawRange(s.start,s.count),this.getMatrixAt(a,n4.matrixWorld).premultiply(i),this.getBoundingBoxAt(o,n4.geometry.boundingBox),this.getBoundingSphereAt(o,n4.geometry.boundingSphere),n4.raycast(e,r4);for(let e=0,n=r4.length;e<n;e++){let n=r4[e];n.object=this,n.batchId=a,t.push(n)}r4.length=0}n4.material=null,n4.geometry.index=null,n4.geometry.attributes={},n4.geometry.setDrawRange(0,1/0)}}copy(e,t){return super.copy(e,t),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this.customSort=e.customSort,this._geometryInfo=e._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox===null?null:e.boundingBox.clone(),boundingSphere:e.boundingSphere===null?null:e.boundingSphere.clone()})),this._instanceInfo=e._instanceInfo.map(e=>({...e})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._mergedDrawCounts=e._mergedDrawCounts.slice(),this._mergedDrawStarts=e._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=e._mergedDrawInstanceCounts.slice(),this._multiDrawCount=e._multiDrawCount,this._mergedDrawCount=e._mergedDrawCount,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),e._colorsTexture===null?this._colorsTexture=null:(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let e of this._indirectTextures)e!==void 0&&e.dispose();this._indirectTextures=[]}_updateDrawParameters(e,t,n,r=`multiDraw`,i=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=t.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,s=1;n.wireframe&&(s=2,o=t.attributes.position.count>65535?4:2);let c=this._instanceInfo,l=this._multiDrawStarts,u=this._multiDrawCounts,d=this._mergedDrawStarts,f=this._mergedDrawCounts,p=this._mergedDrawInstanceCounts,m=this._geometryInfo,h=this.perObjectFrustumCulled,g=i.image.data,_=e.isArrayCamera?x2:b2;h&&(e.isArrayCamera?_.setFromArrayCamera(e):(v2.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.matrixWorld),_.setFromProjectionMatrix(v2,e.coordinateSystem,e.reversedDepth)));let v=0,y=0;if(this.sortObjects){v2.copy(this.matrixWorld).invert(),T2.setFromMatrixPosition(e.matrixWorld).applyMatrix4(v2),E2.set(0,0,-1).transformDirection(e.matrixWorld).transformDirection(v2);for(let e=0,t=c.length;e<t;e++)if(c[e].visible&&c[e].active){let t=c[e].geometryIndex;this.getMatrixAt(e,v2),this.getBoundingSphereAt(t,C2).applyMatrix4(v2);let n=!1;if(h&&(n=!_.intersectsSphere(C2)),!n){let n=m[t],r=e4.subVectors(C2.center,T2).dot(E2);t4.push(n.start,n.count,r,e)}}let t=t4.list,i=this.customSort;i===null?t.sort(n.transparent?g2:h2):i.call(this,t,e);for(let e=0,n=t.length;e<n;e++){let n=t[e],i=n.start*o*s,a=n.count*s;r===`merged`?y>0&&d[y-1]===i&&f[y-1]===a?p[y-1]++:(d[y]=i,f[y]=a,p[y]=1,y++):(l[v]=i,u[v]=a),g[v]=n.index,v++}t4.reset()}else for(let e=0,t=c.length;e<t;e++)if(c[e].visible&&c[e].active){let t=c[e].geometryIndex,n=!1;if(h&&(this.getMatrixAt(e,v2),this.getBoundingSphereAt(t,C2).applyMatrix4(v2),n=!_.intersectsSphere(C2)),!n){let n=m[t],i=n.start*o*s,a=n.count*s;r===`merged`?y>0&&d[y-1]===i&&f[y-1]===a?p[y-1]++:(d[y]=i,f[y]=a,p[y]=1,y++):(l[v]=i,u[v]=a),g[v]=e,v++}}i.needsUpdate=!0,this._multiDrawCount=v,this._mergedDrawCount=y,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(e,t,n,r,i){e.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,r,i)}onBeforeShadow(e,t,n,r,i,a){e.isWebGPURenderer!==!0&&this._updateDrawParameters(r,i,a)}},s4=class extends i_{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},c4=class extends i_{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},l4=class extends i_{constructor(e,t,n=np,r,i,a,o=vf,s=vf,c,l=pp,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new e_(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},u4=class extends l4{constructor(e,t=np,n=301,r,i,a=vf,o=vf,s,c=pp){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},d4=class extends i_{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},f4=class e extends yv{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new av(c,3)),this.setAttribute(`normal`,new av(l,3)),this.setAttribute(`uv`,new av(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new Y;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},p4=class e extends yv{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new Y,_=new Y,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new av(u,3)),this.setAttribute(`normal`,new av(d,3)),this.setAttribute(`uv`,new av(f,2));function _(n){let i=p,a=new mg,m=new Y,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},m4=class e extends p4{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},h4=class e extends yv{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new av(p,3)),this.setAttribute(`normal`,new av(m,3)),this.setAttribute(`uv`,new av(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},g4=class e extends yv{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new Y,d=new Y,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new av(p,3)),this.setAttribute(`normal`,new av(m,3)),this.setAttribute(`uv`,new av(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function _4(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(y4(i))i.isRenderTargetTexture?(K(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(y4(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function v4(e){let t={};for(let n=0;n<e.length;n++){let r=_4(e[n]);for(let e in r)t[e]=r[e]}return t}function y4(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function b4(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function x4(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xg.workingColorSpace}var S4={clone:_4,merge:v4},C4=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,w4=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,T4=class extends Tv{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=C4,this.fragmentShader=w4,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=_4(e.uniforms),this.uniformsGroups=b4(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Z().setHex(r.value);break;case`v2`:this.uniforms[n].value=new mg().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new a_().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new X().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new u_().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},E4=class extends T4{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},e3=class extends Tv{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Z(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Z(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new mg(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new b_,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},t3=class extends e3{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new mg(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Z(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Z(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Z(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return J(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return eg(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){eg(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},n3=class extends Tv{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=lh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},r3=class extends Tv{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function i3(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function a3(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var o3=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},s3=class extends o3{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:oh,endingEnd:oh}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case sh:i=e,o=2*t-n;break;case ch:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case sh:a=e,s=2*n-t;break;case ch:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},c3=class extends o3{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},l3=class extends o3{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},u3=class extends o3{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=p3(n,t,g,y,r);i[p]=d3(x,o,_,b,m)}return i}};function d3(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function f3(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function p3(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=d3(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=f3(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var m3=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=i3(t,this.TimeBufferType),this.values=i3(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:i3(e.times,Array),values:i3(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),a3(e.settings)&&(n.settings={inTangents:i3(e.settings.inTangents,Array),outTangents:i3(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new l3(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new c3(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new s3(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new u3(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case nh:t=this.InterpolantFactoryMethodDiscrete;break;case rh:t=this.InterpolantFactoryMethodLinear;break;case ih:t=this.InterpolantFactoryMethodSmooth;break;case ah:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return K(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return nh;case this.InterpolantFactoryMethodLinear:return rh;case this.InterpolantFactoryMethodSmooth:return ih;case this.InterpolantFactoryMethodBezier:return ah}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;a3(this.settings)&&(h3(this.settings.inTangents,e),h3(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;a3(this.settings)&&(g3(this.settings.inTangents,e),g3(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(q(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(q(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){q(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){q(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&xh(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){q(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ih,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,a3(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function h3(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function g3(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}m3.prototype.ValueTypeName=``,m3.prototype.TimeBufferType=Float32Array,m3.prototype.ValueBufferType=Float32Array,m3.prototype.DefaultInterpolation=rh;var _3=class extends m3{constructor(e,t,n){super(e,t,n)}};_3.prototype.ValueTypeName=`bool`,_3.prototype.ValueBufferType=Array,_3.prototype.DefaultInterpolation=nh,_3.prototype.InterpolantFactoryMethodLinear=void 0,_3.prototype.InterpolantFactoryMethodSmooth=void 0;var v3=class extends m3{constructor(e,t,n,r){super(e,t,n,r)}};v3.prototype.ValueTypeName=`color`;var y3=class extends m3{constructor(e,t,n,r){super(e,t,n,r)}};y3.prototype.ValueTypeName=`number`;var b3=class extends o3{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)hg.slerpFlat(i,0,a,c-o,a,c,s);return i}},x3=class extends m3{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new b3(this.times,this.values,this.getValueSize(),e)}};x3.prototype.ValueTypeName=`quaternion`,x3.prototype.InterpolantFactoryMethodSmooth=void 0;var S3=class extends m3{constructor(e,t,n){super(e,t,n)}};S3.prototype.ValueTypeName=`string`,S3.prototype.ValueBufferType=Array,S3.prototype.DefaultInterpolation=nh,S3.prototype.InterpolantFactoryMethodLinear=void 0,S3.prototype.InterpolantFactoryMethodSmooth=void 0;var C3=class extends m3{constructor(e,t,n,r){super(e,t,n,r)}};C3.prototype.ValueTypeName=`vector`;var w3=class extends f1{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Z(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},T3=class extends w3{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(f1.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Z(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},E3=new u_,e6=new Y,t6=new Y,n6=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mg(512,512),this.mapType=wf,this.map=null,this.mapPass=null,this.matrix=new u_,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new d2,this._frameExtents=new mg(1,1),this._viewportCount=1,this._viewports=[new a_(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;e6.setFromMatrixPosition(e.matrixWorld),t.position.copy(e6),t6.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(t6),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){E3.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(E3,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(E3)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},r6=new Y,i6=new hg,a6=new Y,o6=class extends f1{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new u_,this.projectionMatrix=new u_,this.projectionMatrixInverse=new u_,this.coordinateSystem=_h,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(r6,i6,a6),a6.x===1&&a6.y===1&&a6.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(r6,i6,a6.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(r6,i6,a6),a6.x===1&&a6.y===1&&a6.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(r6,i6,a6.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},s6=new Y,c6=new mg,l6=new mg,u6=class extends o6{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=og*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ag*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return og*2*Math.atan(Math.tan(ag*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){s6.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(s6.x,s6.y).multiplyScalar(-e/s6.z),s6.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(s6.x,s6.y).multiplyScalar(-e/s6.z)}getViewSize(e,t){return this.getViewBounds(e,c6,l6),t.subVectors(l6,c6)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ag*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},d6=class extends o6{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},f6=class extends n6{constructor(){super(new d6(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},p6=class extends w3{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(f1.DEFAULT_UP),this.updateMatrix(),this.target=new f1,this.shadow=new f6}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},m6=class extends yv{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},h6=-90,g6=1,_6=class extends f1{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new u6(h6,g6,e,t);r.layers=this.layers,this.add(r);let i=new u6(h6,g6,e,t);i.layers=this.layers,this.add(i);let a=new u6(h6,g6,e,t);a.layers=this.layers,this.add(a);let o=new u6(h6,g6,e,t);o.layers=this.layers,this.add(o);let s=new u6(h6,g6,e,t);s.layers=this.layers,this.add(s);let c=new u6(h6,g6,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},v6=class extends u6{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},y6=RegExp(`[\\[\\]\\.:\\/]`,`g`),b6=`[^\\[\\]\\.:\\/]`,x6=`((?:WC+[\\/:])*)`.replace(`WC`,b6),S6=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,b6),C6=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,b6),w6=RegExp(`^`+x6+`([^\\[\\]:\\/]+)?`+S6+C6+`$`),T6=[`material`,`materials`,`bones`,`map`],E6=[`__proto__`,`constructor`,`prototype`],eb=class{constructor(e,t,n){let r=n||tb.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},tb=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(y6,``)}static parseTrackName(e){let t=w6.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);T6.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){K(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(E6.includes(r)||E6.includes(n.objectIndex)||E6.includes(i)||E6.includes(a)){q(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){q(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){q(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){q(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){q(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){q(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){q(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){q(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){q(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){q(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){q(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){q(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};tb.Composite=eb,tb.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},tb.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},tb.prototype.GetterByBindingType=[tb.prototype._getValue_direct,tb.prototype._getValue_array,tb.prototype._getValue_arrayElement,tb.prototype._getValue_toArray],tb.prototype.SetterByBindingTypeAndVersioning=[[tb.prototype._setValue_direct,tb.prototype._setValue_direct_setNeedsUpdate,tb.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[tb.prototype._setValue_array,tb.prototype._setValue_array_setNeedsUpdate,tb.prototype._setValue_array_setMatrixWorldNeedsUpdate],[tb.prototype._setValue_arrayElement,tb.prototype._setValue_arrayElement_setNeedsUpdate,tb.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[tb.prototype._setValue_fromArray,tb.prototype._setValue_fromArray_setNeedsUpdate,tb.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function nb(e,t,n,r){let i=rb(r);switch(n){case up:return e*t;case hp:case gp:return e*t/i.components*i.byteLength;case _p:case vp:return e*t*2/i.components*i.byteLength;case dp:return e*t*3/i.components*i.byteLength;case fp:case yp:return e*t*4/i.components*i.byteLength;case bp:case xp:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Sp:case Cp:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Tp:case em:return Math.max(e,16)*Math.max(t,8)/4;case wp:case Ep:return Math.max(e,8)*Math.max(t,8)/2;case tm:case nm:case im:case am:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case rm:case om:case sm:case cm:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case lm:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case um:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case dm:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case fm:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case pm:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case mm:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case hm:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case gm:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case _m:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case vm:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ym:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case bm:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case xm:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Sm:case Cm:case wm:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Tm:case Em:return Math.ceil(e/4)*Math.ceil(t/4)*8;case eh:case th:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function rb(e){switch(e){case wf:case Tf:return{byteLength:1,components:1};case ep:case Ef:case ip:return{byteLength:2,components:1};case ap:case op:return{byteLength:2,components:4};case np:case tp:case rp:return{byteLength:4,components:1};case cp:case lp:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?K(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function ib(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ab(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var Q={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},ob=class extends s_{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new s4(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new f4(5,5,5),i=new T4({name:`CubemapFromEquirect`,uniforms:_4(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Sy(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=xf),new _6(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},sb=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new _6(1,10,null),this._boxMesh=new Sy(new f4(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=db(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ub(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=db(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ub(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function cb(e,t,n){return new ob(e,{minFilter:Cf,generateMipmaps:t,type:ip,colorSpace:dh,depthBuffer:n})}function lb(e,t,n){return new T4({name:e,uniforms:t,vertexShader:Q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function ub(e){return lb(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function db(e){return lb(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var fb=256,pb=256,mb=512,hb=class{constructor(e){this._cubeMapGenerator=new sb(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(ug(6/i),16),fb),o=Math.min(2*a,pb),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=cb(a,!1,!1),n.texture.minFilter=xf);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=gb());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ug(n),pb),mb);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=cb(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function gb(){return lb(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var $={common:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new X}},envmap:{envMap:{value:null},envMapRotation:{value:new X},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new X}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new X}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new X},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new X},normalScale:{value:new mg(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new X},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new X}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new X}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new X}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Z(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0},uvTransform:{value:new X}},sprite:{diffuse:{value:new Z(0xffffff)},opacity:{value:1},center:{value:new mg(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new X},alphaMap:{value:null},alphaMapTransform:{value:new X},alphaTest:{value:0}}},_b={basic:{uniforms:v4([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:Q.meshbasic_vert,fragmentShader:Q.meshbasic_frag},lambert:{uniforms:v4([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},envMapIntensity:{value:1}}]),vertexShader:Q.meshlambert_vert,fragmentShader:Q.meshlambert_frag},phong:{uniforms:v4([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new Z(0)},specular:{value:new Z(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Q.meshphong_vert,fragmentShader:Q.meshphong_frag},standard:{uniforms:v4([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new Z(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag},toon:{uniforms:v4([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new Z(0)}}]),vertexShader:Q.meshtoon_vert,fragmentShader:Q.meshtoon_frag},matcap:{uniforms:v4([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:Q.meshmatcap_vert,fragmentShader:Q.meshmatcap_frag},points:{uniforms:v4([$.points,$.fog]),vertexShader:Q.points_vert,fragmentShader:Q.points_frag},dashed:{uniforms:v4([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Q.linedashed_vert,fragmentShader:Q.linedashed_frag},depth:{uniforms:v4([$.common,$.displacementmap]),vertexShader:Q.depth_vert,fragmentShader:Q.depth_frag},normal:{uniforms:v4([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:Q.meshnormal_vert,fragmentShader:Q.meshnormal_frag},sprite:{uniforms:v4([$.sprite,$.fog]),vertexShader:Q.sprite_vert,fragmentShader:Q.sprite_frag},background:{uniforms:{uvTransform:{value:new X},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Q.background_vert,fragmentShader:Q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new X}},vertexShader:Q.backgroundCube_vert,fragmentShader:Q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Q.cube_vert,fragmentShader:Q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Q.equirect_vert,fragmentShader:Q.equirect_frag},distance:{uniforms:v4([$.common,$.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Q.distance_vert,fragmentShader:Q.distance_frag},shadow:{uniforms:v4([$.lights,$.fog,{color:{value:new Z(0)},opacity:{value:1}}]),vertexShader:Q.shadow_vert,fragmentShader:Q.shadow_frag}};_b.physical={uniforms:v4([_b.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new X},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new X},clearcoatNormalScale:{value:new mg(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new X},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new X},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new X},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new X},sheen:{value:0},sheenColor:{value:new Z(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new X},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new X},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new X},transmissionSamplerSize:{value:new mg},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new X},attenuationDistance:{value:0},attenuationColor:{value:new Z(0)},specularColor:{value:new Z(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new X},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new X},anisotropyVector:{value:new mg},anisotropyMap:{value:null},anisotropyMapTransform:{value:new X}}]),vertexShader:Q.meshphysical_vert,fragmentShader:Q.meshphysical_frag};var vb={r:0,b:0,g:0},yb=new u_,bb=new X;bb.set(-1,0,0,0,1,0,0,0,1);function xb(e,t,n,r,i,a){let o=new Z(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new hb(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(vb,x4(e)),n.buffers.color.setClear(vb.r,vb.g,vb.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new Sy(new f4(1,1,1),new T4({name:`BackgroundCubeMaterial`,uniforms:_4(_b.backgroundCube.uniforms),vertexShader:_b.backgroundCube.vertexShader,fragmentShader:_b.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(yb.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(bb),l.material.toneMapped=xg.getTransfer(i.colorSpace)!==ph,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Sy(new h4(2,2),new T4({name:`BackgroundMaterial`,uniforms:_4(_b.background.uniforms),vertexShader:_b.background.vertexShader,fragmentShader:_b.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=xg.getTransfer(i.colorSpace)!==ph,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function Sb(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function Cb(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function wb(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(K(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&K(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&K(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Tb(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Cv,s=new X,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Eb=256,e8=3,t8=20,n8=256,r8=16,i8=3,a8=new Y,o8=new Z,s8=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new sb(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=a8}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(o8));let h=new _6(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Eb,ug(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Eb:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=cb(e,!1,!1),n=Math.log2(e)-e8;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=cb(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=c8(),this._integrationMaterial=l8());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/r8);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-i8)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(n8*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=u8());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function c8(){return lb(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${n8}u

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
	`)}function l8(){return lb(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:r8}},`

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
	`)}function u8(){return lb(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${t8}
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
	`)}function d8(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new ob(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new s8(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new s8(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function f8(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&eg(`WebGLRenderer: `+e+` extension not supported.`),t}}}function p8(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?iv:rv)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function m8(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function h8(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:q(`WebGLInfo: Unknown draw mode:`,r)}}}}function g8(e,t,n){let r=new WeakMap,i=new a_;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new c_(h,p,m,u);g.type=rp,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new mg(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function _8(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var v8={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function y8(e,t,n,r,i,a){let o=new s_(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new yv;u.setAttribute(`position`,new av([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new av([0,2,0,0,2,0],2));let d=new E4({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Sy(u,d),p=new d6(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new s_(t,n,{type:ip,depthBuffer:!1,stencilBuffer:!1}),c=new s_(t,n,{type:ip,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new l4(t,n),a===!0&&(l.format=mp,l.type=sp)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},xg.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=v8[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var b8=new i_,x8=new l4(1,1),S8=new u4(1),C8=new c_,w8=new l_,T8=new s4,E8=[],ex=[],tx=new Float32Array(16),nx=new Float32Array(9),rx=new Float32Array(4);function ix(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=E8[i];if(a===void 0&&(a=new Float32Array(i),E8[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ax(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ox(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function sx(e,t){let n=ex[t];n===void 0&&(n=new Int32Array(t),ex[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function cx(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function lx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ax(n,t))return;e.uniform2fv(this.addr,t),ox(n,t)}}function ux(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ax(n,t))return;e.uniform3fv(this.addr,t),ox(n,t)}}function dx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ax(n,t))return;e.uniform4fv(this.addr,t),ox(n,t)}}function fx(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ax(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ox(n,t)}else{if(ax(n,r))return;rx.set(r),e.uniformMatrix2fv(this.addr,!1,rx),ox(n,r)}}function px(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ax(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ox(n,t)}else{if(ax(n,r))return;nx.set(r),e.uniformMatrix3fv(this.addr,!1,nx),ox(n,r)}}function mx(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ax(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ox(n,t)}else{if(ax(n,r))return;tx.set(r),e.uniformMatrix4fv(this.addr,!1,tx),ox(n,r)}}function hx(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function gx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ax(n,t))return;e.uniform2iv(this.addr,t),ox(n,t)}}function _x(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ax(n,t))return;e.uniform3iv(this.addr,t),ox(n,t)}}function vx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ax(n,t))return;e.uniform4iv(this.addr,t),ox(n,t)}}function yx(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function bx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ax(n,t))return;e.uniform2uiv(this.addr,t),ox(n,t)}}function xx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ax(n,t))return;e.uniform3uiv(this.addr,t),ox(n,t)}}function Sx(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ax(n,t))return;e.uniform4uiv(this.addr,t),ox(n,t)}}function Cx(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function wx(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?Cx(x8):b8,n.setTexture2D(t||a,i)}function Tx(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||w8,i)}function Ex(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?Cx(S8):T8,n.setTextureCube(t||a,i)}function e5(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||C8,i)}function t5(e){switch(e){case 5126:return cx;case 35664:return lx;case 35665:return ux;case 35666:return dx;case 35674:return fx;case 35675:return px;case 35676:return mx;case 5124:case 35670:return hx;case 35667:case 35671:return gx;case 35668:case 35672:return _x;case 35669:case 35673:return vx;case 5125:return yx;case 36294:return bx;case 36295:return xx;case 36296:return Sx;case 35678:case 36198:case 36298:case 36306:case 35682:return wx;case 35679:case 36299:case 36307:return Tx;case 35680:case 36300:case 36308:case 36293:return Ex;case 36289:case 36303:case 36311:case 36292:return e5}}function n5(e,t){e.uniform1fv(this.addr,t)}function r5(e,t){let n=ix(t,this.size,2);e.uniform2fv(this.addr,n)}function i5(e,t){let n=ix(t,this.size,3);e.uniform3fv(this.addr,n)}function a5(e,t){let n=ix(t,this.size,4);e.uniform4fv(this.addr,n)}function o5(e,t){let n=ix(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function s5(e,t){let n=ix(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function c5(e,t){let n=ix(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function l5(e,t){e.uniform1iv(this.addr,t)}function u5(e,t){e.uniform2iv(this.addr,t)}function d5(e,t){e.uniform3iv(this.addr,t)}function f5(e,t){e.uniform4iv(this.addr,t)}function p5(e,t){e.uniform1uiv(this.addr,t)}function m5(e,t){e.uniform2uiv(this.addr,t)}function h5(e,t){e.uniform3uiv(this.addr,t)}function g5(e,t){e.uniform4uiv(this.addr,t)}function _5(e,t,n){let r=this.cache,i=t.length,a=sx(n,i),o;ax(r,a)||(e.uniform1iv(this.addr,a),ox(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?Cx(x8):b8;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function v5(e,t,n){let r=this.cache,i=t.length,a=sx(n,i);ax(r,a)||(e.uniform1iv(this.addr,a),ox(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||w8,a[e])}function y5(e,t,n){let r=this.cache,i=t.length,a=sx(n,i),o;ax(r,a)||(e.uniform1iv(this.addr,a),ox(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?Cx(S8):T8;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function b5(e,t,n){let r=this.cache,i=t.length,a=sx(n,i);ax(r,a)||(e.uniform1iv(this.addr,a),ox(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||C8,a[e])}function x5(e){switch(e){case 5126:return n5;case 35664:return r5;case 35665:return i5;case 35666:return a5;case 35674:return o5;case 35675:return s5;case 35676:return c5;case 5124:case 35670:return l5;case 35667:case 35671:return u5;case 35668:case 35672:return d5;case 35669:case 35673:return f5;case 5125:return p5;case 36294:return m5;case 36295:return h5;case 36296:return g5;case 35678:case 36198:case 36298:case 36306:case 35682:return _5;case 35679:case 36299:case 36307:return v5;case 35680:case 36300:case 36308:case 36293:return y5;case 36289:case 36303:case 36311:case 36292:return b5}}var S5=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=t5(t.type)}},C5=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=x5(t.type)}},w5=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},T5=/(\w+)(\])?(\[|\.)?/g;function E5(e,t){e.seq.push(t),e.map[t.id]=t}function e7(e,t,n){let r=e.name,i=r.length;for(T5.lastIndex=0;;){let a=T5.exec(r),o=T5.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){E5(n,l===void 0?new S5(s,e,t):new C5(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new w5(s),E5(n,e)),n=e}}}var t7=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);e7(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function n7(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var r7=37297,i7=0;function a7(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var o7=new X;function s7(e){xg._getMatrix(o7,xg.workingColorSpace,e);let t=`mat3( ${o7.elements.map(e=>e.toFixed(4))} )`;switch(xg.getTransfer(e)){case fh:return[t,`LinearTransferOETF`];case ph:return[t,`sRGBTransferOETF`];default:return K(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function c7(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+a7(e.getShaderSource(t),r)}return i}var l7={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},u7=new Y;function d7(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function f7(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function p7(e){return e!==``}function m7(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function h7(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var g7=/^[ \t]*#include +<([\w\d./]+)>/gm;function _7(e){return e.replace(g7,v7)}function v7(e,t){let n=Q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return _7(n)}var y7=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function b7(e){return e.replace(y7,x7)}function x7(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function S7(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var C7={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},w7={302:`ENVMAP_MODE_REFRACTION`},T7={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function E7(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return C7[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:w7[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:T7[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(p7).join(`
`),p=d7(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(p7).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(p7).join(`
`)).length>0&&(g+=`
`)):(h=[S7(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(p7).join(`
`),g=[S7(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=l7[t];return n===void 0?(K(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Q.colorspace_pars_fragment,function(e,t){let n=s7(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(xg.getLuminanceCoefficients(u7),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${u7.x.toFixed(4)}, ${u7.y.toFixed(4)}, ${u7.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(p7).join(`
`)),o=_7(o),o=m7(o,n),o=h7(o,n),s=_7(s),s=m7(s,n),s=h7(s,n),o=b7(o),s=b7(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=n7(i,i.VERTEX_SHADER,v),x=n7(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=c7(i,b,`vertex`),n=c7(i,x,`fragment`);q(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):K(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new t7(i,m),w=f7(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,r7)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=i7++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var e9=0,t9=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new n9(e),t.set(e,n)),n}},n9=class{constructor(e){this.id=e9++,this.code=e,this.usedTimes=0}};function r9(e,t,n,r,i,a){let o=new x_,s=new t9,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&K(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=_b[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,F=!!i.map,I=!!i.matcap,ee=!!x,L=ee&&x.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,R=!!i.normalMap,z=!!i.displacementMap,ie=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,se=i.anisotropy>0,ce=i.clearcoat>0,le=i.diffuseRoughness>0,ue=i.dispersion>0,de=i.retroreflectivity>0,fe=i.iridescence>0,pe=i.sheen>0,me=i.transmission>0,he=se&&!!i.anisotropyMap,ge=ce&&!!i.clearcoatMap,_e=ce&&!!i.clearcoatNormalMap,ve=ce&&!!i.clearcoatRoughnessMap,B=le&&!!i.diffuseRoughnessMap,ye=fe&&!!i.iridescenceMap,be=fe&&!!i.iridescenceThicknessMap,xe=pe&&!!i.sheenColorMap,V=pe&&!!i.sheenRoughnessMap,Se=!!i.specularMap,H=!!i.specularColorMap,U=!!i.specularIntensityMap,Ce=me&&!!i.transmissionMap,we=me&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,et=i.alphaTest>0,tt=!!i.alphaHash,nt=!!i.extensions,rt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(rt=e.toneMapping);let it=L?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,at={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:xg.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:I,envMap:ee,envMapMode:ee&&x.mapping,envMapPMREM:L,envMapMaxLod:L?it.length-1:null,envMapSize:L?it[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:R,displacementMap:z,emissiveMap:ie,normalMapObjectSpace:R&&i.normalMapType===1,normalMapTangentSpace:R&&i.normalMapType===0,packedNormalMap:R&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ae,roughnessMap:oe,anisotropy:se,anisotropyMap:he,clearcoat:ce,clearcoatMap:ge,clearcoatNormalMap:_e,clearcoatRoughnessMap:ve,diffuseRoughness:le,diffuseRoughnessMap:B,dispersion:ue,retroreflection:de,iridescence:fe,iridescenceMap:ye,iridescenceThicknessMap:be,sheen:pe,sheenColorMap:xe,sheenRoughnessMap:V,specularMap:Se,specularColorMap:H,specularIntensityMap:U,transmission:me,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:et,alphaHash:tt,combine:i.combine,mapUv:F&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:R&&p(i.normalMap.channel),displacementMapUv:z&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:he&&p(i.anisotropyMap.channel),clearcoatMapUv:ge&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:_e&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:B&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ye&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:be&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:xe&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:V&&p(i.sheenRoughnessMap.channel),specularMapUv:Se&&p(i.specularMap.channel),specularColorMapUv:H&&p(i.specularColorMap.channel),specularIntensityMapUv:U&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(R||se),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(F||Ee),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&R===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:rt,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&xg.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&xg.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:nt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(nt&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return at.vertexUv1s=c.has(1),at.vertexUv2s=c.has(2),at.vertexUv3s=c.has(3),c.clear(),at},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=_b[t];n=S4.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new E7(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function i9(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function a9(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function o9(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function s9(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||a9),r.length>1&&r.sort(t||o9),i.length>1&&i.sort(t||o9)}}}function c9(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new s9,e.set(t,[i])):n>=r.length?(i=new s9,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function l9(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new Y,color:new Z};break;case`SpotLight`:n={position:new Y,direction:new Y,color:new Z,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Y,color:new Z,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Y,skyColor:new Z,groundColor:new Z};break;case`RectAreaLight`:n={color:new Z,position:new Y,halfWidth:new Y,halfHeight:new Y}}return e[t.id]=n,n}}}function u9(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mg};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mg,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var d9=0;function f9(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function p9(e){let t=new l9,n=u9(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new Y,a=new u_,o=new u_;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(f9);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=$.LTC_FLOAT_1,r.rectAreaLTC2=$.LTC_FLOAT_2):(r.rectAreaLTC1=$.LTC_HALF_1,r.rectAreaLTC2=$.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=d9++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function m9(e){let t=new p9(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function h9(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new m9(e),t.set(n,[a])):r>=i.length?(a=new m9(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var g9=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_9=`uniform sampler2D shadow_pass;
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
}`,v9=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],y9=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],b9=new u_,x9=new Y,S9=new Y;function C9(e,t,n){let r=new d2,i=new mg,a=new mg,o=new a_,s=new n3,c=new r3,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new T4({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mg},radius:{value:4}},vertexShader:g9,fragmentShader:_9}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new yv;m.setAttribute(`position`,new nv(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Sy(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(K(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){K(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){K(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new s_(i.x,i.y,{format:_p,type:ip,minFilter:xf,magFilter:xf,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new l4(i.x,i.y,rp),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=pp,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vf,d.map.depthTexture.magFilter=vf}else l.isPointLight?(d.map=new ob(i.x),d.map.depthTexture=new u4(i.x,np)):(d.map=new s_(i.x,i.y),d.map.depthTexture=new l4(i.x,i.y,np)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=pp,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=xf,d.map.depthTexture.magFilter=xf):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vf,d.map.depthTexture.magFilter=vf);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),x9.setFromMatrixPosition(l.matrixWorld),e.position.copy(x9),S9.copy(e.position),S9.add(v9[t]),e.up.copy(y9[t]),e.lookAt(S9),e.updateMatrixWorld(),n.makeTranslation(-x9.x,-x9.y,-x9.z),b9.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(b9,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new s_(i.x,i.y,{format:_p,type:ip}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function w9(e,t){let n=new function(){let t=!1,n=new a_,r=null,i=new a_(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?re(e.DEPTH_TEST):R(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ng[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?re(e.STENCIL_TEST):R(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Z(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),I=e.getParameter(e.VIEWPORT),ee=new a_().fromArray(F),L=new a_().fromArray(I);function te(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ne={};ne[e.TEXTURE_2D]=te(e.TEXTURE_2D,e.TEXTURE_2D,1),ne[e.TEXTURE_CUBE_MAP]=te(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[e.TEXTURE_2D_ARRAY]=te(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ne[e.TEXTURE_3D]=te(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),re(e.DEPTH_TEST),r.setFunc(3),oe(!1),se(1),re(e.CULL_FACE),ae(0);function re(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function R(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let z={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};z[103]=e.MIN,z[104]=e.MAX;let ie={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ae(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(R(e.BLEND),p=!1);else if(p===!1&&(re(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:q(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:q(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:q(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:q(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(z[n],z[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ie[r],ie[i],ie[o],ie[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function oe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function se(t){t===0?R(e.CULL_FACE):(re(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function ce(t,n,i){t?(re(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):R(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:re,disable:R,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ae,setMaterial:function(t,a){t.side===2?R(e.CULL_FACE):re(e.CULL_FACE);let o=t.side===1;a&&(o=!o),oe(o),t.blending===1&&t.transparent===!1?ae(0):ae(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ce(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?re(e.SAMPLE_ALPHA_TO_COVERAGE):R(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:oe,setCullFace:se,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:ce,setScissorTest:function(t){t?re(e.SCISSOR_TEST):R(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ne[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},scissor:function(t){ee.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ee.copy(t))},viewport:function(t){L.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),L.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Z(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ee.set(0,0,e.canvas.width,e.canvas.height),L.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function T9(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new mg,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Sh(`canvas`)}function v(e,t,n){let r=1,i=he(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),K(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&K(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];K(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||K(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?fh:xg.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,K(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)K(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)K(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ae(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let L={[hf]:e.REPEAT,[gf]:e.CLAMP_TO_EDGE,[_f]:e.MIRRORED_REPEAT},te={[vf]:e.NEAREST,[yf]:e.NEAREST_MIPMAP_NEAREST,[bf]:e.NEAREST_MIPMAP_LINEAR,[xf]:e.LINEAR,[Sf]:e.LINEAR_MIPMAP_NEAREST,[Cf]:e.LINEAR_MIPMAP_LINEAR},ne={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function re(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&eg(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=vf,s=s!==1003&&s!==1006&&a.mipmaps.length>0?yf:vf),e.texParameteri(n,e.TEXTURE_WRAP_S,L[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,L[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,L[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,te[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,te[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ne[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function R(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function z(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ie(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=z(n.start,r.width,4),c=z(t.start,r.width,4);n.start<=i+1&&a===c&&z(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ae(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=R(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=xg.getPrimaries(xg.workingColorSpace),r=o.colorSpace===``?null:xg.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=me(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);re(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===mp,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&ie(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=nb(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=nb(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=he(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=he(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,o,s){if(o.image.length!==6)return;let c=R(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=xg.getPrimaries(xg.workingColorSpace),r=o.colorSpace===``?null:xg.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=me(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(re(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===mp,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=he(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function se(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,fe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function ce(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function le(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=fe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ue(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)le(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?le(i.__webglFramebuffer[0],t,0):le(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),ce(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),ce(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let de=[];function fe(e){return Math.min(i.maxSamples,e.samples)}function pe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(xg.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&K(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):q(`WebGLTextures: Unsupported texture color space:`,n)),t}function he(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&K(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&se(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ue(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&pe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=fe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),ce(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),re(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)se(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),re(c,a),se(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),re(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)se(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else se(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ue(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(pe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(de.length=0,de.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&de.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,de))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ue,this.setupFrameBufferTexture=se,this.useMultisampledRTT=pe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function E9(e,t){return{convert:function(n,r=``){let i,a=xg.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var eS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,tS=`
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

}`,nS=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new d4(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new T4({vertexShader:eS,fragmentShader:tS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Sy(new h4(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},rS=class extends rg{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new nS,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new mg,C=null,w=null,T=new u6;T.viewport=new a_;let E=new u6;E.viewport=new a_;let D=[T,E],O=new v6,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new h1,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new h1,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new h1,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&K(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&K(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?mp:pp,a=_.stencil?sp:np);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new s_(d.textureWidth,d.textureHeight,{format:fp,type:wf,depthTexture:new l4(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new s_(f.framebufferWidth,f.framebufferHeight,{format:fp,type:wf,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ee.setContext(r),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=og*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null,ee=new ib;ee.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new u6,o.layers.enable(n),o.viewport=new a_,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new d4,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},iS=new u_,aS=new X;aS.set(-1,0,0,0,1,0,0,0,1);function oS(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(iS.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(aS),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,x4(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function sS(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?K(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):K(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var cS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),lS=null;function uS(){return lS===null&&(lS=new Ty(cS,16,16,_p,ip),lS.name=`DFG_LUT`,lS.minFilter=xf,lS.magFilter=xf,lS.wrapS=gf,lS.wrapT=gf,lS.generateMipmaps=!1,lS.needsUpdate=!0),lS}var dS=class{constructor(e={}){let{canvas:t=Ch(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=wf}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([yp,vp,gp]),g=new Set([wf,np,ep,sp,ap,op]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=uh;let j=0,M=0,N=null,P=-1,F=null,I=new a_,ee=new a_,L=null,te=new Z(0),ne=0,re=t.width,R=t.height,z=1,ie=null,ae=null,oe=new a_(0,0,re,R),se=new a_(0,0,re,R),ce=!1,le=new d2,ue=new p2,de=!1,fe=!1,pe=new u_,me=new Y,he=new a_,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_e=!1;function ve(){return N===null?z:1}let B=n;function ye(e,n){return t.getContext(e,n)}let be,xe,V,Se,H,U,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,ht,!1),t.addEventListener(`webglcontextrestored`,gt,!1),t.addEventListener(`webglcontextcreationerror`,_t,!1),B===null){let t=`webgl2`;if((B=ye(t,e))===null)throw ye(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}pt()}catch(e){throw t.removeEventListener(`webglcontextlost`,ht,!1),t.removeEventListener(`webglcontextrestored`,gt,!1),t.removeEventListener(`webglcontextcreationerror`,_t,!1),q(`WebGLRenderer: `+e.message),e}function pt(){be=new f8(B),be.init(),ut=new E9(B,be),xe=new wb(B,be,e,ut),V=new w9(B,be),xe.reversedDepthBuffer&&d&&V.buffers.depth.setReversed(!0),O=B.createFramebuffer(),k=B.createFramebuffer(),A=B.createFramebuffer(),Se=new h8(B),H=new i9,U=new T9(B,be,V,H,xe,ut,Se),Ce=new d8(T),we=new ab(B),dt=new Sb(B,we),Te=new p8(B,we,Se,dt),Ee=new _8(B,Te,we,dt,Se),st=new g8(B,xe,U),it=new Tb(H),et=new r9(T,Ce,be,xe,dt,it),tt=new oS(T,H),nt=new c9,rt=new h9(be),ot=new xb(T,Ce,V,Ee,p,s),at=new C9(T,Ee,xe),ft=new sS(B,Se,xe,V),ct=new Cb(B,be,Se),lt=new m8(B,be,Se),Se.programs=et.programs,T.capabilities=xe,T.extensions=be,T.properties=H,T.renderLists=nt,T.shadowMap=at,T.state=V,T.info=Se}m!==1009&&(w=new y8(m,t.width,t.height,o,r,i));let mt=new rS(T,B);this.xr=mt,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let e=be.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=be.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(e){e!==void 0&&e!==z&&(z=e,this.setSize(re,R,!1))},this.getSize=function(e){return e.set(re,R)},this.setSize=function(e,n,r=!0){mt.isPresenting?K(`WebGLRenderer: Can't change size while VR device is presenting.`):(re=e,R=n,t.width=Math.floor(e*z),t.height=Math.floor(n*z),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(re*z,R*z).floor()},this.setDrawingBufferSize=function(e,n,r){re=e,R=n,z=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)q(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){K(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(oe)},this.setViewport=function(e,t,n,r){e.isVector4?oe.set(e.x,e.y,e.z,e.w):oe.set(e,t,n,r),V.viewport(I.copy(oe).multiplyScalar(ve()).round())},this.getScissor=function(e){return e.copy(se)},this.setScissor=function(e,t,n,r){e.isVector4?se.set(e.x,e.y,e.z,e.w):se.set(e,t,n,r),V.scissor(ee.copy(se).multiplyScalar(ve()).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(e){V.setScissorTest(ce=e)},this.setOpaqueSort=function(e){ie=e},this.setTransparentSort=function(e){ae=e},this.getClearColor=function(e){return e.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor(...arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=ot.getClearColor(),r=ot.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,B.clearBufferuiv(B.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,B.clearBufferiv(B.COLOR,0,v))}else r|=B.COLOR_BUFFER_BIT}t&&(r|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&B.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ht,!1),t.removeEventListener(`webglcontextrestored`,gt,!1),t.removeEventListener(`webglcontextcreationerror`,_t,!1),w!==null&&w.dispose(),ot.dispose(),nt.dispose(),rt.dispose(),U.dispose(),H.dispose(),Ce.dispose(),Ee.dispose(),Te.dispose(),dt.dispose(),ft.dispose(),et.dispose(),mt.dispose(),mt.removeEventListener(`sessionstart`,xt),mt.removeEventListener(`sessionend`,St),Ct.stop()};function ht(e){e.preventDefault(),Th(`WebGLRenderer: Context Lost.`),E=!0}function gt(){Th(`WebGLRenderer: Context Restored.`),E=!1;let e=Se.autoReset,t=at.enabled,n=at.autoUpdate,r=at.needsUpdate,i=at.type;pt(),Se.autoReset=e,at.enabled=t,at.autoUpdate=n,at.needsUpdate=r,at.type=i}function _t(e){q(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function vt(e){let t=e.target;t.removeEventListener(`dispose`,vt),function(e){(function(e){let t=H.get(e).programs;t!==void 0&&(t.forEach(function(e){et.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&et.releaseShaderCache(e)})(e),H.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ge);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=cn(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Te.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;dt.setup(i,r,s,n,c);let h,g=ct;if(c!==null&&(h=we.get(c),(g=lt).setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*ve()),g.setMode(B.LINES)):g.setMode(B.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*ve()),i.isLineSegments?g.setMode(B.LINES):i.isLineLoop?g.setMode(B.LINE_LOOP):g.setMode(B.LINE_STRIP)}else i.isPoints?g.setMode(B.POINTS):i.isSprite&&g.setMode(B.TRIANGLES);if(i.isBatchedMesh){if(be.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?we.get(c).bytesPerElement:1,o=H.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(B,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function yt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),de===!0&&it.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,rn(e,t,r),e.side=0,e.needsUpdate=!0,rn(e,t,r),e.side=2):rn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=rt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),fe=this.localClippingEnabled,(de=it.init(this.clippingPlanes,fe))===!0&&it.setGlobalState(this.clippingPlanes,t),D!==null&&at.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];yt(o,n,t,e),r.add(o)}else yt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=H.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}be.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let bt=null;function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new ib;Ct.setAnimationLoop(function(e){bt&&bt(e)}),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){bt=e,mt.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},mt.addEventListener(`sessionstart`,xt),mt.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){q(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=mt.enabled===!0&&mt.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(t),t=mt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=rt.get(e,C.length),x.init(t),x.state.textureUnits=U.getTextureUnits(),C.push(x),pe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ue.setFromArrayCamera(t):le.setFromProjectionMatrix(pe,_h,t.reversedDepth),fe=this.localClippingEnabled,de=it.init(this.clippingPlanes,fe),b=nt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,mt.enabled===!0&&mt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,T.sortObjects)}wt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ie,ae),(_e=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1)&&ot.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),de===!0&&it.beginShadows();let i=x.state.shadowsArray;if(at.render(i,e,t),de===!0&&it.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Et(n,r,e,i[t]);_e&&ot.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Tt(b,e,n,n.viewport)}}else r.length>0&&Et(n,r,e,t),_e&&ot.render(e),Tt(b,e,t)}N!==null&&M===0&&(U.updateMultisampleRenderTarget(N),U.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),dt.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],U.setTextureUnits(x.state.textureUnits),de===!0&&it.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ue:le;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&he.setFromMatrixPosition(e.matrixWorld).applyMatrix4(pe);let i=Ee.update(e),a=e.material;a.visible&&b.push(e,i,a,n,he.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ue:le;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ee.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),he.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),he.copy(e.boundingSphere.center)),he.applyMatrix4(e.matrixWorld).applyMatrix4(pe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,he.z,s,t)}}else a.visible&&b.push(e,i,a,n,he.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),de===!0&&it.setGlobalState(T.clippingPlanes,n),r&&V.viewport(I.copy(r)),i.length>0&&en(i,t,n),a.length>0&&en(a,t,n),o.length>0&&en(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function Et(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=be.has(`EXT_color_buffer_half_float`)||be.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new s_(1,1,{generateMipmaps:!0,type:e?ip:wf,minFilter:Cf,samples:Math.max(4,xe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xg.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(te),(ne=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),_e&&ot.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),de===!0&&it.setGlobalState(T.clippingPlanes,r),en(e,n,r),U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a),be.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,tn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(te,ne),d!==void 0&&(r.viewport=d),T.toneMapping=u}function en(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&tn(o,t,n,s,l,c)}}function tn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function nn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function rn(e,t,n){t.isScene!==!0&&(t=ge);let r=H.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=et.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=et.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ce.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,vt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return sn(e,s),d}else s.uniforms=et.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=et.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=it.uniform),sn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=nn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function an(e,t,n,r,i){let a=H.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=rn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function on(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=t7.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function sn(e,t){let n=H.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function cn(e,t,n,r,i){t.isScene!==!0&&(t=ge),U.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:xg.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ce.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=H.get(r),b=x.state.lights;if(de===!0&&(fe===!0||e!==F)){let t=e===F&&r.id===P;it.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==it.numPlanes||v.numIntersection!==it.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===nn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?an(r,t,i,s,h):rn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(V.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(B,`projectionMatrix`,e.projectionMatrix),A.setValue(B,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(B,me.setFromMatrixPosition(e.matrixWorld)),xe.logarithmicDepthBuffer&&A.setValue(B,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(B,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(B,`sunShadowMap`,b.state.sunShadowMap,U),b.state.directionalShadowMap.length>0&&A.setValue(B,`directionalShadowMap`,b.state.directionalShadowMap,U),b.state.spotShadowMap.length>0&&A.setValue(B,`spotShadowMap`,b.state.spotShadowMap,U),b.state.pointShadowMap.length>0&&A.setValue(B,`pointShadowMap`,b.state.pointShadowMap,U)),i.isSkinnedMesh){A.setOptional(B,i,`bindMatrix`),A.setOptional(B,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(B,`boneTexture`,e.boneTexture,U))}i.isBatchedMesh&&(A.setOptional(B,i,`batchingTexture`),A.setValue(B,`batchingTexture`,i._matricesTexture,U),A.setOptional(B,i,`batchingIdTexture`),A.setValue(B,`batchingIdTexture`,i._indirectTexture,U),A.setOptional(B,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(B,`batchingColorTexture`,i._colorsTexture,U));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&st.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(B,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=uS()),O){if(A.setValue(B,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&ln(j,k),a&&r.fog===!0&&tt.refreshFogUniforms(j,a),tt.refreshMaterialUniforms(j,r,z,R,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}t7.upload(B,on(v),j,U)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(t7.upload(B,on(v),j,U),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(B,`center`,i.center),A.setValue(B,`modelViewMatrix`,i.modelViewMatrix),A.setValue(B,`normalMatrix`,i.normalMatrix),A.setValue(B,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ft.update(n,w),ft.bind(n,w)}}return w}function ln(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=H.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),H.get(e.texture).__webglTexture=t,H.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=H.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=H.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(B.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),L=e.scissorTest,V.viewport(I),V.scissor(ee),V.setScissorTest(L),P=-1;return}if(o.__webglFramebuffer===void 0)U.setupRenderTarget(e);else if(o.__hasExternalTextures)U.rebindTextures(e,H.get(e.texture).__webglTexture,H.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&H.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);U.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=H.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&U.useMultisampledRTT(e)===!1?H.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),L=e.scissorTest}else I.copy(oe).multiplyScalar(z).round(),ee.copy(se).multiplyScalar(z).round(),L=ce;if(n!==0&&(r=O),V.bindFramebuffer(B.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(I),V.scissor(ee),V.setScissorTest(L),i){let r=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=H.get(e.textures[t]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=H.get(e.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,t.__webglTexture,n)}P=-1};function un(e){let t=H.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=xe.textureFormatReadable(e.format),t.__typeReadable=xe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let u=un(o);if(u.__formatReadable===!1){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&B.readPixels(t,n,r,i,ut.convert(c),ut.convert(l),a)}finally{V.bindFramebuffer(B.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=V.getBoundFramebuffer(B.READ_FRAMEBUFFER);V.bindFramebuffer(B.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+s);let f=un(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.bufferData(B.PIXEL_PACK_BUFFER,a.byteLength,B.STREAM_READ),B.readPixels(t,n,r,i,ut.convert(u),ut.convert(d),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),V.bindFramebuffer(B.READ_FRAMEBUFFER,o);let m=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await tg(B,m,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,p),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,a),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(p),B.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;U.setTexture2D(e,0),V.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ut.convert(t.format),_=ut.convert(t.type),v;t.isData3DTexture?(U.setTexture3D(t,0),v=B.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(U.setTexture2DArray(t,0),v=B.TEXTURE_2D_ARRAY):(U.setTexture2D(t,0),v=B.TEXTURE_2D),V.activeTexture(B.TEXTURE0),V.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(B.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(B.UNPACK_ROW_LENGTH),b=V.getParameter(B.UNPACK_IMAGE_HEIGHT),x=V.getParameter(B.UNPACK_SKIP_PIXELS),S=V.getParameter(B.UNPACK_SKIP_ROWS),C=V.getParameter(B.UNPACK_SKIP_IMAGES);V.pixelStorei(B.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(B.UNPACK_SKIP_PIXELS,l),V.pixelStorei(B.UNPACK_SKIP_ROWS,u),V.pixelStorei(B.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=H.get(e),r=H.get(t),h=H.get(n.__renderTarget),g=H.get(r.__renderTarget);V.bindFramebuffer(B.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(e).__webglTexture,i,d+n),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,H.get(t).__webglTexture,a,m+n)),B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.DEPTH_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||H.has(e)){let n=H.get(e),r=H.get(t);V.bindFramebuffer(B.READ_FRAMEBUFFER,k),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,n.__webglTexture,i),T?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,r.__webglTexture,a),i===0?T?B.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):B.copyTexSubImage2D(v,a,f,p,l,u,o,s):B.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,B.COLOR_BUFFER_BIT,B.NEAREST);V.bindFramebuffer(B.READ_FRAMEBUFFER,null),V.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?B.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):B.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):B.texSubImage2D(B.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(B.UNPACK_ROW_LENGTH,y),V.pixelStorei(B.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(B.UNPACK_SKIP_PIXELS,x),V.pixelStorei(B.UNPACK_SKIP_ROWS,S),V.pixelStorei(B.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&B.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){H.get(e).__webglFramebuffer===void 0&&U.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?U.setTextureCube(e,0):e.isData3DTexture?U.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?U.setTexture2DArray(e,0):U.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,V.reset(),dt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return _h}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=xg._getDrawingBufferColorSpace(e),t.unpackColorSpace=xg._getUnpackColorSpace()}};function fS(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new yv;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=pS(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=pS(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function pS(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?rp:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new nv(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function mS(e){let t=(e,t,n,r)=>{let i=new m4(e,t,8,1,!0).rotateZ(Math.PI/2).translate(-t/2,2.8,n),a=i.attributes.position.count;return i.setAttribute(`color`,new nv(new Float32Array(Array.from({length:a},()=>r).flat()),3))},n=fS([-6,6].flatMap(e=>[t(1.3,16,e,[1,.26,.01]),t(.7,9,e,[1,.88,.45])])),r=new iy({vertexColors:!0,transparent:!0,blending:2,depthWrite:!1,fog:!1,toneMapped:!1}),i=new Sy(n,r);return i.position.x=-e/2+.5,i.visible=!1,i.renderOrder=2,{mesh:i,update(e){i.visible=!!e,e&&(i.scale.x=.8+Math.random()*.7)},dispose(){n.dispose(),r.dispose()}}}var hS=Uint16Array.from({length:256},(e,t)=>Math.round((t/255)**2.2*65535)),gS={none:0,lemans:1,centre:2,offset:3,side:4,full:5,bee:6},_S=new Y(.05,.07,.12),vS=new Y(.93,.93,.93),yS=e=>e**2.2,bS=`
uniform vec4 stripe; uniform vec3 stripeColor, pinColor, carSize; varying vec3 onCar, facing;
float band(float v, float a, float b) { float w = fwidth(v) * 0.75 + 0.02; return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
float pins(float v, float a, float b) { float p = 0.32; return band(v, a - p * 1.7, a - p * 0.5) + band(v, b + p * 0.5, b + p * 1.7); }
vec2 stripes() {
  int s = int(stripe.x + 0.5); float W = stripe.y, g = stripe.z, L = carSize.x, across = carSize.y, H = carSize.z, az = abs(onCar.z);
  vec2 m = vec2(0.0); bool top = facing.y > -0.35 && abs(facing.z) < 0.8, side = abs(facing.z) > 0.45;
  if (top && (s == 1 || s == 5)) { m.x = band(az, g, g + W); m.y = pins(az, g, g + W); }
  if (top && s == 2) { m.x = band(az, -1.0, W * 0.8); m.y = band(az, W * 0.8 + 0.16, W * 0.8 + 0.7); }
  if (top && s == 3) { float z = abs(onCar.z - across * 0.17); m.x = band(z, -1.0, W * 0.6); m.y = band(z, W * 0.6 + 0.16, W * 0.6 + 0.7); }
  if (side && (s == 4 || s == 5)) { float y0 = H * 0.25, y1 = y0 + W * 0.5, x = onCar.x / L, k = step(-0.43, x) * step(x, 0.39);
    m.x = max(m.x, band(onCar.y, y0, y1) * k); m.y = max(m.y, pins(onCar.y, y0, y1) * k); }
  if (s == 6 && onCar.y > H * 0.22) { float a = L * 0.29; m.x = band(onCar.x, a, a + W * 1.3); m.y = pins(onCar.x, a, a + W * 1.3); }
  return clamp(m, 0.0, 1.0);
}`,xS=`#include <color_fragment>
if (stripe.x > 0.5) { vec2 m = stripes(); diffuseColor.rgb = mix(diffuseColor.rgb, stripeColor, m.x); if (stripe.w > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, pinColor, m.y * (1.0 - m.x)); }`,SS=`#include <normal_fragment_begin>
if (dot(normal, vViewPosition) < 0.0) { normal = -normal; nonPerturbedNormal = normal; }`,CS=`diffuseColor.a = 0.22 + 0.55 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
#include <opaque_fragment>`;function wS(e){let t={envMap:e,envMapIntensity:.7,side:2},n=(e,n,r,i)=>{let a=new e({...t,...n});return a.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,SS),i?.(e)},a.customProgramCacheKey=()=>r,a},r={roughness:.6,specularIntensity:.25,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.4},i={stripe:{value:new a_},stripeColor:{value:new Z},pinColor:{value:new Y},carSize:{value:new Y(52,22,14)},onCarFrom:{value:new a_(0,0,0,1)}},a=n(t3,r,`car-stripes`,e=>{Object.assign(e.uniforms,i),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform vec4 onCarFrom; varying vec3 onCar, facing;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
onCar = position * onCarFrom.w + onCarFrom.xyz; facing = normal;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>${bS}`).replace(`#include <color_fragment>`,xS)}),o={color:new Z(.004,.006,.01),roughness:.05,envMapIntensity:1},s=new iy({vertexColors:!0,side:2}),c={0:n(e3,{vertexColors:!0,roughness:.6,envMapIntensity:.45},`car`),1:a,2:new iy({vertexColors:!0,side:2}),3:s,4:n(t3,o,`car`),10:n(t3,{vertexColors:!0,roughness:.32,metalness:.5,ior:2,envMapIntensity:1.4},`car`),trim:n(t3,r,`car`),rim:n(t3,r,`car`),clear:n(t3,{...o,ior:2.3,envMapIntensity:1.5,transparent:!0,depthWrite:!1},`car-window`,e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,CS)})};return{...c,dress({paint:e,finish:t,look:n,size:r,body:o}){let{stripe:s,stripeColor:l,pinColor:u,carSize:d,onCarFrom:f}=i,p=Math.max(r.wid,6);for(let t of[a,c.trim])t.color.set(e);c.rim.color.set(t||e),s.value.set(gS[n.stripe]||0,p*.12*n.sW,p*.045*n.sW,+!!n.pin),l.value.set(n.sCol);let[m,h,g]=[1,3,5].map(e=>parseInt(n.sCol.slice(e,e+2),16)/255),_=m*.3+h*.59+g*.11>.5?_S:vS;u.value.set(yS(_.x),yS(_.y),yS(_.z)),d.value.set(r.len,p,r.h),f.value.set(...o.c,o.sc)},dispose(){for(let e of Object.values(c))e.dispose()},setBrake:e=>s.color.setScalar(yS(e?1.65:.45)),setEnv(e){for(let t of Object.values(c))`envMap`in t&&!t.isMeshBasicMaterial&&(t.envMap=e)}}}function TS(e,t){let{v:n,t:r}=t,i=new Int16Array(e,t.pos,n*3),a=new Uint32Array(e,t.idx,r*3),o=new Uint8Array(e,t.mat,n);if(a.some(e=>e>=n))throw Error(`Corrupt mesh: ${t.name}`);let s=new Map;for(let e=0;e<r;e++){let t=o[a[e*3]];s.has(t)||s.set(t,[]),s.get(t).push(e)}let c=n>65535?new Uint32Array(r*3):new Uint16Array(r*3),l=new yv,u=[],d=0;for(let[e,t]of s){l.addGroup(d,t.length*3,u.length),u.push(e);for(let e of t)c.set(a.subarray(e*3,e*3+3),d),d+=3}return l.setAttribute(`position`,new nv(i,3)),l.setAttribute(`normal`,new nv(new Int8Array(e,t.nor,n*3),3,!0)),l.setAttribute(`color`,new nv(Uint16Array.from(new Uint8Array(e,t.col,n*3),e=>hS[e]),3,!0)),l.setIndex(new nv(c,1)),{geometry:l,materials:u}}function ES(e,t){return e.scale.setScalar(t.sc),e.position.set(...t.c),e}function eC({geometry:e},t,n=1){let r=e.getAttribute(`position`).array,i=e.getIndex().array,a=n/t.sc,o=new Map,s=e=>(Math.round(r[e*3]/a)+512)*1048576+(Math.round(r[e*3+1]/a)+512)*1024+Math.round(r[e*3+2]/a)+512,c=Array.from({length:r.length/3},(e,t)=>{let n=s(t);return o.has(n)||o.set(n,t),o.get(n)}),l=[],u=new Set;for(let e=0;e<i.length;e+=3){let[t,n,r]=[c[i[e]],c[i[e+1]],c[i[e+2]]];if(t===n||n===r||t===r)continue;let a=[t,n,r].sort((e,t)=>e-t).join();u.has(a)||(u.add(a),l.push(t,n,r))}let d=new yv;return d.setAttribute(`position`,e.getAttribute(`position`)),d.setIndex(l),d}function tC(e,t=()=>[0,0,0]){let n=e.reduce((e,t)=>e+t.mat.length,0),r=new Float32Array(n*3),i=new Int8Array(n*3),a=new Uint16Array(n*3),o=new Uint8Array(n),s=[],c=0;for(let n of e){let e=t(n);n.pos.forEach((t,i)=>{r[c*3+i]=t*n.sc+n.c[i%3]+e[i%3]}),n.col.forEach((e,t)=>{a[c*3+t]=hS[e]}),i.set(n.nor,c*3),o.set(n.mat,c);for(let e of n.idx)s.push(c+e);c+=n.mat.length}let l=new yv;return l.setAttribute(`position`,new nv(r,3)),l.setAttribute(`normal`,new nv(i,3,!0)),l.setAttribute(`color`,new nv(a,3,!0)),l.setAttribute(`kind`,new nv(o,1)),l.setIndex(s),l}var nC=({meta:e,buffer:t})=>Object.fromEntries(e.parts.map(e=>[e.name,tC([il(t,e)])])),rC=({meta:e,buffer:t})=>tC(e.parts.filter(e=>e.name!==`far`).map(e=>il(t,e)),t=>{let n=t.name===`body`?void 0:e.wheels[+t.name.slice(5)];return n?[n.x,n.y,n.z]:[0,0,0]});function iC(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n[0]-e[0],s=n[1]-e[1],c=n[2]-e[2],l=i*c-a*s,u=a*o-r*c,d=r*s-i*o,f=Math.hypot(l,u,d)||1;return[l/f,u/f,d/f]}var aC=class{constructor(e){this.a=[],this.rec=e}v(e,t,n,r,i,a){this.a.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2],i||0,a||0,r)}tri(e,t,n,r,i,a=iC(e,t,n)){this.v(e,a,r,i),this.v(t,a,r,i),this.v(n,a,r,i)}quad(e,t,n,r,i,a,o=iC(e,t,n),s){let c=s||[0,0,1,1];this.v(e,o,i,a,c[0],c[1]),this.v(t,o,i,a,c[2],c[1]),this.v(n,o,i,a,c[2],c[3]),this.v(e,o,i,a,c[0],c[1]),this.v(n,o,i,a,c[2],c[3]),this.v(r,o,i,a,c[0],c[3])}box(e,t,n,r,i,a,o,s,c=0){let l=this.rec;l&&!l.off&&t-i/2<3.5&&i>=3&&r>=.8&&a>=.8&&l.b.push([e,n,r/2,a/2,c]);let u=Math.cos(c),d=Math.sin(c),f=r/2,p=i/2,m=a/2,h=(r,i,a)=>[e+r*u+a*d,t+i,n-r*d+a*u],g=(e,t,n)=>[e*u+n*d,t,-e*d+n*u],_=(e,t,n,r,i)=>this.quad(h(...e),h(...t),h(...n),h(...r),o,s,g(...i));_([-f,-p,m],[f,-p,m],[f,p,m],[-f,p,m],[0,0,1]),_([f,-p,-m],[-f,-p,-m],[-f,p,-m],[f,p,-m],[0,0,-1]),_([f,-p,m],[f,-p,-m],[f,p,-m],[f,p,m],[1,0,0]),_([-f,-p,-m],[-f,-p,m],[-f,p,m],[-f,p,-m],[-1,0,0]),_([-f,p,m],[f,p,m],[f,p,-m],[-f,p,-m],[0,1,0]),_([-f,-p,-m],[f,-p,-m],[f,-p,m],[-f,-p,m],[0,-1,0])}lathe(e,t,n,r,i=0,a=0,o=0){for(let s=0;s<e.length-1;s++){let c=e[s][0],l=e[s][1],u=e[s+1][0],d=e[s+1][1],f=d-l,p=-(u-c),m=Math.hypot(f,p)||1;for(let e=0;e<t;e++){let s=e/t*6.28319,h=(e+1)/t*6.28319,g=Math.cos(s),_=Math.sin(s),v=Math.cos(h),y=Math.sin(h),b=[i+c*g,a+l,o+c*_],x=[i+c*v,a+l,o+c*y],S=[i+u*v,a+d,o+u*y],C=[i+u*g,a+d,o+u*_],w=[f/m*g,p/m,f/m*_],T=[f/m*v,p/m,f/m*y];c>0&&(this.v(b,w,n,r),this.v(x,T,n,r),this.v(S,T,n,r)),u>0&&(this.v(b,w,n,r),this.v(S,T,n,r),this.v(C,w,n,r))}}}cyl(e,t,n,r,i,a,o,s){let c=this.rec;c&&!c.off&&t<1&&i>=3&&r>=.5&&c.c.push([e,n,Math.max(r,2.5)]),this.lathe([[0,0],[r,0],[r,i],[0,i]],a,o,s,e,t,n)}cone(e,t,n,r,i,a,o,s){this.lathe([[r,0],[0,i]],a,o,s,e,t,n)}blob(e,t,n,r,i,a,o,s,c,l){let u=this.rec;u&&!u.off&&t-i<2&&Math.min(r,a)>=4&&u.c.push([e,n,Math.min(r,a)*.85]);let d=[];for(let s=0;s<=4;s++){let c=-Math.PI/2+Math.PI*s/4,u=[];for(let d=0;d<o;d++){let f=d/o*6.28319,p=s===0||s===4?1:.82+.3*l();u.push([e+Math.cos(c)*Math.cos(f)*r*p,t+Math.sin(c)*i*p,n+Math.cos(c)*Math.sin(f)*a*p])}d.push(u)}for(let e=0;e<4;e++)for(let t=0;t<o;t++){let n=(t+1)%o,r=.85+.3*l(),i=d[e][t],a=d[e][n],u=d[e+1][n],f=d[e+1][t],p=[s[0]*r,s[1]*r,s[2]*r];e===0?this.tri(i,u,f,p,c):e===3?this.tri(i,a,u,p,c):this.quad(i,a,u,f,p,c)}}},oC=3.74,sC=27.5,cC=.0108;function lC(e,t,{builtin:n=!1,ride:r=0}={}){let i=t.rim!=null||t.side!=null,a=t.wStyle!==`stock`,o=0,s=e.map(e=>{let r=e.r||oC,s=sC*r/oC,c=t.rim??Math.round(s*.69),l=t.side??(s-c)/2,u=i?oC*(c+2*l)/sC:r,d=h(c/(c+2*l),.45,.9),f=u/r;return o+=u-r,{r:u,y:(e.y||oC)+u-r,s:f,ws:t.wWid,k:d,hw:(n?1.7:r*.42)*t.wWid,cs:a?h(u*d/(r*.69),.6,1.5):f}});return{ride:e.length?o/e.length+r*cC:0,w:s}}var uC=[.05,.05,.06],dC=[.34,.35,.38],fC=[.86,.87,.9],pC=[1,1,1],mC={x:e=>new u_().makeRotationX(e),y:e=>new u_().makeRotationY(e)};function hC(e,t,n){let r=new Y;for(let i=0;i<t.a.length;i+=12){let a=t.a.slice(i,i+12);e.a.push(...r.fromArray(a,0).applyMatrix4(n),...r.fromArray(a,3).transformDirection(n),...a.slice(6))}}function gC(e,t,n,r,i,a,o,s){let c=new aC,l=mC.y(t).multiply(new u_().makeTranslation((i+a)/2,r,0));c.box(0,0,0,a-i,o,n,pC,1),hC(e,c,s?l.multiply(s):l)}function _C(e,{lip:t=!0,hub:n=.66}={}){e.cyl(0,-.75,0,.95,.03,24,uC,0),e.lathe([[.97,-.9],[.97,.86]],28,dC,10),e.cyl(0,-.5,0,.72,.12,24,[.55,.55,.58],10),t&&e.lathe([[.97,.86],[1,.88],[1,.94],[.9,.94],[.88,.9]],28,pC,1),n&&(e.cyl(0,n,0,.21,.26,14,pC,1),e.cyl(0,n+.26,0,.11,.04,12,fC,10))}var vC=(e,t)=>{for(let n=0;n<e;n++)t(n)},yC={five(e){_C(e),vC(5,t=>{gC(e,t*1.25664,.26,.8,.18,.92,.13),gC(e,t*1.25664,.4,.76,.18,.52,.12)})},ten(e){_C(e),vC(5,t=>{for(let n of[-.12,.12])gC(e,t*1.25664+n,.12,.8,.2,.92,.12)})},mesh(e){_C(e),vC(16,t=>{gC(e,t*.3927,.07,.8,.2,.92,.08,mC.y(.32)),gC(e,t*.3927+.196,.07,.77,.2,.92,.08,mC.y(-.32))}),e.lathe([[.5,.84],[.6,.84]],28,pC,1),e.lathe([[.6,.84],[.5,.84]],28,pC,1)},dish(e){_C(e,{lip:!1,hub:.2}),e.lathe([[1,.95],[.64,.95]],30,fC,10),e.lathe([[.64,.95],[.62,.35]],30,pC,1),vC(6,t=>gC(e,t*1.0472,.2,.36,.18,.63,.12))},fan(e){_C(e,{hub:.62}),e.lathe([[.92,.6],[.2,.6]],28,pC,1),vC(12,t=>gC(e,t*.5236,.2,.68,.24,.9,.05,mC.x(.75)))},steel(e){_C(e,{hub:0}),e.lathe([[.97,.86],[.9,.62],[.8,.68],[.72,.62],[.15,.62]],28,pC,1),vC(8,t=>{let n=new aC;n.box(0,0,0,.17,.02,.17,uC,0),hC(e,n,mC.y(t*.7854+.39).multiply(new u_().makeTranslation(.55,.635,0)))}),e.cyl(0,.62,0,.3,.09,16,fC,10)},bead(e){_C(e,{lip:!1,hub:.5}),e.lathe([[1.03,.97],[.8,.97]],30,[.1,.1,.11],10),e.lathe([[.8,.97],[.78,.5]],30,pC,1),vC(16,t=>e.cyl(Math.cos(t*.3927)*.915,.97,Math.sin(t*.3927)*.915,.03,.05,6,fC,10)),vC(6,t=>gC(e,t*1.0472,.32,.55,.18,.8,.16))}};function bC(e,t){let n=new aC,r=new aC;return e===`tyre`?n.lathe([[t,-.94],[.95,-1],[1,-.62],[1,.62],[.95,1],[t,.94]],30,[.045,.045,.05],0):(yC[e]||yC.five)(n),hC(r,n,mC.x(Math.PI/2)),r.a}function xC(e,t){let n=bC(e,t),r=n.length/12,i=[...new Set(Array.from({length:r},(e,t)=>n[t*12+11]))],a=new yv,o=new Float32Array(r*3),s=new Float32Array(r*3),c=new Uint16Array(r*3),l=0;return i.forEach((e,t)=>{let r=l;for(let t=0;t<n.length;t+=12)if(n[t+11]===e){for(let e=0;e<3;e++)o[l*3+e]=n[t+e],s[l*3+e]=n[t+3+e],c[l*3+e]=hS[Math.round(n[t+6+e]*255)];l++}a.addGroup(r,l-r,t)}),a.setAttribute(`position`,new nv(o,3)),a.setAttribute(`normal`,new nv(s,3)),a.setAttribute(`color`,new nv(c,3,!0)),{geometry:a,materials:i}}var SC=3.74,CC=3,wC=new u_;function TC({meta:e,buffer:t},n){let r=new p1,i=new p1,a=new p1,o=new p1,s=[];r.rotation.order=`YZX`,a.rotation.order=`XZY`,r.add(i),i.add(a),a.add(o),o.position.y=-3;let c=new iy({colorWrite:!1,depthWrite:!1,side:2});s.push(c);let l=Object.fromEntries(e.parts.map(e=>[e.name,e])),u=e=>{let n=TS(t,e);return s.push(n.geometry),n},d=e=>{let t=u(e),r=ES(new Sy(t.geometry,t.materials.map(e=>e===1?n.trim:n[e]||n[0])),e);return r.receiveShadow=!0,r},f=(e,t)=>{let n=new Sy(e,c);return n.castShadow=!0,t.add(n),s.push(e),n},p=u(l.body),m=ES(new Sy(p.geometry),l.body);m.receiveShadow=!0,m.renderOrder=1.5,o.add(m),ES(f(eC(p,l.body),o),l.body);let h=e.wheels.map((e,t)=>{let n=new p1,r=new p1,a=new p1,o=f(new p4(e.r,e.r,e.width||e.r*.84,16).rotateX(Math.PI/2),n);return l[`wheel${t}`]&&r.add(d(l[`wheel${t}`])),l[`cal${t}`]&&a.add(d(l[`cal${t}`])),n.add(r,a),i.add(n),{hub:n,turning:r,caliper:a,hidden:o,front:!!e.front,x:e.x,z:e.z}}),g=mS(e.dims.len);o.add(g.mesh),s.push(g);let _,v=[];function y(){for(let e of v)i.remove(e),e.geometry.dispose(),e.dispose();v=[]}function b(e,t,r,a){let{geometry:o,materials:s}=xC(e,t),c=new s2(o,s.map(e=>e===1?n.rim:n[e]),r.length);c.frustumCulled=!1,c.receiveShadow=!0,c.userData={on:r,size:a},i.add(c),v.push(c)}return{group:r,dress({look:t,ride:r=0,paint:i,finish:a,builtin:o=!1,clearGlass:s=!1}){n.dress({paint:i,finish:a,look:t,size:e.dims,body:l.body}),m.material=p.materials.map(e=>e===4&&s?n.clear:n[e]||n[0]),_=lC(e.wheels,t,{builtin:o,ride:r});let c=t.wStyle!==`stock`;if(y(),h.forEach((e,t)=>{let{y:n,s:r,ws:i,cs:a}=_.w[t];e.hub.position.set(e.x,n,e.z),e.turning.scale.set(r,r,i),e.hidden.scale.set(r,r,i),e.caliper.scale.set(a,a,1),e.turning.visible=!c}),!c||!h.length)return;let u=h.map((e,t)=>t);b(t.wStyle,0,u,e=>_.w[e].r*_.w[e].k);let d=e=>Math.round(_.w[e].k*50)/50;for(let e of new Set(u.map(d)))b(`tyre`,e,u.filter(t=>d(t)===e),e=>_.w[e].r)},update(e,t){r.position.set(e.x,e.z,e.y),r.rotation.set(e.gr,-e.a,e.gp),i.matrixAutoUpdate=!1,i.matrix.identity(),e.rolling&&i.matrix.makeRotationX(e.phi).setPosition(0,e.yc-t.cgHeight*Math.cos(e.phi),-t.cgHeight*Math.sin(e.phi)),a.position.y=CC+_.ride+e.heave,a.rotation.set(e.roll,0,e.pitch),h.forEach((n,r)=>{n.front&&(n.hub.rotation.y=-e.vsteer*t.lock),n.turning.rotation.z=-(n.front||!t.hand?e.spin:e.spinR)*(SC/_.w[r].r)});for(let e of v)e.userData.on.forEach((t,n)=>{let r=h[t],i=e.userData.size(t);r.hub.updateMatrix(),e.setMatrixAt(n,wC.makeRotationZ(r.turning.rotation.z).scale({x:i,y:i,z:_.w[t].hw*(r.z<0?-1:1)}).premultiply(r.hub.matrix))}),e.instanceMatrix.needsUpdate=!0;g.update(t.boosting),n.setBrake(t.braking)},dispose(){y();for(let e of s)e.dispose()}}}var EC=6e3,ew=2.4,tw=640;function nw(){let e=new nv(new Float32Array(EC*12),3).setUsage(gh),t=new nv(new Float32Array(EC*4),1).setUsage(gh),n=new Uint32Array(EC*6);for(let e=0;e<EC;e++)n.set([0,1,2,0,2,3].map(t=>e*4+t),e*6);let r=new yv().setAttribute(`position`,e).setAttribute(`alpha`,t).setIndex(new nv(n,1));r.setDrawRange(0,0);let i=new Sy(r,new T4({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:2,vertexShader:`attribute float alpha; varying float a; void main() { a = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying float a; void main() { gl_FragColor = vec4(0.004, 0.004, 0.005, a); }`}));i.frustumCulled=!1,i.renderOrder=1;let a=0,o=0;return{mesh:i,add({x0:n,y0:i,x1:s,y1:c,alpha:l,z0:u=0,z1:d=0}){let f=s-n,p=c-i,m=Math.hypot(f,p);if(m<.25||m>40)return;let h=-p/m*ew,g=f/m*ew,_=.9+u,v=.9+d;e.array.set([n-h,_,i-g,n+h,_,i+g,s+h,v,c+g,s-h,v,c-g],a*12),t.array.fill(l,a*4,a*4+4),e.addUpdateRange(a*12,12),t.addUpdateRange(a*4,4),e.needsUpdate=t.needsUpdate=!0,a=(a+1)%EC,o=Math.min(EC,o+1),r.setDrawRange(0,o*6)},clear(){a=o=0,r.setDrawRange(0,0)}}}function rw(){let e=new Ey(new Float32Array(tw*4),4).setUsage(gh),t=new Ey(new Float32Array(tw*4),4).setUsage(gh),n=new m6;n.setAttribute(`position`,new nv(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setAttribute(`centre`,e).setAttribute(`tint`,t).setIndex([0,1,2,0,2,3]),n.instanceCount=0;let r=new Sy(n,new T4({transparent:!0,depthWrite:!1,fog:!0,uniforms:S4.clone($.fog),vertexShader:`attribute vec4 centre; attribute vec4 tint; varying vec4 colour; varying vec2 at;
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
}`}));return r.frustumCulled=!1,r.renderOrder=2,{mesh:r,update(r){let i=Math.min(r.length,tw),a=r.length-i;for(let n=0;n<i;n++){let i=r[a+n],o=i.l/i.m;e.setXYZW(n,i.x,i.h,i.y,i.r*(1+o*1.8)),t.setXYZW(n,i.c[0]**2.2,i.c[1]**2.2,i.c[2]**2.2,(1-o)*.42*(i.a||1))}n.instanceCount=i,e.needsUpdate=t.needsUpdate=!0}}}var iw=[`x`,`y`,`a`,`z`,`gh`,`vx`,`vy`,`sp`,`gp`,`gr`,`roll`,`pitch`,`heave`,`vsteer`,`spin`,`spinR`,`phi`,`yc`],aw=60;function ow(e,t={}){for(let n of iw)t[n]=e[n]||0;let n=e.ro;return t.phi=n?n.s*n.phi:0,t.yc=n?n.yc:0,t.rolling=!!n&&(Math.abs(n.phi)>1e-4||n.full),t}function sw(e,t,n,r,i={}){let{x:a,y:o,a:s=0,spin:c=0,S:l}=e,u=e.vx||0,d=e.vy||0,f=0,p=0,m=r?.at??e.gi??e.i;if(n.elev||n.feat?.length){let e=Math.cos(s)*16,t=Math.sin(s)*16,r=w(n,a,o,m);m=r.i;let i=w(n,a+e,o+t,m).h,c=w(n,a-e,o-t,m).h;f=Math.max(r.h,(i+c)/2),p=Math.atan2(i-c,32)}let g=l?l.sh>0?.004:l.v>1&&l.v<30?.012:0:e.brk?-.012:0;return ow({x:a,y:o,a:s,z:f,gh:f,vx:u,vy:d,sp:Math.hypot(u,d),gp:p,roll:h(-(e.av||0)*.02,-.04,.04),pitch:g,vsteer:e.steer,spin:c,spinR:c,ro:e.ro},i),r&&(i.a=r.a+_(s-r.a)),i.at=m,i}function cw(e,t,n,r={}){Math.hypot(t.x-e.x,t.y-e.y)>aw&&(n=1);for(let i of iw)r[i]=e[i]+(t[i]-e[i])*n;return e.rolling||(r.phi=t.phi,r.yc=t.yc),r.rolling=t.rolling,r}function lw(e){let t,n=[],r=()=>{t=document.createElement(`canvas`),t.style.cssText=`position:fixed;inset:0;width:100%;height:100%;pointer-events:none`,e.after(t),n=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),speed:.9+Math.random()*.8,long:.02+Math.random()*.03}))};return{draw(e,{speed:i,steer:a},o){if(!e){t?.remove(),t=void 0;return}t||r();let s=Math.round(innerWidth*.75),c=Math.round(innerHeight*.75),l=t.getContext(`2d`),u=.12+a*.15;(t.width!==s||t.height!==c)&&(t.width=s,t.height=c),l.clearRect(0,0,s,c),l.strokeStyle=`rgba(200,215,235,0.34)`,l.lineWidth=1.2,l.beginPath();for(let e of n){e.y+=e.speed*o*(1.6+i*1.4),e.x+=u*e.speed*o*(.6+i),(e.y>1.05||e.x>1.05||e.x<-.05)&&(e.y=-.05,e.x=Math.random()*1.1-.05);let t=e.long*(1+i*1.5);l.moveTo(e.x*s,e.y*c),l.lineTo((e.x-u*t*.6)*s,(e.y-t)*c)}l.stroke()}}}var uw=90,dw=e=>new Z().setRGB(...e,uh);function fw(e,t){return new Sy(new g4(9e3,48,24),new T4({side:1,depthWrite:!1,fog:!1,uniforms:{top:{value:dw(e.skyTop)},horizon:{value:dw(e.skyHor)},haze:{value:dw(e.fog)},sun:{value:t},glow:{value:new Z(...e.sunCol)}},vertexShader:`varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform vec3 top, horizon, haze, sun, glow; varying vec3 dir;
void main() { vec3 d = normalize(dir); float s = max(dot(d, sun), 0.0);
vec3 c = d.y < 0.0 ? haze : mix(horizon, top, pow(d.y, 0.55));
c = mix(haze, c, smoothstep(0.0, 0.06, d.y));
c += glow * (pow(s, 40.0) * 0.18 + pow(s, 6.0) * 0.05 + pow(s, 1200.0) * 3.0);
gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`}))}function pw(e){let t=1,n=new dS({canvas:e,antialias:!0,powerPreference:`high-performance`});n.shadowMap.enabled=!0,n.shadowMap.type=1;let r=new S1,i=new u6(60,1,12,3e4),a=new Y(0,1,0);r.fog=new x1(0,0);let o=new p6(0xffffff,Math.PI*.8),s=new T3(0xffffff,0xffffff,Math.PI*.6);o.castShadow=!0,o.shadow.mapSize.set(1024,1024),Object.assign(o.shadow.camera,{left:-90,right:uw,top:uw,bottom:-90,near:1,far:600}),o.shadow.normalBias=.6,o.shadow.radius=2,r.add(o,o.target,s);let c,l;function u(){let r=e.clientWidth||1,a=e.clientHeight||1;n.setPixelRatio(t),n.setSize(r,a,!1),i.aspect=r/a}return window.addEventListener(`resize`,u),u(),{scene:r,setSky:function(e){a.set(...e.sun).normalize(),r.fog.color.copy(dw(e.fog)),r.fog.density=e.fogDen,o.color.setRGB(...e.sunCol),s.color.setRGB(...e.ambSky),s.groundColor.setRGB(...e.ambGnd),c&&(r.remove(c),c.geometry.dispose(),c.material.dispose()),c=fw(e,a),c.frustumCulled=!1,c.renderOrder=-1,r.add(c);let t=new S1,i=fw({...e,fog:e.fog.map(e=>e*.55)},a),u=new s8(n);return i.scale.setScalar(.01),t.add(i),l?.dispose(),l=u.fromScene(t,0,.1,200),u.dispose(),i.geometry.dispose(),i.material.dispose(),l.texture},setRatio(e){e!==t&&(t=e,u())},draw(e,t){i.position.set(...e.eye),i.up.set(...e.up||[0,1,0]),i.lookAt(...e.target),e.roll&&i.rotateZ(-e.roll),i.fov=e.fov,i.updateProjectionMatrix(),c.position.copy(i.position);let s=180/1024;o.target.position.set(...t.map(e=>Math.round(e/s)*s)),o.position.copy(o.target.position).addScaledVector(a,300),n.render(r,i)},get info(){return{draws:n.info.render.calls,triangles:n.info.render.triangles,geometries:n.info.memory.geometries,textures:n.info.memory.textures}}}}var mw=.75,hw=1/45,gw=1/56,_w=.6,vw=.82,yw=1.12,bw=.94;function xw(e){let t=e,n=0,r=0,i=0,a=4,o=null,s=0,c=Math.min(e,_w);return{get ratio(){return t},fps:0,frame(l){if(!(l>0)||l>.25||(n+=l,r++,n<mw))return t;let u=n/r;if(this.fps=1/u,s=Math.max(0,s-n),i=u<gw?i+n:0,n=r=0,o&&t<=o.ratio*vw*vw*1.001){if(u>o.each*bw)return t=o.ratio,o=null,s=30,t;o=null}return u>hw&&t>c&&!s?(o||={ratio:t,each:u},(t=Math.max(c,t*vw))===c&&(o=null),a=Math.min(60,a*2)):i>a&&t<e&&(t=Math.min(e,t*yw),i=0,o=null),t}}}var Sw=(e,t)=>Math.max(.5,Math.min(2,(e||1)*(+t||1)));function Cw(e){let t=e,n=t.ghost;if(!n)return null;let r=t.lap?t.lap.on?t.lap.t:-1:t.cd>0?0:t.t,i=n.d,a=i.length/4;if(r<0||r>n.t||a<2)return null;let o=Math.min(a-2,Math.floor(r*10)),s=h(r*10-o,0,1),c=e=>i[o*4+e]+(i[o*4+4+e]-i[o*4+e])*s,l=i[o*4+2]/1e3;return{x:c(0),y:c(1),a:l+_(i[o*4+6]/1e3-l)*s,z:c(3)/10}}var ww=500,Tw=7e3,Ew=130,eT=3,tT=3.74,nT=new Z().setRGB(.62,.92,1,uh);function rT(e,t){let n=new e3({vertexColors:!0,side:2,envMapIntensity:.6,...e});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind; flat varying int madeOf; uniform vec3 ghostPaint;`).replace(`#include <color_vertex>`,`
vec4 own = vec4(ghostPaint, 1.0);
#ifdef USE_BATCHING_COLOR
own = getBatchingColor(getIndirectIndex(gl_DrawID));
#endif
madeOf = int(kind + 0.5);
vColor = vec4(madeOf == 1 ? own.rgb : madeOf == 4 ? vec3(0.004, 0.006, 0.01) : color, 1.0);
if (madeOf == 3) vColor.rgb *= own.a > 1.5 ? 3.0 : 0.17;`),e.uniforms.ghostPaint={value:nT},e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
flat varying int madeOf;`).replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
if (dot(normal, vViewPosition) < 0.0) normal = -normal;`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = madeOf == 1 ? 0.28 : madeOf == 4 ? 0.08 : madeOf == 10 ? 0.32 : 0.65;`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = madeOf == 10 ? 0.5 : 0.0;`).replace(`#include <emissivemap_fragment>`,`if (madeOf == 2 || madeOf == 3) { totalEmissiveRadiance += diffuseColor.rgb; diffuseColor.rgb = vec3(0.0); }`)},n.customProgramCacheKey=()=>t,n}function iT(){let e=new p1,t=rT({},`other-cars`),n=new iy({colorWrite:!1,depthWrite:!1,side:2}),r=rT({transparent:!0,opacity:.42},`ghost`),i=new p1,a=new p1,o=new p1,s=new p1,c=new p1,l=new a_,u=new Z,d=new u_;i.rotation.order=`YZX`,o.rotation.order=`XZY`,i.add(a),a.add(o,c),o.add(s),s.position.y=-3,a.matrixAutoUpdate=!1;let f,p,m,h,g,_;function v(e,t){i.position.set(e.x,e.z,e.y),i.rotation.set(e.gr,-e.a,e.gp),a.matrix.identity(),e.rolling&&a.matrix.makeRotationX(e.phi).setPosition(0,e.yc-t*Math.cos(e.phi),-t*Math.sin(e.phi)),o.position.y=eT+e.heave,o.rotation.set(e.roll,0,e.pitch),i.updateMatrixWorld(!0)}return{group:e,build(r,i){for(let t of[f,p])t&&(e.remove(t),t.dispose());f=p=void 0;let a=Object.keys(r);if(!a.length||!i)return;let o=a.map(e=>[e,nC(r[e])]),s=o.flatMap(([,e])=>Object.values(e)),c=(t,n,r)=>{let i=e=>n.reduce((t,n)=>t+e(n),0),a=new o4(t,i(e=>e.getAttribute(`position`).count),i(e=>e.getIndex().count),r);return a.sortObjects=!1,a.frustumCulled=!1,e.add(a),a};f=c(i*5,s,t),p=c(i,o.map(([,e])=>e.far),n),p.castShadow=!0,m=Object.fromEntries(o.map(([e,t])=>[e,p.addGeometry(t.far)])),h=Object.fromEntries(o.map(([e,t])=>[e,Object.fromEntries(Object.entries(t).map(([e,t])=>[e,f.addGeometry(t)]))])),g=Object.fromEntries(a.map(e=>[e,r[e].meta.wheels]));for(let e of s)e.dispose();for(let e=0;e<i*5;e++)f.addInstance(0),f.setVisibleAt(e,!1),f.setColorAt(e,l.set(1,1,1,1));for(let e=0;e<i;e++)p.addInstance(0)},update(e,t,n,r){if(!f)return;let i=e=>Math.hypot(e.pose.x-t.x,e.pose.y-t.y),a=e.map(e=>[i(e),e]).sort((e,t)=>e[0]-t[0]).slice(0,r).filter(([e])=>e<ww).map(([,e])=>e);for(let t=0;t<f.instanceCount/5;t++){let r=e[t],o=r&&h[r.id],_=t*5,y=!!o&&i(r)<Tw,b=y&&a.includes(r);f.setVisibleAt(_,y),p.setVisibleAt(t,y&&i(r)<Ew);for(let e=0;e<4;e++)f.setVisibleAt(_+1+e,b&&o[`wheel${e}`]!=null);y&&(v(r.pose,r.cgHeight),f.setGeometryIdAt(_,b?o.body:o.far),f.setMatrixAt(_,s.matrixWorld),p.setGeometryIdAt(t,m[r.id]),p.setMatrixAt(t,s.matrixWorld),u.setRGB(...r.colour,uh),f.setColorAt(_,l.set(u.r,u.g,u.b,r.braking?2:1)),b&&g[r.id].slice(0,4).forEach((e,t)=>{o[`wheel${t}`]!=null&&(c.position.set(e.x,e.y,e.z),c.rotation.y=e.front?-r.pose.vsteer*n:0,c.updateMatrixWorld(!0),f.setGeometryIdAt(_+1+t,o[`wheel${t}`]),f.setMatrixAt(_+1+t,d.makeRotationZ(-r.pose.spin*tT/e.r).premultiply(c.matrixWorld)))}))}},setGhost(t){_&&=(e.remove(_),_.geometry.dispose(),void 0),t&&(_=new Sy(rC(t),r),_.visible=!1,_.renderOrder=1.6,e.add(_))},showGhost(e,t){_&&(_.visible=!!e&&Math.hypot(e.x-t.x,e.y-t.y)>=30,_.visible&&(_.position.set(e.x,e.z,e.y),_.rotation.y=-e.a))},setEnv(e){t.envMap=r.envMap=e}}}var aT=e=>e.dg?.opp?[e.dg.opp]:e.bots,oT=e=>`#${e.map(e=>Math.round(e*255).toString(16).padStart(2,`0`)).join(``)}`,sT=(e,{dg:t})=>t?t.green==null||t.clk<t.green+e.rt:!!e.brk;function cT(e){let t=iT();e.add(t.group);let n,r,i=[],a,s,c,l=``,u,d=null,f=0;function p(){c&&=(e.remove(c.car.group),c.car.dispose(),c.kinds.dispose(),void 0)}let m=(e,t)=>lu(e,t.id===e&&t.own?t.model:void 0);async function h(){let e=n.state.car.id;u=e,t.setGhost();try{let n=await m(e,r);u===e&&t.setGhost(n)}catch(e){console.info(`No ghost`,e)}}return{async prepare(n,r){let i=++f,{state:a}=n,s=aT(a),h=!!a.dg||!!a.v39;if(u&&u!==r.id&&(u=void 0,t.setGhost()),h&&s.length){let t=s[0].car.id;if(c?.id!==t||c.model!==(t===r.id?r.model:c.model)){let n=t===r.id?r.model:(await ou(t)).model;if(i!==f)return;p();let a=wS(d);c={id:t,model:n,kinds:a,car:TC(n,a)},e.add(c.car.group)}let{look:a,ride:l,builtin:u}=n.dressOf(s[0].car);c.car.dress({look:a,ride:l,builtin:u,paint:oT(s[0].col),finish:o[a.wFin]?.[1],clearGlass:!u&&n.save.opts.clearGlass!==!1})}else p();let g=h?[]:[...new Set(s.map(e=>e.car.id))].sort(),_=[r.own,s.length,...g].join();if(_!==l){let e=await Promise.all(g.map(e=>m(e,r)));if(i!==f)return;t.build(Object.fromEntries(g.map((t,n)=>[t,e[n]])),s.length),l=_}},begin(e,t){[n,r]=[e,t],i=aT(n.state).map(e=>{let t=sw(e,n.state,n.track);return{before:t,after:{...t},now:{}}}),a=void 0},read(){let{state:e,track:t}=n;aT(e).forEach((n,r)=>{let a=i[r];[a.before,a.after]=[a.after,sw(n,e,t,a.before,a.after)]}),e.ghost&&u!==e.car.id&&h();let r=Cw(e);a=r&&{before:a?.after||r,after:r}},update(e,r){let{state:o,lock:l}=n,u=aT(o);if(i.forEach(t=>cw(t.before,t.after,e,t.now)),c&&u.length?c.car.update(i[0].now,{lock:l,hand:!1,boosting:!1,braking:sT(u[0],o),cgHeight:5}):t.update(u.map((e,t)=>({id:e.car.id,pose:i[t].now,colour:e.col,braking:sT(e,o),cgHeight:e._g34?.h||5})),r,l,n.track.elev?2:3),s=null,a){let{before:t,after:r}=a,i=Math.hypot(r.x-t.x,r.y-t.y)<60?e:1,o=e=>t[e]+(r[e]-t[e])*i;s={x:o(`x`),y:o(`y`),z:lT(n.track)?o(`z`):0,a:r.a}}t.showGhost(s,r)},get dots(){return aT(n.state).map((e,t)=>({x:i[t].now.x,y:i[t].now.y,colour:e.col}))},get ghost(){return s},setEnv(e){d=e,t.setEnv(e),c?.kinds.setEnv(e)}}}var lT=e=>!!(e.elev||e.feat?.length),uT=512,dT=40,fT=e=>`rgb(${e.map(e=>Math.round(e*255)).join()})`,pT=e=>[e.open?e.pts:[...e.pts,e.pts[0]],...(e.br||[]).map(e=>e.pts||e).filter(e=>Array.isArray(e)&&Array.isArray(e[0]))];function mT(e,t,n){let r=1/0,i=0;return e.pts.forEach((e,a)=>{let o=(e[0]-t)**2+(e[1]-n)**2;o<r&&(r=o,i=a)}),i}function hT(e){let t=e.getContext(`2d`),n,r,i=`off`,a,o,s,c,l,u,d,f=0,p=(e,t)=>{e.beginPath(),t.forEach((t,n)=>n?e.lineTo(t[0],t[1]):e.moveTo(t[0],t[1]))};function m(e,t,r,i,a){let o=n.pts[t],s=n.nrm[t];p(e,[[o[0]+s[0]*r,o[1]+s[1]*r],[o[0]-s[0]*r,o[1]-s[1]*r]]),e.strokeStyle=i,e.lineWidth=a,e.stroke()}function g(e,t,r){m(e,4,t,`#ffffff`,r),n.open&&m(e,n.pts.length-6,t,`#ffd21f`,r)}function _(e,t,n){e.lineJoin=e.lineCap=`round`;for(let[r,i]of n)for(let n of t)p(e,n),e.strokeStyle=r,e.lineWidth=i,e.stroke()}function v(e){a=document.createElement(`canvas`),a.width=a.height=uT;let t=a.getContext(`2d`),i=e/uT,c=Math.max(10*i,n.width);t.scale(1/i,1/i),t.translate(-o,-s),_(t,r,[[`rgba(0,0,0,.55)`,c+10*i],[`#e9eef7`,c+4*i],[`#3a4150`,c]]),g(t,n.width/2+12,Math.max(5*i,c*.45))}function y(){t.beginPath(),i===`rotate`?t.arc(u/2,u/2,u/2-1,0,Math.PI*2):t.roundRect(1,1,u-2,u-2,u*.14)}return{start(t,{mode:a,small:p}){if(n=t,e.hidden=!n||n.pad||n.dragStrip||a===`off`,e.hidden){i=`off`;return}r=pT(n);let m=r.flat(),h=n.width*.8,[g,_]=[0,1].map(e=>m.reduce(([t,n],r)=>[Math.min(t,r[e]),Math.max(n,r[e])],[1/0,-1/0])),y=Math.max(g[1]-g[0],_[1]-_[0])+h*2;o=(g[0]+g[1]-y)/2,s=(_[0]+_[1]-y)/2,(i=function(e,t,n){return[`north`,`rotate`,`follow`,`off`].includes(e)?e:t.elev||t.theme===`touge`||n>9e3?`follow`:`north`}(a,n,y))!==`follow`&&v(y),d=Math.min(2,window.devicePixelRatio||1),u=Math.round((p?84:176)*d),e.width=e.height=u,c=u/y,l=void 0,f=0},draw(e,{dots:m=[],ghost:v,view:b=e.a}){let x=performance.now();if(i===`off`||x-f<dT)return;f=x;let{x:S,y:C,a:w}=e,T=c;if(t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,u,u),t.save(),y(),t.clip(),t.fillStyle=`rgba(6,12,24,.64)`,t.fillRect(0,0,u,u),i===`follow`){let n=h(650+Math.hypot(e.vx,e.vy)*2.4,650,2800);l=l?l+(n-l)*.08:n,T=u*.6/l,t.translate(u/2,u*.7),t.rotate(-Math.PI/2-b),t.scale(T,T),t.translate(-S,-C)}else i===`rotate`?(T*=2.2,t.translate(u/2,u/2),t.rotate(-Math.PI/2-w),t.scale(T,T),t.translate(-S,-C)):(t.scale(T,T),t.translate(-o,-s));let E=1/T;if(i===`follow`){let e=r.flatMap(e=>{let t=[],n;for(let r of e)Math.hypot(r[0]-S,r[1]-C)<l*1.7?(n||=t[t.push([])-1]).push(r):n=void 0;return t}),i=Math.max(n.width,7*E),a=n.pts.length,o=mT(n,S,C),s=Math.ceil(l*1.25/Math.max(1,n.len/a));_(t,e,[[`rgba(0,0,0,.6)`,i+6*E],[`#59627a`,i+2.5*E],[`#323949`,i]]),_(t,[Array.from({length:s},(e,t)=>n.pts[n.open?Math.min(a-1,o+t):(o+t)%a])],[[`rgba(120,190,255,.95)`,Math.max(n.width*.42,3*E)]]),g(t,n.width/2+10*E,4*E)}else t.drawImage(a,o,s,u/c,u/c);let D=(e,n,r)=>{t.beginPath(),t.arc(e.x,e.y,r*E,0,Math.PI*2),t.fillStyle=n,t.fill(),t.lineWidth=1.5*E,t.strokeStyle=`rgba(0,0,0,.8)`,t.stroke()};v&&D(v,`rgba(160,220,255,.6)`,3.5*d);for(let e of m)D(e,fT(e.colour),4.2*d);let O=7*d*E;if(t.translate(S,C),t.rotate(w),p(t,[[O*1.3,0],[-O*.9,O*.85],[-O*.45,0],[-O*.9,-O*.85]]),t.closePath(),t.fillStyle=`#ffc83d`,t.fill(),t.lineWidth=1.6*E,t.strokeStyle=`#000`,t.stroke(),t.restore(),i===`follow`){let e=1e3*T,n=u-10*d,r=u-9*d;e>12&&e<u*.6&&(t.strokeStyle=t.fillStyle=`rgba(255,255,255,.75)`,t.lineWidth=1.5*d,p(t,[[n-e,r],[n,r]]),t.stroke(),t.font=`${9*d}px sans-serif`,t.textAlign=`right`,t.fillText(`100 m`,n,r-4*d))}y(),t.lineWidth=1.5*d,t.strokeStyle=`rgba(80,130,220,.55)`,t.stroke()}}}var gT=.22;function _T(e,t){let n=e,r=n.lap,i=!!n.stage,a=n.lbest?hu(n.lbest.t):`-`,o={score:null,mode:null,clockLabel:`TIME`,clock:n.unl?`∞`:_u(n.t),laps:r?`LAP ${r.n+1}  ${hu(r.t)}
${r.last==null?``:`LAST ${hu(r.last)}  `}BEST ${a}`:``,speed:String(Math.round(n.sp*gT)),gear:n.gear===0?`R`:n.sp<5?`N`:String(n.v4p&&n.v4pS?n.v4pS.g+1:n.gear),angle:null,zone:``,tyres:null,tree:null,tandem:null};if(n.pad?Object.assign(o,{clockLabel:`CONES HIT`,clock:String(n.conesHit)}):i&&Object.assign(o,{clockLabel:`STAGE ${Math.round(h((n.prog-4)/Math.max(1,t.pts.length-10),0,1)*100)}%`,clock:gu(n.t)}),n.noScore?(o.clock=gu(n.rt),n.gm===`drag`?Object.assign(o,{mode:vT(n),tree:yT(n),clock:null}):o.mode=n.gm===`race`?{label:`RACE`,big:`P${n.posN||n.bots.length+1}/${n.bots.length+1}`,small:i?`${Math.round(h((n.prog-4)/Math.max(1,t.pts.length-10),0,1)*100)}% of stage`:`LAP ${h(n.rp.lap+1,1,n.laps)}/${n.laps}`}:{label:`TIME ATTACK`,big:r?`LAP ${n.laps?`${Math.min(r.n+1,n.laps)}/${n.laps}`:r.n+1}`:gu(n.t),small:r?`Best ${a}`:n.ghost?`Record ${gu(n.ghost.t)}`:`No record yet`}):(o.score={total:Math.floor(n.score).toLocaleString(`en-US`),chain:n.chain>0?`+${Math.floor(n.chain).toLocaleString(`en-US`)}`:``,mult:n.chain>0?`x${n.mult}`:``,grace:n.drifting?1:h(n.grace,0,1)},o.angle={text:`${Math.round(Math.min(n.slip,180))}°`,drifting:!!n.drifting}),n.za){let{z:e,cl:t,td:r,ang:i}=n.za;o.zone=`DRIFT ZONE ${e.k}  ·  ${r>0?Math.round(i/r):0}° avg  ·  clips ${t.filter(e=>e.hit).length}/${e.clips.length}`}if(n.v39){let{on:e,gap:t=0,tan:r,b:i}=n.v39,a=Math.round(t/10),s=i.state===`wait`;o.tandem={on:!!e,title:e?`TANDEM x${Cs.bonus}`:s?`LEAD CAR WAITING`:`TANDEM`,detail:`${s?`at the start line`:a>=0?`${a} m behind`:`you lead by ${-a} m`} · ${r.toFixed(1)} s`}}return n.ty&&(o.tyres={text:`TYRES ${Math.round(n.ty.T)}°C  ·  ${Math.round((1-n.ty.W)*100)}%`,heat:n.ty.T<n.ty.lo?`cold`:n.ty.T>n.ty.hi?`hot`:`good`}),o}function vT(e){let t=e.dg,n=t.fin!=null,r=t.roll==null?0:n?t.et:t.clk-t.roll;return{label:`DRAG ${t.dn.toUpperCase()}`,big:`${r.toFixed(2)} s`,small:n?`@ ${t.trap.toFixed(1)} mph`:`${Math.max(0,Math.round(t.ft-Math.max(0,sn(e.x,t.half))))} ft to go`}}function yT(e){let t=e.dg,n=t.clk,r=e=>[e,e],i=e=>r(t.pro?n>=t.amb&&n<t.green:n>=t.amb+e*.5&&n<Math.min(t.amb+e*.5+.5,t.green));return{lights:{pre:r(n>.3),staged:r(n>t.stageT-.4),amber1:i(0),amber2:i(1),amber3:i(2),green:[n>=t.green&&!t.red,n>=t.green&&!!t.opp],red:[!!t.red,!1]},hint:t.left==null?n<t.stageT?`STAGING`:`Hold brake and gas, let go of the brake on green`:``}}var bT={along:0,across:0};function xT(e,t,n){if(n??(bT.along=bT.across=0),t.surf!==`dirt`&&e.track!==`offroad`)return null;if(!e.air){let r=Math.cos(e.a),i=Math.sin(e.a),a=(n,a)=>w(t,e.x+r*n-i*a,e.y+i*n+r*a,e.gi).h,o=1-Math.exp(-(n??1)*30);bT.along+=(Math.atan2(a(20,0)-a(-20,0),40)-bT.along)*o,bT.across+=(Math.atan2(a(0,12)-a(0,-12),24)-bT.across)*o}let r=bT.along*57.2958,i=bT.across*57.2958,a=Math.round(Math.abs(r)),o=Math.round(Math.abs(i));return{label:e.air?`AIRBORNE`:`GRADE`,big:a?`${r>0?`▲`:`▼`} ${a}°`:`0°`,percent:`${Math.round(Math.abs(Math.tan(bT.along))*100)}%`,detail:`ROLL ${o}°${o?i>0?` R`:` L`:``}`,warn:Math.abs(r)>25||Math.abs(i)>20}}var ST=(e,t)=>!!e.gm&&e.gm!==`drift`&&(t.up?.turbo||0)>0;function CT(e,t,n,r,i){let a=Math.min(900,t*.12),o=e.v4p&&e.v4px!=null?Math.min(e.v4px,1.01):.12+.8*h((e.sp||0)/(n||800),0,1),s=(e.sp||0)<5&&!(e.v4p&&e.v4pspin)?a:Math.max(a,o*t);return r==null?s:r+(s-r)*Math.min(1,i*18)}var wT=[`clean`,`top`,`min`,`classic`],TT={cold:`#7fb7ff`,good:`#7fe08a`,hot:`#ff6b4a`},ET=e=>wT.includes(e.hudStyle)?e.hudStyle:`clean`,eE={start:`START`,resume:`RESUME`,retry:`RETRY`,next:`NEXT TRACK`,restart:`RESTART`,reset:`RECOVER CAR`,camera:`CAMERA`,centre:`RECENTRE TILT`,finish:`FINISH & BANK`},tE=[`drag`,`offroad`];function nE(e,t,n,r,i){let a=document.createElement(`select`),o=document.createElement(`label`);return a.name=t,a.append(...Object.entries(r).map(([e,t])=>new Option(t,e,!1,e===i))),o.append(n,a),e.append(o),a}function rE(e,t,n,r){let i=e=>({car:e.car,track:e.track,mode:e.mode,sky:e.weather.sky,tod:e.weather.tod}),a=i(t),o=Object.fromEntries([[`car`,`Car`,{...oc,...Object.fromEntries(Object.entries(n).map(([e,t])=>[e,`${t} (yours)`]))}],[`track`,`Track`,dc],[`mode`,`Race type`,pc],[`sky`,`Weather`,U],[`tod`,`Time of day`,Ce]].map(([t,n,r])=>[t,nE(e,t,n,r,a[t])])),s=()=>{for(let[e,t]of Object.entries(o))t.value=a[e],t.disabled=!1;for(let e of o.mode.options)e.disabled=!mc(a.track).includes(e.value)};s();async function c(e){let t=o[e];t.blur();let c=new URLSearchParams(location.search);for(let[e,t]of Object.entries(o))c.set(e,t.value);e===`track`&&(tE.includes(t.value)||tE.includes(a.track))&&c.delete(`mode`);for(let e of Object.values(o))e.disabled=!0;let l=gc(c,null,n);await r(l,e)&&(a=i(l),c.set(`mode`,a.mode),history.replaceState(null,``,`?${c}${location.hash}`)),s()}for(let[e,t]of Object.entries(o))t.addEventListener(`change`,()=>c(e));return{pick(e,t){return o[e].value=t,c(e)}}}function iE(e,t,n){let r=(r,i,a,o)=>nE(e,r,i,a,o).addEventListener(`change`,e=>{t()[r]=e.target.value,e.target.blur(),n(r)});r(`steerMode`,`Steering`,{tilt:`Turn the phone`,stick:`Drag your thumb`,buttons:`Buttons`},t().steerMode||`stick`),r(`hudStyle`,`Screen layout`,{clean:`Clean`,top:`Speed at the top`,min:`Minimal`,classic:`Classic`},t().hudStyle||`clean`)}var aE=new URL(`dark-horse-DM1rM37r.jpg`,import.meta.url).href,oE=new URL(`ford-racing-Bn6BnjMH.jpg`,import.meta.url).href,sE=new URL(`go-like-hell-DdA1ImUl.jpg`,import.meta.url).href;async function cE(e){let t=new Image;return t.src=e,await t.decode(),t}function lE(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`)]}function uE(e){let t=new c4(e);return t.colorSpace=uh,t.anisotropy=8,t.minFilter=Cf,t}function dE(e){let[t,n]=lE(1024,256),r=n.createLinearGradient(0,0,1024,0),i=e.width/e.height*256;return n.fillStyle=`#0131fd`,n.fillRect(0,0,1024,256),r.addColorStop(0,`rgba(0,10,80,0)`),r.addColorStop(1,`rgba(0,10,80,.55)`),n.fillStyle=r,n.fillRect(0,0,1024,256),n.drawImage(e,10,0,i,256),n.textBaseline=`middle`,n.fillStyle=`#fff`,n.font=`italic 900 74px "Segoe UI",Arial,sans-serif`,n.fillText(`DRIFT APP`,i+40,92),n.fillStyle=`#bcd7ff`,n.font=`700 34px "Segoe UI",Arial,sans-serif`,n.fillText(`MUSTANG DARK HORSE SC`,i+44,172),t}function fE(e){let[t,n]=lE(1024,Math.round(1024*e.height/e.width)),r=t.width,i=t.height,a=r*.72,o=i*.72,s=(r-a)/2,c=(i-o)/2;n.fillStyle=`rgb(26,64,243)`,n.fillRect(0,0,r,i),n.drawImage(e,s,c,a,o);for(let[e,t,r,i,...l]of[[s,0,s+48,0,s,c,48,o],[s+a,0,s+a-48,0,s+a-48,c,48,o],[0,c,0,c+48,s,c,a,48],[0,c+o,0,c+o-10,s,c+o-10,a,10]]){let a=n.createLinearGradient(e,t,r,i);a.addColorStop(0,`rgba(26,64,243,1)`),a.addColorStop(1,`rgba(26,64,243,0)`),n.fillStyle=a,n.fillRect(...l)}return n.strokeStyle=`rgba(255,255,255,.85)`,n.lineWidth=10,n.strokeRect(22,22,r-44,i-44),t}async function pE(){let[e,t,n]=await Promise.all([oE,aE,sE].map(cE));return{fr:uE(e),dh:uE(t),glh:uE(fE(n)),arch:uE(dE(e))}}var mE=`
varying vec3 vPlace;
#ifndef USE_MAP
varying vec4 vTint;
#endif
uniform vec3 uSkyLight, uGroundLight, uLampAt, uLampTo, uCar;
uniform float uWet, uLamp, uSeeCar;
float kind, wetness;
bool is(float k) { return abs(kind - k) < 0.5; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
 return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float dots() { return fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5); }
`,hE=`
wetness = 0.0;
#ifdef USE_MAP
 kind = 5.0;
#else
 float group = floor((vTint.w + 0.5) / 20.0); // 1 spectator, 2 tree, 3 flag
 kind = vTint.w - group * 20.0;
 float dist = length(cameraPosition - vPlace);
 if (uSeeCar > 0.5) { // a mountainside or wall between the camera and the car turns to mesh
  vec3 to = uCar - cameraPosition; float far = length(to); to /= far; float along = dot(vPlace - cameraPosition, to); vec3 off = vPlace - cameraPosition - to * along;
  if (along > 0.0 && along < far - 22.0 && length(off) < 24.0 && off.y > -7.0 && dots() < 0.82) discard;
 }
 if (group > 1.5 && group < 2.5 && dist < 95.0 && dots() > smoothstep(30.0, 95.0, dist)) discard; // trees never blind the camera
 vec3 base = vTint.rgb / 255.0; vec2 at = vPlace.xz;
 if (is(4.0)) base = vec3(0.03, 0.04, 0.055);
 else if (is(11.0)) { float n = noise(at * 0.35) * 0.5 + noise(at * 0.06) * 0.5; base *= 0.8 + 0.34 * n + 0.14 * (hash(floor(at * 0.7)) - 0.5) / (1.0 + dist * 0.003); }
 else if (is(12.0)) { // patches, grain and light stones that fade with distance, sealed cracks
  float near = exp(-dist / 260.0), mid = 1.0 / (1.0 + dist * 0.004), g = hash(floor(at * 2.6) + 3.0);
  float crack = 1.0 - smoothstep(0.0, 0.018, abs(noise(at * 0.018 + vec2(4.1, 7.3)) - 0.5)); crack *= step(0.55, noise(at * 0.006));
  base *= 0.88 + 0.2 * noise(at * 0.04) + 0.09 * (noise(at * 0.3) - 0.5) + 0.08 * (hash(floor(at * 1.2)) - 0.5) * mid
   + (0.18 * (hash(floor(at * 5.5) + 17.0) - 0.5) + 0.22 * step(0.94, g) + 0.1 * (g - 0.5)) * near;
  base *= 1.0 - 0.35 * crack * mid;
 }
 if (uWet > 0.0) {
  float puddle = smoothstep(0.35, 0.75, noise(at * 0.012) + noise(at * 0.05) * 0.35);
  if (is(12.0)) { wetness = uWet * (0.55 + 0.45 * puddle); base *= 1.0 - 0.5 * wetness; }
  else if (is(11.0)) { wetness = uWet * 0.3 * puddle; base *= 1.0 - 0.15 * uWet - 0.12 * wetness; }
  else base *= 1.0 - 0.12 * uWet;
 }
 diffuseColor.rgb = pow(base, vec3(2.2));
#endif
`,gE=`
roughnessFactor = is(4.0) ? 0.12 : is(10.0) ? 0.4 : is(12.0) ? mix(0.9, 0.22, wetness) : is(11.0) ? mix(1.0, 0.45, wetness) : 0.85;
`,_E=`
vec3 normal = normalize(vNormal);
if (dot(normal, vViewPosition) < 0.0) normal = -normal;
vec3 nonPerturbedNormal = normal;
`,vE=`
if (uLamp > 0.0) {
 vec3 ray = vPlace - uLampAt; float d = length(ray); ray /= max(d, 0.01); float c = dot(ray, uLampTo);
 float beam = smoothstep(0.8, 0.95, c) + 0.25 * smoothstep(0.35, 0.8, c) * step(d, 260.0);
 vec3 up = inverseTransformDirection(normal, viewMatrix);
 outgoingLight += diffuseColor.rgb * vec3(1.0, 0.93, 0.8) * beam / (1.0 + pow(d / 650.0, 2.0)) * (0.35 + 0.65 * max(dot(up, -ray), 0.0)) * uLamp * 3.2;
}
if (is(4.0) || is(10.0) || wetness > 0.0) {
 vec3 eye = normalize(vPlace - cameraPosition), n = inverseTransformDirection(normal, viewMatrix), r = reflect(eye, n);
 float edge = pow(1.0 - max(dot(n, -eye), 0.0), 4.0);
 vec3 seen = mix(uGroundLight, uSkyLight * 1.6, clamp(r.y * 0.6 + 0.5, 0.0, 1.0));
 if (is(4.0)) outgoingLight += seen * (0.25 + 0.7 * edge);
 else if (is(10.0)) outgoingLight += seen * (0.35 * diffuseColor.rgb + 0.1);
 outgoingLight += uSkyLight * wetness * (0.03 + 0.3 * edge);
}
if (is(2.0) || is(6.0)) outgoingLight = diffuseColor.rgb * (is(2.0) ? 1.36 : 1.0); // lamps and signs shine by themselves
`;function yE(){let e={uSkyLight:{value:new Y},uGroundLight:{value:new Y},uWet:{value:0},uLamp:{value:0},uLampAt:{value:new Y},uLampTo:{value:new Y(1,0,0)},uCar:{value:new Y},uSeeCar:{value:0}},t=t=>{let n=new e3({map:t||null,side:2,shadowSide:2,roughness:.85});return n.onBeforeCompile=t=>{Object.assign(t.uniforms,e),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vPlace;
#ifndef USE_MAP
attribute vec4 tint; varying vec4 vTint;
#endif`).replace(`#include <fog_vertex>`,`#include <fog_vertex>
vec4 place = vec4(transformed, 1.0);
#ifdef USE_BATCHING
place = batchingMatrix * place;
#endif
#ifdef USE_INSTANCING
place = instanceMatrix * place;
#endif
vPlace = (modelMatrix * place).xyz;
#ifndef USE_MAP
vTint = tint;
#endif`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
`+mE).replace(`#include <color_fragment>`,hE).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+gE).replace(`#include <normal_fragment_begin>`,_E).replace(`#include <opaque_fragment>`,vE+`#include <opaque_fragment>`)},n.customProgramCacheKey=()=>`surface`,n};return{shape:t(),picture:e=>t(e),light(t,n){e.uSkyLight.value.set(...t.ambSky),e.uGroundLight.value.set(...t.ambGnd),e.uWet.value=n},lamps(t,n,r){e.uLamp.value=t;let i=Math.cos(n.a),a=Math.sin(n.a);e.uLampAt.value.set(n.x+i*r/2,n.z+6,n.y+a*r/2),e.uLampTo.value.set(i,-.07,a).normalize()},see(t,n){e.uSeeCar.value=+!!t,e.uCar.value.set(n.x,n.z+12,n.y)}}}var bE={fair:{skyTop:[.14,.38,.84],skyHor:[.74,.86,.96],sun:[-.45,.72,-.52],sunCol:[1.55,1.38,1.1],ambSky:[.42,.5,.62],ambGnd:[.2,.23,.16],fog:[.74,.86,.96],fogDen:16e-5,ground:[.24,.44,.2],runoff:[.66,.58,.42],asphalt:[.17,.175,.19],mtn:[[.36,.45,.55],[.55,.66,.76]],snow:!1},ridge:{skyTop:[.16,.22,.5],skyHor:[1,.64,.36],sun:[.78,.2,.4],sunCol:[1.7,1,.55],ambSky:[.34,.34,.5],ambGnd:[.22,.14,.1],fog:[.96,.62,.44],fogDen:18e-5,ground:[.2,.3,.14],runoff:[.55,.42,.3],asphalt:[.19,.18,.2],mtn:[[.3,.2,.28],[.55,.36,.38]],snow:!1},depot:{skyTop:[.5,.55,.62],skyHor:[.8,.82,.84],sun:[-.3,.65,.45],sunCol:[.8,.78,.75],ambSky:[.55,.58,.64],ambGnd:[.28,.28,.3],fog:[.78,.8,.83],fogDen:19e-5,ground:[.42,.42,.4],runoff:[.5,.48,.44],asphalt:[.14,.145,.155],mtn:[[.46,.5,.56],[.62,.66,.7]],snow:!1},ddc:{skyTop:[.18,.42,.86],skyHor:[.8,.89,.97],sun:[-.35,.78,-.45],sunCol:[1.6,1.45,1.2],ambSky:[.46,.54,.66],ambGnd:[.26,.28,.22],fog:[.8,.89,.97],fogDen:13e-5,ground:[.3,.47,.24],runoff:[.58,.58,.56],asphalt:[.15,.155,.17],mtn:[[.4,.5,.6],[.6,.7,.8]],snow:!1},city:{skyTop:[.22,.36,.62],skyHor:[.86,.8,.72],sun:[.55,.5,-.45],sunCol:[1.5,1.3,1.05],ambSky:[.48,.52,.6],ambGnd:[.3,.29,.27],fog:[.8,.76,.72],fogDen:15e-5,ground:[.38,.4,.36],runoff:[.56,.55,.52],asphalt:[.16,.165,.18],mtn:[[.5,.52,.58],[.62,.64,.7]],snow:!1},touge:{skyTop:[.2,.42,.78],skyHor:[.78,.85,.9],sun:[-.42,.66,-.6],sunCol:[1.5,1.36,1.12],ambSky:[.42,.5,.62],ambGnd:[.18,.22,.16],fog:[.72,.8,.86],fogDen:62e-6,ground:[.17,.3,.15],runoff:[.42,.41,.38],asphalt:[.2,.2,.215],mtn:[[.3,.38,.42],[.45,.55,.62]],snow:!1},dirt:{skyTop:[.28,.44,.72],skyHor:[.93,.82,.64],sun:[-.5,.62,.4],sunCol:[1.6,1.4,1.1],ambSky:[.5,.5,.56],ambGnd:[.32,.26,.18],fog:[.88,.8,.66],fogDen:17e-5,ground:[.5,.43,.28],runoff:[.56,.46,.32],asphalt:[.55,.43,.3],mtn:[[.56,.42,.32],[.72,.58,.46]],snow:!1,dirt:!0}},xE=`trees `,SE=`far trees `,CE=`small `,wE=class{constructor(e,t){this.Type=e,this.per=t,this.data=new e(t*3072),this.length=0}room(e){if(this.length+e<=this.data.length)return;let t=new this.Type(Math.max(this.data.length*2,this.length+e));t.set(this.data.subarray(0,this.length)),this.data=t}done(){return this.data.slice(0,this.length)}};function TE(e){let t=new Map,n=e=>{let n=t.get(e);return n||t.set(e,n={position:new wE(Float32Array,3),normal:new wE(Int8Array,4),tint:new wE(Uint8Array,4)}),n};return{add(t,r,i=()=>``){for(let a=0;a<t.length;a+=36){let o=(t[a]+t[a+12]+t[a+24])/3,s=(t[a+2]+t[a+14]+t[a+26])/3,c=Math.max(Math.abs(t[a]-o),Math.abs(t[a+2]-s),Math.abs(t[a+24]-o),Math.abs(t[a+26]-s))>e,l=i(t[a+11]),{position:u,normal:d,tint:f}=n(c||l===`far`?`far`:`${l}${Math.floor(o/e)},${Math.floor(s/e)}`);u.room(9),d.room(12),f.room(12);for(let e=a;e<a+36;e+=12){let n=t[e],i=t[e+2];u.data[u.length++]=n,u.data[u.length++]=r?t[e+1]+A(r,n,i):t[e+1],u.data[u.length++]=i,d.data[d.length++]=t[e+3]*127,d.data[d.length++]=t[e+4]*127,d.data[d.length++]=t[e+5]*127,d.length++;for(let n=6;n<9;n++)f.data[f.length++]=Math.max(0,Math.min(255,Math.round(t[e+n]*255)));f.data[f.length++]=t[e+11]}}},done:()=>Object.fromEntries([...t].map(([e,t])=>[e,{position:t.position.done(),normal:t.normal.done(),tint:t.tint.done()}]))}}function EE(e,t,n,r){for(let i=t;i<e.a.length;i+=12)e.a[i+9]=r,e.a[i+11]+=20*n}function eD(e){let t=[e.main,e.mFR,e.mDH,e.mGLH];return{ms:t,n:t.map(e=>e.a.length),cb:e.rec.b.length,cc:e.rec.c.length}}function tD(e,t,n,r,i,a=0,o=0){e.rec.b.length=t.cb,e.rec.c.length=t.cc;let s=a+o,c=Math.cos(s),l=Math.sin(s),u=[``,`fr`,`dh`,`glh`],d=[],f=.5,p=.5;if(t.ms.forEach((i,a)=>{if(i.a.length<=t.n[a])return;let o=i.a.splice(t.n[a]);for(let e=0;e<o.length;e+=12){let t=o[e]-n,i=o[e+2]-r,a=t*c-i*l,s=t*l+i*c;o[e]=a,o[e+2]=s;let u=o[e+3],d=o[e+5];o[e+3]=u*c-d*l,o[e+5]=u*l+d*c,f=Math.max(f,Math.abs(a)),p=Math.max(p,Math.abs(s))}let s=nD(e.shapes,o,u[a]);d.push(s)}),!d.length)return;let m=Math.max(1,Math.ceil(f/12)),h=Math.max(1,Math.ceil(p/12));for(let t=0;t<=m;t++)for(let i=0;i<=h;i++){let a=-f+2*f*t/m,o=-p+2*p*i/h;if(e.onRoad(n+a*c+o*l,r-a*l+o*c,2))return}let g=Math.max(f,p);e.cap.push({kind:i,x:n,y:r,yaw:a,turn:o,parts:d,big:g})}function nD(e,t,n){for(let r=0;;r++){let i=`${n}|${t.length}|${r}`,a=e.get(i);if(!a)return e.set(i,{vertices:t,texture:n}),i;if(t.every((e,t)=>Math.abs(e-a.vertices[t])<.03))return i}}function rD(e){let{T:t,main:n,E:r,rnd:i,at:a,yawOf:o,onRoad:s,hw:c,n:l}=e,u=e.asp||r.asphalt,d=t.open?l-1:l,f=e=>t.open?Math.min(e+1,l-1):(e+1)%l,p=!!e.dirt,m=new Float32Array(l);for(let e=0;e<l;e++){let n=0;for(let r=-12;r<=12;r++){let i=t.open?h(e+r,0,l-1):((e+r)%l+l)%l;n+=t.kap[i]}m[e]=h(-n/25*c*260,-c*.5,c*.5)}let g=[u[0]*.78,u[1]*.78,u[2]*.8];if(!p)for(let e=0;e<d;e++){let r=f(e),i=t.pts[e],a=t.pts[r],o=t.nrm[e],s=t.nrm[r],l=m[e],u=m[r],d=c*.28;n.quad([i[0]+o[0]*(l-d),.4,i[1]+o[1]*(l-d)],[a[0]+s[0]*(u-d),.4,a[1]+s[1]*(u-d)],[a[0]+s[0]*(u+d),.4,a[1]+s[1]*(u+d)],[i[0]+o[0]*(l+d),.4,i[1]+o[1]*(l+d)],g,12,[0,1,0])}let _=[.62,.56,.46];if(!p)for(let e=0;e<d;e++){let r=t.kap[e];if(Math.abs(r)<1/650)continue;let i=r>0?-1:1,o=f(e),l=t.pts[e],u=t.pts[o],d=t.nrm[e],p=t.nrm[o],m=i*(c+96),h=i*(c+190),g=a(e,0,i*(c+140));s(g[0],g[1],100)||n.quad([l[0]+d[0]*m,.14,l[1]+d[1]*m],[u[0]+p[0]*m,.14,u[1]+p[1]*m],[u[0]+p[0]*h,.14,u[1]+p[1]*h],[l[0]+d[0]*h,.14,l[1]+d[1]*h],_,11,[0,1,0])}let v=0,y=0,b=1;for(let r=0;r<d;r++){let i=Math.hypot(t.pts[f(r)][0]-t.pts[r][0],t.pts[f(r)][1]-t.pts[r][1]);if(v+=i,y+=i,v>300&&r>20){v=0,b=-b;let t=a(r,0,b*(c+165));if(!s(t[0],t[1],120)){let i=eD(e);n.cyl(t[0],0,t[1],1.6,82,6,[.6,.62,.66],10);let s=a(r,0,b*(c+150));n.box(s[0],82,s[1],4,2,30,[.25,.26,.3],0,o(r)),n.box(s[0],80.6,s[1],3.4,.8,26,[1,.98,.9],2,o(r)),tD(e,i,t[0],t[1],`light`,o(r))}}if(y>60&&Math.abs(t.kap[r])<1/1500&&r>30){y=0;let t=Math.floor(r/90)%2?1:-1,i=a(r,0,t*(c+108));if(!s(i[0],i[1],40)){let t=[[0,.2,.62],[.92,.93,.95],[.75,.07,.08],[.1,.1,.12]][(r>>3)%4],a=eD(e);n.box(i[0],4,i[1],56,8,3,t,0,o(r)),n.box(i[0],.6,i[1],57,1.2,3.6,[.2,.2,.22],0,o(r)),tD(e,a,i[0],i[1],`hoard`,o(r))}}}if(!p)for(let r=40;r<d;r++){let i=Math.abs(t.kap[r]),l=Math.abs(t.kap[r-1]);if(!(i>1/520&&l<=1/520))continue;let u=t.kap[r]>0?-1:1;for(let t=1;t<=3;t++){let i=r-t*10;if(i<0)break;let l=a(i,0,u*(c+120));if(s(l[0],l[1],50))continue;let d=eD(e);n.box(l[0],6,l[1],1.2,12,1.2,[.3,.3,.33],0),n.box(l[0],13,l[1],1.2,7,10,[.96,.96,.96],0,o(i));for(let e=0;e<t;e++)n.box(l[0],10.6+e*2.2,l[1],1.4,1.1,7,[.05,.05,.06],0,o(i));tD(e,d,l[0],l[1],`board`,o(i))}}{let t=e.gs||[Math.floor(l*.015)+12,1],r=t[0],i=e.clearRect,u=0;for(let n of[-t[1],t[1]])if(!i||i(r,-88,168,n>0?c+105:-(c+202),n>0?c+202:-(c+105),10)){if(n===t[1]&&e.gs)continue;u=n;break}let d=a(r,40,u*(c+175));if(u&&!s(d[0],d[1],140)){let e=o(r);n.box(d[0],14,d[1],220,28,46,[.86,.87,.9],0,e),n.box(d[0],29,d[1],226,3,52,[0,.2,.6],0,e);for(let t=-4;t<=4;t++){let i=a(r,40+t*24,u*(c+151.5));n.box(i[0],9,i[1],18,18,.8,[.12,.13,.16],0,e)}let t=a(r,40,u*(c+112));n.box(t[0],2.5,t[1],250,5,4,[.85,.85,.88],0,e)}}}function iD(e,t){let n=e.pts.length,r=ta(e),i=e.clen;t=e.open?h(t,0,i):(t%i+i)%i;let a=0,o=e.open?n-1:n;for(;o-a>1;){let e=a+o>>1;r[e]<=t?a=e:o=e}let s=a,c=h((t-r[a])/Math.max(1e-6,r[a+1]-r[a]),0,1),l=t=>e.open?h(t,0,n-1):(t%n+n)%n,u=e.pts[l(s)],d=e.pts[l(s+1)],f=e.nrm[l(s)],p=e.nrm[l(s+1)],m=f[0]+(p[0]-f[0])*c,g=f[1]+(p[1]-f[1])*c,_=Math.hypot(m,g)||1;return m/=_,g/=_,{p:[u[0]+(d[0]-u[0])*c,u[1]+(d[1]-u[1])*c],n:[m,g],i:l(s)}}function aD(e){let{T:t,main:n,hw:r}=e,i=t.feat||[],a=e.asp,o=!!e.dirt,s=o?11:12;if(!i.length)return;let c=o?[a[0]*1.16,a[1]*1.1,a[2]*1.04]:[a[0]*1.25,a[1]*1.25,a[2]*1.25],l=o?[a[0]*.72,a[1]*.68,a[2]*.64]:[.42,.42,.44],u=o?[.22,.17,.12]:[.92,.75,.1],d=[-r-30,-r,r,r+30];for(let a of i){if(x[a.ty]&&x[a.ty].liq){sD(e,a);continue}let i=Math.ceil(a.len/8),o=null;for(let e=0;e<=i;e++){let r=Math.min(a.len,e*8),i=S(a,r)+.75,u=iD(t,a.s0+r),f=d.map((e,t)=>[u.p[0]+u.n[0]*e,t===0||t===3?.2:i,u.p[1]+u.n[1]*e]);o&&(n.quad(o[1],f[1],f[2],o[2],c,s),n.quad(o[0],f[0],f[1],o[1],l,s),n.quad(o[2],f[2],f[3],o[3],l,s)),o=f}if(a.ty===`table`){let e=iD(t,a.s0+128),i=iD(t,a.s0+134),o=a.h+.6,s=(e,t)=>[e.p[0]+e.n[0]*t,o,e.p[1]+e.n[1]*t];n.quad(s(e,-r),s(i,-r),s(i,r),s(e,r),u,0,[0,1,0])}let f=[0];a.ty===`table`&&f.push(130),f.forEach(e=>{let i=iD(t,a.s0+e),o=S(a,e);[-1,1].forEach(t=>{let a=i.p[0]+i.n[0]*t*(r+14),s=i.p[1]+i.n[1]*t*(r+14),c=e?o*.5:0;for(let e=0;e<4;e++)n.box(a,c+2+e*4,s,1.8,4,1.8,e%2?[.95,.95,.95]:[1,.42,.05],0)})})}}function oD(e){let{T:t,main:n,E:r}=e,i=r.ground,a=t.elev,o=a.x0,s=o,c=a.z0,l=t.ww-o,u=t.wh-o,d=Math.ceil((l-s)/40),f=Math.ceil((u-c)/40),p=(l-s)/d,m=(u-c)/f,g=9e3,_=(e,n)=>A(t,e,n)-1.5;[[-9e3,-9e3,t.ww+g,c],[-9e3,u,t.ww+g,t.wh+g],[-9e3,c,s,u],[l,c,t.ww+g,u]].forEach(e=>n.quad([e[0],0,e[1]],[e[2],0,e[1]],[e[2],0,e[3]],[e[0],0,e[3]],i,11,[0,1,0]));let v=(e,t)=>{let n=_(e+8,t)-_(e-8,t),r=_(e,t+8)-_(e,t-8),i=Math.hypot(n,16,r);return[-n/i,16/i,-r/i]};for(let e=0;e<f;e++)for(let t=0;t<d;t++){let r=s+t*p,a=r+p,o=c+e*m,l=o+m,u=(e,t)=>[e,_(e,t),t],d=u(r,o),f=u(a,o),g=u(a,l),y=u(r,l),b=h(1+(d[1]+f[1]+g[1]+y[1])/4*.0012,.8,1.2),x=[i[0]*b,i[1]*b,i[2]*b];n.v(d,v(r,o),x,11),n.v(f,v(a,o),x,11),n.v(g,v(a,l),x,11),n.v(d,v(r,o),x,11),n.v(g,v(a,l),x,11),n.v(y,v(r,l),x,11)}}function sD(e,t){let{T:n,main:r,hw:i}=e,a=N[x[t.ty].liq],o=Math.ceil(t.len/10),s=t.ty===`water`?1.1:.95,c=null;for(let e=0;e<=o;e++){let o=Math.min(t.len,e*10),l=iD(n,t.s0+o),u=Math.sin(Math.PI*o/t.len),d=(i+8)*Math.min(1,.55+.9*u**.5)+6*Math.sin(o*.11+t.s0),f=[[l.p[0]-l.n[0]*d,s,l.p[1]-l.n[1]*d],[l.p[0]+l.n[0]*d,s,l.p[1]+l.n[1]*d]];if(c&&(r.quad(c[0],f[0],f[1],c[1],a.col,0,[0,1,0]),t.ty===`water`)){let e=[.48,.6,.64],t=(e,t,n)=>[e[0]+(t[0]-e[0])*n,s+.05,e[2]+(t[2]-e[2])*n];r.quad(c[0],f[0],t(f[0],f[1],.025),t(c[0],c[1],.025),e,0,[0,1,0]),r.quad(t(c[1],c[0],.025),t(f[1],f[0],.025),f[1],c[1],e,0,[0,1,0])}c=f}if(t.ty===`mud`)for(let e=0;e<26;e++){let a=t.len*(.1+.8*(e*.618%1)),o=iD(n,t.s0+a),s=(e*.377%1-.5)*i*1.6;r.box(o.p[0]+o.n[0]*s,1.2,o.p[1]+o.n[1]*s,6+e%3*3,1.2,5+e%4*2,[.2,.14,.08],0,e)}}var cD=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];function lD(e){let{T:t,TG:n,main:r,E:i,rnd:a,at:o,onRoad:s,farFromTrack:c,hw:l,n:u,areaK:d,mk:f}=e,p=t.ww/2,m=t.wh/2;if(!n){if(t.theme===`fair`||t.theme===`ridge`||t.theme===`ddc`||t.theme===`dirt`){let e=t.theme===`ridge`||t.theme===`dirt`,n=Math.round((t.theme===`dirt`?260:e?520:t.theme===`ddc`?150:380)*d);for(let o=0,s=0;s<n&&o<6e3*d;o++){let n=-1400+a()*(t.ww+2800),o=-1400+a()*(t.wh+2800);if(!c(n,o,150))continue;s++;let l=40+a()*60,u=.75+a()*.5,d=r.a.length,f=[i.ground[0]*.55*u,i.ground[1]*.75*u,i.ground[2]*.55*u];if(r.lathe([[l*.32,0],[l*.32,.2]],8,[f[0]*.5,f[1]*.5,f[2]*.5],0,n+5,.3,o+6),r.cyl(n,0,o,1.8,l*.32,6,[.28,.18,.1],0),e)for(let e=0;e<3;e++){let t=l*.28*(1-e*.22),i=l*.22+e*l*.24;r.cone(n,i,o,t,l*.36,9,f,0)}else r.blob(n,l*.55,o,l*.3,l*.28,l*.3,9,f,0,a);EE(r,d,2,(n*.013+o*.007)%6.28)}if(e)for(let e=0,n=0;n<Math.round(70*d)&&e<2e3*d;e++){let e=-800+a()*(t.ww+1600),i=-800+a()*(t.wh+1600);if(!c(e,i,130))continue;n++;let o=6+a()*18;r.blob(e,o*.4,i,o*1.2,o*.8,o,7,[.4,.34,.32],0,a)}}else{let n=[[.7,.25,.15],[.15,.35,.65],[.78,.62,.12],[.2,.5,.32],[.5,.52,.56],[.6,.12,.14]];for(let e=0,i=0;i<Math.round(70*d)&&e<4e3*d;e++){let e=-200+a()*(t.ww+400),o=-200+a()*(t.wh+400);if(!c(e,o,150))continue;i++;let s=a()<.5?0:Math.PI/2,l=1+(a()*3|0),u=1+(a()*4|0);for(let t=0;t<u;t++)for(let i=0;i<l;i++){let c=n[a()*n.length|0],l=t*14.2*!s,u=t*14.2*!!s;r.box(e+l,6.6+i*13.2,o+u,s?13:32,13,s?32:13,c,0,0)}}for(let e=0,n=0;n<Math.round(14*d)&&e<3e3*d;e++){let e=-300+a()*(t.ww+600),i=-300+a()*(t.wh+600);if(!c(e,i,260))continue;n++;let o=140+a()*120,s=80+a()*60,l=36+a()*26;r.box(e,l/2,i,o,l,s,[.55+a()*.1,.56+a()*.1,.6+a()*.1],0),r.box(e,l+2,i,o+4,4,s+4,[.25,.26,.3],0),r.box(e,l*.45,i+s/2+.3,o*.5,l*.4,.8,[.2,.22,.28],0)}for(let t=0;t<u;t+=70){let n=o(t,0,(t%140?1:-1)*(l+60));if(s(n[0],n[1],20))continue;let i=eD(e);r.cyl(n[0],0,n[1],1.2,70,6,[.35,.36,.4],10),r.box(n[0],72,n[1],14,3,5,[.2,.2,.24],0),r.box(n[0],70.2,n[1],12,.8,4,[1,.96,.8],2),tD(e,i,n[0],n[1],`flood`,0)}}}t.dem||[{R:7e3*f,A:1e3,col:i.mtn[1]}].concat(i.dirt?[{R:4300*f,A:480,col:i.mtn[0]}]:[]).forEach((e,t)=>{let n=a()*6,i=t=>e.A*(.35+.35*Math.abs(Math.sin(t*3+n))+.2*Math.abs(Math.sin(t*7+n*2))+.1*Math.sin(t*17+n*3)*.5+.1);for(let n=0;n<96;n++){let a=n/96*6.28319,o=(n+1)/96*6.28319,s=i(a),c=i(o),l=(e,t,n)=>[p+Math.cos(e)*t,n,m+Math.sin(e)*t],u=[Math.cos((a+o)/2),.6,Math.sin((a+o)/2)],d=.85+.25*Math.sin(a*5+t),f=cD(e.col,.8*d),h=cD(e.col,1.1*d);r.v(l(a,e.R,-100),u,f,0),r.v(l(o,e.R,-100),u,f,0),r.v(l(o,e.R,c),u,h,0),r.v(l(a,e.R,-100),u,f,0),r.v(l(o,e.R,c),u,h,0),r.v(l(a,e.R,s),u,h,0)}})}function uD(e,t){if(fe[e])return fD(e);let n=[.92,.92,.92],r=[.95,.75,.1],i={rings:[],lines:[],boxes:[]};if(e===`fig8`&&([t.c1,t.c2].forEach(e=>{i.rings.push([e[0],e[1],t.r,2.5,n],[e[0],e[1],224,1.5,r])}),i.boxes.push([2280,2460]),i.lines.push([1200,3150,4400,3150,1.5,r])),e===`circle`&&(i.rings.push([2800,1900,700,2.5,n],[2800,1900,500,1.5,r],[2800,1900,900,1.5,r]),i.boxes.push([2800,2700])),e===`slalom`&&([1100,1900,2700].forEach(e=>{i.lines.push([600,e,5e3,e,1.5,r]),i.boxes.push([700,e])}),i.lines.push([4800,800,4800,3e3,2.5,n])),e===`gym`&&(i.boxes.push([800,3e3]),i.lines.push([4300,700,4700,700,2.5,n],[4300,700,4300,1100,2.5,n],[4700,700,4700,1100,2.5,n]),[[1900,2300],[3e3,1300],[3900,2500]].forEach(e=>i.rings.push([e[0],e[1],150,1.5,r]))),e===`open`){[[1500,1900],[2800,1900],[4100,1900]].forEach((e,t)=>i.rings.push([e[0],e[1],[400,600,400][t],2.5,n],[e[0],e[1],[200,300,200][t],1.5,r])),i.boxes.push([2800,2600]);for(let e=800;e<=4800;e+=1e3)i.lines.push([e,500,e,3300,1,[.7,.72,.75]])}return i}function dD(e,t){let n=e.length,r=[],i=[];for(let a=0;a<n;a++){let o=e[(a-1+n)%n],s=e[(a+1)%n],c=s[0]-o[0],l=s[1]-o[1],u=Math.hypot(c,l)||1;c/=u,l/=u,r.push([e[a][0]-l*t,e[a][1]+c*t]),i.push([e[a][0]+l*t,e[a][1]-c*t])}return[r,i]}function fD(e){let t=[.92,.92,.92],n=[.55,.56,.58],r={rings:[],lines:[],boxes:[],bands:[]},i=(e,t,n)=>dD(e,60).forEach(e=>{for(let i=0;i<e.length;i++){let a=e[i],o=e[(i+1)%e.length];r.lines.push([a[0],a[1],o[0],o[1],n,t])}});for(let t in de)t!==e&&i(de[t],n,.8);if(de[e]){i(de[e],t,1.6),r.bands.push([de[e],56]);let n=be(e);r.boxes.push([n[0]+Math.cos(n[2])*30,n[1]+Math.sin(n[2])*30,n[2]])}else{let e=be(`mlfull`);r.boxes.push([e[0]+Math.cos(e[2])*30,e[1]+Math.sin(e[2])*30,e[2]])}return r}function pD(e){let t=e.map((e,t)=>t),n=[],r=0;for(let t=0,n=e.length-1;t<e.length;n=t++)r+=e[n][0]*e[t][1]-e[t][0]*e[n][1];let i=r>0,a=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),o=0;for(;t.length>3&&o++<5e3;){let r=!1;for(let o=0;o<t.length;o++){let s=t[(o-1+t.length)%t.length],c=t[o],l=t[(o+1)%t.length],u=e[s],d=e[c],f=e[l],p=a(u,d,f);if(i?p<=0:p>=0)continue;let m=!0;for(let n of t){if(n===s||n===c||n===l)continue;let t=e[n],r=a(u,d,t),o=a(d,f,t),p=a(f,u,t);if(i?r>0&&o>0&&p>0:r<0&&o<0&&p<0){m=!1;break}}if(m){n.push([u,d,f]),t.splice(o,1),r=!0;break}}if(!r)break}return t.length===3&&n.push(t.map(t=>e[t])),n}function mD(e){let{T:t,main:n,E:r,pad:i}=e,a=r.asphalt,o=i.poly,s=o.length,c=[a[0]*.78,a[1]*.78,a[2]*.8];pD(o).forEach(([e,t,r])=>n.tri([e[0],.3,e[1]],[t[0],.3,t[1]],[r[0],.3,r[1]],a,12,[0,1,0]));let l=0,u=0;o.forEach(e=>{l+=e[0]/s,u+=e[1]/s});let d=(e,t)=>{let n=o[(e-1+s)%s],r=o[e],i=o[(e+1)%s],a=0,c=0;[[n,r],[r,i]].forEach(([e,t])=>{let n=t[0]-e[0],r=t[1]-e[1],i=Math.hypot(n,r)||1;a+=r/i,c-=n/i});let d=Math.hypot(a,c)||1;return a/=d,c/=d,(r[0]-l)*a+(r[1]-u)*c<0&&(a=-a,c=-c),[r[0]+a*t,r[1]+c*t]};for(let e=0;e<s;e++){let t=(e+1)%s,r=o[e],i=o[t],a=d(e,40),c=d(t,40);n.quad([r[0],.25,r[1]],[i[0],.25,i[1]],[c[0],.25,c[1]],[a[0],.25,a[1]],[.6,.6,.6],11,[0,1,0]);let l=Math.hypot(i[0]-r[0],i[1]-r[1]),u=-Math.atan2(i[1]-r[1],i[0]-r[0]);n.box((r[0]+i[0])/2,1.5,(r[1]+i[1])/2,l,3,4,[.8,.8,.8],0,u)}let f=uD(t.layout,e.pad);f.bands.forEach(([e,t])=>{let[r,i]=dD(e,t);for(let e=0;e<r.length;e++){let t=(e+1)%r.length;n.quad([r[e][0],.42,r[e][1]],[r[t][0],.42,r[t][1]],[i[t][0],.42,i[t][1]],[i[e][0],.42,i[e][1]],c,12,[0,1,0])}}),f.lines.forEach(([e,t,r,i,a,o])=>{let s=Math.hypot(r-e,i-t)||1,c=-(i-t)/s*a,l=(r-e)/s*a;n.quad([e+c,.6,t+l],[r+c,.6,i+l],[r-c,.6,i-l],[e-c,.6,t-l],o,0,[0,1,0])}),f.boxes.forEach(([e,t,r])=>{let i=Math.cos(r||0),a=Math.sin(r||0),o=(n,r)=>[e+i*n-a*r,.65,t+a*n+i*r];for(let e=0;e<6;e++)for(let t=0;t<2;t++){let r=-10+t*10,i=-60+e*20;n.quad(o(r,i),o(r+10,i),o(r+10,i+20),o(r,i+20),(e+t)%2?[.95,.95,.95]:[.05,.05,.05],0,[0,1,0])}});for(let e=0;e<s;e+=4){let t=d(e,75);n.box(t[0],55,t[1],5,110,5,[.55,.57,.6],10),n.box(t[0],112,t[1],30,10,4,[.25,.26,.3],0),n.box(t[0],112,t[1]+2.2,26,7,.6,[1,.98,.9],2)}{let e=d(Math.floor(s*.45),260);n.box(e[0],22,e[1],180,44,70,[.82,.83,.86],0),n.box(e[0],46,e[1],190,4,80,[0,.2,.6],0)}for(let e=0;e<s;e++){let t=(e+1)%s,r=d(e,120),i=d(t,120),a=Math.hypot(i[0]-r[0],i[1]-r[1]),o=-Math.atan2(i[1]-r[1],i[0]-r[0]);for(let e=0;e<a;e+=45)n.box(r[0]+(i[0]-r[0])*e/a,10,r[1]+(i[1]-r[1])*e/a,1.2,20,1.2,[.5,.52,.55],10);n.box((r[0]+i[0])/2,19,(r[1]+i[1])/2,a,1,1,[.5,.52,.55],10,o),n.box((r[0]+i[0])/2,10,(r[1]+i[1])/2,a,14,.3,[.55,.6,.55],0,o)}}function hD(e){if(B(e.T)===`ml`){mD(e);return}let{T:t,main:n,E:r,pad:i}=e,a=r.asphalt;n.quad([i.x0,.3,i.z0],[i.x1,.3,i.z0],[i.x1,.3,i.z1],[i.x0,.3,i.z1],a,12,[0,1,0]),[[i.x0-40,i.z0-40,i.x1+40,i.z0],[i.x0-40,i.z1,i.x1+40,i.z1+40],[i.x0-40,i.z0,i.x0,i.z1],[i.x1,i.z0,i.x1+40,i.z1]].forEach(e=>n.quad([e[0],.25,e[1]],[e[2],.25,e[1]],[e[2],.25,e[3]],[e[0],.25,e[3]],[.6,.6,.6],11,[0,1,0]));let o=(e,t,r,i,a)=>{let o=Math.max(48,Math.round(t/7));for(let s=0;s<o;s++){let c=s/o*6.28319,l=(s+1)/o*6.28319,u=(t,n)=>[e[0]+Math.cos(t)*n,a||.6,e[1]+Math.sin(t)*n];n.quad(u(c,t-r),u(l,t-r),u(l,t+r),u(c,t+r),i,0,[0,1,0])}},s=uD(t.layout,e.pad),c=[a[0]*.8,a[1]*.8,a[2]*.82];s.rings.forEach(e=>{e[3]>2&&o([e[0],e[1]],e[2],26,c,.42)}),s.rings.forEach(e=>o([e[0],e[1]],e[2],e[3],e[4])),s.lines.forEach(([e,t,r,i,a,o])=>{let s=Math.hypot(r-e,i-t)||1,c=-(i-t)/s*a,l=(r-e)/s*a;n.quad([e+c,.6,t+l],[r+c,.6,i+l],[r-c,.6,i-l],[e-c,.6,t-l],o,0,[0,1,0])}),s.boxes.forEach(([e,t])=>{for(let r=0;r<3;r++)for(let i=0;i<6;i++){let a=e-60+i*20,o=t-30+r*20;n.quad([a,.65,o],[a+20,.65,o],[a+20,.65,o+20],[a,.65,o+20],(r+i)%2?[.95,.95,.95]:[.05,.05,.05],0,[0,1,0])}}),[[i.x0-70,i.z0-70],[i.x1+70,i.z0-70],[i.x0-70,i.z1+70],[i.x1+70,i.z1+70],[(i.x0+i.x1)/2,i.z0-70],[(i.x0+i.x1)/2,i.z1+70]].forEach(([e,t])=>{n.box(e,55,t,5,110,5,[.55,.57,.6],10),n.box(e,112,t,30,10,4,[.25,.26,.3],0),n.box(e,112,t+2.2,26,7,.6,[1,.98,.9],2)});{let e=i.x1+190,t=(i.z0+i.z1)/2;n.box(e,40,t,60,80,60,[.82,.83,.86],0),n.box(e,88,t,74,16,74,[.25,.3,.38],4),n.box(e,98,t,80,4,80,[0,.2,.6],0),n.box(e-34,10,t,2,20,40,[.12,.13,.16],0)}for(let e=i.x0-110;e<=i.x1+110;e+=40)[i.z0-110,i.z1+110].forEach(t=>n.box(e,10,t,1.2,20,1.2,[.5,.52,.55],10));for(let e=i.z0-110;e<=i.z1+110;e+=40)[i.x0-110,i.x1+110].forEach(t=>n.box(t,10,e,1.2,20,1.2,[.5,.52,.55],10));[[i.x0-110,i.z0-110,i.x1+110,i.z0-110],[i.x0-110,i.z1+110,i.x1+110,i.z1+110],[i.x0-110,i.z0-110,i.x0-110,i.z1+110],[i.x1+110,i.z0-110,i.x1+110,i.z1+110]].forEach(([e,t,r,i])=>{let a=(e+r)/2,o=(t+i)/2,s=Math.hypot(r-e,i-t),c=-Math.atan2(i-t,r-e);n.box(a,19,o,s,1,1,[.5,.52,.55],10,c),n.box(a,10,o,s,14,.3,[.55,.6,.55],0,c)})}function gD(e){let{T:t,TG:n,main:r,mArch:i,E:a,at:o,yawOf:s,hw:c,n:l,dirt:u,asp:d}=e,f=t.width,p=[t].concat(t.br||[]),m=(e,n,i,a,o,s)=>{let c=e.pts.length,l=e.open?c-1:c;for(let u=0;u<l;u++){let l=(u+1)%c,d=o(u,e);if(!d)continue;let f=e.pts[u],p=e.pts[l],m=e.nrm[u],h=e.nrm[l],g=typeof n==`function`?n(u):n,_=typeof i==`function`?i(u):i,v=typeof n==`function`?n(l):n,y=typeof i==`function`?i(l):i,b=e===t&&t.elev&&t.elev.eh,x=(e,n,r)=>b?a+b[r]-A(t,e,n):a,S=[f[0]+m[0]*g,0,f[1]+m[1]*g],C=[p[0]+h[0]*v,0,p[1]+h[1]*v],w=[p[0]+h[0]*y,0,p[1]+h[1]*y],T=[f[0]+m[0]*_,0,f[1]+m[1]*_];S[1]=x(S[0],S[2],u),C[1]=x(C[0],C[2],l),w[1]=x(w[0],w[2],l),T[1]=x(T[0],T[2],u),r.quad(S,C,w,T,d,s,[0,1,0])}},h=new Map;p.forEach((e,t)=>e.pts.forEach(e=>{let n=Math.floor(e[0]/120)+`,`+Math.floor(e[1]/120),r=h.get(n);r||h.set(n,r=[]),r.push(e[0],e[1],t)}));let g=(e,t,n,r)=>{let i=Math.floor(e/120),a=Math.floor(t/120),o=n*n,s=Math.ceil(n/120);for(let n=-s;n<=s;n++)for(let c=-s;c<=s;c++){let s=h.get(i+n+`,`+(a+c));if(s)for(let n=0;n<s.length;n+=3){if(s[n+2]===r)continue;let i=s[n]-e,a=s[n+1]-t;if(i*i+a*a<o)return!0}}return!1},_=p.length>1,v=(e,t,n)=>{let r=e.pts[t],i=e.nrm[t];return[r[0]+i[0]*n,r[1]+i[1]*n]},y=(e,t,n,r,i)=>{if(!_)return!1;let a=v(e,n,r);return g(a[0],a[1],i,t)};p.forEach((r,i)=>{let o=(e,t,n,i,a)=>m(r,e,t,n,i,a);if(n){let n=(n,i)=>{if(r!==t)return a.runoff;let o=v(r,n,i),s=ea(e.sim,t,o[0],o[1]);return Math.abs(s.mi-n)>30&&s.d<c+10?null:a.runoff};o(c,c+16,.12,e=>n(e,c+12),11),o(-c-16,-c,.12,e=>n(e,-c-12),11)}else o(c+14,c+95,.12,()=>a.runoff,11),o(-c-95,-c-14,.12,()=>a.runoff,11);if(o(-c,c,.3+i*.01,()=>d,u?11:12),u){let e=[d[0]*.78,d[1]*.76,d[2]*.74];[-1,1].forEach(n=>o(n*c*.4-7,n*c*.4+7,(t.elev?.9:.36)+i*.01,()=>e,11))}let s=e=>!u&&!n&&Math.abs(r.kap[e])>1/1100,l=e=>Math.floor(e/3)%2?[.85,.08,.1]:[.95,.95,.95];o(c,c+15,.5,e=>s(e)&&r.kap[e]>0&&!y(r,i,e,c+7,c+8)?l(e):null,0),o(-c-15,-c,.5,e=>s(e)&&r.kap[e]<0&&!y(r,i,e,-c-7,c+8)?l(e):null,0),u||(o(c-12,c-7,.6,e=>y(r,i,e,c-9,c)?null:[.92,.92,.92],0),o(-c+7,-c+12,.6,e=>y(r,i,e,-c+9,c)?null:[.92,.92,.92],0)),n&&n.centre===`yellow`?o(-2.2,2.2,.6,e=>y(r,i,e,0,c)?null:[.92,.72,.18],0):n?o(-1.4,1.4,.6,e=>e%12<6&&!y(r,i,e,0,c)?[.92,.92,.92]:null,0):u||o(-1.6,1.6,.6,e=>e%7<3&&!y(r,i,e,0,c)?i?[.95,.55,.15]:[.9,.78,.3]:null,0)});let b=e=>{let n=t.pts[e],i=t.tan[e],a=t.nrm[e],o=Math.floor(f/12);for(let e=0;e<3;e++)for(let t=0;t<o;t++){let o=-f/2+t*12,s=o+12,c=(e-1)*12,l=c+12,u=(e,t)=>[n[0]+i[0]*e+a[0]*t,.7,n[1]+i[1]*e+a[1]*t];r.quad(u(c,o),u(c,s),u(l,s),u(l,o),(e+t)%2?[.95,.95,.95]:[.05,.05,.05],0,[0,1,0])}},x=(e,n,a)=>{let o=t.pts[e],l=t.tan[e],u=t.nrm[e],d=s(e),f=c+34;[-1,1].forEach(e=>{let t=[o[0]+u[0]*e*f,o[1]+u[1]*e*f];r.box(t[0],40,t[1],8,80,8,n,0,d),r.box(t[0],40,t[1],8.4,10,8.4,a,0,d)}),r.box(o[0],80,o[1],10,12,f*2+8,n,0,d);let p=f*2-4,m=[o[0]-u[0]*p/2,o[1]-u[1]*p/2],h=[o[0]+u[0]*p/2,o[1]+u[1]*p/2];[[-1,1],[1,0]].forEach(([e,t])=>{let n=l[0]*5.3*e,r=l[1]*5.3*e,a=[m[0]+n,52,m[1]+r],o=[h[0]+n,52,h[1]+r],s=[h[0]+n,79,h[1]+r],c=[m[0]+n,79,m[1]+r];i.quad(a,o,s,c,[1,1,1],5,[l[0]*e,0,l[1]*e],e<0?[0,0,1,1]:[1,0,0,1])})};if(b(0),x(0,[.1,.12,.18],[0,.2,.6]),t.open){let t=Math.max(1,l-6);b(t),x(t,[.12,.1,.1],[.75,.08,.1]),[[0,-70,-1],[l-1,70,1]].forEach(([t,n])=>{for(let i=-c-60;i<=c+60;i+=12.5){let a=o(t,n,i),s=eD(e);for(let e=0;e<3;e++)r.cyl(a[0],e*4.2,a[1],6.2,4.2,9,e%2?[.9,.9,.92]:[.07,.07,.08],0);tD(e,s,a[0],a[1],`tyres`,0)}})}}function _D(e){let{T:t,main:n,rnd:r,at:i,yawOf:a,onRoad:o,clearRect:s,hw:c,n:l}=e;if(t.pad)return;let u=t.open?l-14:l,d=[];for(let e=12;e<u;e++){let n=Math.abs(t.kap[e]);if(n<1/520)continue;let r=Math.abs(t.kap[(e-1+l)%l]),i=Math.abs(t.kap[(e+1)%l]);if(!(n<r||n<i)&&!d.some(t=>Math.abs(t-e)<l/7)&&(d.push(e),d.length>=5))break}let f=[[.93,.76,.62],[.78,.57,.42],[.55,.38,.26],[.36,.24,.16]],p=[[.85,.1,.12],[.1,.3,.85],[.95,.95,.95],[.95,.75,.1],[.15,.15,.18],[.1,.55,.25],[.95,.45,.1]];for(let l of d){let u=t.kap[l]>0?-1:1,d=a(l),m=i(l,0,u*(c+200));if(o(m[0],m[1],120)||s&&!s(l,-64,64,u>0?c+166:-(c+214),u>0?c+214:-(c+166),10)||(e.cap||[]).some(e=>(e.x-m[0])**2+(e.y-m[1])**2<12100))continue;let h=i(l,0,u*(c+172));n.box(h[0],2.5,h[1],120,5,2,[.78,.78,.8],0,d);for(let e=-58;e<=58;e+=14.5){let t=i(l,e,u*(c+172));n.box(t[0],13,t[1],.7,26,.7,[.55,.56,.6],10,d)}let g=i(l,0,u*(c+172));n.box(g[0],26,g[1],118,.6,.6,[.55,.56,.6],10,d);for(let e=0;e<3;e++){let t=i(l,0,u*(c+186+e*9));n.box(t[0],e*2.2+.6,t[1],112,1.2,8,[.5,.52,.48],0,d);for(let t=-52;t<=52;t+=3.6){if(r()<.22)continue;let a=i(l,t+(r()-.5)*1.2,u*(c+186+e*9)),o=e*2.2+1.2,s=n.a.length;n.box(a[0],o+2.4,a[1],2.4,4.8,1.8,p[r()*p.length|0],0,d),n.box(a[0],o+5.6,a[1],1.5,1.6,1.5,f[r()*f.length|0],0,d),EE(n,s,1,r())}}e.crowd.push([m[0],m[1]])}}function vD(e){let t=e.T;if(!e.zones)return;let n=St(t);if(!n.length)return;let r=e.main,i=e.hw,a=t.pts.length,o=.64,s=e=>t.open?h(e,0,a-1):(e%a+a)%a,c=(t,n,r,i)=>{let a=e.at(t,n,r);return[a[0],i,a[1]]},l=e=>{for(let t=0;t<8;t++){let n=-i+2*i*t/8,a=-i+2*i*(t+1)/8,s=t%2?[.95,.95,.95]:[.86,.18,.74];r.quad(c(e,-6,n,o),c(e,6,n,o),c(e,6,a,o),c(e,-6,a,o),s,0,[0,1,0])}};n.forEach(t=>{l(t.i0),l(s(t.i0+t.len)),t.clips.forEach(n=>{let a=s(t.i0+n.r),o=n.side,l=n.inner?[.92,.16,.12]:[.15,.48,.96],u=o*(i-46),d=o*(i-2),f=(e,t,n,i)=>r.quad(c(a,e,n,.66),c(a,t,n,.66),c(a,t,i,.66),c(a,e,i,.66),l,0,[0,1,0]);f(-26,26,u,u+o*4),f(-26,26,d-o*4,d),f(-26,-22,u,d),f(22,26,u,d);let p=e.at(a,0,o*(i+24)),m=eD(e);r.box(p[0],22,p[1],3,44,3,[.95,.95,.95],0,e.yawOf(a)),r.box(p[0],40,p[1],2,8,16,l,0,e.yawOf(a)),tD(e,m,p[0],p[1],`zflag`,0,e.yawOf(a))})})}function yD(e){let t=e.T;if(t.pad)return;let n=e.mGLH,r=e.main,i=e.hw,a=t.pts.length,o=900,s=0;for(let c=30;c<(t.open?a-30:a);c++){let l=(c+1)%a;if((o+=Math.hypot(t.pts[l][0]-t.pts[c][0],t.pts[l][1]-t.pts[c][1]))<1500||Math.abs(t.kap[c])>1/1400)continue;let u=s%2?1:-1,d=e.at(c,0,u*(i+150)),f=t.tan[c],p=t.nrm[c];if(e.onRoad(d[0],d[1],90))continue;o=0,s++;let m=-f[0]*.86-p[0]*u*.5,h=-f[1]*.86-p[1]*u*.5,g=Math.hypot(m,h);m/=g,h/=g;let _=h,v=-m,y=[d[0]-_*92/2,22,d[1]-v*92/2],b=[d[0]+_*92/2,22,d[1]+v*92/2],x=[b[0],65.98598949211909,b[2]],S=[y[0],65.98598949211909,y[2]],C=eD(e);n.quad(y,b,x,S,[1,1,1],5,[m,0,h],[0,0,1,1]);let w=Math.atan2(-v,_),T=d[0]-m*1.2,E=d[1]-h*1.2;r.box(T,43.992994746059544,E,96,47.98598949211909,1.6,[.08,.09,.12],0,w),[-.34,.34].forEach(e=>r.cyl(T+_*92*e,0,E+v*92*e,1.8,24,8,[.3,.31,.35],10)),tD(e,C,d[0],d[1],`glh`,w)}}function bD(e){let{T:t,main:n,at:r,yawOf:i,hw:a,n:o,rnd:s,onRoad:c}=e,l=[],u=[];for(let e=40;e<o-40;e++){let n=Math.abs(t.kap[e]);n>.005&&n>=Math.abs(t.kap[e-1])&&n>=Math.abs(t.kap[e+1])&&u.push(e)}u.sort((e,n)=>Math.abs(t.kap[n])-Math.abs(t.kap[e]));for(let e of u)if(!l.some(t=>Math.abs(t-e)<o/9)&&(l.push(e),l.length>=6))break;let d=[[.85,.1,.12],[.1,.3,.85],[.95,.95,.95],[.95,.75,.1],[.15,.15,.18],[.1,.55,.25],[.95,.45,.1]],f=[[.93,.76,.62],[.78,.57,.42],[.55,.38,.26]];e.rec.off++;for(let o of l){let l=t.kap[o]>0?1:-1,u=0;for(let e=0;e<40&&u<16;e++){let e=r(o,(s()-.5)*70,l*(a+34+s()*34));if(c(e[0],e[1],26))continue;if(t.elev){let n=t.elev.raw(e[0],e[1]),r=t.elev.eh[o];if(Math.abs(n-r)>45)continue}let p=n.a.length,m=i(o);n.box(e[0],2.6,e[1],2.4,5.2,1.8,d[s()*d.length|0],0,m),n.box(e[0],6,e[1],1.5,1.6,1.5,f[s()*f.length|0],0,m),EE(n,p,1,s()),u++}u&&e.crowd.push(r(o,0,l*(a+50)))}e.rec.off--}function xD(e){let{T:t,TG:n,main:r,mFR:i,mDH:a,rnd:o,at:s,yawOf:c,onRoad:l,clearRect:u,hw:d,n:f,dirt:p}=e;if(!n){let n=-1,i=1,a=Math.floor(f*.015)+12;for(let e=0;e<Math.min(f-30,400)&&n<0;e+=3)for(let r of[1,-1]){let o=t.open?a+e:(a+e)%f;if(t.open&&o>f-30)break;if(u(o,-14,154,r>0?d+105:-(d+175),r>0?d+175:-(d+105),12)){n=o,i=r;break}}if(n>=0){e.gs=[n,i];for(let t=0;t<3;t++){let a=i*(d+120+t*16),l=7+t*9,u=s(n,70,a);r.box(u[0],l/2,u[1],160,l,15,[.45,.47,.52],0,c(n));for(let e=-76;e<=76;e+=4.2){if(o()<.18)continue;let t=s(n,70+e,a-+i+i*-.5),u=[[.85,.1,.12],[.1,.3,.85],[.95,.95,.95],[.95,.75,.1],[.15,.15,.18]][o()*5|0],d=r.a.length;r.box(t[0],l+1.4,t[1],2.6,2.8,2.6,u,0,c(n)),r.box(t[0],l+3.5,t[1],1.7,1.5,1.7,[.85,.66,.5],0,c(n)),EE(r,d,1,o())}e.crowd.push([u[0],u[1]])}let t=s(n,70,i*(d+152));r.box(t[0],43,t[1],164,2,40,[.9,.9,.93],0,c(n)),[-78,78].forEach(e=>{let t=s(n,70+e,i*(d+152));r.box(t[0],21,t[1],3,42,3,[.3,.3,.35],0,c(n))})}}let m=0,h=0,g=0,_=500;for(let o=0;o<(n?0:f);o++){let n=Math.hypot(t.pts[(o+1)%f][0]-t.pts[o][0],t.pts[(o+1)%f][1]-t.pts[o][1]);if(m+=n,_+=n,m>330&&o>40&&o<f-30){m=0,h++;let n=h%2?1:-1,a=s(o,0,n*(d+130)),u=t.tan[o],f=t.nrm[o];if(l(a[0],a[1],30))continue;let p=eD(e);r.cyl(a[0],0,a[1],.9,52,6,[.8,.8,.82],10);let g=n>0?-19.2:1.2,_=n>0?-1.2:19.2,v=[a[0]+u[0]*g,26,a[1]+u[1]*g],y=[a[0]+u[0]*_,26,a[1]+u[1]*_],b=[y[0],52,y[2]],x=[v[0],52,v[2]];{let e=n>0?[1,0,0,1]:[0,0,1,1],t=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],r=i.a.length;for(let r=0;r<8;r++){let a=r/8,o=(r+1)/8;i.quad(t(v,y,a),t(v,y,o),t(x,b,o),t(x,b,a),[1,1,1],5,[f[0]*n,0,f[1]*n],[e[0]+(e[2]-e[0])*a,e[1],e[0]+(e[2]-e[0])*o,e[3]])}for(let e=r;e<i.a.length;e+=12)i.a[e+11]+=60}tD(e,p,a[0],a[1],`flag`,0,c(o))}if(_>1050&&o>60&&o<f-60){_=0,g++;let n=g%2?-1:1,i=s(o,0,n*(d+175)),u=t.tan[o],f=t.nrm[o];if(l(i[0],i[1],60))continue;let p=eD(e);[-30,30].forEach(e=>r.box(i[0]+u[0]*e,15,i[1]+u[1]*e,2.4,30,2.4,[.25,.27,.32],0,c(o)));let m=[i[0]-u[0]*38,26,i[1]-u[1]*38],h=[i[0]+u[0]*38,26,i[1]+u[1]*38],v=[i[0]+u[0]*38,80,i[1]+u[1]*38],y=[i[0]-u[0]*38,80,i[1]-u[1]*38];a.quad(m,h,v,y,[1,1,1],5,[f[0]*n,0,f[1]*n],n>0?[1,0,0,1]:[0,0,1,1]),r.box(i[0],26,i[1],1.6,1.6,80,[.1,.1,.12],0,c(o)),tD(e,p,i[0],i[1],`bill`,c(o))}}if(!n){let n=0;for(let i=0;i<f;i++){let a=t.kap[i];if(n+=10,Math.abs(a)>1/620&&n>26){n=0;let o=s(i,0,(a>0?-1:1)*(d+78));if(t.open&&(i<8||i>f-8)||l(o[0],o[1],12))continue;if(p){let t=eD(e);r.box(o[0],3.5,o[1],15,7,9,[.84,.72,.38],0,c(i)),r.box(o[0],10.5,o[1],15,7,9,[.8,.68,.34],0,c(i)),tD(e,t,o[0],o[1],`hay`,c(i));continue}let u=eD(e);for(let e=0;e<3;e++)r.cyl(o[0],e*4.2,o[1],6.2,4.2,9,e%2?[.9,.9,.92]:[.07,.07,.08],0);tD(e,u,o[0],o[1],`tyres`,0)}}}}function SD(e){let{T:t,main:n,E:r}=e,i=t.elev.area,a=t.width/2,o=r.ground,s=(e,n)=>A(t,e,n)-1.5,c=(n,r)=>{let i=A(t,n,r)-1.5,o=ea(e.sim,t,n,r).d;return o<a+90&&(i-=16*Math.min(1,(a+90-o)/50)),i},l=s,u=i.x0,d=i.z0,f=Math.floor((i.nx-1)*i.G/500),p=Math.floor((i.nz-1)*i.G/500),m=new Uint8Array(f*p),h=a+520;t.pts.forEach((e,t)=>{if(t%4)return;let n=Math.floor((e[0]-h-u)/500),r=Math.floor((e[0]+h-u)/500),i=Math.floor((e[1]-h-d)/500),a=Math.floor((e[1]+h-d)/500);for(let e=Math.max(0,n);e<=Math.min(f-1,r);e++)for(let t=Math.max(0,i);t<=Math.min(p-1,a);t++)m[t*f+e]=1});let g=[.36,.35,.31],_=(e,t,n)=>{let r=l(e+n,t)-l(e-n,t),i=l(e,t+n)-l(e,t-n),a=Math.hypot(r,2*n,i);return[-r/a,2*n/a,-i/a]},v=(e,t)=>{let n=Math.min(1,Math.max(0,(.86-e[1])/.22)),r=.92+.1*Math.sin(t*.0011);return[(o[0]+(g[0]-o[0])*n)*r,(o[1]+(g[1]-o[1])*n)*r,(o[2]+(g[2]-o[2])*n)*r]},y=(e,t)=>e>=0&&t>=0&&e<f&&t<p&&m[t*f+e]===1;for(let e=0;e<p;e++)for(let t=0;t<f;t++){let r=u+t*500,i=d+e*500;if(l=s,!y(t,e)){let e=(e,t)=>[e,l(e,t),t],t=e(r,i),a=e(r+500,i),o=e(r+500,i+500),s=e(r,i+500),c=_(r,i,60),u=_(r+500,i,60),d=_(r+500,i+500,60),f=_(r,i+500,60);n.v(t,c,v(c,t[1]),11),n.v(a,u,v(u,a[1]),11),n.v(o,d,v(d,o[1]),11),n.v(t,c,v(c,t[1]),11),n.v(o,d,v(d,o[1]),11),n.v(s,f,v(f,s[1]),11);continue}l=c;let a=l(r,i),o=l(r+500,i),f=l(r,i+500),p=l(r+500,i+500),m=!y(t-1,e),h=!y(t+1,e),g=!y(t,e-1),b=!y(t,e+1),x=[];for(let e=0;e<=8;e++)for(let t=0;t<=8;t++){let n=r+500*t/8,s=i+500*e/8,c;c=t===0&&m?a+(f-a)*e/8:t===8&&h?o+(p-o)*e/8:e===0&&g?a+(o-a)*t/8:e===8&&b?f+(p-f)*t/8:l(n,s);let u=_(n,s,20);x.push([[n,c,s],u,v(u,c)])}for(let e=0;e<8;e++)for(let t=0;t<8;t++){let r=x[e*9+t],i=x[e*9+t+1],a=x[(e+1)*9+t+1],o=x[(e+1)*9+t],s=r[0][0],c=r[0][2],u=62.5,d=l(s+u/2,c+u/2),f=(r[0][1]+i[0][1]+a[0][1]+o[0][1])/4;if(Math.abs(d-f)>5){let e=[];for(let t=0;t<=4;t++)for(let n=0;n<=4;n++){let d=s+u*n/4,f=c+u*t/4,p=n/4,m=t/4,h;h=n===0||n===4||t===0||t===4?(r[0][1]*(1-p)+i[0][1]*p)*(1-m)+(o[0][1]*(1-p)+a[0][1]*p)*m:l(d,f);let g=_(d,f,8);e.push([[d,h,f],g,v(g,h)])}for(let t=0;t<4;t++)for(let r=0;r<4;r++){let i=e[t*5+r],a=e[t*5+r+1],o=e[(t+1)*5+r+1],s=e[(t+1)*5+r];n.v(i[0],i[1],i[2],11),n.v(a[0],a[1],a[2],11),n.v(o[0],o[1],o[2],11),n.v(i[0],i[1],i[2],11),n.v(o[0],o[1],o[2],11),n.v(s[0],s[1],s[2],11)}}else n.v(r[0],r[1],r[2],11),n.v(i[0],i[1],i[2],11),n.v(a[0],a[1],a[2],11),n.v(r[0],r[1],r[2],11),n.v(a[0],a[1],a[2],11),n.v(o[0],o[1],o[2],11)}}}function CD(e){let{T:t,main:n,at:r,yawOf:i,hw:a,n:o,rnd:s}=e,c=t.elev,l=c&&c.eh,u=(e,t)=>{if(!c)return 0;let n=-1e9,i=1e9;for(let o of[a+30,a+70,a+150]){let s=r(e,0,t*o),u=(o<a+100?c.f(s[0],s[1]):c.raw(s[0],s[1]))-l[e];n=Math.max(n,u),i=Math.min(i,u)}return n>25?n:i},d=[.9,.9,.88],f=[.55,.56,.58],p=[.6,.6,.57],m=(e,t,i,a,o,s,c,l)=>{let u=r(e,0,i),d=r(t,0,i),f=Math.hypot(d[0]-u[0],d[1]-u[1]);f<1||n.box((u[0]+d[0])/2,s,(u[1]+d[1])/2,f+.6,a,o,c,l,-Math.atan2(d[1]-u[1],d[0]-u[0]))},h=[[],[]],g=[[],[]],_=e.walls;[1,-1].forEach((n,i)=>{for(let s=0;s<o-1;s+=4){let l=u(Math.min(o-1,s+2),n),d=t.kap[s],f=(d>0?-1:1)===n&&Math.abs(d)>.0025,p=r(s,0,n*(a+12)),m=r(Math.min(o-1,s+4),0,n*(a+12)),_=r(Math.min(o-1,s+2),0,n*(a+12));h[i].push(e.onRoad(p[0],p[1],5)||e.onRoad(m[0],m[1],5)||e.onRoad(_[0],_[1],5)?3:l<-25||f||!c?l>40?2:1:l>40?2:0),g[i].push(l)}}),[1,-1].forEach((s,c)=>{let u=h[c];for(let h=0;h<u.length;h++){let v=h*4,y=Math.min(o-1,v+4);if(!(v<6||v>o-8)){if(u[h]===1){m(v,y,s*(a+9),3.4,.9,6.2,d,10);{let t=r(v,0,s*(a+9)),n=r(y,0,s*(a+9));e.rec.b.push([(t[0]+n[0])/2,(t[1]+n[1])/2,Math.hypot(n[0]-t[0],n[1]-t[1])/2+.3,1.5,-Math.atan2(n[1]-t[1],n[0]-t[0])])}e.rec.off++;let t=r(v,0,s*(a+9.8));n.box(t[0],3.6,t[1],1.2,7.2,1.2,f,10,i(v)),e.rec.off--}else if(u[h]===2){let t=Math.min(320,Math.max(26,(g[c][h]||0)+10));m(v,y,s*(a+12),t,4,t/2,p,0);{let e=r(v,0,s*(a+12)),n=r(y,0,s*(a+12)),i=-Math.atan2(n[1]-e[1],n[0]-e[0]);_.push({x:(e[0]+n[0])/2,z:(e[1]+n[1])/2,hx:Math.hypot(n[0]-e[0],n[1]-e[1])/2+4,hz:8,c:Math.cos(i),s:Math.sin(i),top:(l?l[v]:0)+t})}h%3==0&&(e.rec.off++,m(v,y,s*(a+11.4),1.2,.4,.7,[.25,.27,.24],0),e.rec.off--)}else if(h%8==0&&(()=>{let n=r(v,0,s*(a+11));return ea(e.sim,t,n[0],n[1]).d>a+4})()){e.rec.off++;let t=r(v,0,s*(a+11));n.box(t[0],4.5,t[1],.9,9,.9,[.95,.95,.95],0,i(v)),n.box(t[0],8.6,t[1],1,1.2,1.1,[1,.5,.1],2,i(v)),e.rec.off--}}}});let v=-99;for(let s=20;s<o-20;s++){let c=t.kap[s];if(Math.abs(c)<1/230||s-v<45||Math.abs(c)<Math.abs(t.kap[s-1])||Math.abs(c)<Math.abs(t.kap[s+1]))continue;v=s;let l=c>0?-1:1,u=-l;for(let c=-24;c<=24;c+=12){let d=Math.max(0,Math.min(o-1,s+c)),p=t.tan[d],m=t.nrm[d],h=r(d,0,l*(a+21));if(e.onRoad(h[0],h[1],8))continue;let g=(e,t,n)=>[h[0]+m[0]*e*u-p[0]*n,t,h[1]+m[1]*e*u-p[1]*n],_=[-p[0],0,-p[1]],v=eD(e);e.rec.off++,n.box(h[0],6,h[1],1,12,1,f,10,i(d)),n.quad(g(-7,12,0),g(7,12,0),g(7,28,0),g(-7,28,0),[1,.82,.05],6,_),n.quad(g(7,12,-.05),g(-7,12,-.05),g(-7,28,-.05),g(7,28,-.05),[.4,.4,.42],0,[p[0],0,p[1]]),n.quad(g(-5.5,26,.3),g(-2.3,26,.3),g(4.5,20,.3),g(1.3,20,.3),[.05,.05,.05],6,_),n.quad(g(1.3,20,.3),g(4.5,20,.3),g(-2.3,14,.3),g(-5.5,14,.3),[.05,.05,.05],6,_),e.rec.off--,tD(e,v,h[0],h[1],`board`,i(d))}}}function wD(e,t,n){let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++){let o=e[i],s=e[a];o[1]>n!=s[1]>n&&t<(s[0]-o[0])*(n-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r}function TD(e){let t=e.slice(),n=t.map((e,t)=>t),r=[],i=0;for(let e=0,n=t.length-1;e<t.length;n=e++)i+=(t[n][0]-t[e][0])*(t[n][1]+t[e][1]);let a=i>0,o=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),s=0;for(;n.length>3&&s++<2e4;){let e=!1;for(let i=0;i<n.length;i++){let s=n[(i+n.length-1)%n.length],c=n[i],l=n[(i+1)%n.length],u=t[s],d=t[c],f=t[l],p=o(u,d,f);if(a?p>=0:p<=0)continue;let m=!1;for(let e of n){if(e===s||e===c||e===l)continue;let n=t[e],r=o(u,d,n),i=o(d,f,n),p=o(f,u,n);if(a?r<0&&i<0&&p<0:r>0&&i>0&&p>0){m=!0;break}}if(!m){r.push([s,c,l]),n.splice(i,1),e=!0;break}}if(!e)break}return n.length===3&&r.push(n.slice()),r}function ED(e){let{T:t,main:n,rnd:r,hw:i}=e,a=e.mLow,o=t.dem?t.elev.area:null,s=o?o.lakes:[],c=(e,t)=>s.some(n=>wD(n.poly,e,t));for(let e of s){let t=TD(e.poly),r=e.y+2,i=[.12,.25,.33];for(let a of t){let t=e.poly[a[0]],o=e.poly[a[1]],s=e.poly[a[2]];n.v([t[0],r,t[1]],[0,1,0],i,10),n.v([o[0],r,o[1]],[0,1,0],i,10),n.v([s[0],r,s[1]],[0,1,0],i,10),n.v([t[0],r,t[1]],[0,1,0],i,10),n.v([s[0],r,s[1]],[0,1,0],i,10),n.v([o[0],r,o[1]],[0,1,0],i,10)}}e.flushWide();let l=new Set,u=(e,t)=>Math.floor(e/14)*1e6+Math.floor(t/14),d=[],f=t.pts,p=f.length,m=(o,p,m,h)=>{let g=u(o,p);if(l.has(g)||ea(e.sim,t,o,p).d<i+(h?58:42)||Math.hypot(o-f[0][0],p-f[0][1])<420||s.length&&c(o,p))return!1;l.add(g);let _=A(t,o,p)-2,v=n.a.length;if(r()<.68){let e=170+r()*170,t=.8+r()*.35,i=[.09*t,.2*t,.1*t];m<2&&n.lathe([[3.2,0],[2,e*.35]],4,[.3,.2,.13],0,o,_,p),m<1?(n.lathe([[0,0],[e*.12,0],[0,e*.5]],6,i,0,o,_+e*.22,p),n.lathe([[e*.085,0],[0,e*.5]],6,i,0,o,_+e*.5,p)):n.lathe([[0,0],[e*.11,0],[0,e*.82]],5,i,0,o,_+e*.18,p),a.lathe([[e*.115,0],[0,e*.8]],4,i,40,o,_+e*.2,p),h&&d.push([o,p,4])}else{let e=110+r()*110,t=r(),i=t<.08?[.72,.2,.08]:t<.16?[.78,.55,.1]:[.2+r()*.06,.34+r()*.08,.14];m<2&&n.lathe([[3,0],[2,e*.45]],4,[.32,.24,.16],0,o,_,p);{let t=e*.3;n.lathe([[0,0],[t*.75,0],[t,e*.18],[t*.8,e*.4],[0,e*.52]],m<1?6:5,i,0,o,_+e*.38,p),a.lathe([[0,0],[t,e*.24],[0,e*.52]],4,i,40,o,_+e*.38,p)}h&&d.push([o,p,4])}EE(n,v,2,(o*.013+p*.007)%6.28);for(let e=v;e<n.a.length;e+=12)n.a[e+10]=_;return e.flushTrees(),!0};for(let t=0;t<p*.75;t++){let t=r()*p|0,n=(r()<.5?-1:1)*(i+60+r()**1.4*300),a=e.at(t,(r()-.5)*10,n);m(a[0],a[1],0,!0)}for(let t=0;t<p*.6;t++){let t=r()*p|0,n=(r()<.5?-1:1)*(i+340+r()*1300),a=e.at(t,(r()-.5)*30,n);m(a[0],a[1],1,!1)}for(let e=0;e<4500;e++)m(r()*t.ww,r()*t.wh,2,!1);e.trunks=d.filter(([n,r])=>ea(e.sim,t,n,r).d<=i+140)}function eO(e){let{T:t,main:n,rnd:r,farFromTrack:i,areaK:a}=e,o=t.ww/2,s=t.wh/2,c=t.ww/2,l=t.wh/2,u=Math.min(e.mk,1.4),d=[[.62,.6,.58],[.55,.42,.36],[.7,.68,.62],[.45,.48,.54],[.78,.76,.72],[.36,.38,.42],[.58,.52,.44]],f=[.3,.35,.42],p=(e,t,i,a,o,s,c,l)=>{if(n.box(e,o/2,t,i,o,a,s,0,c),n.box(e,o+1.5,t,i+3,3,a+3,[.25,.25,.28],0,c),l)for(let r=l;r<o-4;r+=l)n.box(e,r,t,i+.8,l*.42,a+.8,f,4,c);if(r()<.4&&n.box(e+(r()-.5)*i*.5,o+6,t+(r()-.5)*a*.5,12,9,12,[.5,.52,.55],10,c),r()<.2){let s=e+(r()-.5)*i*.4,c=t+(r()-.5)*a*.4;n.cyl(s,o+3,c,7,14,10,[.45,.34,.24],0),n.cone(s,o+17,c,7.5,5,10,[.3,.24,.18],0)}},m=Math.round(150*Math.min(a,2.5));for(let e=0,t=0;t<m&&e<m*12;e++){let e=r()*6.28319;1+r()*.9;let n=o+Math.cos(e)*(c+500+r()*1700*u),a=s+Math.sin(e)*(l+500+r()*1700*u);if(!i(n,a,420))continue;t++;let f=r()<.35;p(n,a,70+r()*130,70+r()*130,f?120+r()*260:30+r()*80,d[r()*d.length|0],r()<.5?0:Math.atan2(a-s,n-o),f?14:r()<.6?12:0)}for(let e=0;e<3;e++){let e=r()*6.28,t=o+Math.cos(e)*(c+900*u),a=s+Math.sin(e)*(l+900*u);if(!i(t,a,500))continue;let d=220+r()*80,f=r()*6.28;n.box(t,d/2,a,8,d,8,[.92,.72,.1],0),n.box(t,d+4,a,10,8,10,[.92,.72,.1],0);let p=Math.cos(f),m=Math.sin(f);n.box(t+p*50,d+10,a-m*50,140,5,5,[.92,.72,.1],0,f),n.box(t-p*30,d+6,a+m*30,30,10,12,[.35,.35,.38],0,f),n.box(t+p*95,d-20,a-m*95,1,56,1,[.2,.2,.2],0)}let h=Math.max(3900,Math.max(c,l)+900),g=h+1300;for(let e=0;e<200;e++){let t=e/200*6.28319+r()*.02,n=h+r()*(g-h),a=o+Math.cos(t)*n,c=s+Math.sin(t)*n;if(!i(a,c,600))continue;let l=.5+.5*Math.sin(t*3+1.3),f=(90+r()*380)*(.55+l)*u,m=(90+r()*160)*u;p(a,c,m,m*(.7+r()*.6),f,d[r()*d.length|0],t,f>200?26*u:0)}}function tO({key:e,track:t,pad:n,zones:r=!1,block:i=t.dem?4e3:t.ww>9500?2800:1600}){let a=bE[t.theme],o=t.pts.length,s=t.width/2,c=v(e.length*9973+o),l=h(t.ww*t.wh/936e4,1,4),u=Math.max(1,Math.hypot(t.ww,t.wh)/2/4300),d={b:[],c:[],off:0},f=new aC(d),p=new aC,m=new aC,g=new aC,_=new aC,y=new aC,b=t.theme===`touge`?t.touge||{}:null,x=t.surf===`dirt`,S=x&&!a.dirt?[.55,.43,.3]:a.asphalt,C={SKID:n},w=(e,n,r)=>{e=t.open?h(e,0,o-1):(e%o+o)%o;let i=t.pts[e],a=t.tan[e],s=t.nrm[e];return[i[0]+a[0]*n+s[0]*r,i[1]+a[1]*n+s[1]*r]},T=e=>(e=t.open?h(e,0,o-1):(e%o+o)%o,-Math.atan2(t.tan[e][1],t.tan[e][0])),E=(e,n,r)=>ea(C,t,e,n).d<s+r,D=(e,n,r)=>ea(C,t,e,n).d>s+r,O=(e,t,n,r,i,a)=>{let o=Math.max(1,Math.ceil((n-t)/15)),s=Math.max(1,Math.ceil((i-r)/15));for(let c=0;c<=o;c++)for(let l=0;l<=s;l++){let u=w(e,t+(n-t)*c/o,r+(i-r)*l/s);if(E(u[0],u[1],a))return!1}return!0},k=TE(i),A=t.elev?t:null,j=b?e=>e===10?CE:``:void 0,M=()=>{k.add(f.a,A,j),f.a.length=0},N={T:t,TG:b,E:a,sim:C,pad:n,zones:r,rec:d,main:f,mFR:p,mDH:m,mArch:g,mGLH:_,mLow:y,rnd:c,at:w,yawOf:T,onRoad:E,farFromTrack:D,clearRect:O,hw:s,n:o,areaK:l,mk:u,dirt:x,asp:S,flushWide:()=>{k.add(f.a,null),f.a.length=0},flushTrees:()=>{k.add(f.a,null,()=>xE),k.add(y.a,null,()=>SE),f.a.length=y.a.length=0},gs:null,crowd:[],cap:[],shapes:new Map,cones:[],walls:[],trunks:[]};if(!t.elev){let e=(t.ww+18e3)/20,n=(t.wh+18e3)/20,r=(t,r)=>[-9e3+t*e,0,-9e3+r*n];for(let e=0;e<20;e++)for(let t=0;t<20;t++)f.quad(r(e,t),r(e+1,t),r(e+1,t+1),r(e,t+1),a.ground,11,[0,1,0]);k.add(f.a,null,()=>`far`),f.a.length=0}if(t.pad)hD(N);else{gD(N),M(),xD(N),b?bD(N):_D(N);for(let e=-1;e<=1;e+=2)for(let t=0;t<6;t++){let n=w(0,t*40-80,e*(s+26));E(n[0],n[1],8)||N.cones.push(n)}b||rD(N),r&&vD(N),b?CD(N):yD(N),d.off++,aD(N),d.off--}M(),a.dirt||b||t.rural||eO(N),lD(N),M();let P={b:d.b.slice(),c:d.c.slice()};return A=null,t.elev&&(t.dem?SD(N):oD(N),M()),b&&(ED(N),M()),{chunks:k.done(),arch:g.a,shapes:Object.fromEntries(N.shapes),objects:N.cap,solid:P,cones:N.cones,walls:N.walls,trunks:N.trunks,crowd:N.crowd}}var nO=3400,rO=400,iO=[.78,.1,.08],aO=[.95,.95,.95],oO=[1,.42,.05],sO={cone(e){e.box(0,.4,0,8,.8,8,[.08,.08,.09],0),e.lathe([[3.4,.8],[2.3,4.4]],12,[1,.38,.04],0),e.lathe([[2.3,4.4],[1.8,6.6]],12,aO,0),e.lathe([[1.8,6.6],[.35,11]],12,[1,.38,.04],0)},drum(e){e.lathe([[5,0],[5,3]],14,iO,0),e.lathe([[5,3],[5,5.4]],14,aO,0),e.lathe([[5,5.4],[5,9]],14,iO,0),e.lathe([[5,9],[4.4,9.4],[0,9.4]],14,[.3,.3,.32],10)},tyre(e){for(let t=0;t<9;t+=3.3)e.lathe([[6.4,t],[7.2,t+.7],[7.2,t+2.6],[6.4,t+3.3]],16,[.1,.1,.11],0);e.lathe([[6.4,9.9],[3.6,9.9]],16,[.07,.07,.08],0),e.lathe([[7.25,8.3],[7.25,9.1]],16,[.9,.9,.9],0)},water(e){e.box(0,3.6,0,13,7.2,5.6,oO,0),e.box(0,7.6,0,11,.8,4.6,aO,0);for(let t of[-5.4,5.4])e.box(t,3.6,0,1.4,7.4,5.8,aO,0)}};function cO(e,t){let n=e.length/12,r=new Float32Array(n*3),i=new Float32Array(n*3),a=t?new Float32Array(n*2):new Uint8Array(n*4);for(let o=0;o<n;o++){let n=e.slice(o*12,o*12+12);r.set(n.slice(0,3),o*3),i.set(n.slice(3,6),o*3),t?a.set(n.slice(9,11),o*2):a.set([n[6]*255,n[7]*255,n[8]*255,n[11]],o*4)}return new yv().setAttribute(`position`,new nv(r,3)).setAttribute(`normal`,new nv(i,3)).setAttribute(t?`uv`:`tint`,new nv(a,t?2:4))}var lO=new u_;function uO(e,t,n,r=0){let{x:i,y:a,D:o,tilt:s=0,dir:c=0,spin:l=0,ry:u=0,yb:d=0}=t,f=o?.shape===`b`;if(e.makeTranslation(i,n,a),f&&s>.001){let n=t.piv||1;e.multiply(lO.makeRotationY(-c)).multiply(lO.makeTranslation(n,0,0)).multiply(lO.makeRotationZ(-s)),e.multiply(lO.makeTranslation(-n,0,0)).multiply(lO.makeRotationY(c+d))}else f?e.multiply(lO.makeRotationY(d)):s>.001?(e.multiply(lO.makeRotationY(-c)).multiply(lO.makeTranslation(0,Math.sin(s)*(o?.h??3.6),0)),e.multiply(lO.makeRotationZ(-s)).multiply(lO.makeRotationY(l+u))):e.multiply(lO.makeRotationY(-u));return r?e.multiply(lO.makeRotationY(r)):e}function dO(e,t,n){let r={...e.shapes};for(let[e,t]of Object.entries(sO)){let n=new aC;t(n),r[e]={vertices:n.a,texture:``}}let i={};for(let t of e.objects)for(let e of t.parts)i[e]=(i[e]||0)+1;let a={},o={};for(let e of[``,`fr`,`dh`,`glh`]){let n=Object.entries(r).filter(([,t])=>t.texture===e);if(!n.length)continue;let s=a[e]=new o4(n.reduce((e,[t])=>e+(i[t]||0),e?0:rO),n.reduce((e,[,t])=>e+t.vertices.length/12,0),0,t[e||`shape`]);s.sortObjects=!1,s.frustumCulled=!1,s.castShadow=!e,s.receiveShadow=!0;for(let[t,r]of n){let n=cO(r.vertices,!!e);o[t]=s.addGeometry(n),n.dispose()}}let s=[],c=new u_,l=()=>{for(let e of s)for(let[t,n]of e.parts)t.deleteInstance(n);s=[]},u=(e,t,n)=>{let i=n?n.parts:[e.t||`cone`];return{turn:n?.turn||0,last:``,shown:!0,parts:i.map(e=>{let t=a[r[e].texture];return[t,t.addInstance(o[e])]})}},d;return{meshes:Object.values(a),update(t){let r=t.cones.concat(t.props);if(d!==t||s.length!==r.length){l(),d=t;let n=0;s=r.map((t,r)=>u(t,r,t.t===`cap`?e.objects[n++]:null))}r.forEach((e,r)=>{let i=s[r],a=(e.x-t.x)**2+(e.y-t.y)**2<nO*nO;if(a!==i.shown){i.shown=a;for(let[e,t]of i.parts)e.setVisibleAt(t,a)}let o=e.x+e.y*7+(e.tilt||0)*11+(e.spin||0)*13+(e.yb||0)*17+(e.ry||0)*19;if(o!==i.last){i.last=o,uO(c,e,n(e.x,e.y),i.turn);for(let[e,t]of i.parts)e.setMatrixAt(t,c)}})},dispose(){for(let e of Object.values(a))e.dispose()}}}var fO=900,pO=3500;function mO({key:e,track:t,pad:n,zones:r},i){let a=tO({key:e,track:t,pad:n,zones:r}),o=new p1,s=(e,t)=>{let n=new Sy(e,t);return n.receiveShadow=!0,n.matrixAutoUpdate=!1,o.add(n),n},c=[];for(let[e,t]of Object.entries(a.chunks)){let n=new yv().setAttribute(`position`,new nv(t.position,3));n.setAttribute(`normal`,new nv(t.normal,4,!0)).setAttribute(`tint`,new nv(t.tint,4)),n.computeBoundingSphere();let r=s(n,i.shape),{center:a,radius:o}=n.boundingSphere;r.frustumCulled=e!==`far`;let l=e.startsWith(`trees `)?[-1/0,fO]:e.startsWith(`far trees `)?[fO,1/0]:e.startsWith(`small `)&&[-1/0,pO];l&&c.push({mesh:r,center:a,radius:o,range:l})}a.arch.length&&s(cO(a.arch,!0),i.arch);let l=t.elev?(e,n)=>A(t,e,n):()=>0;if(t.elev)for(let e of o.children)e.material===i.arch&&hO(e.geometry,l);let u=dO(a,i,l);return o.add(...u.meshes),{group:o,update(e){for(let{mesh:t,center:n,radius:r,range:i}of c){let a=Math.hypot(e.x-n.x,e.y-n.z)-r;t.visible=a>i[0]&&a<=i[1]}u.update(e)},dispose(){u.dispose();for(let e of o.children)e.isBatchedMesh||e.geometry.dispose()}}}function hO(e,t){let n=e.attributes.position;for(let e=0;e<n.count;e++)n.setY(e,n.getY(e)+t(n.getX(e),n.getZ(e)))}var gO=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n),_O=(e,t)=>e.map(e=>e*t);function vO(e,{sky:t,tod:n}){let r={...e};if(n===`golden`?(Object.assign(r,{sun:[r.sun[0],.2,r.sun[2]],sunCol:[1.75,1.12,.58],skyHor:gO(r.skyHor,[1,.64,.36],.75),skyTop:gO(r.skyTop,[.2,.28,.6],.5)}),Object.assign(r,{fog:gO(r.fog,[.96,.68,.48],.65),ambSky:gO(r.ambSky,[.42,.38,.44],.5),ambGnd:gO(r.ambGnd,[.26,.18,.12],.5)})):n===`dusk`?Object.assign(r,{sun:[r.sun[0],.05,r.sun[2]],sunCol:[.85,.42,.3],skyHor:[.78,.4,.34],skyTop:[.07,.09,.24],fog:[.34,.24,.3],ambSky:[.24,.24,.36],ambGnd:[.1,.08,.09],fogDen:r.fogDen*1.1}):n===`night`&&Object.assign(r,{sun:[.35,.62,.42],sunCol:[.16,.19,.28],skyHor:[.07,.09,.16],skyTop:[.01,.015,.045],fog:[.05,.06,.1],ambSky:[.12,.13,.2],ambGnd:[.045,.045,.055],fogDen:r.fogDen*1.2}),t!==`clear`){let e=t===`rain`,n=e=>e[0]+e[1]+e[2],i=n(r.ambSky)/3,a=_O([.56,.59,.63],Math.min(1,n(r.skyHor)/3*1.15)*(e?.8:1));Object.assign(r,{sunCol:_O(r.sunCol,e?.16:.3),ambSky:gO(r.ambSky,_O([1.35,1.4,1.5],i),.7),ambGnd:_O(r.ambGnd,1.1)}),Object.assign(r,{skyTop:gO(r.skyTop,_O(a,.85),.85),skyHor:gO(r.skyHor,a,.85),fog:gO(r.fog,a,.85),fogDen:r.fogDen*(e?2.3:1.5)})}return r}var yO=({sky:e,tod:t})=>({night:1,dusk:.7})[t]??(e===`rain`?.45:t===`golden`?.2:0),bO=e=>document.getElementById(e),xO=function(e){let t=Object.fromEntries([...e.querySelectorAll(`[data-hud]`)].map(e=>[e.dataset.hud,e])),n=(e,n)=>{t[e].textContent!==n&&(t[e].textContent=n)},r=(e,n)=>{t[e].style.width=`${(n*100).toFixed(1)}%`},i=Object.fromEntries([...t.tree.querySelectorAll(`[data-light]`)].map(e=>[e.dataset.light,[...e.children]])),a=hT(t.map),o,s,c=7e3,l,u;return{toast({text:e,color:n,big:r}){let i=t.toast;i.textContent=e===`RESET`||e===`RESET TO TRACK`?`RECOVERED`:e,i.style.color=n||`#fff`,i.classList.toggle(`big`,!!r),i.classList.remove(`show`),i.offsetWidth,i.classList.add(`show`)},note({text:e,color:n,secs:r}){t.note.textContent=e,t.note.style.color=n||`#fff`,t.note.classList.add(`show`),clearTimeout(u),u=setTimeout(()=>t.note.classList.remove(`show`),(r||2)*1e3)},start({red:n,opts:r,touch:i,track:u}){s=!0,a.start(u,{mode:ET(r)===`min`&&i?`off`:r.minimap,small:i}),c=n,l=void 0,o=function(e){let t=e>1e4?2e3:1e3,n=Math.ceil((e+300)/t)*t;return{max:n,marks:Array.from({length:n/t+1},(e,n)=>n*t)}}(n),t.redzone.style.width=`${(1-n/o.max)*100}%`,t.marks.replaceChildren(...o.marks.map(e=>{let t=document.createElement(`span`);return t.textContent=e/1e3,t.style.left=`${e/o.max*100}%`,t.classList.toggle(`red`,e>=n),t}));for(let t of wT)e.classList.toggle(`hud-${t}`,t===ET(r));e.classList.toggle(`touchui`,i)},update(e,{track:u,save:d,maxSpeed:f,others:p,view:m},h){let g=_T(e,u),_=g.mode||{label:`DRIFT SCORE`,big:g.score.total};if(n(`label`,_.label),n(`big`,_.big),n(`small`,g.mode?.small||``),t.chainrow.hidden=t.gracebar.hidden=!g.score,g.score&&(n(`chain`,g.score.chain),n(`mult`,g.score.mult),r(`grace`,g.score.grace)),t.time.hidden=g.clock==null,n(`clocklabel`,g.clockLabel),n(`clock`,g.clock||``),n(`laps`,g.laps),n(`speed`,g.speed),n(`gear`,g.gear),t.slip.hidden=!g.angle,g.angle&&(n(`angle`,g.angle.text),t.angle.classList.toggle(`drifting`,g.angle.drifting)),t.tree.hidden=!g.tree,g.tree){for(let[e,t]of Object.entries(g.tree.lights))t.forEach((t,n)=>i[e][n].classList.toggle(`on`,t));n(`hint`,g.tree.hint),t.hint.hidden=!g.tree.hint}t.tandem.hidden=!g.tandem,g.tandem&&(n(`tandemtitle`,g.tandem.title),n(`tandemdetail`,g.tandem.detail),t.tandem.classList.toggle(`on`,g.tandem.on));let v=xT(e,u,s?void 0:h);s=!1,t.incline.hidden=!v,v&&(n(`gradelabel`,v.label),n(`grade`,v.big),n(`percent`,v.percent),n(`roll`,v.detail),t.incline.classList.toggle(`warn`,v.warn)),a.draw(e,{view:m,...p}),t.zone.hidden=!g.zone,n(`zone`,g.zone),t.tyres.hidden=!g.tyres,g.tyres&&(n(`tyres`,g.tyres.text),t.tyres.style.color=TT[g.tyres.heat]),t.boostrow.hidden=!ST(e,d),r(`boost`,e.boost/100),l=CT(e,c,f,l,h),r(`revs`,Math.min(1,l/o.max)),t.revs.style.background=l>=c*.97?`#ff4a4a`:l>=c*.88?`#ffc83d`:`#4aa3ff`}}}(document.body),SO=bO(`touch`),CO=bO(`fps`),wO={},TO=e=>wO[e]?.(),EO=function(e,t){let[n,r,i,a,o]=[`title`,`detail`,`rows`,`buttons`,`more`].map(t=>e.querySelector(`[data-panel="${t}"]`)),s;return{get open(){return!e.hidden},get main(){return s},show({title:c,detail:l=``,facts:u=[],names:d=[],options:f=!1,labels:p={}}){e.hidden=!1,n.textContent=c,r.textContent=l,i.replaceChildren(...u.map(([e,t])=>{let n=document.createElement(`div`),r=document.createElement(`b`);return r.textContent=t,n.append(e,r),n})),a.replaceChildren(...d.map((e,n)=>{let r=document.createElement(`button`);return Object.assign(r,{type:`button`,textContent:p[e]||eE[e],className:n?``:`main`}),r.dataset.do=e,r.addEventListener(`click`,()=>t(e)),r})),o.hidden=!f,s=d[0],e.scrollTop=0,a.firstChild?.focus({preventScroll:!0})},label(e,t){let n=a.querySelector(`[data-do="${e}"]`);n&&(n.textContent=t)},hide(){e.hidden=!0,s=void 0}}}(bO(`shade`),TO);function ek(){try{return window.localStorage}catch{}}var tk=()=>new Promise(e=>requestAnimationFrame(()=>setTimeout(e)));(async function(){EO.show({title:`Loading`});let e=wu(ek()),t=tl(ek()),n=await _l(Object.keys(oc)),r=gc(location.search,e.data,n),[i,a]=await Promise.all([pE(),uu(r.track)]),s=document.querySelector(`canvas`),c=pw(s),l=lw(s),u=yE(),d=function(e,t){return{shape:e.shape,...Object.fromEntries(Object.entries(t).map(([t,n])=>[t,e.picture(n)]))}}(u,i),f=nw(),p=rw(),m=cT(c.scene),h=wS(null),g={car:e.data?.car,wx:e.data?.wx,rally:e.data?.rally},_=pd(window,vc(window)),v=wd(SO,_,TO),y=new URLSearchParams(location.search).has(`fps`),b,x,S,C,w,T,E,D,O=0,k=!1,j=!0,M,N,P,F=!1,I,ee={toast:xO.toast,note:xO.note,mark:f.add,save(){k=!0},ghost:e=>t.store(e.key,e.ghost),finish:e=>{P=e},error:e=>console.error(e.error)},te=()=>F?{...S.save.opts,steerMode:`stick`}:S.save.opts,ne=()=>v.on&&te().steerMode===`tilt`;async function re(r,i){j=!0,EO.show({title:`Loading`});let a=x?.id===r.car,[{colliders:o,tracks:s},{settings:l,model:f}]=await Promise.all([i||uu(r.track),a?x:ou(r.car,{saved:Object.hasOwn(n,r.car)})]);await tk();let p={...S?S.save:{...e.data,opts:xc(e.data?.opts,yc(window))},wx:r.weather,rally:{...g.rally}};r.track===`offroad`&&(p.rally[r.car]=!0),p.gm={...p.gm,tandem:r.mode===`tandem`};let{botCars:_,dOpp:v}=p.gm,y=await su(r.mode===`race`&&_===`mixed`?Object.keys(oc):r.mode===`drag`&&Object.hasOwn(oc,v)?[v]:[]),E=af({save:p,colliders:o,tracks:s,ghost:t.load,cars:{...y,...l&&{[r.car]:l}},onEvent:(e,t)=>ee[e]?.(t)}),D={car:r.car,track:r.track,mode:r.mode===`tandem`?`drift`:r.mode},k=a?x:{id:r.car,settings:l,model:f,own:Object.hasOwn(n,r.car)};if(E.start(D),await m.prepare(E,k),!a){let e=TC(f,h);b&&(c.scene.remove(b.group),b.dispose()),c.scene.add((b=e).group),x=k}[S,C,N]=[E,D,r],w&&(c.scene.remove(w.group),w.dispose());let P=S.track,F=vO(bE[P.theme],r.weather);w=mO({key:r.track,track:P,pad:S.pad,zones:D.mode===`drift`&&S.save.opts.zones!==!1},d),c.scene.add(w.group),T=P.elev&&{height:(e,t)=>A(P,e,t),wall:(e,t,n)=>L(P,e,t,n)};let I=c.setSky(F);h.setEnv(I),m.setEnv(I),u.light(F,+(r.weather.sky===`rain`)),O=yO(r.weather),M=function(e,t){let n=lf(t),r=e=>sf.find(t=>t.id===e);return r(e[n]===3?4:e[n])||r(cf[n])}(S.save.opts,D.mode),R()}function R(){S.cam.pull=1;let{look:e,paint:t,ride:n,builtin:r}=S.car;b.dress({look:e,paint:t,ride:n,builtin:r,finish:o[e.wFin]?.[1],clearGlass:!r&&S.save.opts.clearGlass!==!1}),f.clear(),m.begin(S,x),m.prepare(S,x).catch(e=>console.error(e)),E=ow(S.state),D=ow(S.state),_.centre(),P=void 0,z(),ie(!1)}function z(){v.build({show:bc(S.save.opts,window),opts:te(),mode:C.mode,clutch:!S.state.v48off,manual:S.manual}),xO.start({red:S.redline,opts:S.save.opts,touch:v.on,track:S.track}),bO(`phone`).hidden=!v.on}function ie(e){j=e,v.release(),e?EO.show({title:`Paused`,options:!0,names:[`resume`,`restart`,`reset`,`camera`,...ne()?[`centre`]:[],`finish`],labels:{camera:`CAMERA: ${M.name}`}}):(EO.hide(),clearTimeout(I),ne()&&(I=setTimeout(()=>{j||_.works||!ne()||(F=!0,z(),xO.toast({text:`DRAG TO STEER`,color:`#ffb84a`}),xO.note({text:`This phone gave no motion readings, so your thumb steers for now.`,secs:5}))},2500)))}function ae({done:e}){j=!0,v.release();let{title:n,rows:r,ghost:i}=Su(S.state,S.track,S.save,e);i&&t.store(i.key,i.ghost),EO.show({title:n,facts:r,names:[`retry`,...hc(C.track,N.mode)?[`next`]:[]],options:!0}),k=!0,se()}async function oe(){if(!v.on)return;let e=S.save.opts.steerMode===`tilt`&&_.allow();Cc(window,S.save.opts),await e,F&&_.works&&(F=!1,_.centre(),z())}function se(){k&&(k=!1,e.write({...S.save,...g}))}function ce(){S.start(C),R()}wO={pause(){S.mode===`play`?ie(!j):EO.main===`resume`&&TO(`resume`)},ok(){EO.open&&TO(EO.main)},start(){oe().then(ce)},resume(){oe(),S.mode===`play`?ie(!1):ce()},retry(){oe(),ce()},next(){oe(),he.pick(`track`,hc(C.track,N.mode))},restart(){(!EO.open||EO.main)&&ce()},reset(){S.reset(),j&&EO.main===`resume`&&ie(!1)},finish(){if(S.finish(),P){let e=P;P=void 0,ae(e)}},centre(){_.centre(),xO.toast({text:`TILT CENTRED`}),j&&ie(!1)},camera(){M=uf(M),S.save.opts[lf(C.mode)]=M.id,k=!0,j?(EO.label(`camera`,`CAMERA: ${M.name}`),B(1,0,performance.now()/1e3)):xO.toast({text:`CAMERA: ${M.name}`})},up:()=>S.shift(1),down:()=>S.shift(-1)},await re(r,a).catch(e=>{if(r.car===`mustang`)throw e;return console.warn(e),re(Object.assign(r,{car:`mustang`}),a)});let le=[`pause`,`restart`,`ok`,`camera`],ue=e=>{(EO.open?le.includes(e)&&EO.main:e!==`ok`)&&TO(e)},de=cd(window,ue),fe=td(navigator,ue);function pe(e,t){[E,D]=[D,E],S.step(e,t),ow(S.state,D),m.read()}let me=pu(e=>{let t=v.read(),n=S.state.dg&&S.state.dg.left==null&&v.oneBar;pe(e,rd(de.read(),fe.read(),n?id(t):t))}),he=rE(bO(`pickers`),r,n,async(e,t)=>{try{return await re(e),t===`car`&&(g.car=e.car,k=!0),!0}catch(r){r.refused||console.error(r),EO.show({names:[`resume`],options:!0,title:r.refused?`This car cannot go off-road`:`That ${t===`car`?`car`:`track`} could not be loaded`,detail:r.refused?`Pick another car for the Off-Road Park, or go on with the last run.`:Object.hasOwn(n,e.car)?r.message:`Check the connection and try again, or go on with the last run.`})}});iE(bO(`phone`),()=>S.save.opts,e=>{k=!0,e===`steerMode`&&(F=!1,_.centre(),oe()),z()}),c.scene.add(f.mesh,p.mesh);let ge=xw(Sw(window.devicePixelRatio,S.save.opts.res));c.setRatio(ge.ratio),Tc(window,()=>v.on&&!j);let _e=window.innerHeight>window.innerWidth;window.addEventListener(`resize`,()=>{_e!==(_e=window.innerHeight>window.innerWidth)&&v.on&&z()}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&(!j&&S.mode===`play`&&ie(!0),se())}),CO.hidden=!y;let ve={};function B(e,t,n){let{state:r,params:i,save:a}=S;cw(E,D,e,ve),b.update(ve,{lock:S.lock,hand:r.hand,boosting:r.boosting,braking:r.braking||r.cd>0,cgHeight:r._g34?.h||5}),w.update(r),p.update(r.parts),m.update(e,ve),xO.update(r,{track:S.track,save:a,maxSpeed:i.maxSpeed,others:m,view:S.cam.yaw},t),u.lamps(O,ve,r.car.len),u.see(S.track.theme===`touge`,ve),l.draw(a.wx.sky===`rain`,{speed:Math.min(1.2,r.sp/500),steer:Math.max(-1,Math.min(1,r.steer||0))},t);let o=Object.assign({len:r.car.len,h:r.car.h,maxSpeed:i.maxSpeed,boosting:r.boosting},ve),s=df(S.cam,o,{camera:M,zoom:a.opts.zoom,time:n,hills:T},t);s.roll=_.horizon(ne()&&!M.top,te(),t),c.draw(s,[ve.x,ve.z,ve.y])}let ye;function be(e){requestAnimationFrame(be);let t=Math.max(0,(e-(ye??e))/1e3);if(ye=e,fe.poll(),!j){if(B(me.advance(t),Math.min(t,.05),e/1e3),S.state.cd>2||c.setRatio(ge.frame(t)),y){let{draws:e,triangles:t}=c.info;CO.textContent=`${Math.round(ge.fps)} fps, sharpness ${ge.ratio.toFixed(2)}, ${e} draws, ${Math.round(t/1e3)}k triangles`}if(P){let e=P;P=void 0,ae(e)}else se()}}if(window.addEventListener(`pagehide`,se),location.hash===`#test`&&(window.game={get sim(){return S},get paused(){return j},set camera(e){M=sf.find(t=>t.id===e)},renderer:c,sharp:ge,touch:v,pause:ie,open:re,layout(e,t=!1){let{state:n,track:r}=S,i={...n,gm:e,noScore:e!==`drift`,lap:n.lap||{n:0,t:0},rt:0,pad:!1,t:90,bots:[],posN:3,laps:3,rp:{lap:0}};e===`drag`&&Object.assign(i,{dg:{dn:`1/4 mile`,clk:2,stageT:1,amb:3,green:4,ft:1320,half:26,left:null}}),e===`drift`&&Object.assign(i,{v39:{on:!0,tan:12,gap:180,b:{state:`go`}},za:{z:{k:1,clips:[1,2]},cl:[],td:0}}),e===`ta`&&(i.track=`offroad`),v.build({show:!0,opts:S.save.opts,mode:e,manual:t}),xO.start({red:7e3,opts:S.save.opts,touch:!0,track:{...r,pad:!1,dragStrip:e===`drag`}}),xO.update(i,{track:{...r,dragStrip:e===`drag`},save:S.save,maxSpeed:800,others:{dots:[]}},1)},drawOnce:()=>B(1,0,0),async advance(e,t){for(let n=0;n<e*120&&S.mode===`play`;n++)pe(1/120,t(S));await new Promise(e=>setTimeout(e,500));for(let e=0;e<60;e++)B(1,.02,0);return c.info},look(e){let{state:t,track:n}=S,r=Math.floor(e*(n.pts.length-9))+4,[i,a]=n.pts[r],o=Math.atan2(n.tan[r][1],n.tan[r][0]);Object.assign(t,{x:i,y:a,a:o,z:null,vx:0,vy:0,gi:r}),S.step(1/240),(t.dg?.opp?[t.dg.opp]:t.bots).forEach((e,t)=>{let i=(r+3+2*t)%(n.pts.length-1),a=n.pts[i],o=n.nrm[i],s=(t%2?1:-1)*n.width*.2;Object.assign(e,{x:a[0]+o[0]*s,y:a[1]+o[1]*s,a:Math.atan2(n.tan[i][1],n.tan[i][0]),i})}),m.begin(S,x),Object.assign(S.cam,{yaw:o,pull:1}),E=ow(t),D=ow(t);for(let e=0;e<40;e++)df(S.cam,{...D,len:52,maxSpeed:1},{camera:M,hills:T},.05);return B(1,0,0),c.info}}),v.on){ie(!0);let e=wc(window,S.save.opts);e&&(S.save.opts.a2hs=1,k=!0),B(1,0,0),EO.show({title:`Ready to drive`,names:[`start`],options:!0,detail:e?`For full screen without the browser’s bars: tap Share, then Add to Home Screen, and open the game from its new icon.`:``})}requestAnimationFrame(be)})().catch(e=>{console.error(e),EO.show({title:`The game could not start`,detail:`This browser may be too old, or the download was cut off. Reload to try again.`})});export{il as n,ol as t};