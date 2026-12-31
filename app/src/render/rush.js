// The sense of speed: what lies beside the car streaks past, as in a film, where the picture is taken while things move on.
// The way each point moves is worked out, not guessed: the ground is a level plane and beside the road stands a wall, both slide past at the car's speed. So the road far ahead hardly
// moves and stays sharp, and the edges of the picture move most. The cars go along with the camera and stay sharp too. It looks a few times at a copy of the finished picture, in the last draw of glow.js.
import { Matrix4, Vector2, Vector3, Vector4 } from 'three';

export const CARS = 6, FROM = 45, FULL = 150; // cars that are kept sharp; mph from which it can be seen, and at which it is in full
const LOOKS = 7, OPEN = 1 / 75, MPH = 0.22; // looks per point; seconds for which the picture is taken, at full speed
/** 0 to 1.2: how much of it there is at this speed. */
export const rushAt = mph => Math.max(0, Math.min(1.2, (mph - FROM) / (FULL - FROM)));

/** For a shader over the whole picture. rush(): the streaked colour times its share, and in alpha what stays of the picture below. */
export const RUSH_VERTEX = 'uniform mat4 back; varying vec2 at; varying vec3 ray; void main() { at = position.xy * 0.5 + 0.5; vec4 p = back * vec4(position.xy, 0.0, 1.0); ray = p.xyz / p.w; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export const RUSH = `uniform sampler2D sharp, hidden; uniform mat4 seen; uniform vec3 go; uniform vec4 lie, cars[${CARS}]; uniform vec2 shape; uniform float rushing, gone, seated; uniform int many; varying vec3 ray;
float speck(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
/** 1 where the driver's cabin is: nothing of the landscape is there to streak. */
float covered(vec2 p) { vec4 c = texture2D(hidden, p); return seated > 0.5 ? step(1.5, c.a) : c.r; }
/** 0 on a car, 1 away from it. */
float free(vec2 p) {
 float f = 1.0;
 for (int i = 0; i < ${CARS}; i++) { if (i >= many) break; vec2 e = abs(p - cars[i].xy) / cars[i].zw; f *= smoothstep(1.0, 1.35, max(e.x, e.y)); }
 return f;
}
vec4 rush() {
 if (rushing <= 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
 // lie: height of the eye over the ground, how far the wall is, and the direction across the way
 float side = dot(ray.xz, lie.zw), ground = lie.x / max(-ray.y, 1e-6), far = min(min(ground, lie.y / max(abs(side), 1e-6)), 1e5);
 vec3 p = ray * far; vec4 was = seen * vec4(p + go, 1.0); vec2 way = was.xy / was.w * 0.5 + 0.5 - at;
 float wide = length(way * shape), own = free(at) * (1.0 - covered(at)); way *= clamp(wide - 0.005, 0.0, 0.075) / max(wide, 1e-6);
 float share = smoothstep(0.0, 0.006, wide - 0.005) * own;
 if (share < 0.01) return vec4(0.0, 0.0, 0.0, 1.0);
 vec3 sum = texture2D(sharp, at).rgb * 0.01; float all = 0.01, start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
 for (int i = 0; i < ${LOOKS}; i++) { vec2 q = at + way * (float(i) + start) / ${LOOKS}.0; float w = free(q) * (1.0 - covered(q)); sum += texture2D(sharp, q).rgb * w; all += w; }
 vec3 c = sum / all;
 // light and dark lines in the ground beside the car, which pass at its true speed
 float across = side * far, along = (dot(p.xz, vec2(-lie.w, lie.z)) + gone) / 90.0, row = floor(across / 1.6), k = floor(along + speck(vec2(row, 3.0))), f = fract(along + speck(vec2(row, 3.0)));
 float line = mix(speck(vec2(row, mod(k, 512.0))), speck(vec2(row, mod(k + 1.0, 512.0))), f * f * (3.0 - 2.0 * f));
 c *= 1.0 + step(ground, far) * smoothstep(26.0, 70.0, abs(across)) * smoothstep(420.0, 120.0, far * length(ray)) * (line - 0.5) * 0.34 * min(rushing, 1.0);
 return vec4(c * share, 1.0 - share);
}`;

export function createRush() {
  const uniforms = { hidden: { value: null }, seated: { value: 0 }, sharp: { value: null }, back: { value: new Matrix4() }, seen: { value: new Matrix4() }, go: { value: new Vector3() }, lie: { value: new Vector4() }, shape: { value: new Vector2() }, rushing: { value: 0 }, gone: { value: 0 }, many: { value: 0 }, cars: { value: Array.from({ length: CARS }, () => new Vector4()) } };
  const turn = new Matrix4(), corner = new Vector3(), eye = new Vector3(), box = new Vector4();
  /** The part of the picture that a car covers: middle and half its size, 0 to 1. Nothing if it is out of the picture or the camera sits in it. */
  function covered({ matrix, from, to }, camera) {
    let [x0, y0, x1, y1] = [9, 9, -9, -9];
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? to.x : from.x, i & 2 ? to.y : from.y, i & 4 ? to.z : from.z).applyMatrix4(matrix).applyMatrix4(camera.matrixWorldInverse);
      if (corner.z > -4) return null;
      corner.applyMatrix4(camera.projectionMatrix);
      x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
    }
    return x1 < -1.3 || x0 > 1.3 || y1 < -1.3 || y0 > 1.3 ? null : box.set((x0 + x1) / 4 + 0.5, (y0 + y1) / 4 + 0.5, (x1 - x0) / 4, (y1 - y0) / 4);
  }
  return {
    uniforms,
    /** Where the driver's cabin is. picture: of hidden.js, or nothing; with drawn, the gathered one of rebuild.js, which has the cabin in it. */
    cover(picture, drawn = false) { uniforms.hidden.value = picture; uniforms.seated.value = drawn ? 1 : 0; },
    /** Before each picture. ride: { vx, vz: speed in units a second, ground: height under the car, beside: units from the camera to what stands along the road, gone: units driven }, or null. movers: as for rebuild.js. Returns whether there is anything to see. */
    aim(camera, ride, movers) {
      const speed = ride ? Math.hypot(ride.vx, ride.vz) : 0, much = rushAt(speed * MPH);
      uniforms.rushing.value = much;
      if (!much) return false;
      turn.extractRotation(camera.matrixWorldInverse);
      uniforms.seen.value.multiplyMatrices(camera.projectionMatrix, turn);
      uniforms.back.value.copy(uniforms.seen.value).invert();
      uniforms.go.value.set(ride.vx, 0, ride.vz).multiplyScalar(OPEN * much);
      eye.setFromMatrixPosition(camera.matrixWorld);
      uniforms.lie.value.set(Math.max(4, eye.y - ride.ground), ride.beside, -ride.vz / speed, ride.vx / speed);
      uniforms.shape.value.set(camera.aspect, 1);
      uniforms.gone.value = ride.gone % (90 * 512);
      let n = 0;
      const far = m => corner.setFromMatrixPosition(m.matrix).distanceToSquared(eye), near = movers.map(m => [far(m), m]).sort((a, b) => a[0] - b[0]);
      for (const [, m] of near) { const c = n < CARS && covered(m, camera); if (c) uniforms.cars.value[n++].copy(c); }
      uniforms.many.value = n;
      return true;
    },
  };
}
