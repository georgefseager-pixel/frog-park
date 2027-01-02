/**
 * What's left of the neighbours. One smooth skin over a handful of bones, built and moved in code.
 * They wear what they had on that day. No gore: they're grey, unwashed and not looking after themselves.
 */
import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Euler,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PlaneGeometry,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { outOf, type Block } from '../player/walk';
import { between, makeRng, type Rng } from '../rng';
import { contactShadow } from '../scene/textures';
import { clothesFor, FACE, PARTS, PEOPLE, SHEET, TORSO, YOU, type PartName, type Person } from './clothes';
import type { Blow, Sill } from './mind';
import type { Spot } from './nav';
import { BONES, CRAWLING, KNEELING, SITTING, stanceFor, type BoneName, type Doing, type Stance } from './pose';
import { JOINTS, Ragdoll, type Joint } from './ragdoll';

export type { BoneName } from './pose';

type At = readonly [x: number, y: number, z: number];

/** Where each bone starts, standing straight with its arms by its sides. */
const REST: Record<BoneName, { readonly at: At; readonly on: BoneName | null }> = {
  root: { at: [0, 0, 0], on: null },
  hips: { at: [0, 0.94, 0], on: 'root' },
  spine: { at: [0, 1.06, 0], on: 'hips' },
  chest: { at: [0, 1.24, -0.005], on: 'spine' },
  neck: { at: [0, 1.44, -0.022], on: 'chest' },
  head: { at: [0, 1.52, -0.005], on: 'neck' },
  armL: { at: [0.175, 1.395, -0.015], on: 'chest' },
  foreL: { at: [0.222, 1.125, -0.02], on: 'armL' },
  handL: { at: [0.243, 0.885, 0.01], on: 'foreL' },
  armR: { at: [-0.175, 1.395, -0.015], on: 'chest' },
  foreR: { at: [-0.222, 1.125, -0.02], on: 'armR' },
  handR: { at: [-0.243, 0.885, 0.01], on: 'foreR' },
  legL: { at: [0.092, 0.9, 0], on: 'hips' },
  shinL: { at: [0.1, 0.5, 0.008], on: 'legL' },
  footL: { at: [0.104, 0.085, -0.022], on: 'shinL' },
  legR: { at: [-0.092, 0.9, 0], on: 'hips' },
  shinR: { at: [-0.1, 0.5, 0.008], on: 'legR' },
  footR: { at: [-0.104, 0.085, -0.022], on: 'shinR' },
  jaw: { at: [0, 1.6, -0.012], on: 'head' },
};

/** A slice across something: where its middle is, how far it reaches, and which bones it moves with. */
type Ring = {
  readonly at: At;
  readonly x: number;
  readonly z: number;
  readonly bones: readonly [BoneName, number][];
  /** 1 is round, and lower is squarer. */
  readonly round?: number;
  /** Turned on its side, in radians, for a shoulder. */
  readonly tilt?: number;
};

/** Where on the sheet a point gets its colour: which part, and how far across and down it. */
type Place = readonly [part: PartName, across: number, down: number];

const clamp = MathUtils.clamp;

class Skin {
  readonly #parts: BufferGeometry[] = [];

  /** `rough` is for far away, with about a quarter as much to draw. */
  constructor(readonly rough = false) {}

  /** `seam` is how many points go round, when the last one sits on the first. */
  #make(points: number[], bones: number[], weights: number[], uvs: number[], shades: number[], index: number[], seam: number): void {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    geometry.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(bones), 4));
    geometry.setAttribute('skinWeight', new BufferAttribute(new Float32Array(weights), 4));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(shades.flatMap((v) => [v, v, v])), 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    // No crease down the back, where it joins up with itself.
    const normal = geometry.getAttribute('normal');
    const count = Math.floor(points.length / 3 / seam);
    for (let r = 0; r < count; r++) {
      const [a, b] = [r * seam, r * seam + seam - 1];
      const sum = [normal.getX(a) + normal.getX(b), normal.getY(a) + normal.getY(b), normal.getZ(a) + normal.getZ(b)] as const;
      const long = Math.hypot(...sum) || 1;
      for (const i of [a, b]) normal.setXYZ(i, sum[0] / long, sum[1] / long, sum[2] / long);
    }
    this.#parts.push(geometry);
  }

  #uv([part, across, down]: Place, uvs: number[]): void {
    const [x, y, w, h] = PARTS[part];
    // A little in from the edge, so nothing bleeds over from next door.
    uvs.push((x + 1.5 + clamp(across, 0, 1) * (w - 3)) / SHEET, 1 - (y + 1.5 + clamp(down, 0, 1) * (h - 3)) / SHEET);
  }

  /** A skin stretched over slices. `place` says where a point is on the sheet, and `shade` how dark it is. */
  loft(rings: readonly Ring[], sides: number, place: (at: At, across: number, along: number) => Place, shade: (at: At, across: number) => number = () => 1, caps = true): this {
    if (this.rough) sides = Math.max(5, Math.round(sides * 0.55));
    const points: number[] = [];
    const bones: number[] = [];
    const weights: number[] = [];
    const uvs: number[] = [];
    const shades: number[] = [];
    const index: number[] = [];
    const add = (at: At, ring: Ring, across: number, along: number) => {
      points.push(...at);
      for (let k = 0; k < 4; k++) {
        const [name, weight] = ring.bones[k] ?? ['root', 0];
        bones.push(BONES.indexOf(name as BoneName));
        weights.push(weight);
      }
      this.#uv(place(at, across, along), uvs);
      shades.push(shade(at, across));
    };
    const around = sides + 1;
    rings.forEach((ring, r) => {
      const [cos, sin] = [Math.cos(ring.tilt ?? 0), Math.sin(ring.tilt ?? 0)];
      for (let i = 0; i < around; i++) {
        // It starts and ends at the back, so the front is in the middle of the sheet.
        const a = (i / sides) * Math.PI * 2 - Math.PI;
        const power = ring.round ?? 1;
        const square = (v: number) => Math.sign(v) * Math.abs(v) ** power;
        const [ox, oz] = [square(Math.sin(a)) * ring.x, square(Math.cos(a)) * ring.z];
        add([ring.at[0] + ox * cos, ring.at[1] + ox * sin, ring.at[2] + oz], ring, i / sides, r / (rings.length - 1));
      }
    });
    const up = rings[rings.length - 1]!.at[1] > rings[0]!.at[1];
    for (let r = 0; r + 1 < rings.length; r++) {
      for (let i = 0; i < sides; i++) {
        const [a, b] = [r * around + i, r * around + i + 1];
        const [c, d] = [a + around, b + around];
        if (up) index.push(a, b, c, b, d, c);
        else index.push(a, c, b, b, c, d);
      }
    }
    for (const end of caps ? [0, 1] : []) {
      const r = end ? rings.length - 1 : 0;
      const middle = points.length / 3;
      add(rings[r]!.at, rings[r]!, 0.5, end);
      for (let i = 0; i < sides; i++) {
        const [a, b] = [r * around + i, r * around + i + 1];
        if (!!end === up) index.push(a, b, middle);
        else index.push(b, a, middle);
      }
    }
    this.#make(points, bones, weights, uvs, shades, index, around);
    return this;
  }

  /** A ball pulled about into some other shape. `shape` is given a direction, and says how far out to go. */
  ball(at: At, bone: BoneName, sides: number, down: number, shape: (x: number, y: number, z: number) => At, place: (out: At, x: number, y: number, z: number, across: number) => Place, shade: (x: number, y: number, z: number) => number = () => 1, jaw: (y: number, z: number) => number = () => 0): this {
    if (this.rough) [sides, down] = [Math.max(6, Math.round(sides * 0.45)), Math.max(5, Math.round(down * 0.4))];
    const points: number[] = [];
    const bones: number[] = [];
    const weights: number[] = [];
    const uvs: number[] = [];
    const shades: number[] = [];
    const index: number[] = [];
    const around = sides + 1;
    for (let r = 0; r <= down; r++) {
      const p = (r / down) * Math.PI;
      for (let i = 0; i < around; i++) {
        const a = (i / sides) * Math.PI * 2 - Math.PI;
        const way = [Math.sin(p) * Math.sin(a), Math.cos(p), Math.sin(p) * Math.cos(a)] as const;
        const out = shape(...way);
        points.push(at[0] + out[0], at[1] + out[1], at[2] + out[2]);
        const drops = jaw(way[1], way[2]);
        bones.push(BONES.indexOf(bone), BONES.indexOf('jaw'), 0, 0);
        weights.push(1 - drops, drops, 0, 0);
        this.#uv(place(out, ...way, i / sides), uvs);
        shades.push(shade(...way));
      }
    }
    for (let r = 0; r < down; r++) {
      for (let i = 0; i < sides; i++) {
        const [a, b] = [r * around + i, r * around + i + 1];
        index.push(a, a + around, b, b, a + around, b + around);
      }
    }
    this.#make(points, bones, weights, uvs, shades, index, around);
    return this;
  }

  build(): BufferGeometry {
    return mergeGeometries(this.#parts);
  }
}

