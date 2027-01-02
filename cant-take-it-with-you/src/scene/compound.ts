/**
 * Home, from the outside: the house in its own ground, with a fence all the way round. It was made safe by
 * somebody in a hurry, out of whatever there was. Beyond it there are only fields.
 */
import { CatmullRomCurve3, DoubleSide, Group, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { COMPOUND, doorOf, isOuthouse, linesOf, OUTER, outhousesOf, outhouseWalls, YARD, type Plan } from '../house/plan';
import { between, makeRng } from '../rng';
import { box, gloss, joined, lit, matt, panel, type Spot } from './kit';
import { drawLump, pallet, pole, sheet } from './lumps';
import { chainLink } from './outdoors';
import { hedge, shrub, tree, tufts } from './plants';
import { skyDome, stuffs } from './stuffs';

/** Out of doors, and the two halves of the gate at home if there is one: each turns about its post. */
export type Yard = { readonly root: Group; readonly dome: Mesh; readonly gates: readonly [Group, Group] | null };

let net: MeshStandardMaterial | null = null;
/** Seen through, so it never hides anything behind it. */
const netting = () => (net ??= new MeshStandardMaterial({ map: chainLink(), roughness: 0.6, metalness: 0.2, side: DoubleSide, transparent: true, depthWrite: false }));

/** Netting between two posts, facing along z, with its middle here. */
function mesh(wide: number, tall: number): Mesh {
  const geometry = new PlaneGeometry(wide, tall);
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * wide, uv.getY(i) * tall);
  const made = new Mesh(geometry, netting());
  made.receiveShadow = true;
  return made;
}

