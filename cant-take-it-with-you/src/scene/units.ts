/**
 * Furniture that opens. Each piece has bays, which are places with things in them: drawers,
 * pull-out shelves behind doors, or the inside of a case with a lid. Every bay is the same
 * size inside, so they're all searched the same way. A piece stands with its back at z = 0
 * and faces +z, towards whoever is searching it.
 */
import { BoxGeometry, BufferAttribute, type BufferGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { BOOT, CARS, type CarPaint, type CarStyle, LUMPS } from '../house/plan';
import { dull, Parts, shiny, type XYZ } from '../art/build';
import { once, paint, single, speckle } from '../art/paint';
import { plank, wood } from '../art/surfaces';
import type { Pile } from '../rummage/pile';
import { between, makeRng } from '../rng';
import { DRAWER } from '../tuning';
import { bagParts, type BagKey } from './bags';
import { carShape } from './carbody';
import { paintFor, skinOf, tinted } from './cars';
import { along, type Flat, laid, line } from './coachwork';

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
};

const SIDE = 0.022;
const FRONT = 0.02;
const PANEL = 0.01;
const LEGS = 0.085;
const GAP = 0.018;
const { width: W, depth: D, height: H } = DRAWER;
/** The narrowest a unit can be with a bay in it, side to side. */
const BAY_WIDE = W + (PANEL + SIDE) * 2 + 0.008;
const TRAVEL = D + 0.012;

const CHEST = {
  width: BAY_WIDE,
  depth: D + 0.04,
  /** From one drawer to the next. */
  pitch: H + PANEL + GAP + 0.018,
};
const chestHeight = (drawers: number) => LEGS + CHEST.pitch * drawers + GAP + 0.03;