const mix = (a: BoneName, b: BoneName, share: number): [BoneName, number][] => [
  [a, 1 - share],
  [b, share],
];
const bump = (x: number, y: number, cx: number, cy: number, wide: number, tall: number) => Math.exp(-(((x - cx) / wide) ** 2) - ((y - cy) / tall) ** 2);

/** How much bigger the head is than life, which reads better from across a street. */
const HEAD_SIZE = 1.07;
const HEAD: At = [0, 1.62, 0.008];

/** What a closed right hand is closed round: where the middle of it goes, and how thick it is. */
export const GRASP = { x: -0.2105, y: 0.806, z: 0.022, radius: 0.0135 } as const;

/** Arms that come off the shoulder, with the cuffs pushed about, and hands. The right one can be closed round something. `bare` is in short sleeves. */
function addArms(skin: Skin, wide: number, fist = false, bare = false): void {
  for (const side of [1, -1]) {
    const [arm, fore, hand] = side > 0 ? (['armL', 'foreL', 'handL'] as const) : (['armR', 'foreR', 'handR'] as const);
    const out = 0.4 + wide * 0.6;
    const sleeve: Ring[] = [
      { at: [side * 0.075, 1.385, -0.014], x: 0.05, z: 0.082, tilt: side * 1.35, bones: [['chest', 1]] },
      { at: [side * 0.128 * out, 1.384, -0.014], x: 0.053, z: 0.078, tilt: side * 1.1, bones: mix('chest', arm, 0.3) },
      { at: [side * 0.17 * out, 1.362, -0.014], x: 0.053, z: 0.072, tilt: side * 0.72, bones: mix('chest', arm, 0.68) },
      { at: [side * 0.193 * out, 1.315, -0.015], x: 0.052, z: 0.066, tilt: side * 0.34, bones: [[arm, 1]] },
      { at: [side * 0.206 * out, 1.24, -0.018], x: 0.05, z: 0.058, tilt: side * 0.12, bones: [[arm, 1]] },
      { at: [side * 0.217 * out, 1.165, -0.021], x: 0.048, z: 0.053, bones: mix(arm, fore, 0.25) },
      { at: [side * 0.221, 1.125, -0.022], x: 0.047, z: 0.052, bones: mix(arm, fore, 0.5) },
      { at: [side * 0.226, 1.08, -0.019], x: 0.045, z: 0.05, bones: mix(arm, fore, 0.78) },
      { at: [side * 0.235, 1.0, -0.008], x: 0.043, z: 0.047, bones: [[fore, 1]] },
      { at: [side * 0.241, 0.93, 0.0], x: 0.041, z: 0.044, bones: [[fore, 1]] },
      { at: [side * 0.243, 0.905, 0.003], x: 0.042, z: 0.045, bones: mix(fore, hand, 0.1) },
    ];
    const skinAt = ([, y, z]: At, across: number): Place => ['skin', across, clamp((1 - y) * 2.2 + z, 0, 1)];
    // A short sleeve ends above the elbow, standing off your arm a bit.
    const short: Ring = { at: [side * 0.211 * out, 1.205, -0.02], x: 0.053, z: 0.061, tilt: side * 0.1, bones: mix(arm, fore, 0.1) };
    skin.loft(bare ? [...sleeve.slice(0, 5), short] : sleeve, 14, ([, y], across) => ['sleeve', across, (1.42 - y) / 0.52]);
    if (bare) {
      const arms: Ring[] = [
        { at: [side * 0.206 * out, 1.26, -0.018], x: 0.041, z: 0.047, tilt: side * 0.12, bones: [[arm, 1]] },
        { at: [side * 0.217 * out, 1.165, -0.021], x: 0.038, z: 0.041, bones: mix(arm, fore, 0.25) },
        { at: [side * 0.221, 1.125, -0.022], x: 0.036, z: 0.039, bones: mix(arm, fore, 0.5) },
        { at: [side * 0.226, 1.07, -0.018], x: 0.039, z: 0.042, bones: mix(arm, fore, 0.82) },
        { at: [side * 0.234, 1.0, -0.008], x: 0.035, z: 0.038, bones: [[fore, 1]] },
        { at: [side * 0.24, 0.93, 0.001], x: 0.027, z: 0.031, bones: [[fore, 1]] },
        { at: [side * 0.243, 0.885, 0.01], x: 0.0212, z: 0.0292, bones: mix(fore, hand, 0.6) },
      ];
      skin.loft(arms, 12, ([, y], across) => ['skin', across, clamp((1.26 - y) * 1.7, 0, 1)], ([, y]) => (y > 1.2 ? 0.5 : 0.95));
    }
    const palm: Ring[] = [
      { at: [side * 0.241, 0.94, 0.002], x: 0.025, z: 0.029, bones: mix(fore, hand, 0.2) },
      { at: [side * 0.243, 0.885, 0.01], x: 0.021, z: 0.029, bones: mix(fore, hand, 0.6) },
      { at: [side * 0.243, 0.85, 0.016], x: 0.019, z: 0.041, bones: [[hand, 1]] },
      { at: [side * 0.241, 0.805, 0.022], x: 0.018, z: 0.043, bones: [[hand, 1]] },
      { at: [side * 0.238, 0.788, 0.024], x: 0.014, z: 0.039, bones: [[hand, 1]] },
    ];
    skin.loft(palm, 10, skinAt, ([, y]) => (y > 0.88 ? 0.6 : 0.95));
    if (fist && side < 0) {
      const round = (thick: number, a: number, z: number, from: number): Ring => {
        const r = GRASP.radius + thick * 0.9;
        return { at: [GRASP.x + side * r * Math.cos(a), GRASP.y - r * Math.sin(a), z], x: thick, z: thick * 1.04, tilt: -side * (a + from), bones: [[hand, 1]] };
      };
      for (let f = 0; f < 4; f++) {
        skin.loft([-0.5, 0.25, 0.85, 1.45, 2.05, 2.7, 3.3, 3.8].map((a, i) => round(0.0108 - i * 0.0004, a, 0.052 - f * 0.0198, 0)), 7, skinAt, () => 0.9 - f * 0.03);
      }
      // The thumb comes round the other way, over the fingers.
      const thumb: [At, number][] = [[[side * 0.24, 0.872, 0.04], 0.5], [[side * 0.225, 0.848, 0.05], 0.9], [[side * 0.203, 0.834, 0.053], 1.35], [[side * 0.184, 0.823, 0.05], 1.15], [[side * 0.176, 0.806, 0.046], 0.5]];
      skin.loft(thumb.map(([at, lean], i) => ({ at, x: 0.0125 - i * 0.0008, z: 0.0125 - i * 0.0008, tilt: -side * lean, bones: [[hand, 1]] as [BoneName, number][] })), 7, skinAt, () => 0.88);
      continue;
    }
    for (let f = 0; f < 4; f++) {
      const z = 0.052 - f * 0.0195;
      const reach = [0.066, 0.078, 0.074, 0.057][f]!;
      const curl = 0.016 + f * 0.005;
      const at = (t: number): At => [side * (0.238 - curl * t * t * 1.6), 0.797 - reach * t * (1 - t * 0.12), z + 0.004 * t];
      skin.loft(
        [0, 0.4, 0.75, 1].map((t) => ({ at: at(t), x: 0.0104 - t * 0.0026, z: 0.0104 - t * 0.0028, bones: [[hand, 1]] as [BoneName, number][] })),
        6,
        skinAt,
        ([, y]) => 0.95 - (0.8 - y) * 3.4,
      );
    }
    skin.loft(
      [0, 0.5, 1].map((t) => ({ at: [side * (0.236 - t * 0.012), 0.86 - t * 0.062, 0.046 + t * 0.03] as At, x: 0.012 - t * 0.003, z: 0.0125 - t * 0.003, bones: [[hand, 1]] as [BoneName, number][] })),
      6,
      skinAt,
      () => 0.85,
    );
  }
}

