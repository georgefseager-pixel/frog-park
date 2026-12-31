/** Turns an item into something that can be drawn, and keeps the drawing in step with its body. */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  type Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  Vector3,
} from 'three';
import { FABRICS } from '../art/fabrics';
import { MODELS } from '../art/models';
import { typeOf, type TypeKey } from '../items/catalogue';
import { makeRng } from '../rng';
import { DRAWER } from '../tuning';
import { Body } from './body';
import { makeCloth } from './cloth';
import { profileOf, type Profile } from './profile';

/** Gap between a folded thing and the edge of its squares. */
const MARGIN = 0.006;

const clothMaterials = new Map<string, MeshStandardMaterial>();
function clothMaterial(model: string, look: string): MeshStandardMaterial {
  const key = `${model}-${look}`;
  let material = clothMaterials.get(key);
  if (!material) {
    const fabric = FABRICS[model];
    if (!fabric) throw new Error(`No fabric for ${model}`);
    material = new MeshStandardMaterial({
      map: fabric.paint(look),
      roughness: fabric.rough,
      side: DoubleSide,
      vertexColors: true,
    });
    clothMaterials.set(key, material);
  }
  return material;
}

const solids = new Map<string, { model: Group; profile: Profile }>();
function solid(model: string, look: string, length: number): { model: Group; profile: Profile } {
  const key = `${model}-${look}`;
  let made = solids.get(key);
  if (!made) {
    const build = MODELS[model];
    if (!build) throw new Error(`No model for ${model}`);
    const group = build(look);
    const triangles: number[] = [];
    let near = Infinity;
    let far = -Infinity;
    let low = Infinity;
    const eachPoint = (visit: (x: number, y: number, z: number) => void) => {
      for (const child of group.children as Mesh[]) {
        const p = child.geometry.getAttribute('position');
        for (let i = 0; i < p.count; i++) visit(p.getX(i), p.getY(i), p.getZ(i));
      }
    };
    eachPoint((_, y, z) => {
      near = Math.min(near, z);
      far = Math.max(far, z);
      low = Math.min(low, y);
    });
    // The catalogue decides how big things are; models only have to be in proportion.
    const scale = length / (far - near);
    const fit = new Matrix4().makeScale(scale, scale, scale).multiply(new Matrix4().makeTranslation(0, -low, -(near + far) / 2));
    for (const child of group.children as Mesh[]) child.geometry.applyMatrix4(fit);
    eachPoint((x, y, z) => triangles.push(x, y, z));
    made = { model: group, profile: profileOf(triangles, null) };
    solids.set(key, made);
  }
  return made;
}

const UP = new Vector3(0, 1, 0);
const normal = new Vector3();
const spin = new Quaternion();

/** Which way each point of a cloth faces. The same sums three.js does, without an object per point. */
function findNormals(p: Float32Array, index: Uint16Array, out: Float32Array): void {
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

export class Look {
  readonly object: Object3D;
  readonly body: Body;
  #cloth: Mesh | null = null;

  constructor(id: string, type: TypeKey, variation: number, seed: number) {
    const { model, cloth, footprint, size, variations } = typeOf(type);
    const look = variations[variation]?.look ?? variations[0]!.look;
    if (!cloth) {
      const { model: group, profile } = solid(model, look, size[2]);
      this.object = group.clone();
      this.body = new Body(id, profile, null);
      return;
    }
    const room = {
      width: footprint.cols * DRAWER.square - MARGIN * 2,
      length: footprint.rows * DRAWER.square - MARGIN * 2,
      height: 0.056,
    };
    const made = makeCloth(cloth, room, makeRng(seed));
    const geometry = new BufferGeometry();
    geometry.setIndex(new BufferAttribute(made.index, 1));
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(made.count * 3), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(made.count * 3), 3));
    geometry.setAttribute('uv', new BufferAttribute(made.uv, 2));
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(made.count * 3).fill(1), 3));
    const mesh = new Mesh(geometry, clothMaterial(model, look));
    mesh.castShadow = mesh.receiveShadow = true;
    // Its points move every frame, so its bounds would always be out of date.
    mesh.frustumCulled = false;
    this.object = this.#cloth = mesh;
    this.body = new Body(id, made.profile, made);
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
    const normals = geometry.getAttribute('normal') as BufferAttribute;
    findNormals(points, body.cloth!.index, normals.array as Float32Array);
    // Light runs straight across a seam, so a sleeve reads as part of its jumper.
    const { seams } = body.cloth!;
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
}
