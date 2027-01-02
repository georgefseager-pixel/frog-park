/** What you've got on, laid out on the floor in front of you as if you were lying there, so you can see all of it at once. */
import { Box3, BufferAttribute, Group, type Material, MathUtils, Mesh, Quaternion, Vector3 } from 'three';
import { clothMaterial } from '../art/fabrics';
import { solidOf } from '../art/shapes';
import { typeOf, type WornOn } from '../items/catalogue';
import type { Item } from '../items/store';
import { spreadAt } from '../world/world';
import { DRAWER } from '../tuning';
import { RUMMAGE_FOV, type Frame, type Insets } from './frame';
import { clothMesh, clothOf, relightCloth } from './look';

/** Down the screen and then across it. Yourself on the left, and what you carry beside that. */
const UPRIGHT: readonly (readonly WornOn[])[] = [['head', 'top', 'legs'], ['waist', 'bag', 'feet']];
/** Across the screen, and then down it. */
const SIDEWAYS: readonly (readonly WornOn[])[] = [['bag'], ['top'], ['legs'], ['head', 'waist', 'feet']];
const GAP = 0.05;
/** How things are turned to be seen from above, if that isn't how they stand. */
const LAID: Partial<Record<WornOn, number>> = { bag: -Math.PI / 2, head: -0.75, waist: -0.35 };

type Piece = { readonly id: string; readonly group: Group; readonly wide: number; readonly tall: number; x: number; z: number; up: number };

function draw({ id, type, variation, torn }: Item): { group: Group; wide: number; tall: number; own: boolean } {
  const { model, cloth, variations, wear } = typeOf(type);
  const inner = new Group();
  if (cloth) {
    const made = clothOf(id, type);
    const mesh = clothMesh(made, clothMaterial(model, variations[variation]!.look, !!torn));
    (mesh.geometry.getAttribute('position') as BufferAttribute).array.set(spreadAt(made, new Vector3(), new Quaternion()));
    relightCloth(mesh.geometry, made);
    inner.add(mesh);
  } else {
    for (const { geometry, material } of solidOf(type, variation, undefined, []).meshes) {
      const mesh = new Mesh(geometry, material as Material);
      mesh.castShadow = mesh.receiveShadow = true;
      inner.add(mesh);
    }
    inner.rotation.x = LAID[wear!.on] ?? 0;
    // A bag lying down is a big lump, and would be far nearer the camera than everything else.
    if (wear!.on === 'bag') inner.scale.set(0.72, 0.72, 0.36);
  }
  const group = new Group();
  group.add(inner);
  const box = new Box3().setFromObject(group, true);
  const middle = box.getCenter(new Vector3());
  inner.position.set(-middle.x, -box.min.y, -middle.z);
  return { group, wide: box.max.x - box.min.x, tall: box.max.z - box.min.z, own: !!cloth };
}

export class Outfit {
  readonly root = new Group();
  #pieces: Piece[] = [];
  #cloths: Mesh[] = [];
  #size = { wide: 1, tall: 1 };

  /** Lays it all out again. `across` is for a phone on its side. */
  lay(worn: readonly Item[], across: boolean): void {
    this.clear();
    const drawn = new Map(worn.map((item) => [typeOf(item.type).wear!.on, { id: item.id, ...draw(item) }]));
    const columns = (across ? SIDEWAYS : UPRIGHT).map((ons) => ons.flatMap((on) => drawn.get(on) ?? [])).filter((column) => column.length);
    const widths = columns.map((column) => Math.max(...column.map(({ wide }) => wide)));
    const heights = columns.map((column) => column.reduce((sum, { tall }) => sum + tall + GAP, -GAP));
    const [wide, tall] = [widths.reduce((sum, width) => sum + width + GAP, -GAP), Math.max(...heights, 0.1)];
    let x = -wide / 2;
    columns.forEach((column, i) => {
      // Each spread out evenly down the side of the tallest, so that nothing's bunched up at the top.
      const spare = (tall - heights[i]!) / (column.length + 1);
      let z = -tall / 2 + spare;
      for (const { id, group, own, ...size } of column) {
        const piece: Piece = { id, group, ...size, x: x + widths[i]! / 2, z: z + size.tall / 2, up: 0 };
        group.position.set(piece.x, 0.004, piece.z);
        this.root.add(group);
        this.#pieces.push(piece);
        if (own) group.traverse((each) => (each as Mesh).isMesh && this.#cloths.push(each as Mesh));
        z += size.tall + GAP + spare;
      }
      x += widths[i]! + GAP;
    });
    this.#size = { wide, tall };
  }

  /** Where to look at all of it from. */
  frame(width: number, height: number, insets: Insets): Frame {
    const { wide, tall } = this.#size;
    const roomWide = Math.max(width - insets.left - insets.right, 1);
    const roomTall = Math.max(height - insets.top - insets.bottom, 1);
    // Things with some height to them look bigger than the floor they're on.
    const pixelsPerMetre = Math.min(roomWide / (wide * 1.06 + 0.05), roomTall / (tall * 1.06 + 0.02));
    return {
      kind: 'bag',
      beside: width > height,
      bagX: 0,
      bagZ: 0,
      x: -(insets.left + roomWide / 2 - width / 2) / pixelsPerMetre,
      z: -(insets.top + roomTall / 2 - height / 2) / pixelsPerMetre,
      distance: height / 2 / pixelsPerMetre / Math.tan((RUMMAGE_FOV * Math.PI) / 360) - DRAWER.height,
      pixelsPerMetre,
      laid: [],
      edges: { left: -wide / 2, right: wide / 2, near: tall / 2 },
    };
  }

  /** Whichever's nearest to a place on the floor, if it's anywhere near. */
  at(x: number, z: number): string | null {
    let best: { id: string; away: number } | null = null;
    for (const { id, wide, tall, x: px, z: pz } of this.#pieces) {
      const away = Math.hypot(Math.max(Math.abs(x - px) - wide / 2, 0), Math.max(Math.abs(z - pz) - tall / 2, 0));
      if (away < 0.05 && (!best || away < best.away)) best = { id, away };
    }
    return best?.id ?? null;
  }

  /** The one you've picked comes up a little. Returns whether anything moved. */
  step(dt: number, picked: string | null): boolean {
    let moving = false;
    for (const piece of this.#pieces) {
      const goal = piece.id === picked ? 1 : 0;
      if (Math.abs(piece.up - goal) < 0.002) continue;
      piece.up = MathUtils.damp(piece.up, goal, 14, dt);
      piece.group.position.y = 0.004 + piece.up * 0.03;
      piece.group.scale.setScalar(1 + piece.up * 0.05);
      moving = true;
    }
    return moving;
  }

  clear(): void {
    for (const { geometry } of this.#cloths) geometry.dispose();
    this.#cloths = [];
    this.#pieces = [];
    this.root.clear();
    this.root.removeFromParent();
  }
}
