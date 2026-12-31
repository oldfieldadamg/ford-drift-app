import{Bt as e,Fr as t,Ir as n,Jr as r,Lr as i,Qr as a,Rr as o,Rt as s,Xn as c,Yn as l,Yr as u,Zr as d,er as f,kr as p,wr as m,xr as h,zt as g}from"./index-BexcukOx.js";var _=64,v=256,y=512,b=[2048,512],ee=[512,128],x=[64,64],S=1.2,C=b[0]/x[0]*b[1]/x[1],w=[7,3],te=`varying vec2 at;void main() { at=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}`,ne=`uniform float layer;varying vec2 at;
vec3 hash(vec3 p) { uvec3 q=uvec3(ivec3(p)+64)*uvec3(1597334673u,3812015801u,2798796415u);q=(q.x ^ q.y ^ q.z)*uvec3(1597334673u,3812015801u,2798796415u);return vec3(q) / 4294967295.0;}
float cells(vec3 p,float n) {
p *= n;vec3 c=floor(p),f=p - c;float d=1.0;
for (int x = -1;x <= 1;x++) for (int y = -1;y <= 1;y++) for (int z = -1;z <= 1;z++) { vec3 o=vec3(x,y,z),v=o+hash(mod(c+o,n)) - f;d=min(d,dot(v,v));}
return 1.0 - d;
}
float slope(vec3 c,vec3 o,vec3 f,float n) { return dot(hash(mod(c+o,n)+17.0)*2.0 - 1.0,f - o);}
float waves(vec3 p,float n) {
p *= n;vec3 c=floor(p),f=p - c,u=f*f*f*(f*(f*6.0 - 15.0)+10.0);vec2 o=vec2(0.0,1.0);
return mix(mix(mix(slope(c,o.xxx,f,n),slope(c,o.yxx,f,n),u.x),mix(slope(c,o.xyx,f,n),slope(c,o.yyx,f,n),u.x),u.y),mix(mix(slope(c,o.xxy,f,n),slope(c,o.yxy,f,n),u.x),mix(slope(c,o.xyy,f,n),slope(c,o.yyy,f,n),u.x),u.y),u.z);
}
void main() {
vec3 p=vec3(at,layer);float soft=0.0,much=0.6;
for (float n=4.0;n<40.0;n *= 2.0) { soft += waves(p,n)*much;much *= 0.5;}
float round1=cells(p,4.0)*0.625+cells(p,8.0)*0.25+cells(p,16.0)*0.125,curls=cells(p+0.37,6.0)*0.55+cells(p,12.0)*0.3+cells(p,24.0)*0.15;
soft=clamp(soft*0.9+0.5,0.0,1.0);
gl_FragColor=vec4(clamp((soft - (round1 - 1.0)*0.85) / (1.0 - (round1 - 1.0)*0.85)*1.0,0.0,1.0)*round1,curls,soft,1.0);
}`,re=`varying vec2 at;
vec2 hash(vec2 p) { return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float soft(vec2 p,float n) { p *= n;vec2 c=floor(p),f=p - c,u=f*f*(3.0 - 2.0*f),o=vec2(0.0,1.0);return mix(mix(hash(mod(c,n)).x,hash(mod(c+o.yx,n)).x,u.x),mix(hash(mod(c+o.xy,n)).x,hash(mod(c+1.0,n)).x,u.x),u.y);}
float cells(vec2 p,float n) { p *= n;vec2 c=floor(p),f=p - c;float sum=0.0;for (int x = -1;x <= 1;x++) for (int y = -1;y <= 1;y++) { vec2 o=vec2(x,y),v=o+0.1+0.8*hash(mod(c+o,n)) - f;sum += exp(-dot(v,v)*(5.0+9.0*hash(mod(c+o,n)+5.0).x));} return 1.0 - exp(-1.3*sum);}
void main() {
float wide=soft(at,5.0)*0.6+soft(at+0.3,11.0)*0.4,one=cells(at,10.0)*0.74+cells(at+0.41,27.0)*0.26,ice=0.0,much=0.5;
vec2 p=at+0.05*vec2(soft(at,7.0),soft(at+0.5,7.0));for (float n=6.0;n<200.0;n *= 2.0) { ice += soft(p,n)*much;much *= 0.55;}
gl_FragColor=vec4(clamp(one*0.8+wide*0.5 - 0.1,0.0,1.0),soft(at+0.7,9.0),ice,1.0);
}`,T=`
uniform highp sampler3D noise;uniform sampler2D map;uniform vec3 toSun;uniform vec4 layer;uniform vec2 kind;uniform int looks;
const float WIDE1 = ${(e/g).toFixed(1)},EARTH=6371000.0;
/** How much cloud there is at p,y above the ground. fine: with curls. */
float cloudAt(vec3 p,bool fine) {
float h=(p.y - layer.x) / layer.y;if (h <= 0.0||h >= 1.0) return 0.0;
vec4 here=texture2D(map,p.xz / WIDE1);
float likely=clamp(mix((here.r - 1.0+layer.z) / max(layer.z,0.05)*1.9,0.62+0.5*here.r,kind.x),0.0,1.0);if (likely <= 0.0) return 0.0;
float tall=mix(0.18+0.82*pow(max(likely,0.0),0.7)*(0.35+0.65*here.g),0.22+1.1*here.g*here.r+0.2*here.b,kind.x),shape=smoothstep(0.0,0.05,h)*(1.0 - smoothstep(tall*0.45,tall,h));
vec3 q=vec3(p.x,p.y*1.2,p.z);
float body=smoothstep(0.2,0.85,texture(noise,q * ${(8/24e3).toExponential(6)}).r);body=mix(0.3+0.7*body,body,smoothstep(0.0,0.22,h));float d=(0.45+0.55*body)*shape - (1.0 - likely);
if (d <= 0.0) return 0.0;
d /= likely;
if (fine) { 
float curl=texture(noise,q.yzx * ${(13/24e3).toExponential(6)}+0.2).g*0.6+texture(noise,q.zxy * ${(37/24e3).toExponential(6)}+0.6).g*0.4;curl=smoothstep(0.42,0.92,curl);
d -= mix(curl,1.0 - curl,clamp(h*6.0,0.0,1.0))*kind.y*(1.0 - d);
}
return clamp(d*4.0,0.0,1.0)*(0.55+0.45*h);
}
/** How much cloud lies between p and the sun,as an exponent. */
float overhead(vec3 p,vec3 way) {
float sum=0.0,step1=layer.y*(looks>5?0.035:0.07),t=step1*0.5;
for (int i=0;i<8;i++) { if (i >= looks) break;sum += cloudAt(p+way*t,looks>5&&i<3)*step1;t += step1*0.5;step1 *= looks>5?1.6:1.8;t += step1*0.5;}
return sum*layer.w;
}
/** Metres along a line of sight up to a height,over the round earth. */
float reach(float up,float height) { float c=max(1.0 - up*up,1e-6);return EARTH / c*(sqrt(up*up+2.0*height*c / EARTH) - up);}
`,ie=`varying vec2 at;uniform vec2 from;uniform vec3 sunLight,top,side,ground;uniform float steps,ice,far;
${T}
/** Light bends mostly a little: forwards,and some straight back (Henyey and Greenstein). */
float bend(float c,float g) { return min((1.0 - g*g) / pow(max(1.0+g*g - 2.0*g*c,0.0001),1.5),2.4);}
void main() {
float turn=at.x*6.2831853,high=1.5707963*pow(max(at.y,0.0),1.3333333),up=sin(high);vec3 d=vec3(cos(turn)*cos(high),up,sin(turn)*cos(high));
float c=dot(d,toSun),t=reach(up,layer.x),end=min(reach(up,layer.x+layer.y),min(t+14000.0,far*2.5)),through=1.0,seen=0.0,weight=0.0;vec3 sum=vec3(0.0);
float grid=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),small=max((end - t) / steps,layer.y / 45.0),was=0.0;bool inside=false;

vec3 turned=vec3(mix(bend(c,0.75),bend(c,-0.25),0.4),mix(bend(c,0.45),bend(c,-0.15),0.4),1.0)*vec3(0.6,0.42,0.22);
t += small*grid;
if (t<far*2.2) for (int i=0;i<160;i++) {
if (t>end||through<0.015) break;
vec3 p=d*t;p.y += (p.x*p.x+p.z*p.z) / (2.0*EARTH);p.xz += from;
float much=cloudAt(p,true);
if (much>0.0) {
if (!inside) { inside=true;if (was>small*1.5) { t -= was*0.66;was=small;continue;} } 
float h=(p.y - layer.x) / layer.y,deep=overhead(p,toSun),lost=exp(-much*layer.w*small);
vec3 light=sunLight*dot(turned,exp(-deep*vec3(1.0,0.35,0.11)))+mix(side*0.25+top*0.4,top,smoothstep(0.0,1.0,h))*(0.4+0.5*h)+ground*(1.0 - h)*0.3;
sum += through*(1.0 - lost)*light;weight += through*(1.0 - lost);seen += through*(1.0 - lost)*t;through *= lost;
was=small;
} else { inside=false;was=small*2.4;}
t += was;
}
float dist=weight>0.0?seen / weight:1.0,air=exp(-dist / far),clear=exp(-pow(max(dist / (far*1.5),0.0),2.0));
sum=mix(side*weight,sum,air)*clear;float shut=(1.0 - through)*clear;

float t9=reach(up,9000.0);vec2 p9=d.xz*t9+from;float wisps=texture2D(map,p9*vec2(1.4,3.1) / WIDE1).b*0.6+texture2D(map,p9.yx*vec2(5.0,2.0) / WIDE1+0.3).b*0.4;
float veil=ice*smoothstep(0.46,0.8,wisps)*exp(-t9 / (far*2.2))*smoothstep(0.03,0.2,up);
sum += (1.0 - shut)*veil*(sunLight*(0.32+0.1*bend(c,0.7))+top*0.4);shut += (1.0 - shut)*veil;
sum=shut>0.004?sum / shut:sunLight*0.45+top*0.4;
gl_FragColor=vec4(sqrt(clamp(sum / 2.0,0.0,1.0))+(grid - 0.5) / 255.0,1.0 - shut);
}`,ae=`varying vec2 at;
${T}
void main() {
vec3 p=vec3(at.x,0.0,at.y)*WIDE1;p += toSun*(layer.x / toSun.y);vec3 way=toSun*(layer.y / toSun.y / 20.0);float sum=0.0;
for (int i=0;i<20;i++) sum += cloudAt(p+way*(float(i)+0.5),false);
gl_FragColor=vec4(vec3(exp(-sum*length(way)*layer.w*0.35)),1.0);
}`,oe={clear:{layer:[1150,1350,.56,.024],kind:[0,1],ice:.42,far:32e3,shade:.72,steps:90},overcast:{layer:[900,900,1,.012],kind:[.85,.7],ice:0,far:15e3,shade:.3,steps:44},rain:{layer:[450,1300,1,.009],kind:[1,.8],ice:0,far:7e3,shade:0,steps:36}},se=e=>new f().setRGB(...e,n);function E(n){let T=new i,E=new p,D=new m(new c().setAttribute(`position`,new l(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));D.frustumCulled=!1,T.add(D);let O=(e,t={})=>new o({vertexShader:te,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:0}),k=(e,n,r)=>new a(e,n,{depthBuffer:!1,minFilter:h,magFilter:h,wrapS:t,...r&&{wrapT:1e3}}),A=new d(_,_,_,{depthBuffer:!1,minFilter:h,magFilter:h,wrapS:t,wrapT:t}),ce=k(v,v,!0),j=k(y,y,!0);A.texture.wrapR=t;let M={noise:{value:A.texture},map:{value:ce.texture},layer:{value:[0,0,0,0]},kind:{value:[0,0]},looks:{value:8}},N=new u,P=new u,F=O(ne,{layer:{value:0}}),le=O(re),ue=O(ae,{...M,toSun:{value:P}}),I={...M,toSun:{value:N},from:{value:new r},sunLight:{value:new f},top:{value:new f},side:{value:new f},ground:{value:new f},steps:{value:80},ice:{value:0},far:{value:1}},L=O(ie,I),R=k(...ee),z=[k(...b),k(...b)],B,de=1,V=0,et=!1,H=0,U=0,W=-1,G,tt=0,K=new r,q=new r;new r;let J=new Map([[R,new r],[z[0],new r],[z[1],new r]]),Y={uCloudsA:{value:R.texture},uCloudsB:{value:R.texture},uCloudMix:{value:0},uMovedA:{value:new r},uMovedB:{value:new r},uClouds:{value:0}},X=R,Z=R;function Q(e,t,r){let i=n.getRenderTarget(),a=n.autoClear,o=n.shadowMap.autoUpdate;n.autoClear=n.shadowMap.autoUpdate=!1,D.material=e,n.setRenderTarget(t,r),n.render(T,E),n.setRenderTarget(i),n.autoClear=a,n.shadowMap.autoUpdate=o}let $=e=>e.set(q.x-K.x,q.y-K.y),nt=()=>B.layer[0]+B.layer[1]*.3;function rt(e,t){$(t).sub(e).divideScalar(nt())}return{look:Y,async prepare(){let e=new i;e.add(...[F,le,ue,L].map(e=>new m(D.geometry,e))),n.setRenderTarget(R);let t=n.extensions.has(`KHR_parallel_shader_compile`)?n.compileAsync(e,E):n.compile(e,E);n.setRenderTarget(null),await t;for(let e=0;e<_;e++)F.uniforms.layer.value=(e+.5)/_,Q(F,A,e),e%8==7&&await new Promise(e=>setTimeout(e,20));Q(le,ce),et=!0},sky(e,t,r){if(!et)return;B=oe[e.weather]||oe.clear,q.set(r[0]/g,r[1]/g),de=.55+.45*Math.min(1,Math.max(0,(t.y-.2)/.3)),N.copy(t),N.y=Math.max(N.y,.03),N.normalize(),P.copy(t),P.y=Math.max(P.y,.4),P.normalize(),M.layer.value=[...B.layer],M.kind.value=B.kind,M.looks.value=e.weather===`clear`?8:4,I.ice.value=B.ice,I.far.value=B.far;let[i,a,o]=e.sunCol,c=(i+a+o)/3,l=e.weather===`clear`,u=l?.65:.1,d=l?1-.3*e.night:1.9;I.sunLight.value.setRGB(...[i,a,o].map(e=>(e*u+c*(1-u))*d)),I.top.value.copy(se(e.skyTop)),I.side.value.copy(se(e.skyHor)),I.ground.value.setRGB(...e.ambGnd).multiplyScalar(l?1:.2),l&&I.top.value.multiplyScalar(1.5).lerp(I.side.value,.25),$(J.get(R)),I.from.value.copy(J.get(R)),I.steps.value=32,Q(L,R),X=Z=R,H=0,W=-1,Q(ue,j),s.uCloudShade.value=j.texture,s.uCloudLean.value.copy(P).divideScalar(P.y),G=void 0;let f=++tt,p=new Uint8Array(y*y*4);n.readRenderTargetPixelsAsync(j,0,0,y,y,p).then(()=>{f===tt&&(G=p)},()=>{})},update(t,n){if(!B)return;let r=V=Math.min(1,V+t/S);if(K.x+=w[0]*t,K.y+=w[1]*t,q.set(n.x/g,n.z/g),W>=0)(W+=t/S)>=1&&(X=Z,W=-1);else{let e=z[U],[t,n]=x,r=b[0]/t;H||$(J.get(e)),I.from.value.copy(J.get(e)),I.steps.value=B.steps;for(let i=X===R?2:1;i>0&&H<C;i--){let i=H++*37%C;e.scissorTest=!0,e.scissor.set(i%r*t,Math.floor(i/r)*n,t,n),Q(L,e)}H===C&&(H=0,Z=e,W=0,U=1-U)}Y.uCloudsA.value=X.texture,Y.uCloudsB.value=Z.texture,Y.uCloudMix.value=Math.max(0,W),Y.uClouds.value=r,rt(J.get(X),Y.uMovedA.value),rt(J.get(Z),Y.uMovedB.value),s.uCloudAt.value.set(-K.x*g/e%1,-K.y*g/e%1,r*B.shade*de,0)},sunAt(t,n,r){let{x:i,y:a,z:o}=s.uCloudAt.value;if(!G||!o)return 1;let c=(t,r,i)=>{let a=(t-i*n)/e+r;return(a-Math.floor(a))*y-.5},l=c(t,i,s.uCloudLean.value.x),u=c(r,a,s.uCloudLean.value.z),d=Math.floor(l),f=Math.floor(u),p=l-d,m=u-f,h=(e,t)=>G[((t+y)%y*y+(e+y)%y)*4]/255;return 1-o+o*((h(d,f)*(1-p)+h(d+1,f)*p)*(1-m)+(h(d,f+1)*(1-p)+h(d+1,f+1)*p)*m)},off(){s.uCloudAt.value.z=0,Y.uClouds.value=0},finish(){if(B){let e=Z;for(let t=0;t<C*2+4&&(Z===e||W>=0);t++)this.update(W>=0?S:0,{x:q.x*g,z:q.y*g})}}}}export{w as WIND,E as createClouds};