/** Legs in trousers, or bare under a nightdress, and something on their feet. */
function addLegs(skin: Skin, wide: number, gown = false, sides: readonly number[] = [1, -1]): void {
  for (const side of sides) {
    const [leg, shin, foot] = side > 0 ? (['legL', 'shinL', 'footL'] as const) : (['legR', 'shinR', 'footR'] as const);
    const thin = gown ? 0.72 : 1;
    const ankle = gown ? [0.033, 0.037] : [0.06, 0.07];
    const rings: Ring[] = [
      { at: [side * 0.076 * wide, 0.92, 0], x: 0.078 * wide, z: 0.1, bones: mix('hips', leg, 0.35) },
      { at: [side * 0.086 * wide, 0.82, 0.002], x: 0.081 * wide, z: 0.096, bones: mix('hips', leg, 0.85) },
      { at: [side * 0.096, 0.68, 0.006], x: 0.074 * thin, z: 0.082 * thin, bones: [[leg, 1]] },
      { at: [side * 0.099, 0.56, 0.012], x: 0.064 * thin, z: 0.07 * thin, bones: mix(leg, shin, 0.2) },
      { at: [side * 0.1, 0.5, 0.016], x: 0.061 * thin, z: 0.068 * thin, bones: mix(leg, shin, 0.5) },
      { at: [side * 0.101, 0.44, 0.008], x: 0.059 * thin, z: 0.064 * thin, bones: mix(leg, shin, 0.8) },
      { at: [side * 0.102, 0.32, -0.01], x: 0.059 * thin, z: 0.067 * thin, bones: [[shin, 1]] },
      { at: [side * 0.104, 0.18, -0.014], x: ankle[0]! * 0.97, z: ankle[1]! * 0.94, bones: [[shin, 1]] },
      // The trousers break over the shoe.
      { at: [side * 0.105, 0.1, -0.008], x: ankle[0]! * 1.06, z: ankle[1]! * 1.04, bones: mix(shin, foot, 0.2) },
      { at: [side * 0.105, 0.055, -0.006], x: ankle[0]! * (gown ? 0.9 : 1.1), z: ankle[1]! * (gown ? 0.9 : 1.12), bones: mix(shin, foot, 0.35) },
    ];
    skin.loft(rings, 14, ([, y], across) => ['leg', across, (0.92 - y) / 0.87], ([, y], across) => (y > 0.7 && Math.abs(across - (side > 0 ? 0.25 : 0.75)) < 0.2 ? 0.62 : 1));
    const sole: Ring[] = [
      { at: [side * 0.106, 0.0, 0.035], x: 0.042, z: 0.128, round: 0.8, bones: [[foot, 1]] },
      { at: [side * 0.106, 0.022, 0.036], x: 0.045, z: 0.132, round: 0.8, bones: [[foot, 1]] },
      { at: [side * 0.106, 0.048, 0.03], x: 0.043, z: 0.118, round: 0.85, bones: [[foot, 1]] },
      { at: [side * 0.105, 0.074, 0.008], x: 0.04, z: 0.084, bones: [[foot, 1]] },
      { at: [side * 0.105, 0.105, -0.016], x: 0.037, z: 0.047, bones: mix(foot, shin, 0.4) },
    ];
    skin.loft(sole, 14, ([, y, z], across) => ['shoe', across, y < 0.01 ? 1 : y < 0.03 ? 0.86 : clamp(0.1 + (z + 0.1) * 2.4, 0, 0.8)]);
  }
}

