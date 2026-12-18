/**
 * What the pet knows about the surfaces around it (floor, table tops, steps).
 * Pure geometry, in the same coordinates as the brain: metres relative to the
 * spawn point, y up. The AR layer fills this in from the phone's plane detection.
 */
export interface Surface {
  /** Height of the surface. */
  y: number;
  /** Its outline, seen from above. */
  polygon: ReadonlyArray<{ x: number; z: number }>;
}

export interface Terrain {
  /** The highest known surface under (x, z) that is no higher than maxY, or null if none is known there. */
  heightAt(x: number, z: number, maxY: number): number | null;
}

function contains(polygon: Surface['polygon'], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

export class SurfaceTerrain implements Terrain {
  surfaces: Surface[] = [];

  heightAt(x: number, z: number, maxY: number): number | null {
    let best: number | null = null;
    for (const s of this.surfaces) {
      if (s.y <= maxY && (best === null || s.y > best) && contains(s.polygon, x, z)) best = s.y;
    }
    return best;
  }

  /** Where a ray first lands on a known surface, or null. Direction need not be normalised. */
  raycast(
    origin: { x: number; y: number; z: number },
    direction: { x: number; y: number; z: number },
  ): { x: number; y: number; z: number } | null {
    if (direction.y >= -1e-6) return null; // only rays heading downward can land on a floor
    let nearest = Infinity;
    let hit: { x: number; y: number; z: number } | null = null;
    for (const s of this.surfaces) {
      const t = (s.y - origin.y) / direction.y;
      if (t <= 0 || t >= nearest) continue;
      const x = origin.x + direction.x * t;
      const z = origin.z + direction.z * t;
      if (contains(s.polygon, x, z)) {
        nearest = t;
        hit = { x, y: s.y, z };
      }
    }
    return hit;
  }
}
