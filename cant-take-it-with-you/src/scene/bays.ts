/**
 * What furniture that opens is made from. Each piece has bays, which are places with things in them: drawers,
 * pull-out shelves behind doors, or the inside of a case with a lid. Every bay is the same
 * size inside, so they're all searched the same way. A piece stands with its back at z = 0
 * and faces +z, towards whoever is searching it.
 */
import { BufferAttribute, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { dull, Parts, type XYZ } from '../art/build';
import { once, paint, single, speckle } from '../art/paint';
import type { Pile } from '../rummage/pile';
import { between, makeRng } from '../rng';
import { DRAWER } from '../tuning';
/** Somewhere things are kept. */
export type Bay = {
  /** Slides along z. Its middle is the middle of what's inside. */
  readonly group: Group;
  readonly x: number;
  /** Height of the inside bottom, above the floor. */
  readonly floor: number;
  /** Where its middle sits along z when it's in, and how far it comes out. */
  readonly shut: number;
  readonly travel: number;
  /** How far the furniture round it sticks out past a drawer's own edges, and how high its rim is above the bottom. */
  readonly rim: { readonly side: number; readonly front: number; readonly up: number };
  /** The part of the front you'd tap to open it. */
  readonly face: { readonly x: number; readonly y: number; readonly wide: number; readonly tall: number };
  /** Repaints the shade on the bottom to match what's lying in it. */
  shade(pile: Pile): void;
};

/** A door or a lid. `reach` is how far its far edge is from its hinge. */
export type Leaf = { readonly pivot: Group; readonly axis: 'x' | 'y'; readonly open: number; readonly reach: number };

/** Whether it opens upwards, and so whether anything on top of it is in the way. */
export const hasLid = ({ leaves }: Unit): boolean => leaves.some(({ axis }) => axis === 'x');

export type Unit = {
  readonly group: Group;
  readonly bays: readonly Bay[];
  readonly leaves: readonly Leaf[];
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  /** What to say while choosing. */
  readonly words: string;
  /** The corners of each solid part of it, if it isn't just a box. */
  readonly hulls?: readonly (readonly XYZ[])[];
  /** Whatever else happens as it opens, from 0 to 1. */
  readonly opens?: (share: number) => void;
  /** Something on the front of it that lights up. */
  readonly lights?: (on: boolean) => void;
};

export const SIDE = 0.022;
export const FRONT = 0.02;
export const PANEL = 0.01;
export const { width: W, depth: D, height: H } = DRAWER;
/** The narrowest a unit can be with a bay in it, side to side. */
export const BAY_WIDE = W + (PANEL + SIDE) * 2 + 0.008;
export const TRAVEL = D + 0.012;

/** One board per face, for pieces whose UVs run from 0 to 1. */
export function grain(kind: string, seed: number, base: string, dark: string) {
  return once(`grain-${kind}`, () => {
    const rng = makeRng(seed);
    const coated = kind === 'painted';
    return single(
      paint(1024, 512, (ctx) => {
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, 1024, 512);
        for (let i = 0; i < 210; i++) {
          const y = rng() * 512;
          const swing = between(rng, 2, 16);
          const phase = rng() * 6.3;
          const pace = between(rng, 0.002, 0.006);
          const strength = between(rng, 0.05, 0.22) * (coated ? 0.35 : 1);
          ctx.strokeStyle = rng() < 0.78 ? `rgba(${dark},${strength})` : 'rgba(255,214,160,0.07)';
          ctx.lineWidth = between(rng, 0.6, 3.4);
          ctx.beginPath();
          for (let x = 0; x <= 1024; x += 24) ctx.lineTo(x, y + Math.sin(x * pace + phase) * swing);
          ctx.stroke();
        }
        speckle(ctx, rng, 7000, 0.09);
      }),
    );
  });
}

export const pine = () => grain('pale', 167, '#b39468', '92,62,34');

type Inside = {
  readonly x?: number;
  readonly floor: number;
  readonly shut: number;
  readonly travel?: number;
  /** What it's lined with, and what its sides are made of if that's different. */
  readonly lining: MeshStandardMaterial;
  readonly sides?: MeshStandardMaterial;
  readonly face?: Partial<Bay['face']>;
  readonly rim?: Bay['rim'];
  /** Behind a door or under a lid, so there's no need to draw it until that's open. */
  readonly hidden?: boolean;
  /** Just a place to stand things, with no sides of its own. */
  readonly bare?: boolean;
  /** Anything else that moves with it, such as its front. Built around its own middle, at floor level. */
  readonly more?: (parts: Parts, group: Group) => void;
};

const FLUSH = { side: 0, front: 0, up: H };

