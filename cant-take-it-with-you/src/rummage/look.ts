/** Turns an item into something that can be drawn, and keeps the drawing in step with its body. */
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  type Material,
  Mesh,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three';
import { clothMaterial } from '../art/fabrics';
import { seedOf, solidOf } from '../art/shapes';
import { typeOf, type TypeKey } from '../items/catalogue';
import { makeRng } from '../rng';
import { DRAWER } from '../tuning';
import { Body } from './body';
import { makeCloth, type Cloth } from './cloth';

/** Gap between a folded thing and the edge of its squares. */
const MARGIN = 0.006;

/** The cloth belonging to one item: always the same shape for the same item. */
export function clothOf(id: string, type: TypeKey): Cloth {
  const { cloth, footprint } = typeOf(type);
  const room = {
    width: footprint.cols * DRAWER.square - MARGIN * 2,
    length: footprint.rows * DRAWER.square - MARGIN * 2,
    height: 0.056,
  };
  return makeCloth(cloth!, room, makeRng(seedOf(id)));
}

const UP = new Vector3(0, 1, 0);
const normal = new Vector3();
const spin = new Quaternion();

/** Which way each point of a cloth faces. The same sums three.js does, without an object per point. */
export function findNormals(p: Float32Array, index: Uint16Array, out: Float32Array): void {
  out.fill(0);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t]! * 3;
    const b = index[t + 1]! * 3;
    const c = index[t + 2]! * 3;
    const ux = p[c]! - p[b]!;
    const uy = p[c + 1]! - p[b + 1]!;
    const uz = p[c + 2]! - p[b + 2]!;
    const vx = p[a]! - p[b]!;
    const vy = p[a + 1]! - p[b + 1]!;
    const vz = p[a + 2]! - p[b + 2]!;
    const x = uy * vz - uz * vy;
    const y = uz * vx - ux * vz;
    const z = ux * vy - uy * vx;
    out[a]! += x;
    out[a + 1]! += y;
    out[a + 2]! += z;
    out[b]! += x;
    out[b + 1]! += y;
    out[b + 2]! += z;
    out[c]! += x;
    out[c + 1]! += y;
    out[c + 2]! += z;
  }
  for (let i = 0; i < out.length; i += 3) {
    const length = Math.sqrt(out[i]! ** 2 + out[i + 1]! ** 2 + out[i + 2]! ** 2) || 1;
    out[i]! /= length;
    out[i + 1]! /= length;
    out[i + 2]! /= length;
  }
}

/** A drawing of a cloth, with nowhere to be yet. */
export function clothMesh(made: Cloth, material: Material): Mesh {
  const geometry = new BufferGeometry();
  geometry.setIndex(new BufferAttribute(made.index, 1));
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(made.count * 3), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(made.count * 3), 3));
  geometry.setAttribute('uv', new BufferAttribute(made.uv, 2));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(made.count * 3).fill(1), 3));
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  // Its points move every frame, so its bounds would always be out of date.
  mesh.frustumCulled = false;
  return mesh;
}

/** Works out the light on a cloth after its points have moved. */
export function relightCloth(geometry: BufferGeometry, made: Cloth): void {
  const normals = geometry.getAttribute('normal') as BufferAttribute;
  findNormals(geometry.getAttribute('position').array as Float32Array, made.index, normals.array as Float32Array);
  // Light runs straight across a seam, so a sleeve reads as part of its jumper.
  const { seams } = made;
  for (let i = 0; i < seams.length; i += 2) {
    const [a, b] = [seams[i]!, seams[i + 1]!];
    normal
      .set(normals.getX(a) + normals.getX(b), normals.getY(a) + normals.getY(b), normals.getZ(a) + normals.getZ(b))
      .normalize();
    normals.setXYZ(a, normal.x, normal.y, normal.z);
    normals.setXYZ(b, normal.x, normal.y, normal.z);
  }
  normals.needsUpdate = true;
}

export class Look {
  readonly object: Object3D;
  readonly body: Body;
  #cloth: Mesh | null = null;

  /** `state` is how it looks for what's in it, and `torn` whether it's been ripped. */
  constructor(id: string, type: TypeKey, variation: number, state: readonly number[] = [], torn = false) {
    const { model, cloth, variations } = typeOf(type);
    if (!cloth) {
      const solid = solidOf(type, variation, undefined, state);
      this.object = new Group();
      for (const { geometry, material } of solid.meshes) {
        const mesh = new Mesh(geometry, material);
        mesh.castShadow = mesh.receiveShadow = true;
        this.object.add(mesh);
      }
      this.body = new Body(id, solid.profile(), null);
      return;
    }
    const made = clothOf(id, type);
    this.object = this.#cloth = clothMesh(made, clothMaterial(model, variations[variation]!.look, torn));
    this.body = new Body(id, made.profile, made);
  }

  /** Solid shapes are shared, but each cloth has its own. */
  dispose(): void {
    this.#cloth?.geometry.dispose();
  }

  /** Copies the body into the drawing. `light` says how open a point is, for shading in the pile. */
  sync(light: ((x: number, y: number, z: number) => number) | null): void {
    const { body } = this;
    body.moved = false;
    if (!this.#cloth) {
      const { x, y, z, angle, slopeX, slopeZ } = body.pose;
      this.object.position.set(x, y, z);
      normal.set(-slopeX, 1, -slopeZ).normalize();
      this.object.quaternion.setFromUnitVectors(UP, normal).multiply(spin.setFromAxisAngle(UP, angle));
      return;
    }
    const { geometry } = this.#cloth;
    const position = geometry.getAttribute('position') as BufferAttribute;
    const colour = geometry.getAttribute('color') as BufferAttribute;
    const points = body.points!;
    (position.array as Float32Array).set(points);
    for (let i = 0; i < points.length; i += 3) {
      const shade = light ? light(points[i]!, points[i + 1]!, points[i + 2]!) : 1;
      colour.array[i] = colour.array[i + 1] = colour.array[i + 2] = shade;
    }
    position.needsUpdate = colour.needsUpdate = true;
    relightCloth(geometry, body.cloth!);
  }
}
