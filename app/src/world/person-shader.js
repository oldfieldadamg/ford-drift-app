// How a spectator moves, worked out for each point: the skeleton in one of its movements (tools/spectators.py), eyes on the car.
// uMotion: a row per picture of movement; two texels per bone: its turn, and its place with its size. The last row has the places at rest.
// uWho: a row per person: [phase, keen, watch, yaw], [first row, rows, rows a second, films] while it is quiet, the same when excited, then the colours of their parts.

export const PERSON = `
attribute vec4 made; // two bones, how much the first one counts, what the point is made of
uniform highp sampler2D uMotion, uWho;
vec3 personAt, personColour;
float personFlash;
vec4 facingOf(vec4 a, vec4 b, float t) { return normalize(mix(a, dot(a, b) < 0.0 ? -b : b, t)); }
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 swung(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
struct Moment { int a, b; float t; }; // between two pictures
Moment moment(vec4 clip, float phase) {
 float at = fract(uTime * (0.9 + 0.2 * phase) * clip.z / clip.y + phase) * clip.y, i = min(floor(at), clip.y - 1.0);
 return Moment(int(clip.x + i), int(clip.x + mod(i + 1.0, clip.y)), at - i);
}
void joint(int bone, Moment m, out vec4 turn, out vec4 place) {
 turn = facingOf(texelFetch(uMotion, ivec2(bone * 2, m.a), 0), texelFetch(uMotion, ivec2(bone * 2, m.b), 0), m.t);
 place = mix(texelFetch(uMotion, ivec2(bone * 2 + 1, m.a), 0), texelFetch(uMotion, ivec2(bone * 2 + 1, m.b), 0), m.t);
}
void bone(int b, Moment calm, Moment excited, float stirred, out vec4 turn, out vec4 place) {
 if (stirred < 1.0) joint(b, calm, turn, place);
 if (stirred > 0.0) {
  vec4 turn2, place2;
  joint(b, excited, turn2, place2);
  if (stirred < 1.0) { turn = facingOf(turn, turn2, stirred); place = mix(place, place2, stirred); } else { turn = turn2; place = place2; }
 }
}
`;

export const PERSON_MOVES = `#include <beginnormal_vertex>
#ifdef PEOPLE
{
 int row = int(getIndirectIndex(gl_DrawID)), rest = textureSize(uMotion, 0).y - 1, first = int(made.x + 0.5);
 vec4 self = texelFetch(uWho, ivec2(0, row), 0), calm = texelFetch(uWho, ivec2(1, row), 0), excited = texelFetch(uWho, ivec2(2, row), 0);
 vec2 away = uCar.xz - batchingMatrix[3].xz;
 float far = length(away), stir = max(uMood * (1.0 - smoothstep(250.0, 1100.0, far)), 0.62 * uPace * (1.0 - smoothstep(260.0, 620.0, far)));
 float stirred = smoothstep(self.y - 0.05, self.y + 0.05, stir), films = mix(calm.w, excited.w, stirred);
 Moment m1 = moment(calm, self.x), m2 = moment(excited, self.x);
 vec3 p = vec3(0.0), n = vec3(0.0);
 for (int i = 0; i < 2; i++) {
  float share = i == 0 ? made.z / 255.0 : 1.0 - made.z / 255.0;
  if (share < 0.004) continue;
  int b = int((i == 0 ? made.x : made.y) + 0.5);
  vec4 turn, place;
  bone(b, m1, m2, stirred, turn, place);
  p += share * (place.xyz + place.w * turned(turn, position - texelFetch(uMotion, ivec2(b * 2 + 1, rest), 0).xyz));
  n += share * turned(turn, objectNormal);
 }
 // They follow the car: whoever films with the whole upper body, the others more with the head.
 float side = atan(-away.y, away.x) - self.w;
 side = mod(side + 3.14159, 6.28319) - 3.14159;
 float look = clamp(side, -1.7, 1.7) * (1.0 - smoothstep(2.1, 2.9, abs(side))) * (1.0 - smoothstep(700.0, 1200.0, far)) * mix(self.z, 1.0, stirred);
 bool upper = first == 1 || first == 2 || (first > 2 && first < 7) || first > 12; // the order of the bones in spectators.json
 if (upper) {
  vec4 turn, place;
  if (first == 2) {
   bone(2, m1, m2, stirred, turn, place);
   float a = look * mix(0.52, 0.1, films) * (made.x == made.y ? 1.0 : made.z / 255.0);
   p = place.xyz + swung(p - place.xyz, a);
   n = swung(n, a);
  }
  bone(1, m1, m2, stirred, turn, place);
  float a = look * mix(0.33, 0.8, films);
  p = place.xyz + swung(p - place.xyz, a);
  n = swung(n, a);
 }
 personAt = p;
 objectNormal = n;
 int part = int(made.w + 0.5);
 personColour = part < 5 ? texelFetch(uWho, ivec2(3 + part, row), 0).rgb : part == 5 ? (self.x < 0.5 ? vec3(0.85) : vec3(0.12)) : part == 6 ? vec3(0.03) : vec3(0.95);
 float flash = step(0.985 - 0.03 * stirred, fract(sin(self.x * 917.0 + floor(uTime * 4.0 + self.x * 13.0)) * 43758.5));
 personFlash = films > 0.5 && (first == 13 || (first == 2 && far > 700.0)) ? flash * 2.5 : 0.0; // their phones; from afar, all that is left of one is the light
}
#endif`;
