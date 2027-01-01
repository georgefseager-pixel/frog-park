/**
 * What's left of the neighbours. One smooth skin over a handful of bones, built and moved in code.
 * They wear what they had on that day. No gore: they're grey, unwashed and not looking after themselves.
 */
import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Skeleton,
  SkinnedMesh,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { between, makeRng, type Rng } from '../rng';
import { contactShadow } from '../scene/textures';
import { ZOMBIES } from '../tuning';
import { clothesFor, FACE, PARTS, PEOPLE, SHEET, TORSO, YOU, type PartName, type Person } from './clothes';
import type { Mood } from './mind';

export const BONES = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'] as const;
export type BoneName = (typeof BONES)[number];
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
  ball(at: At, bone: BoneName, sides: number, down: number, shape: (x: number, y: number, z: number) => At, place: (out: At, x: number, y: number, z: number, across: number) => Place, shade: (x: number, y: number, z: number) => number = () => 1): this {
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
        bones.push(BONES.indexOf(bone), 0, 0, 0);
        weights.push(1, 0, 0, 0);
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

/** Arms that come off the shoulder, with the cuffs pushed about, and hands. The right one can be closed round something. */
function addArms(skin: Skin, wide: number, fist = false): void {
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
    skin.loft(sleeve, 14, ([, y], across) => ['sleeve', across, (1.42 - y) / 0.52]);
    const skinAt = ([, y, z]: At, across: number): Place => ['skin', across, clamp((1 - y) * 2.2 + z, 0, 1)];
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

function bodyOf(look: Person, rng: Rng): BufferGeometry {
  const skin = new Skin();
  const { wide } = look;

  for (const side of [1, -1]) {
    const [leg, shin, foot] = side > 0 ? (['legL', 'shinL', 'footL'] as const) : (['legR', 'shinR', 'footR'] as const);
    const thin = look.gown ? 0.72 : 1;
    const ankle = look.gown ? [0.033, 0.037] : [0.06, 0.07];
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
      { at: [side * 0.105, 0.055, -0.006], x: ankle[0]! * (look.gown ? 0.9 : 1.1), z: ankle[1]! * (look.gown ? 0.9 : 1.12), bones: mix(shin, foot, 0.35) },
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
    30,
    faceShape,
    ([x, y], _x, _y, z, across) => (z > -0.12 ? ['face', 0.5 + x / FACE.across / HEAD_SIZE / 2, 0.5 - y / FACE.up / HEAD_SIZE / 2] : ['skin', across, 0.5 - y * 3]),
    (_, y, z) => (y < -0.72 ? 0.7 : z < -0.1 ? 0.85 : 1),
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

const shapes = new Map<number, BufferGeometry>();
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

const yours = new Map<boolean, BufferGeometry>();
/** Your own arms, hanging where they'd be if you were standing at 0, 0 facing along z. `fist` closes the right hand. */
export function yourArms(fist: boolean): { readonly mesh: SkinnedMesh; readonly bones: Map<BoneName, Bone> } {
  let shape = yours.get(fist);
  if (!shape) {
    const skin = new Skin();
    addArms(skin, 1, fist);
    yours.set(fist, (shape = skin.build()));
  }
  return boned(shape, YOU);
}
let blob: MeshBasicMaterial | null = null;
const spotOnFloor = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

type Turn = [x: number, y: number, z: number];
type Stance = Partial<Record<BoneName, Turn>> & { lift?: number; lean?: number; back?: number };

/** How one is standing, from what it's doing. Angles in radians. Turning about x tips forwards. */
function stanceFor(mood: Mood, time: number, phase: number, pace: number, seconds: number, hunting: boolean, droop: number): Stance {
  const go = Math.min(pace / 0.9, 1);
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  // One leg does most of the work, and the other gets dragged along.
  const legL = -s * 0.44 * go;
  const legR = s * 0.3 * go;
  const breath = Math.sin(seconds * 1.3 + droop * 9);
  const sway = Math.sin(seconds * 0.55 + droop * 4);
  const stance: Stance = {
    hips: [0.02, s * 0.09 * go, c * 0.055 * go + sway * 0.015],
    spine: [0.15 + go * 0.05 + breath * 0.008, -s * 0.06 * go, -c * 0.05 * go + droop * 0.05],
    chest: [0.2 + breath * 0.012, -s * 0.07 * go, -c * 0.03 * go - sway * 0.02],
    neck: [0.24, 0, droop * 0.14],
    head: [-0.02 + sway * 0.03, sway * 0.12, droop * 0.24 + c * 0.03 * go],
    armL: [-0.16 + s * 0.2 * go, 0, 0.03],
    foreL: [-0.34 - Math.max(0, s) * 0.12 * go, 0, 0.02],
    handL: [-0.12, 0, 0.05],
    armR: [-0.12 - s * 0.14 * go, 0, -0.04],
    foreR: [-0.18, 0, -0.02],
    handR: [-0.2, 0, -0.05],
    legL: [legL, 0, 0.015],
    shinL: [Math.max(0, c) * 0.62 * go + 0.04, 0, 0],
    footL: [-legL * 0.5 - Math.max(0, c) * 0.1 * go, 0, 0],
    legR: [legR, -0.16, -0.02],
    shinR: [Math.max(0, -c) * 0.3 * go + 0.03, 0, 0],
    footR: [-legR * 0.35, 0, 0],
    lift: Math.abs(c) * 0.018 * go,
  };
  const arms = (upL: number, upR: number, bend: number) => {
    stance.armL = [upL, 0, -0.06];
    stance.armR = [upR, 0, 0.06];
    stance.foreL = [bend, 0, 0];
    stance.foreR = [bend * 0.8, 0, 0];
    stance.handL = [0.35, 0, 0];
    stance.handR = [0.3, 0, 0];
  };
  const reachUp = Math.sin(seconds * 2.1 + droop * 5) * 0.07;
  if (mood === 'chase' || mood === 'recover' || (mood === 'thump' && hunting)) {
    arms(-1.02 + reachUp, -0.78 - reachUp, -0.5);
    stance.neck = [0.3, 0, droop * 0.1];
    stance.head = [-0.42, sway * 0.08, droop * 0.2];
    stance.chest = [0.26, -s * 0.07 * go, -c * 0.03 * go];
  }
  if (mood === 'startled' || mood === 'looking') {
    stance.head = [-0.22, Math.sin(seconds * 1.7) * 0.42, droop * 0.2];
    stance.neck = [0, Math.sin(seconds * 1.7 - 0.3) * 0.2, 0];
  }
  if (mood === 'thump') {
    // `time` counts down to the next blow.
    const near = MathUtils.clamp(time / ZOMBIES.thumpEvery, 0, 1);
    const swing = near < 0.3 ? near / 0.3 : near > 0.85 ? (near - 0.85) / 0.15 : 1;
    arms(-1.25 - swing * 0.75, hunting ? -1.5 : -0.3, -0.55 - swing * 0.5);
    stance.spine = [0.16 - swing * 0.1, swing * 0.12, 0];
  }
  if (mood === 'windup') {
    // Arms go up and back, and stay there long enough to be seen.
    const t = MathUtils.smoothstep(1 - MathUtils.clamp(time / ZOMBIES.windUp, 0, 1), 0, 0.55);
    arms(-1 - t * 1.35, -0.8 - t * 1.3, -0.5 - t * 0.55);
    stance.spine = [0.1 - t * 0.28, 0, 0];
    stance.chest = [0.13 - t * 0.26, 0, 0];
    stance.neck = [0.2, 0, 0];
    stance.head = [-0.3 - t * 0.1, 0, droop * 0.15];
  }
  if (mood === 'recover') {
    const since = ZOMBIES.recover - time;
    const t = since < 0.16 ? since / 0.16 : Math.max(0, 1 - (since - 0.3) / 0.7);
    arms(-0.85 + t * 0.35, -0.7 + t * 0.3, -0.35);
    stance.spine = [0.14 + t * 0.38, 0, 0];
    stance.chest = [0.2 + t * 0.26, 0, 0];
  }
  if (mood === 'stagger') {
    const t = MathUtils.clamp(time / 1.1, 0, 1);
    arms(-0.35 - t * 0.5, -0.2 - t * 0.6, -0.3);
    stance.armL![2] = 0.35 * t;
    stance.armR![2] = -0.4 * t;
    stance.spine = [0.1 - t * 0.42, t * 0.16, 0.06 * t];
    stance.chest = [0.1 - t * 0.28, 0, 0];
    stance.head = [0.1 - t * 0.35, t * 0.3, 0];
    stance.legR = [0.28 * t, 0, -0.05];
  }
  if (mood === 'down') {
    return {
      hips: [0, 0, 0.02], spine: [0.02, 0.05, 0], chest: [0.02, 0.06, 0], neck: [0.03, 0.2, 0], head: [0.02, 0.55 * Math.sign(droop || 1), 0.05],
      armL: [-0.12, 0, 0.75], foreL: [-0.35, 0, 0.15], handL: [-0.25, 0, 0], armR: [0.02, 0, -0.5], foreR: [-0.2, 0, -0.35], handR: [-0.3, 0, 0],
      legL: [-0.1, 0.25, 0.14], shinL: [0.24, 0, 0], footL: [0.35, 0, 0], legR: [0.02, -0.3, -0.12], shinR: [0.05, 0, 0], footR: [0.45, 0, 0],
      back: 1,
    };
  }
  return stance;
}

export class Figure {
  readonly root = new Group();
  readonly #tilt = new Group();
  readonly #bones: Map<BoneName, Bone>;
  readonly #shade: Mesh;
  /** Its own way of holding itself, from -1 to 1. */
  readonly #droop: number;
  #phase = 0;
  #back = 0;
  #speed = 0;
  #new = true;
  /** Whether it has just put a foot down. */
  stepped = false;

  constructor(readonly look: number) {
    const which = look % YOU;
    const person = PEOPLE[which]!;
    let shape = shapes.get(which);
    if (!shape) shapes.set(which, (shape = bodyOf(person, makeRng(900 + which * 17))));
    blob ??= new MeshBasicMaterial({ map: contactShadow(), transparent: true, opacity: 0.6, depthWrite: false });
    const { mesh, bones } = boned(shape, which);
    this.#bones = bones;
    this.#tilt.add(mesh);
    this.#shade = new Mesh(spotOnFloor, blob);
    this.#shade.renderOrder = 1;
    this.root.add(this.#tilt, this.#shade);
    this.root.scale.set(person.tall * (0.6 + person.wide * 0.4), person.tall, person.tall * (0.6 + person.wide * 0.4));
    this.#droop = ((which * 7919) % 13) / 6.5 - 1;
    this.#phase = which * 1.7;
  }

  /** Moves it along. `seconds` is any clock that keeps going. */
  step(dt: number, seconds: number, mood: Mood, time: number, pace: number, hunting: boolean): void {
    const was = Math.floor(this.#phase / Math.PI);
    this.#phase += pace * dt * 5.4;
    this.stepped = Math.floor(this.#phase / Math.PI) !== was;
    const stance = stanceFor(mood, time, this.#phase, pace, seconds, hunting, this.#droop);
    const quick = mood === 'recover' || mood === 'stagger' || mood === 'thump' ? 20 : mood === 'windup' ? 13 : mood === 'down' ? 5 : 9;
    const share = this.#new ? 1 : 1 - Math.exp(-quick * dt);
    for (const [name, bone] of this.#bones) {
      const [x, y, z] = stance[name] ?? [0, 0, 0];
      const { rotation } = bone;
      rotation.set(rotation.x + (x - rotation.x) * share, rotation.y + (y - rotation.y) * share, rotation.z + (z - rotation.z) * share);
    }
    // Going over: slowly at first, like anything that tall, and then all at once.
    if (stance.back) {
      if (this.#new && time > 2) this.#back = 1;
      this.#speed += (0.8 + this.#back * 9) * dt;
      this.#back = Math.min(1, this.#back + this.#speed * dt);
    } else this.#back = this.#speed = 0;
    this.#new = false;
    this.#tilt.rotation.x = (-Math.PI / 2) * this.#back;
    this.#tilt.position.set(0, (stance.lift ?? 0) + this.#back * 0.115, this.#back * 0.35);
    const long = MathUtils.lerp(0.78, 1.9, this.#back);
    this.#shade.scale.set(0.78 + this.#back * 0.25, 1, long);
    this.#shade.position.set(0, 0.006, -this.#back * 0.55);
  }
}
