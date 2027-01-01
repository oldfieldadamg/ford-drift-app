// A lip polished like a mirror: what it shows is followed on its way through the wheel. Light that comes off the lip meets the middle of the wheel, the other side of the lip, or leaves it and shows the surroundings. Loaded with the wheels.
// Without this a lip only mirrors the sky, also where the wheel itself is in the way, and looks like grey paint: docs/wheels.md, "Polished lips".
import { Color, Vector2 } from 'three';

const AT = `#include <begin_vertex>
mat4 wheelTo = modelViewMatrix;
#ifdef USE_INSTANCING
wheelTo = wheelTo * instanceMatrix;
#endif
vLip = position; vLipAt = lipAt; vWheelX = normalize(wheelTo[0].xyz); vWheelY = normalize(wheelTo[1].xyz); vWheelZ = normalize(wheelTo[2].xyz);`;

// NEAR: what is mirrored is not endlessly far away: the road and the car are beside the wheel, so its flat rings show another piece of them at every point.
// lipAt: radius of the lip's inside, height of the rim's edge, of the disc, and the radius where the disc begins. The lip is taken for a pipe with the disc at its end.
const TRACE = `#define NEAR 0.28
#include <lights_fragment_maps>
{
  mat3 wheel = mat3(normalize(vWheelX), normalize(vWheelY), normalize(vWheelZ));
  vec3 p = vLip, way = reflect(-geometryViewDir, normal) * wheel, tint = vec3(1.0), seen = vec3(0.0);
  float pipe = max(vLipAt.x, length(p.xy) + 0.001), edge = vLipAt.y, floor_ = vLipAt.z; float blur = min(0.5, 0.6 * length(fwidth(way))); bool lost = true, outside_ = dot((normal * wheel).xy, p.xy) > 0.0; vec3 from = p / pipe;
  for (int k = 0; k < 4 && !outside_; k++) {
    float a = max(dot(way.xy, way.xy), 1e-5), b = dot(p.xy, way.xy), c = dot(p.xy, p.xy) - pipe * pipe, side = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
    float end = way.z < 0.0 ? (floor_ - p.z) / min(way.z, -1e-4) : (edge - p.z) / max(way.z, 1e-4);
    if (end < 0.0 && way.z < 0.0) { end = 0.0; }
    if (end <= side && way.z >= 0.0) break;
    if (end <= side) { // the disc: its polished ring, or the middle with its spokes
      p += way * end; float r = length(p.xy);
      if (r > vLipAt.w) { way.z = -way.z; p.z = floor_ + 0.001; tint *= 0.9; continue; }
      float turn = abs(fract(atan(p.y, p.x) / 6.2831853 * uSpokes.x + 0.25 * uSpokes.x) - 0.5) * 2.0, wide = uSpokes.y * (0.6 + 0.4 * vLipAt.w / max(r, 0.1)), spoke = smoothstep(1.0 - wide - 0.24, 1.0 - wide + 0.24, turn);
      seen = uMiddle * mix(0.14, 1.0, spoke) * (iblIrradiance_ * 0.5); lost = false; break;
    }
    p += way * side; vec2 n = -p.xy / max(length(p.xy), 1e-4); way.xy = reflect(way.xy, n); p.xy *= 0.9995; tint *= 0.92;
  }
  if (lost) { vec3 to = normalize(wheel * (normalize(way) + vec3(from.xy * NEAR, 0.0))); seen = getIBLRadiance(to, to, max(material.roughness, blur)); seen = min(seen * (0.8 + 0.9 * seen), vec3(glare * 1.25)); }
  radiance = seen * tint;
}`.replace('iblIrradiance_', 'getIBLIrradiance(wheel[2])');

/** How many spokes the lip mirrors, and how much of the way around they take up at the rim. */
const SPOKES = { equip01: [4, 0.28], equip03: [8, 0.45], equip40: [4, 0.5], xr4: [6, 0.35], meister: [5, 0.35], watanabe: [8, 0.5], te37v: [6, 0.4], bbsrs: [17, 0.6] };

/** The lip's material from kinds (carMaterials()). name: one for each look of it. tint: its own color. middle: of the wheel's middle. */
export function polished(kinds, name, tint, middle, style) {
  const m = kinds.other(name, { roughness: 0.05, metalness: 1, envMapIntensity: 1.25 }, shader => {
    Object.assign(shader.uniforms, m.userData.lip);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lipAt; centroid varying vec4 vLipAt; centroid varying vec3 vLip, vWheelX, vWheelY, vWheelZ;').replace('#include <begin_vertex>', AT);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uMiddle; uniform vec2 uSpokes; centroid varying vec4 vLipAt; centroid varying vec3 vLip, vWheelX, vWheelY, vWheelZ;').replace('#include <lights_fragment_maps>', TRACE);
  }, 'wheel-lip');
  const { uMiddle, uSpokes } = (m.userData.lip ||= { uMiddle: { value: new Color() }, uSpokes: { value: new Vector2() } });
  m.color.set(tint);
  uMiddle.value.copy(middle);
  uSpokes.value.set(...(SPOKES[style] || [5, 0.5]));
  return m;
}
