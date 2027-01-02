import{Dr as e,Fi as t,Mi as n,Mr as r,Or as i,Pi as a,an as o,bi as s,ei as c,ii as l,in as u,ji as d,on as f,ui as p,vi as m,xi as h,yi as g}from"./index-DHRH3F7U.js";var _=64,ee=256,v=512,y=[2048,512],te=[512,128],b=[64,64],x=1.2,S=y[0]/b[0]*y[1]/b[1],C=[7,3],ne=`varying vec2 at;void main() { at=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}`,re=`uniform float layer;varying vec2 at;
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
}`,ie=`varying vec2 at;
vec2 hash(vec2 p) { return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float soft(vec2 p,float n) { p *= n;vec2 c=floor(p),f=p - c,u=f*f*(3.0 - 2.0*f),o=vec2(0.0,1.0);return mix(mix(hash(mod(c,n)).x,hash(mod(c+o.yx,n)).x,u.x),mix(hash(mod(c+o.xy,n)).x,hash(mod(c+1.0,n)).x,u.x),u.y);}
float cells(vec2 p,float n) { p *= n;vec2 c=floor(p),f=p - c;float sum=0.0;for (int x = -1;x <= 1;x++) for (int y = -1;y <= 1;y++) { vec2 o=vec2(x,y),v=o+0.1+0.8*hash(mod(c+o,n)) - f;sum += exp(-dot(v,v)*(5.0+9.0*hash(mod(c+o,n)+5.0).x));} return 1.0 - exp(-1.3*sum);}
void main() {
float wide=soft(at,5.0)*0.6+soft(at+0.3,11.0)*0.4,one=cells(at,10.0)*0.74+cells(at+0.41,27.0)*0.26,ice=0.0,much=0.5;
vec2 p=at+0.05*vec2(soft(at,7.0),soft(at+0.5,7.0));for (float n=6.0;n<200.0;n *= 2.0) { ice += soft(p,n)*much;much *= 0.55;}
gl_FragColor=vec4(clamp(one*0.8+wide*0.5 - 0.1,0.0,1.0),soft(at+0.7,9.0),ice,1.0);
}`,w=`
uniform highp sampler3D noise;uniform sampler2D map;uniform vec3 toSun;uniform vec4 layer;uniform vec2 kind;uniform int looks;
const float WIDE1 = ${(f/o).toFixed(1)},EARTH=6371000.0;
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
`,ae=`varying vec2 at;uniform vec2 from;uniform vec3 sunLight,top,side,ground;uniform float steps,ice,far;
${w}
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
}`,oe=`varying vec2 at;
${w}
void main() {
vec3 p=vec3(at.x,0.0,at.y)*WIDE1;p += toSun*(layer.x / toSun.y);vec3 way=toSun*(layer.y / toSun.y / 20.0);float sum=0.0;
for (int i=0;i<20;i++) sum += cloudAt(p+way*(float(i)+0.5),false);
gl_FragColor=vec4(vec3(exp(-sum*length(way)*layer.w*0.35)),1.0);
}`,se={clear:{layer:[1150,1350,.56,.024],kind:[0,1],ice:.42,far:32e3,shade:.72,steps:90},overcast:{layer:[900,900,1,.012],kind:[.85,.7],ice:0,far:15e3,shade:.3,steps:44},rain:{layer:[450,1300,1,.009],kind:[1,.8],ice:0,far:7e3,shade:0,steps:36}},ce=e=>new r().setRGB(...e,g);function T(g){let w=new s,T=new p,E=new l(new i().setAttribute(`position`,new e(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));E.frustumCulled=!1,w.add(E);let D=(e,t={})=>new h({vertexShader:ne,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:0}),O=(e,n,r)=>new t(e,n,{depthBuffer:!1,minFilter:c,magFilter:c,wrapS:m,...r&&{wrapT:1e3}}),k=new a(_,_,_,{depthBuffer:!1,minFilter:c,magFilter:c,wrapS:m,wrapT:m}),le=O(ee,ee,!0),A=O(v,v,!0);k.texture.wrapR=m;let j={noise:{value:k.texture},map:{value:le.texture},layer:{value:[0,0,0,0]},kind:{value:[0,0]},looks:{value:8}},M=new n,N=new n,P=D(re,{layer:{value:0}}),F=D(ie),I=D(oe,{...j,toSun:{value:N}}),L={...j,toSun:{value:M},from:{value:new d},sunLight:{value:new r},top:{value:new r},side:{value:new r},ground:{value:new r},steps:{value:80},ice:{value:0},far:{value:1}},R=D(ae,L),z=O(...te),B=[O(...y),O(...y)],V,ue=1,de=0,et=!1,H=0,U=0,W=-1,G,tt=0,K=new d,q=new d;new d;let J=new Map([[z,new d],[B[0],new d],[B[1],new d]]),Y={uCloudsA:{value:z.texture},uCloudsB:{value:z.texture},uCloudMix:{value:0},uMovedA:{value:new d},uMovedB:{value:new d},uClouds:{value:0}},X=z,Z=z;function Q(e,t,n){let r=g.getRenderTarget(),i=g.autoClear,a=g.shadowMap.autoUpdate;g.autoClear=g.shadowMap.autoUpdate=!1,E.material=e,g.setRenderTarget(t,n),g.render(w,T),g.setRenderTarget(r),g.autoClear=i,g.shadowMap.autoUpdate=a}let $=e=>e.set(q.x-K.x,q.y-K.y),nt=()=>V.layer[0]+V.layer[1]*.3;function rt(e,t){$(t).sub(e).divideScalar(nt())}return{look:Y,async prepare(){let e=new s;e.add(...[P,F,I,R].map(e=>new l(E.geometry,e))),g.setRenderTarget(z);let t=g.extensions.has(`KHR_parallel_shader_compile`)?g.compileAsync(e,T):g.compile(e,T);g.setRenderTarget(null),await t;for(let e=0;e<_;e++)P.uniforms.layer.value=(e+.5)/_,Q(P,k,e),e%8==7&&await new Promise(e=>setTimeout(e,20));Q(F,le),et=!0},sky(e,t,n){if(!et)return;V=se[e.weather]||se.clear,q.set(n[0]/o,n[1]/o),ue=e.lamplit?0:.55+.45*Math.min(1,Math.max(0,(t.y-.2)/.3)),M.copy(t),M.y=Math.max(M.y,.03),M.normalize(),N.copy(t),N.y=Math.max(N.y,.4),N.normalize(),j.layer.value=[...V.layer],j.kind.value=V.kind,j.looks.value=e.weather===`clear`?8:4,L.ice.value=V.ice,L.far.value=V.far;let[r,i,a]=e.sunCol,s=(r+i+a)/3,c=e.weather===`clear`,l=c?.65:.1,d=(c?1-.3*e.night:1.9)*(e.lamplit?.07:1);L.sunLight.value.setRGB(...[r,i,a].map(e=>(e*l+s*(1-l))*d)),L.top.value.copy(ce(e.skyTop)),L.side.value.copy(ce(e.skyHor)),L.ground.value.setRGB(...e.ambGnd).multiplyScalar((c?1:.2)*(e.lamplit?.15:1)),c&&L.top.value.multiplyScalar(1.5).lerp(L.side.value,.25),$(J.get(z)),L.from.value.copy(J.get(z)),L.steps.value=32,Q(R,z),X=Z=z,H=0,W=-1,Q(I,A),u.uCloudShade.value=A.texture,u.uCloudLean.value.copy(N).divideScalar(N.y),G=void 0;let f=++tt,p=new Uint8Array(v*v*4);g.readRenderTargetPixelsAsync(A,0,0,v,v,p).then(()=>{f===tt&&(G=p)},()=>{})},update(e,t){if(!V)return;let n=de=Math.min(1,de+e/x);if(K.x+=C[0]*e,K.y+=C[1]*e,q.set(t.x/o,t.z/o),W>=0)(W+=e/x)>=1&&(X=Z,W=-1);else{let e=B[U],[t,n]=b,r=y[0]/t;H||$(J.get(e)),L.from.value.copy(J.get(e)),L.steps.value=V.steps;for(let i=X===z?2:1;i>0&&H<S;i--){let i=H++*37%S;e.scissorTest=!0,e.scissor.set(i%r*t,Math.floor(i/r)*n,t,n),Q(R,e)}H===S&&(H=0,Z=e,W=0,U=1-U)}Y.uCloudsA.value=X.texture,Y.uCloudsB.value=Z.texture,Y.uCloudMix.value=Math.max(0,W),Y.uClouds.value=n,rt(J.get(X),Y.uMovedA.value),rt(J.get(Z),Y.uMovedB.value),u.uCloudAt.value.set(-K.x*o/f%1,-K.y*o/f%1,n*V.shade*ue,0)},sunAt(e,t,n){let{x:r,y:i,z:a}=u.uCloudAt.value;if(!G||!a)return 1;let o=(e,n,r)=>{let i=(e-r*t)/f+n;return(i-Math.floor(i))*v-.5},s=o(e,r,u.uCloudLean.value.x),c=o(n,i,u.uCloudLean.value.z),l=Math.floor(s),d=Math.floor(c),p=s-l,m=c-d,h=(e,t)=>G[((t+v)%v*v+(e+v)%v)*4]/255;return 1-a+a*((h(l,d)*(1-p)+h(l+1,d)*p)*(1-m)+(h(l,d+1)*(1-p)+h(l+1,d+1)*p)*m)},off(){u.uCloudAt.value.z=0,Y.uClouds.value=0},finish(){if(V){let e=Z;for(let t=0;t<S*2+4&&(Z===e||W>=0);t++)this.update(W>=0?x:0,{x:q.x*o,z:q.y*o})}}}}export{C as WIND,T as createClouds};