function bodyOf(look: Person, rng: Rng, rough: boolean): BufferGeometry {
  const skin = new Skin(rough);
  const { wide } = look;
  addLegs(skin, wide, !!look.gown);

  // The body, from the hem up to the collar.
  const long = look.hem < 0.7;
  const torso: Ring[] = [
    ...(long
      ? ([
          { at: [0, look.hem, 0.004], x: 0.212 * wide, z: 0.175, bones: [['hips', 0.4], ['legL', 0.3], ['legR', 0.3]] },
          { at: [0, 0.7, 0.004], x: 0.196 * wide, z: 0.155, bones: [['hips', 0.7], ['legL', 0.15], ['legR', 0.15]] },
          { at: [0, 0.84, 0.004], x: 0.184 * wide, z: 0.14, bones: [['hips', 1]] },
        ] as Ring[])
      : [{ at: [0, look.hem, 0.004] as At, x: 0.18 * wide, z: 0.137, bones: [['hips', 1]] as [BoneName, number][] }]),
    { at: [0, 0.93, 0.003], x: 0.172 * wide, z: 0.131, bones: [['hips', 0.9], ['spine', 0.1]] },
    { at: [0, 1.03, 0.004], x: 0.161 * wide, z: 0.123, bones: mix('hips', 'spine', 0.6) },
    { at: [0, 1.13, 0.003], x: 0.162 * wide, z: 0.122, bones: mix('spine', 'chest', 0.35) },
    { at: [0, 1.23, 0.002], x: 0.171 * wide, z: 0.127, bones: mix('spine', 'chest', 0.85) },
    { at: [0, 1.32, -0.004], x: 0.168 * wide, z: 0.123, bones: [['chest', 1]] },
    { at: [0, 1.38, -0.012], x: 0.144 * wide, z: 0.108, bones: [['chest', 1]] },
    { at: [0, 1.425, -0.018], x: 0.108 * wide, z: 0.088, bones: [['chest', 1]] },
    { at: [0, 1.455, -0.018], x: 0.073, z: 0.071, bones: mix('chest', 'neck', 0.35) },
    { at: [0, 1.478, -0.014], x: 0.066, z: 0.067, bones: mix('chest', 'neck', 0.55) },
  ];
  skin.loft(torso, 24, ([, y], across) => ['torso', across, (TORSO.high - y) / (TORSO.high - TORSO.low)], ([, y]) => (y < look.hem + 0.01 ? 0.55 : 1));

  addArms(skin, wide);

  // Neck and head. Everything about the face is pushed out of, or into, one ball.
  skin.loft(
    [
      { at: [0, 1.42, -0.024], x: 0.06, z: 0.06, bones: mix('chest', 'neck', 0.3) },
      { at: [0, 1.465, -0.018], x: 0.055, z: 0.058, bones: [['neck', 1]] },
      { at: [0, 1.51, -0.01], x: 0.054, z: 0.059, bones: mix('neck', 'head', 0.5) },
      { at: [0, 1.56, -0.006], x: 0.055, z: 0.06, bones: [['head', 1]] },
    ],
    14,
    ([, y], across) => ['skin', across, (y - 1.42) * 3],
    () => 0.66,
    false,
  );
  const gaunt = between(rng, 0.006, 0.011);
  const nose = between(rng, 0.015, 0.021);
  const faceShape = (x: number, y: number, z: number): At => {
    // Narrower at the jaw, flatter in front, fuller behind.
    const jaw = y < 0 ? 1 + y * 0.3 : 1 - y * y * 0.05;
    let out: [number, number, number] = [x * 0.074 * jaw, y * (y > 0 ? 0.108 : 0.116), z * (z > 0 ? 0.088 : 0.1) * (y < 0 ? 1 + y * 0.1 : 1)];
    if (z > 0) {
      const [u, v] = [x, y];
      const ahead = z * z;
      let push = 0;
      push += nose * bump(u, v, 0, -0.14, 0.13, 0.17) + nose * 0.55 * bump(u, v, 0, 0.04, 0.09, 0.16);
      push += 0.0055 * (bump(u, v, 0.4, 0.27, 0.34, 0.09) + bump(u, v, -0.4, 0.27, 0.34, 0.09));
      push -= 0.0125 * (bump(u, v, 0.38, 0.1, 0.19, 0.11) + bump(u, v, -0.38, 0.1, 0.19, 0.11));
      push += 0.004 * (bump(u, v, 0.56, -0.1, 0.18, 0.1) + bump(u, v, -0.56, -0.1, 0.18, 0.1));
      push -= gaunt * (bump(u, v, 0.56, -0.38, 0.2, 0.2) + bump(u, v, -0.56, -0.38, 0.2, 0.2));
      push += 0.006 * bump(u, v, 0, -0.42, 0.26, 0.06) + 0.006 * bump(u, v, 0, -0.56, 0.24, 0.05);
      push -= 0.012 * bump(u, v, 0, -0.49, 0.22, 0.035);
      push += 0.009 * bump(u, v, 0, -0.76, 0.26, 0.14);
      out = [out[0] * (1 + push * 1.4), out[1], out[2] + push * ahead];
    }
    return [out[0] * HEAD_SIZE, out[1] * HEAD_SIZE, out[2] * HEAD_SIZE];
  };
  skin.ball(
    HEAD,
    'head',
    36,
    48,
    faceShape,
    ([x, y], _x, _y, z, across) => (z > -0.12 ? ['face', 0.5 + x / FACE.across / HEAD_SIZE / 2, 0.5 - y / FACE.up / HEAD_SIZE / 2] : ['skin', across, 0.5 - y * 3]),
    (_, y, z) => (y < -0.72 ? 0.7 : z < -0.1 ? 0.85 : 1),
    // Everything below the line of the mouth goes with the jaw.
    (y, z) => (1 - MathUtils.smoothstep(y, -0.52, -0.46)) * MathUtils.smoothstep(z, -0.25, 0.3),
  );
  const onHead = (x: number, y: number, z: number): At => [HEAD[0] + x * HEAD_SIZE, HEAD[1] + y * HEAD_SIZE, HEAD[2] + z * HEAD_SIZE];
  const scaled = (x: number, y: number, z: number): At => [x * HEAD_SIZE, y * HEAD_SIZE, z * HEAD_SIZE];
  for (const side of [1, -1]) {
    // Dull eyes, looking at nothing much.
    skin.ball(onHead(side * 0.0275, 0.0105, 0.0628), 'head', 14, 12, (x, y, z) => scaled(x * 0.0125, y * 0.0108, z * 0.0115), (_, x, y, z) => ['eye', z > 0 ? 0.5 + x * 0.5 : 0, z > 0 ? 0.56 - y * 0.5 : 0], (_, y) => 0.78 - Math.max(y, 0) * 0.5);
    // Lids that have mostly given up, and a fold of skin below.
    skin.ball(onHead(side * 0.0275, 0.0108, 0.0626), 'head', 16, 14, (x, y, z) => {
      const open = y < 0.16 - Math.abs(x) * 0.1 && y > -0.62;
      const r = open ? 0.8 : 1.1;
      return scaled(x * 0.0134 * r, y * 0.0114 * r, z * 0.0122 * r);
    }, (_, x, y) => ['skin', 0.5 + x * 0.3, 0.4 - y * 0.2], (_, y) => (y > 0 ? 0.62 : 0.55));
    skin.ball(onHead(side * 0.0745, -0.008, -0.014), 'head', 8, 8, (x, y, z) => scaled(x * 0.009, y * 0.029 + z * 0.004, z * 0.0175), (_, x, y) => ['skin', 0.5 + x * 0.3, 0.5 - y * 0.2], () => 0.8);
  }
  // Hair, sat on top and hanging in clumps.
  if (look.length > 0.1) {
    const strands = Array.from({ length: 9 }, () => between(rng, 0.6, 1.25));
    skin.ball(
      [HEAD[0], HEAD[1] + 0.002, HEAD[2] - 0.003],
      'head',
      54,
      30,
      (x, y, z) => {
        const around = Math.atan2(x, z);
        const clump = strands[Math.floor(((around + Math.PI) / (Math.PI * 2)) * 9) % 9]!;
        // It stops at the hairline in front, and comes down over the ears and neck behind.
        const low = MathUtils.lerp(-0.42 - look.length * 0.55, MathUtils.lerp(0.12 - look.length * 0.9, look.line - Math.abs(x - look.parting) * (0.95 - look.line) * 0.5 - Math.max(0, Math.abs(x) - 0.45) * 0.9, MathUtils.smoothstep(z, 0.12, 0.42)), MathUtils.smoothstep(z, -0.3, 0.05));
        const ragged = Math.sin(around * 31) * 0.022 + Math.sin(around * 13 + 1) * 0.03;
        const edge = MathUtils.smoothstep(y, low - 0.13 + ragged, low + 0.07 + ragged);
        const [fx, fy, fz] = faceShape(x, y, Math.min(z, 0.9));
        // Flatter where it's parted, and fuller to the side it's been pushed.
        const pushed = z > -0.2 && y > 0.2 ? (1 - 0.6 * Math.exp(-(((x - look.parting) / 0.1) ** 2))) * (1 + 0.5 * Math.sign(look.parting - x) * Math.sign(look.parting || 1)) : 1;
        const thick = (0.0055 + 0.0075 * clump * look.length + 0.003 * pushed + Math.sin(around * 17) * 0.0012) * edge - 0.012 * (1 - edge);
        const hang = look.length > 0.6 && y < 0.1 && z < 0.4 ? (0.1 - y) * 0.075 * clump * look.length : 0;
        const far = Math.hypot(fx, fy, fz);
        return [(fx * (far + thick)) / far, (fy * (far + thick)) / far - hang * edge, (fz * (far + thick)) / far];
      },
      (_, _x, y, _z, across) => ['hair', across, 0.5 - y * 0.5],
      (x, y, z) => 0.92 + Math.sin(Math.atan2(x, z) * 23) * 0.08 - (y < 0 ? 0.14 : 0),
    );
  }
  return skin.build();
}

