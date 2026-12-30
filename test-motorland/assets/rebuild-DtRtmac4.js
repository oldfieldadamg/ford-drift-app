import{$r as e,Ar as t,Dr as n,Fr as r,Gr as i,Ir as a,Ur as o,Wr as s,ai as c,br as l,dr as u,er as d,kr as f,ni as p,ti as m,tr as h}from"./index-DiJaL_xa.js";var g=.6,_=.4,v=6,y=16,b=200;function x(e){let t=(e,t)=>{let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r-.5};return[t(e%y+1,2),t(e%y+1,3)]}function S(e,[t,n],r,i){return e.elements[8]-=2*t/r,e.elements[9]-=2*n/i,e}var C=`varying vec2 at;void main() { at=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}`,w=`
uniform sampler2D now,then,hidden;uniform highp sampler2D deep;uniform vec2 low,high,moved;uniform float fresh,going;uniform mat4 flow,toCar[6],carWas[6];uniform vec3 from[6],upTo[6];uniform int movers;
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
if (textureLod(hidden,at,0.0).r>0.999) { gl_FragColor=vec4(0.0,0.0,0.0,-1.0);return;}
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
vec4 kept=before(old);float trust=(1.0 - fresh)*step(-0.01,kept.a)*step(0.0,min(edge.x,edge.y))*step(0.0,was.w)*(1.0 - going*smoothstep(0.25,0.75,abs(kept.a - car)));
vec3 reach=wide*mix(1.9,1.15,smoothstep(0.2,6.0,speed))+0.004,off=split(kept.rgb) - mean,over=abs(off) / reach;float most=max(over.x,max(over.y,over.z));
vec3 fits=mean+off / max(most,1.0);
float share=mix(clamp(all2*mix(0.1,0.16,smoothstep(2.0,30.0,speed)),0.015,1.0),0.5,smoothstep(0.02,0.35,airy));
gl_FragColor=vec4(max(join(mix(mix(sum / all1,sharp / all2,trust),fits,trust*(1.0 - share))),0.0),car);
}`,T=`uniform sampler2D now;varying vec2 at;
void main() {
ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(now,0) - 1;
vec3 c=texelFetch(now,p,0).rgb,n=texelFetch(now,min(p+ivec2(0,1),last),0).rgb,s=texelFetch(now,max(p - ivec2(0,1),ivec2(0)),0).rgb,e=texelFetch(now,min(p+ivec2(1,0),last),0).rgb,w=texelFetch(now,max(p - ivec2(1,0),ivec2(0)),0).rgb;
gl_FragColor=vec4(clamp(c+(c - (n+s+e+w)*0.25)*0.5,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w)))),1.0);
}`;function E(g,_){let v=e=>Array.from({length:6},e),y=()=>new f,E=()=>new p,D=(e,t)=>new i({vertexShader:C,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:0}),O={hidden:_,now:{value:null},then:{value:null},deep:{value:null},low:{value:new m},high:{value:new m},moved:{value:new m},fresh:{value:1},going:{value:0},flow:{value:new f},toCar:{value:v(y)},carWas:{value:v(y)},from:{value:v(E)},upTo:{value:v(E)},movers:{value:0}},k=D(w,O),A=D(T,{now:{value:null}}),j=new s,M=new a,N=new t(new h().setAttribute(`position`,new d(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));N.frustumCulled=!1,j.add(N);let P=new f,F=new f,I=new f,L=new p,R=new p,z=new p,B=new WeakMap,V,H=[],U=0;function W(e,t){N.material=e,g.setRenderTarget(t),g.render(j,M)}return{begin(t,i){let{width:a,height:s}=g.domElement,d=Math.max(2,Math.round(a*i)),f=Math.max(2,Math.round(s*i));V?(V.width!==d||V.height!==f)&&V.setSize(d,f):V=function(t,n){let i=new c(t,n,{minFilter:r,magFilter:r,internalFormat:`RGBA8`,colorSpace:o,depthTexture:new u(t,n,e)});return i.isXRRenderTarget=!0,i}(d,f),(H[0]?.width!==a||H[0].height!==s)&&(H.forEach(e=>e.dispose()),H=[0,1].map(()=>new c(a,s,{type:l,minFilter:n,magFilter:n,depthBuffer:!1})),O.fresh.value=1),P.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.position.distanceTo(L)>b&&(O.fresh.value=1),L.copy(t.position);let p=x(U++);O.moved.value.set(...p),O.low.value.set(d,f),O.high.value.set(a,s),S(t.projectionMatrix,p,d,f),t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),g.setRenderTarget(V)},finish(e,t){e.updateProjectionMatrix(),F.copy(P).invert(),O.flow.value.multiplyMatrices(I,F);let n=t=>R.setFromMatrixPosition(t.matrix).distanceTo(e.position),r=t.map(e=>[n(e),e]).sort((e,t)=>e[0]-t[0]).slice(0,6);O.movers.value=r.length,O.going.value=0,r.forEach(([,e],t)=>{let n=B.get(e)||B.set(e,e.matrix.clone()).get(e);R.setFromMatrixPosition(e.matrix).distanceTo(z.setFromMatrixPosition(n))>.3&&(O.going.value=1),O.toCar.value[t].copy(e.matrix).invert().multiply(F),O.carWas.value[t].multiplyMatrices(I,n),O.from.value[t].copy(e.from),O.upTo.value[t].copy(e.to),n.copy(e.matrix)});let i=g.autoClear,a=g.shadowMap.autoUpdate,[o,s]=H;g.autoClear=g.shadowMap.autoUpdate=!1,O.now.value=V.texture,O.deep.value=V.depthTexture,O.then.value=s.texture,W(k,o),A.uniforms.now.value=o.texture,W(A,null),g.autoClear=i,g.shadowMap.autoUpdate=a,H.reverse(),I.copy(P),O.fresh.value=0},forget(){O.fresh.value=1},dispose(){V?.dispose(),H.forEach(e=>e.dispose()),V=void 0,H=[],O.fresh.value=1}}}export{_ as LEAST,v as MOVERS,g as SHARE,E as createRebuild,S as nudge,x as placeInPixel};