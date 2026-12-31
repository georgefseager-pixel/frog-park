/** Helpers for building models out of simple shapes. */
import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  Euler,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PMREMGenerator,
  SphereGeometry,
  type Texture,
  Vector2,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type XYZ = readonly [x: number, y: number, z: number];

/** A soft room for metal and glass to reflect. Nothing else uses it. */
let reflections: Texture | null = null;
export function prepareReflections(renderer: WebGLRenderer): void {
  const generator = new PMREMGenerator(renderer);
  reflections = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  generator.dispose();
}

export const dull = (color: string, roughness = 0.85, map: Texture | null = null) =>
  new MeshStandardMaterial({ color, roughness, map });

export const shiny = (color: string, roughness = 0.3, metalness = 0, strength = 0.7) =>
  new MeshStandardMaterial({ color, roughness, metalness, envMap: reflections, envMapIntensity: strength });

/** Collects shapes, then joins those that share a material into one mesh each. */
export class Parts {
  #byMaterial = new Map<MeshStandardMaterial, BufferGeometry[]>();

  add(geometry: BufferGeometry, material: MeshStandardMaterial, at: XYZ = [0, 0, 0], turn: XYZ = [0, 0, 0]): this {
    const plain = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const name of Object.keys(plain.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) plain.deleteAttribute(name);
    }
    plain.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(...turn)).setPosition(...at));
    const list = this.#byMaterial.get(material) ?? [];
    list.push(plain);
    this.#byMaterial.set(material, list);
    return this;
  }

  box(size: XYZ, material: MeshStandardMaterial, at: XYZ, turn?: XYZ): this {
    return this.add(new BoxGeometry(...size), material, at, turn);
  }

  /** Stretched ball. `size` is its half extents. */
  ball(size: XYZ, material: MeshStandardMaterial, at: XYZ, turn?: XYZ, detail = 24): this {
    const geometry = new SphereGeometry(1, detail, Math.round(detail * 0.7));
    geometry.scale(...size);
    // Scaling leaves the normals leaning the wrong way.
    geometry.computeVertexNormals();
    return this.add(geometry, material, at, turn);
  }

  rod(radius: number, length: number, material: MeshStandardMaterial, at: XYZ, turn?: XYZ, sides = 16): this {
    return this.add(new CylinderGeometry(radius, radius, length, sides), material, at, turn);
  }

  /** Spun round the y axis from radius, height pairs. */
  turned(outline: readonly (readonly [number, number])[], material: MeshStandardMaterial, at: XYZ, turn?: XYZ): this {
    const geometry = new LatheGeometry(
      outline.map(([r, y]) => new Vector2(r, y)),
      32,
    );
    return this.add(geometry, material, at, turn);
  }

  build(): Group {
    const group = new Group();
    for (const [material, geometries] of this.#byMaterial) {
      const mesh = new Mesh(mergeGeometries(geometries), material);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}