/** Each of them close up, and from far away. */
const shapes = new Map<number, { readonly near: BufferGeometry; readonly far: BufferGeometry }>();
/** Further off than this, in metres, the rough one will do. And this much closer before it's changed back. */
const [ROUGH_FROM, ROUGH_BACK] = [10, 1.5];
const clothes = new Map<number, MeshStandardMaterial>();
function clothFor(which: number): MeshStandardMaterial {
  let cloth = clothes.get(which);
  if (!cloth) clothes.set(which, (cloth = new MeshStandardMaterial({ map: clothesFor(which), vertexColors: true, roughness: 0.93 })));
  return cloth;
}

/** Bones, and a skin that moves with them. */
function boned(shape: BufferGeometry, which: number): { readonly mesh: SkinnedMesh; readonly bones: Map<BoneName, Bone> } {
  const bones = new Map<BoneName, Bone>();
  for (const name of BONES) {
    const bone = new Bone();
    bone.name = name;
    const { at, on } = REST[name];
    const from = on ? REST[on].at : ([0, 0, 0] as const);
    bone.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    bones.set(name, bone);
    if (on) bones.get(on)!.add(bone);
  }
  const mesh = new SkinnedMesh(shape, clothFor(which));
  mesh.add(bones.get('root')!);
  mesh.updateMatrixWorld(true);
  mesh.bind(new Skeleton([...bones.values()]));
  mesh.receiveShadow = true;
  // Its bounds are for standing still, and there are only ever a few.
  mesh.frustumCulled = false;
  return { mesh, bones };
}

const yours = new Map<string, BufferGeometry>();
/** The shape of your own arms, hanging where they'd be if you were standing at 0, 0 facing along z. `fist` closes the right hand, and `bare` is in short sleeves. */
export function armShape(fist: boolean, bare: boolean): BufferGeometry {
  const key = `${fist}/${bare}`;
  let shape = yours.get(key);
  if (!shape) {
    const skin = new Skin();
    addArms(skin, 1, fist, bare);
    yours.set(key, (shape = skin.build()));
  }
  return shape;
}
export const yourArms = (fist: boolean): { readonly mesh: SkinnedMesh; readonly bones: Map<BoneName, Bone> } => boned(armShape(fist, false), YOU);
let kicking: BufferGeometry | null = null;
/** Your right leg, standing the same way. */
export function yourLegs(): { readonly mesh: SkinnedMesh; readonly bones: Map<BoneName, Bone> } {
  if (!kicking) {
    const skin = new Skin();
    addLegs(skin, 1, false, [-1]);
    kicking = skin.build();
  }
  return boned(kicking, YOU);
}
let blob: MeshBasicMaterial | null = null;
const spotOnFloor = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

type Held = { readonly turns: Map<BoneName, Quaternion>; readonly at: Vector3 };
const HIPS = new Vector3(...REST.hips.at);
const turnOf = (stance: Stance, name: BoneName) => new Quaternion().setFromEuler(new Euler(...(stance[name] ?? [0, 0, 0])));
const held = (stance: Stance): Held => ({ turns: new Map(BONES.map((name) => [name, turnOf(stance, name)])), at: new Vector3(...(stance.at ?? [0, 0, 0])).add(HIPS) });
const LYING = [held(SITTING), held(CRAWLING)] as const;
const ON_ONE_KNEE = held(KNEELING);

/** What there is to see of one. */
export type Shown = Spot & Doing & { readonly yaw: number; readonly struck: number; readonly blow: Blow | null; /** Something flat that its hands can't go through: a place on it, and which way it faces. */ readonly flat?: Flat | null; /** The window it's falling in by. */ readonly under?: Sill | null };
type Flat = Spot & { readonly nx: number; readonly nz: number };
/** What it might land on or against. */
export type Ground = { readonly floor: (at: Spot) => number; /** Solid things near a place. */ readonly near: (at: Spot, reach: number) => readonly Block[] };

/** Places on a left hand, from the wrist, and how thick it is there. */
const HAND_ENDS = [[0, 0.02, 0, 0.05], [0, -0.075, 0.035, 0.032], [0, -0.075, -0.03, 0.032], [-0.02, -0.165, 0.03, 0.016], [-0.02, -0.16, -0.02, 0.016]] as const;

