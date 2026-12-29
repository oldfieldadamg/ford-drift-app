import{$n as e,Dn as t,En as n,Hn as r,In as i,Xn as a,Yn as o,cr as s,er as c,gr as l,hr as u,lr as d,mr as f,qn as p,sr as m,vr as h}from"./index-DJXp-lnU.js";var g=.6,_=.4,v=6,y=16,b=200;function x(e){let t=(e,t)=>{let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r-.5};return[t(e%y+1,2),t(e%y+1,3)]}function S(e,[t,n],r,i){return e.elements[8]-=2*t/r,e.elements[9]-=2*n/i,e}var C=`varying vec2 at;void main() { at=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}`,w=`
uniform sampler2D now,then;uniform highp sampler2D deep;uniform vec2 low,high,moved;uniform float fresh,going;uniform mat4 flow,toCar[6],carWas[6];uniform vec3 from[6],upTo[6];uniform int movers;
varying vec2 at;
vec3 split(vec3 c) { return vec3(dot(c,vec3(0.25,0.5,0.25)),0.5*(c.r - c.b),dot(c,vec3(-0.25,0.5,-0.25)));}
vec3 join(vec3 c) { return vec3(c.x+c.y - c.z,c.x+c.z,c.x - c.y - c.z);}
/** Five looks that keep edges sharp when the picture has moved by a part of a point (Catmull-Rom without its corners). */
vec4 before(vec2 uv) {
vec2 p=uv*high,c=floor(p - 0.5)+0.5,f=p - c,w0=f*(-0.5+f*(1.0 - 0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0 - 1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2;
vec2 a=(c - 1.0) / high,b=(c+w2 / w12) / high,d=(c+2.0) / high;vec4 mid=textureLod(then,b,0.0);
float up=w12.x*w0.y,left=w0.x*w12.y,in1=w12.x*w12.y,right=w3.x*w12.y,down=w12.x*w3.y;
vec3 sum=textureLod(then,vec2(b.x,a.y),0.0).rgb*up+textureLod(then,vec2(a.x,b.y),0.0).rgb*left+mid.rgb*in1+textureLod(then,vec2(d.x,b.y),0.0).rgb*right+textureLod(then,vec2(b.x,d.y),0.0).rgb*down;
return vec4(max(sum / (up+left+in1+right+down),0.0),mid.a);
}
void main() {
vec2 p=at*low+moved;ivec2 mid=ivec2(floor(p)),last=ivec2(low) - 1,near=mid;
vec3 sum=vec3(0.0),sharp=vec3(0.0),mean=vec3(0.0),square=vec3(0.0);float all1=0.0,all2=0.0,z=2.0,airy=0.0;
for (int y = -1;y <= 1;y++) for (int x = -1;x <= 1;x++) {
ivec2 q=clamp(mid+ivec2(x,y),ivec2(0),last);vec4 t=texelFetch(now,q,0);vec3 c=split(t.rgb);vec2 off=p - vec2(mid+ivec2(x,y)) - 0.5;float w=exp(-2.3*dot(off,off)),d=texelFetch(deep,q,0).r;
sum += c*w;all1 += w;w *= w;sharp += c*w;all2 += w;mean += c;square += c*c;
if (d<z) { z=d;near=q;}
airy=max(airy,1.0 - t.a);
}
mean /= 9.0;vec3 wide=sqrt(max(square / 9.0 - mean*mean,0.0));

vec2 place=(vec2(near)+0.5 - moved) / low;vec4 clip=vec4(place*2.0 - 1.0,z*2.0 - 1.0,1.0),was=flow*clip;float car=0.0;
for (int i=0;i < 6;i++) {
if (i >= movers) break;
vec4 c=toCar[i]*clip;c.xyz /= c.w;
if (all(greaterThan(c.xyz,from[i]))&&all(lessThan(c.xyz,upTo[i]))) { was=carWas[i]*vec4(c.xyz,1.0);car=1.0;break;}
}
vec2 old=at+was.xy / was.w*0.5+0.5 - place,edge=min(old,1.0 - old);float speed=length((old - at)*high);
vec4 kept=before(old);float trust=(1.0 - fresh)*step(0.0,min(edge.x,edge.y))*step(0.0,was.w)*(1.0 - going*smoothstep(0.25,0.75,abs(kept.a - car)));
vec3 reach=wide*mix(1.9,1.15,smoothstep(0.2,6.0,speed))+0.004,off=split(kept.rgb) - mean,over=abs(off) / reach;float most=max(over.x,max(over.y,over.z));
vec3 fits=mean+off / max(most,1.0);
float share=mix(clamp(all2*mix(0.1,0.16,smoothstep(2.0,30.0,speed)),0.015,1.0),0.5,smoothstep(0.02,0.35,airy));
gl_FragColor=vec4(max(join(mix(mix(sum / all1,sharp / all2,trust),fits,trust*(1.0 - share))),0.0),car);
}`,T=`uniform sampler2D now;varying vec2 at;
void main() {
ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(now,0) - 1;
vec3 c=texelFetch(now,p,0).rgb,n=texelFetch(now,min(p+ivec2(0,1),last),0).rgb,s=texelFetch(now,max(p - ivec2(0,1),ivec2(0)),0).rgb,e=texelFetch(now,min(p+ivec2(1,0),last),0).rgb,w=texelFetch(now,max(p - ivec2(1,0),ivec2(0)),0).rgb;
gl_FragColor=vec4(clamp(c+(c - (n+s+e+w)*0.25)*0.5,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w)))),1.0);
}`;function E(g){let _=e=>Array.from({length:6},e),v=()=>new o,y=()=>new l,E=(e,t)=>new d({vertexShader:C,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:0}),D={now:{value:null},then:{value:null},deep:{value:null},low:{value:new u},high:{value:new u},moved:{value:new u},fresh:{value:1},going:{value:0},flow:{value:new o},toCar:{value:_(v)},carWas:{value:_(v)},from:{value:_(y)},upTo:{value:_(y)},movers:{value:0}},O=E(w,D),k=E(T,{now:{value:null}}),A=new s,j=new c,M=new a(new t().setAttribute(`position`,new n(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));M.frustumCulled=!1,A.add(M);let N=new o,P=new o,F=new o,I=new l,L=new l,R=new l,z=new WeakMap,B,V=[],H=0;function U(e,t){M.material=e,g.setRenderTarget(t),g.render(A,j)}return{begin(t,n){let{width:a,height:o}=g.domElement,s=Math.max(2,Math.round(a*n)),c=Math.max(2,Math.round(o*n));B?(B.width!==s||B.height!==c)&&B.setSize(s,c):B=function(t,n){let r=new h(t,n,{minFilter:e,magFilter:e,internalFormat:`RGBA8`,colorSpace:m,depthTexture:new i(t,n,f)});return r.isXRRenderTarget=!0,r}(s,c),(V[0]?.width!==a||V[0].height!==o)&&(V.forEach(e=>e.dispose()),V=[0,1].map(()=>new h(a,o,{type:r,minFilter:p,magFilter:p,depthBuffer:!1})),D.fresh.value=1),N.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.position.distanceTo(I)>b&&(D.fresh.value=1),I.copy(t.position);let l=x(H++);D.moved.value.set(...l),D.low.value.set(s,c),D.high.value.set(a,o),S(t.projectionMatrix,l,s,c),t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),g.setRenderTarget(B)},finish(e,t){e.updateProjectionMatrix(),P.copy(N).invert(),D.flow.value.multiplyMatrices(F,P);let n=t=>L.setFromMatrixPosition(t.matrix).distanceTo(e.position),r=t.map(e=>[n(e),e]).sort((e,t)=>e[0]-t[0]).slice(0,6);D.movers.value=r.length,D.going.value=0,r.forEach(([,e],t)=>{let n=z.get(e)||z.set(e,e.matrix.clone()).get(e);L.setFromMatrixPosition(e.matrix).distanceTo(R.setFromMatrixPosition(n))>.3&&(D.going.value=1),D.toCar.value[t].copy(e.matrix).invert().multiply(P),D.carWas.value[t].multiplyMatrices(F,n),D.from.value[t].copy(e.from),D.upTo.value[t].copy(e.to),n.copy(e.matrix)});let i=g.autoClear,a=g.shadowMap.autoUpdate,[o,s]=V;g.autoClear=g.shadowMap.autoUpdate=!1,D.now.value=B.texture,D.deep.value=B.depthTexture,D.then.value=s.texture,U(O,o),k.uniforms.now.value=o.texture,U(k,null),g.autoClear=i,g.shadowMap.autoUpdate=a,V.reverse(),F.copy(N),D.fresh.value=0},forget(){D.fresh.value=1},dispose(){B?.dispose(),V.forEach(e=>e.dispose()),B=void 0,V=[],D.fresh.value=1}}}export{_ as LEAST,v as MOVERS,g as SHARE,E as createRebuild,S as nudge,x as placeInPixel};