/** What you're pointing at: a tap, or the middle of the screen. Small things win over big ones. */
import { type PerspectiveCamera, Ray, Raycaster, Vector2, Vector3, Box3 } from 'three';
import { typeOf } from '../items/catalogue';
import { BODY, TOUCH } from '../tuning';
import type { World } from './world';

export type Picked = { readonly id: string; readonly away: number };

export function pick(world: World, camera: PerspectiveCamera, px: number, py: number, width: number, height: number): Picked | null {
  const caster = new Raycaster();
  caster.setFromCamera(new Vector2((px / width) * 2 - 1, 1 - (py / height) * 2), camera);
  const { origin, direction } = caster.ray;
  const solid = world.solids.ray(origin, direction, BODY.reach);
  let direct: Picked | null = solid?.id ? { id: solid.id, away: solid.away } : null;
  const limit = solid?.away ?? BODY.reach;
  const cloth = pickCloth(world, caster.ray, limit + 0.012);
  if (cloth) direct = cloth;
  if (direct && !isBig(world, direct.id)) return direct;

  // Nothing small right there, so look close by.
  const scale = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
  let best: Picked | null = null;
  let nearest: number = TOUCH.aimAssistPixels;
  for (const { id } of world.items()) {
    if (isBig(world, id) || world.isMoving(id)) continue;
    const { low, high } = world.boxOf(id);
    const middle = low.clone().add(high).multiplyScalar(0.5);
    const away = middle.distanceTo(origin);
    const size = low.distanceTo(high) / 2;
    if (away - size > BODY.reach) continue;
    const seen = middle.clone().project(camera);
    if (seen.z > 1) continue;
    const off = Math.hypot(((seen.x + 1) / 2) * width - px, ((1 - seen.y) / 2) * height - py);
    const gap = off - (size * scale * 0.55) / away;
    if (gap >= nearest || !inSight(world, id, origin, middle, size)) continue;
    nearest = gap;
    best = { id, away };
  }
  if (best || direct) return best ?? direct;

  // Chair legs and lamp stands are easy to miss, so feel round about for furniture.
  for (const reach of [0.45, 0.9]) {
    for (let i = 0; i < 8; i++) {
      const [x, y] = [px + Math.cos((i / 4) * Math.PI) * reach * TOUCH.aimAssistPixels, py + Math.sin((i / 4) * Math.PI) * reach * TOUCH.aimAssistPixels];
      caster.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const hit = world.solids.ray(caster.ray.origin, caster.ray.direction, BODY.reach);
      if (hit?.id && isBig(world, hit.id)) return { id: hit.id, away: hit.away };
    }
  }
  return null;
}

const isBig = (world: World, id: string) => typeOf(world.store.get(id).type).kind === 'furniture';

function inSight(world: World, id: string, eye: Vector3, middle: Vector3, size: number): boolean {
  const way = middle.clone().sub(eye);
  const away = way.length();
  const hit = world.solids.ray(eye, way.divideScalar(away), away, (tag) => tag.id === id);
  return !hit || hit.away > away - Math.min(size, 0.06);
}

function pickCloth(world: World, ray: Ray, reach: number): Picked | null {
  let best: Picked | null = null;
  const [a, b, c, at] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (const [id, { cloth, points, low, high }] of world.loose) {
    if (!ray.intersectsBox(new Box3(low.clone(), high.clone()).expandByScalar(0.01))) continue;
    for (let t = 0; t < cloth.index.length; t += 3) {
      a.fromArray(points, cloth.index[t]! * 3);
      b.fromArray(points, cloth.index[t + 1]! * 3);
      c.fromArray(points, cloth.index[t + 2]! * 3);
      if (!ray.intersectTriangle(a, b, c, false, at)) continue;
      const away = at.distanceTo(ray.origin);
      if (away < (best?.away ?? reach)) best = { id, away };
    }
  }
  return best;
}