/** Something that gets knocked and swings back. */
class Spring {
  readonly at = new Vector3();
  readonly #speed = new Vector3();
  constructor(readonly stiff: number, readonly damp: number) {}
  kick(x: number, y: number, z: number): void {
    this.#speed.add(new Vector3(x, y, z));
  }
  step(dt: number): void {
    for (let left = Math.min(dt, 0.1); left > 0; left -= 0.008) {
      const h = Math.min(left, 0.008);
      this.#speed.addScaledVector(this.at, -this.stiff * h).multiplyScalar(Math.exp(-this.damp * h));
      this.at.addScaledVector(this.#speed, h);
    }
  }
}

/** Which bone each joint of a falling body is at the start of. */
const JOINT_BONES: Readonly<Record<Joint, BoneName>> = {
  hips: 'hips', chest: 'chest', head: 'head', shoulderL: 'armL', shoulderR: 'armR', elbowL: 'foreL', elbowR: 'foreR', handL: 'handL', handR: 'handR',
  hipL: 'legL', hipR: 'legR', kneeL: 'shinL', kneeR: 'shinR', footL: 'footL', footR: 'footR',
};
/** How far past the start of its bone a joint is, standing up. */
const PAST: Partial<Record<Joint, At>> = { chest: [0, 0.06, -0.005], head: [0, 0.1, 0.013], handL: [0, -0.055, 0.008], handR: [0, -0.055, 0.008], footL: [0, -0.015, 0.042], footR: [0, -0.015, 0.042] };
/** Limbs, from the joint they start at to the one they end at. */
const LIMBS = [
  ['armL', 'chest', 'shoulderL', 'elbowL'], ['foreL', 'armL', 'elbowL', 'handL'],
  ['armR', 'chest', 'shoulderR', 'elbowR'], ['foreR', 'armR', 'elbowR', 'handR'],
  ['legL', 'hips', 'hipL', 'kneeL'], ['shinL', 'legL', 'kneeL', 'footL'],
  ['legR', 'hips', 'hipR', 'kneeR'], ['shinR', 'legR', 'kneeR', 'footR'],
] as const satisfies readonly (readonly [BoneName, BoneName, Joint, Joint])[];

export class Figure {
  readonly root = new Group();
  readonly #shape: { readonly near: BufferGeometry; readonly far: BufferGeometry };
  readonly #mesh: SkinnedMesh;
  readonly #bones: Map<BoneName, Bone>;
  readonly #shade: Mesh;
  /** Its own way of holding itself, from -1 to 1. */
  readonly #droop: number;
  readonly #trunk = new Spring(95, 7);
  readonly #skull = new Spring(150, 8);
  #ragdoll: Ragdoll | null = null;
  /** How it lay, while it gets up. */
  #from: Held | null = null;
  #phase = 0;
  #new = true;
  #struck = 0;
  /** Whether it has just put a foot down, and whether it has just landed. */
  stepped = false;
  landed = false;

