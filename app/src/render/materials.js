// Material numbers in the car models, as three.js materials.
import { Color, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';

export const PLAIN = 0, PAINT = 1, LIGHT = 2, TAIL = 3, GLASS = 4, METAL = 10;

/** env: reflection texture. Returns { [material number]: material, setPaint('#rrggbb'), setBrake(on), setEnv(env) }. */
export function carMaterials(env) {
  const shared = { envMap: env, envMapIntensity: 0.7 };
  const paint = new MeshPhysicalMaterial({ ...shared, roughness: 0.6, specularIntensity: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.4 });
  const tail = new MeshStandardMaterial({ ...shared, color: new Color(0.5, 0.012, 0.01), emissive: new Color(1, 0.03, 0.02), roughness: 0.3 });
  const setBrake = on => { tail.emissiveIntensity = on ? 2.6 : 0.25; };
  setBrake(false);
  const all = {
    [PLAIN]: new MeshStandardMaterial({ ...shared, vertexColors: true, roughness: 0.6, envMapIntensity: 0.45 }),
    [PAINT]: paint,
    [LIGHT]: new MeshBasicMaterial({ vertexColors: true }),
    [TAIL]: tail,
    [GLASS]: new MeshPhysicalMaterial({ ...shared, color: new Color(0.004, 0.006, 0.01), roughness: 0.05, envMapIntensity: 1 }),
    [METAL]: new MeshStandardMaterial({ ...shared, vertexColors: true, roughness: 0.32, metalness: 0.85, envMapIntensity: 1.1 }),
  };
  return { ...all, setPaint: hex => paint.color.set(hex), setBrake, setEnv(map) { for (const m of Object.values(all)) if ('envMap' in m && m !== all[LIGHT]) m.envMap = map; } };
}
