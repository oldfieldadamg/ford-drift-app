import{Ci as e,Er as t,Fr as n,Gr as r,Hr as i,Kr as a,Qr as o,Zr as s,_i as c,bi as l,ci as u,gr as d,hr as f,li as p,si as m,yi as h}from"./index-Dv7AA-8p.js";var g=.6,_=.4,v=6,y=.1,b=16,x=200;function S(e){let t=(e,t)=>{let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r-.5};return[t(e%b+1,2),t(e%b+1,3)]}function C(e,[t,n],r,i){return e.elements[8]-=2*t/r,e.elements[9]-=2*n/i,e}var w=`varying vec2 at;void main() { at=position.xy*0.5+0.5;gl_Position=vec4(position.xy,0.0,1.0);}`,T=`
uniform sampler2D now,then,hidden;uniform highp sampler2D deep;uniform vec2 low,high,moved;uniform float fresh,going;uniform mat4 flow,toCar[6],carWas[6];uniform vec3 from[6],upTo[6];uniform int movers;
uniform float front;uniform mat4 cabinFlow,toWheel,wheelWas;uniform vec3 wheelFrom,wheelTo;
varying vec2 at;
vec3 split(vec3 c) { return vec3(dot(c,vec3(0.25,0.5,0.25)),0.5*(c.r - c.b),dot(c,vec3(-0.25,0.5,-0.25)));}
vec3 join(vec3 c) { return vec3(c.x+c.y - c.z,c.x+c.z,c.x - c.y - c.z);}
/** Five looks that keep edges sharp when the picture has moved by a part of a point (Catmull-Rom without its corners). */
vec4 before(vec2 uv) {
if (all(lessThan(abs(uv - at)*high,vec2(0.004)))) return texelFetch(then,ivec2(gl_FragCoord.xy),0);
vec2 p=uv*high,c=floor(p - 0.5)+0.5,f=p - c,w0=f*(-0.5+f*(1.0 - 0.5*f)),w1=1.0+f*f*(-2.5+1.5*f),w2=f*(0.5+f*(2.0 - 1.5*f)),w3=f*f*(-0.5+0.5*f),w12=w1+w2;
vec2 a=(c - 1.0) / high,b=(c+w2 / w12) / high,d=(c+2.0) / high;vec4 mid=textureLod(then,b,0.0);
float up=w12.x*w0.y,left=w0.x*w12.y,in1=w12.x*w12.y,right=w3.x*w12.y,down=w12.x*w3.y;
vec3 sum=textureLod(then,vec2(b.x,a.y),0.0).rgb*up+textureLod(then,vec2(a.x,b.y),0.0).rgb*left+mid.rgb*in1+textureLod(then,vec2(d.x,b.y),0.0).rgb*right+textureLod(then,vec2(b.x,d.y),0.0).rgb*down;
return vec4(max(sum / (up+left+in1+right+down),0.0),mid.a);
}
void main() {
if (textureLod(hidden,at,0.0).r>0.999) { gl_FragColor=vec4(0.0,0.0,0.0,-1.0);return;}
vec2 p=at*low+moved;ivec2 mid=ivec2(floor(p)),last=ivec2(low) - 1,near=mid;
vec3 sum=vec3(0.0),sharp=vec3(0.0),mean=vec3(0.0),square=vec3(0.0);float all1=0.0,all2=0.0,all3=0.0,z=2.0,airy=0.0;vec3 finest=vec3(0.0);
for (int y = -1;y <= 1;y++) for (int x = -1;x <= 1;x++) {
ivec2 q=clamp(mid+ivec2(x,y),ivec2(0),last);vec4 t=texelFetch(now,q,0);vec3 c=split(t.rgb);vec2 off=p - vec2(mid+ivec2(x,y)) - 0.5;float w=exp(-2.3*dot(off,off)),d=texelFetch(deep,q,0).r;
sum += c*w;all1 += w;w *= w;sharp += c*w;all2 += w;w=exp(-20.0*dot(off,off));finest += c*w;all3 += w;mean += c;square += c*c;
if (d<z) { z=d;near=q;}
airy=max(airy,1.0 - t.a);
}
mean /= 9.0;vec3 wide=sqrt(max(square / 9.0 - mean*mean,0.0));

bool ours=z<front;vec2 place=(vec2(near)+0.5 - moved) / low;vec4 clip=vec4(place*2.0 - 1.0,(ours?z / front:(z - front) / (1.0 - front))*2.0 - 1.0,1.0),was;float car=0.0;
if (ours) {
vec4 c=toWheel*clip;c.xyz /= c.w;car=2.0;
was=all(greaterThan(c.xyz,wheelFrom))&&all(lessThan(c.xyz,wheelTo))?wheelWas*vec4(c.xyz,1.0):cabinFlow*clip;
} else was=flow*clip;
for (int i=0;i < 6;i++) {
if (ours||i >= movers) break;
vec4 c=toCar[i]*clip;c.xyz /= c.w;
if (all(greaterThan(c.xyz,from[i]))&&all(lessThan(c.xyz,upTo[i]))) { was=carWas[i]*vec4(c.xyz,1.0);car=1.0;break;}
}
vec2 old=at+was.xy / was.w*0.5+0.5 - place,edge=min(old,1.0 - old);float speed=length((old - at)*high);
vec4 kept=before(old);float trust=(1.0 - fresh)*step(-0.01,kept.a)*step(0.0,min(edge.x,edge.y))*step(0.0,was.w)*(1.0 - max(going,step(1.5,max(kept.a,car)))*smoothstep(0.25,0.75,abs(kept.a - car)));
float still=smoothstep(0.5,0.05,speed);
vec3 reach=wide*mix(1.9,1.15,smoothstep(0.2,6.0,speed))*(ours?2.0 - 0.5*still:1.0)+0.004,off=split(kept.rgb) - mean,over=abs(off) / reach;float most=max(over.x,max(over.y,over.z));
vec3 fits=mean+off / max(most,1.0);
float share=mix(clamp(all2*mix(0.1,0.16,smoothstep(2.0,30.0,speed)),0.015,1.0),0.5,smoothstep(0.02,0.35,airy));
if (ours) { 

share=mix(share,clamp(all3*0.35,0.0,1.0),still);sharp=mix(sharp / all2,finest / max(all3,1e-4),still);
trust *= 1.0 - smoothstep(0.02,0.8,airy);
} else sharp /= all2;
gl_FragColor=vec4(max(join(mix(mix(sum / all1,sharp,trust),fits,trust*(1.0 - share))),0.0),car);
}`,E=`uniform sampler2D now;varying vec2 at;
void main() {
ivec2 p=ivec2(gl_FragCoord.xy),last=textureSize(now,0) - 1;
vec3 c=texelFetch(now,p,0).rgb,n=texelFetch(now,min(p+ivec2(0,1),last),0).rgb,s=texelFetch(now,max(p - ivec2(0,1),ivec2(0)),0).rgb,e=texelFetch(now,min(p+ivec2(1,0),last),0).rgb,w=texelFetch(now,max(p - ivec2(1,0),ivec2(0)),0).rgb;
gl_FragColor=vec4(clamp(c+(c - (n+s+e+w)*0.25)*0.5,min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w)))),1.0);
}`;function D(g,_){let v=e=>Array.from({length:6},e),b=()=>new r,D=()=>new l,O=(e,t)=>new p({vertexShader:w,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:0}),k={hidden:_,now:{value:null},then:{value:null},deep:{value:null},low:{value:new h},high:{value:new h},moved:{value:new h},fresh:{value:1},going:{value:0},flow:{value:new r},toCar:{value:v(b)},carWas:{value:v(b)},from:{value:v(D)},upTo:{value:v(D)},movers:{value:0},front:{value:0},cabinFlow:{value:b()},toWheel:{value:b()},wheelWas:{value:b()},wheelFrom:{value:D()},wheelTo:{value:D()}},A=O(T,k),j=O(E,{now:{value:null}}),M=new u,N=new o,P=new a(new d().setAttribute(`position`,new f(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));P.frustumCulled=!1,M.add(P);let F=new r,I=new r,L=new r,R=new l,z=new l,B=new l,V=new WeakMap,H=new r,U=new r,W=new r,G=new r,K,q=[],J=0,Y,X=!1;function Z(e,t){P.material=e,g.setRenderTarget(t),g.render(M,N)}return{begin(r,a){let{width:o,height:l}=g.domElement,u=Math.max(2,Math.round(o*a)),d=Math.max(2,Math.round(l*a));K?(K.width!==u||K.height!==d)&&K.setSize(u,d):K=function(n,r){let i=new e(n,r,{minFilter:s,magFilter:s,internalFormat:`RGBA8`,colorSpace:m,depthTexture:new t(n,r,c)});return i.isXRRenderTarget=!0,i}(u,d),(q[0]?.width!==o||q[0].height!==l)&&(q.forEach(e=>e.dispose()),q=[0,1].map(()=>new e(o,l,{type:n,minFilter:i,magFilter:i,depthBuffer:!1})),k.fresh.value=1),F.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),r.position.distanceTo(R)>x&&(k.fresh.value=1),R.copy(r.position),Y=S(J++),k.front.value=0,k.moved.value.set(...Y),k.low.value.set(u,d),k.high.value.set(o,l),this.nudge(r),g.setRenderTarget(K)},nudge(e){C(e.projectionMatrix,Y,K.width,K.height),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()},seat(e,t,n){k.wheelFrom.value.set(1,1,1),k.wheelTo.value.set(-1,-1,-1),H.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(t),n&&(W.copy(H).multiply(n.matrix),k.wheelFrom.value.copy(n.from),k.wheelTo.value.copy(n.to)),X||(U.copy(H),G.copy(W)),k.cabinFlow.value.copy(H).invert().premultiply(U),n&&(k.toWheel.value.copy(W).invert(),k.wheelWas.value.copy(G)),U.copy(H),G.copy(W),k.front.value=y},finish(e,t){e.updateProjectionMatrix(),I.copy(F).invert(),k.flow.value.multiplyMatrices(L,I);let n=t=>z.setFromMatrixPosition(t.matrix).distanceTo(e.position),r=t.map(e=>[n(e),e]).sort((e,t)=>e[0]-t[0]).slice(0,6);k.movers.value=r.length,k.going.value=0,r.forEach(([,e],t)=>{let n=V.get(e)||V.set(e,e.matrix.clone()).get(e);z.setFromMatrixPosition(e.matrix).distanceTo(B.setFromMatrixPosition(n))>.3&&(k.going.value=1),k.toCar.value[t].copy(e.matrix).invert().multiply(I),k.carWas.value[t].multiplyMatrices(L,n),k.from.value[t].copy(e.from),k.upTo.value[t].copy(e.to),n.copy(e.matrix)});let i=g.autoClear,a=g.shadowMap.autoUpdate,[o,s]=q;return g.autoClear=g.shadowMap.autoUpdate=!1,k.now.value=K.texture,k.deep.value=K.depthTexture,k.then.value=s.texture,Z(A,o),j.uniforms.now.value=o.texture,g.setRenderTarget(null),g.autoClear=i,g.shadowMap.autoUpdate=a,q.reverse(),L.copy(F),X=k.front.value>0,k.fresh.value=0,o.texture},show(){let e=g.autoClear,t=g.shadowMap.autoUpdate;g.autoClear=g.shadowMap.autoUpdate=!1,Z(j,null),g.autoClear=e,g.shadowMap.autoUpdate=t},forget(){k.fresh.value=1},dispose(){K?.dispose(),q.forEach(e=>e.dispose()),K=void 0,q=[],k.fresh.value=1,X=!1}}}export{y as FRONT,_ as LEAST,v as MOVERS,g as SHARE,D as createRebuild,C as nudge,S as placeInPixel};