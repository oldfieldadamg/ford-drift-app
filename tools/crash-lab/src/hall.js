// The hall: a pale floor with lines every half metre, dark walls far away and rows of lamps, as in a crash laboratory.
import { BackSide, BoxGeometry, Color, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, PlaneGeometry, PointLight, Scene } from 'three';

export function createHall(renderer) {
  const scene = new Scene(); scene.background = new Color(0x14171b); scene.fog = new Fog(0x14171b, 22, 60);
  // what lacquer and glass mirror
  const room = new Scene(), wall = new Mesh(new BoxGeometry(30, 9, 30), new MeshBasicMaterial({ color: 0x23272c, side: BackSide })); wall.position.y = 4.4; room.add(wall);
  const floor0 = new Mesh(new PlaneGeometry(30, 30), new MeshBasicMaterial({ color: 0x6d7073 })); floor0.rotation.x = -Math.PI / 2; room.add(floor0);
  const lamp = (x, z, w, d, k) => { const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ color: new Color(k, k, k * 1.03) })); m.rotation.x = Math.PI / 2; m.position.set(x, 8, z); room.add(m); };
  for (const x of [-7, -2.4, 2.4, 7]) for (const z of [-9, -3, 3, 9]) lamp(x, z, 1.3, 4.2, 17);
  const side = new Mesh(new PlaneGeometry(26, 2.2), new MeshBasicMaterial({ color: new Color(2.6, 2.7, 2.8) })); for (const s of [-1, 1]) { const m = side.clone(); m.position.set(s * 14.8, 5.2, 0); m.rotation.y = -s * Math.PI / 2; room.add(m); }
  const pmrem = new PMREMGenerator(renderer); scene.environment = pmrem.fromScene(room, 0.02).texture; scene.environmentIntensity = 0.62;
  const sun = new DirectionalLight(0xffffff, 2.5); sun.position.set(3.5, 11, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 2, far: 22 });
  const fill = new HemisphereLight(0xdfe6ee, 0x55565a, 0.35); const lamps = [[2.0, 1.75, 1.0, 1], [-0.9, 2.3, 1.6, 0.35]].map(([x, y, z, k]) => { const l = new PointLight(0xfff4e6, 0, 7, 1.6); l.userData = { x, y, z, k }; scene.add(l); return l; }); // for looking into the cabin, as the lamps on the cars of real tests
  scene.add(sun, sun.target, fill);
  const m = new MeshStandardMaterial({ color: 0x8c8f92, roughness: 0.55 });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vAt;
float line(float v, float every, float w) { float d = abs(fract(v / every + 0.5) - 0.5) * every, f = fwidth(v); return (1.0 - smoothstep(w, w + f * 1.2, d)) * clamp(w * 2.0 / f, 0.0, 1.0); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`).replace('#include <color_fragment>', `#include <color_fragment>
{ float g = soft(vAt * 1.3) * 0.5 + soft(vAt * 5.1) * 0.3 + soft(vAt * 21.0) * 0.2; diffuseColor.rgb *= 0.86 + 0.22 * g; float l = max(line(vAt.x, 0.5, 0.004), line(vAt.y, 0.5, 0.004)) * 0.35, b = max(line(vAt.x, 2.0, 0.012), line(vAt.y, 2.0, 0.012)) * 0.75; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03), max(l, b)); }`); };
  const floor = new Mesh(new PlaneGeometry(160, 160), m); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // lamps to be seen, and walls that say how large the hall is
  const group = new Group(), glow = new MeshBasicMaterial({ color: new Color(3.2, 3.3, 3.4), fog: false }), frame = new MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.8 });
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { const p = new Group(), g = new Mesh(new BoxGeometry(2.4, 0.34, 0.12), glow), f = new Mesh(new BoxGeometry(2.6, 0.6, 0.1), frame); f.position.z = -0.07; p.add(g, f); p.position.set(s * 15, 5.6, i * 7); p.rotation.set(0.35, -s * Math.PI / 2, 0, 'YXZ'); group.add(p); }
  scene.add(group);
  return { scene, sun, /** How bright the lamps for the cabin are, 0 to 1. */ lit(k) { for (const l of lamps) l.intensity = 9 * k * l.userData.k; }, /** The lamp and its shadows stay with the car. */ follow(x, z) { sun.position.set(x + 3.5, 11, z + 2.5); sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld(); for (const l of lamps) l.position.set(x + l.userData.x, l.userData.y, z + l.userData.z); } };
}
