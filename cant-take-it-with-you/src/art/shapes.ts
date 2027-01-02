/**
 * Everything the game needs to know about the shape of a solid thing: how to draw it
 * near and far, what it looks like from above, and what others bump into.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Euler, type Group, Matrix4, type Mesh, type MeshStandardMaterial, Quaternion, Texture, Vector3 } from 'three';
import { restsOf, typeOf, type Turn, type TypeKey } from '../items/catalogue';
import { profileOf, type Profile } from '../rummage/profile';
import { atQuality } from './build';
import { clothMaterials } from './fabrics';
import { MODELS } from './models';
import { putAway } from './paint';
import { inFewPieces } from './finish';
import { shared, slim } from './slim';

export type Drawn = { readonly geometry: BufferGeometry; readonly material: MeshStandardMaterial };

export type Solid = {
  readonly key: string;
  readonly meshes: readonly Drawn[];
  /** The same meshes made roughly, for seeing from across a room. */
  readonly rough: () => readonly BufferGeometry[];
  /** The same again, near and far, in as few pieces as it can be, which is quicker to draw. Which paint goes with each is the same for both. */
  readonly few: () => { readonly near: readonly Drawn[]; readonly far: readonly BufferGeometry[] };
  /** All of that as one piece, with nothing but its shape, for casting a shadow. What can be seen from both sides casts from both. */
  readonly shade: () => readonly { readonly geometry: BufferGeometry; readonly both: boolean }[];
  readonly profile: () => Profile;
  /** Lets the graphics chip forget it. */
  readonly free: () => void;
  /** Corner points of each solid piece, as x, y, z. */
  readonly hulls: readonly Float32Array[];
  /** What was done to the model to centre it, for matching a moving copy to it. */
  readonly fit: Matrix4;
};