  constructor(readonly look: number) {
    const which = look % YOU;
    const person = PEOPLE[which]!;
    let shape = shapes.get(which);
    if (!shape) {
      const made = (rough: boolean) => bodyOf(person, makeRng(900 + which * 17), rough);
      shapes.set(which, (shape = { near: made(false), far: made(true) }));
    }
    this.#shape = shape;
    blob ??= new MeshBasicMaterial({ map: contactShadow(), transparent: true, opacity: 0.6, depthWrite: false });
    const { mesh, bones } = boned(shape.near, which);
    this.#bones = bones;
    this.#mesh = mesh;
    this.#shade = new Mesh(spotOnFloor, blob);
    this.#shade.renderOrder = 1;
    this.root.add(mesh, this.#shade);
    this.root.scale.set(person.tall * (0.6 + person.wide * 0.4), person.tall, person.tall * (0.6 + person.wide * 0.4));
    this.#droop = ((which * 7919) % 13) / 6.5 - 1;
    this.#phase = which * 1.7;
  }

  /** How far off it's being looked at from, in metres. */
  from(away: number): void {
    const { near, far } = this.#shape;
    this.#mesh.geometry = away > ROUGH_FROM - (this.#mesh.geometry === far ? ROUGH_BACK : 0) ? far : near;
  }

  /** Moves it along. `seconds` is any clock that keeps going. */
  step(dt: number, seconds: number, shown: Shown, ground: Ground): void {
    const { mood, pace } = shown;
    const fresh = this.#new;
    this.#new = false;
    this.landed = false;
    const fallen = mood === 'floored' || mood === 'dead';
    const was = Math.floor(this.#phase / Math.PI);
    this.#phase += pace * dt * MathUtils.lerp(5.4, 4.3, MathUtils.clamp((pace - 0.9) / 0.9, 0, 1));
    this.stepped = !fallen && Math.floor(this.#phase / Math.PI) !== was;
    if (shown.struck !== this.#struck) {
      if (!fresh) this.#flinch(shown, fallen);
      this.#struck = shown.struck;
    }
    if (!fallen) {
      // Somebody on the floor stays where they fell, until they get up.
      const high = ground.floor(shown);
      const settle = fresh || mood === 'clamber' ? 1 : 1 - Math.exp(-8 * dt);
      const y = this.root.position.y + (high - this.root.position.y) * settle;
      if (mood === 'rising' && this.#ragdoll) this.#gather(shown, high);
      else this.root.position.set(shown.x, y, shown.z);
      this.root.rotation.y = shown.yaw;
      if (mood !== 'rising') this.#from = null;
    } else if (!this.#ragdoll) {
      if (fresh) {
        this.root.position.set(shown.x, ground.floor(shown), shown.z);
        this.root.rotation.y = shown.yaw;
        this.#apply(held(stanceFor({ ...shown, mood: 'idle', pace: 0 }, this.#phase, seconds, this.#droop)), 1);
      }
      this.#drop(shown, ground);
      // It was like this when you got here.
      if (fresh) for (let i = 0; i < 400 && !this.#ragdoll!.still; i++) this.#ragdoll!.step(1 / 60);
    }

    if (this.#ragdoll) {
      const moving = !this.#ragdoll.still;
      const low = this.#ragdoll.point('chest').y;
      this.#ragdoll.step(dt);
      if (!fresh && low > 0.3 && this.#ragdoll.point('chest').y <= 0.3) this.landed = true;
      if (moving || fresh) this.#follow(this.#ragdoll);
      return;
    }
    const stance = held(stanceFor(shown, this.#phase, seconds, this.#droop));
    if (mood === 'rising') this.#rise(MathUtils.clamp(1 - shown.time / Math.max(shown.span, 0.01), 0, 1), stance);
    else {
      const quick = mood === 'lunge' ? 24 : mood === 'coil' || mood === 'hold' ? 15 : mood === 'recover' || mood === 'stagger' || mood === 'thump' ? 20 : 10;
      this.#apply(stance, fresh ? 1 : 1 - Math.exp(-quick * dt));
    }
    this.#shake(dt);
    if (shown.flat) for (const side of ['L', 'R'] as const) this.#stop(side, shown.flat);
    this.#shade.position.set(0, 0.006, 0);
    this.#shade.scale.set(0.78, 1, 0.78);
    this.#shade.visible = shown.lift < 0.05;
  }

  #apply({ turns, at }: Held, share: number): void {
    for (const [name, bone] of this.#bones) bone.quaternion.slerp(turns.get(name)!, share);
    this.#bones.get('hips')!.position.lerp(at, share);
  }

  /** Keeps a hand from going through something flat, by bending that arm. The hand stays turned the way it was. */
  #stop(side: 'L' | 'R', { x, z, nx, nz }: Flat): void {
    const [arm, fore, hand] = (['arm', 'fore', 'hand'] as const).map((part) => this.#bones.get(`${part}${side}`)!) as [Bone, Bone, Bone];
    const out = new Vector3(nx, 0, nz);
    const off = (p: Vector3) => (p.x - x) * nx + (p.z - z) * nz;
    this.root.updateWorldMatrix(true, true);
    const place = (bone: Bone) => bone.getWorldPosition(new Vector3());
    const turn = (bone: Object3D) => bone.getWorldQuaternion(new Quaternion());
    const [shoulder, elbow, wrist] = [place(arm), place(fore), place(hand)];
    // From the wrist to the ends of the fingers, whichever's furthest in.
    const deep = Math.max(...HAND_ENDS.map(([ax, ay, az, thick]) => thick - off(hand.localToWorld(new Vector3(side === 'L' ? ax : -ax, ay, az)))));
    if (deep <= 0) return;
    const to = wrist.clone().addScaledVector(out, deep);
    const [upper, lower] = [shoulder.distanceTo(elbow), elbow.distanceTo(wrist)];
    const way = to.clone().sub(shoulder);
    const far = MathUtils.clamp(way.length(), Math.abs(upper - lower) + 0.06, upper + lower - 0.002);
    way.normalize();
    const reach = (upper ** 2 + far ** 2 - lower ** 2) / (2 * far);
    const aside = Math.sqrt(Math.max(upper ** 2 - reach ** 2, 0));
    // The elbow goes on pointing the way it was, or down and away from it if that would put it through too.
    const pole = elbow.clone().sub(shoulder);
    const bent = new Vector3();
    for (let i = 0; i < 5; i++) {
      const point = pole.clone().addScaledVector(way, -pole.dot(way)).normalize();
      bent.copy(shoulder).addScaledVector(way, reach).addScaledVector(point, aside);
      if (off(bent) > 0.055) break;
      pole.copy(point).addScaledVector(out, 0.5).add(new Vector3(0, -0.3, 0));
    }
    const end = shoulder.clone().addScaledVector(way, far);
    const swing = (from: Vector3, was: Vector3, now: Vector3) => new Quaternion().setFromUnitVectors(was.clone().sub(from).normalize(), now.clone().normalize());
    const [armTurn, foreTurn, handTurn] = [turn(arm), turn(fore), turn(hand)];
    const newArm = swing(shoulder, elbow, bent.clone().sub(shoulder)).multiply(armTurn);
    const newFore = swing(elbow, wrist, end.sub(bent)).multiply(foreTurn);
    arm.quaternion.copy(turn(arm.parent!).invert().multiply(newArm));
    fore.quaternion.copy(newArm.clone().invert().multiply(newFore));
    hand.quaternion.copy(newFore.clone().invert().multiply(handTurn));
  }

  // Being hit ---------------------------------------------------------------------------

  #local(way: Spot): Spot {
    const [cos, sin] = [Math.cos(this.root.rotation.y), Math.sin(this.root.rotation.y)];
    return { x: way.x * cos - way.z * sin, z: way.x * sin + way.z * cos };
  }

  /** The middle of it, once it's on the floor. */
  get lying(): Vector3 | null {
    if (!this.#ragdoll) return null;
    return this.root.localToWorld(new Vector3().addVectors(this.#ragdoll.point('hips'), this.#ragdoll.point('chest')).multiplyScalar(0.5));
  }

  #flinch({ blow }: Shown, fallen: boolean): void {
    if (!blow) return;
    const { x, z } = this.#local(blow.way);
    const { hard, side, high } = blow;
    if (this.#ragdoll) {
      // Pinned in the middle, and everything else jumps.
      if (fallen && blow.trod) this.#ragdoll.jolt((joint) => (/hips|chest|hip|shoulder/.test(joint) ? new Vector3(side * 0.3, -0.6, 0) : new Vector3(side * (Math.random() - 0.2) * 1.6, (joint === 'head' ? 1.5 : 1.1 + Math.random() * 0.7), (Math.random() - 0.5) * 0.8)).multiplyScalar(hard));
      else if (fallen) this.#ragdoll.jolt((joint) => new Vector3(side * hard, 0.5 * hard, z * 0.4).multiplyScalar(joint === 'head' || joint === 'chest' ? 1.5 : 0.5));
      return;
    }
    this.#trunk.kick(z * 5.5 * hard, side * 6 * hard, -x * 5 * hard + side * 2.5 * hard);
    this.#skull.kick(z * (high ? 9 : 4) * hard, side * (high ? 13 : 4) * hard, side * (high ? 8 : 3) * hard);
  }

  /** Adds what's left of the last knock to however it's standing. */
  #shake(dt: number): void {
    this.#trunk.step(dt);
    this.#skull.step(dt);
    const add = (name: BoneName, { x, y, z }: Vector3, share: number) => this.#bones.get(name)!.quaternion.multiply(new Quaternion().setFromEuler(new Euler(x * share, y * share, z * share)));
    if (this.#trunk.at.lengthSq() > 1e-6) {
      add('spine', this.#trunk.at, 0.5);
      add('chest', this.#trunk.at, 0.5);
    }
    if (this.#skull.at.lengthSq() > 1e-6) {
      add('neck', this.#skull.at, 0.5);
      add('head', this.#skull.at, 0.5);
    }
  }

  // Falling -----------------------------------------------------------------------------

  #drop({ blow, pace, mood, under }: Shown, ground: Ground): void {
    const { root } = this;
    root.updateMatrixWorld(true);
    const points: Partial<Record<Joint, Vector3>> = {};
    for (const joint of JOINTS) {
      const [x, y, z] = PAST[joint] ?? [0, 0, 0];
      points[joint] = root.worldToLocal(this.#bones.get(JOINT_BONES[joint])!.localToWorld(new Vector3(x, y, z)));
    }
    const here = { x: root.position.x, z: root.position.z };
    // The wall it's coming over isn't something to be pushed out of sideways. What's still on it slides down off the sill.
    const blocks = ground.near(here, 2.4).filter((block) => !under || outOf(block, under.x, under.z).away > 0);
    const past = (at: Spot) => (under ? (at.x - under.x) * under.nx + (at.z - under.z) * under.nz - under.half : Infinity);
    const world = new Vector3();
    const level = root.position.y;
    /** How long its legs are any use for holding on by. */
    const hangs = () => ragdoll.age < 0.4;
    const ragdoll: Ragdoll = new Ragdoll({
      floor: (x, z) => {
        root.localToWorld(world.set(x, 0, z));
        return (Math.max(ground.floor(world), past(world) < 0 && hangs() ? level + under!.high : -Infinity) - level) / root.scale.y;
      },
      clear: (at, radius) => {
        root.localToWorld(world.copy(at));
        const short = radius - past(world);
        if (short > 0) {
          const nudge = Math.min(short, hangs() && world.y > level + under!.high ? 0.008 : 0.02);
          world.x += under!.nx * nudge;
          world.z += under!.nz * nudge;
        }
        for (const block of blocks) {
          const { away, nx, nz } = outOf(block, world.x, world.z);
          if (away >= radius) continue;
          world.x += nx * (radius - away);
          world.z += nz * (radius - away);
        }
        root.worldToLocal(world);
        at.x = world.x;
        at.z = world.z;
      },
    });
    const { hard = 0.6, side = 0.3, high = false, way = { x: 0, z: 0 } } = blow ?? {};
    const push = this.#local(way);
    const speed = hard * 2.5;
    // Hit high, the top of it goes and its feet stay. Shoved, it all goes back together.
    const share = (joint: Joint) => (joint === 'head' ? (high ? 1.75 : 1.15) : /chest|shoulder/.test(joint) ? (high ? 1.25 : 1.2) : /elbow|hand/.test(joint) ? 0.9 : /hip/.test(joint) ? 0.62 : /knee/.test(joint) ? 0.3 : 0.06);
    ragdoll.begin(points, (joint) => {
      const s = share(joint) * speed;
      const turn = /L$/.test(joint) ? 1 : /R$/.test(joint) ? -1 : 0;
      const sideways = side * hard * (high ? 1.9 : 0.8) * (joint === 'head' ? 1.5 : /chest|shoulder|elbow|hand/.test(joint) ? 1 : 0.15);
      return new Vector3(push.x * s + sideways, /knee/.test(joint) ? -0.2 : 0.1, push.z * s + (mood === 'dead' ? pace * 0.3 : 0) + turn * side * hard * 1.1);
    });
    this.#ragdoll = ragdoll;
    this.#from = null;
  }

  /** Turns bones to go through where the joints have got to. */
  #follow(ragdoll: Ragdoll): void {
    const pelvis = ragdoll.turned('hip');
    const chest = ragdoll.turned('shoulder');
    const all = new Map<BoneName, Quaternion>([['hips', pelvis], ['spine', pelvis.clone().slerp(chest, 0.5)], ['chest', chest]]);
    const look = new Vector3().subVectors(ragdoll.point('head'), ragdoll.point('chest')).normalize();
    const nod = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), look.applyQuaternion(chest.clone().invert()));
    const limp = new Quaternion().setFromEuler(new Euler(0, this.#droop * 0.5, this.#droop * 0.2));
    all.set('neck', chest.clone().multiply(new Quaternion().slerp(nod, 0.6)));
    all.set('head', chest.clone().multiply(nod).multiply(limp));
    for (const [bone, on, from, to] of LIMBS) {
      const over = all.get(on)!;
      const [a, b] = [REST[bone].at, PAST[to] ? add(REST[JOINT_BONES[to]].at, PAST[to]!) : REST[JOINT_BONES[to]].at];
      const rest = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      const way = new Vector3().subVectors(ragdoll.point(to), ragdoll.point(from)).normalize().applyQuaternion(over.clone().invert());
      all.set(bone, over.clone().multiply(new Quaternion().setFromUnitVectors(rest, way)));
    }
    for (const [name, turn] of all) {
      const on = REST[name].on!;
      const over = on === 'root' ? null : all.get(on)!;
      this.#bones.get(name)!.quaternion.copy(over ? over.clone().invert().multiply(turn) : turn);
    }
    for (const name of ['handL', 'handR', 'footL', 'footR', 'jaw'] as const) this.#bones.get(name)!.quaternion.slerp(LIMP.get(name)!, 0.2);
    const hips = ragdoll.point('hips');
    this.#bones.get('hips')!.position.copy(hips);
    const middle = new Vector3().addVectors(hips, ragdoll.point('chest')).multiplyScalar(0.5);
    this.#shade.visible = middle.y < 0.7;
    this.#shade.position.set(middle.x, 0.006, middle.z);
    this.#shade.scale.set(1.15, 1, 1.15);
  }

  // Getting up --------------------------------------------------------------------------

  /** Takes note of how it's lying, as seen from where it's going to stand. */
  #gather({ x, z, yaw }: Shown, high: number): void {
    const { root } = this;
    const hips = this.#bones.get('hips')!;
    root.updateMatrixWorld(true);
    const at = hips.getWorldPosition(new Vector3());
    const turn = hips.getWorldQuaternion(new Quaternion());
    root.position.set(x, high, z);
    root.rotation.y = yaw;
    root.updateMatrixWorld(true);
    hips.position.copy(root.worldToLocal(at));
    hips.quaternion.copy(root.getWorldQuaternion(new Quaternion()).invert().multiply(turn));
    this.#from = { at: hips.position.clone(), turns: new Map([...this.#bones].map(([name, bone]) => [name, bone.quaternion.clone()])) };
    this.#ragdoll = null;
  }

  #rise(done: number, standing: Held): void {
    const from = this.#from ?? ON_ONE_KNEE;
    const faceUp = new Vector3(0, 0, 1).applyQuaternion(from.turns.get('hips')!).y > 0;
    const keys: readonly (readonly [number, Held])[] = [[0, from], [0.4, LYING[faceUp ? 0 : 1]], [0.7, ON_ONE_KNEE], [1, standing]];
    const next = Math.max(keys.findIndex(([at]) => at > done), 1);
    const [[a, before], [b, after]] = [keys[done >= 1 ? 3 : next - 1]!, keys[done >= 1 ? 3 : next]!];
    const t = MathUtils.smoothstep(done, a, Math.max(b, a + 0.001));
    for (const [name, bone] of this.#bones) bone.quaternion.copy(before.turns.get(name)!).slerp(after.turns.get(name)!, t);
    // Its weight comes up last.
    this.#bones.get('hips')!.position.lerpVectors(before.at, after.at, t ** 1.7);
  }
}

const add = (a: At, b: At): At => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const LIMP = new Map<BoneName, Quaternion>([
  ['handL', new Quaternion().setFromEuler(new Euler(-0.35, 0, 0.1))],
  ['handR', new Quaternion().setFromEuler(new Euler(-0.2, 0, -0.1))],
  ['footL', new Quaternion().setFromEuler(new Euler(0.45, 0, 0.1))],
  ['footR', new Quaternion().setFromEuler(new Euler(0.35, 0, -0.1))],
  ['jaw', new Quaternion().setFromEuler(new Euler(0.22, 0, 0))],
]);
