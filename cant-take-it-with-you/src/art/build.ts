/** Helpers for building models out of simple shapes. */
import {
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  EquirectangularReflectionMapping,
  Euler,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Path,
  PMREMGenerator,
  Quaternion,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TubeGeometry,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint } from './paint';

export type XYZ = readonly [x: number, y: number, z: number];

/** A soft room for metal and glass to reflect. Nothing else uses it. */
let reflections: Texture | null = null;
export function prepareReflections(renderer: WebGLRenderer): void {
  const generator = new PMREMGenerator(renderer);
  reflections = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  const sky = new CanvasTexture(openSky());
  sky.mapping = EquirectangularReflectionMapping;
  sky.colorSpace = SRGBColorSpace;
  outdoors = generator.fromEquirectangular(sky).texture;
  sky.dispose();
  generator.dispose();
}

/** And what there is out of doors: a bright sky, rooftops and trees all round, and the road. */
let outdoors: Texture | null = null;
const openSky = () =>
  paint(512, 256, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, '#8f9a9c');
    sky.addColorStop(0.55, '#c9c3ae');
    sky.addColorStop(1, '#f6e9c8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 130);
    const ground = ctx.createLinearGradient(0, 128, 0, 256);
    ground.addColorStop(0, '#8a7c62');
    ground.addColorStop(0.3, '#7b705c');
    ground.addColorStop(1, '#4e483c');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 128, 512, 128);
    // Nothing anyone could recognise, only dark shapes against the light.
    for (let i = 0; i < 46; i++) {
      const high = 6 + 13 * Math.abs(Math.sin(i * 2.7) * Math.cos(i * 1.3));
      ctx.fillStyle = i % 3 ? '#5b5442' : '#6b4f3c';
      ctx.fillRect(i * 11.2 - 3, 129 - high, 13, high + 2);
    }
  });

/** For glass, chrome and paintwork that lives out in the street. It dims with the daylight, like `shiny`. */
export function weathered(material: MeshStandardMaterial, strength: number): MeshStandardMaterial {
  material.envMap = outdoors;
  material.envMapIntensity = strength * shine;
  material.userData.shine = strength;
  shining.add(new WeakRef(material));
  return material;
}

export const dull = (color: string, roughness = 0.85, map: Texture | null = null) =>
  new MeshStandardMaterial({ color, roughness, map });

/** Everything with a shine on it, and how much, so that it can be dimmed as it gets dark. */
const shining = new Set<WeakRef<MeshStandardMaterial>>();
let shine = 1;
export function shiny(color: string, roughness = 0.3, metalness = 0, strength = 0.7): MeshStandardMaterial {
  return shines(new MeshStandardMaterial({ color, roughness, metalness }), strength);
}
/** Gives it something to reflect. */
export function shines(material: MeshStandardMaterial, strength: number): MeshStandardMaterial {
  material.envMap = reflections;
  material.envMapIntensity = strength * shine;
  material.userData.shine = strength;
  shining.add(new WeakRef(material));
  return material;
}
/** Whether what it reflects is that soft room, and not the street. */
export const isReflecting = ({ envMap }: MeshStandardMaterial): boolean => !!envMap && envMap === reflections;

/** How much light there is to be reflected, as a share of daylight. */
export function setShine(share: number): void {
  if (Math.abs(share - shine) < 0.01) return;
  shine = share;
  for (const ref of shining) {
    const material = ref.deref();
    if (material) material.envMapIntensity = (material.userData.shine as number) * share;
    else shining.delete(ref);
  }
}

/** The same paint with a light behind it. It's the same kind of material, so nothing has to be got ready for it. */
export function alight(material: MeshStandardMaterial, colour: string, strength = 1): MeshStandardMaterial {
  material.emissive.set(colour);
  material.emissiveIntensity = strength;
  return material;
}

