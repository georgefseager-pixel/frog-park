/** What the outdoors is made of, one of each, so that everything in the same stuff is drawn together. */
import { type Color, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, type Texture } from 'three';
import { wood } from '../art/surfaces';
import { SUN } from './daylight';
import { lit, matt } from './kit';
import { brick, grass, gravel, leaves, roofTiles, sky, slabs, tarmac } from './outdoors';

/** One for each texture, so that everything in the same stuff is drawn together. */
const coverings = new Map<string, MeshStandardMaterial>();
export function textured(map: Texture, roughness = 0.95): MeshStandardMaterial {
  const key = `${map.uuid}/${roughness}`;
  const known = coverings.get(key) ?? new MeshStandardMaterial({ map, roughness });
  coverings.set(key, known);
  return known;
}

let wetness = 0;
/** Rain on the ground: darker, and with a shine on it where there's any light. From 0 to 1. */
export function setWet(share: number): void {
  if (share === wetness || (share && Math.abs(share - wetness) < 0.02)) return;
  wetness = share;
  const { paving, tarmac: road, gravel: stones, lawn, tiles } = stuffs();
  for (const [material, darker, smoother] of [[paving, 0.42, 0.5], [road, 0.45, 0.55], [stones, 0.34, 0.3], [lawn, 0.2, 0.15], [tiles, 0.3, 0.4]] as const) {
    material.userData.dry ??= { colour: material.color.clone(), roughness: material.roughness };
    const { colour, roughness } = material.userData.dry as { colour: Color; roughness: number };
    material.color.copy(colour).multiplyScalar(1 - darker * share);
    material.roughness = roughness * (1 - smoother * share);
  }
}

/** One of each, so that everything in the same stuff is drawn together. */
export function stuffs() {
  const walls = new Map<string, MeshStandardMaterial>();
  return {
    bricks: (kind: string) => walls.get(kind) ?? walls.set(kind, textured(brick(kind))).get(kind)!,
    paving: textured(slabs()),
    lawn: textured(grass(), 1),
    green: textured(leaves(), 0.9),
    tiles: textured(roofTiles(), 0.9),
    stone: matt('#9b9482'),
    ply: wood('pine'),
    soil: matt('#4c3d2f'),
    tarmac: textured(tarmac(), 0.92),
    gravel: textured(gravel(), 1),
  };
}
export type Stuffs = ReturnType<typeof stuffs>;


/** The sky, all the way round. */
export function skyDome(): Mesh {
  const dome = new Mesh(new SphereGeometry(58, 40, 20), lit(new MeshBasicMaterial({ map: sky(), toneMapped: false, fog: false, depthWrite: false })));
  dome.geometry.scale(-1, 1, 1);
  dome.renderOrder = -1;
  // The middle of the picture is where the sun is: over the road, where its light comes from.
  dome.rotation.y = Math.atan2(SUN.x, SUN.z) - Math.PI / 2;
  return dome;
}