/** One board per face, for pieces whose UVs run from 0 to 1. */
function grain(kind: string, seed: number, base: string, dark: string) {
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

const pine = () => grain('pale', 167, '#b39468', '92,62,34');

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
function bay({ x = 0, floor, shut, travel = TRAVEL, lining, sides = lining, face = {}, rim = FLUSH, hidden = false, bare = false, more }: Inside): Bay {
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
function shelfBay(at: Pick<Inside, 'x' | 'floor' | 'shut'>, board: MeshStandardMaterial): Bay {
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
const painted = (colour: string) => new MeshStandardMaterial({ color: colour, roughness: 0.42 });

/** A door hung on one side. `hinge` is which side, as you face it. */
function door(group: Group, hinge: -1 | 1, edge: number, z: number, build: (parts: Parts) => void, paired = true, open = 1.95): Leaf {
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

function lid(group: Group, y: number, z: number, build: (parts: Parts) => void, open = -1.85): Leaf {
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
function knobs(parts: Parts, material: MeshStandardMaterial, y: number, z: number, apart: number) {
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

// The pieces ----------------------------------------------------------------------------

export function chest(count: number, look = 'oak'): Unit {
  const outer = look === 'painted' ? grain('painted', 171, '#7f8f86', '58,70,62') : grain('oak', 163, '#7a573d', '44,25,13');
  const oak = new MeshStandardMaterial({ map: outer, roughness: 0.5 });
  const pale = new MeshStandardMaterial({ map: pine(), roughness: 0.85 });
  const dark = new MeshStandardMaterial({ color: '#1d130c', roughness: 1 });
  const { width, depth, pitch } = CHEST;
  const height = chestHeight(count);
  const group = new Group();

  const carcass = new Parts();
  carcass.box([width + 0.03, 0.024, depth + 0.03], oak, [0, height - 0.012, depth / 2 + 0.006]);
  carcass.box([width + 0.012, 0.012, depth + 0.014], oak, [0, height - 0.03, depth / 2 + 0.004]);
  for (const side of [-1, 1]) {
    carcass.box([SIDE, height - LEGS - 0.03, depth], oak, [side * (width / 2 - SIDE / 2), LEGS + (height - LEGS - 0.03) / 2, depth / 2], [0, 0, 0]);
    for (const z of [0.03, depth - 0.022]) carcass.box([0.04, LEGS, 0.04], oak, [side * (width / 2 - 0.02), LEGS / 2, z]);
  }
  for (let i = 0; i <= count; i++) {
    carcass.box([width - SIDE * 2, GAP, 0.03], oak, [0, LEGS + i * pitch + GAP / 2, depth - 0.016]);
  }
  carcass.box([width - SIDE * 2, height - LEGS - 0.03, 0.008], dark, [0, LEGS + (height - LEGS - 0.03) / 2, 0.004]);
  carcass.box([width - SIDE * 2, 0.006, depth - 0.03], dark, [0, LEGS + 0.006, depth / 2 - 0.014]);
  group.add(carcass.build());

  const bays = Array.from({ length: count }, (_, i): Bay => {
    // Counted from the top, as you'd say it.
    const base = LEGS + (count - 1 - i) * pitch + GAP + 0.004;
    const tall = pitch - GAP - 0.006;
    return bay({
      floor: base + PANEL,
      shut: depth - FRONT - D / 2 + 0.004,
      lining: pale,
      face: { y: base + tall / 2, wide: width, tall },
      more: (parts, drawer) => {
        const front = new Mesh(new BoxGeometry(width - SIDE * 2 - 0.006, tall, FRONT), oak);
        front.position.set(0, base + tall / 2 - 0.002, D / 2 + FRONT / 2);
        front.castShadow = front.receiveShadow = true;
        const uv = front.geometry.getAttribute('uv');
        // Each front is cut from a different bit of the board.
        for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * 0.3 + i * 0.31);
        drawer.add(front);
        knobs(parts, oak, base + tall / 2, D / 2 + FRONT, W * 0.29);
      },
    });
  });
  for (const { group: drawer } of bays) group.add(drawer);
  return { group, bays, leaves: [], width, height, depth, words: 'Tap a drawer' };
}

export const KITCHEN = { width: 0.68, pitch: 0.6875, depth: 0.58, height: 0.864, plinth: 0.09 };
const KITCHENS: Record<string, { unit: string; front: string }> = {
  sage: { unit: '#a9ab96', front: '#b6b8a3' },
  cream: { unit: '#c9bfa4', front: '#d6cdb4' },
};

/** The inside of a cupboard: a dark back and pale sides, with the front left open. */
function carcase(group: Group, size: XYZ, from: number, skin: MeshStandardMaterial, z = 0, topped = true): Parts {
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

/** What people put under things that drip. */
const liningPaper = () =>
  dull(
    '#ffffff',
    0.95,
    once('lining-paper', () => {
      const rng = makeRng(233);
      return single(
        paint(768, 563, (ctx) => {
          ctx.fillStyle = '#cdbf9c';
          ctx.fillRect(0, 0, 768, 563);
          for (let x = 0; x < 768; x += 48) {
            for (let y = 0; y < 563; y += 48) {
              ctx.fillStyle = (x + y) % 96 ? 'rgba(122,142,110,0.55)' : 'rgba(168,92,66,0.5)';
              ctx.beginPath();
              ctx.arc(x + 24, y + 24, 6.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // Rings where bottles have stood.
          for (let i = 0; i < 7; i++) {
            ctx.strokeStyle = `rgba(96,74,42,${between(rng, 0.12, 0.3)})`;
            ctx.lineWidth = between(rng, 2, 5);
            ctx.beginPath();
            ctx.arc(between(rng, 60, 700), between(rng, 60, 500), between(rng, 38, 58), rng() * 6, rng() * 6 + 4);
            ctx.stroke();
          }
          speckle(ctx, rng, 6000, 0.1);
        }),
      );
    }),
  );

/** Fitted units, a drawer bank or a cupboard, with the worktop left to the house. */
export function kitchenUnit(kind: 'drawers' | 'cupboard' | 'sink', look = 'sage'): Unit {
  const { width, depth, height, plinth } = KITCHEN;
  const { unit, front } = KITCHENS[look] ?? KITCHENS.sage!;
  const skin = painted(unit);
  const paintwork = painted(front);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const white = new MeshStandardMaterial({ map: pine(), color: '#efe9dc', roughness: 0.8 });
  const group = new Group();
  const body = depth - 0.022;
  // A sink hangs down through the top of its cupboard.
  carcase(group, [width, height - plinth, body], plinth, skin, 0, kind !== 'sink');
  const kick = new Parts();
  kick.box([width, plinth, 0.02], dull('#2b2723'), [0, plinth / 2, depth - 0.07]);
  group.add(kick.build());
  const shut = body - D / 2 - 0.012;
  if (kind === 'drawers') {
    const tall = (height - plinth) / 3;
    const bays = [2, 1, 0].map((i): Bay => {
      const base = plinth + i * tall;
      return bay({
        floor: base + 0.035,
        shut,
        lining: white,
        face: { y: base + tall / 2, wide: width, tall },
        more: (parts) => {
          const z = body - shut + 0.01;
          parts.box([width - 0.006, tall - 0.008, 0.02], paintwork, [0, base + tall / 2, z]);
          parts.box([0.11, 0.014, 0.022], steel, [0, base + tall / 2 + 0.03, z + 0.02]);
        },
      });
    });
    for (const { group: drawer } of bays) group.add(drawer);
    return { group, bays, leaves: [], width, height, depth, words: 'Tap a drawer' };
  }
  const floors = [plinth + 0.42, plinth + 0.05];
  // Under a sink there's only the floor of the cupboard, lined with paper, in front of the waste pipe.
  const bays =
    kind === 'sink'
      ? [bay({ floor: plinth + 0.0225, shut: body - D / 2 - 0.02, travel: 0, lining: liningPaper(), hidden: true, bare: true, rim: { side: 0.03, front: 0.02, up: 0.02 } })]
      : floors.map((floor) => shelfBay({ floor, shut }, white));
  if (kind === 'sink') {
    const pipe = new Parts();
    const plastic = dull('#cfc8b6', 0.6);
    const back = new Parts();
    back.box([width - SIDE * 1.6, 0.004, body - 0.012], dull('#8d8672', 1), [0, plinth + 0.0197, body / 2 + 0.005]);
    pipe.rod(0.019, 0.42, plastic, [0.1, plinth + 0.37, 0.055], undefined, 14);
    pipe.rod(0.027, 0.05, plastic, [0.1, plinth + 0.2, 0.055], undefined, 14);
    pipe.rod(0.017, 0.2, plastic, [0, plinth + 0.17, 0.055], [0, 0, Math.PI / 2], 12);
    pipe.rod(0.017, 0.15, plastic, [-0.1, plinth + 0.095, 0.055], undefined, 12);
    const tails = new Group();
    tails.add(pipe.build(), back.build());
    tails.userData.inside = true;
    group.add(tails);
  }
  for (const { group: shelf } of bays) group.add(shelf);
  const leaves = ([-1, 1] as const).map((side) =>
    door(group, side, side * (width / 2 - 0.003), body, (parts) => {
      const wide = width / 2 - 0.006;
      parts.box([wide, height - plinth - 0.008, 0.02], paintwork, [side * (width / 4), plinth + (height - plinth) / 2, body + 0.01]);
      parts.box([0.022, 0.09, 0.014], steel, [side * 0.045, height - 0.13, body + 0.028]);
    }),
  );
  return { group, bays, leaves, width, height, depth, words: 'Tap a shelf' };
}

/** A tall cupboard for food, beside the worktop. */
export function larder(look = 'sage'): Unit {
  const { width, depth, plinth } = KITCHEN;
  const height = 2.02;
  const { unit, front } = KITCHENS[look] ?? KITCHENS.sage!;
  const skin = painted(unit);
  const paintwork = painted(front);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const white = new MeshStandardMaterial({ map: pine(), color: '#efe9dc', roughness: 0.8 });
  const group = new Group();
  const body = depth - 0.022;
  carcase(group, [width, height - plinth, body], plinth, skin);
  const kick = new Parts();
  kick.box([width, plinth, 0.02], dull('#2b2723'), [0, plinth / 2, depth - 0.07]);
  group.add(kick.build());
  const shut = body - D / 2 - 0.012;
  const bays = [1.62, 1.24, 0.86, 0.48, 0.14].map((floor) => shelfBay({ floor, shut }, white));
  for (const { group: shelf } of bays) group.add(shelf);
  const leaves = ([-1, 1] as const).map((side) =>
    door(group, side, side * (width / 2 - 0.003), body, (parts) => {
      const wide = width / 2 - 0.006;
      parts.box([wide, height - plinth - 0.008, 0.02], paintwork, [side * (width / 4), plinth + (height - plinth) / 2, body + 0.01]);
      parts.box([0.022, 0.16, 0.014], steel, [side * 0.045, 1.08, body + 0.028]);
    }),
  );
  return { group, bays, leaves, width, height, depth, words: 'Tap a shelf' };
}

/** Room to hang things on the left, shelves on the right, and a deep drawer along the bottom. */
export function wardrobe(): Unit {
  const board = wood('walnut');
  const brass = shiny('#9a7f49', 0.36, 0.8, 0.8);
  const pale = new MeshStandardMaterial({ map: pine(), roughness: 0.85 });
  const [width, depth, height] = [0.92, 0.5, 1.88];
  const group = new Group();
  const [foot, split, top] = [0.12, 0.42, 1.76];
  const parts = new Parts();
  for (const side of [-1, 1]) plank(parts, [SIDE, top - foot, depth], board, [side * (width / 2 - SIDE / 2), (top + foot) / 2, depth / 2]);
  for (const y of [foot + 0.01, split, top - 0.01]) plank(parts, [width - SIDE * 2, 0.02, depth - 0.004], board, [0, y, depth / 2]);
  plank(parts, [width - 0.01, top - foot - 0.006, 0.006], dull('#3a291e'), [0, (top + foot) / 2, 0.0065]);
  // The upright between the hanging space and the shelves.
  const upright = width / 2 - SIDE - W - PANEL * 2 - 0.024;
  plank(parts, [0.016, top - split, depth - 0.02], board, [upright, (top + split) / 2, depth / 2 - 0.01]);
  parts.rod(0.011, upright + width / 2 - SIDE, brass, [(upright - width / 2 + SIDE) / 2, top - 0.1, depth / 2], [0, 0, Math.PI / 2], 10);
  plank(parts, [width + 0.03, 0.1, depth + 0.02], board, [0, 0.1, depth / 2 + 0.004]);
  plank(parts, [width + 0.03, 0.03, depth + 0.03], board, [0, 1.77, depth / 2 + 0.006]);
  plank(parts, [width + 0.06, 0.03, depth + 0.05], board, [0, 1.8, depth / 2 + 0.01]);
  plank(parts, [width * 0.7, 0.06, 0.03], board, [0, 1.84, depth - 0.02]);
  for (const side of [-1, 1]) for (const z of [0.04, depth - 0.03]) plank(parts, [0.05, 0.05, 0.05], board, [side * (width / 2 - 0.03), 0.025, z]);
  group.add(parts.build());

  const shut = depth - FRONT - D / 2 + 0.004;
  const middle = upright + 0.008 + W / 2 + PANEL + 0.006;
  const shelves = [1.42, 1.1, 0.78, 0.46].map((floor) => shelfBay({ x: middle, floor, shut: shut - 0.02 }, pale));
  const base = foot + 0.035;
  const drawer = bay({
    floor: base + 0.05,
    shut,
    lining: pale,
    face: { y: (foot + split) / 2 + 0.01, wide: width, tall: split - foot },
    more: (inside) => {
      plank(inside, [width - 0.006, split - foot - 0.05, FRONT], board, [0, (split + foot) / 2 + 0.018, D / 2 + FRONT / 2]);
      knobs(inside, brass, (split + foot) / 2 + 0.018, D / 2 + FRONT, 0.26);
    },
  });
  const bays = [...shelves, drawer];
  for (const { group: each } of bays) group.add(each);

  const leaves = ([-1, 1] as const).map((side) =>
    door(group, side, side * (width / 2 - 0.004), depth, (leaf) => {
      const [low, high] = [split + 0.006, top - 0.014];
      const [mid, tall] = [(low + high) / 2, high - low];
      const x = side * 0.228;
      plank(leaf, [0.45, tall, 0.018], board, [x, mid, depth + 0.009]);
      // Raised frame round a sunk panel.
      for (const edge of [-1, 1]) plank(leaf, [0.06, tall, 0.012], board, [x + edge * 0.195, mid, depth + 0.022]);
      for (const y of [low + 0.04, mid, high - 0.04]) plank(leaf, [0.34, 0.075, 0.012], board, [x, y, depth + 0.022]);
      leaf.ball([0.013, 0.013, 0.013], brass, [side * 0.036, 1.02, depth + 0.046], undefined, 14);
      leaf.rod(0.006, 0.024, brass, [side * 0.036, 1.02, depth + 0.034], [Math.PI / 2, 0, 0], 8);
    }),
  );
  return { group, bays, leaves, width: width + 0.06, height, depth, words: 'Tap a shelf or the drawer' };
}

/** Long and low, for a living room: two drawers over two cupboards. */
export function sideboard(look = 'teak'): Unit {
  const board = wood(look);
  const pale = new MeshStandardMaterial({ map: pine(), roughness: 0.85 });
  const brass = shiny('#9a7f49', 0.36, 0.8, 0.8);
  const [half, depth, height] = [0.69, 0.49, 0.8];
  const [foot, split, top] = [0.17, 0.52, 0.775];
  const width = half * 2;
  const group = new Group();
  const parts = new Parts();
  plank(parts, [width + 0.03, 0.025, depth + 0.02], board, [0, height - 0.0125, depth / 2]);
  for (const x of [-width / 2 + SIDE / 2, 0, width / 2 - SIDE / 2]) plank(parts, [SIDE, top - foot, depth - 0.02], board, [x, (top + foot) / 2, depth / 2 - 0.01]);
  for (const y of [foot + 0.01, split]) plank(parts, [width - SIDE, 0.02, depth - 0.022], board, [0, y, depth / 2 - 0.01]);
  // Thinner than the backs of the trays in front of it, which slide right up to it.
  parts.box([width - 0.01, top - foot - 0.006, 0.003], dull('#2b1d12'), [0, (top + foot) / 2, 0.0035]);
  for (const side of [-1, 1]) for (const z of [0.07, depth - 0.07]) parts.rod(0.016, foot, board, [side * (width / 2 - 0.08), foot / 2, z], [z > 0.2 ? -0.1 : 0.1, 0, side * 0.1], 12);
  group.add(parts.build());
  const shut = depth - FRONT * 2 - D / 2 + 0.004;
  const drawers = ([-1, 1] as const).map((side) =>
    bay({
      x: side * (half / 2),
      floor: split + 0.036,
      shut,
      lining: pale,
      face: { y: (split + top) / 2, wide: half, tall: top - split },
      more: (inside) => {
        plank(inside, [half - 0.008, top - split - 0.012, FRONT], board, [0, (split + top) / 2, D / 2 + FRONT * 1.4]);
        inside.box([0.14, 0.012, 0.018], brass, [0, (split + top) / 2 + 0.03, D / 2 + FRONT * 2.3]);
      },
    }),
  );
  const shelves = ([-1, 1] as const).map((side) => shelfBay({ x: side * (half / 2), floor: foot + 0.05, shut: shut - 0.004 }, pale));
  const bays = [...drawers, ...shelves];
  for (const { group: each } of bays) group.add(each);
  const leaves = ([-1, 1] as const).map((side) =>
    door(group, side, side * (width / 2 - 0.004), depth - 0.02, (leaf) => {
      plank(leaf, [half - 0.008, split - foot - 0.02, 0.02], board, [side * (half / 2), (split + foot) / 2, depth - 0.01]);
      leaf.box([0.012, 0.11, 0.018], brass, [side * 0.05, (split + foot) / 2 + 0.03, depth + 0.008]);
    }),
  );
  return { group, bays, leaves, width, height, depth, words: 'Tap a drawer or a door' };
}

export function fridge(): Unit {
  const enamel = shiny('#cfcfc6', 0.28, 0, 0.35);
  const steel = shiny('#a3a29b', 0.3, 0.85, 0.9);
  const lining = new MeshStandardMaterial({ color: '#d9dcd8', roughness: 0.5 });
  const [width, depth, height] = [0.7, 0.62, 1.5];
  const group = new Group();
  const body = depth - 0.055;
  const parts = new Parts();
  for (const side of [-1, 1]) parts.box([0.03, height - 0.05, body], enamel, [side * (width / 2 - 0.015), 0.05 + (height - 0.05) / 2, body / 2]);
  parts.box([width, 0.04, body], enamel, [0, height - 0.02, body / 2]);
  parts.box([width, 0.16, body], enamel, [0, 0.13, body / 2]);
  parts.box([width - 0.02, height - 0.06, 0.02], lining, [0, height / 2 + 0.022, 0.012]);
  parts.box([width - 0.06, 0.05, body - 0.06], dull('#23211f'), [0, 0.025, body / 2]);
  group.add(parts.build());
  const shut = body - D / 2 - 0.012;
  const bays = [1.2, 0.88, 0.56, 0.24].map((floor) => shelfBay({ floor, shut }, lining));
  for (const { group: shelf } of bays) group.add(shelf);
  const leaves = [
    door(group, 1, width / 2 - 0.004, body, (leaf) => {
      leaf.box([width - 0.004, height - 0.1, 0.05], enamel, [0, 0.09 + (height - 0.1) / 2, body + 0.027]);
      leaf.box([0.024, 0.3, 0.022], steel, [-width / 2 + 0.06, 1.02, body + 0.064]);
    }, false),
  ];
  return { group, bays, leaves, width, height, depth, words: 'Tap a shelf' };
}

const CASES: Record<string, { skin: string; trim: string; inside: string }> = {
  brown: { skin: '#6a452d', trim: '#3b2618', inside: '#a28b6b' },
  red: { skin: '#7d332b', trim: '#3a1c18', inside: '#b5a68b' },
};

/** Lying on its side, half packed. */
export function suitcase(look = 'brown'): Unit {
  const { skin, trim, inside } = CASES[look] ?? CASES.brown!;
  const leather = new MeshStandardMaterial({ color: skin, roughness: 0.62 });
  const edge = dull(trim, 0.7);
  const cloth = dull(inside, 1);
  const brass = shiny('#9a7f49', 0.36, 0.8, 0.8);
  const [width, depth, low, high] = [0.68, 0.51, 0.16, 0.225];
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) {
    parts.box([0.022, low, depth], leather, [side * (width / 2 - 0.011), low / 2 + 0.006, depth / 2]);
    parts.box([width, low, 0.022], leather, [0, low / 2 + 0.006, side > 0 ? depth - 0.011 : 0.011]);
    for (const z of [0.011, depth - 0.011]) parts.box([0.034, low + 0.003, 0.034], edge, [side * (width / 2 - 0.014), low / 2 + 0.006, z]);
    parts.box([0.05, 0.03, 0.012], brass, [side * 0.19, low - 0.01, depth + 0.004]);
  }
  parts.box([width, 0.012, depth], leather, [0, 0.006, depth / 2]);
  parts.box([0.16, 0.022, 0.03], edge, [0, low * 0.62, depth + 0.026]);
  for (const side of [-1, 1]) parts.box([0.018, 0.02, 0.034], brass, [side * 0.072, low * 0.62, depth + 0.012]);
  group.add(parts.build());
  const bays = [bay({ floor: 0.018, shut: depth / 2, travel: 0, lining: cloth, hidden: true, rim: { side: 0.028, front: 0, up: H } })];
  group.add(bays[0]!.group);
  const leaves = [
    lid(group, low + 0.004, 0.012, (top) => {
      const [y, tall] = [(low + high) / 2 + 0.004, high - low - 0.004];
      for (const side of [-1, 1]) {
        top.box([0.022, tall, depth], leather, [side * (width / 2 - 0.011), y, depth / 2]);
        top.box([width, tall, 0.022], leather, [0, y, side > 0 ? depth - 0.011 : 0.011]);
        for (const z of [0.011, depth - 0.011]) top.box([0.034, tall + 0.002, 0.034], edge, [side * (width / 2 - 0.014), y, z]);
        top.box([0.03, 0.006, depth - 0.02], edge, [side * 0.19, high + 0.001, depth / 2]);
      }
      top.box([width, 0.012, depth], leather, [0, high - 0.006, depth / 2]);
      top.box([width - 0.04, 0.003, depth - 0.04], cloth, [0, high - 0.014, depth / 2]);
    }),
  ];
  return { group, bays, leaves, width, height: high, depth, words: '' };
}

/** Brown card, with four flaps on top. */
export function cardboardBox(): Unit {
  const card = new MeshStandardMaterial({ color: '#a07f56', roughness: 0.95 });
  const inside = new MeshStandardMaterial({ color: '#8d6f4a', roughness: 1 });
  const tape = new MeshStandardMaterial({ color: '#c0a06a', roughness: 0.5 });
  const [width, depth, height] = [0.655, 0.49, 0.36];
  const group = new Group();
  const parts = new Parts();
  const t = 0.006;
  for (const side of [-1, 1]) {
    parts.box([t, height, depth], card, [side * (width / 2 - t / 2), height / 2, depth / 2]);
    parts.box([width, height, t], card, [0, height / 2, side > 0 ? depth - t / 2 : t / 2]);
  }
  parts.box([width, t, depth], card, [0, t / 2, depth / 2]);
  parts.box([0.055, 0.09, 0.001], tape, [0, height - 0.045, depth + 0.0006]);
  group.add(parts.build());
  // Whatever's in it comes most of the way up.
  const bays = [bay({ floor: height - H - 0.015, shut: depth / 2, travel: 0, lining: inside, hidden: true, rim: { side: 0.016, front: 0, up: H + 0.02 } })];
  group.add(bays[0]!.group);
  const flap = (z: number, way: number) =>
    lid(
      group,
      height,
      z,
      (top) => {
        top.box([width - 0.004, t, depth / 2 - 0.001], card, [0, height + t / 2, depth / 2 - way * (depth / 4)]);
        top.box([0.055, 0.001, depth / 2 - 0.001], tape, [0, height + t + 0.0006, depth / 2 - way * (depth / 4)]);
      },
      way * -2.25,
    );
  return { group, bays, leaves: [flap(0.003, 1), flap(depth - 0.003, -1)], width, height: height + t, depth, words: '' };
}

/** Planks, with a lid. */
export function blanketBox(look = 'pine'): Unit {
  const board = wood(look);
  const pale = new MeshStandardMaterial({ map: pine(), roughness: 0.85 });
  const iron = shiny('#2b2826', 0.55, 0.6, 0.5);
  const [width, depth, height] = [0.7, 0.52, 0.46];
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) {
    plank(parts, [0.024, height - 0.05, depth - 0.03], board, [side * (width / 2 - 0.022), (height - 0.05) / 2 + 0.02, depth / 2]);
    for (const y of [0.13, 0.33]) plank(parts, [width - 0.02, 0.19, 0.024], board, [0, y, side > 0 ? depth - 0.022 : 0.022]);
  }
  plank(parts, [width, 0.05, depth], board, [0, 0.025, depth / 2]);
  group.add(parts.build());
  const bays = [bay({ floor: height - H - 0.05, shut: depth / 2, travel: 0, lining: pale, hidden: true, rim: { side: 0.04, front: 0.01, up: H + 0.03 } })];
  group.add(bays[0]!.group);
  const leaves = [
    lid(group, height - 0.026, 0.012, (top) => {
      plank(top, [width + 0.03, 0.026, depth + 0.02], board, [0, height - 0.012, depth / 2 + 0.004]);
      for (const side of [-1, 1]) top.box([0.03, 0.004, depth - 0.02], iron, [side * 0.24, height + 0.002, depth / 2]);
    }),
  ];
  return { group, bays, leaves, width, height, depth, words: '' };
}


/**
 * The boot of a car: its lid, and what's under it. The rest is part of the car, in `cars.ts`. `look` is which kind and what colour. It goes
 * on so that the front of it is level with the back edge of the car.
 */
export function carBoot(look: string): Unit {
  const [style, colour] = look.split('-') as [CarStyle, CarPaint];
  const shape = carShape(style);
  const { over, lid: cut, backAt, rear, boot: room } = shape;
  const skin = skinOf(style);
  const { deep } = BOOT;
  const paint = paintFor(style, colour);
  const black = dull('#1f1e1b', 0.7);
  const steel = shiny('#a9a79b', 0.3, 0.85, 0.9);
  const group = new Group();
  const bays = [bay({ floor: room.floor, shut: deep - 0.295, travel: 0, lining: dull('#37332c', 1), hidden: true, bare: true, rim: { side: 0.5, front: 0.15, up: cut.up + 0.02 - room.floor } })];
  group.add(bays[0]!.group);

  const hinge = over(cut.to, 0);
  const leaves = [
    lid(group, hinge.y, hinge.z + deep, (parts) => {
      const add = (geometry: BufferGeometry, material: MeshStandardMaterial) => parts.add(geometry, material, [0, 0, deep]);
      add(skin.lid, paint);
      add(skin.lining, paint);
      add(skin.rim, paint);
      const [from, to] = [Math.min(...rear.map(([s]) => s)), Math.max(...rear.map(([s]) => s))];
      if (cut.glazed) {
        add(laid(over, rear, { rise: -0.008, rings: 5 }), tinted());
        add(along(over, rear, 0.03, 0.008, { closed: true }), black);
        for (let i = 1; i < 6; i++) add(along(over, line([from + ((to - from) * i) / 6, -0.47], [from + ((to - from) * i) / 6, 0.47], 6), 0.0018, 0, { lift: -0.005 }), black);
        // A wiper for it, parked.
        add(along(over, line([from - 0.025, 0], [from + 0.05, 0.2], 4), 0.014, 0.014), black);
        add(along(over, line([from + 0.03, 0.02], [from + 0.045, 0.34], 5), 0.01, 0.013), black);
      }
      // The lock, which is what you'd get a crowbar in beside.
      const at = cut.glazed ? backAt(0.7) : backAt(0.825);
      const oval = (s: number, a: number, tall: number, wide: number): Flat[] => Array.from({ length: 18 }, (_, i) => [s + Math.sin((i / 18) * Math.PI * 2) * tall, a + Math.cos((i / 18) * Math.PI * 2) * wide]);
      if (cut.glazed) {
        add(laid(over, oval(at, 0, 0.021, 0.085), { rise: 0.004, rings: 1 }), black);
        add(laid(over, oval(at, 0, 0.011, 0.011), { rise: 0.009, base: 0.003, soft: 0.3, rings: 1 }), steel);
        add(laid(over, oval(at, 0.42, 0.012, 0.07), { rise: 0.004, soft: 0.2, rings: 1 }), steel);
      } else {
        add(laid(over, oval(at, 0, 0.013, 0.013), { rise: 0.006, soft: 0.3, rings: 1 }), steel);
        add(laid(over, oval(at, 0.42, 0.01, 0.075), { rise: 0.004, soft: 0.2, rings: 1 }), steel);
      }
      // Where it catches, on the inside.
      parts.box([0.07, 0.035, 0.03], black, [0, cut.up + 0.035, deep - 0.035]);
    }, { hatch: -1.42, saloon: -1.22, estate: -1.68 }[style]),
  ];
  // Just proud of the car itself all round, so that it's what you're pointing at from behind.
  const back = deep + (LUMPS.car[0] - CARS[style].long) / 2 + 0.014;
  const wide = LUMPS.car[2] / 2 + 0.012;
  const top = cut.glazed ? 0.89 : 0.935;
  const front = hinge.z + deep - 0.01;
  const block = (x: number, [y0, y1]: Flat, [z0, z1]: Flat): XYZ[] => [-x, x].flatMap((a) => [y0, y1].flatMap((b) => [z0, z1].map((c): XYZ => [a, b, c])));
  const hulls: XYZ[][] = [block(wide, [0.2, top], [cut.glazed ? deep - 0.34 : 0, back])];
  if (cut.glazed) hulls.push([-1, 1].flatMap((side): XYZ[] => [[side * 0.8, top - 0.02, front], [side * 0.8, top - 0.02, back], [side * 0.72, hinge.y + 0.03, front], [side * 0.72, hinge.y + 0.03, front + 0.06], [side * 0.8, top + 0.06, back - 0.02]]));
  return { group, bays, leaves, width: 1.2, height: top, depth: deep, words: '', hulls };
}

/** A bag nobody's wearing. It's soft, so it spreads out a good deal as it's pulled open. */
const bag = (key: BagKey) => (look: string): Unit => {
  const { shut, size: [width, height, depth], cloth, inside, edge } = bagParts(key, look);
  const group = new Group();
  const pivot = new Group();
  pivot.add(shut);
  group.add(pivot);
  const floor = 0.012;
  const open = bay({ floor, shut: D / 2 + 0.03, travel: 0, lining: inside, sides: cloth, hidden: true, rim: { side: 0.034, front: 0.034, up: H }, more: (parts) => parts.add(edge, cloth, [0, floor + H - 0.02, 0]) });
  group.add(open.group);
  return {
    group,
    bays: [open],
    leaves: [{ pivot, axis: 'x', open: -0.001, reach: 0 }],
    width,
    height,
    depth,
    words: '',
    opens: (share) => {
      const gone = Math.min(share * 1.6, 1);
      pivot.visible = gone < 1;
      pivot.scale.set(1 + gone * 0.5, 1 - gone * 0.9, 1 + gone * 0.7);
      const grown = Math.max(share * 1.4 - 0.4, 0);
      open.group.visible = grown > 0;
      open.group.scale.set(0.55 + 0.45 * grown, 0.4 + 0.6 * grown, 0.5 + 0.5 * grown);
    },
  };
};

/** Everything that opens, by the name of its model. */
export const UNITS: Readonly<Record<string, (look: string) => Unit>> = {
  chest: (look) => chest(3, look),
  cabinet: (look) => chest(1, look),
  wardrobe,
  sideboard,
  fridge,
  larder,
  kitchenDrawers: (look) => kitchenUnit('drawers', look),
  kitchenCupboard: (look) => kitchenUnit('cupboard', look),
  sinkUnit: (look) => kitchenUnit('sink', look),
  suitcase,
  cardboardBox,
  blanketBox,
  carBoot,
  rucksack: bag('rucksack'),
  schoolBag: bag('schoolBag'),
  holdall: bag('holdall'),
  hikingRucksack: bag('hikingRucksack'),
  bigRucksack: bag('bigRucksack'),
};