/** What a thing's doing just now: 1 first if it's on, then the look of whatever's in each of its slots, counting from 1, or 0 for nothing. */
export type State = readonly number[];

let quality = 1;
/** Builds a rougher version of a model, for seeing from across a room. */
export function atQuality<T>(level: number, build: () => T): T {
  const was = quality;
  quality = level;
  try {
    return build();
  } finally {
    quality = was;
  }
}
/** How many pieces to break a curve into at the current quality. */
export const pieces = (count: number, least = 5) => (quality === 1 ? count : Math.max(least, Math.round(count * quality)));

const curve = (points: readonly XYZ[], closed = false) =>
  new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    closed,
    'centripetal',
  );

export const tube = (points: readonly XYZ[], radius: number, steps = 60, sides = 8, closed = false) =>
  new TubeGeometry(curve(points, closed), pieces(steps, 4), radius, pieces(sides, 4), closed);

/** A straight bar from one place to another. */
export function strut(from: XYZ, to: XYZ, radius: number, sides = 8, end = radius): BufferGeometry {
  const [a, b] = [new Vector3(...from), new Vector3(...to)];
  const geometry = new CylinderGeometry(end, radius, a.distanceTo(b), pieces(sides, 4));
  geometry.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  const [x, y, z] = a.add(b).multiplyScalar(0.5).toArray();
  return geometry.translate(x, y, z);
}

/** A flat outline with thickness, lying down. Outline points are x, z. */
export function plate(outline: readonly (readonly [number, number])[], thickness: number, bevel = 0.0004, holes: Path[] = []) {
  const shape = new Shape();
  outline.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
  shape.holes.push(...holes);
  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: pieces(2, 1),
    curveSegments: pieces(16, 3),
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Collects shapes, then joins those that share a material into one mesh each. */
export class Parts {
  #byMaterial = new Map<MeshStandardMaterial, BufferGeometry[]>();
  #solids: Float32Array[] = [];

  /**
   * A box that other things can't pass through, instead of the outline of the whole model.
   * For anything with space in or under it, like a table.
   */
  solid(size: XYZ, at: XYZ, turn: XYZ = [0, 0, 0]): this {
    const move = new Matrix4().makeRotationFromEuler(new Euler(...turn)).setPosition(...at);
    const corners = new Float32Array(24);
    for (let i = 0; i < 8; i++) {
      new Vector3(((i & 1) - 0.5) * size[0], (((i >> 1) & 1) - 0.5) * size[1], (((i >> 2) & 1) - 0.5) * size[2])
        .applyMatrix4(move)
        .toArray(corners, i * 3);
    }
    this.#solids.push(corners);
    return this;
  }

  /** The same, for any shape with no hollows, by its corners. */
  hull(corners: readonly XYZ[]): this {
    this.#solids.push(new Float32Array(corners.flat()));
    return this;
  }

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
    const geometry = new SphereGeometry(1, pieces(detail, 7), pieces(Math.round(detail * 0.7)));
    geometry.scale(...size);
    // Scaling leaves the normals leaning the wrong way.
    geometry.computeVertexNormals();
    return this.add(geometry, material, at, turn);
  }

  rod(radius: number, length: number, material: MeshStandardMaterial, at: XYZ, turn?: XYZ, sides = 16): this {
    return this.add(new CylinderGeometry(radius, radius, length, pieces(sides, 6)), material, at, turn);
  }

  /** Spun round the y axis from radius, height pairs. */
  turned(outline: readonly (readonly [number, number])[], material: MeshStandardMaterial, at: XYZ, turn?: XYZ): this {
    // The outline has to run upwards, or it comes out inside out.
    const upwards = outline[0]![1] <= outline.at(-1)![1] ? outline : [...outline].reverse();
    const geometry = new LatheGeometry(
      upwards.map(([r, y]) => new Vector2(r, y)),
      pieces(32, 9),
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
    group.userData.solids = this.#solids;
    return group;
  }
}