/** Several shapes in one, without their paint. Null for none. */
function shapeOnly(parts: readonly BufferGeometry[]): BufferGeometry | null {
  if (!parts.length) return null;
  const points: number[] = [];
  const corners: number[] = [];
  for (const part of parts) {
    const from = points.length / 3;
    const position = part.getAttribute('position');
    for (let i = 0; i < position.count; i++) points.push(position.getX(i), position.getY(i), position.getZ(i));
    const index = part.getIndex();
    for (let i = 0; i < (index ?? position).count; i++) corners.push(from + (index ? index.getX(i) : i));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setIndex(corners);
  return shared(geometry);
}

/** Every triangle's corners, one after another, whether or not they're shared. */
function cornersOf({ index, attributes: { position } }: BufferGeometry): number[] {
  const points: number[] = [];
  for (let i = 0; i < (index ?? position!).count; i++) {
    const at = index ? index.getX(i) : i;
    points.push(position!.getX(at), position!.getY(at), position!.getZ(at));
  }
  return points;
}

/** A number that stays the same for the same item, so its creases never change. */
export function seedOf(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  return (hash >>> 0) + 1;
}

/** Enough directions to catch the corners of a box and the round of a tin. */
const DIRECTIONS = Array.from({ length: 34 }, (_, i) => {
  const y = 1 - ((i + 0.5) / 34) * 2;
  const r = Math.sqrt(1 - y * y);
  const angle = i * 2.399963;
  return new Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
});

/** The outermost points of a shape: few enough to be quick, enough to stand on. */
export function outline(points: ArrayLike<number>): Float32Array {
  if (points.length <= 24 * 3) return Float32Array.from(points);
  const found = new Set<number>();
  for (const { x, y, z } of DIRECTIONS) {
    let best = 0;
    let far = -Infinity;
    for (let i = 0; i < points.length; i += 3) {
      const reach = points[i]! * x + points[i + 1]! * y + points[i + 2]! * z;
      if (reach > far) {
        far = reach;
        best = i;
      }
    }
    found.add(best);
  }
  return Float32Array.from([...found].flatMap((i) => [points[i]!, points[i + 1]!, points[i + 2]!]));
}

const positionsOf = (group: Group): Float32Array[] =>
  (group.children as Mesh[]).map((child) => child.geometry.getAttribute('position').array as Float32Array);

const solids = new Map<string, Solid>();
/** `model` picks a different shape for the same thing, such as a bear sitting up, and `ajar` is how its drawers were left, or its `State`. */
export function solidOf(type: TypeKey, variation: number, model = typeOf(type).model, ajar: readonly number[] = []): Solid {
  const { variations, kind, size, model: usual } = typeOf(type);
  const { look } = variations[variation] ?? variations[0]!;
  const key = `${model}-${look}${ajar.length ? `~${ajar.join('_')}` : ''}`;
  const known = solids.get(key);
  if (known) return known;

  const build = MODELS[model];
  if (!build) throw new Error(`No model for ${model}`);
  const group = build(look, ajar);
  const low = new Vector3(Infinity, Infinity, Infinity);
  const high = low.clone().negate();
  const p = new Vector3();
  // Something that's usually seen with more on it, like a lamp without its shade, is as big as what others bump into.
  for (const points of group.userData.whole ? (group.userData.solids as Float32Array[]) : positionsOf(group)) {
    for (let i = 0; i < points.length; i += 3) {
      p.fromArray(points, i);
      low.min(p);
      high.max(p);
    }
  }
  // The catalogue decides how big small things are; their models only have to be in proportion.
  let scale = 1;
  if (model !== usual) scale = solidOf(type, variation).fit.getMaxScaleOnAxis();
  else if (kind !== 'furniture') scale = size[2] / (high.z - low.z);
  // With a drawer out, it still stands where it does shut.
  const fit = ajar.length
    ? solidOf(type, variation, model).fit
    : new Matrix4()
        .makeScale(scale, scale, scale)
        .multiply(new Matrix4().makeTranslation(kind === 'furniture' ? -(low.x + high.x) / 2 : 0, -low.y, -(low.z + high.z) / 2));
  for (const child of group.children as Mesh[]) child.geometry.applyMatrix4(fit);

  const all = positionsOf(group);
  const own = group.userData.solids as Float32Array[];
  const hulls = own.length
    ? own.map((corners) => {
        for (let i = 0; i < corners.length; i += 3) p.fromArray(corners, i).applyMatrix4(fit).toArray(corners, i);
        return corners;
      })
    : [outline(all.flatMap((points) => [...points]))];

  for (const child of group.children as Mesh[]) shared(slim(child.geometry, true));
  let rough: BufferGeometry[] | null = null;
  let shade: { geometry: BufferGeometry; both: boolean }[] | null = null;
  let profile: Profile | null = null;
  let few: ReturnType<Solid['few']> | null = null;
  const merged: BufferGeometry[] = [];
  const made: Solid = {
    key,
    fit,
    hulls,
    meshes: (group.children as Mesh<BufferGeometry, MeshStandardMaterial>[]).map(({ geometry, material }) => ({ geometry, material })),
    rough: () =>
      (rough ??= (atQuality(0.34, () => build(look, ajar)).children as Mesh[]).map((child) => shared(slim(child.geometry.applyMatrix4(fit))))),
    few: () => {
      if (few) return few;
      // Once it's been drawn a part at a time, there's nothing left here to make it from.
      const gone = made.meshes.some(({ geometry }) => !(geometry.getAttribute('normal') as BufferAttribute).array);
      const parts = gone ? (build(look, ajar).children as Mesh[]).map(({ geometry }, i) => ({ geometry: shared(geometry.applyMatrix4(fit)), material: made.meshes[i]!.material })) : made.meshes;
      const [near, far] = [inFewPieces(parts), inFewPieces(made.rough().map((geometry, i) => ({ geometry, material: made.meshes[i]!.material })))];
      merged.push(...near.own, ...far.own);
      return (few = { near: near.pieces.map((piece) => (gone && !near.own.includes(piece.geometry) ? made.meshes.find(({ material }) => material === piece.material)! : piece)), far: far.pieces.map(({ geometry }) => geometry) });
    },
    shade: () =>
      (shade ??= [false, true].flatMap((both) => {
        const geometry = shapeOnly(made.rough().filter((_, i) => (made.meshes[i]!.material.side === DoubleSide) === both));
        return geometry ? [{ geometry, both }] : [];
      })),
    profile: () => (profile ??= profileOf(made.meshes.flatMap(({ geometry }) => cornersOf(geometry)), null)),
    free: () => {
      for (const geometry of [...made.meshes.map((mesh) => mesh.geometry), ...(rough ?? []), ...(shade ?? []).map((each) => each.geometry), ...merged]) geometry.dispose();
    },
  };
  solids.set(key, made);
  return made;
}

/** Forgets how things were left open in a place, once you've gone from it. Nobody will leave them quite like that again. */
export function forgetAjar(): void {
  for (const [key, { free }] of solids) {
    if (!key.includes('~')) continue;
    free();
    solids.delete(key);
  }
}

/**
 * Forgets how everything looks but these, and lets the graphics chip forget it too. Otherwise every street leaves its books and
 * ornaments behind, and after enough of them a phone runs out of room. Anything that turns up again is made again.
 */
export function forgetLooks(kept: Iterable<{ readonly type: TypeKey; readonly variation: number }>): void {
  const wanted = new Set<string>();
  for (const { type, variation } of kept) {
    const { model, hung = model, variations } = typeOf(type);
    const { look } = variations[variation] ?? variations[0]!;
    for (const each of [model, hung, ...restsOf(type).map((rest) => rest.model ?? model)]) wanted.add(`${each}-${look}`);
  }
  const [staying, going] = [new Set<Texture>(), new Set<Texture>()];
  const sort = (material: MeshStandardMaterial, stays: boolean) => {
    for (const each of Object.values(material)) if (each instanceof Texture) (stays ? staying : going).add(each);
  };
  for (const [key, { meshes, free }] of solids) {
    const stays = wanted.has(key.split('~')[0]!);
    for (const { material } of meshes) sort(material, stays);
    if (stays) continue;
    free();
    solids.delete(key);
  }
  for (const [key, material] of clothMaterials) sort(material, wanted.has(key.split('~')[0]!));
  for (const texture of going) if (!staying.has(texture)) putAway(texture);
}

/**
 * A solid turned the way it will be put down, standing on y = 0 with its middle at
 * the origin. On a wall its back is at z = 0 and its middle is at the origin.
 */
export type Posed = {
  readonly key: string;
  readonly turn: Quaternion;
  /** Added after turning. */
  readonly offset: Vector3;
  readonly hulls: readonly Float32Array[];
  readonly low: Vector3;
  readonly high: Vector3;
};

const RAD = Math.PI / 180;
const posed = new Map<string, Posed>();

export function pose(key: string, hulls: readonly Float32Array[], turn: Turn, onWall: boolean): Posed {
  const known = posed.get(key);
  if (known) return known;
  const spin = new Quaternion().setFromEuler(new Euler(turn[0] * RAD, turn[1] * RAD, turn[2] * RAD, 'YXZ'));
  const low = new Vector3(Infinity, Infinity, Infinity);
  const high = low.clone().negate();
  const p = new Vector3();
  const turned = hulls.map((points) => {
    const out = new Float32Array(points.length);
    for (let i = 0; i < points.length; i += 3) {
      p.fromArray(points, i).applyQuaternion(spin).toArray(out, i);
      low.min(p);
      high.max(p);
    }
    return out;
  });
  const offset = new Vector3(-(low.x + high.x) / 2, onWall ? -(low.y + high.y) / 2 : -low.y, onWall ? -low.z : -(low.z + high.z) / 2);
  for (const points of turned) {
    for (let i = 0; i < points.length; i += 3) p.fromArray(points, i).add(offset).toArray(points, i);
  }
  const made: Posed = { key, turn: spin, offset, hulls: turned, low: low.add(offset), high: high.add(offset) };
  posed.set(key, made);
  return made;
}

export function restingPose(type: TypeKey, variation: number, rest: number): Posed {
  const rests = restsOf(type);
  const { turn, model } = rests[rest % rests.length]!;
  const solid = solidOf(type, variation, model);
  return pose(`${solid.key}/${rest % rests.length}`, solid.hulls, turn, false);
}

export function hangingPose(type: TypeKey, variation: number): Posed | null {
  const { hangs } = typeOf(type);
  if (!hangs) return null;
  const solid = solidOf(type, variation, typeOf(type).hung);
  return pose(`${solid.key}/wall`, solid.hulls, hangs, true);
}