export function buildCompound(plan: Plan, fence: NonNullable<Plan['fence']>): Yard {
  const root = new Group();
  const rng = makeRng(301);
  const use = stuffs();
  const { paving, lawn, green, stone, gravel, soil } = use;
  const { ground } = YARD;
  const { x0, x1, z0, z1, gate } = fence;
  const { outer } = plan.houses[0]!;
  const { back } = linesOf(plan);
  const steel = gloss('#8a8c84');
  const post = gloss('#6f726a');
  const flat = (a: number, b: number, c: number, d: number, y: number, material: Material) => root.add(panel(b - a, d - c, [(a + b) / 2, y, (c + d) / 2], 'up', material));

  // Grass all round, but for stones where the van goes and a few slabs up to the door.
  const reach = 62;
  flat(x0 - reach, x1 + reach, z0 - reach, outer.z0, ground, lawn);
  flat(x0 - reach, outer.x0, outer.z0, outer.z1, ground, lawn);
  flat(outer.x1, x1 + reach, outer.z0, outer.z1, ground, lawn);
  flat(x0 - reach, x1 + reach, outer.z1, z1 + reach, ground, lawn);
  const [g0, g1] = [gate - 2.5, gate + 2.5];
  flat(g0, g1, z0 - 1.5, back + 1.1, ground + 0.004, gravel);
  flat(gate - 1.35, gate + 1.35, z0 - reach, z0 - 1.5, ground + 0.004, use.tarmac);
  flat(gate - 0.62, gate + 0.62, back + 1.1, outer.z0, ground + 0.004, paving);
  // Ruts, where it has always turned in.
  const worn = matt('#5f5848');
  for (const side of [-1, 1]) flat(gate + side * 0.86 - 0.13, gate + side * 0.86 + 0.13, z0 - 1.4, back - 0.6, ground + 0.007, worn);
  for (const { kind, x, z, into } of plan.doors) {
    if (kind !== 'front') continue;
    const sz = z - into * (OUTER / 2 + 0.21);
    root.add(box([1.24, 0.1, 0.42], [x, -0.08, sz], stone), box([0.62, 0.012, 0.32], [x, -0.024, sz], matt('#4d3f30')));
  }
  // What's left of the flower beds.
  for (const [a, b] of [[outer.x0 + 0.3, gate - 1.1]] as const) {
    root.add(box([b - a, 0.05, 0.42], [(a + b) / 2, ground + 0.01, outer.z0 - 0.25], soil));
    for (let x = a + 0.25; x < b - 0.2; x += between(rng, 0.42, 0.8)) root.add(shrub(x, outer.z0 - 0.27, between(rng, 0.13, 0.22), between(rng, 0.2, 0.5), rng() * 9, green));
  }
  root.add(box([0.07, 2.6, 0.07], [outer.x1 - 0.12, 1.2, outer.z0 - 0.045], gloss('#4a4742')));
  const sheds = outhousesOf(plan).map(outhouseWalls);
  for (const lump of plan.lumps) root.add(drawLump(lump, green, plan, isOuthouse(lump.kind) && doorOf(plan, lump) < 0));

  // The fence, a bay at a time. `inside` is which way the house is.
  const nets = new Group();
  const { high } = COMPOUND;
  const side = (from: Spot, to: Spot, inside: readonly [number, number], seed: number, bare: number) => {
    const [a, b] = [new Vector3(...from), new Vector3(...to)];
    const long = a.distanceTo(b);
    const bays = Math.round(long / 2.5);
    const turn = Math.atan2(-(b.z - a.z), b.x - a.x);
    const bay = long / bays;
    const way = b.clone().sub(a).normalize();
    const own = makeRng(seed);
    for (let i = 0; i <= bays; i++) {
      const at = a.clone().addScaledVector(way, i * bay);
      const lean = between(own, -0.03, 0.03);
      root.add(pole([at.x, ground - 0.02, at.z], [at.x + lean, ground + high + 0.16, at.z + lean], 0.03, post));
      // Every so often somebody has propped it from the inside, where there's room between it and the shed.
      const [px, pz] = [at.x + inside[0] * 1.2, at.z + inside[1] * 1.2];
      if (i > 0 && i < bays && own() < 0.34 && !sheds.some(({ x0, x1, z0, z1 }) => px > x0 - 0.9 && px < x1 + 0.3 && pz > z0 - 1.5 && pz < z1 + 0.9)) {
        root.add(
          pole([at.x, ground + high * 0.72, at.z], [at.x + inside[0] * 1.15, ground + 0.03, at.z + inside[1] * 1.15], 0.026, steel),
          box([0.3, 0.05, 0.3], [at.x + inside[0] * 1.2, ground + 0.02, at.z + inside[1] * 1.2], use.ply),
        );
      }
    }
    for (const y of [0.06, high]) root.add(pole([a.x, ground + y, a.z], [b.x, ground + y, b.z], 0.02, post, 6));
    for (const y of [high + 0.07, high + 0.14]) root.add(pole([a.x, ground + y, a.z], [b.x, ground + y, b.z], 0.005, steel, 4));
    for (let i = 0; i < bays; i++) {
      const at = a.clone().addScaledVector(way, (i + 0.5) * bay);
      const one = mesh(bay, high);
      one.position.set(at.x, ground + high / 2, at.z);
      one.rotation.y = turn;
      nets.add(one);
      const roll = own();
      if (roll < bare) continue;
      // Patched with whatever there was.
      const patch = new Group();
      if (roll < bare + (1 - bare) * 0.62) {
        for (const off of [-0.25, 0.25]) {
          const tall = between(own, 1.75, 2.2);
          const iron = sheet(bay / 2 + 0.12, tall, i + off * 3 + seed);
          iron.position.set(off * bay, tall / 2, 0.055 + off * 0.06);
          iron.rotation.z = between(own, -0.025, 0.025);
          patch.add(iron);
        }
        patch.add(box([bay, 0.06, 0.03], [0, 1.2, 0.09], use.ply));
      } else {
        for (const off of [-0.27, 0.27]) {
          const one = pallet(seed * 9 + i + off * 4, use.ply);
          one.rotation.x = Math.PI / 2 - 0.1;
          one.position.set(off * bay, 0.52, 0.2);
          patch.add(one);
        }
      }
      patch.position.set(at.x, ground, at.z);
      // Against the inside of it.
      patch.rotation.y = Math.atan2(inside[0], inside[1]);
      root.add(patch);
    }
  };
  const half = COMPOUND.gateWide / 2;
  side([x0, 0, z0], [gate - half, 0, z0], [0, 1], 3, 0.62);
  side([gate + half, 0, z0], [x1, 0, z0], [0, 1], 5, 0.5);
  side([x0, 0, z0], [x0, 0, z1], [1, 0], 7, 0.7);
  side([x1, 0, z0], [x1, 0, z1], [-1, 0], 11, 0.66);
  side([x0, 0, z1], [x1, 0, z1], [0, -1], 13, 0.75);
  for (const way of [-1, 1]) {
    const x = gate + way * half;
    root.add(
      box([0.14, high + 0.3, 0.14], [x + way * 0.05, ground + (high + 0.3) / 2, z0], use.ply),
      pole([x + way * 0.05, ground + high * 0.8, z0], [x + way * 1.2, ground + 0.03, z0 + 1], 0.028, steel),
    );
  }

  // A washing line round the side, and the grass nobody has got round to.
  for (const x of [x0 + 1.8, outer.x0 - 1]) root.add(pole([x, ground, 6.6], [x, ground + 2, 6.6], 0.024, steel));
  const sag = new CatmullRomCurve3([new Vector3(x0 + 1.8, ground + 1.95, 6.6), new Vector3((x0 + 0.8 + outer.x0) / 2, ground + 1.76, 6.6), new Vector3(outer.x0 - 1, ground + 1.95, 6.6)]);
  root.add(new Mesh(new TubeGeometry(sag, 16, 0.004, 4), matt('#b9b6a8')));
  root.add(
    tufts(rng, [
      [x0 + 0.05, x1 - 0.05, z0 - 0.15, z0 + 0.35, 520],
      [x0 - 0.15, x0 + 0.4, z0, z1, 620],
      [x1 - 0.4, x1 + 0.15, z0, z1, 620],
      [x0, x1, z1 - 0.4, z1 + 0.15, 480],
      [x0 + 0.3, g0 - 0.2, z0 + 0.3, outer.z0 - 0.6, 1500],
      [g1 + 0.2, x1 - 0.3, z0 + 0.3, outer.z0 - 0.4, 1100],
      [x0 + 0.3, x1 - 0.3, outer.z1 + 0.3, z1 - 0.3, 1900],
      [x0 + 0.3, outer.x0 - 0.1, outer.z0, outer.z1, 700],
      [outer.x1 + 0.1, x1 - 0.3, outer.z0, outer.z1, 800],
      [g0 - 0.1, g0 + 0.12, z0, back + 1, 160],
      [g1 - 0.12, g1 + 0.1, z0, back + 1, 160],
      // The field comes right up to it.
      [x0 - 5, x1 + 5, z0 - 6, z0 - 0.2, 2600],
      [gate - 1.5, gate - 1.3, z0 - 26, z0 - 1.5, 300],
      [gate + 1.3, gate + 1.5, z0 - 26, z0 - 1.5, 300],
    ], sheds),
  );

  // Out beyond: the lane, hedges with trees in them, and the wires going off somewhere.
  const row = (ax: number, az: number, bx: number, bz: number, tall: number) => {
    const [long, thick] = [Math.hypot(bx - ax, bz - az), 0.55];
    const along = Math.abs(bx - ax) > Math.abs(bz - az);
    const [[x2, x3], [z2, z3]] = [[ax, bx].sort((a, b) => a - b), [az, bz].sort((a, b) => a - b)] as [[number, number], [number, number]];
    root.add(along ? hedge(x2, x3, az - thick, az + thick, tall, green, { step: 0.5 }) : hedge(ax - thick, ax + thick, z2, z3, tall, green, { step: 0.5 }));
    for (let at = 0; at < long; at += 8) {
      const [x, z] = [ax + ((bx - ax) * at) / long, az + ((bz - az) * at) / long];
      if (rng() < 0.42) root.add(tree(x + between(rng, 0, 4), z + between(rng, -0.5, 0.5), between(rng, 4, 7.5), 500 + Math.round(x * 3 + z * 5)));
    }
  };
  row(x0 - 46, z0 - 26, gate - 3.4, z0 - 26, 1.5);
  row(gate + 3.4, z0 - 26, x1 + 46, z0 - 26, 1.5);
  row(x0 - 27, z0 - 26, x0 - 27, z1 + 30, 1.6);
  row(x1 + 24, z0 - 26, x1 + 24, z1 + 30, 1.6);
  row(x0 - 46, z1 + 27, x1 + 46, z1 + 27, 1.7);
  for (const side0 of [-1, 1]) row(gate + side0 * 3.4, z0 - 27, gate + side0 * 3.4, z0 - 56, 1.4);
  for (const [x, z, tall] of [[x0 - 15, z0 - 12, 6.8], [x1 + 13, z0 - 15, 7.4], [x0 - 12, z1 + 12, 6.2], [x1 + 9, z1 + 15, 8], [x0 - 19, 2, 7.2]] as const) root.add(tree(x, z, tall, Math.round(x * 7)));
  const timber = matt('#6b5a48');
  const wire = lit(new MeshBasicMaterial({ color: '#8b867a' }));
  const stands = [-44, -18, 8, 34, 60];
  const line = z0 - 24;
  for (const x of stands) root.add(box([0.2, 7, 0.2], [x, 3.4, line], timber), box([0.1, 0.1, 1.3], [x, 6.5, line], timber));
  for (let i = 1; i < stands.length; i++) {
    for (const off of [-0.55, 0.55]) {
      const [a, b] = [stands[i - 1]!, stands[i]!];
      const run = new CatmullRomCurve3([new Vector3(a, 6.55, line + off), new Vector3((a + b) / 2, 5.7, line + off), new Vector3(b, 6.55, line + off)]);
      root.add(new Mesh(new TubeGeometry(run, 20, 0.012, 4), wire));
    }
  }

  const still = joined(root);
  const wires = joined(nets);
  root.clear();
  root.add(still, wires);

  // The gate: two leaves, the chain on the left one.
  const leaves = [-1, 1].map((way) => {
    const leaf = new Group();
    const made = new Group();
    const wide = half - 0.03;
    const middle = (-way * wide) / 2;
    const net0 = mesh(wide - 0.06, high - 0.14);
    net0.position.set(middle, high / 2 + 0.03, 0);
    const rails = [0.06, 1.05, high - 0.02];
    for (const y of rails) made.add(pole([0, y, 0], [-way * wide, y, 0], 0.022, steel));
    for (const x of [-way * 0.02, -way * wide]) made.add(pole([x, 0.05, 0], [x, high, 0], 0.024, steel));
    made.add(pole([-way * 0.04, 0.08, 0], [-way * (wide - 0.02), 1.03, 0], 0.016, steel));
    const plate = sheet(wide - 0.1, 0.94, way * 2);
    // Clear of the rails, even where it dips.
    plate.position.set(middle, 0.56, 0.043);
    made.add(plate);
    leaf.add(joined(made), net0);
    leaf.position.set(gate + way * half, ground + 0.04, z0);
    root.add(leaf);
    return leaf;
  }) as [Group, Group];
  const chain = new Group();
  const links = gloss('#6a6c66');
  for (let i = 0; i < 9; i++) {
    const link = new Mesh(new TorusGeometry(0.026, 0.007, 6, 12), links);
    const round = (i / 9) * Math.PI * 2;
    link.position.set(half - 0.01 + Math.cos(round) * 0.075, 1.12 + Math.sin(round) * 0.02 - Math.abs(Math.cos(round)) * 0.02, 0.01 + Math.sin(round) * 0.075);
    link.rotation.set(i % 2 ? Math.PI / 2 : 0, round, 0);
    chain.add(link);
  }
  chain.add(box([0.06, 0.07, 0.03], [half - 0.02, 1.0, 0.085], gloss('#8f7a48')), box([0.04, 0.05, 0.012], [half - 0.02, 1.055, 0.085], links));
  leaves[0].add(joined(chain));
  return { root, dome: skyDome(), gates: leaves };
}
