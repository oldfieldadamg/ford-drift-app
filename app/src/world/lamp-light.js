// Pools of light under the light towers, after dark. One draw for the whole track, and it reads no pictures.
import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DstColorFactor, Mesh, OneFactor, ShaderMaterial } from 'three';

const REACH = 215, TOWERS = { light: 0.4, flood: 0.15 }; // how far the light goes; how much of the way to the road its middle is

/** Corners and where each one is in its pool, -1 to 1, and how bright that is (an object's `pool`: [how far it goes, how bright], and it lies above curbs; else all are alike). objects: from buildWorld. points: the middle of the road. height(x, y): of the ground, or null on flat land. */
export function lampPools(objects, points, height) {
  const place = [], at = [];
  for (const o of objects) {
    if (!Object.hasOwn(TOWERS, o.kind) || o.pool?.[1] === 0) continue;
    const near = points.reduce((best, p) => { const d = (p[0] - o.x) ** 2 + (p[1] - o.y) ** 2; return d < best.d ? { d, p } : best; }, { d: Infinity }).p, by = Math.min(TOWERS[o.kind], (o.pool ? 15 : 45) / (Math.hypot(near[0] - o.x, near[1] - o.y) || 1)), [reach, bright] = o.pool || [REACH, 1]; // a lamp far from the road lights its own surroundings
    const cells = !height ? 1 : o.pool ? 5 : 6; // on hills the pool follows the ground
    const x = o.x + (near[0] - o.x) * by, y = o.y + (near[1] - o.y) * by, corner = (i, j) => {
      const u = i / cells * 2 - 1, v = j / cells * 2 - 1, px = x + u * reach, py = y + v * reach;
      place.push(px, (height ? height(px, py) : 0) + (o.pool ? 2.7 : 1), py);
      at.push(u, v, bright);
    };
    for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) corner(i + a, j + b);
  }
  return { place: new Float32Array(place), at: new Float32Array(at) };
}

/** beam: the headlights, from createSurfaces(). Where they shine the pool is weaker: a second light on ground that is lit already would make it white. Returns { mesh, set(night 0 to 1), dispose() }. */
export function createLampLight(objects, points, height, beam) {
  const { place, at } = lampPools(objects, points, height), power = { value: 0 };
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(place, 3)).setAttribute('at', new BufferAttribute(at, 3));
  const material = new ShaderMaterial({
    // what is there already, times one plus the light: the ground keeps its pattern
    transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: DstColorFactor, blendDst: OneFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: 2, uniforms: { power, ...beam },
    vertexShader: 'attribute vec3 at; varying vec3 pool; varying float far; varying vec3 spot; void main() { pool = at; spot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); far = gl_Position.w; }',
    fragmentShader: `uniform float power, uLamp; uniform vec3 uLampAt, uLampTo; varying vec3 pool; varying float far; varying vec3 spot;
void main() {
  float d = 1.0 - dot(pool.xy, pool.xy);
  if (d <= 0.0) discard;
  d *= d * power * pool.z / (1.0 + far * 0.0002);
  vec3 ray = spot - uLampAt; float ahead = dot(ray, uLampTo), away = dot(ray, ray);
  if (ahead > 0.0 && ahead * ahead > 0.64 * away) d *= 1.0 - 0.75 * uLamp * smoothstep(0.8, 0.95, ahead * inversesqrt(away)) / (1.0 + away / 422500.0);
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * d, 1.0);
}`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = mesh.visible = false;
  mesh.renderOrder = 0.5; // under tyre marks and smoke
  return {
    mesh,
    set(night) { power.value = night; mesh.visible = night > 0 && place.length > 0; },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
