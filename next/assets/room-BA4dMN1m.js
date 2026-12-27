import{At as e,Ct as t,Dt as n,Et as r,Ft as i,It as a,Lt as o,Mt as s,Nt as c,Ot as l,Pt as u,Rt as d,St as f,Tt as p,bt as m,ft as h,ht as g,kt as _,mt as v,pt as y,vt as b,wt as x,xt as S,zt as C}from"./index-CdfYQ-97.js";var w={corners:33608,index:83418,wide:!1,half:[10,9.5],high:5.2,bright:4},T=new URL(`shop-DfhFXaGu.bin`,import.meta.url).href,E=new URL(`shop-light-CAGUXmll.webp`,import.meta.url).href,D=new URL(`shop-signs-D7NraA9Q.webp`,import.meta.url).href,O=10.17,k={sun:[.12,1,.2],sunCol:[.68,.7,.75],ambSky:[.66,.68,.73],ambGnd:[.2,.2,.21]},A=1.3,j=640,M=new l().makeScale(1,-1,1),N=`
attribute vec4 facing, paint, own; attribute vec2 lit, sign;
varying vec3 at, away, light; varying vec4 look; centroid varying vec2 onLit, onSign; varying float glow;
void main() {
  at = position; away = facing.xyz; glow = facing.w * 127.0 / 6.0; look = vec4(pow(paint.rgb, vec3(2.2)), paint.w * 255.0); onLit = lit; light = own.rgb; onSign = sign;
  gl_Position = projectionMatrix * viewMatrix * vec4(position * ${O.toFixed(2)}, 1.0);
}`,P=`
uniform sampler2D lights, signs, twin; uniform samplerCube around; uniform vec3 from, room; uniform vec4 car, feet[4]; uniform vec2 body, screen; uniform float mirrors;
varying vec3 at, away, light; varying vec4 look; centroid varying vec2 onLit, onSign; varying float glow;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
// The picture of the room was taken in its middle: where the ray meets the walls is where to look in it.
vec3 seen(vec3 p, vec3 d, float blur) {
  if (mirrors < 0.5) return vec3(0.0);
  vec3 far = max((room - p) / d, (vec3(-room.x, 0.0, -room.z) - p) / d); float t = min(min(far.x, far.y), far.z);
  return textureLod(around, p + d * t - vec3(0.0, ${A.toFixed(1)}, 0.0), blur).rgb;
}
// How much of the light from above still arrives beside something this high, by how far away it stands: half of the sky right at its foot.
float beside(float off, float high) { return 0.5 + 0.5 * off / sqrt(off * off + high * high); }
void main() {
  float kind = mod(look.w + 0.5, 8.0); vec3 n = normalize(away), v = normalize(at - from);
  if (dot(n, v) > 0.0) n = -n;
  vec3 colour = mod(look.w + 0.5, 16.0) >= 8.0 ? texture2D(signs, onSign).rgb : look.rgb, c;
  if (kind >= 3.0 && kind < 4.0) c = colour * glow;
  else {
    vec3 l = pow(look.w > 15.5 ? light : texture2D(lights, onLit).rgb, vec3(2.2)) * ${w.bright.toFixed(1)}, back = reflect(v, n);
    // on a narrow bend a lamp is thinner than a point of the screen and would sparkle
    float bend = log2(1.0 + 64.0 * length(fwidth(back))), face = 1.0 - max(dot(-v, n), 0.0), shine = face * face * face * face * face;
    if (kind >= 4.0) { // painted concrete: flakes, wear, joints, the car's shade, and what it mirrors
      float worn = noise(at.xz * 0.9) * 0.6 + noise(at.xz * 3.7) * 0.4, flake = hash(floor(at.xz * 160.0));
      colour *= 0.88 + 0.24 * worn + (flake > 0.93 ? 0.35 : flake < 0.05 ? -0.3 : 0.0) * smoothstep(9.0, 3.0, distance(at, from));
      vec2 joint = abs(fract(at.xz / 4.0) - 0.5) * 4.0; colour *= 1.0 - 0.55 * smoothstep(1.99, 1.996, max(joint.x, joint.y));
      vec2 q = abs(at.xz - car.xy) - car.zw + 0.35; float off = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.35, near = 9.0;
      float shade = off > 0.0 ? beside(off, body.y) : 1.0 - beside(-off, body.x); // outside the car stands in the way, under it light only comes in below its sills
      for (int i = 0; i < 4; i++) { // and each tyre stands in the darkest place, or the car seems to float
        float foot = length(max(abs(at.xz - feet[i].xy) - vec2(feet[i].z * 0.3, feet[i].w), 0.0));
        shade *= beside(foot, feet[i].z) * (1.0 - 0.85 * exp(-foot * 14.0));
        near = min(near, foot);
      }
      l *= shade;
      vec3 m = seen(at, normalize(back + 0.01 * vec3(noise(at.xz * 9.0) - 0.5, 0.0, noise(at.zx * 9.0 + 7.0) - 0.5)), 2.0 + 1.6 * worn);
      if (mirrors > 1.5) { vec2 p = gl_FragCoord.xy / screen; float soft = smoothstep(0.0, 0.6, near); vec4 t = textureLod(twin, p, soft) * 0.6 + textureLod(twin, p, 2.4 * soft) * 0.4; m = m * (1.0 - clamp(t.a, 0.0, 1.0)) + t.rgb * 1.6; }
      c = colour * l + min(m, vec3(3.0)) * (0.04 + 0.6 * shine) * (0.75 + 0.5 * worn);
    } else if (kind >= 2.0) c = colour * (l * 0.55 + seen(at, back, 3.0 + bend) * 0.6);
    else if (kind >= 1.0) c = colour * l + seen(at, back, 2.5 + bend) * (0.03 + 0.4 * shine);
    else c = colour * l;
  }
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;async function F(){let e=async(e,t)=>{let n=await new i().loadAsync(e);return n.flipY=!1,t?(n.colorSpace=s,n.anisotropy=4):(n.generateMipmaps=!1,n.minFilter=r),n},[t,n,a]=await Promise.all([fetch(T).then(e=>{if(!e.ok)throw Error(`shop.bin: ${e.status}`);return e.arrayBuffer()}),e(E),e(D,!0)]),o=new g,c=w.corners,l=c*24,u=new Uint16Array(t,0,l/2),d=new x(u,12),f=new Float32Array(c*3);for(let e=0;e<c;e++)for(let t=0;t<3;t++)f[e*3+t]=(u[e*24/2+t]<<16>>16)/1e3;return o.setAttribute(`position`,new v(f,3)),o.setAttribute(`facing`,new p(new x(new Int8Array(t,0,l),24),4,8,!0)),o.setAttribute(`paint`,new p(new x(new Uint8Array(t,0,l),24),4,12,!0)),o.setAttribute(`own`,new p(new x(new Uint8Array(t,0,l),24),4,16,!0)),o.setAttribute(`lit`,new p(d,2,8,!0)),o.setAttribute(`sign`,new p(d,2,10,!0)),o.setIndex(new v(w.wide?new Uint32Array(t,l,w.index):new Uint16Array(t,l,w.index),1)),{shape:o,light:n,signs:a}}async function I(i){let{shape:s,light:l,signs:p}=await F(),g={type:f,generateMipmaps:!0,minFilter:n,magFilter:r},v=new C(4,4,g),x=new y(512,g),T={lights:{value:l},signs:{value:p},twin:{value:v.texture},around:{value:null},from:{value:new o},room:{value:new o(w.half[0],w.high,w.half[1])},car:{value:new d(0,0,-9,-9)},body:{value:new a(.2,1.4)},feet:{value:[0,1,2,3].map(()=>new d)},screen:{value:new a(1,1)},mirrors:{value:0}},E=new _(s,new u({uniforms:T,vertexShader:N,fragmentShader:P})),D=new c;E.frustumCulled=!1,D.add(E);let I=new b(1,400,x);I.position.y=A*O,T.from.value.set(0,A,0),I.update(i,D);let L=new h(i),R=L.fromScene(D,0,1,400,{size:256,position:I.position}).texture;L.dispose(),T.around.value=x.texture,T.mirrors.value=1;let z=new m(0xffffff,Math.PI*.8),B=new t(0xffffff,0xffffff,Math.PI*.6);z.castShadow=!0,z.shadow.mapSize.set(1024,1024),Object.assign(z.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200}),z.shadow.normalBias=.6,z.shadow.radius=4,z.position.set(...k.sun).multiplyScalar(100),z.color.setRGB(...k.sunCol),B.color.setRGB(...k.ambSky),B.groundColor.setRGB(...k.ambGnd),D.fog=new S(0,0),D.add(z,z.target,B);let V=new e,H=new a;return V.matrixAutoUpdate=V.matrixWorldAutoUpdate=!1,{scene:D,env:R,sky:k,glare:14,prepare(e,t,n){T.from.value.copy(e.position).divideScalar(O),T.car.value.set(0,0,t.len/2/O,t.wid/2/O),T.body.value.set(n[0].r*.55/O,t.h/O),T.feet.value.forEach((e,t)=>{let{x:r,z:i,r:a,wide:o}=n[t%n.length];e.set(r,i,a,o/2).divideScalar(O)}),i.getDrawingBufferSize(H),T.screen.value.copy(H);let r=Math.min(1,j/Math.max(H.x,H.y)),a=Math.max(4,Math.round(H.x*r)),o=Math.max(4,Math.round(H.y*r));(v.width!==a||v.height!==o)&&v.setSize(a,o),V.projectionMatrix.copy(e.projectionMatrix),V.projectionMatrixInverse.copy(e.projectionMatrixInverse),V.matrixWorld.multiplyMatrices(M,e.matrixWorld),V.matrixWorldInverse.copy(V.matrixWorld).invert(),E.visible=!1,i.setRenderTarget(v),i.setClearColor(0,0),i.clear(),i.render(D,V),i.setRenderTarget(null),E.visible=!0,T.mirrors.value=2}}}export{I as loadRoom};