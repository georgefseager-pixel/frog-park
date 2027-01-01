/** What the outdoors is made of, one of each, so that everything in the same stuff is drawn together. */
import { Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, type Texture } from 'three';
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