/** The box itself: four sides, a bottom, and whatever's on the front. */
export function bay({ x = 0, floor, shut, travel = TRAVEL, lining, sides = lining, face = {}, rim = FLUSH, hidden = false, bare = false, more }: Inside): Bay {
  const group = new Group();
  const parts = new Parts();
  const wall = H - 0.012;
  if (!bare) {
    for (const side of [-1, 1]) parts.box([PANEL, wall, D + PANEL], sides, [side * (W / 2 + PANEL / 2), floor + wall / 2, 0]);
    parts.box([W + PANEL * 2, H - 0.03, PANEL], sides, [0, floor + (H - 0.03) / 2, -D / 2 - PANEL / 2]);
    parts.box([W + PANEL * 2, PANEL * 0.8, D], sides, [0, floor - PANEL * 0.65, 0]);
  }
  more?.(parts, group);

  // The bottom is its own mesh, so the pile can darken it.
  const geometry = new PlaneGeometry(W, D, 40, 30);
  geometry.rotateX(-Math.PI / 2);
  const shades = new BufferAttribute(new Float32Array(geometry.getAttribute('position').count * 3).fill(1), 3);
  geometry.setAttribute('color', shades);
  const base = lining.clone();
  base.vertexColors = true;
  const bottom = new Mesh(geometry, base);
  bottom.position.y = floor;
  bottom.receiveShadow = true;
  // Nobody sees in while it's shut, so the one-piece version leaves it out.
  bottom.userData.inside = true;
  group.add(parts.build(), bottom);
  group.position.set(x, 0, shut);
  group.userData.inside = hidden;
  return {
    group,
    x,
    floor,
    shut,
    travel,
    rim,
    face: { x, y: floor + H / 2, wide: W, tall: H, ...face },
    shade(pile) {
      const p = geometry.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const light = pile.light(p.getX(k), 0, p.getZ(k));
        shades.setXYZ(k, light, light, light);
      }
      shades.needsUpdate = true;
    },
  };
}

/** A shelf that pulls out, with a scoop in its front to pull it by. */
export function shelfBay(at: Pick<Inside, 'x' | 'floor' | 'shut'>, board: MeshStandardMaterial): Bay {
  return bay({
    ...at,
    lining: board,
    hidden: true,
    more: (parts) => {
      const z = D / 2 + PANEL / 2;
      parts.box([W + PANEL * 2, H * 0.42, PANEL], board, [0, at.floor + H * 0.21, z]);
      for (const side of [-1, 1]) parts.box([W * 0.38, H * 0.36, PANEL], board, [side * (W / 2 + PANEL - W * 0.19), at.floor + H * 0.6, z]);
    },
  });
}

/** Shades and highlights for something painted, without a texture. */
export const painted = (colour: string) => new MeshStandardMaterial({ color: colour, roughness: 0.42 });

/** A door hung on one side. `hinge` is which side, as you face it. */
export function door(group: Group, hinge: -1 | 1, edge: number, z: number, build: (parts: Parts) => void, paired = true, open = 1.95): Leaf {
  const pivot = new Group();
  pivot.position.set(edge, 0, z);
  const parts = new Parts();
  build(parts);
  const leaf = parts.build();
  // Built where it hangs when it's shut.
  leaf.position.set(-edge, 0, -z);
  pivot.add(leaf);
  group.add(pivot);
  return { pivot, axis: 'y', open: hinge * open, reach: Math.abs(edge) * (paired ? 1 : 2) };
}

export function lid(group: Group, y: number, z: number, build: (parts: Parts) => void, open = -1.85): Leaf {
  const pivot = new Group();
  pivot.position.set(0, y, z);
  const parts = new Parts();
  build(parts);
  const leaf = parts.build();
  leaf.position.set(0, -y, -z);
  pivot.add(leaf);
  group.add(pivot);
  return { pivot, axis: 'x', open, reach: 0 };
}

/** Moves doors and lids: 0 is shut, 1 wide open. `limits` is the furthest each can go here, in radians. */
export function swing({ leaves, opens }: Unit, share: number, limits: readonly number[]): void {
  opens?.(share);
  leaves.forEach(({ pivot, axis, open }, i) => {
    pivot.rotation[axis] = Math.sign(open) * Math.min(Math.abs(open), limits[i] ?? Infinity) * share;
  });
}

/** Whether a bay is behind a door, or under a lid. */
export const behind = ({ group }: Bay): boolean => group.userData.inside === true;

/** How far open a door is that somebody didn't bother to shut: never far enough to walk into. */
const LEFT_OUT = 0.2;
export const ajarOf = ({ bays, leaves }: Unit, ajar: readonly number[]): number => {
  const [leaf] = leaves;
  return leaf && bays.some((bay, i) => behind(bay) && ajar[i]) ? Math.asin(Math.min(LEFT_OUT / leaf.reach, 0.7)) / Math.abs(leaf.open) : 0;
};

/** Turned knobs, a pair to a drawer. */
export function knobs(parts: Parts, material: MeshStandardMaterial, y: number, z: number, apart: number) {
  for (const side of [-1, 1]) {
    parts.turned(
      [
        [0, 0.034],
        [0.012, 0.033],
        [0.0175, 0.027],
        [0.0165, 0.02],
        [0.009, 0.013],
        [0.0085, 0.005],
        [0.0125, 0],
      ].map(([r, h]) => [r!, h!] as const),
      material,
      [side * apart, y, z],
      [Math.PI / 2, 0, 0],
    );
  }
}

/** The inside of a cupboard: a dark back and pale sides, with the front left open. */
export function carcase(group: Group, size: XYZ, from: number, skin: MeshStandardMaterial, z = 0, topped = true): Parts {
  const [w, h, d] = size;
  const parts = new Parts();
  const inside = dull('#5b5244', 1);
  for (const side of [-1, 1]) {
    parts.box([SIDE * 0.8, h, d], skin, [side * (w / 2 - SIDE * 0.4), from + h / 2, z + d / 2]);
  }
  if (topped) parts.box([w, SIDE * 0.8, d], skin, [0, from + h - SIDE * 0.4, z + d / 2]);
  parts.box([w, SIDE * 0.8, d], skin, [0, from + SIDE * 0.4, z + d / 2]);
  parts.box([w - 0.01, h - 0.01, 0.008], inside, [0, from + h / 2, z + 0.006]);
  group.add(parts.build());
  return parts;
}
