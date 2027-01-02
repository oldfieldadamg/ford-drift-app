import{Ti as e,Tr as t,Xr as n,Zr as r,br as i,mi as a,xr as o}from"./index-uG8yGwo1.js";var s=420,c=-7,l=.3,u=.05,d=`uniform vec3 tint;uniform float power;varying vec3 at,eye;
void main() {
vec3 way=at - eye;float from=length(way),to=from + ${(s*1.3).toFixed(1)};way /= from;
if (way.y < -1e-4) to=min(to,(${c.toFixed(1)} - eye.y) / way.y);
if (way.x>1e-4) to=min(to,(${s.toFixed(1)} - eye.x) / way.x);else if (way.x < -1e-4) to=min(to,-eye.x / way.x);
if (to <= from) discard;
float near = -dot(eye,way),off=max(length(eye+way*near),1.5),a=atan((from - near) / off),b=atan((to - near) / off),sum=0.0;
for (int i=0;i < 7;i++) {
vec3 p=eye+way*(near+off*tan(mix(a,b,(float(i)+0.5) / 7.0)));
float s=p.x+12.0,side=max(abs(p.z) - 4.0,0.0) / (s*0.17),high=p.y / s,d2=dot(p,p);
sum += exp(-side*side)*(1.0 - smoothstep(-0.05,0.06,high))*smoothstep(-2.0,26.0,p.x)*(1.0 - smoothstep(0.3,1.0,p.x / ${s.toFixed(1)}))*d2 / (d2+2500.0);
}
float towards=max(-way.x,0.0);
gl_FragColor=vec4(tint*power*(1.0+2.0*towards*towards)*min(sum*(b - a)*3.4 / (off * 7.0),0.5),1.0);
#include <colorspace_fragment>
}`;function f(){let f=[6,132],p=[3,24],m=(e,t,n)=>[e?s:0,t?p[e]:c,(n?1:-1)*f[e]],h=new o().setAttribute(`position`,new i(new Float32Array([[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],[[0,0,1],[0,0,0],[1,0,0],[1,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]].flatMap(([e,t,n,r])=>[e,t,n,e,n,r].flatMap(e=>m(...e)))),3)),g={tint:{value:new t(1,.94,.82)},power:{value:0},from:{value:new e}},_=new r(h,new a({uniforms:g,side:0,transparent:!0,depthWrite:!1,toneMapped:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,vertexShader:`uniform vec3 from;varying vec3 at,eye;void main() { at=position;eye=from;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:d}));_.frustumCulled=_.visible=!1,_.renderOrder=1.9,_.rotation.order=`YZX`;let v=new n,{from:y}=g;return _.onBeforeRender=(e,t,n)=>{y.value.setFromMatrixPosition(n.matrixWorld).applyMatrix4(v.copy(_.matrixWorld).invert()),_.material.uniformsNeedUpdate=!0},{mesh:_,update(e,t,n,r){if(_.visible=e>.02,!_.visible)return;let i=Math.cos(t.a),a=Math.sin(t.a),o=n/2-1;_.position.set(t.x+i*o,t.z+7+o*Math.sin(t.gp||0),t.y+a*o),_.rotation.set(t.gr||0,-t.a,t.gp||0);let c=(r[0]-_.position.x)*i+(r[2]-_.position.z)*a,d=Math.abs(-(r[0]-_.position.x)*a+(r[2]-_.position.z)*i),f=r[1]-_.position.y,p=Math.max(-c,c-s,d-6-c*l,f-3-c*u);g.power.value=e*Math.min(1,Math.max(0,p/20)),_.visible=g.power.value>.01&&!t.rolling}}}export{f as createBeam};