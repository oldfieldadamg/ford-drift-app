import{Ci as e,Dr as t,Er as n,Gr as r,Jr as i,Kr as a,Oi as o,Qr as s,ai as c,ci as l,li as u,wi as d,yi as f}from"./index-VwyWvFqF.js";import{t as p}from"./cloth-slopes--8DjdgkY.js";var m=new URL(`race-CxETiLAk.webp`,import.meta.url).href,h=512,g=Object.keys(o).length,_=o.smudge-28,v=o.crumple-28,y={nylon:{steep:1.5,mean:.8,rough:-.1,nap:.35,over:[v,.075,.32],dust:.25,shine:1.7},pucker:{steep:3,mean:.84,rough:-.1,nap:.35,over:[v,.4,.12],dust:.2,shine:1.7,soft:1},satin:{steep:.6,mean:.6,rough:-.14,over:[_,.31,.06],bare:[.7,.05],dust:.35,shine:2.4},worn:{steep:.65,mean:.56,rough:-.14,over:[_,.09,.2],bare:[.66,.06],dust:.2,shine:1.4},brushed:{steep:.1,mean:.85,rough:-.1,metal:.95,over:[_,.2,.05],dust:.3,shine:1},wood:{steep:.35,mean:.6,rough:-.18,over:[_,.06,.05],shine:1.5},grit:{steep:1.9,mean:.72,rough:-.05,over:[_,.04,.1],dust:.4,shine:1.2},webbing:{steep:2.4,mean:.82,rough:-.1,nap:.3,over:[v,.12,.2],dust:.4,shine:.8},smudge:{steep:12,soft:5},crumple:{steep:9,soft:3}},b=e=>Object.values(y).map(t=>new d(...e(t)));async function x(){let e=await fetch(m);if(!e.ok)throw Error(`${e.status} loading the fine surfaces`);let t=await createImageBitmap(await e.blob()),i=document.createElement(`canvas`),o=new Uint8Array(h*h*4*g);Object.assign(i,{width:t.width,height:h});let s=i.getContext(`2d`,{willReadFrequently:!0});for(let[e,{steep:n,soft:r=0}]of Object.values(y).entries())s.drawImage(t,0,-e*h),o.set(p(s.getImageData(0,0,t.width,h).data.filter((e,t)=>t%4==0),0,n,r,h),e*h*h*4),await new Promise(e=>setTimeout(e));return Object.assign(new n(o,h,h,g),{format:c,type:f,wrapS:u,wrapT:u,magFilter:r,minFilter:a,generateMipmaps:!0,anisotropy:8,needsUpdate:!0})}var S;function C(){let n={uOpen:{value:null},uOpenAt:{value:new e},uOpenBox:{value:new e(1,1,1)},uCabin:{value:new i}};return{u:n,into:e=>n.uCabin.value.copy(e).invert(),set({at:e,half:i,wide:o,high:s,map:c}){n.uOpen.value?.dispose(),n.uOpen.value=Object.assign(new t(Uint8Array.from(atob(c),e=>e.charCodeAt(0)),o,s,l,f),{wrapS:u,magFilter:r,minFilter:a,generateMipmaps:!0,unpackAlignment:1,needsUpdate:!0}),n.uOpenAt.value.set(...e),n.uOpenBox.value.set(...i)}}}var w=`
uniform sampler2D uOpen;uniform vec3 uOpenAt,uOpenBox;uniform mat4 uCabin;
float window(vec3 toEye,vec3 n,float rough) { 
vec3 way=mat3(uCabin)*inverseTransformDirection(reflect(-toEye,n),viewMatrix),p=(uCabin*vec4(cameraPosition+inverseTransformDirection(-vViewPosition,viewMatrix)*length(vViewPosition),1.0)).xyz - uOpenAt;
vec3 t=(sign(way)*uOpenBox - p) / (way+vec3(1e-5)*(step(0.0,way)*2.0 - 1.0));vec3 q=normalize(p+way*max(min(t.x,min(t.y,t.z)),0.0));
return textureLod(uOpen,vec2(atan(q.z,q.x) / 6.2831853+0.5,acos(clamp(q.y,-1.0,1.0)) / 3.1415927),0.5+4.0*rough).r;
}`,T=`
uniform sampler2DArray uCloth;uniform float uFiner;uniform vec4 uLook[${g}],uOver[${g}],uWear[${g}];varying vec2 vCloth;varying float vKind;vec4 look,over,wear,weave,large;float nap=0.0;${w}`,E=`#include <color_fragment>
{
int k=clamp(int(vKind+0.5) - 28,0,${g-1});look=uLook[k];over=uOver[k];wear=uWear[k];
weave=texture(uCloth,vec3(vCloth,float(k)),uFiner);large=texture(uCloth,vec3(vCloth*over.y,over.x),uFiner);
float light=weave.b / look.x,dust=max(0.0,large.b - 0.62)*step(over.x,${_}.5)+0.25*max(0.0,large.a - 0.5);
diffuseColor.rgb *= light*light*(0.86+0.2*large.b);
diffuseColor.rgb += vec3(0.5,0.49,0.47)*(max(0.0,weave.b - wear.x)*wear.y+dust*wear.z*0.16);
}`,D=`
{
float most=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),colour=1.0 - min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)) / max(most,1e-4);
outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(0.2126,0.7152,0.0722))*vec3(0.985,1.0,1.02),0.72*(1.0 - smoothstep(0.12,0.3,colour)));
}`,O=`
{
vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 st0=dFdx(vCloth),st1=dFdy(vCloth);
vec3 q1p=cross(q1,normal),q0p=cross(normal,q0),t=q1p*st0.x+q0p*st1.x,b=q1p*st0.y+q0p*st1.y;
float big=max(dot(t,t),dot(b,b)),k=big == 0.0?0.0:inversesqrt(big);
vec2 lean=weave.rg*2.0 - 1.0+(large.rg*2.0 - 1.0)*over.z;
normal=normalize(normal*sqrt(max(0.05,1.0 - dot(lean,lean)))+(t*lean.x+b*lean.y)*k);
nap=over.w*pow(1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.5);
}`;async function k(e){let t=await(S||=x().catch(e=>{throw S=void 0,e})),n=e.clone(),r=C();n.onBeforeCompile=(n,i)=>{e.onBeforeCompile(n,i),Object.assign(n.uniforms,r.u,{uCloth:{value:t},uLook:{value:b(e=>[e.mean||1,e.rough||0,e.metal||0,e.shine??1])},uOver:{value:b(e=>[...e.over||[_,1,0],e.nap||0])},uWear:{value:b(e=>[...e.bare||[2,0],e.dust||0,0])}}),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind;varying vec2 vCloth;varying float vKind;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vCloth=uv * 128.0;vKind=kind;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vCloth;varying float vKind;`).replace(`#include <lights_physical_pars_fragment>`,`#include <lights_physical_pars_fragment>${T.replace(`varying vec2 vCloth;varying float vKind;`,``)}`).replace(`#include <color_fragment>`,E).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=clamp(weave.a+look.y+(large.a - 0.5)*0.3,0.08,1.0);`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor=look.z;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>${O}`).replace(`#include <opaque_fragment>`,`${D}
#include <opaque_fragment>`).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
radiance *= 0.05+0.6*look.z+1.5*window(geometryViewDir,normal,material.roughness);`).replace(`float mirrors=smoothstep(0.25,0.95,open);`,`float mirrors=smoothstep(0.0,0.3,open)*look.w;reflectedLight.indirectDiffuse *= 1.45*(1.0+2.0*nap);reflectedLight.directDiffuse *= 1.0+nap;`)},n.customProgramCacheKey=()=>`${e.customProgramCacheKey()},race cloth`;let i=new s({color:0,roughness:.04,transparent:!0,depthWrite:!1,blending:2});i.onBeforeCompile=e=>{Object.assign(e.uniforms,r.u),e.fragmentShader=e.fragmentShader.replace(`#include <lights_physical_pars_fragment>`,`#include <lights_physical_pars_fragment>${w}`).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
radiance *= 1.6*window(geometryViewDir,normal,0.0);`)};for(let t of[n,i])Object.defineProperty(t,"envMap",{get:()=>e.envMap,set(){}});return{fine:n,lens:i,open:r}}export{k as raceMaterials};