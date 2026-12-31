/** The chest of drawers. Its own z runs out of the front, towards whoever is searching it. */
import { BoxGeometry, BufferAttribute, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { Parts } from '../art/build';
import { once, paint, single, speckle } from '../art/paint';
import type { Pile } from '../rummage/pile';
import { between, makeRng } from '../rng';
import { DRAWER } from '../tuning';

const SIDE = 0.022;
const FRONT = 0.02;
const PANEL = 0.01;
const LEGS = 0.085;
const GAP = 0.018;

export const CHEST = {
  width: DRAWER.width + (PANEL + SIDE) * 2 + 0.008,
  depth: DRAWER.depth + 0.04,
  /** From one drawer to the next. */
  pitch: DRAWER.height + PANEL + GAP + 0.018,
};
export const chestHeight = (drawers: number) => LEGS + CHEST.pitch * drawers + GAP + 0.03;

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

export type Drawer = {
  readonly group: Group;
  readonly front: Mesh;
  /** Height of the inside bottom, above the floor. */
  readonly floor: number;
  /** Repaints the shade on the bottom to match what's lying in it. */
  shade(pile: Pile): void;
};

export type Chest = { readonly group: Group; readonly drawers: readonly Drawer[] };

export function buildChest(count: number, look = 'oak'): Chest {
  const outer = look === 'painted' ? grain('painted', 171, '#7f8f86', '58,70,62') : grain('oak', 163, '#7a573d', '44,25,13');
  const oak = new MeshStandardMaterial({ map: outer, roughness: 0.5 });
  const pale = new MeshStandardMaterial({ map: grain('pale', 167, '#b39468', '92,62,34'), roughness: 0.85 });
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

  const drawers = Array.from({ length: count }, (_, i): Drawer => {
    // Counted from the top, as you'd say it.
    const base = LEGS + (count - 1 - i) * pitch + GAP + 0.004;
    const floor = base + PANEL;
    const drawer = new Group();
    const w = DRAWER.width;
    const d = DRAWER.depth;
    const h = DRAWER.height;
    const box = new Parts();
    for (const side of [-1, 1]) box.box([PANEL, h - 0.012, d + PANEL], pale, [side * (w / 2 + PANEL / 2), floor + (h - 0.012) / 2, 0]);
    box.box([w + PANEL * 2, h - 0.03, PANEL], pale, [0, floor + (h - 0.03) / 2, -d / 2 - PANEL / 2]);
    box.box([w + PANEL * 2, PANEL * 0.8, d], pale, [0, base + PANEL * 0.35, 0]);

    // The bottom is its own mesh, so the pile can darken it.
    const bottomGeometry = new PlaneGeometry(w, d, 40, 30);
    bottomGeometry.rotateX(-Math.PI / 2);
    const shades = new BufferAttribute(new Float32Array(bottomGeometry.getAttribute('position').count * 3).fill(1), 3);
    bottomGeometry.setAttribute('color', shades);
    const lining = pale.clone();
    lining.vertexColors = true;
    const bottom = new Mesh(bottomGeometry, lining);
    bottom.position.y = floor;
    bottom.receiveShadow = true;
    // Nobody sees in while it's shut, so the one-piece version leaves it out.
    bottom.userData.inside = true;

    const faceHeight = pitch - GAP - 0.006;
    const front = new Mesh(new BoxGeometry(width - SIDE * 2 - 0.006, faceHeight, FRONT), oak);
    front.position.set(0, base + faceHeight / 2 - 0.002, d / 2 + FRONT / 2);
    front.castShadow = front.receiveShadow = true;
    const uv = front.geometry.getAttribute('uv');
    // Each front is cut from a different bit of the board.
    for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * 0.3 + i * 0.31);

    for (const side of [-1, 1]) {
      box.turned(
        [
          [0, 0.034],
          [0.012, 0.033],
          [0.0175, 0.027],
          [0.0165, 0.02],
          [0.009, 0.013],
          [0.0085, 0.005],
          [0.0125, 0],
        ].map(([r, y]) => [r!, y!] as const),
        oak,
        [side * w * 0.29, base + faceHeight / 2, d / 2 + FRONT],
        [Math.PI / 2, 0, 0],
      );
    }
    drawer.add(box.build(), bottom, front);
    drawer.position.z = depth - FRONT - d / 2 + 0.004;
    group.add(drawer);
    return {
      group: drawer,
      front,
      floor,
      shade(pile) {
        const p = bottomGeometry.getAttribute('position');
        for (let k = 0; k < p.count; k++) {
          const light = pile.light(p.getX(k), 0, p.getZ(k));
          shades.setXYZ(k, light, light, light);
        }
        shades.needsUpdate = true;
      },
    };
  });
  return { group, drawers };
}

/** Where a drawer sits along z when it's shut, and how far it travels. */
export const SHUT_Z = CHEST.depth - FRONT - DRAWER.depth / 2 + 0.004;
export const TRAVEL = DRAWER.depth + 0.012;
