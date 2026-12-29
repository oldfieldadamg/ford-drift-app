import{Zn as e}from"./index-CFgKsZ7Q.js";var t=13,n=14,r=`{
vec4 printed=texture2D(map,vMapUv);
float ink=smoothstep(0.42,0.95,printed.a),bright=clamp((printed.a - 0.04) / 0.35,0.0,1.0);
diffuseColor.rgb=mix(diffuseColor.rgb*(0.35+0.65*bright),printed.rgb,ink);
}`,i=`{
vec4 printed=texture2D(map,vMapUv);
diffuseColor=vec4(printed.rgb,clamp((printed.a - 0.05) / 0.9,0.0,1.0));
}`;function a(t,n,a){if(t===13)return n.special(`livery`,e,{map:a},r);if(t===14)return n.special(`logo`,e,{map:a,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4},i)}export{t as LIVERY,n as LOGO,a as liveryOf};