// One animal as it is drawn: the points of its file, bent by the matrices of rig.js on the graphics card.
import { BufferGeometry, DataTexture, DetachedBindMode, FloatType, InterleavedBuffer, InterleavedBufferAttribute, RGBAFormat, Skeleton, SkinnedMesh, Sphere, Vector3, BufferAttribute } from 'three';

/** The shapes of an animal, near, far and what else its file has: [BufferGeometry]. sets: which levels make up each. */
export function shapesOf(about, data, sets = about.levels.map((_, i) => [i])) {
  const [at, count] = about.points, points = new InterleavedBuffer(new Int16Array(data, at, count * 12), 12), bytes = new InterleavedBuffer(new Uint8Array(data, at, count * 24), 24), signed = new InterleavedBuffer(new Int8Array(data, at, count * 24), 24), shorts = new InterleavedBuffer(new Uint16Array(data, at, count * 12), 12);
  const high = about.size * 32000;
  return sets.map(levels => {
    const g = new BufferGeometry(), index = new Uint16Array(levels.reduce((n, l) => n + about.levels[l][1], 0));
    let to = 0;
    for (const l of levels) { const [from, n] = about.levels[l]; index.set(new Uint16Array(data, from, n), to); to += n; }
    g.setAttribute('position', new InterleavedBufferAttribute(points, 3, 0, false));
    g.setAttribute('normal', new InterleavedBufferAttribute(signed, 3, 6, true));
    g.setAttribute('uv', new InterleavedBufferAttribute(shorts, 2, 5, true));
    g.setAttribute('skinIndex', new InterleavedBufferAttribute(bytes, 4, 14, false));
    g.setAttribute('skinWeight', new InterleavedBufferAttribute(bytes, 4, 18, true));
    g.setIndex(new BufferAttribute(index, 1));
    g.boundingSphere = new Sphere(new Vector3(0, high * 0.4, 0), high * 1.6);
    return g;
  });
}

/** Bones that are worked out by rig.js instead of three.js. */
class Bones extends Skeleton {
  constructor(n) {
    super([], []);
    const side = Math.max(4, Math.ceil(Math.sqrt(n * 4) / 4) * 4);
    this.boneMatrices = new Float32Array(side * side * 4);
    this.boneTexture = new DataTexture(this.boneMatrices, side, side, RGBAFormat, FloatType);
  }
  update() {}
  sent() { this.boneTexture.needsUpdate = true; }
}

/** An animal of its own pose. Its points are whole numbers and its bones in metres, so the picture's matrix wants metres times `size`: place it with put(). */
export function createFigure(rig, size, geometry, material) {
  const bones = new Bones(rig.n), mesh = new SkinnedMesh(geometry, material), scale = new Vector3(size, size, size);
  mesh.bindMode = DetachedBindMode;
  mesh.skeleton = bones;
  mesh.bindMatrix.makeScale(size, size, size);
  mesh.boundingSphere = geometry.boundingSphere;
  mesh.matrixAutoUpdate = false;
  mesh.castShadow = true;
  return {
    mesh,
    show(pose) { rig.matrices(pose, bones.boneMatrices); bones.sent(); },
    /** matrix: where the animal is, for metres. */
    put(matrix) { mesh.matrix.copy(matrix).scale(scale); mesh.matrixWorldNeedsUpdate = true; },
    dispose() { bones.dispose(); },
  };
}
